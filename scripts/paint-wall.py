"""A wall of an old temple in the desert, with a niche for every number stone (public/art/boards/).

  python scripts/paint-wall.py   -> wall-6 .webp
Cells are equal squares. The picture is 6.6 cells wide and 7.2 high: the 6 x 6 niches begin 0.3 cells from the left and 0.8 from the top.
Above them runs a frieze whose upper edge has crumbled, below them the foot of the wall.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
patches = import_module('paint-stones').patches
CELL, N, LEFT, TOP, WIDE, HIGH = 136, 6, 0.3, 0.8, 6.6, 7.2
DUSK = np.array([[0.699, 0.351, -0.065], [0.087, 0.738, 0.089], [0.195, 0.083, 0.575]], np.float32)  # the light of the evening it stands in
SAND, INK = np.array([198, 172, 132], np.float32), np.array([66, 44, 30], np.float32)


def box(x, y, left, top, right, bottom, corner):
    """How far a point is inside of a box with round corners, in cells; below 0 outside."""
    dx, dy = np.abs(x - (left + right) / 2) - (right - left) / 2 + corner, np.abs(y - (top + bottom) / 2) - (bottom - top) / 2 + corner
    return corner - np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - np.minimum(np.maximum(dx, dy), 0)


def wall():
    rng, size = np.random.default_rng(8), (round(WIDE * CELL), round(HIGH * CELL))
    y, x = (np.mgrid[0:size[1], 0:size[0]].astype(np.float32) + 0.5) / CELL
    ragged = 0.012 * patches(rng, size, 60) + 0.012 * patches(rng, size, 22)
    # its blocks: one for every niche, longer ones in the frieze and at the foot, narrow ones at the sides
    blocks = [(LEFT + a, TOP + b, LEFT + a + 1, TOP + b + 1) for a in range(N) for b in range(N)]
    for b in range(N):
        blocks += [(0.02, TOP + b, LEFT, TOP + b + 1), (LEFT + N, TOP + b, WIDE - 0.02, TOP + b + 1)]
    edges = [0.02, 1.15, 2.5, 3.6, 5.05, WIDE - 0.02]
    blocks += [(a, 0.34 - drop, b, TOP) for a, b, drop in zip(edges, edges[1:], (0.0, 0.2, 0.3, 0.12, -0.1))]
    foot = [0.0, 0.9, 2.2, 3.4, 4.3, 5.6, WIDE]
    blocks += [(a, TOP + N, b, HIGH - 0.03) for a, b in zip(foot, foot[1:])]
    height, inside, tone = np.zeros(x.shape, np.float32), np.full(x.shape, -1.0, np.float32), np.ones(x.shape, np.float32)
    for left, top, right, bottom in blocks:
        near = box(x, y, left, top, right, bottom, 0.05) + ragged
        inside = np.maximum(inside, near)
        height += 9 * np.clip(near / 0.05, 0, 1)
        tone = np.where(near > 0, 1 + rng.uniform(-0.055, 0.055), tone)
    niche = np.full(x.shape, -1.0, np.float32)
    for a in range(N):
        for b in range(N):
            niche = np.maximum(niche, box(x, y, LEFT + a + 0.075, TOP + b + 0.065, LEFT + a + 0.925, TOP + b + 0.935, 0.3) + ragged * 0.5)
    height -= 26 * np.clip(niche / 0.07 + 0.5, 0, 1)
    # a row of carved waves in the frieze, worn
    wave = np.abs(y - 0.63 - 0.055 * np.sin(x * math.tau / 0.55)) * CELL
    carved = np.exp(-(wave / 2.6) ** 2) * np.clip(0.55 + 0.9 * patches(rng, size, 9), 0, 1) * (np.abs(x - WIDE / 2) < WIDE / 2 - 0.22)
    height -= 5 * carved
    height += 1.6 * patches(rng, size, 40) + 2.4 * patches(rng, size, 13)
    slope_y, slope_x = np.gradient(ndimage.gaussian_filter(height, 1.1))
    light = np.clip((slope_x + slope_y * 1.25) * 0.24, -1, 1)[..., None]  # from the upper left
    broad = patches(rng, size, 11) * 0.6 + patches(rng, size, 30) * 0.4
    paint = SAND * tone[..., None] * (1 + 0.055 * (np.round(broad * 3) / 3 + broad)[..., None] + 0.05 * (rng.random((*x.shape, 1)) - 0.5))
    paint *= 1 + 0.035 * patches(rng, size, 5)[..., None] * np.array([0.6, 0, -1.3], np.float32)
    # inside of a niche it is dark, most of all at the top, where the wall throws its shadow
    deep = np.clip(niche / 0.05 + 0.5, 0, 1)
    down = np.clip(((y - TOP) % 1 - 0.07) / 0.5, 0, 1)
    paint *= (1 - deep * (0.62 - 0.24 * down))[..., None]
    paint = np.where(light < 0, paint * (1 + 0.62 * light), paint + (np.array([255, 240, 208]) - paint) * 0.5 * light)
    joint = np.clip(1 - inside / 0.018, 0, 1)[..., None] * 0.72
    paint = paint * (1 - joint) + INK * joint
    alpha = np.clip(np.maximum(inside, box(x, y, 0.04, TOP - 0.1, WIDE - 0.04, HIGH - 0.06, 0.03)) * CELL * 0.7 + 0.8, 0, 1)
    rim = np.asarray(Image.fromarray(np.uint8(alpha * 255)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(0.8)), np.float32)[..., None] / 255
    paint = INK * (1 - rim) + paint * rim
    paint = np.clip(paint, 0, 255) @ DUSK.T
    return Image.fromarray(np.dstack([np.clip(paint, 0, 255), alpha * 255]).astype(np.uint8))


if __name__ == '__main__':
    picture = wall()
    picture.save(OUT / 'wall-6.webp', quality=84, method=6)
    print(picture.size, round((OUT / 'wall-6.webp').stat().st_size / 1024, 1), 'KB')
