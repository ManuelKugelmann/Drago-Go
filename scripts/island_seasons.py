"""What grows and lies on the adventure's island goes by its height and its sides, not by zones: snow on the summit, its line sinking towards the shaded right side until it meets
the snow of the cliff there, first in patches, on the firs too; dry grass between the green and the sand on the left; the rocks of all sides nearer to one another in colour.
Only colours change, form, path and places stay. Used by soften_island.py.
"""
import json
import re
from pathlib import Path

import cv2
import numpy as np

WIDE, HIGH, AWAY = 604.8, 340.2, 700.0  # metres the picture shows in the plane z = 0; the eye (src/data/island.js)
SEA = -78.75, -.364  # the sea in the scene: y = a + b z; the island lies at a slant
LINE = [(-150, 200), (-75, 114), (-35, 97), (5, 92), (45, 86), (80, 78), (120, 71), (155, 58), (190, 44), (225, 32), (320, 26)]  # metres aside, metres over the sea: from there on lies snow
PATCH = 9, 5  # metres the line goes up and down, in large and in small
EDGE = 5  # metres: from the first patch to snow everywhere
STEEP = 2.2, 5  # metres up for a metre back: from there on snow finds less hold, and here none but on its ledges
SUNLIT, SHADED = (94, -1, 4), (77, -1, -9)  # L a b
ROCK, DRY = (52, 9, 16), (66, 4, 34)  # what the rocks have in common; grass that gets little water
PALM = (1436, 502, 1512, 628), (1531, 584), .74  # px: a palm stands among the firs under the summit; the fir there takes its place: left, top, right, bottom; its foot; its size
WAY = 30  # px
TOWER = (1524, 300), .1  # px: a spot on its wall; the share of it that is white: walls carry no snow
OASIS = -178, 60, 120  # metres aside; all is dry that near, and green from there on


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return np.float32(t * t * (3 - 2 * t))


def blur(value, wide):
    return cv2.GaussianBlur(np.float32(value), (0, 0), wide)


def noise(seed, x, y, size):
    grid = np.random.default_rng(seed).uniform(-1, 1, (256, 256)).astype(np.float32)
    return cv2.remap(grid, np.float32(x / size + 120), np.float32(y / size + 120), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)


def where(depth):
    """-> metres aside, metres over the sea, metres towards the eye"""
    high, wide = depth.shape
    down, across = np.mgrid[0:high, 0:wide].astype(np.float32)
    x, y, z = ((across + .5) / wide - .5) * WIDE * depth / AWAY, (.5 - (down + .5) / high) * HIGH * depth / AWAY, AWAY - depth
    return np.float32(x), np.float32((y - SEA[0] - SEA[1] * z) / np.hypot(1, SEA[1])), np.float32(z)


def fir(painting):
    """the painting with a fir instead of the palm"""
    (left, top, right, bottom), (at_x, foot), size = PALM
    cut = np.uint8(painting[top:bottom, left:right] * 255)
    high, wide = cut.shape[:2]
    mark = np.full((high, wide), cv2.GC_BGD, np.uint8)
    cone = lambda out: np.int32([[wide * .5, 6 - out], [wide * .5 + 38 + out, high - 14 + out], [wide * .5 - 38 - out, high - 14 + out]])
    cv2.fillPoly(mark, [cone(5)], cv2.GC_PR_FGD)
    cv2.fillPoly(mark, [cone(-13)], cv2.GC_FGD)
    cv2.setRNGSeed(3)
    cv2.grabCut(cut[..., ::-1].copy(), mark, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    own = blur(np.isin(mark, (cv2.GC_FGD, cv2.GC_PR_FGD)), .8)
    own, tree = (cv2.resize(q, None, fx=size, fy=size, interpolation=cv2.INTER_AREA) for q in (own, painting[top:bottom, left:right]))
    high, wide = own.shape
    out = painting.copy()
    spot = out[foot - high:foot, at_x - wide // 2:at_x - wide // 2 + wide]
    spot += (tree - spot) * own[..., None]
    return out


def way(lab):
    """1 where the way is painted"""
    high, wide = lab.shape[:2]
    points = json.loads(re.search(r'"path":(\[\[.*?\]\])', (Path(__file__).resolve().parent.parent / 'src/data/island.js').read_text(encoding='utf8')).group(1))
    near = np.zeros((high, wide), np.uint8)
    cv2.polylines(near, [np.int32([((x * AWAY / (AWAY - z) / WIDE + .5) * wide, (.5 - y * AWAY / (AWAY - z) / HIGH) * high) for x, y, z in points])], False, 1, WAY)
    return np.clip(1.3 * blur((near > 0) & (lab[..., 2] > 16) & (lab[..., 0] > 62) & (lab[..., 1] > -3), 2), 0, 1)


def changed(painting, kind, depth):
    """painting: 0..1; kind: 2 the land, more: a number for every thing that stands on it; depth: metres from the eye"""
    lab = cv2.cvtColor(np.float32(fir(painting)), cv2.COLOR_RGB2LAB)
    path = way(lab)
    x, over, z = where(depth)
    land, things = kind == 2, kind > 2
    light = lab[..., 0]
    plain = blur(cv2.morphologyEx(light, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))), 1.5)
    ink = step(4, 22, plain - light)
    green = step(2, 12, -lab[..., 1] + .25 * (lab[..., 2] - 20))

    # the rocks, the dry grass
    white = step(74, 86, blur(light, 2)) * step(14, 6, np.abs(blur(lab[..., 2], 2)))
    stone = land * (1 - blur(green, 2)) * (1 - white) * (1 - path) * step(3, 14, over) * (light < 74)
    lab[..., 1:] += (np.float32(ROCK[1:]) - lab[..., 1:]) * (.42 * blur(stone, 1.5))[..., None]
    dry = step(OASIS[2], OASIS[1] * .5, np.abs(x - OASIS[0]) + 22 * noise(3, x, z, 24)) * step(46, 58, over) * green * land
    lab[..., 1:] += (np.float32(DRY[1:]) - lab[..., 1:]) * (.8 * dry)[..., None]
    lab[..., 0] += 7 * dry

    # the snow
    at = np.interp(x, *zip(*LINE)).astype(np.float32)
    lies = over - at + PATCH[0] * noise(7, x, z, 26) + PATCH[1] * noise(8, x, z, 8)
    near = plain - blur(plain, 26)
    up, back = (np.abs(cv2.Sobel(blur(np.where(land, q, 0), 4) / np.maximum(blur(land, 4), .05), cv2.CV_32F, 0, 1)) for q in (over, z))
    wall = step(*STEEP, blur(np.minimum(up / np.maximum(back, 1e-3), 9), 6)) * (over < 66)
    snow = step(-EDGE, EDGE, lies + .28 * near + 5 * blur(green, 3) - 3 - wall * (26 - 2.2 * near.clip(0, 9))) * land * (1 - .72 * path)
    tone = step(-13, 9, near + 3 * noise(9, x, z, 12))
    cover = np.float32(SHADED) + (np.float32(SUNLIT) - np.float32(SHADED)) * tone[..., None]
    cover[..., 0] += .25 * (light - plain).clip(-6, 6)
    already = white
    lab += (cover - lab) * (snow * (1 - already) * (1 - .8 * ink))[..., None]

    # the trees and the tower: what of them looks up
    tower = kind[TOWER[0][1], TOWER[0][0]]
    for n in np.unique(kind[things & (over > 25)]):
        ys, xs = np.nonzero(kind == n)
        if len(ys) < 60: continue
        foot = ys > ys.max() - max(3, (ys.max() - ys.min()) // 8)
        much = float(np.median((over - at)[ys[foot], xs[foot]])) + 6 * float(noise(11, np.float32([[xs.mean() / 5.1]]), np.float32([[ys.mean() / 5.1]]), 9)[0, 0])
        if much < -10: continue
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        own, part = blur(kind[y0:y1, x0:x1] == n, .8), lab[y0:y1, x0:x1]
        inside = plain[ys, xs]
        share = TOWER[1] if n == tower else float(np.interp(much, (-10, 0, 14), (.12, .4, .66)))
        cut = np.percentile(inside, 100 * (1 - share))
        on = step(cut - 3.5, cut + 2.5, blur(light[y0:y1, x0:x1], 1.1)) * own * (1 - white[y0:y1, x0:x1]) * step(0, .22, np.linspace(1, 0, y1 - y0)[:, None])
        lit = step(cut, np.percentile(inside, 97), light[y0:y1, x0:x1])
        part += (np.float32(SHADED) + np.float32((4, 0, 1)) + (np.float32(SUNLIT) - np.float32(SHADED) - np.float32((4, 0, 1))) * lit[..., None] - part) * on[..., None]
    return np.clip(cv2.cvtColor(np.float32(lab), cv2.COLOR_LAB2RGB), 0, 1)
