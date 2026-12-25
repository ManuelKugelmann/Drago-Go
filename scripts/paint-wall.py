"""A wall of an old temple in the desert, with a niche for every number stone (public/art/boards/).

  python scripts/paint-wall.py   -> wall-6 .webp
Its blocks were never cut square: each is fitted to those around it. Six rows of six niches, every second row half a cell further to the
right and all of them PITCH cells apart (src/games/trio/trio.js, trio.css). The picture is 7.1 cells wide and 6.8 high; the first niche
begins 0.3 cells from the left and 0.8 from the top. Above them the wall has crumbled, below them is its foot.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
patches = import_module('paint-stones').patches
CELL, N, PITCH, LEFT, TOP, WIDE, HIGH = 128, 6, 0.92, 0.3, 0.8, 7.1, 6.8
DUSK = np.array([[0.699, 0.351, -0.065], [0.087, 0.738, 0.089], [0.195, 0.083, 0.575]], np.float32)  # the light of the evening it stands in
SAND, INK = np.array([198, 172, 132], np.float32), np.array([66, 44, 30], np.float32)


def box(x, y, left, top, right, bottom, corner):
    """How far a point is inside of a box with round corners, in cells; below 0 outside."""
    dx, dy = np.abs(x - (left + right) / 2) - (right - left) / 2 + corner, np.abs(y - (top + bottom) / 2) - (bottom - top) / 2 + corner
    return corner - np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - np.minimum(np.maximum(dx, dy), 0)


def sites(rng):
    """The middle of every block: one for each niche, a little off it, and others for the rim of the wall."""
    found = [(LEFT + a + 0.5 + (b % 2) / 2, TOP + b * PITCH + 0.5) for b in range(N) for a in range(N)]
    found = [(x + rng.uniform(-0.05, 0.05), y + rng.uniform(-0.04, 0.04)) for x, y in found]
    for b in range(N):  # half a cell is left at one side of a row, a narrow strip at the other
        y = TOP + b * PITCH + 0.5
        found += [(LEFT - 0.42, y + rng.uniform(-0.1, 0.1)), (WIDE - 0.3, y + 0.05)] if b % 2 == 0 else [(LEFT - 0.02, y + 0.05), (WIDE + 0.12, y + rng.uniform(-0.1, 0.1))]
    found += [(x + rng.uniform(-0.12, 0.12), TOP - 0.38 + rng.uniform(-0.07, 0.07)) for x in np.arange(0.35, WIDE, 0.94)]
    found += [(x + rng.uniform(-0.15, 0.15), TOP + (N - 1) * PITCH + 1.28 + rng.uniform(-0.05, 0.05)) for x in np.arange(0.2, WIDE + 0.3, 0.9)]
    return np.array(found, np.float32)


def fitted(x, y, middles):
    """For every point: how far it is inside of its block, in cells, and which block that is."""
    away = np.stack([(x - a) ** 2 + (y - b) ** 2 for a, b in middles])
    order = np.argsort(away, axis=0)[:3]
    own = order[0]
    near = np.full(x.shape, 9.0, np.float32)
    for other in order[1:]:  # half way to a neighbour runs the joint
        apart = np.hypot(*(middles[own] - middles[other]).transpose(2, 0, 1))
        near = np.minimum(near, (np.take_along_axis(away, other[None], 0)[0] - np.take_along_axis(away, own[None], 0)[0]) / (2 * apart))
    return near, own


def both(a, b, corner):
    """Inside of two edges at once, with a round corner where they meet."""
    return corner - np.hypot(np.maximum(corner - a, 0), np.maximum(corner - b, 0)) + np.minimum(np.maximum(np.minimum(a, b) - corner, 0), 9)


def wall():
    rng, size = np.random.default_rng(8), (round(WIDE * CELL), round(HIGH * CELL))
    y, x = (np.mgrid[0:size[1], 0:size[0]].astype(np.float32) + 0.5) / CELL
    ragged = 0.012 * patches(rng, size, 60) + 0.012 * patches(rng, size, 22)
    middles = sites(rng)
    near, own = fitted(x + 0.03 * patches(rng, size, 9), y + 0.03 * patches(rng, size, 9), middles)  # no joint is a ruled line
    top = np.where(middles[:, 1] < TOP, rng.uniform(0.03, 0.34, len(middles)), 0.03)[own]  # each block at the top has broken off somewhere else
    side = rng.uniform(0.02, 0.15, len(middles))[own]
    rim = np.minimum(np.minimum(x - side, WIDE - x - side), HIGH - 0.03 - y)
    rim = both(rim, y - top + 0.05 * patches(rng, size, 7), 0.12) + ragged
    inside = both(near, rim, 0.1) + ragged * 0.5
    height = 9 * np.clip(inside / 0.05, 0, 1)
    tone = (1 + rng.uniform(-0.07, 0.07, len(middles)))[own].astype(np.float32)
    niche = np.full(x.shape, -1.0, np.float32)
    for a in range(N):
        for b in range(N):
            niche = np.maximum(niche, box(x, y, LEFT + a + (b % 2) / 2 + 0.085, TOP + b * PITCH + 0.085, LEFT + a + (b % 2) / 2 + 0.915, TOP + b * PITCH + 0.915, 0.36) + ragged * 0.5)
    height -= 26 * np.clip(niche / 0.07 + 0.5, 0, 1)
    height += 1.6 * patches(rng, size, 40) + 2.4 * patches(rng, size, 13)
    slope_y, slope_x = np.gradient(ndimage.gaussian_filter(height, 1.1))
    light = np.clip((slope_x + slope_y * 1.25) * 0.24, -1, 1)[..., None]  # from the upper left
    broad = patches(rng, size, 11) * 0.6 + patches(rng, size, 30) * 0.4
    paint = SAND * tone[..., None] * (1 + 0.055 * (np.round(broad * 3) / 3 + broad)[..., None] + 0.05 * (rng.random((*x.shape, 1)) - 0.5))
    paint *= 1 + 0.035 * patches(rng, size, 5)[..., None] * np.array([0.6, 0, -1.3], np.float32)
    # inside of a niche it is dark, most of all at the top, where the wall throws its shadow
    deep = np.clip(niche / 0.05 + 0.5, 0, 1)
    down = np.clip(((y - TOP) % PITCH - 0.09) / 0.5, 0, 1)
    paint *= (1 - deep * (0.62 - 0.24 * down))[..., None]
    paint = np.where(light < 0, paint * (1 + 0.62 * light), paint + (np.array([255, 240, 208]) - paint) * 0.5 * light)
    joint = np.clip(1 - inside / 0.018, 0, 1)[..., None] * 0.72
    paint = paint * (1 - joint) + INK * joint
    alpha = np.clip(np.maximum(inside, rim - 0.06) * CELL * 0.7 + 0.8, 0, 1)
    line = np.asarray(Image.fromarray(np.uint8(alpha * 255)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(0.8)), np.float32)[..., None] / 255
    paint = INK * (1 - line) + paint * line
    paint = np.clip(paint, 0, 255) @ DUSK.T
    return Image.fromarray(np.dstack([np.clip(paint, 0, 255), alpha * 255]).astype(np.uint8))


if __name__ == '__main__':
    picture = wall()
    picture.save(OUT / 'wall-6.webp', quality=84, method=6)
    print(picture.size, round((OUT / 'wall-6.webp').stat().st_size / 1024, 1), 'KB')
