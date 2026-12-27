"""The rails the ember train of Brückenbauer runs on: public/art/things/train-rail.webp and train-bed.webp. The train itself: cut-train.py.

Usage: python scripts/join-train.py [rail] [bed]
One cell of track, CELL px long, that joins on to itself, seen exactly from the side, light from the upper left; bed: with the gravel it lies in.
"""
import sys

import numpy as np

from joinery import ART, FINE
from smithy import INK, PLATE, STEEL, TAR, Bench, box, metal

CELL = 240 / 1.4  # as in the picture of the wagon


def rail(bed):
    """One cell of track that joins on to itself: an iron rail on two sleepers, seen from the side; bed: with the gravel it lies in on the ground."""
    wide = round(CELL); p = Bench(wide * 3, 44); rng = np.random.default_rng(71)
    if bed:
        p.shape(box(p, -30, 19, wide * 3 + 30, 39, 4) * FINE, (84, 74, 64), 0, line=0, round_=3, strength=0, tone=INK)
        stones = sorted(((x, y, r, t) for x, y, r, t in zip(rng.uniform(0, wide, 150), rng.uniform(17, 38, 150), rng.uniform(3.0, 5.4, 150), rng.random(150))), key=lambda one: one[1])
        for x, y, r, t in stones:
            for k in range(3):
                here = p.part(x + k * wide - r, y - r, x + k * wide + r, y + r); gx, gy = here.grid()
                here.shape((r - np.hypot(gx - x - k * wide, (gy - y) * 1.35)) * FINE, np.array((128, 118, 106)) * (0.82 + 0.34 * t), 0.2, line=0.4, round_=4, tone=INK)
    for k in range(6): p.lay(TAR if k % 2 else np.array(TAR) * 1.08, (wide * (0.25 + 0.5 * k) - 21, 24), (wide * (0.25 + 0.5 * k) + 21, 24), 14, 72 + k % 2, shade=0.3)
    for y0, y1, tone in ((13, 17.5, PLATE), (6, 14, PLATE), (1, 7, STEEL)):
        metal(p, box(p, -30, y0, wide * 3 + 30, y1, 1.5), tone, 74, shade=0.2, line=0.5, round_=2.5)
    for k in range(6): metal(p, box(p, wide * (0.25 + 0.5 * k) - 7, 12, wide * (0.25 + 0.5 * k) + 7, 19, 2), STEEL, 75, line=0.45, round_=2)
    return p.done().crop((wide, 0, wide * 2, 44 if bed else 33))


if __name__ == '__main__':
    for part in sys.argv[1:] or ('rail', 'bed'): rail(part == 'bed').save(ART / 'things' / f'train-{part}.webp', quality=88, method=6)
