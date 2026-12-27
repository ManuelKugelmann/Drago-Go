"""More plants out of the painted ones, by bending them, so that not every crown and every clump beside each other is the same.

  python scripts/bend-plants.py [folder]     writes into public/art: sprites/tree-beech.webp (the poplar, grown broad), sprites/tree-elm.webp (the linden, higher and narrower)
                                             encounter/reeds-2.webp (reeds in the wind: low on one side, the high ones lean over)
                                             adventure/desert-palm-3.webp (a young palm: a short trunk that bends) and cave-stalagmite-3.webp (high at the right, low at the left)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
LOOSE = 0.012  # share of the picture by which every spot lies beside itself: no outline is a stretched copy


def loose(size, seed, share):
    chance = np.random.default_rng(seed); return [cv2.resize(chance.uniform(-1, 1, (6, 6)).astype(np.float32), size, interpolation=cv2.INTER_CUBIC) * LOOSE * share for _ in 'xy']


def beech(u, v):
    """The poplar's crown is broadest in its lower half now, and leans a little."""
    up = np.clip((0.74 - v) / 0.74, 0, 1); broad = 1.14 + 0.56 * np.clip(np.sin(np.clip(up * 1.12, 0, 1) * np.pi), 0, 1) ** 0.75; return 0.5 + (u - 0.5 - 0.035 * up ** 1.5) / broad, v * 1.02 - 0.02


def elm(u, v):
    """The linden with a waist in its crown, which leans the other way."""
    up = np.clip((0.62 - v) / 0.62, 0, 1); narrow = 0.80 + 0.09 * np.sin(up * 8 + 0.6); return 0.5 + (u - 0.5 + 0.05 * up) / narrow, np.where(v < 0.62, v * 0.68 / 0.62, 0.68 + (v - 0.62) * 0.32 / 0.38)


def windy(u, v):
    """Reeds: the farther up the more they lean to the right; those at the left are young ones."""
    up = np.clip(1 - v, 0, 1); root = 0.44 + (u - 0.44 - 0.20 * up ** 1.8) / 1.02; high = 0.66 + 0.34 * np.clip((root - 0.05) / 0.5, 0, 1) - 0.12 * np.clip((root - 0.72) / 0.28, 0, 1); return root, 1 - up / high


def young(u, v):
    """The palm with less than half its trunk, which leans to the left and rises again."""
    up = np.clip(1 - v, 0, 1); root = np.where(v > 0.86, 0.86 + (v - 0.86), np.where(v > 0.74, 0.56 + (v - 0.74) * 0.30 / 0.12, (v - 0.74) * 0.98 + 0.56)); return 0.5 + (u - 0.53 + 0.10 * np.sin(np.clip(up / 0.5, 0, 1) * np.pi / 2)) / 1.02, root


def uneven(u, v):
    """Stalagmites of other heights: from low at the left to high at the right, closer together there."""
    root = u + 0.05 * np.sin(u * 2 * np.pi); high = 0.62 + 0.62 * np.clip((root - 0.30) / 0.45, 0, 1) ** 1.3 + 0.12 * np.sin(root * 11); return root, 1 - np.clip(1 - v, 0, 1) / high


# which picture out of which, how, its own chance, its size, above which row it is loose
PLANTS = {'sprites/tree-beech': ('sprites/tree-poplar', beech, 3, (384, 384), 0.7), 'sprites/tree-elm': ('sprites/tree-linden', elm, 8, (384, 384), 0.7), 'encounter/reeds-2': ('encounter/reeds', windy, 5, (380, 399), 0.9),
          'adventure/desert-palm-3': ('adventure/desert-palm', young, 6, (384, 384), 0.6), 'adventure/cave-stalagmite-3': ('adventure/cave-stalagmite', uneven, 9, (384, 384), 0.75)}

if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    for name, (plant, way, seed, (w, h), root) in PLANTS.items():
        art = np.asarray(Image.open(ART / f'{plant}.webp').convert('RGBA')).astype(np.float32) / 255; tall, wide = art.shape[:2]; art[..., :3] *= art[..., 3:]
        y, x = np.mgrid[0:h, 0:w].astype(np.float32) + 0.5; y /= h; x = 0.5 + (x / w - 0.5) * (w / h) / (wide / tall); beside = loose((w, h), seed, np.clip((root - y) / 0.15, 0, 1)); u, v = way(x + beside[0], y + beside[1])
        out = cv2.remap(art, (u * wide - 0.5).astype(np.float32), (v * tall - 0.5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 1); out[..., :3] = (out[..., :3] / np.maximum(out[..., 3:], 1e-3)).clip(0, 1)
        there = out[..., 3] > 0.5; rows, columns = np.flatnonzero(there.any(1)), np.flatnonzero(there.any(0)); foot = np.flatnonzero(there[int(h * 0.9):].any(0)); print(name, (w, h), 'rows', rows[0], rows[-1], 'columns', columns[0], columns[-1], f'foot {np.ptp(foot) / w:.2f}')
        (folder / name).parent.mkdir(parents=True, exist_ok=True); Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(folder / f'{name}.webp', quality=88, method=6)
