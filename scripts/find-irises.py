"""Finds the iris in every painted eye and writes src/data/dragonIrises.js: where another iris is laid (src/dragons/painted/irises/).

python scripts/find-irises.py [check.png]    check.png: every eye close up with what was found
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy.optimize import minimize

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art/dragons'
CELLS = 448
TILE = 128  # px of an eye in the check picture
# Read off by hand where the finder goes wrong. px of the tile in the check picture: middle x, y, half width, half height, and from which y on the snout lies over it
BY_HAND = {('duenenhuepfer', 'sit', 0): (83.5, 72, 17, 25), ('echohorn', 'sit', 0): (80, 68, 19.5, 30), ('flackerschweif', 'sit', 0): (84, 71, 16, 26),
           ('kaktuskralle', 'sit', 0): (76, 69, 21, 28), ('moosruecken', 'sit', 0): (76, 61, 20, 31), ('seerosenschweif', 'sit', 0): (83, 64, 19, 31), ('glutnase', 'sit', 0): (85, 66, 19, 32), ('felsenpurzel', 'hungry', 0): (75, 64, 19, 31),
           ('flackerschweif', 'hungry', 0): (74, 63, 22, 32), ('moosruecken', 'hungry', 0): (81, 61, 19, 33), ('glutnase', 'hungry', 1): (55, 63, 17, 33),
           ('pilzhuetchen', 'quarter', 1): (60, 62, 19, 33), ('wellenwusel', 'quarter', 1): (61, 57, 19, 30), ('kohlebauch', 'quarter', 1): (60, 64, 26, 31, 77)}
# The same for hungry ones, all eyes of the picture, px of the cell
HUNGRY = {'farnfluegel': [(331, 196, 7.5, 10.5), (355, 189, 5, 8)], 'gipfelgucker': [(294, 207, 9.5, 11.5), (340, 200, 7, 10)], 'glitzerfirn': [(319.6, 198, 9, 12)],
          'kohlebauch': [(324, 197, 8, 10.5)], 'schneeflitz': [(302.6, 219, 8.5, 11.5)], 'seerosenschweif': [(327, 194, 11, 12)]}
# Far eyes at the edge of the face, px of the cell: middle x, y, half width, half height, and how far it leans to the right on its way down (px per px)
FAR = {'perlenauge': {'stand': (331.2, 152.5, 6, 10.5, 0.12)}, 'pilzhuetchen': {'stand': (343.8, 159.5, 5.6, 10.5, 0.32)},
       'plitschling': {'stand': (351.4, 132.5, 4.2, 10, 0.45), 'sitFar': (343.5, 205, 3.2, 8, 0.5)}, 'kieselkopf': {'stand': (352.6, 132, 2.8, 8.5, 0.5)},
       'echohorn': {'stand': (360.5, 149, 3.2, 9.5, 0.4), 'sitFar': (343.5, 213.5, 2.6, 8, 0.35)}, 'flackerschweif': {'stand': (361.5, 135.5, 2.8, 7, 0.35)},
       'funkenfloh': {'stand': (359, 150, 4, 10, 0.35), 'sitFar': (347.5, 216.5, 3.4, 9, 0.2)}, 'gipfelgucker': {'stand': (340.5, 126.5, 2.6, 8, 0.4)},
       'kohlebauch': {'stand': (350.5, 127.5, 3.2, 9, 0.4)}, 'moosruecken': {'stand': (364.5, 142, 4, 10, 0.45), 'sitFar': (354, 196, 3.2, 9, 0.45)},
       'schneeflitz': {'stand': (350.5, 131, 2.4, 8, 0.35)}, 'sonnenschuppe': {'stand': (358, 149, 3.2, 9, 0.4), 'sitFar': (346.5, 212, 2.6, 8, 0.35)}, 'zapfenzahn': {'stand': (348.5, 138, 3.5, 10, 0.5)},
       'duenenhuepfer': {'hungry': (341.2, 198, 5.6, 10, 0.22)}, 'kaktuskralle': {'stand': (346, 129, 3.6, 9, 0.35), 'hungry': (341, 188.5, 6.8, 9.8, 0.1)}, 'blattwedel': {'hungry': (356.4, 188.5, 4, 7, 0.3)}}
FAR_TOO = {'funkenfloh', 'glutnase', 'kieselkopf', 'perlenauge', 'pilzhuetchen', 'plitschling', 'zapfenzahn'}  # hungry ones whose far eye is seen well


def data(file, name):
    code = f"import('./src/data/{file}.js').then((all) => console.log(JSON.stringify(all.{name})))"
    return json.loads(subprocess.run(['node', '-e', code], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def eyes():
    """-> (species, view, which eye, picture, its box in px of the picture, px of a share)"""
    seated, front, quarter, points = data('dragonSeatedEyes', 'SEATED_EYES'), data('dragonEyes', 'FRONT_EYES'), data('dragonQuarterHeads', 'QUARTER_HEADS'), data('dragonPoints', 'POINTS')
    heads = data('dragonFrontHeads', 'FRONT_HEADS')
    for species in sorted(seated):
        sheet = Image.open(ART / f'{species}.webp').convert('RGBA')
        cell = sheet.width // 3
        for i, box in enumerate(seated[species]):
            yield species, 'sit', i, sheet.crop((2 * cell, 0, 3 * cell, cell)), box, (0, 0, cell)
        hungry = sheet.crop((cell, cell, 2 * cell, 2 * cell))
        by_hand = [[v / cell for v in (x, y, 1.45 * w, 1.35 * h)] for x, y, w, h in HUNGRY.get(species, [])]
        for i, box in enumerate(by_hand or opened(hungry, points[species]['hungry']['eye'], seated[species][0])[:2 if species in FAR_TOO else 1]):
            yield species, 'hungry', i, hungry, box, (0, 0, cell)
        strip = Image.open(ART / f'turns/{species}.webp').convert('RGBA')
        for i, box in enumerate(front[species]):
            yield species, 'front', i, strip.crop((0, 0, strip.height, strip.height)), box, (0, 0, strip.height)
        for view, known, own in (('heads', heads, front[species]), ('quarter', quarter, None)):
            if species not in known:
                continue
            head = Image.open(ART / f'{view}/{species}.webp').convert('RGBA')
            left, top, side = known[species]['piece']
            for i, box in enumerate(own or known[species]['eyes']):
                yield species, view, i, head, box, (left, top, head.width / side)


def opened(cell, at, like):
    """The open eyes round about a place: what is white and dark there and not skin. like: the box of one such eye. -> their boxes, the near one first, shares of the cell"""
    side, up, reach = cell.width, 4, 60
    x, y = (round(v * side) for v in at)
    flat = Image.new('RGBA', cell.size, 'white')
    flat.alpha_composite(cell)
    seen = np.asarray(flat.convert('RGB').crop((x - reach, y - reach, x + reach, y + reach)).resize((2 * reach * up,) * 2, 3)).astype(float)
    solid = np.asarray(cell.crop((x - reach, y - reach, x + reach, y + reach)).resize((2 * reach * up,) * 2, 3))[..., 3] > 200
    bright, dull = seen.min(2), seen.max(2) - seen.min(2)
    white, dark = (bright > 205) & (dull < 34) & solid, (seen.max(2) < 95) & solid
    either = cv2.morphologyEx((white | dark).astype('uint8'), cv2.MORPH_CLOSE, np.ones((13, 13), 'uint8'))
    outlines, _ = cv2.findContours(either, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    whole = np.zeros_like(either)
    cv2.drawContours(whole, outlines, -1, 1, -1)
    whole = cv2.morphologyEx(whole, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (8 * up, 8 * up)))
    count, names, stats, _ = cv2.connectedComponentsWithStats(whole)
    good = [k for k in range(1, count) if 0.25 < stats[k][3] / (2 * like[3] * side * up) < 1.6 and (white & (names == k)).sum() > 0.02 * stats[k][4]]
    good.sort(key=lambda k: -stats[k][4])
    return [[(x - reach + (stats[k][0] + stats[k][2] / 2) / up) / side, (y - reach + (stats[k][1] + stats[k][3] / 2) / up) / side, stats[k][2] / 2 / up / side, stats[k][3] / 2 / up / side] for k in good[:2]]


LARGE = 96  # px: the square round an eye is looked at in this size


def square(picture, box, frame, wide=1.5):
    """-> the square round an eye, LARGE px, and its places: (left, top, side) in shares"""
    left, top, scale = frame
    x, y, w, h = box
    half = max(w, h) * wide
    px = [(x - half - left) * scale, (y - half - top) * scale, (x + half - left) * scale, (y + half - top) * scale]
    flat = Image.new('RGBA', picture.size, 'white')
    flat.alpha_composite(picture)
    return flat.convert('RGB').transform((LARGE, LARGE), Image.EXTENT, px, Image.BICUBIC), (x - half, y - half, 2 * half)


def find(picture, box, frame, rounder=1.25):
    seen, (left, top, side) = square(picture, box, frame)
    pixels = np.asarray(seen).astype(float)
    bright, dull = pixels.min(2), pixels.max(2) - pixels.min(2)
    white = np.clip((bright - 150) / 60, 0, 1) * np.clip((70 - dull) / 30, 0, 1)
    dark = np.clip((130 - pixels.mean(2)) / 50, 0, 1)
    yy, xx = (np.mgrid[:LARGE, :LARGE] + 0.5) / LARGE
    small_x, small_y = box[2] / side, box[3] / side  # half the box, shares of the square
    # outside the box lies the line of the eye and the skin
    away = np.hypot((xx - 0.5) / small_x, (yy - 0.5) / small_y)

    def cost(at, soft=0.06):
        cx, cy, rx, ry = at
        if rx < 0.3 * small_x or ry < 0.3 * small_y or rx > small_x or ry > 1.05 * small_y:
            return 9
        r = np.hypot((xx - cx) / rx, (yy - cy) / ry)
        inside = 1 / (1 + np.exp(np.clip((r - 1) / soft, -30, 30)))
        ring = np.exp(-((r - 1.12) / 0.09) ** 2)
        lower = np.clip((yy - cy) / ry + 0.75, 0, 1)  # white in the upper part is mostly the light in the eye
        hit = (inside * dark).sum() - 1.6 * (inside * white * lower).sum() - 0.2 * (inside * white).sum() - 1.2 * (inside * np.clip((away - 0.86) / 0.1, 0, 1)).sum()
        return -(hit / LARGE ** 2 / (small_x * small_y) + 0.9 * (ring * white).sum() / max(1, ring.sum())) + 0.5 * (ry / rx - rounder) ** 2 

    best = min((minimize(cost, [0.5 + dx * small_x, 0.5 + dy * small_y, 0.6 * small_x, 0.72 * small_y], method='Nelder-Mead', options={'maxiter': 400, 'xatol': 1e-4, 'fatol': 1e-5})
                for dx in (-0.2, 0.1, 0.35) for dy in (-0.1, 0.1)), key=lambda one: one.fun)
    cx, cy, rx, ry = best.x
    return [left + cx * side, top + cy * side, rx * side, ry * side]


RAYS = 16


def covered(picture, box, frame, iris):
    """How far a far eye is seen before the snout lies over it: for every ray from its middle, clockwise from the right, the share of its radius. only the lower half may be covered. [] where all of it is seen"""
    seen, (left, top, side) = square(picture, box, frame)
    pixels = cv2.cvtColor(np.asarray(seen), cv2.COLOR_RGB2LAB).astype(float)
    light = np.asarray(seen).astype(float).max(2)
    least = np.asarray(seen).astype(float).min(2)
    skin = np.median(pixels[(light > (45 if np.median(light) < 90 else 95)) & (least < 215)], axis=0)
    cx, cy, rx, ry = (iris[0] - left) / side * LARGE, (iris[1] - top) / side * LARGE, iris[2] / side * LARGE, iris[3] / side * LARGE
    rays = []
    for k in range(RAYS):
        if not 0 < k < RAYS / 2:
            rays.append(1.0)
            continue
        turn, far = 2 * np.pi * k / RAYS, 1.0
        for r in np.arange(0.3, 1.2, 0.03):
            x, y = int(cx + np.cos(turn) * rx * r), int(cy + np.sin(turn) * ry * r)
            if not (0 <= x < LARGE and 0 <= y < LARGE):
                break
            if np.linalg.norm((pixels[y, x] - skin) * (0.6, 1, 1)) < 13 or least[y, x] > 135:
                far = max(0.3, r - LINE)
                break
        rays.append(round(float(min(1.0, far)), 2))
    rays = [min(one, (rays[k - 1] + rays[(k + 1) % RAYS]) / 2 + 0.12) if 0 < k < RAYS / 2 else one for k, one in enumerate(rays)]
    return [round(one, 2) for one in rays] if min(rays) < 0.95 else []


LINE = 0.2  # the snout ends in a line, so thick


def main():
    found, looks = {}, []
    for species, view, i, picture, box, frame in eyes():
        iris = find(picture, box, frame, 1.25 if view in ('sit', 'hungry') else 1.1)
        by_hand = BY_HAND.get((species, view, i))
        if by_hand:
            _, (left, top, side) = square(picture, box, frame)
            iris = [left + by_hand[0] / TILE * side, top + by_hand[1] / TILE * side, by_hand[2] / TILE * side, by_hand[3] / TILE * side]
        if view == 'hungry' and species in HUNGRY:
            iris = [v / CELLS for v in HUNGRY[species][i]]
        if by_hand:
            _, y, _, h, snout = (*by_hand, 1e3)[:5]
            rays = [round(min(1.0, (snout - y) / h / max(1e-3, np.sin(2 * np.pi * k / RAYS))), 2) for k in range(RAYS)]
            cut = rays if min(rays) < 0.95 else []
        else:
            cut = covered(picture, box, frame, iris) if view == 'quarter' and i else []
        found.setdefault(species, {}).setdefault(view, []).append([round(float(v), 4) for v in iris] + ([cut] if cut else []))
        iris = [*iris, cut]
        looks.append((species, view, i, picture, box, frame, iris))
    for species, views in FAR.items():
        for view, (*iris, lean) in views.items():
            found[species].setdefault(view, []).append([round(v / CELLS, 4) for v in iris] + [None, lean])
    if len(sys.argv) > 1:
        check(looks, sys.argv[1])
    lines = [f"    {species}: {{ " + ', '.join(f'{view}: {json.dumps(all_)}' for view, all_ in views.items()) + ' },' for species, views in found.items()]
    (ROOT / 'src/data/dragonIrises.js').write_text(
        '// The iris in every painted eye: middle x, y and half its width and height, shares of the cell (heads and quarter: of the cell their head was cut from); after them, for an eye behind the snout, how far it is seen on 16 rays clockwise from the right (null: all of it), and how far it leans to the right on its way down.\n'
        '// Written by scripts/find-irises.py, not by hand. The near eye of a standing dragon has its iris as a part of its own (public/art/dragons/rig/), stand and sitFar: the far one, where enough of it is seen; that one stays still.\n'
        'export const IRISES = {\n' + '\n'.join(lines) + '\n};\n', encoding='utf8', newline='\n')


def check(looks, path):
    views = ['sit', 'hungry', 'front', 'heads', 'quarter']
    kinds = sorted({one[0] for one in looks})
    size, half = TILE, 12
    sheet = Image.new('RGB', (half * size, 2 * 8 * size), 'white')
    rows = [('sit', 0), ('sit', 1), ('hungry', 0), ('hungry', 1), ('front', 0), ('heads', 0), ('quarter', 0), ('quarter', 1)]
    for species, view, i, picture, box, frame, iris in looks:
        if (view, i) not in rows:
            continue
        seen, (left, top, side) = square(picture, box, frame)
        seen = seen.resize((size, size), Image.BICUBIC)
        x, y, rx, ry = [(iris[0] - left) / side, (iris[1] - top) / side, iris[2] / side, iris[3] / side]
        rays = iris[4] or [1] * RAYS
        turns = np.linspace(0, 2 * np.pi, 64, endpoint=False)
        far = np.interp(turns, np.arange(RAYS + 1) * 2 * np.pi / RAYS, [*rays, rays[0]])
        ImageDraw.Draw(seen).polygon([((x + np.cos(t) * rx * f) * size, (y + np.sin(t) * ry * f) * size) for t, f in zip(turns, far)], outline=(255, 0, 200))
        k = kinds.index(species)
        sheet.paste(seen, (k % half * size, (k // half * 8 + rows.index((view, i))) * size))
    sheet.save(path)


if __name__ == '__main__':
    main()
