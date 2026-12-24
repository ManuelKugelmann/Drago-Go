"""Draws the spot sky dragons fly over: a deep gap with a breeze above it, public/art/adventure/spot-gap.webp (192 x 192, seen at a
slant like the other spots). The bridge of cloud that stays behind is drawn by draw-clouds.py.

Run by hand: python scripts/draw-gap.py
"""
from pathlib import Path
from cel import body, leaf, painted

OUT = Path(__file__).resolve().parent.parent / 'public/art/adventure'


def curl(x, y, long, wide):
    """A breeze: a white line that rolls in at its end."""
    way = f'M{x} {y}C{x + long * 0.3} {y - 6} {x + long * 0.6} {y + 5} {x + long} {y - 1}C{x + long + 9} {y - 5} {x + long + 7} {y - 15} {x + long} {y - 14}C{x + long - 6} {y - 13} {x + long - 5} {y - 6} {x + long} {y - 7}'
    return f'<path d="{way}" fill="none" stroke="#5f7fb4" stroke-width="{wide + 2.4}" stroke-linecap="round" opacity="0.55"/><path d="{way}" fill="none" stroke="#fff" stroke-width="{wide}" stroke-linecap="round"/>'


def gap():
    rim = 'M5 52Q4 40 15 34Q22 24 34 26Q42 16 55 21Q69 15 77 26Q92 28 94 42Q99 54 91 63Q88 76 74 76Q64 85 51 80Q37 87 27 78Q12 78 10 65Q4 60 5 52Z'
    deep = 'M15 54L20 43L31 41L38 32L52 35L64 29L73 38L85 42L84 57L76 66L63 64L52 72L38 66L26 69L18 63Z'
    return (body('rim', rim, '#d6d2cc', '#a39d9d', '#6b6672')
            + f'<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3f6e"/><stop offset="1" stop-color="#7fa6d8"/></linearGradient><path d="{deep}" fill="url(#deep)" stroke="#3a2418" stroke-width="1.8" stroke-linejoin="round"/>'
            + curl(16, 44, 52, 4) + curl(8, 62, 44, 3.6) + curl(48, 66, 38, 3.2) + leaf(30, 34, 13, 5.5, 62, '#8ac653') + leaf(74, 50, 12, 5, -50, '#a9d65f'))


for name, picture in painted([('spot-gap', gap())], 192).items():
    picture.save(OUT / f'{name}.webp', quality=88, method=6)
    print(name, picture.size)
