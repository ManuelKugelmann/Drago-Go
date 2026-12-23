"""Draws the head pieces of dragons that share a painting with another one: each fits the head of that painting (`of`) from every side.

Writes public/art/dragons/worn/<thing>.webp and its entry in src/data/dragonDressing.js, in the form of cut-dressing.py, which keeps what is `drawn`.
Drawn in percent of the cell of the painting. Run by hand: python scripts/draw-dressing.py [thing ...]
"""
import json
import math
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


def cloud(key, *balls):
    """One cloud out of balls (x, y, radius), with one outline round them all."""
    round_ = lambda dx, dy, less, look: ''.join(f'<circle cx="{x + dx:.2f}" cy="{y + dy:.2f}" r="{r - less:.2f}" {look}/>' for x, y, r in balls)
    curl = ''.join(f'<path d="M{x - r * 0.5:.2f} {y + r * 0.35:.2f}A{r * 0.6:.2f} {r * 0.6:.2f} 0 0 0 {x + r * 0.55:.2f} {y + r * 0.2:.2f}" fill="none" stroke="#8d97cc" stroke-width="0.5" stroke-linecap="round"/>' for x, y, r in balls[::2])
    return round_(0, 0, 0, f'fill="{INK}" stroke="{INK}" stroke-width="{RIM}"') + round_(0, 0, RIM / 2, 'fill="#a4acd9"') + round_(-0.35, -0.5, 0.75, 'fill="#dfe3f7"') + round_(-0.7, -1.1, 1.5, 'fill="#ffffff"') + curl


def bolt(x, y, size, lean=0):
    d = 'M1.2 -5L-2.6 0.6H-0.5L-1.6 5L2.9 -1.2H0.7L2.4 -5Z'
    return f'<g transform="translate({x} {y}) rotate({lean}) scale({size})">{shape(d, "#ffd22e", RIM / size)}<path d="M1.3 -4.2L-1.4 0H-0.2L1 -4.2Z" fill="#fff6bf"/></g>'


def star(key, x, y, r, lean=0, fill=('#fff8cf', '#ffe07a', '#f0ab3c')):
    points = 'L'.join(f'{x + math.sin(math.radians(lean + k * 36)) * (r if k % 2 == 0 else r * 0.54):.2f} {y - math.cos(math.radians(lean + k * 36)) * (r if k % 2 == 0 else r * 0.54):.2f}' for k in range(10))
    return shaded(key, f'M{points}Z', *fill)


def moon(key, x, y, r, lean, thin=1.0):
    """A crescent that lies on its back; thin: how much narrower it looks when seen askew."""
    d = 'M-7 -4.6A8 8 0 1 0 7 -4.6A6.6 6.6 0 1 1 -7 -4.6Z'
    craters = '<circle cx="-3.6" cy="4.6" r="1" fill="#e2bd62"/><circle cx="1.6" cy="6" r="0.7" fill="#e2bd62"/><circle cx="4.6" cy="3.4" r="0.8" fill="#d9ad52"/>'
    s = r / 8
    return f'<g transform="translate({x} {y}) rotate({lean}) scale({s * thin:.3f} {s:.3f})">{shaded(key, d, "#fffbe2", "#ffeaa4", "#e3b85e", craters)}</g>'


def rainbow(x, y, wide, tall):
    """An arc of five colours over (x, y), a small cloud at each foot."""
    arc = lambda less: f'<path d="M{x - wide + less:.2f} {y}A{wide - less:.2f} {tall - less:.2f} 0 0 1 {x + wide - less:.2f} {y}'
    bands, one = ['#ff7d7d', '#ffb457', '#ffe66b', '#7ddc8f', '#74b8ff'], 1.12
    inner = f'L{x + wide - 5 * one:.2f} {y}A{wide - 5 * one:.2f} {tall - 5 * one:.2f} 0 0 0 {x - wide + 5 * one:.2f} {y}Z"'
    out = arc(0) + inner + f' fill="{INK}" stroke="{INK}" stroke-width="{RIM * 2}" stroke-linejoin="round"/>'
    out += ''.join(arc((k + 0.5) * one) + f'" fill="none" stroke="{colour}" stroke-width="{one + 0.06:.2f}"/>' for k, colour in enumerate(bands))
    out += arc(0.6 * one) + '" fill="none" stroke="#fff" stroke-width="0.45" stroke-dasharray="4 40" stroke-dashoffset="-6" stroke-linecap="round" opacity="0.8"/>'
    foot = lambda key, at: cloud(key, (at - 1.9, y + 0.4, 1.9), (at + 0.2, y - 0.6, 2.4), (at + 2.3, y + 0.5, 1.8))
    return out + foot('l', x - wide + 2.4) + foot('r', x + wide - 2.4)


THINGS = {
    'stormTuft': ('schneeflitz', {
        'side': bolt(58.6, 15.4, 1.05, -34) + bolt(71.4, 12.6, 0.9, 16) + cloud('a', (59.4, 22, 3.6), (63.4, 17.6, 4.6), (69, 16, 4.8), (74, 18.4, 3.6), (64.4, 21.6, 3.6), (69.6, 20, 3.6)),
        'front': bolt(44.6, 12.4, 0.85, -20) + bolt(55.8, 12.2, 0.85, 20) + cloud('a', (43.6, 18, 3.3), (47.4, 15, 4), (52.8, 14.6, 4.2), (57, 17.6, 3.4), (50.2, 17.2, 3.4)),
        'halfBack': bolt(44, 12.4, 0.85, -20) + bolt(54.8, 12.2, 0.85, 20) + cloud('a', (43.4, 19, 3.6), (47, 15.2, 4), (52, 15, 4.2), (55.8, 18.8, 3.6), (46.4, 23.2, 4), (52.4, 23.2, 4), (49.6, 27, 3.4), (49.6, 19.4, 4)),
        'back': bolt(44.8, 12.4, 0.85, -20) + bolt(55.6, 12.2, 0.85, 20) + cloud('a', (44.2, 19, 3.6), (47.8, 15.2, 4), (52.8, 15, 4.2), (56.4, 18.8, 3.6), (47.2, 23.2, 4), (53.2, 23.2, 4), (50.4, 27, 3.4), (50.4, 19.4, 4)),
    }),
    'moonHorns': ('wellenwusel', {
        'side': moon('a', 68.4, 12.6, 9.4, 10, 0.88),
        'front': moon('a', 50, 11.4, 8.4, 0),
        'halfBack': moon('a', 48.6, 11.6, 8.4, 0, 0.94),
        'back': moon('a', 50, 11.6, 8.4, 0),
    }),
    'starCrest': ('funkenfloh', {
        'side': star('c', 56.6, 32.4, 3.6, -34) + star('b', 62.6, 21, 4.8, -26) + star('a', 70, 16.4, 6.6, -6),
        'front': star('b', 43.6, 18.4, 3.4, -22) + star('c', 56.8, 18.2, 3.4, 22) + star('a', 50.2, 14, 6.2, 0),
        'halfBack': star('c', 46.2, 32.4, 3.4, 6) + star('b', 45.6, 24.6, 4.6, 4) + star('a', 45.2, 15, 6, 0),
        'back': star('c', 50, 32.4, 3.4, 0) + star('b', 50, 24.6, 4.6, 0) + star('a', 50, 15, 6, 0),
    }),
    'rainbow': ('glitzerfirn', {
        'side': rainbow(67.4, 20.6, 8.6, 11.4),
        'front': rainbow(50, 19, 9.4, 11.2),
        'halfBack': rainbow(48.6, 19.6, 9, 11.6),
        'back': rainbow(50, 19.6, 9.4, 11.6),
    }),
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
    return {'of': of, 'drawn': True, 'size': [sheet.shape[1], sheet.shape[0]], 'pictures': found}


if __name__ == '__main__':
    text = DATA.read_text('utf8')
    for thing in sys.argv[1:] or THINGS:
        line = f'    {thing}: {json.dumps(bake(thing))},\n'
        old = re.search(rf'^    {thing}: \{{"of".*\n', text, re.M)
        text = text.replace(old[0], line) if old else text.replace('\n};\n', '\n' + line + '};\n', 1)
        print(line[:90])
    DATA.write_text(text, 'utf8', newline='\n')
