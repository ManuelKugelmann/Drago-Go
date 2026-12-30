"""Paints what the endless land behind the garden is made of and what one holds there, public/art/land/, by code.
Seamless tiles, 512 x 512: the face of hewn stone, boards, straw. Earth, roots, the vein of crystals and long grass: paint-underground.py.
Things, 96 x 96: glove, spyglass, shovel, crystal lamp (its crystal is the painted one of the caves), a whole small ladder for the board.
The ladder in the land, 96 x 96, one cell each: a piece that goes on above and below, and its upper end.

  python scripts/paint-land.py [name ...]
"""
import importlib, math, random, sys

import numpy as np
from PIL import Image

from cel import body, edge, mix, painted, painting
from joinery import ART as ALL

patches = importlib.import_module('paint-floors').patches
ART = ALL / 'land'


def around(x, y, reach, draw):
    """What reaches over an edge comes in again on the other side."""
    return ''.join(draw(x + a, y + b) for a in (-100, 0, 100) for b in (-100, 0, 100) if -reach < x + a < 100 + reach and -reach < y + b < 100 + reach)


def spread(chance, count, apart, tries=4000):
    """Places that keep their distance, also over the edges. -> [(x, y)]"""
    found = []
    for _ in range(tries):
        if len(found) == count: break
        x, y = chance.uniform(0, 100), chance.uniform(0, 100)
        if all(min(abs(x - a), 100 - abs(x - a)) ** 2 + min(abs(y - b), 100 - abs(y - b)) ** 2 > apart ** 2 for a, b in found): found.append((x, y))
    return found


def dots(chance, count, size, colours, opacity=0.8):
    return ''.join(around(x, y, 1, lambda px, py, r=chance.uniform(*size), colour=chance.choice(colours): f'<ellipse cx="{px:.2f}" cy="{py:.2f}" rx="{r:.2f}" ry="{r * 0.75:.2f}" fill="{colour}" opacity="{opacity}"/>') for x, y in ((chance.uniform(0, 100), chance.uniform(0, 100)) for _ in range(count)))


def plank(c):
    """The grain of boards, a knot here and there; the boards themselves, their edges and nails are drawn by the land (src/land/built/board.js)."""
    out = ''
    for tone, count, strong in (('#fff0cc', 26, 0.14), ('#5a3216', 26, 0.12), ('#7a4a26', 20, 0.12)):  # flat strokes of a broad brush along the grain
        for x, y in spread(c, count, 9): long, high = c.uniform(10, 30), c.uniform(0.8, 2.6); out += around(x, y, long, lambda px, py: f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{long / 2:.1f}" ry="{high / 2:.1f}" fill="{tone}" opacity="{strong}"/>')
    for _ in range(96):
        x, y, long, bend = c.uniform(0, 100), c.uniform(0, 100), c.uniform(8, 40), c.uniform(-0.9, 0.9)
        out += around(x, y, long, lambda px, py: f'<path d="M{px:.1f} {py:.1f}q{long / 2:.1f} {bend:.2f} {long:.1f} 0" fill="none" stroke="#7d4f2b" stroke-width="{0.3 + 0.4 * abs(bend):.2f}" stroke-linecap="round" opacity="0.5"/>')
    for x, y in spread(c, 7, 26):
        out += around(x, y, 6, lambda px, py: f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="3.4" ry="1.7" fill="none" stroke="#7d4f2b" stroke-width="0.5" opacity="0.6"/><ellipse cx="{px:.1f}" cy="{py:.1f}" rx="1.6" ry="0.8" fill="#7d4f2b" opacity="0.65"/>')
    return out


def thatch(c):
    """Straw, stalk beside stalk from above to below; the sheaves, their ends and cords are drawn by the land (src/land/built/straw.js)."""
    out = ''
    for tones, count, wide in ((('#7d5a22', '#8f6a2a'), 60, 2.2), (('#b48f42', '#c39d4c', '#a9823a'), 110, 1.9), (('#d9b765', '#e6c97c', '#c9a652'), 60, 1.5)):  # the deep ones first
        for _ in range(count):
            x, bend, colour, thick = c.uniform(0, 100), c.uniform(-2.6, 2.6), c.choice(tones), wide * c.uniform(0.7, 1.2); way = lambda px: f'M{px:.2f} -1q{bend:.2f} 25.5 0 51t0 51'
            out += around(x, 50, 5, lambda px, py: f'<path d="{way(px)}" fill="none" stroke="#6b4a1e" stroke-width="{thick + 0.5:.2f}" opacity="0.7"/><path d="{way(px - 0.12)}" fill="none" stroke="{colour}" stroke-width="{thick:.2f}"/>' if abs(py - 50) < 1 else '')
    return out


def wall(c):
    """The face of hewn stone, without a joint: the land draws those between its cells. Flat strokes of a brush, marks of the chisel, short cracks, a breath of moss."""
    out = '<filter id="soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="0.7"/></filter>'
    for tone, count, strong in (('#dbd3c4', 28, 0.4), ('#857d6f', 26, 0.3), ('#949ba1', 14, 0.36), ('#c6aa87', 12, 0.32)):
        for x, y in spread(c, count, 9):
            long, high, turn = c.uniform(5, 13), c.uniform(1.6, 4.2), c.uniform(-24, 10)
            bend = [c.uniform(-0.9, 0.9) for _ in range(4)]
            shape = f'M{-long:.1f} {bend[0]:.1f}Q{-long * 0.4:.1f} {-high + bend[1]:.1f} {long:.1f} {-high * 0.3 + bend[2]:.1f}Q{long * 0.5:.1f} {high + bend[3]:.1f} {-long:.1f} {bend[0]:.1f}Z'
            out += around(x, y, long + 3, lambda px, py: f'<path d="{shape}" transform="translate({px:.1f} {py:.1f}) rotate({turn:.0f})" fill="{tone}" opacity="{strong * c.uniform(0.75, 1.1):.2f}" filter="url(#soft)"/>')
    for x, y in spread(c, 20, 14):  # where a bit was knocked off: a flat dent, its upper edge in shade, light on the lower one
        n = c.randint(4, 6); turn, wide, high = c.uniform(0, 6.3), c.uniform(1.1, 2.6), c.uniform(0.7, 1.4)
        at = [(math.cos(turn + 6.283 * k / n) * wide * c.uniform(0.75, 1.2), math.sin(turn + 6.283 * k / n) * high * c.uniform(0.75, 1.2)) for k in range(n)]
        shape = 'M' + 'L'.join(f'{a:.2f} {b:.2f}' for a, b in at) + 'Z'
        out += around(x, y, 4, lambda px, py: f'<g transform="translate({px:.1f} {py:.1f})" stroke-linejoin="round"><path d="{shape}" transform="translate(0.3 0.42)" fill="#e6dfd0" opacity="0.6"/><path d="{shape}" transform="translate(-0.16 -0.22)" fill="#786f62" opacity="0.5"/><path d="{shape}" fill="#a59d8f" opacity="0.95"/></g>')
    for x, y in spread(c, 9, 24):  # short cracks
        way, at, points = c.uniform(0, 6.3), (0, 0), 'M0 0'
        for _ in range(3):
            way += c.uniform(-0.8, 0.8); at = (at[0] + 1.7 * math.cos(way), at[1] + 1.7 * math.sin(way)); points += f'L{at[0]:.2f} {at[1]:.2f}'
        out += around(x, y, 7, lambda px, py: f'<g transform="translate({px:.1f} {py:.1f})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{points}" transform="translate(0.35 0.4)" stroke="#ece5d6" stroke-width="0.4" opacity="0.6"/><path d="{points}" stroke="#5e564b" stroke-width="0.5" opacity="0.75"/></g>')
    for x, y in spread(c, 8, 25):  # moss: many small tufts close together, light on their upper left
        tufts = sorted(((c.gauss(0, 2.1), c.gauss(0, 0.9), c.uniform(0.35, 0.95)) for _ in range(26)), key=lambda one: one[1])
        out += around(x, y, 9, lambda px, py: f'<g transform="translate({px:.1f} {py:.1f})">' + ''.join(f'<circle cx="{a:.2f}" cy="{b:.2f}" r="{r:.2f}" fill="#656a42" opacity="0.6"/><circle cx="{a - r * 0.25:.2f}" cy="{b - r * 0.3:.2f}" r="{r * 0.62:.2f}" fill="#8b9159" opacity="0.7"/>' for a, b, r in tufts) + '</g>')
    return out + dots(c, 110, (0.14, 0.42), ['#7d7568', '#e2dbcd', '#8f8678'], 0.6)


TILES = {
    'wall': (['a39b8d', 'afa799', 'b9b1a4'], 40, 1.6, wall),
    'plank': (['ab7a48', 'b98953', 'c5965f'], 46, 5, plank), 'thatch': (['a8823a', 'c29c4b'], 40, 1, thatch),
}


def glove(c):
    """A gardener's glove of leather, open, its palm to us."""
    hide, fold = '#c08c56', '#7d5230'
    fingers = ((32, 45, -17, 25), (44, 38, -5, 30), (56, 38, 6, 29), (67, 44, 17, 23))
    shape = 'M29 74C25 62 25 50 29 43L70 42C75 52 74 64 70 74Z'
    out = body('thumb', 'M27 66C17 60 9 50 8 42C7 35 15 33 19 39C23 46 27 49 33 50Z', '#dcae76', hide, '#94653a')
    for k, (x, y, turn, long) in enumerate(fingers): out += f'<g transform="translate({x} {y}) rotate({turn})">' + body(f'finger{k}', f'M-5.8 8V{-long + 6}C-5.8 {-long - 2} 5.8 {-long - 2} 5.8 {-long + 6}V8Z', '#dcae76', hide, '#94653a') + '</g>'
    out += body('palm', shape, '#dcae76', hide, '#94653a', f'<path d="M36 64C41 54 52 51 64 54M35 53C41 48 47 47 52 48" fill="none" stroke="{fold}" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>')
    out += body('cuff', 'M25 73C38 70 60 70 74 73L77 91C60 95 38 95 22 91Z', '#e9d9b4', '#d2bb8c', '#a58a5c', '<path d="M27 79C40 76 58 76 73 79M25 86C40 89 60 89 75 86" fill="none" stroke="#8d6f42" stroke-width="1.1" stroke-dasharray="3.2 2.4" opacity="0.8"/>')
    return out


def spyglass(c):
    """Three tubes of a spyglass drawn out, wood and brass, its large glass towards the upper right."""
    tube = lambda key, x, wide, long: body(key, f'M{x} {50 - wide}H{x + long}V{50 + wide}H{x}Z', '#c98f58', '#94602f', '#5d3a1c', f'<path d="M{x + 3} {50 - wide * 0.45}h{long * 0.55}M{x + long * 0.3} {50 + wide * 0.35}h{long * 0.5}" fill="none" stroke="#5a371f" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>')
    ring = lambda key, x, wide, long=6: body(key, f'M{x} {50 - wide}Q{x + long / 2} {48.6 - wide} {x + long} {50 - wide}V{50 + wide}Q{x + long / 2} {51.4 + wide} {x} {50 + wide}Z', '#f3dc92', '#cfa448', '#8a6524')
    tubes = tube('eye', 2, 7.5, 27) + ring('end', -2, 9.5) + tube('middle', 28, 11, 30) + ring('first', 25, 12.5) + tube('large', 57, 15, 32) + ring('second', 54, 16.5)
    glass = body('brim', 'M86 31Q91 29 97 31Q101 50 97 69Q91 71 86 69Q90 50 86 31Z', '#f3dc92', '#cfa448', '#8a6524') + body('glass', 'M96 33Q102 50 96 67Q91 50 96 33Z', '#e6f3f7', '#a9ccd8', '#6f98a8')
    return f'<g transform="translate(50 50) rotate(-42) scale(0.98) translate(-48 -50)">{tubes}{glass}</g>'


def shovel(c):
    """A small spade, leaning: a handle of wood with a grip, a blade of iron that has seen earth."""
    wood = body('stick', 'M46 18H54V60H46Z', '#d9a668', '#b57f47', '#80532b') + body('grip', 'M34 5C34 2 38 2 40 3H60C62 2 66 2 66 5V12C66 15 62 15 60 14H56C56 18 55 20 54 22H46C45 20 44 18 44 14H40C38 15 34 15 34 12Z', '#d9a668', '#b57f47', '#80532b')
    blade = body('blade', 'M31 58C38 56 62 56 69 58C70 74 66 88 50 98C34 88 30 74 31 58Z', '#d6dbe0', '#a3adb7', '#6b7683', '<path d="M50 60V90" stroke="#5f6a77" stroke-width="1.6" opacity="0.5"/><path d="M30 84C40 80 46 86 53 82C60 79 64 83 72 79V100H30Z" fill="#6e4d38" opacity="0.8"/>')
    return f'<g transform="translate(50 50) rotate(38) scale(1.04) translate(-50 -50)">{wood}{blade}' + body('neck', 'M43 48H57L59 62H41Z', '#c4ccd3', '#8d98a4', '#5c6673') + '</g>'


def lamp(c):
    """A crystal that shines, held by a ring of iron on a foot of wood: it stands on the ground."""
    glow = '<radialGradient id="glow"><stop offset="0" stop-color="#fff2c0" stop-opacity="0.75"/><stop offset="0.55" stop-color="#ffe6a0" stop-opacity="0.22"/><stop offset="1" stop-color="#ffe6a0" stop-opacity="0"/></radialGradient><circle cx="50" cy="42" r="42" fill="url(#glow)"/>'
    stone = '<g style="filter:saturate(0.35) brightness(1.28) sepia(0.25)">' + painting('things/crystal-5', 32, 4, 36, 68) + '</g>'
    return glow + stone + body('foot', 'M27 82C27 78 73 78 73 82L79 97C62 100 38 100 21 97Z', '#c99257', '#a06d3c', '#6f4826') + body('ring', 'M29 66C36 71 64 71 71 66L73 82C62 87 38 87 27 82Z', '#8f98a3', '#666f7b', '#414853')


def rungs(c, top=None):
    """One cell of a ladder. top: where its rails end; without, they go on above. Below they always go on."""
    out = '<linearGradient id="rail" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#d3a068"/><stop offset="0.45" stop-color="#b98550"/><stop offset="1" stop-color="#8a5d36"/></linearGradient>'
    start, line = -5 if top is None else top, edge('#b98550')
    for x in (17, 71):
        out += f'<path d="M{x} 105V{start + 3}Q{x} {start} {x + 3} {start}H{x + 9}Q{x + 12} {start} {x + 12} {start + 3}V105Z" fill="url(#rail)" stroke="{line}" stroke-width="1.6"/>'
        for off, first, long in ((3.4, 34, 30), (6, 4, 16), (7.8, 58, 32), (5, 84, 12)): out += f'<path d="M{x + off} {max(first, start + 4)}v{long}" stroke="#74492a" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/>'
    for k, y in enumerate((20, 70)):
        out += f'<path d="M17 {y + 13}H29M71 {y + 13}H83" stroke="#5a371f" stroke-width="2.6" opacity="0.45"/>'
        out += body(f'rung{k}', f'M14 {y + 0.6}L86 {y - 0.4}Q87.5 {y + 5} 86 {y + 10.6}L14 {y + 11}Q12.6 {y + 5} 14 {y + 0.6}Z', '#e0b27a', '#c08c56', '#8f6239', f'<path d="M30 {y + 4}q14 -1.4 30 0M46 {y + 7.4}q12 1 26 -0.4" fill="none" stroke="#74492a" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/>')
        out += ''.join(f'<circle cx="{x}" cy="{y + 5.4}" r="1.3" fill="#5a371f" opacity="0.75"/>' for x in (23, 77))
    return out


def ladder(c):
    """A small whole one, leaning."""
    rail = lambda key, x: body(key, f'M{x} 4Q{x + 4.5} 1 {x + 9} 4V97H{x}Z', '#e0b27a', '#b98550', '#80532f')
    steps = ''.join(body(f'step{k}', f'M27 {y}H73V{y + 8.5}H27Z', '#e8bd86', '#c79259', '#8f6239') for k, y in enumerate((14, 34, 54, 74)))
    return f'<g transform="translate(50 50) rotate(10) scale(0.92) translate(-50 -50)">{rail("left", 29)}{rail("right", 62)}{steps}</g>'


THINGS = {'glove': glove, 'spyglass': spyglass, 'shovel': shovel, 'lamp': lamp, 'ladder': ladder}
PIECES = {'ladder-goes-on': rungs, 'ladder-ends': lambda c: rungs(c, 6)}  # one above the other: hardly any brush strokes, they would not meet

def paint(names):
    """Paints these of the tiles, six at a time: broad patches of its colours, on them what the material is made of."""
    for first in range(0, len(names), 6):
        six = names[first:first + 6]; drawn = painted([(name, TILES[name][3](random.Random(name))) for name in six], 512)
        for name in six:
            colours, wide, stretch = TILES[name][:3]; ground = patches(np.random.default_rng(len(name) * 7 + 3), [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in colours], wide, stretch)
            over = np.asarray(drawn[name]).astype(float); cover = over[..., 3:] / 255; out = ART / f'{name}.webp'
            Image.fromarray((ground * (1 - cover) + over[..., :3] * cover).clip(0, 255).round().astype(np.uint8)).save(out, quality=80, method=6); print(out.name, out.stat().st_size)


if __name__ == '__main__':
    wanted = lambda table: [name for name in table if not sys.argv[1:] or name in sys.argv[1:]]
    paint(wanted(TILES))
    for things, rough in ((THINGS, 0.1), (PIECES, 0.02)):
        for name, picture in (painted([(name, things[name](random.Random(name))) for name in wanted(things)], 96, rough) if wanted(things) else {}).items():
            picture.save(ART / f'{name}.webp', quality=88, method=6)
            print(name, (ART / f'{name}.webp').stat().st_size)
