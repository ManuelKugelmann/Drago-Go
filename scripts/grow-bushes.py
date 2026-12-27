"""Two more bushes out of our one painted bush (public/art/encounter/bush.webp), put together from a large and a small one as cut-rocks.py does with rocks, so that not the same one stands there several times.

  python scripts/grow-bushes.py [folder]     writes sprites/bush-wide.webp (long, a small one before the large one) and bush-tall.webp (grown up, a small one at its foot)
"""
import importlib
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

rocks = importlib.import_module('cut-rocks')
# each piece: how far its crown leans (share of its width), seed of its bend, width and height (px), where its middle and its foot lie (px); the later one stands before the earlier
BUSHES = {'bush-wide': ((410, 236), [(-0.05, 31, 280, 226, 144, 236), (0.06, 12, 192, 124, 310, 236)]), 'bush-tall': ((290, 290), [(0.05, 17, 236, 280, 168, 290), (-0.04, 8, 140, 92, 74, 290)])}
LOOSE = 0.035  # share of its size by which a spot of the crown lies beside itself: the two are no copies of each other

def grown(bush, lean, seed, wide, high):
    """The bush so many px large, its foot as it was, its crown a little different."""
    h, w = bush.shape[:2]; chance = np.random.default_rng(seed); y, x = np.mgrid[0:high, 0:wide].astype(np.float32); x, y = (x + 0.5) / wide, (y + 0.5) / high; up = 1 - y
    beside = [cv2.resize(chance.uniform(-1, 1, (4, 5)).astype(np.float32), (wide, high), interpolation=cv2.INTER_CUBIC) * LOOSE * np.clip(up / 0.3, 0, 1) for _ in 'xy']; u, v = (x - 0.5 - lean * up) * 1.06 + 0.5 + beside[0], 1 - up * 1.05 + beside[1]
    return cv2.remap(bush, (u * w - 0.5).astype(np.float32), (v * h - 0.5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 1)


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else rocks.ART
    bush = np.asarray(Image.open(rocks.ART / 'encounter/bush.webp').convert('RGBA')).astype(np.float32) / 255; bush[..., :3] *= bush[..., 3:]
    for name, (size, parts) in BUSHES.items(): one = rocks.built(bush, size, parts, piece=grown); rocks.save(folder, f'sprites/{name}', one[..., :3], one[..., 3])
