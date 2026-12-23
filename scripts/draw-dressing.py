"""Draws small head pieces that `anyone` can wear, on the head of frostling.

Writes public/art/dragons/worn/<thing>.webp and its entry in src/data/dragonDressing.js, in the form of cut-dressing.py, which keeps what is `drawn`.
Drawn in percent of the cell of the painting. Run by hand: python scripts/draw-dressing.py [thing ...]
"""
import json
import re
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from cel import painted

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'src/data/dragonDressing.js'
CELL = {'side': 448, 'front': 320, 'halfBack': 320, 'back': 320}  # px, as in the paintings
RIM, INK = 0.72, '#1f1a26'  # the outline of the paintings, percent of the cell


def shape(path, colour, wide=RIM):
    return f'<path d="{path}" fill="{colour}" stroke="{INK}" stroke-width="{wide}" stroke-linejoin="round"/>'


def shaded(key, path, light, mid, dark, extra=''):
    """A shape lit from the upper left, its shade on the lower right."""
    return (f'<defs><clipPath id="{key}"><path d="{path}"/></clipPath></defs><path d="{path}" fill="{dark}"/><g clip-path="url(#{key})">'
            f'<path d="{path}" fill="{mid}" transform="translate(-0.7 -0.9)"/><path d="{path}" fill="{light}" transform="translate(-1.9 -2.3)"/>{extra}</g>'
            f'<path d="{path}" fill="none" stroke="{INK}" stroke-width="{RIM}" stroke-linejoin="round"/>')


def put(x, y, drawing, lean=0, size=1.0, thin=1.0):
    """A small thing, its foot at (x, y); thin: how much narrower it looks when seen askew."""
    return f'<g transform="translate({x} {y}) rotate({lean}) scale({size * thin:.3f} {size:.3f})">{drawing}</g>'


def wing(key, side, light, mid, dark):
    """The two wings of a butterfly on one side; side: 1 right, -1 left."""
    d = [f'M0 -3.4C{side * 2} -9.6 {side * 8.4} -10.4 {side * 8.2} -6.4C{side * 8} -3.6 {side * 4} -2.2 0 -2.6Z', f'M0 -2.8C{side * 4.6} -3.4 {side * 6.8} -1.4 {side * 5.8} 0.8C{side * 4.4} 2.6 {side * 1} 0.6 0 -1.6Z']
    spots = f'<circle cx="{side * 5.9}" cy="-6.6" r="1.1" fill="#fff"/><circle cx="{side * 3.6}" cy="-5.2" r="0.7" fill="#fff"/>'
    return shaded(f'{key}low', d[1], light, mid, dark) + shaded(f'{key}up', d[0], light, mid, dark, spots)


def butterfly(key, left=True):
    wings = ('#ffe48a', '#ffb84a', '#ef7a43')
    feelers = ''.join(f'<path d="M0 -4.4Q{s * 0.6} -7.4 {s * 2.2} -8.2" fill="none" stroke="{INK}" stroke-width="0.6" stroke-linecap="round"/><circle cx="{s * 2.3}" cy="-8.3" r="0.55" fill="{INK}"/>' for s in (1, -1))
    return (wing(f'{key}l', -1, *wings) if left else '') + wing(f'{key}r', 1, *wings) + feelers + shape('M-0.9 -3.6Q0 -5.8 0.9 -3.6L0.8 0.4Q0 1.8 -0.8 0.4Z', '#6a4a86', 0.55)


def shell(key):
    fan = 'M-1.8 0.6L-5.8 -3.4Q-6.9 -5.4 -5.4 -6.4Q-5 -8.5 -3 -8.3Q-1.9 -9.9 0 -9.5Q1.9 -9.9 3 -8.3Q5 -8.5 5.4 -6.4Q6.9 -5.4 5.8 -3.4L1.8 0.6Q0 1.6 -1.8 0.6Z'
    ribs = ''.join(f'<path d="M{x * 0.22:.2f} -0.6L{x} {y}" fill="none" stroke="#d9738f" stroke-width="0.6" stroke-linecap="round"/>' for x, y in ((-4.6, -4.8), (-2.5, -6.9), (0, -7.7), (2.5, -6.9), (4.6, -4.8)))
    return shaded(key, fan, '#fff1ea', '#ffd0cd', '#f29dae', ribs)


def oak(key):
    """An oak leaf and two acorns."""
    way = 'M0 0Q-2.4 -0.8 -3.2 -2.4Q-5 -2.2 -5 -4Q-7 -4.4 -6.4 -6.2Q-7.6 -7.6 -6.2 -8.4Q-6 -10.2 -4.2 -9.4Q-3 -10.4 -2.2 -8.6Q-0.6 -8.6 -0.9 -6.6Q0.6 -6 -0.1 -4.4Q1 -2.6 0 0Z'
    vein = '<path d="M-0.4 -1Q-2.6 -4.6 -5 -8" fill="none" stroke="#4f8a34" stroke-width="0.55" stroke-linecap="round"/>'
    nut = lambda n, x, y, lean: put(x, y, shaded(f'{key}n{n}', 'M-1.9 -0.4Q-2 3 0 4.4Q2 3 1.9 -0.4Z', '#f4cf86', '#dd9f4c', '#a96a2c') + shaded(f'{key}c{n}', 'M-2.6 0.2Q-2.8 -2.6 0 -2.7Q2.8 -2.6 2.6 0.2Q0 1 -2.6 0.2Z', '#a97c50', '#8a5f38', '#5f3e24') + f'<path d="M0 -2.7V-3.8" stroke="{INK}" stroke-width="0.9" stroke-linecap="round"/>', lean)
    return shaded(f'{key}leaf', way, '#c5ea78', '#8fcb52', '#5a9a3c', vein) + nut(1, 4.4, -3.4, -26) + nut(2, 0.8, -2.8, 8)


def crystals(key):
    """Three clear crystals of ice."""
    def one(n, x, lean, long, wide):
        d = f'M{-wide} 0L{-wide * 1.1:.2f} {-long * 0.68:.2f}L0 {-long}L{wide * 1.1:.2f} {-long * 0.68:.2f}L{wide} 0Z'
        glint = f'<path d="M0 {-long}L{-wide * 0.2:.2f} {-long * 0.6:.2f}L0 0" fill="none" stroke="#fff" stroke-width="0.6"/><path d="M{-wide * 0.7:.2f} {-long * 0.6:.2f}V{-long * 0.25:.2f}" stroke="#fff" stroke-width="0.8" stroke-linecap="round"/>'
        return put(x, 0, shaded(f'{key}{n}', d, '#f1fcff', '#b4e8fb', '#6fb7ea', glint), lean)
    return one(1, -2.8, -30, 7.6, 1.7) + one(2, 2.8, 28, 8, 1.7) + one(3, 0, 0, 11, 2.1)


def feather(key):
    vane = 'M0 0.6Q-3.6 -3.4 -2.9 -8.4Q-2 -12.6 2.4 -14.6Q4.6 -9.6 3 -5.2Q2 -1.8 0 0.6Z'
    bands = '<path d="M-6 -9.4L8 -12.2V-18H-6Z" fill="#ff8f6b"/><path d="M-6 -7.4L8 -10.2" stroke="#fff" stroke-width="1.1"/>'
    notch = f'<path d="M-3 -6L-1.4 -5.2M3.6 -7.4L2.2 -6" stroke="{INK}" stroke-width="0.6" stroke-linecap="round"/>'
    return shaded(key, vane, '#c8f5ea', '#66d0c4', '#2f9aa4', bands) + '<path d="M0 1.4Q-0.4 -6 1.8 -12.4" fill="none" stroke="#fff6dc" stroke-width="0.8" stroke-linecap="round"/>' + notch


def everyone(draw, size=1.0, lean=0, askew=0.86):
    """A thing for any dragon, drawn on the head of frostling, between its horns."""
    return ('frostling', {'side': put(66.4, 23, draw('s'), lean + 8, size, askew), 'front': put(51, 18.4, draw('f'), lean, size * 0.94), 'halfBack': put(49.4, 20, draw('h'), lean - 3, size * 0.94, 0.94), 'back': put(50, 20, draw('b'), lean, size * 0.94)})


THINGS = {
    'butterfly': everyone(butterfly, 0.98, askew=0.8),
    'shell': everyone(shell),
    'acorns': everyone(oak, 1.14),
    'iceCrystals': everyone(crystals, 0.98),
    'feather': everyone(feather, 1.06, -10),
}


def bake(thing):
    of, views = THINGS[thing]
    found, pieces, x = {}, [], 0
    for view, svg in views.items():
        cell = np.asarray(painted([(f'{thing}-{view}', svg)], CELL[view])[f'{thing}-{view}'].convert('RGBA'))
        ys, xs = np.nonzero(cell[..., 3] > 8)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        piece = cell[box[1]:box[3], box[0]:box[2]]
        found[view] = {'from': [x, 0, piece.shape[1], piece.shape[0]], 'at': [round(v / CELL[view], 4) for v in box]}
        pieces.append((x, piece))
        x += piece.shape[1] + 4
    sheet = np.zeros((max(p.shape[0] for _, p in pieces), x - 4, 4), np.uint8)
    for left, piece in pieces: sheet[:piece.shape[0], left:left + piece.shape[1]] = piece
    Image.fromarray(sheet).save(ROOT / f'public/art/dragons/worn/{thing}.webp', quality=90, alpha_quality=95, method=6)
    return {'of': of, 'drawn': True, 'anyone': True, 'size': [sheet.shape[1], sheet.shape[0]], 'pictures': found}


if __name__ == '__main__':
    text = DATA.read_text('utf8')
    for thing in sys.argv[1:] or THINGS:
        line = f'    {thing}: {json.dumps(bake(thing))},\n'
        old = re.search(rf'^    {thing}: \{{"of".*\n', text, re.M)
        text = text.replace(old[0], line) if old else text.replace('\n};\n', '\n' + line + '};\n', 1)
        print(line[:90])
    DATA.write_text(text, 'utf8', newline='\n')
