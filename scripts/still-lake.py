"""The lake under the waterfall (public/art/deep/water-*.webp and water-wide-*.webp), calmed out of its own painting: the rocks lose their orange blotches,
and the water is one sheet from shore to front that mirrors the rocks, in the tone of the river (river-wide-behind.webp), flat in the shape pictures, too. Both layers laid together are the flat picture, encounter-water.webp. Pads and flowers stay where they
were painted; between the reeds in front one looks through to the lake.

  python -X utf8 scripts/still-lake.py [folder]      works on the paintings as they lie in public/art/deep; run it on the painted ones only, once
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

DEEP = Path(__file__).resolve().parent.parent / 'public/art/deep'
SHORE = {'water': 0.5235, 'water-wide': 0.5235}  # share of the height where the rocks stand in the water
WIDE, LEFT = 2944, {'water': 1088, 'water-wide': 0}  # px: the lake is made for the wide painting; the upright one is its middle
OPEN, REEDS = 2360, 285  # px: right of the first (wide) the old water showed over the shore line; left of the second (upright) the reeds stand
SCRAP = slice(1132, 1168), slice(78, 113)  # px of the upright one: a leaf cut through under the big flower
BARE = 0.655  # so far down nothing swims on it
CUT = {'water-wide': ((2463, 1309), (545, 1003), (778, 1012), (2640, 1111)), 'water': ()}  # px: pieces of leaves that were cut through where the painting was carried on
FAR, FRONT = np.array((114, 154, 160), np.float32), np.array((84, 148, 174), np.float32)  # the water by itself, at the shore and before our feet
GLINT = np.array((178, 206, 204), np.float32)
FACES = 128, 140  # to the right, up, in a shape picture: water looks at the child (open-water.py)


def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)  # b may lie below a
def soft(m, x, y=None): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), x, sigmaY=y or x)
def to_lab(rgb): return cv2.cvtColor((np.clip(rgb, 0, 255) / 255).astype(np.float32), cv2.COLOR_RGB2LAB)
def to_rgb(lab): return np.clip(cv2.cvtColor(lab.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255


def calm(rgb):
    """Rock is grey with a little warmth, a leaf green: what is orange there was a stain of the painting. Bark is dark and stays."""
    lab = to_lab(rgb); light, a, b = np.moveaxis(lab, 2, 0); leaf = np.maximum(step(0.30, 0.62, soft((a < -9.5) & (b > 19), 9)), step(71, 78, light) * step(28, 40, soft(b, 2))); day = step(34, 46, light)
    stained, orange = step(3, 10, soft(b, 1.5)) * step(-14, -8, soft(a, 11)) * day * (1 - leaf), step(-12, -6, soft(a, 2)) * step(14, 24, b) * day * leaf
    new_a, new_b = a + (-5 + 0.12 * (a + 5) - a) * stained + (-13 - a) * orange, b + (3.2 + 0.10 * b - b) * stained; new_b = np.minimum(new_b, 24 + 0.45 * np.maximum(new_b - 24, 0))
    falls = 1 - 0.5 * step(-9, -15, a) * step(5, -1, b) * step(56, 66, light); return to_rgb(np.dstack([light, new_a * falls, new_b * falls]))  # falling water is white, not turquoise


def ripples(h, w, rng, long, high, seed_row):
    """Lying strokes that get longer and thicker towards us. 0..1"""
    y = np.linspace(0, 1, h)[:, None] ** 0.55; rows, cols = 220, 260; grid = rng.standard_normal((rows, cols)).astype(np.float32)
    grid = cv2.GaussianBlur(grid, (0, 0), long, sigmaY=high); grid /= grid.std(); near = 0.35 + 0.65 * np.linspace(0, 1, h)[:, None]
    x = (np.arange(w)[None] - w / 2) / near / w * cols * 0.55 + cols / 2 + seed_row; return cv2.remap(grid, np.broadcast_to(x % (cols - 1), (h, w)).astype(np.float32), np.broadcast_to(y * (rows - 1), (h, w)).astype(np.float32), cv2.INTER_CUBIC)


def lake(land, top):
    """The water below the row `top`, for the whole width of the land above it."""
    h, w = land.shape[0] - top, land.shape[1]; rng = np.random.default_rng(3); down = np.linspace(0, 1, h)[:, None]
    slow, fast = ripples(h, w, rng, 7, 1.6, 0), ripples(h, w, rng, 5, 0.8, 40)
    x, y = np.arange(w)[None] + slow * (2 + 20 * down) + fast * (1 + 7 * down), top - 2 - np.arange(h)[:, None] * 0.98 + slow * (1 + 9 * down)
    mirror = cv2.remap(land, np.broadcast_to(x, (h, w)).astype(np.float32), np.broadcast_to(y, (h, w)).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    hazy = soft(mirror, 5, 13); mirror = mirror * (1 - step(0, 0.35, down))[..., None] * 0.6 + hazy * (0.4 + 0.6 * step(0, 0.35, down))[..., None]
    own = (FAR + (FRONT - FAR) * step(0, 0.9, down)[..., None]); share = (0.72 - 0.42 * step(0.05, 0.95, down))[..., None]
    water = own * (1 - share) + (mirror * 0.80 + np.array((2, 10, 12))) * share
    crest = step(1.35, 2.1, fast + 0.35 * slow) * (0.20 + 0.25 * down); trough = step(1.0, 2.2, -slow) * 0.16
    water = water * (1 - trough[..., None]); water += (GLINT - water) * crest[..., None]
    foot = np.exp(-np.arange(h) / 5.0)[:, None, None]; water *= 1 - 0.45 * foot
    line = np.exp(-((np.arange(h)[:, None] - 9 - 2.5 * slow) / 1.6) ** 2)[..., None] * 0.35; return water + (GLINT - water) * line


def footed(land, rgb, top):
    """Where the old water showed a little above the row `top`, the rock goes on down to it, wet and dark."""
    lab = to_lab(rgb[top - 14:top, OPEN:]); old = (lab[..., 0] > 60) & (lab[..., 1] < -10) & (lab[..., 2] < 6); first = cv2.erode(np.where(old.any(0), old.argmax(0), 12).astype(np.uint8)[None], np.ones((1, 25), np.uint8))[0]; first = np.maximum(soft(first[None], 6, 0.1)[0], 7); above = soft(land[top - 22:top - 16, OPEN:].mean(0)[None], 14, 0.1)[0]
    for y in range(14): on = np.where(y >= first)[0]; land[top - 14 + y, OPEN + on] = above[on] * 0.55
    return land


def swims(rgb, place):
    """Pads and flowers on the water, each whole within its dark line. -> 0 or 1, and the ones that are white leaves"""
    light, a, b = np.moveaxis(to_lab(rgb), 2, 0); h = rgb.shape[0]; low = np.arange(h)[:, None] > BARE * h
    there = (((a + b > -19) & (light < 66)) | ((b > -8) & (a + b > -30) & (light < 68) & (np.arange(h)[:, None] < 0.83 * h) & (place == 'water-wide')) | ((light < 30) & (b > -14)) | ((a > -9) & (light > 74) & (b > -3))) & low
    there = cv2.morphologyEx(there.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); lines, _ = cv2.findContours(there, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(there, lines, -1, 1, cv2.FILLED)
    there = cv2.morphologyEx(there, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 7))); count, which, stats, _ = cv2.connectedComponentsWithStats(there, connectivity=8); keep, white = np.zeros(count, bool), np.zeros(count, bool)
    for i in range(1, count): x, y, wide, high, area = stats[i]; keep[i] = area > 260 and wide > 0.75 * high and area > 0.34 * wide * high; keep[i] &= not any(which[v - 6:v + 7, u - 6:u + 7].max() == i or i in which[v - 6:v + 7, u - 6:u + 7] for u, v in CUT[place]); mine = which == i; white[i] = wide > 2.6 * high and np.median(b[mine]) < 12 and np.median(light[mine]) > 62
    return keep[which].astype(np.uint8), (keep & white)[which].astype(np.uint8)


def greened(rgb, white):
    """A leaf without colour gets the green of the others, and none is turquoise any more."""
    lab = to_lab(rgb); leaf = step(-9, -15, lab[..., 1]); lab[..., 2] += np.maximum(17 - lab[..., 2], 0) * leaf; lab[..., 1] = np.maximum(lab[..., 1], -17)
    on = soft(white, 0.8)[..., None]; return to_rgb(lab * (1 - on) + np.dstack([lab[..., 0] * 0.74, np.full(white.shape, -16), np.full(white.shape, 25)]) * on)


def level(shape, top, pads):
    """The shape picture of the lake: flat where nothing swims."""
    h, w = shape.shape[:2]; bare = 1 - cv2.resize(soft(cv2.dilate(pads, np.ones((5, 5), np.uint8)), 1.2), (w, h), interpolation=cv2.INTER_AREA); bare[:round(top * h / pads.shape[0]) + 1] = 0
    for k, way in enumerate(FACES): shape[..., k] += (way - shape[..., k]) * bare
    return shape


def seen_through(rgba, leaves=None):
    """The old water between the reeds goes: the lake behind them is there. leaves: where pads lie that are nearly as blue as it was, 0 or 1"""
    lab = to_lab(rgba[..., :3]); light, a, b = np.moveaxis(lab, 2, 0); water = step(-21, -29, a + b) * step(20, 30, light); water = np.maximum(water, soft(water, 1.2) * 0.9); out = rgba.copy()
    if leaves is not None: water = np.maximum(water, step(58, 64, light) * step(-12, -18, a)) * (1 - soft(leaves, 0.8)); water[SCRAP] = 1; rows, cols = np.indices(water.shape); water = np.where((cols > REEDS) & (rows > BARE * len(rows)), 1 - soft(leaves, 0.8), water)
    out[..., 3] *= 1 - np.clip(water * 1.15, 0, 1)
    if leaves is None: rim = step(-13, -21, a + b)[..., None]; out[..., :3] += (to_rgb(np.dstack([light * 0.8, a * 0.5, np.maximum(b, 2)])) - out[..., :3]) * rim
    return out


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else DEEP; wide = None
    for place in ('water-wide', 'water'):
        rgb = np.asarray(Image.open(DEEP / f'{place}-behind.webp').convert('RGB')).astype(np.float32); h, w = rgb.shape[:2]; top = round(SHORE[place] * h)
        if np.median(to_lab(rgb[top + 40:top + 200, ::8])[..., 1]) > -15: sys.exit(f'{place}: the lake is calm already')
        land = calm(rgb); land = footed(land, rgb, top) if place == 'water-wide' else land
        if wide is None: wide, lying = lake(land, top), swims(rgb, place)[0]
        water = wide[:, LEFT[place]:LEFT[place] + w]; new = land.copy(); new[top:] = water
        pads, white = swims(rgb, place); edge = soft(pads, 0.9)[..., None]; shade = cv2.warpAffine(soft(pads, 7, 3), np.float32([[1, 0, 4], [0, 1, 9]]), (w, h))[..., None]
        new[top:] *= (1 - 0.42 * shade)[top:]; new = new * (1 - edge) + greened(rgb, white) * edge
        behind = new.round().clip(0, 255).astype(np.uint8); Image.fromarray(behind).save(folder / f'{place}-behind.webp', quality=80, method=6); print(place, w, h, 'pads', f'{pads.mean():.3f}')
        shape = DEEP / f'{place}-behind-shape.webp'; Image.fromarray(level(np.asarray(Image.open(shape).convert('RGB')).astype(np.float32), top, pads).round().clip(0, 255).astype(np.uint8)).save(folder / shape.name, quality=82, method=6)
        near = np.asarray(Image.open(DEEP / f'{place}-near.webp').convert('RGBA')).astype(np.float32); near = seen_through(near, None if place == 'water-wide' else lying[:, LEFT[place]:LEFT[place] + w]); near[..., :3] = greened(near[..., :3], np.zeros(near.shape[:2])) if place == 'water' else near[..., :3]
        Image.fromarray(near.round().clip(0, 255).astype(np.uint8)).save(folder / f'{place}-near.webp', quality=80, method=6)
        if place == 'water': flat = Image.alpha_composite(Image.fromarray(behind).convert('RGBA'), Image.fromarray(near.round().clip(0, 255).astype(np.uint8))); flat.convert('RGB').save((folder if folder != DEEP else DEEP.parent) / 'encounter-water.webp', quality=80, method=6)
