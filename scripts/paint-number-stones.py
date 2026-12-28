"""Stones a number is written on (public/art/boards/), matt, each with a shape of its own.

  python scripts/paint-number-stones.py   -> number-1 .. number-6, weight-1, weight-2 .webp
number: loose stones of the garden wall (paint-garden-wall.py) for "Verliebte Zahlen", each in its joint, a dark rim that runs out.
weight: hewn blocks for the scales of "Was ist mehr?", seen a little from above. They are shown a little wider or higher than painted, never put together
from pieces, and coloured by the games when they are chosen or right (lovers.css, compare.css in src/games/).
"""
import math
from importlib import import_module
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

stones = import_module('paint-stones')
OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
SIZE, RIM = (300, 212), 9  # px of a picture; of the joint around the stone
BLOCK, EDGE = (420, 336), 5  # the same of a block, which has only a line around it
JOINT = np.array([52, 42, 32], np.float32)
# corners as shares of the width and the height, clockwise from the upper left; the colour; cracks; lichen
KINDS = [
    ([(0.02, 0.14), (0.46, 0.0), (0.96, 0.05), (1.0, 0.8), (0.7, 1.0), (0.06, 0.95)], (214, 201, 172), 0, 0.15),
    ([(0.1, 0.0), (0.92, 0.03), (1.0, 0.44), (0.94, 1.0), (0.04, 0.96), (0.0, 0.36)], (206, 198, 178), 1, 0.3),
    ([(0.0, 0.06), (0.5, 0.05), (0.99, 0.0), (0.95, 0.9), (0.36, 1.0), (0.05, 0.86)], (219, 200, 166), 0, 0.3),
    ([(0.04, 0.0), (0.64, 0.02), (1.0, 0.2), (0.97, 1.0), (0.45, 0.97), (0.0, 0.88)], (210, 196, 166), 1, 0.15),
    ([(0.05, 0.05), (0.93, 0.0), (1.0, 0.62), (0.9, 1.0), (0.12, 0.98), (0.0, 0.6)], (202, 193, 172), 0, 0.4),
    ([(0.01, 0.0), (0.4, 0.03), (0.94, 0.1), (1.0, 0.95), (0.56, 0.96), (0.08, 1.0)], (216, 197, 170), 1, 0.2),
]
# the same; then where the edge of its upper side runs, from the left to the right
BLOCKS = [
    ([(0.05, 0.05), (0.3, 0.0), (0.88, 0.02), (0.96, 0.2), (1.0, 0.72), (0.94, 1.0), (0.08, 1.0), (0.0, 0.66), (0.01, 0.2)], (201, 190, 168), 2, 0.1, (0.2, 0.17, 0.21)),
    ([(0.1, 0.02), (0.6, 0.04), (0.93, 0.0), (1.0, 0.24), (0.97, 0.7), (0.99, 1.0), (0.05, 1.0), (0.03, 0.6), (0.0, 0.18)], (207, 192, 163), 1, 0.12, (0.17, 0.22, 0.18)),
]


def shape(rng, corners, size=SIZE, rim=RIM, first=0.16):
    """The corners worn round, the sides a little uneven. -> [(x, y)] in px"""
    wide, high = size[0] - 2 * rim, size[1] - 2 * rim
    points = [(rim + x * wide, rim + y * high) for x, y in corners]
    for share in (first, 0.25, 0.25, 0.25):
        points = [(a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at) for a, b in zip(points, points[1:] + points[:1]) for at in (share, 1 - share)]
    waves = [(n, rng.random() * math.tau, size) for n, size in ((4, 0.7), (7, 0.6), (13, 0.5), (23, 0.3))]
    middle = (size[0] / 2, size[1] / 2)
    out = []
    for x, y in points:
        around = math.atan2((y - middle[1]) / high, (x - middle[0]) / wide)
        by = sum(math.sin(n * around + phase) * size for n, phase, size in waves)
        far = math.hypot(x - middle[0], y - middle[1])
        out.append((x + (x - middle[0]) / far * by, y + (y - middle[1]) / far * by))
    return out


def painted(seed, corners, colour, cracks, lichen):
    edge = shape(np.random.default_rng(seed), corners)
    stone = stones.stone(seed, SIZE, colour, 0, 9, 0, 2, cracks, lichen, edge)
    solid = np.asarray(stone.getchannel('A'), np.float32) / 255
    joint = np.asarray(stone.getchannel('A').filter(ImageFilter.GaussianBlur(RIM * 0.42)), np.float32) / 255
    around = np.clip(joint * 1.7, 0, 1) * 0.75 * (1 - solid)
    alpha = solid + around
    paint = np.asarray(stone.convert('RGB'), np.float32) * solid[..., None] + JOINT * around[..., None]
    return Image.fromarray(np.uint8(np.clip(np.dstack([paint / np.maximum(alpha, 1e-3)[..., None], alpha * 255]), 0, 255)), 'RGBA')


def hewn(seed, corners, colour, cracks, lichen, brow):
    """A block: its upper side catches the light, its edge is worn bright, its right side turns away."""
    rng, (wide, high) = np.random.default_rng(seed), BLOCK
    stone = stones.stone(seed, BLOCK, colour, 0, 7, 0, 2, cracks, lichen, shape(rng, corners, BLOCK, EDGE, 0.12))
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    waver = 3 * np.sin(x / 23 + seed) + 2 * np.sin(x / 9.5 + 2 * seed)
    below = y - (np.interp(x[0], np.linspace(0, wide, len(brow)), brow) * high + waver)  # px below the edge of the upper side
    top, worn = np.clip(0.5 - below / 3, 0, 1), np.exp(-(((below - 3) / 4.5) ** 2))
    away = np.clip((x - wide * 0.89 - 5 * np.sin(y / 31 + seed)) / 9, 0, 1) * np.clip(below / 14, 0, 1)
    strokes = stones.patches(rng, BLOCK, 9, 0.5) * 0.06 * (1 - top)  # the marks of the chisel, broad and faint
    paint = np.asarray(stone.convert('RGB'), np.float32) * (0.98 + 0.15 * top + 0.14 * worn - 0.2 * away - 0.12 * np.clip(below / high, 0, 1) + strokes)[..., None]
    return Image.fromarray(np.uint8(np.clip(np.dstack([paint, np.asarray(stone.getchannel('A'), np.float32)]), 0, 255)), 'RGBA')


if __name__ == '__main__':
    pictures = {f'number-{n}': painted(60 + n, *kind) for n, kind in enumerate(KINDS, 1)} | {f'weight-{n}': hewn(80 + n, *kind) for n, kind in enumerate(BLOCKS, 1)}
    for name, picture in pictures.items():
        out = OUT / f'{name}.webp'
        picture.save(out, quality=82, method=6)
        print(name, round(out.stat().st_size / 1024, 1), 'KB')
