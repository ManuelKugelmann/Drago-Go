# Draws the finds of "Steinschatz", public/art/dig/find-<id>.webp: each true to the real thing (sources in src/data/dig.js) and told from the
# others by its shape. Shapes as SVG in a box of 100 x 100 units, painted by Chrome, then brushed over (cel.py).
# Run by hand: python scripts/draw-finds.py [id …]
import math, random, sys
from pathlib import Path
from cel import INK, body, leaf, lumpy, painted

ART = Path(__file__).resolve().parent.parent / 'public/art/dig'
PX = 384

line = lambda d, colour, wide=1.6, opacity=1: f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"/>'
shape = lambda d, colour, wide=2, edge=INK: f'<path d="{d}" fill="{colour}" stroke="{edge}" stroke-width="{wide}" stroke-linejoin="round" stroke-linecap="round"/>'
flat = lambda d, colour, opacity=1: f'<path d="{d}" fill="{colour}" opacity="{opacity}"/>'

def pebble(x, y, rx, ry, turn, light, mid, dark, key, extra=''):
    k = 0.5523
    oval = f'M{-rx} 0C{-rx} {-ry * k * 1.1:.1f} {-rx * k:.1f} {-ry} 0 {-ry}C{rx * k * 1.1:.1f} {-ry} {rx} {-ry * k:.1f} {rx} 0C{rx} {ry * k:.1f} {rx * k:.1f} {ry} 0 {ry}C{-rx * k * 1.1:.1f} {ry} {-rx} {ry * k:.1f} {-rx} 0Z'
    return f'<g transform="translate({x} {y}) rotate({turn})">{body(key, oval, light, mid, dark, extra)}</g>'

def grains(chance, inside, count, size, colours, edge, corners=5, wide=0.8):
    """Broken pieces in an oval (x, y, rx, ry)."""
    x0, y0, rx, ry = inside
    out = ''
    for _ in range(count):
        a, far = chance.uniform(0, 6.3), chance.random() ** 0.5
        x, y, r, turn = x0 + math.cos(a) * far * rx, y0 + math.sin(a) * far * ry, chance.uniform(*size), chance.uniform(0, 6.3)
        at = 'L'.join(f'{x + math.cos(turn + 2 * math.pi * k / corners) * r * chance.uniform(0.8, 1.15):.1f} {y + math.sin(turn + 2 * math.pi * k / corners) * r * 0.85:.1f}' for k in range(corners))
        out += shape(f'M{at}Z', chance.choice(colours), wide, edge)
    return out

def slab(extra):
    """A plate of pale limestone, its broken edge in front; what lies in it ends where it ends."""
    top = 'M12 24L74 14Q79 13.6 80 18L89 74Q89.6 78 85 79L22 87Q17.6 87.4 17 83L8 30Q7.6 25 12 24Z'
    edge = 'M17 83L18 89Q19 92.4 23 92L86 84Q90 83.4 89.6 79L89 74Q89.6 78 85 79L22 87Q17.6 87.4 17 83Z'
    return shape(edge, '#b99c66') + body('slab', top, '#fbf1d6', '#ecdcb4', '#cbb27e', line('M14 40L26 38M70 84L74 72', '#c9b07c', 1.2, 0.6) + extra)

def humus():
    c = random.Random(2)
    crumbs = ''.join(f'<circle cx="{c.uniform(18, 82):.1f}" cy="{c.uniform(62, 88):.1f}" r="{c.uniform(1, 2.4):.1f}" fill="{c.choice(["#7b5a3f", "#8f6b4a", "#33211a"])}" opacity="0.85"/>' for _ in range(26))
    old = flat('M22 76q8 -9 17 -4q-6 9 -17 4Z', '#a9713a', 0.95) + line('M23 76q8 -3 14 -4', '#6b4423', 1) + flat('M62 82q6 -8 15 -5q-4 8 -15 5Z', '#8b5a2e', 0.95)
    worm = line('M52 70q5 -6 9 0t9 0', INK, 6.4) + line('M52 70q5 -6 9 0t9 0', '#e39a8a', 3.8)
    return body('heap', 'M7 88Q8 72 20 68Q22 54 37 55Q48 45 60 54Q75 51 79 66Q92 70 93 88Q50 95 7 88Z', '#7a5740', '#553a2a', '#2f1f17', crumbs + old) + worm \
        + line('M44 54Q43 42 46 31', INK, 5) + line('M44 54Q43 42 46 31', '#6fae4c', 2.6) + leaf(46, 32, 22, 11, -52, '#7cc256') + leaf(46, 32, 24, 12, 48, '#9ad566')

def loam():
    """A clod, cracked where it dried, with the dent of a thumb; crumbs beside it."""
    lump = 'M10 58L18 38L36 25L58 22L80 32L90 52L84 72L62 82L34 84L16 76Z'
    cracks = line('M36 25l3 12l-8 7l2 10M80 32l-9 9l3 9M62 82l-3 -11l7 -6M16 76l10 -6l1 -8M10 58l10 -1', '#7d4c22', 1.8, 0.8) + line('M37.4 26l3 11M79 34l-7 8', '#f3cd92', 1.1, 0.7)
    thumb = '<ellipse cx="53" cy="50" rx="12" ry="9" fill="#96602c" opacity="0.7" transform="rotate(-14 53 50)"/>' + ''.join(line(f'M{44 + k * 1.2} {52 + k * 2.4}Q53 {42 + k * 3.4} {63 - k * 1.2} {49 + k * 2.2}', '#c98f4e', 1.1, 0.8) for k in range(3)) + line('M42 55Q52 65 65 52', '#f3cd92', 1.8, 0.8)
    crumb = lambda x, y, r: shape(f'M{x - r} {y}L{x - r * 0.4} {y - r * 0.8}L{x + r * 0.7} {y - r * 0.6}L{x + r} {y + r * 0.3}L{x} {y + r * 0.7}Z', '#c98f4e', 1.6)
    return body('lump', lump, '#eabf7e', '#cb9150', '#8f5a2c', cracks + thumb) + crumb(78, 87, 6) + crumb(91, 80, 4) + crumb(20, 89, 4.6)

def pebbles():
    ring = lambda d: line(d, '#f4f1ea', 2.4, 0.85)
    return pebble(68, 34, 21, 15, -12, '#fbf1dc', '#dcc9a6', '#a58c66', 'light') + pebble(38, 60, 31, 21, -8, '#c9d0d8', '#929aa6', '#5d6472', 'grey', ring('M-24 -8Q-6 -14 10 -20') + ring('M-27 0Q-4 -8 20 -16')) + pebble(75, 74, 15, 10.5, 8, '#e9b69a', '#c98464', '#8c4f38', 'red')

def pudding():
    c = random.Random(5)
    lump = 'M10 60Q8 40 20 26Q32 12 52 14Q74 10 84 26Q94 42 90 60Q88 80 68 86Q46 92 28 86Q12 80 10 60Z'
    stones = ''
    for k, (x, y, rx, ry, t, p) in enumerate(((30, 34, 11, 8, -20, 0), (53, 27, 9, 7, 10, 1), (73, 36, 11, 8.4, 24, 2), (24, 57, 9, 7, 8, 3), (46, 50, 13, 9.6, -8, 4), (70, 58, 12, 8.6, -14, 0), (37, 74, 11, 7.6, 6, 2), (59, 76, 9.6, 7, 14, 1), (80, 75, 6, 5, 0, 3), (85, 48, 5.4, 4.6, 0, 4), (17, 72, 4.6, 4, 0, 1), (60, 41, 4.4, 3.6, 0, 3))):
        stones += pebble(x, y, rx, ry, t, *(('#c2cad4', '#8d97a6', '#596374'), ('#fffaf0', '#e8dcc4', '#ad9a78'), ('#e8b096', '#bd7454', '#7f4430'), ('#a9a9a4', '#6f716f', '#44484a'), ('#f0dfb6', '#d0b684', '#957a4c'))[p], f's{k}')
    return body('lump', lump, '#efe3c2', '#d2be92', '#97814f', ''.join(f'<circle cx="{c.uniform(12, 88):.1f}" cy="{c.uniform(16, 86):.1f}" r="0.9" fill="#a18a58"/>' for _ in range(60))) + stones

def sharktooth():
    root = 'M14 30Q14 14 28 12Q40 20 50 20Q60 20 72 12Q86 14 86 30Q80 42 66 37Q50 30 34 37Q20 42 14 30Z'
    blade = 'M20 34Q34 34 50 29Q66 34 80 34Q74 50 66 64Q59 78 51 92Q43 80 36 66Q26 50 20 34Z'
    saw = line('M22 40l3 2l-1 3l4 2l-1 3l4 2l-1 3l4 3l-1 3l4 2l-1 3l4 3M78 40l-3 2l1 3l-4 2l1 3l-4 2l1 3l-4 3l1 3l-4 2l1 3l-4 3', '#a99f8c', 1.1, 0.8)
    return body('blade', blade, '#fffdf6', '#e6ded0', '#a59a88', flat('M50 30Q54 56 51 90Q46 60 50 30Z', '#fff', 0.7) + saw) + body('root', root, '#a08a74', '#715c4c', '#43352c', line('M50 21V30M38 20q-2 6 -5 11M62 20q2 6 5 11', '#3f3128', 1.3, 0.6))

def hotwater():
    """A spring in a cleft of limestone, steam above it."""
    rock = 'M8 90Q6 66 20 60L31 62Q36 54 50 54Q64 54 69 62L80 60Q94 66 92 90Q50 96 8 90Z'
    pool = 'M24 73Q28 64 50 64Q72 64 76 73Q72 83 50 83Q28 83 24 73Z'
    steam = ''.join(line(d, '#7fa9bd', 7, 0.9) + line(d, '#f4fbff', 4.4) for d in ('M33 58q-9 -9 0 -18t0 -18', 'M50 56q-10 -11 0 -22t0 -22', 'M67 58q-9 -9 0 -18t0 -18'))
    return body('rock', rock, '#f2f2ea', '#cfd2cc', '#8f9896', line('M16 72l7 6l-2 8M84 72l-6 7l3 8', '#7f8987', 1.6, 0.8)) + shape(pool, '#3f9fd0') + flat('M29 73Q34 67 50 67Q66 67 71 73Q64 78 50 78Q36 78 29 73Z', '#7fd0ee') + line('M38 72q5 -2 9 0M54 75q5 -2 9 0', '#fff', 1.8, 0.9) \
        + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#d9f5ff" stroke="#fff" stroke-width="0.8"/>' for x, y, r in ((44, 70, 2.2), (57, 71, 2.8), (51, 75, 1.6))) + steam

def dendrite():
    c = random.Random(8)
    def fern(x, y, long, turn, wide):
        if long < 3: return ''
        ex, ey = x + math.sin(turn) * long, y - math.cos(turn) * long
        out = line(f'M{x:.1f} {y:.1f}L{ex:.1f} {ey:.1f}', '#2a211c', wide)
        for k in range(1, 5):
            t = k / 4.6
            for side in (-1, 1): out += fern(x + (ex - x) * t, y + (ey - y) * t, long * (0.46 - 0.06 * k) * c.uniform(0.85, 1.15), turn + side * c.uniform(0.75, 0.95), wide * 0.72)
        return out
    return slab(fern(31, 81, 42, 0.0, 1.9) + fern(56, 78, 50, 0.06, 2) + fern(75, 74, 27, 0.1, 1.5))

def firstbird():
    """Skull with a toothed beak bent back, both wings spread with feather prints, long tail with feathers to both sides."""
    bone = lambda d, wide=2.4: line(d, '#5b3a20', wide + 1.1) + line(d, '#a8713f', wide)
    feathers = lambda x, y, turn, count, spread, long: ''.join(line(f'M{x:.1f} {y:.1f}l{math.cos(math.radians(turn + spread * k / count)) * long:.1f} {math.sin(math.radians(turn + spread * k / count)) * long:.1f}', '#c7a770', 2.4, 0.75) for k in range(count + 1))
    tail = ''.join(line(f'M{58 + k * 2.6:.1f} {58 + k * 2.1:.1f}l{side * -3 + 5:.1f} {side * 5 + 4:.1f}', '#c7a770', 1.8, 0.8) for k in range(10) for side in (-1, 1))
    skull = f'<g transform="rotate(-28 34 31)">{shape("M28 31Q29 25 35 25Q41 25.5 42 30Q41 35 35 35.4L20 34.4Q17 33.6 20 32.6Z", "#b57f4c", 1.5, "#5b3a20")}<circle cx="35" cy="30" r="1.9" fill="#5b3a20"/>{line("M21 33.6H31", "#5b3a20", 0.8)}</g>'
    return slab(feathers(26, 52, 100, 7, 75, 17) + feathers(62, 38, -62, 7, 78, 17) + tail
                + bone('M41 28Q48 32 47 40Q46 47 52 53') + bone('M47 40L36 44L26 53L20 50') + bone('M47 40L56 44L63 37L70 40') + line('M42 46q6 5 11 1M42 50q7 5 12 1', '#8a5a30', 1.3)
                + bone('M52 53L46 61L51 69L46 74M51 69L53 75', 1.9) + bone('M52 53L60 63L55 71L59 77M55 71L50 76', 1.9) + bone('M52 53Q62 58 85 78', 1.9) + skull)

def sealily():
    """A stalk of small discs, on it a cup whose feathery arms open like a flower."""
    out = ''
    for k in range(12):
        y, x = 95 - k * 3.7, 46 + 4 * math.sin(k / 4.2)
        out += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{4.6 if k % 4 else 5.6}" ry="2.5" fill="{"#e3b98f" if k % 4 else "#f2d2ae"}" stroke="{INK}" stroke-width="1.4"/>'
    arms = ''
    for turn, long, bend in ((-62, 42, -10), (62, 42, 10), (-40, 48, -9), (40, 48, 9), (-18, 50, -5), (18, 50, 5), (0, 48, 0)):
        a = math.radians(turn)
        ex, ey = 50 + math.sin(a) * long, 48 - math.cos(a) * long * 0.86
        mx, my = 50 + math.sin(a) * long * 0.62 + bend * 0.5, 48 - math.cos(a) * long * 0.32
        side = ''
        for k in range(3, 11):
            t = k / 11
            px, py = (1 - t) ** 2 * 50 + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) ** 2 * 48 + 2 * t * (1 - t) * my + t * t * ey
            for s in (-1, 1): side += f'M{px:.1f} {py:.1f}l{math.sin(a + s * 0.8) * 5:.1f} {-math.cos(a + s * 0.8) * 5:.1f}'
        d = f'M50 48Q{mx:.1f} {my:.1f} {ex:.1f} {ey:.1f}'
        arms += line(side, '#8c4a45', 2) + line(side, '#eeaba0', 1.1) + line(d, INK, 5.4) + line(d, '#e08f86', 3.2) + line(d, '#f8c9bd', 1, 0.9)
    return out + arms + body('cup', 'M39 46Q50 39 61 46Q61 56 53 58H47Q39 56 39 46Z', '#fbd9c4', '#dc968a', '#9a534e', line('M50 42V57M44 44L48 57M56 44L52 57', '#9a534e', 1.1, 0.7))

def ammonite():
    """A flat coil whose whorls grow slowly outwards, ribs across them, a round opening."""
    turn = lambda a: 41 * math.exp(-0.105 * a)
    at = lambda a, far: (49 + math.cos(0.9 + a) * turn(a) * far, 50 - math.sin(0.9 + a) * turn(a) * far)
    steps, whole = [k * 0.1 for k in range(0, 270)], 2 * math.pi
    curve = lambda these: 'L'.join(f'{x:.1f} {y:.1f}' for x, y in these)
    (ax, ay), (bx, by) = at(0, 1), at(whole, 1)
    outline = f'M{curve(at(a, 1) for a in steps[:64])}Q{(ax + bx) / 2 + 9:.1f} {(ay + by) / 2 + 5:.1f} {ax:.1f} {ay:.1f}Z'
    ribs = ''
    for k in range(1, 130):
        a = k * 0.17
        inner = turn(a + whole) / turn(a)
        mid = (1 + inner) / 2
        for shift, colour, wide in ((0, '#8a5520', 1.9), (0.055, '#ffe3a6', 1.1)):
            p, q, r = at(a + shift, 0.97), at(a + shift + 0.07, mid), at(a + shift, inner * 1.03)
            ribs += line('M{:.1f} {:.1f}Q{:.1f} {:.1f} {:.1f} {:.1f}'.format(*p, *q, *r), colour, max(0.4, wide * turn(a) / 41), 0.75)
    opening = f'<ellipse cx="{(ax + bx) / 2:.1f}" cy="{(ay + by) / 2:.1f}" rx="{math.hypot(ax - bx, ay - by) / 2:.1f}" ry="5" transform="rotate({math.degrees(math.atan2(ay - by, ax - bx)):.1f} {(ax + bx) / 2:.1f} {(ay + by) / 2:.1f})" fill="#7a4a22" stroke="{INK}" stroke-width="2"/>'
    return body('shell', outline, '#f7d491', '#d79a49', '#8f5a24', ribs) + line(f'M{curve(at(a, 1) for a in steps)}', '#5f3a18', 1.2) + opening

def ironstone():
    lump = 'M9 50L18 30L42 17L70 19L90 36L91 62L78 80L46 87L18 78Z'
    bands = ''.join(line(d, colour, wide, 0.85) for d, colour, wide in (('M4 40q20 -10 42 -3t50 -8', '#7d3517', 5), ('M4 49q20 -10 42 -3t50 -7', '#e8a064', 3), ('M4 59q20 -10 42 -3t50 -7', '#7d3517', 6.5), ('M4 69q20 -9 42 -3t50 -6', '#eba96e', 2.6), ('M6 78q20 -8 42 -2t46 -7', '#7d3517', 4.4)))
    c = random.Random(1)
    sand = ''.join(f'<circle cx="{c.uniform(8, 92):.1f}" cy="{c.uniform(16, 88):.1f}" r="{c.uniform(0.6, 1.2):.1f}" fill="{c.choice(["#f6c490", "#5f2811"])}" opacity="0.8"/>' for _ in range(110))
    edge = flat('M18 30L42 17L70 19L90 36L60 32Z', '#ffd9ae', 0.4) + line('M18 30L60 32L90 36M60 32L58 84', '#6b2f14', 1.3, 0.55)
    return body('lump', lump, '#e6a06a', '#bd6636', '#7f3c1c', bands + sand + edge)

def belemnite():
    """A smooth pointed guard; the broken blunt end shows rays around its middle."""
    guard = 'M8 50Q30 36 60 36H84Q92 40 92 50Q92 60 84 64H60Q30 64 8 50Z'
    end = '<ellipse cx="84" cy="50" rx="8" ry="14" fill="#e2b06c" stroke="' + INK + '" stroke-width="2"/>' + ''.join(line(f'M84 50L{84 + math.cos(k * math.pi / 6) * 6.4:.1f} {50 + math.sin(k * math.pi / 6) * 11.6:.1f}', '#8a5423', 0.9, 0.8) for k in range(12)) + '<ellipse cx="84" cy="50" rx="1.6" ry="2.8" fill="#5b3516"/>'
    return f'<g transform="rotate(-34 50 50)">{body("guard", guard, "#f3c585", "#bd7d3a", "#74431b", line("M16 48Q36 41 74 42", "#ffe7bd", 2.6, 0.85) + line("M24 53Q44 56 72 56", "#7f4a1f", 1.1, 0.5))}{end}</g>'

def grus():
    c = random.Random(4)
    colours = ['#f0b3a3', '#fffaf2', '#7a706e', '#dccabb', '#e59c8a', '#efe4d6']
    return body('heap', 'M6 87Q14 66 30 56Q40 40 52 40Q64 42 72 56Q88 66 94 87Q50 95 6 87Z', '#eadccc', '#cdb5a2', '#927664') + grains(c, (50, 76, 38, 11), 46, (2.6, 4.8), colours, '#6b5347') + grains(c, (51, 58, 17, 13), 22, (2.6, 4.6), colours, '#6b5347') + grains(c, (50, 92, 45, 2), 9, (2, 3), colours, '#6b5347')

def granite():
    c = random.Random(6)
    top, front, side = 'M10 34L40 14L90 24L66 44Z', 'M10 34L66 44L64 88L14 76Z', 'M66 44L90 24L88 66L64 88Z'
    clip = '<clipPath id="all"><path d="M10 34L40 14L90 24L88 66L64 88L14 76Z"/></clipPath>'
    speckle = grains(c, (50, 51, 46, 42), 130, (1.6, 3.8), ['#eba695', '#fdf8f2', '#3d3533', '#f3c4b6', '#c8bab2', '#3d3533'], 'none', 6, 0)
    return clip + flat(top, '#e6d5cc') + flat(front, '#cdb8af') + flat(side, '#a8928a') + f'<g clip-path="url(#all)">{speckle}</g>' + flat(top, '#fff', 0.28) + flat(side, '#4a3a38', 0.26) + line('M10 34L40 14L90 24L88 66L64 88L14 76ZM10 34L66 44L90 24M66 44L64 88', '#5a4a4c', 1.2)

def feldspar():
    """Blocky crystals grown together, with slanted ends; they split along flat faces at right angles."""
    def block(points, front, side, top):
        (a, b, c, d, e, f, g) = points  # a: middle, b, c, d: around the front; e, f, g: over the top and the side
        path = lambda *all: 'M' + 'L'.join(f'{x} {y}' for x, y in all) + 'Z'
        return flat(path(a, b, c, d), front) + flat(path(a, d, e, f), side) + flat(path(a, f, g, b), top) + line(path(b, c, d, e, f, g) + 'M' + f'{b[0]} {b[1]}L{a[0]} {a[1]}L{f[0]} {f[1]}M{a[0]} {a[1]}L{d[0]} {d[1]}', '#6b3a34', 1.2)
    back = block(((60, 32), (38, 22), (34, 60), (58, 74), (84, 62), (88, 24), (62, 8)), '#ee9b82', '#c46a54', '#ffcdb9')
    front = block(((46, 58), (12, 44), (10, 74), (45, 91), (74, 80), (76, 50), (40, 37)), '#f3a88f', '#cb745d', '#ffd8c7')
    cleave = line('M22 49V79M34 54V85', '#c97860', 1.2, 0.75) + line('M56 56V86M66 53V83', '#a8553f', 1.1, 0.65) + line('M70 30V68M79 27V64', '#a8553f', 1.1, 0.65) + line('M30 41L62 53.6', '#dd8f77', 1.2, 0.8) + flat('M15 49L20 51V76L13.6 73Z', '#fff', 0.45)
    step = flat('M60 65L75 60.6L74 80L60 85.4Z', '#b45f49', 0.5) + line('M60 65L75 60.6M60 65V85', '#6b3a34', 1, 0.7)
    return back + front + cleave + step

def quartz():
    """A milky white chunk with curved broken faces."""
    lump = 'M9 66L16 40L32 34L42 14L60 22L74 18L90 46L86 72L66 86L38 84L18 86Z'
    faces = flat('M42 14L60 22L56 46L36 52L32 34Z', '#fff', 0.95) + flat('M60 22L74 18L90 46L70 54L56 46Z', '#e3e1da') + flat('M56 46L70 54L66 86L38 84L36 52Z', '#f1efe8') + flat('M70 54L90 46L86 72L66 86Z', '#bdbab6') + flat('M16 40L32 34L36 52L38 84L18 86L9 66Z', '#dcd9d2')
    curves = line('M41 58q8 5 15 2M42 64q8 5 14 2M22 54q5 5 11 4M74 60q5 0 9 -4', '#aaa69f', 1.3, 0.8) + line('M46 22L55 26', '#fff', 2.4)
    return f'<g>{faces}</g>' + line('M36 52L32 34M36 52L56 46L60 22M56 46L70 54L90 46M70 54L66 86M36 52L38 84', '#9d9992', 1.4) + curves + line(lump, '#6a6660', 1.2)

def mica():
    """A book of thin sheets, some of them lifting at the corner."""
    out = ''
    for k, colour in enumerate(('#5f5866', '#847b8c', '#6e6675', '#9d94a6', '#7d7486', '#b5adbf', '#938a9e')):
        y = 34 - k * 4.4
        out += shape(f'M8 {y + 28}L52 {y + 48}L92 {y + 24}L46 {y + 6}Z', colour, 1.6)
    y = 34 - 6 * 4.4
    glint = flat(f'M22 {y + 24}L42 {y + 11}L58 {y + 17}L36 {y + 31}Z', '#fff', 0.65) + flat(f'M44 {y + 34}L66 {y + 21}L72 {y + 23}L50 {y + 37}Z', '#fff', 0.5)
    lifted = shape(f'M52 {y + 48}Q70 {y + 32} 92 {y + 24}Q93 {y + 13} 90 {y + 8}Q70 {y + 24} 52 {y + 48}Z', '#e9e4f0', 1.6) + line(f'M62 {y + 36}Q74 {y + 24} 87 {y + 15}', '#fff', 1.8)
    return out + shape(f'M8 {y + 28}L52 {y + 48}L92 {y + 24}L46 {y + 6}Z', '#cfc8da', 1.8) + glint + lifted

def crystal():
    """Clear six-sided points that stand on one rock."""
    def point(x, foot, tall, wide, turn, key):
        tip, neck = foot - tall, foot - tall * 0.72
        a, b = x - wide, x + wide
        faces = flat(f'M{a} {neck + 3}L{x - wide * 0.35} {neck + 6}V{foot}H{a}Z', '#bfe3f3') + flat(f'M{x - wide * 0.35} {neck + 6}L{x + wide * 0.45} {neck + 6}V{foot}H{x - wide * 0.35}Z', '#eefaff') + flat(f'M{x + wide * 0.45} {neck + 6}L{b} {neck + 3}V{foot}H{x + wide * 0.45}Z', '#8fc3dc')
        tips = flat(f'M{a} {neck + 3}L{x} {tip}L{x - wide * 0.35} {neck + 6}Z', '#d8f1fb') + flat(f'M{x - wide * 0.35} {neck + 6}L{x} {tip}L{x + wide * 0.45} {neck + 6}Z', '#fff') + flat(f'M{x + wide * 0.45} {neck + 6}L{x} {tip}L{b} {neck + 3}Z', '#a9d5e8')
        edges = line(f'M{a} {neck + 3}L{x - wide * 0.35} {neck + 6}L{x + wide * 0.45} {neck + 6}L{b} {neck + 3}M{x - wide * 0.35} {foot}V{neck + 6}L{x} {tip}L{x + wide * 0.45} {neck + 6}V{foot}', '#6fa8c4', 1.1)
        return f'<g transform="rotate({turn} {x} {foot})">{faces}{tips}{edges}{line(f"M{x - wide * 0.1} {neck + 12}V{foot - 10}", "#fff", 2.2, 0.9)}{line(f"M{a} {foot}V{neck + 3}L{x} {tip}L{b} {neck + 3}V{foot}", "#4f7390", 1.2)}</g>'
    rock = body('rock', 'M8 88Q8 76 20 76Q30 68 44 73Q58 67 70 74Q86 72 92 84Q94 92 84 93H16Q8 93 8 88Z', '#cbbcae', '#9b897c', '#63544c', line('M24 84l8 3M60 82l9 4', '#574942', 1.4, 0.7))
    return point(34, 80, 46, 7.5, -22, 'a') + point(70, 80, 44, 7, 22, 'c') + point(51, 82, 74, 11, 0, 'b') + point(84, 84, 24, 4.6, 34, 'd') + point(20, 84, 24, 4.6, -36, 'e') + rock

FINDS = {'humus': humus, 'loam': loam, 'pebble': pebbles, 'pudding': pudding, 'sharktooth': sharktooth, 'hotwater': hotwater, 'dendrite': dendrite, 'firstbird': firstbird, 'sealily': sealily,
         'ammonite': ammonite, 'ironstone': ironstone, 'belemnite': belemnite, 'grus': grus, 'granite': granite, 'feldspar': feldspar, 'quartz': quartz, 'mica': mica, 'crystal': crystal}

if __name__ == '__main__':
    wanted = [name for name in FINDS if not sys.argv[1:] or name in sys.argv[1:]]
    for start in range(0, len(wanted), 6):
        for name, picture in painted([(name, FINDS[name]()) for name in wanted[start:start + 6]], PX).items():
            out = ART / f'find-{name}.webp'
            picture.save(out, quality=88, method=6)
            print(out.name, out.stat().st_size)
