"""Paints the skins of the dragons as heights, one small tile that goes on over its edges, made by code without a source:
red: scales like roof tiles that point to the left, green: stone, small cells close together, blue: bark or the veins
of a leaf, alpha: creases that run across the limbs and end open, with faint pores between them.
Every one is 0.5 on average, so a skin seen from far away is no skin (src/dragons/painted/rig/hide.js).
Run:  python scripts/paint-hides.py
"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

SIDE, OUT = 256, 'public/art/dragons/hides.png'
V, U = np.mgrid[0:SIDE, 0:SIDE] / SIDE


def noise(soft, seed):
    values = gaussian_filter(np.random.default_rng(seed).normal(size=(SIDE, SIDE)), soft, mode='wrap')
    return values / values.std()


def warp(heights, far, soft, seed):
    """Nothing on a skin is drawn with a ruler."""
    return map_coordinates(heights, [V * SIDE + noise(soft, seed) * far, U * SIDE + noise(soft, seed + 1) * far], order=1, mode='grid-wrap')


def level(heights):
    return np.clip((heights - heights.mean()) / heights.std() * 0.17 + 0.5, 0, 1)


def scales(columns, rows):
    """Each one lies on the next to its left; every second column is moved by half a scale."""
    heights, top = np.zeros((SIDE, SIDE)), np.full((SIDE, SIDE), -9.0)
    for i in range(-1, columns + 2):
        for j in range(-1, rows + 1):
            own = np.random.default_rng((i % columns) * 97 + (j % rows)).normal(size=3)[0]
            along, across = i - U * columns, V * rows - (j + 0.5 + 0.5 * (i % 2 if columns % 2 == 0 else 0))
            far = np.hypot(along / 1.25, across / 0.62)
            one = (0.30 + 0.55 * np.clip(along / 1.25 + 0.35, 0, 1)) * (1 - np.clip(far, 0, 1) ** 7) + 0.06 * own
            seen = (far < 1) & (i > top)
            heights[seen], top[seen] = one[seen], i
    return heights


def grooves(columns, rows, seed, wide):
    """0 where two cells meet, 1 inside of them."""
    random, jitter = np.random.default_rng(seed), 0.42
    middles = [((i + 0.5 + random.uniform(-jitter, jitter)) / columns, (j + 0.5 + random.uniform(-jitter, jitter) + 0.5 * (i % 2)) / rows) for i in range(columns) for j in range(rows)]
    near = np.sort(np.stack([np.hypot(((U - x + 0.5) % 1 - 0.5) * columns, ((V - y + 0.5) % 1 - 0.5) * rows) for x, y in middles]), axis=0)
    return 1 - np.exp(-(((near[1] - near[0]) / wide) ** 2))


def creases(columns, rows, seed, slope=(0.819, 0.574)):
    """Short curved lines, deepest in the middle, the skin bulges a little below them. slope: hide.js turns the tile, so on the dragon they lie level."""
    random, heights = np.random.default_rng(seed), np.zeros((SIDE, SIDE))
    for i in range(columns):
        for j in range(rows):
            x, y = (i + 0.5 * (j % 2) + random.uniform(0.2, 0.8)) / columns, (j + random.uniform(0.25, 0.75)) / rows
            right, down = (U - x + 0.5) % 1 - 0.5, (V - y + 0.5) % 1 - 0.5
            long, curve = random.uniform(0.09, 0.17), random.uniform(1.2, 3.0)
            along, across = right * slope[0] + down * slope[1], -right * slope[1] + down * slope[0]
            across = across - curve * along ** 2
            there = np.clip(1 - (along / long) ** 2, 0, 1)
            heights += there * (0.45 * np.exp(-(((across - 0.022) / 0.02) ** 2)) - random.uniform(0.7, 1) * np.exp(-((across / (0.004 + 0.006 * there)) ** 2)))
    return heights


stone = gaussian_filter(warp(grooves(7, 11, 3, 0.30) * 0.75 + grooves(26, 26, 4, 0.34) * 0.25, 5, 14, 5), 1.1, mode='wrap')
folds = gaussian_filter(warp(creases(4, 7, 3) + 0.16 * grooves(26, 26, 4, 0.34), 4, 14, 5), 0.8, mode='wrap')
bark = warp(grooves(3, 13, 8, 0.22) * 0.7 + grooves(8, 30, 9, 0.3) * 0.3, 6, 16, 11)
tile = np.dstack([level(skin) for skin in (warp(scales(10, 10), 2.2, 18, 1), stone, bark, folds)])
Image.fromarray((tile * 255).round().astype(np.uint8), 'RGBA').save(OUT, optimize=True)
