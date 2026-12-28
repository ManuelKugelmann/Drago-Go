"""Paints what the endless land behind the garden is made of and what one holds there, public/art/land/, by code.
Seamless tiles, 512 x 512, in the manner of the layers of "Steinschatz" (paint-layers.py): the face of hewn stone, boards, straw, fibre plants, roots, a vein of crystals.
The earth, 1024 x 1024: most of what one sees of the land is earth, so it is large and nothing in it comes back soon.
Things, 96 x 96: glove, spyglass, shovel, crystal lamp (its crystal is the painted one of the caves), a whole small ladder for the board.
The ladder in the land, 96 x 96, one cell each: a piece that goes on above and below, and its upper end.

  python scripts/paint-land.py [name ...]
"""
import importlib, math, random, sys

from cel import body, edge, mix, painted, painting

layers = importlib.import_module('paint-layers')
around, dots, pebbles, spread = layers.around, layers.dots, layers.pebbles, layers.spread
ART = layers.ART.parent / 'land'


def plank(c):
    """Eight boards one over the other, their ends set off, grain, a knot here and there, two pegs at each end."""
    out, high = '', 12.5
    for k in range(8):
        y, tone = k * high, c.choice(['#fff0cc', '#5a3216', '#e8bd80', '#7a4a26'])
        out += f'<rect x="0" y="{y}" width="100" height="{high}" fill="{tone}" opacity="{c.uniform(0.05, 0.16):.2f}"/>'
        for _ in range(7):  # the grain runs along the board
            x, at, long = c.uniform(0, 100), y + c.uniform(2.4, high - 1.8), c.uniform(14, 46)
            bend = c.uniform(-0.9, 0.9)
            out += around(x, at, long, lambda px, py: f'<path d="M{px:.1f} {py:.1f}q{long / 2:.1f} {bend:.2f} {long:.1f} 0" fill="none" stroke="#7d4f2b" stroke-width="{0.35 + 0.35 * abs(bend):.2f}" stroke-linecap="round" opacity="0.5"/>' if y < py < y + high else '')
        out += f'<rect x="0" y="{y + 0.9}" width="100" height="1.1" fill="#f3d5a0" opacity="0.6"/><rect x="0" y="{y + high - 1.7}" width="100" height="1.3" fill="#6b4122" opacity="0.32"/><rect x="0" y="{y - 0.35}" width="100" height="0.95" fill="#54331c" opacity="0.8"/>'
        end = (k * 37 + c.uniform(-6, 6)) % 100
        out += around(end, y, 8, lambda px, py: f'<path d="M{px:.1f} {py + 0.4:.1f}l0.4 {high - 0.8:.1f}" stroke="#54331c" stroke-width="0.95" opacity="0.8"/><path d="M{px + 1:.1f} {py + 1.6:.1f}v{high - 3:.1f}" stroke="#f3d5a0" stroke-width="0.8" opacity="0.5"/>'
                      + ''.join(f'<circle cx="{px + side:.1f}" cy="{py + high * at:.1f}" r="0.85" fill="#6b4122" opacity="0.75"/><circle cx="{px + side - 0.25:.1f}" cy="{py + high * at - 0.3:.1f}" r="0.35" fill="#f3d5a0" opacity="0.7"/>' for side in (-3, 3.4) for at in (0.32, 0.72)) if abs(py - y) < 1 else '')
        if k % 3 == 1:
            x = (end + c.uniform(30, 60)) % 100
            out += around(x, y + high * 0.52, 6, lambda px, py: f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="3.6" ry="2.1" fill="none" stroke="#7d4f2b" stroke-width="0.5" opacity="0.6"/><ellipse cx="{px:.1f}" cy="{py:.1f}" rx="1.7" ry="1" fill="#7d4f2b" opacity="0.65"/>' if y < py < y + high else '')
    return out


def thatch(c):
    """Straw in five layers, each hangs over the one below: stalks side by side, their ends uneven, shade under them."""
    out, high = '<linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3014" stop-opacity="0.75"/><stop offset="1" stop-color="#4a3014" stop-opacity="0"/></linearGradient>', 20
    for k in range(5, -1, -1):  # from below, so that the upper one lies over it; the last one is the first again
        top, chance = k * high - 20, random.Random(f'thatch {k % 5}')
        out += f'<rect x="0" y="{top + high}" width="100" height="{high * 0.85}" fill="url(#under)"/>'
        for step in range(74):
            x = step * 100 / 74 + chance.uniform(-0.5, 0.5)
            long, lean = high * chance.uniform(1.08, 1.42), chance.uniform(-1.6, 1.6)
            colour, wide = chance.choice(['#c9a557', '#d9ba6e', '#b8923f', '#e3c981', '#c29c4b', '#a8823a']), chance.uniform(1.2, 1.9)
            for at in (x - 100, x, x + 100):
                if -4 < at < 104: out += (f'<path d="M{at:.2f} {top:.1f}l{lean:.2f} {long:.2f}" stroke="{mix(colour, "#4a3216", 0.5)}" stroke-width="{wide + 0.5:.2f}" stroke-linecap="round"/>'
                                          f'<path d="M{at - 0.1:.2f} {top:.1f}l{lean:.2f} {long - 0.3:.2f}" stroke="{colour}" stroke-width="{wide:.2f}" stroke-linecap="round"/>')
    return out


def fibre(c):
    """Matted plants: narrow blades in all directions, the dark ones deep, the light ones on top."""
    out = ''
    for tones, count, long in ((['#5d6b34', '#66743a'], 190, (13, 22)), (['#75843f', '#7f8d49'], 190, (12, 20)), (['#8c9a4e', '#98a45c'], 120, (10, 18)), (['#b0b872', '#a5ae64'], 34, (9, 15))):
        for _ in range(count):
            x, y, turn, reach, colour, bend = c.uniform(0, 100), c.uniform(0, 100), c.uniform(0, 360), c.uniform(*long), c.choice(tones), c.uniform(-0.3, 0.3)
            out += around(x, y, 21, lambda px, py: f'<g transform="translate({px:.1f} {py:.1f}) rotate({turn:.0f})"><path d="M0 0Q{bend * reach - 2.1:.1f} {-reach * 0.5:.1f} {bend * reach * 0.6:.1f} {-reach:.1f}Q{bend * reach + 2.3:.1f} {-reach * 0.5:.1f} 0 0Z" fill="{colour}" stroke="{mix(colour, "#26301a", 0.5)}" stroke-width="0.35"/></g>')
    return out


def root(c):
    """Thick roots that wind across, others under them from top to bottom, with bark lines and light on their upper side."""
    out = ''
    for y, wide, wave, tone, down in ((22, 6, 9, '#6b4d33', True), (70, 8, 7, '#6b4d33', True), (45, 4, 12, '#765638', True), (10, 8, 8, '#8d6a45', False), (56, 5, 13, '#7d5c3b', False), (38, 11, 6, '#8d6a45', False), (80, 9, 10, '#94714b', False)):
        out += '<g transform="matrix(0 1 1 0 0 0)">' if down else '<g>'
        p, q, a, b = c.uniform(0, 6.3), c.uniform(0, 6.3), wave * c.uniform(0.7, 1), wave * c.uniform(0.2, 0.45)
        at = lambda x, off: y + off * wide * (1 + 0.16 * math.sin(x * math.pi / 25 + q)) + a * math.sin(x * math.pi / 50 + p) + b * math.sin(x * math.pi / 25 + q)
        line = lambda off, dy, first=-2, last=102: 'M' + 'L'.join(f'{x} {at(x, off) + dy:.2f}' for x in range(first, last + 1, 2))
        for dy in (-100, 0, 100):
            if not -20 < y + dy < 120: continue
            back = ''.join(f'L{x} {at(x, 0.5) + dy:.2f}' for x in range(102, -3, -2))
            out += f'<path d="{line(0.62, dy)}" fill="none" stroke="#2f2015" stroke-width="{wide * 0.4:.1f}" opacity="0.35"/><path d="{line(-0.5, dy)}{back}Z" fill="{tone}" stroke="{edge(tone)}" stroke-width="0.7"/>'
            out += f'<path d="{line(-0.32, dy)}" fill="none" stroke="#c39c6c" stroke-width="{wide * 0.13:.1f}" opacity="0.6"/><path d="{line(0.34, dy)}" fill="none" stroke="#3f2a1a" stroke-width="{wide * 0.2:.1f}" opacity="0.3"/>'
            marks = random.Random(f'{y}')
            for off in (-0.12, 0.06, 0.22):
                x = marks.uniform(0, 14)
                while x < 88:
                    long = marks.uniform(8, 22); first = int(x) // 2 * 2; last = min(100, int(x + long) // 2 * 2)
                    out += f'<path d="{line(off, dy, first, last)}" fill="none" stroke="#4a3120" stroke-width="0.45" stroke-linecap="round" opacity="0.6"/>'; x += long + marks.uniform(4, 12)
        out += '</g>'
    return dots(c, 60, (0.4, 0.9), ['#2f2015', '#8a6446'], 0.6) + out


def crystal(x, y, turn, long, wide, tone):
    """One crystal, seen as three faces that meet in its tip; lines in its own tone."""
    line = mix(tone, '#5a5c86', 0.6)
    faces = ((f'M{-wide} 0L{-wide} {-long * 0.68:.1f}L{-wide * 0.1:.1f} {-long:.1f}L{-wide * 0.3:.1f} {-long * 0.6:.1f}L{-wide * 0.3:.1f} 0Z', mix(tone, '#ffffff', 0.35)),
             (f'M{-wide * 0.3:.1f} 0L{-wide * 0.3:.1f} {-long * 0.6:.1f}L{-wide * 0.1:.1f} {-long:.1f}L{wide * 0.45:.1f} {-long * 0.62:.1f}L{wide * 0.45:.1f} 0Z', tone),
             (f'M{wide * 0.45:.1f} 0L{wide * 0.45:.1f} {-long * 0.62:.1f}L{-wide * 0.1:.1f} {-long:.1f}L{wide} {-long * 0.7:.1f}L{wide} 0Z', mix(tone, '#6a6c9c', 0.4)))
    return around(x, y, long + 3, lambda px, py: f'<g transform="translate({px:.1f} {py:.1f}) rotate({turn:.0f})">' + ''.join(f'<path d="{path}" fill="{colour}" stroke="{line}" stroke-width="0.45" stroke-linejoin="round"/>' for path, colour in faces) + '</g>')


def vein(c):
    """Grey rock with cracks out of which crystals grow in small groups, every one another way."""
    out = pebbles(c, 16, 17, (4, 7.5), ['#9a958f', '#8d8a8a', '#a7a198'], '#6a676c', shine=0.14)
    for x, y in spread(c, 9, 29):
        lean = c.uniform(0, 360)
        out += around(x, y, 17, lambda px, py: f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="13" ry="9.5" fill="#55535f" opacity="0.5" transform="rotate({lean:.0f} {px:.1f} {py:.1f})"/>')
        for turn, long, wide in ((-48, 13, 2.8), (46, 14, 3), (-23, 19, 3.6), (21, 17, 3.4), (0, 23, 4.3)):
            out += crystal(x, y, lean + turn + c.uniform(-6, 6), long * c.uniform(0.85, 1.12), wide, c.choice(['#c3c6dc', '#cfd2e8', '#b7bcd8']))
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


def earth(c):
    """Loose soil: crumbs, fine roots of every length that fork, pebbles alone and in little groups, a few large stones and two snail shells."""
    out = dots(c, 620, (0.12, 0.36), ['#3a271a', '#4a3322', '#8f6a4a', '#a07a55'], 0.55)
    def rooted(x, y, long, side):
        at, turn, way, branches = [(0, 0)], c.uniform(-0.35, 0.35), side * c.uniform(0.02, 0.1), ''
        for k in range(int(long)):
            turn = max(-1.1, min(1.1, turn + way + c.uniform(-0.28, 0.28)))
            at.append((at[-1][0] + math.sin(turn), at[-1][1] + math.cos(turn)))
            if k > 1 and c.random() < 0.3:
                off, far = turn + c.choice((-1, 1)) * c.uniform(0.6, 1.1), c.uniform(1.4, 3.6)
                (a, b), (p, q) = at[-1], (math.sin(off), math.cos(off))
                branches += f'<path d="M{a:.2f} {b:.2f}q{p * far * 0.5 + 0.3:.2f} {q * far * 0.4:.2f} {p * far:.2f} {q * far:.2f}" stroke-width="{c.uniform(0.12, 0.2):.2f}"/>'
        parts, strong = '', c.uniform(0.3, 0.42)
        for k, (a, b) in enumerate(zip(at, at[1:])):  # thinner and thinner towards its end
            parts += f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke-width="{strong * (1 - 0.72 * k / len(at)):.2f}"/>'
        tone, clear = c.choice(['#a98058', '#9a7450', '#b48d63']), c.uniform(0.5, 0.85)
        return around(x, y, long + 5, lambda px, py: f'<g transform="translate({px:.2f} {py:.2f})" fill="none" stroke="{tone}" stroke-linecap="round" opacity="{clear:.2f}">{parts}{branches}</g>')
    for x, y in spread(c, 24, 13):
        out += rooted(x, y, c.choice((4, 5, 7, 9, 13)), c.choice((-1, 1)))
    greys, line = ['#a08a74', '#8d7a69', '#b39c82', '#94867a', '#a58f6d'], '#3a271a'
    def lying(x, y, r, flat):
        return around(x, y, r * 1.5, layers.stone(c, x, y, r, r * flat, c.choice(greys), line, shine=0.2, wide=0.16))
    for x, y in spread(c, 34, 11):
        many = c.choice((1, 1, 2, 3, 4))
        for k in range(many):
            r = c.uniform(0.45, 1.25) * (1 if k == 0 else 0.6)
            out += lying(x + (0 if k == 0 else c.uniform(1.3, 2.6) * c.choice((-1, 1))), y + (0 if k == 0 else c.uniform(-1.2, 1.4)), r, c.uniform(0.6, 0.85))
    for x, y in spread(c, 5, 34):
        out += lying(x, y, c.uniform(2, 3), c.uniform(0.55, 0.7))
    for x, y, turn in ((31, 44, -20), (79, 83, 25)):
        out += around(x, y, 3, lambda px, py: f'<g transform="translate({px} {py}) rotate({turn})" stroke="#5b4028" stroke-width="0.14" stroke-linecap="round" fill="none"><circle r="1" fill="#c3a57c"/><path d="M0.95 0.2C0.7 1.1 -0.8 0.9 -0.7 -0.1C-0.6 -0.8 0.4 -0.8 0.45 -0.1C0.4 0.4 -0.25 0.35 -0.2 0"/></g>')
    return out


TILES = {
    'earth': (['6a4b33', '745338', '7c5a3d', '856344'], 84, 1.9, earth, 1024),
    'wall': (['a39b8d', 'afa799', 'b9b1a4'], 40, 1.6, wall),
    'plank': (['ab7a48', 'b98953', 'c5965f'], 46, 5, plank), 'thatch': (['a8823a', 'c29c4b'], 40, 1, thatch), 'fibre': (['4c5a2c', '5a6833'], 40, 1.4, fibre),
    'root': (['47301f', '54382a', '614232'], 60, 1.6, root), 'vein': (['7f7c80', '8b888a', '989490'], 54, 1.6, vein),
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

if __name__ == '__main__':
    wanted = lambda table: [name for name in table if not sys.argv[1:] or name in sys.argv[1:]]
    layers.paint(TILES, ART, wanted(TILES))
    for things, rough in ((THINGS, 0.1), (PIECES, 0.02)):
        for name, picture in (painted([(name, things[name](random.Random(name))) for name in wanted(things)], 96, rough) if wanted(things) else {}).items():
            picture.save(ART / f'{name}.webp', quality=88, method=6)
            print(name, (ART / f'{name}.webp').stat().st_size)
