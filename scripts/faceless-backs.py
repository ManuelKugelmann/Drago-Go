"""Takes the flat strip of a face off heads that are seen from behind: without its snout it looked bent. The line of the head is closed where it was.
  python scripts/faceless-backs.py [species ...]   changes in place: public/art/dragons/turns/<species>.webp; then scripts/bare-heads.py for the same species
rim: the edge of the head from the horn down to the wing; off: what goes beside it, down to the upper line of the wing. px of the cell.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art/dragons/turns'
CELL, FINE, LINE = 320, 8, 1.9  # px of a cell; steps a px while cutting; px the outline is wide
CELLS = {'halfBack': 1, 'back': 2}
STRIPS = {
    'frostling': [('halfBack', [(123, 71), (121.2, 80), (120.8, 90), (122.5, 101)], [(118, 93.8), (110, 90.8), (100, 92), (100, 70)])],
    'sandschnauz': [('halfBack', [(120.5, 68), (121.5, 78), (121.5, 90), (123.5, 100), (127, 108)], [(120, 106.4), (112, 108), (100, 110), (100, 70)])],
    'kohlebauch': [('halfBack', [(126, 78), (126.5, 90), (127.5, 100), (130, 111)], [(121, 106.6), (113, 102), (106, 97), (100, 95.5), (100, 72), (116, 72), (119, 73.4), (122.5, 74.6)]),
                   ('back', [(186, 74), (185, 90), (184, 100), (185.5, 110)], [(200, 110), (200, 74)])],
    'glitzerfirn': [('halfBack', [(129.6, 72.5), (130, 82), (131, 92), (134, 102)], [(126, 101.2), (115, 99.4), (105, 98), (105, 70)])],
    'zapfenzahn': [('halfBack', [(126.6, 69), (124.8, 78), (124, 92), (124.5, 105), (128.5, 119)], [(121, 117), (112, 113.8), (100, 114), (100, 68)])],
    'perlenauge': [('halfBack', [(114.4, 76), (114.8, 86), (115.8, 98), (117.5, 108), (122, 118)], [(112, 121), (100, 122), (100, 76)])],
}

def bent(points, steps=12):
    """A smooth line through the points (Catmull-Rom)."""
    p = np.array([points[0], *points, points[-1]], float)
    out = [0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
           for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for t in np.linspace(0, 1, steps, endpoint=False)]
    return np.array([*out, p[-1]])

def drawn(paint):
    large = np.zeros((CELL * FINE, CELL * FINE), np.uint8)
    paint(large)
    return cv2.resize(large, (CELL, CELL), interpolation=cv2.INTER_AREA)[..., None] / 255

def without(cell, rim, off):
    line = bent(rim)
    gone = drawn(lambda to: cv2.fillPoly(to, [np.int32(np.r_[line, off] * FINE)], 255))
    inked = drawn(lambda to: cv2.polylines(to, [np.int32(line * FINE)], False, 255, int(LINE * FINE), cv2.LINE_AA)) * (cell[..., 3:] > 0.02)
    dark = cell[(cell[..., 3] > 0.95) & (cell[..., :3].sum(-1) < 0.6)][:, :3]
    flat = cell.copy()
    flat[..., :3] *= flat[..., 3:]
    flat *= 1 - gone
    flat = flat * (1 - inked) + np.r_[np.median(dark, 0), 1] * inked
    flat[..., :3] /= np.maximum(flat[..., 3:], 1e-4)
    return flat

for species in sys.argv[1:] or STRIPS:
    strip = np.array(Image.open(ART / f'{species}.webp').convert('RGBA')) / 255
    for name, rim, off in STRIPS[species]:
        at = slice(CELLS[name] * CELL, (CELLS[name] + 1) * CELL)
        strip[:, at] = without(strip[:, at], rim, off)
    Image.fromarray(np.uint8(np.clip(strip, 0, 1) * 255 + 0.5)).save(ART / f'{species}.webp', quality=90, method=6)
    print(species)
