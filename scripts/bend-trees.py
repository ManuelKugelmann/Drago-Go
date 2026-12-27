"""Two more broad-leaved trees out of the painted ones, so that not every crown in a wood is the same.

  python scripts/bend-trees.py [folder]     writes public/art/sprites/tree-beech.webp (the poplar, grown broad) and tree-elm.webp (the linden, higher and narrower)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
SIZE = 384
LOOSE = 0.012  # share of the picture by which every spot lies beside itself: no outline is a stretched copy


def loose(seed, crown):
    chance = np.random.default_rng(seed); return [cv2.resize(chance.uniform(-1, 1, (6, 6)).astype(np.float32), (SIZE, SIZE), interpolation=cv2.INTER_CUBIC) * LOOSE * crown for _ in 'xy']


def beech(u, v):
    """The poplar's crown is broadest in its lower half now, and leans a little."""
    up = np.clip((0.74 - v) / 0.74, 0, 1); broad = 1.14 + 0.56 * np.clip(np.sin(np.clip(up * 1.12, 0, 1) * np.pi), 0, 1) ** 0.75; return 0.5 + (u - 0.5 - 0.035 * up ** 1.5) / broad, v * 1.02 - 0.02


def elm(u, v):
    """The linden with a waist in its crown, which leans the other way."""
    up = np.clip((0.62 - v) / 0.62, 0, 1); narrow = 0.80 + 0.09 * np.sin(up * 8 + 0.6); return 0.5 + (u - 0.5 + 0.05 * up) / narrow, np.where(v < 0.62, v * 0.68 / 0.62, 0.68 + (v - 0.62) * 0.32 / 0.38)


TREES = {'tree-beech': ('tree-poplar', beech, 3), 'tree-elm': ('tree-linden', elm, 8)}

if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'sprites'; folder.mkdir(parents=True, exist_ok=True)
    y, x = (np.mgrid[0:SIZE, 0:SIZE].astype(np.float32) + 0.5) / SIZE
    for name, (tree, way, seed) in TREES.items():
        art = np.asarray(Image.open(ART / f'sprites/{tree}.webp').convert('RGBA')).astype(np.float32) / 255; h, w = art.shape[:2]; art[..., :3] *= art[..., 3:]
        beside = loose(seed, np.clip((0.7 - y) / 0.15, 0, 1)); u, v = way(x + beside[0], y + beside[1])
        out = cv2.remap(art, (u * w - 0.5).astype(np.float32), (v * h - 0.5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 1); out[..., :3] = (out[..., :3] / np.maximum(out[..., 3:], 1e-3)).clip(0, 1)
        there = np.argwhere(out[..., 3] > 0.5); print(name, 'rows', there[:, 0].min(), there[:, 0].max(), 'columns', there[:, 1].min(), there[:, 1].max())
        Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(folder / f'{name}.webp', quality=88, method=6)
