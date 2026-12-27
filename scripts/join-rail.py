"""The rails the ember train runs on: public/art/things/train-rail.webp. The engine itself: cut-engine.py.

Usage: python scripts/join-rail.py
One cell of track, CELL px long, that joins on to itself, seen exactly from the side, light from the upper left.
"""
import numpy as np

from joinery import ART
from smithy import PLATE, STEEL, TAR, Bench, box, metal

CELL = 240 / 1.4  # px


def rail():
    """One cell of track that joins on to itself: an iron rail on two sleepers, seen from the side."""
    wide = round(CELL); p = Bench(wide * 3, 44)
    for k in range(6): p.lay(TAR if k % 2 else np.array(TAR) * 1.08, (wide * (0.25 + 0.5 * k) - 21, 24), (wide * (0.25 + 0.5 * k) + 21, 24), 14, 72 + k % 2, shade=0.3)
    for y0, y1, tone in ((13, 17.5, PLATE), (6, 14, PLATE), (1, 7, STEEL)):
        metal(p, box(p, -30, y0, wide * 3 + 30, y1, 1.5), tone, 74, shade=0.2, line=0.5, round_=2.5)
    for k in range(6): metal(p, box(p, wide * (0.25 + 0.5 * k) - 7, 12, wide * (0.25 + 0.5 * k) + 7, 19, 2), STEEL, 75, line=0.45, round_=2)
    return p.done().crop((wide, 0, wide * 2, 33))


if __name__ == '__main__':
    rail().save(ART / 'things' / 'train-rail.webp', quality=88, method=6)
