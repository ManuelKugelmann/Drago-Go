# Paints the ground that is cut open in "Steinschatz", public/art/dig/: one seamless picture per kind of layer (<layer>.webp, 512 x 512),
# the grass on top (grass.webp) and the hill above the ground (hill.webp). Broad brush patches as in paint-floors.py, on them what
# the material is made of, drawn as SVG and brushed over (cel.py). Contrast stays low: names, flags and a line lie on it.
# Run by hand: python scripts/paint-layers.py [name …]
import importlib, math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image
from cel import painted

patches = importlib.import_module('paint-floors').patches
ART = Path(__file__).resolve().parent.parent / 'public/art/dig'
PX = 512
rgb = lambda colour: [int(colour[i:i + 2], 16) for i in (0, 2, 4)]

def around(x, y, reach, draw):
    """What reaches over an edge comes in again on the other side."""
    return ''.join(draw(x + a, y + b) for a in (-100, 0, 100) for b in (-100, 0, 100) if -reach < x + a < 100 + reach and -reach < y + b < 100 + reach)

def stone(chance, x, y, rx, ry, colour, line, corners=0, shine=0.35, wide=0.55):
    """A pebble, or with corners a broken piece: its shade at the lower right, light at the upper left."""
    n, turn = corners or 9, chance.uniform(0, 6.3)
    lean = chance.uniform(-0.5, 0.5) if not corners else chance.uniform(0, 3)
    at = [(math.cos(turn + 2 * math.pi * k / n) * rx * chance.uniform(0.9, 1.08), math.sin(turn + 2 * math.pi * k / n) * ry * chance.uniform(0.9, 1.08)) for k in range(n)]
    at = [(a * math.cos(lean) - b * math.sin(lean), a * math.sin(lean) + b * math.cos(lean)) for a, b in at]
    if corners:
        shape = 'M' + 'L'.join(f'{a:.2f} {b:.2f}' for a, b in at) + 'Z'
    else:
        mid = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(at, at[1:] + at[:1])]
        shape = f'M{mid[-1][0]:.2f} {mid[-1][1]:.2f}' + ''.join(f'Q{a:.2f} {b:.2f} {c:.2f} {d:.2f}' for (a, b), (c, d) in zip(at, mid)) + 'Z'
    return lambda px, py: (f'<g transform="translate({px:.2f} {py:.2f})"><path d="{shape}" fill="{line}" transform="translate({rx * 0.07:.2f} {ry * 0.14:.2f})"/><path d="{shape}" fill="{colour}" stroke="{line}" stroke-width="{wide}" stroke-linejoin="round"/>'
                           f'<ellipse cx="{-rx * 0.25:.2f}" cy="{-ry * 0.32:.2f}" rx="{rx * 0.42:.2f}" ry="{ry * 0.3:.2f}" fill="#fff" opacity="{shine}"/></g>')

def spread(chance, count, apart, tries=4000):
    """Places that keep their distance, also over the edges. -> [(x, y)]"""
    found = []
    for _ in range(tries):
        if len(found) == count: break
        x, y = chance.uniform(0, 100), chance.uniform(0, 100)
        if all(min(abs(x - a), 100 - abs(x - a)) ** 2 + min(abs(y - b), 100 - abs(y - b)) ** 2 > apart ** 2 for a, b in found): found.append((x, y))
    return found

def pebbles(chance, count, apart, size, colours, line, flat=0.72, **more):
    out = ''
    for x, y in spread(chance, count, apart):
        r = chance.uniform(*size)
        out += around(x, y, r * 1.4, stone(chance, x, y, r, r * flat * chance.uniform(0.85, 1.12), chance.choice(colours), line, **more))
    return out

def band(chance, y, wave, colour, wide, opacity):
    """A line from edge to edge that meets itself again."""
    a, b, p, q = chance.uniform(0.5, 1) * wave, chance.uniform(0.2, 0.6) * wave, chance.uniform(0, 6.3), chance.uniform(0, 6.3)
    line = lambda dy: 'M' + 'L'.join(f'{x} {y + dy + a * math.sin(x * math.pi / 50 + p) + b * math.sin(x * math.pi / 25 + q):.2f}' for x in range(-2, 103, 2))
    return ''.join(f'<path d="{line(dy)}" fill="none" stroke="{colour}" stroke-width="{wide:.2f}" stroke-linecap="round" opacity="{opacity}"/>' for dy in (-100, 0, 100) if -8 < y + dy < 108)

def slabs(chance, rows, long, dark, light, joint, wave=0.5, broken=False):
    """Beds of stone: a wavy joint between the rows, upright cracks set off from row to row, light on the upper edge of each.
    broken: the cracks are crooked, and some end inside the bed."""
    out, y = '', 0
    for k, high in enumerate(rows):
        out += band(random.Random(k), y + 0.9, wave, light, joint * 1.1, 0.7) + band(random.Random(k), y, wave, dark, joint, 0.8)
        x = chance.uniform(0, long)
        while x < 100:
            deep = high * (chance.choice([0.45, 0.7, 1, 1]) if broken else 1) - 0.8
            jag = [(chance.uniform(-1, 1) * (high * 0.13 if broken else 0.5), deep * (k + 1) / 4) for k in range(4)]
            crack = 'L'.join(f'{a:.2f} {b:.2f}' for a, b in jag)
            out += around(x, y, high + 4, lambda px, py: f'<path transform="translate({px:.2f} {py + 0.4:.2f})" d="M0 0L{crack}" fill="none" stroke="{dark}" stroke-width="{joint * 0.8:.2f}" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>')
            x += long * chance.uniform(0.7, 1.3)
        y += high
    assert abs(y - 100) < 0.01, 'the rows fill the picture'
    return out

def dots(chance, count, size, colours, opacity=0.8):
    return ''.join(around(x, y, 1, lambda px, py, r=chance.uniform(*size), colour=chance.choice(colours): f'<ellipse cx="{px:.2f}" cy="{py:.2f}" rx="{r:.2f}" ry="{r * 0.75:.2f}" fill="{colour}" opacity="{opacity}"/>') for x, y in ((chance.uniform(0, 100), chance.uniform(0, 100)) for _ in range(count)))

def soil(c):
    root = lambda x, y, side: around(x, y, 30, lambda px, py: f'<path d="M{px:.1f} {py:.1f}q{side * 4} 7 {side * 1} 13t{side * 4} 12M{px + side * 2.2:.1f} {py + 8:.1f}q{side * 5} 1 {side * 8} 6" fill="none" stroke="#a98058" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>')
    return dots(c, 90, (0.4, 1), ['#3f2a1c', '#8a6446'], 0.6) + ''.join(root(x, y, s) for x, y, s in ((14, 6, 1), (47, 40, -1), (78, 12, 1), (88, 62, -1), (28, 70, 1))) + pebbles(c, 15, 17, (1.6, 3.6), ['#a08a74', '#8d7a69', '#b39c82'], '#3f2a1c', shine=0.22)

def gravel(c):
    return pebbles(c, 200, 5.4, (3.2, 4.6), ['#c4bcac', '#b1aa9d', '#a7a8a8', '#d2c8b4', '#b9ab98', '#9fa6ab'], '#7d766b', shine=0.28) + pebbles(c, 7, 24, (6, 8), ['#cfc7b8', '#aeb2b3', '#c2b09a'], '#7d766b', shine=0.3)

def pudding(c):
    return dots(c, 160, (0.3, 0.7), ['#a8905f', '#e6d6ae']) + pebbles(c, 62, 10.5, (3, 5.6), ['#b9b2a4', '#a3a7a8', '#c99f80', '#d8ccb2', '#b0a184'], '#8f7a52', shine=0.28)

def flinz(c):
    return ''.join(band(c, y, 1.6, colour, wide, 0.55) for y, colour, wide in ((6, '#94926c', 1.2), (15, '#d3d1b0', 2.4), (24, '#a09e78', 0.9), (37, '#94926c', 2), (46, '#d3d1b0', 1.4), (58, '#a09e78', 1.3), (69, '#d6d4b4', 2.6), (77, '#94926c', 0.9), (90, '#a09e78', 1.8))) + dots(c, 70, (0.25, 0.55), ['#fffbe2', '#85835f'], 0.75)

def seasand(c):
    shell = lambda x, y, turn: around(x, y, 5, lambda px, py: f'<g transform="translate({px} {py}) rotate({turn})"><path d="M0 2.6C-5 1 -4.6 -3.6 0 -4C4.6 -3.6 5 1 0 2.6Z" fill="#fff4e4" stroke="#b79468" stroke-width="0.6"/><path d="M0 2V-3.4M-0.4 2L-2.6 -2.6M0.4 2L2.6 -2.6" stroke="#cfae84" stroke-width="0.5" stroke-linecap="round"/></g>')
    ripple = lambda x, y, long: around(x, y, long, lambda px, py: ''.join(f'<path d="M{px + k * 5:.1f} {py:.1f}q3 5 9 6.4" fill="none" stroke="#c9b276" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/>' for k in range(int(long / 5))))
    return ''.join(band(c, y, 1.4, '#cdb67a', 1, 0.6) for y in (8, 41, 73)) + ''.join(ripple(x, y, long) for x, y, long in ((6, 12, 40), (58, 13, 30), (26, 47, 45), (3, 79, 30), (54, 78, 40))) + dots(c, 110, (0.25, 0.6), ['#fffae2', '#bda46a']) + shell(20, 33, -20) + shell(71, 62, 24) + shell(44, 93, 8)

def deeplime(c):
    drops = ''.join(around(x, y, 4, lambda px, py: f'<path d="M{px} {py - 2.6}C{px + 2.6} {py + 0.4} {px + 1.7} {py + 2.4} {px} {py + 2.4}C{px - 1.7} {py + 2.4} {px - 2.6} {py + 0.4} {px} {py - 2.6}Z" fill="#7cc3e2" stroke="#5a8fae" stroke-width="0.5"/>') for x, y in ((31, 25.5), (66, 58), (12, 80), (88, 24)))
    return slabs(c, [23, 32, 21, 24], 34, '#8d989f', '#f0f4f5', 1.1, 1.3, broken=True) + drops

def slab(c):
    return slabs(c, [8, 6, 9, 7, 6, 10, 7, 8, 6, 9, 8, 7, 9], 34, '#b89a62', '#fdf5dd', 0.75, 0.35)

def lime(c):
    return slabs(c, [27, 22, 29, 22], 30, '#9c947a', '#f2eedd', 1.2, 1.3, broken=True) + dots(c, 40, (0.4, 0.9), ['#a9a188', '#f2eedd'], 0.7)

def sandstone(c):
    return ''.join(band(c, y, 2.2, colour, wide, 0.5) for y, colour, wide in ((5, '#8f5229', 1.6), (14, '#d3945e', 3.4), (25, '#96582d', 1), (34, '#cf8f58', 2.4), (44, '#8f5229', 2.2), (56, '#d3945e', 3), (65, '#96582d', 1.2), (77, '#d89c68', 2.6), (87, '#8f5229', 1.5), (95, '#cf8f58', 1.6))) + dots(c, 170, (0.25, 0.6), ['#e6b586', '#7c4522'], 0.7)

def clay(c):
    shell = lambda x, y, r, turn: around(x, y, r + 3, lambda px, py: f'<g transform="translate({px} {py}) rotate({turn})" fill="none" stroke-linecap="round"><path d="M{-r} 0Q0 {-r * 0.7:.1f} {r} 0" stroke="#434a56" stroke-width="0.9" opacity="0.7"/><path d="M{-r * 0.9:.1f} 1Q0 {-r * 0.7 + 1.3:.1f} {r * 0.9:.1f} 1" stroke="#8c94a2" stroke-width="0.7" opacity="0.6"/></g>')
    return ''.join(shell(x, y, c.uniform(6, 13), c.uniform(-22, 22)) for x, y in spread(c, 17, 19))

def grus(c):
    return dots(c, 200, (0.3, 0.8), ['#a98d78', '#f3e7d8']) + pebbles(c, 150, 6, (1.4, 3), ['#e8d3c4', '#d79c8b', '#f6efe6', '#8d8580', '#c9b19d'], '#8c7362', 0.85, corners=5, shine=0.2, wide=0.45)

def granite(c):
    """Speckled with its three minerals; the blocks it lies in are painted by `blocks`."""
    return dots(c, 330, (0.4, 1.1), ['#e8a99c', '#f8efea', '#6b605e', '#f8efea', '#dc9b8c'], 0.75)

def blocks(ground, seed, dark, light, count=11):
    """Large natural blocks with round edges, as granite weathers: dark in the clefts, a light upper edge."""
    rnd, (y, x) = np.random.default_rng(seed), np.mgrid[0:PX, 0:PX] / PX
    sites = []
    while len(sites) < count:
        a, b = rnd.random(2)
        if all(np.hypot((a - p + 0.5) % 1 - 0.5, 1.5 * ((b - q + 0.5) % 1 - 0.5)) > 0.27 for p, q in sites): sites.append((a, b))
    wobble = [0.012 * np.sin(2 * np.pi * (3 * x + 2 * y + k / 2)) + 0.008 * np.sin(2 * np.pi * (5 * y - 4 * x + k)) for k in (0, 1)]
    far = np.sort([np.hypot((x + wobble[0] - a + 0.5) % 1 - 0.5, 1.5 * ((y + wobble[1] - b + 0.5) % 1 - 0.5)) for a, b in sites], axis=0)
    gap = far[1] - far[0]
    lit = np.clip(1 - np.abs(np.roll(gap, 5, 0) - 0.03) / 0.022, 0, 1) * (np.roll(gap, 9, 0) < gap) * 0.55
    for cover, colour in ((np.clip(1 - gap / 0.075, 0, 1) ** 2 * 0.45, dark), (lit, light), (np.clip(1.5 - gap / 0.011, 0, 1) * 0.85, dark)):
        ground = ground * (1 - cover[..., None]) + np.array(rgb(colour)) * cover[..., None]
    return ground

LAYERS = {
    'soil': (['54382a', '614232', '6e4d38', '7a5840'], 60, 1.6, soil), 'gravel': (['8f887b', '99917f'], 50, 1.6, gravel), 'pudding': (['bea879', 'c9b588', 'd3c196'], 60, 1.6, pudding),
    'flinz': (['aeac88', 'b9b793', 'c6c4a1'], 60, 4, flinz), 'seasand': (['dccb98', 'e6d7a8', 'eee2ba'], 64, 3, seasand), 'deeplime': (['bcc4c8', 'c9d0d3', 'd6dcde', 'e0e5e6'], 60, 1.6, deeplime),
    'slab': (['e4d4ac', 'ecdeba', 'f3e8ca'], 56, 4, slab), 'lime': (['c6bfa6', 'd2cbb4', 'ddd7c3'], 60, 1.6, lime), 'sandstone': (['a56233', 'b5723f', 'c2824e'], 60, 4, sandstone),
    'clay': (['505763', '5d6470', '69717e'], 70, 2.4, clay), 'grus': (['c4ae9a', 'd2bfac'], 50, 1.6, grus), 'granite': (['bc9a93', 'c9aaa4', 'd4b8b1'], 60, 1.6, granite),
}

def grass(c):
    """A strip of turf, 100 x 100 units that are squeezed to 512 x 64: the ground line lies at 60."""
    out = '<path d="M0 60Q8 78 17 66T34 70T50 64T67 72T83 65T100 60V44H0Z" fill="#5d9a3f"/>'
    for k in range(150):
        x, tall, lean = c.uniform(0, 100), c.uniform(22, 50), c.uniform(-1.8, 1.8)
        colour = c.choice(['#4f8c3a', '#6fb04a', '#8bcb58', '#5fa244'])
        out += ''.join(f'<path d="M{px - 0.55:.2f} 62Q{px + lean * 0.3:.2f} {60 - tall * 0.5:.1f} {px + lean:.2f} {62 - tall:.1f}Q{px + lean * 0.3 + 0.8:.2f} {60 - tall * 0.4:.1f} {px + 0.65:.2f} 64Z" fill="{colour}"/>' for px in (x - 100, x, x + 100) if -3 < px < 103)
    return out

def hill(c):
    """A mountain meadow with a rocky top and firs, small clouds beside it; stretched to the width of the cut."""
    slope = 'M22 101C34 88 42 74 50 58C57 43 64 22 73 13C78 8 82 12 87 21C92 29 96 32 101 35V101Z'
    top = 'M60.5 35C65 24 69 15 74 12.4C79 9 83 14 87 21C89 25 91 27.6 93.4 29.6C90 34 87 28 84 33C81 39 78 30 75 35C71 42 68 31 65 36C63 39 61.6 38 60.5 35Z'
    fir = lambda x, y, r: f'<path d="M{x} {y - r * 2.6}L{x + r * 0.55} {y - r * 1.5}L{x + r * 0.3} {y - r * 1.5}L{x + r * 0.8} {y - r * 0.6}L{x + r * 0.4} {y - r * 0.6}L{x + r} {y}H{x - r}L{x - r * 0.4} {y - r * 0.6}L{x - r * 0.8} {y - r * 0.6}L{x - r * 0.3} {y - r * 1.5}L{x - r * 0.55} {y - r * 1.5}Z" fill="{c.choice(["#4f8a4c", "#5b9853", "#467f49"])}" stroke="#2f5d3a" stroke-width="0.5" stroke-linejoin="round"/>'
    cloud = lambda x, y, r: ''.join(f'<ellipse cx="{x + a * r}" cy="{y + b * r}" rx="{w * r}" ry="{w * r * 0.95}" fill="#fff" opacity="0.92"/>' for a, b, w in ((-1.3, 0.3, 0.7), (-0.4, -0.2, 1), (0.7, 0, 0.85), (1.6, 0.4, 0.55), (0.1, 0.4, 1)))
    woods = ''.join(fir(x, y, r) for x, y, r in ((52, 72, 3.2), (57, 68, 3), (63, 74, 3.6), (70, 69, 3.2), (77, 75, 3.8), (84, 70, 3.2), (90, 76, 3.8), (96, 71, 3.4), (47, 84, 3.8), (58, 86, 4.2), (73, 89, 4.4), (87, 90, 4.4), (97, 92, 4.4)))
    return (cloud(17, 28, 6) + cloud(41, 16, 4) + f'<path d="{slope}" fill="#8fbf6a" stroke="#4f7d45" stroke-width="0.9"/><path d="M73 13C74 40 60 60 66 101H101V35C96 32 92 29 87 21C82 12 78 8 73 13Z" fill="#6fa457" opacity="0.75"/>'
            f'<path d="{top}" fill="#c9c4b8" stroke="#847d70" stroke-width="0.8" stroke-linejoin="round"/><path d="M74 12.4C75 22 79 25 78 33L81 36L84 33C87 28 90 34 93.4 29.6C91 27.6 89 25 87 21C83 14 79 9 74 12.4Z" fill="#a29c90" opacity="0.8"/>' + woods)

if __name__ == '__main__':
    ART.mkdir(exist_ok=True)
    wanted = [name for name in LAYERS if not sys.argv[1:] or name in sys.argv[1:]]
    for start in range(0, len(wanted), 6):
        names = wanted[start:start + 6]
        drawn = painted([(name, LAYERS[name][3](random.Random(name))) for name in names], PX)
        for name in names:
            colours, wide, stretch, _ = LAYERS[name]
            ground = patches(np.random.default_rng(len(name) * 7 + 3), [rgb(c) for c in colours], wide, stretch)
            if name == 'granite':
                ground = blocks(ground, 5, '7d625d', 'f0dfd9')
            over = np.asarray(drawn[name]).astype(float)
            cover = over[..., 3:] / 255
            out = ART / f'{name}.webp'
            Image.fromarray((ground * (1 - cover) + over[..., :3] * cover).clip(0, 255).round().astype(np.uint8)).save(out, quality=80, method=6)
            print(out.name, out.stat().st_size)
    for name, draw, high in (('grass', grass, 64), ('hill', hill, 256)):
        if not sys.argv[1:] or name in sys.argv[1:]:
            out = ART / f'{name}.webp'
            painted([(name, draw(random.Random(3)))], PX)[name].resize((PX, high), Image.LANCZOS).save(out, quality=86, method=6)
            print(out.name, out.stat().st_size)
