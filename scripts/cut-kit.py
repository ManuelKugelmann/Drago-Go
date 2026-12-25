"""The painted frames of the interface (public/art/kit/): paper, buttons, a wooden sign and a brick; and its small marks.

Usage: python scripts/cut-kit.py [name ...]     only these pictures; without names all of them, and then scripts/ground-colours.py has to calm stones and green wood again
Wood and stone (scripts/kit/) come from the first, darker backdrops of two games and are lit here for the day. Paper and buttons are painted here, with a thin edge of their own tone that swells and thins like one drawn by hand. The style
sheets cut each picture into nine slices (border-image), so its corners keep their shape at every size.
The heart is one picture. The marks (star, tick, key ...) lie together on marks.webp; kit.json says where each one is (src/kit/).
"""
from pathlib import Path
import json
import math
import sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from brush import Canvas, berry, curve, edge, oval

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public' / 'art' / 'kit'
SIDE = 240  # px of a painted frame, its corners are 60 px
FINE = 4  # painted so much larger, then made smaller for soft edges
INK = (58, 36, 24)
ONLY = sys.argv[1:]


def cloudy(rng, cells, strength):
    """Soft patches as a brush leaves them: about -strength .. strength."""
    total = np.zeros((SIDE, SIDE), np.float32)
    for step, share in zip((cells, cells * 2, cells * 5), (0.55, 0.3, 0.15)):
        small = Image.fromarray(rng.random((step, step)).astype(np.float32))
        total += (np.asarray(small.resize((SIDE, SIDE), Image.BICUBIC)) - 0.5) * 2 * share
    return total * strength


def rounded(rng, inset, radius, wobble):
    """The inside of a rounded box whose edge is not quite straight, as a mask."""
    waves = [(int(rng.integers(2, 9)), rng.random() * math.tau, rng.random()) for _ in range(5)]
    low, high, middle = inset + radius, SIDE - inset - radius, SIDE / 2
    corners = [(cx + math.cos(math.radians(start + turn)) * radius, cy + math.sin(math.radians(start + turn)) * radius)
               for cx, cy, start in ((high, low, -90), (high, high, 0), (low, high, 90), (low, low, 180)) for turn in range(0, 91, 5)]
    points = []
    for (x0, y0), (x1, y1) in zip(corners, corners[1:] + corners[:1]):
        steps = max(1, round(math.hypot(x1 - x0, y1 - y0) / 6))
        for k in range(steps):
            x, y = x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps
            angle = math.atan2(y - middle, x - middle)
            by = wobble * sum(math.sin(n * angle + phase) * size for n, phase, size in waves) / 2.5
            points.append(((x + math.cos(angle) * by) * FINE, (y + math.sin(angle) * by) * FINE))
    mask = Image.new('L', (SIDE * FINE, SIDE * FINE), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask.resize((SIDE, SIDE), Image.LANCZOS)


def share(mask, blur):
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(blur)), np.float32)[..., None] / 255


def grain(rng):
    """Worn wood: strokes along the board, most of them near its ends, and a crack from each end. How dark, 0..1."""
    big = Image.new('L', (SIDE * 4, SIDE * 4), 0)
    draw = ImageDraw.Draw(big)
    def stroke(left, y, long, thick, ink, bow=0.):
        xs = np.linspace(0, 1, 24)
        for a, b in zip(xs[:-1], xs[1:]):  # thick in its middle, or at the end of the board
            at = lambda t: ((left + t * long) * 4, (y + bow * np.sin(t * 3.1)) * 4)
            draw.line((at(a), at(b)), fill=int(255 * ink), width=max(1, round(4 * thick * np.sin(0.25 + a * 2.6) ** 0.7)))
    for y in np.linspace(24, SIDE - 40, 9):
        for left in (rng.uniform(8, 16), rng.uniform(176, 196)):
            if rng.random() < 0.72: stroke(left, y + rng.uniform(-7, 7), rng.uniform(22, 44), rng.uniform(2.2, 3.6), rng.uniform(0.3, 0.62), rng.uniform(-2, 2))
    for y in (58, 118, 172): stroke(rng.uniform(40, 70), y + rng.uniform(-8, 8), rng.uniform(80, 120), 2.6, 0.22, rng.uniform(-3, 3))
    for left, y, long, slope in ((4, 142, 62, -5), (SIDE - 74, 92, 70, 6)):  # the cracks
        ends = [(left, y), (left + long, y + slope)] if left < 50 else [(left + long, y), (left, y + slope)]
        draw.polygon([(ends[0][0] * 4, (ends[0][1] - 3.6) * 4), (ends[0][0] * 4, (ends[0][1] + 3.6) * 4), (ends[1][0] * 4, ends[1][1] * 4)], fill=225)
    return np.asarray(big.resize((SIDE, SIDE), Image.LANCZOS), np.float32)[..., None] / 255


def aged(outer):
    """Old paper: browner towards its edge, unevenly. How much, 0..1."""
    rng = np.random.default_rng(77)
    near = 1 - share(outer, 13)[..., 0]
    return np.clip(near * 1.5 + cloudy(rng, 5, 0.5) * near * 1.4, 0, 0.62)[..., None]


def painted(name, seed, light, dark, radius, line=3.4, wobble=1.6, lip=None, patches=0.045, wood=0., old=False, shape=None, shine=0.55):
    """light, dark: its colour at the upper left and the lower right. lip: (px, colour) of a thick lower edge. wood: how strong the strokes of a board are, 0..1. old: browned at its edge.
    shape(inset): its outline as a mask, instead of a rounded box. shine: how bright its upper left edge is, 0..1."""
    rng = np.random.default_rng(seed)
    outer, inner = (shape(0), shape(line)) if shape else (rounded(rng, 3, radius, wobble), rounded(rng, 3 + line, radius - line * 0.8, wobble))
    y, x = np.mgrid[0:SIDE, 0:SIDE] / SIDE
    slant = (x * 0.35 + y * 0.65)[..., None]
    colour = np.array(light, np.float32) * (1 - slant) + np.array(dark, np.float32) * slant
    colour *= 1 + cloudy(rng, 4, patches)[..., None]
    if wood:
        worn = grain(rng) * wood
        colour = colour * (1 - worn) + np.array((62, 38, 24), np.float32) * worn
    if old:
        brown = aged(outer)
        colour = colour * (1 - brown) + np.array((172, 128, 80), np.float32) * brown
    if lip:
        px, tone = lip
        top = ImageChops.offset(inner, 0, -px)
        ImageDraw.Draw(top).rectangle((0, SIDE - px, SIDE, SIDE), fill=0)
        above = share(top, 0.8)
        colour = colour * above + np.array(tone, np.float32) * (1 - above)
    rim = share(ImageChops.subtract(inner, ImageChops.offset(inner, 5, 6)), 1.6)  # light inside the line, upper left
    colour += (255 - colour) * rim * shine
    picture = Image.new('RGB', (SIDE, SIDE), edge(dark))
    picture.paste(Image.fromarray(np.clip(colour, 0, 255).astype(np.uint8)), (0, 0), inner)
    picture.putalpha(outer)
    save(name, picture.crop((0, 0, SIDE, 220)) if shape else picture)


def daylight(picture, bright, warmth, contrast):
    """Painted at dusk, seen by day. bright: the middle tone it gets, 0..1. warmth: the colour of the light."""
    data = np.asarray(picture, np.float32) / 255
    tone = data.mean(axis=2, keepdims=True)
    ink = np.clip((0.17 - tone) / 0.08, 0, 1)  # the lines stay dark
    middle = float(np.median(tone[ink < 0.2]))
    day = np.clip((tone / middle) ** contrast * bright, 0, 1)
    hue = data / np.maximum(tone, 0.02)
    colour = day * (hue * 0.5 + 0.5) * np.array(warmth, np.float32)
    colour = colour * (1 - ink) + np.array(INK, np.float32) / 255 * ink
    return Image.fromarray(np.clip(colour * 255, 0, 255).astype(np.uint8))


def cut(name, source, outline, larger, bright, warmth, contrast, away=()):
    """outline: the thing's edge px of the source. larger: how much the cut-out is enlarged.
    away: spots (x, y) painted over with what lies 18 px to the left of them."""
    piece = Image.open(HERE / 'kit' / f'{source}.webp').convert('RGB')
    for x, y in away:
        spot = Image.new('L', piece.size, 0)
        ImageDraw.Draw(spot).ellipse((x - 7, y - 7, x + 7, y + 7), fill=255)
        piece.paste(ImageChops.offset(piece, 18, 0), (0, 0), spot.filter(ImageFilter.GaussianBlur(1)))
    mask = Image.new('L', (piece.width * 8, piece.height * 8), 0)
    ImageDraw.Draw(mask).polygon([(x * 8, y * 8) for x, y in outline], fill=255)
    size = (round(piece.width * larger), round(piece.height * larger))
    picture = daylight(piece.resize(size, Image.LANCZOS), bright, warmth, contrast)
    picture.putalpha(mask.resize(size, Image.LANCZOS))
    save(name, picture.crop(picture.getchannel('A').getbbox()))


def save(name, picture):
    if ONLY and name not in ONLY: return
    OUT.mkdir(exist_ok=True)
    file = OUT / f'{name}.webp'
    picture.save(file, quality=88, method=6)
    print(name, picture.size, round(file.stat().st_size / 1024, 1), 'KB')


# ---------- marks: each on a canvas of 96 px ----------

def star_shape(cx, cy, r, inner=0.5, points=5):
    return [(cx + math.sin(math.pi * k / points) * r * (1 if k % 2 == 0 else inner), cy - math.cos(math.pi * k / points) * r * (1 if k % 2 == 0 else inner)) for k in range(points * 2)]


def facets(c, points, middle, strength=0.4):
    """Cut like a stone: every side of the outline has a face of its own, light towards the upper left, dark away from it."""
    for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1]):
        out = math.atan2(-(x1 - x0), y1 - y0)  # where this face looks, for points that go round clockwise
        light = -math.cos(out) * 0.55 - math.sin(out) * 0.83
        c.glaze([middle, (x0, y0), (x1, y1)], (255, 248, 222) if light > 0 else (74, 40, 44), abs(light) * strength, 0.5)


def ridge(c, line, width=1.4):
    c.line(line, width, (255, 250, 232), 0.55)


def laid(c, name, x, foot, wide, turn=0):
    """One of the painted things, so much smaller."""
    piece = Image.open(OUT.parent / f'{name}.webp').convert('RGBA')
    piece = piece.crop(piece.getchannel('A').getbbox()).rotate(turn, Image.BICUBIC, expand=True)
    piece = piece.resize((wide, round(piece.height * wide / piece.width)), Image.LANCZOS)
    c.picture.alpha_composite(piece, (round(x - wide / 2), round(foot - piece.height)))


def star(c):
    points = star_shape(48, 52, 43, 0.52)
    c.solid(points, (250, 194, 62), 0.3, 0.06, 4)
    facets(c, points, (48, 52), 0.42)
    c.glaze(oval(46, 50, 15, 13), (255, 240, 184), 0.6, 5)


def star_empty(c):
    """Its place in a pale stone."""
    c.solid(star_shape(48, 52, 43, 0.54), (190, 184, 174), 0.4, 0.1, 4)
    c.glaze(star_shape(48, 52, 32, 0.54), (74, 64, 62), 0.75, 1.2)
    c.glaze(star_shape(49, 55, 26, 0.54), (128, 118, 110), 0.7, 2.5)


def tick(c):
    way = curve((15, 54), (28, 64), (39, 78), (54, 48), (82, 18))
    c.line(way, 17.5, (44, 68, 34))
    c.line(way, 13, (128, 178, 78))
    c.line([(x - 1.8, y - 2.2) for x, y in way[3:-4]], 3.6, (206, 222, 160), 0.75)


def berries(c):
    laid(c, 'things/berry', 66, 84, 52, -8)
    laid(c, 'things/berry', 33, 92, 56, 6)


def key(c):
    brass, deep = (204, 156, 78), (96, 62, 34)
    lines = [(42, 54), (82, 16)], [(70, 28), (82, 40)], [(60, 37), (70, 47)]
    for width, colour in ((13, deep), (8.6, brass)):
        for line in lines: c.line(line, width, colour)
    c.line([(44, 50), (80, 15.5)], 2.4, (250, 226, 164), 0.8)
    c.solid([*oval(30, 64, 23, 23)], brass, 0.8, 0.12, 4)
    c.line(oval(30, 64, 15.5, 15.5), 2, deep, 0.45)
    hole = c.mask(oval(29, 65, 9, 9))
    c.picture.putalpha(ImageChops.subtract(c.picture.getchannel('A'), hole))
    c.line(oval(29, 65, 9.4, 9.4), 1.8, deep)


def gem(c):
    points, deep = [(24, 18), (72, 18), (90, 42), (48, 88), (6, 42)], (34, 78, 108)
    c.solid(points, (88, 164, 196), 0.4, 0.1, 4)
    for face, light in (([(24, 18), (48, 18), (36, 42)], 0.6), ([(24, 18), (36, 42), (6, 42)], 0.32), ([(48, 18), (60, 42), (36, 42)], 0.42), ([(6, 42), (36, 42), (48, 88)], 0.16)): c.glaze(face, (240, 252, 252), light, 0.6)
    for face, dark in (([(72, 18), (90, 42), (60, 42)], 0.22), ([(60, 42), (90, 42), (48, 88)], 0.5), ([(36, 42), (60, 42), (48, 88)], 0.16)): c.glaze(face, deep, dark, 0.6)
    for line in ([(8, 42), (88, 42)], [(36, 42), (48, 86)], [(60, 42), (48, 86)], [(48, 20), (36, 42)], [(48, 20), (60, 42)]): ridge(c, line)


def crystal(c):
    laid(c, 'things/crystal-1', 22, 88, 32, 10)
    laid(c, 'things/crystal-4', 76, 88, 32, -10)
    laid(c, 'things/crystal-2', 49, 91, 40)


def compass(c):
    c.solid(oval(48, 50, 41, 41), (190, 142, 78), 0.8, 0.12, 4)
    c.solid(oval(48, 50, 31, 31), (238, 226, 198), 0.35, 0.08, 3)
    for k in range(4):
        x, y = math.sin(k * math.pi / 2), math.cos(k * math.pi / 2)
        c.line([(48 + x * 25, 50 + y * 25), (48 + x * 28, 50 + y * 28)], 2.4, (112, 84, 58))
    c.solid([(64, 28), (55, 56), (42, 44)], (184, 78, 62), 0.4, 0.05, 2.5)
    c.solid([(32, 72), (55, 56), (42, 44)], (92, 122, 138), 0.4, 0.05, 2.5)
    c.solid(oval(48.5, 50, 3.6, 3.6), (206, 164, 96), 0.5, 0, 2)


def camera(c):
    c.solid([(28, 26), (36, 12), (60, 12), (68, 26)], (148, 118, 84), 0.5, 0.1, 4)
    c.solid(curve((8, 34), (14, 25), (82, 25), (88, 34), (88, 74), (82, 82), (14, 82), (8, 74), (8, 34)), (104, 124, 124), 0.7, 0.14, 4)
    c.glaze([(9, 26), (87, 26), (87, 36), (9, 36)], (190, 160, 118), 0.75, 0.8)  # a band of brass over the leather
    c.solid(oval(48, 55, 22, 22), (196, 168, 122), 0.6, 0.08, 3.5)
    c.solid(oval(48, 55, 15, 15), (50, 66, 82), 0.7, 0.05, 3, 0.7)
    c.solid(oval(77, 31, 4, 4), (232, 206, 140), 0.2, 0, 2)


def miss(c):
    lines = curve((22, 24), (46, 50), (74, 74)), curve((74, 22), (50, 46), (24, 76))
    for width, colour in ((16.5, (62, 70, 84)), (12, (150, 160, 170))):
        for line in lines: c.line(line, width, colour)
    c.line([(26, 25), (42, 41)], 3, (226, 232, 236), 0.8)


def gem_empty(c):
    """The hollow in a stone where a gem belongs."""
    c.solid([(24, 18), (72, 18), (90, 42), (48, 88), (6, 42)], (190, 180, 162), 0.6, 0.16, 4)
    c.glaze([(30, 27), (66, 27), (78, 43), (48, 76), (18, 43)], (62, 52, 50), 0.8, 1.2)
    c.glaze([(33, 35), (63, 35), (71, 45), (48, 71), (25, 45)], (116, 104, 96), 0.75, 3)
    c.line([(20, 46), (47, 77), (76, 46)], 2, (244, 236, 218), 0.7)


MARKS = {'star': star, 'star-empty': star_empty, 'tick': tick, 'berry': berries, 'key': key, 'gem': gem, 'crystal': crystal, 'compass': compass, 'camera': camera, 'miss': miss, 'gem-empty': gem_empty}


def paint_marks():
    sheet, places = Image.new('RGBA', (len(MARKS) * 96, 96), (0, 0, 0, 0)), {}
    for number, (name, paint) in enumerate(MARKS.items()):
        canvas = Canvas(96, 96, 40 + number)
        paint(canvas)
        sheet.paste(canvas.picture, (number * 96, 0))
        places[name] = {'x': number * 96, 'y': 0, 'width': 96, 'height': 96}
    save('marks', sheet)
    (OUT / 'kit.json').write_text(json.dumps({'sheet': {'file': 'kit/marks', 'width': sheet.width, 'height': sheet.height}, 'marks': places}, indent=1) + '\n', encoding='utf-8', newline='\n')


def paint_heart():
    """The heart that carries the number of "Verliebte Zahlen": cut out of a board like the signs, with worn red paint."""
    round_ = [2 * math.pi * k / 180 for k in range(180)]
    def shape(inset):
        mask = Image.new('L', (SIDE * FINE, SIDE * FINE), 0)
        points = [((120 + 16 * math.sin(t) ** 3 * 7) * FINE, (98 - (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) * 7) * FINE) for t in round_]
        ImageDraw.Draw(mask).polygon(points, fill=255)
        if inset: mask = mask.filter(ImageFilter.GaussianBlur(inset * FINE * 0.8)).point(lambda v: 255 if v > 215 else 0)
        return mask.resize((SIDE, SIDE), Image.LANCZOS)
    painted('heart', 21, (192, 100, 84), (158, 72, 62), 0, line=4, lip=(9, (104, 48, 40)), patches=0.2, wood=0.9, shape=shape, shine=0.2)


def paint_lamps():
    """The small paper lamps on a string that count something, side by side: dark, lit, and burnt low (done, but not right)."""
    wide, high = 60, 72
    sheet = Image.new('RGBA', (wide * 3, high), (0, 0, 0, 0))
    for at, (paper, glow) in enumerate((((166, 144, 116), None), ((246, 196, 104), (255, 222, 140)), ((206, 206, 214), None))):
        lamp = Canvas(wide, high, 65)
        body = oval(30, 39, 20, 21)
        lamp.solid(body, paper, 0.55, 0.05, 4)
        for wave in (-11, 0, 11):  # the ribs of the paper
            reach = math.sqrt(max(0, 1 - (wave / 21) ** 2)) * 18.5
            lamp.line(curve((30 - reach, 39 + wave), (30, 39 + wave + 2.4), (30 + reach, 39 + wave)), 1.3, edge(paper), 0.45)
        if glow:
            lamp.glaze(oval(30, 41, 11, 12), (255, 250, 214), 0.9, 5)
        for top, reach in ((13, 8.5), (58, 7)):  # the wood that holds it, above and below
            lamp.solid([(30 - reach, top), (30 + reach, top), (30 + reach - 1, top + 6), (30 - reach + 1, top + 6)], (134, 94, 58), 0.4, 0.05, 3)
        lamp.line([(30, 4), (30, 13)], 2, (92, 64, 44))
        picture = lamp.picture
        if glow:
            halo = Image.new('RGBA', (wide, high), (*glow, 0))
            halo.putalpha(lamp.mask(oval(30, 39, 21, 22)).filter(ImageFilter.GaussianBlur(6)).point(lambda a: round(a * 0.75)))
            halo.alpha_composite(picture)
            picture = halo
        sheet.paste(picture, (at * wide, 0))
    save('lamps', sheet)


def paint_dial():
    """The clock of the "Uhrenturm" without its figures and hands: a wooden ring round paper."""
    canvas = Canvas(424, 424, 62)
    canvas.solid(oval(212, 212, 207, 207), (168, 112, 62), 0.6, 0.12, 6)
    for turn in range(0, 360, 30):  # the joints of the ring
        x, y = math.cos(math.radians(turn + 15)), math.sin(math.radians(turn + 15))
        canvas.line([(212 + x * 194, 212 + y * 194), (212 + x * 204, 212 + y * 204)], 2, strength=0.5)
    canvas.solid(oval(212, 212, 190, 190), (255, 248, 230), 0.16, 0.035, 5)
    canvas.glaze(oval(212, 34, 120, 10), (150, 110, 70), 0.35, 8)  # the ring's shadow on the paper
    save('dial', canvas.picture)


def paint_stream():
    """Water for the letters' bridge; its left and right ends meet."""
    rng, wide, high = np.random.default_rng(63), 480, 92
    y, x = np.mgrid[0:high, 0:wide]
    turn = x / wide * 2 * math.pi
    wave = np.sin(turn * 3 + np.sin(turn * 2 + y * 0.09) * 1.4 + y * 0.16) * 0.5 + np.sin(turn * 7 - y * 0.23 + 1.3) * 0.3 + np.sin(turn * 2 + y * 0.05) * 0.4
    share = np.clip(0.5 + wave * 0.32 - (y / high - 0.5) * 0.7, 0, 1)[..., None]
    area = np.array([40, 112, 150]) * (1 - share) + np.array([98, 182, 206]) * share
    picture = Image.fromarray(np.clip(area, 0, 255).astype(np.uint8)).convert('RGBA')
    canvas = Canvas(wide, high, 64)
    canvas.picture = picture
    for _ in range(26):  # light on the ripples
        left, top, long = rng.uniform(6, wide - 70), rng.uniform(8, high - 8), rng.uniform(16, 60)
        canvas.line(curve((left, top), (left + long / 2, top - rng.uniform(2, 5)), (left + long, top)), rng.uniform(1.4, 2.6), (222, 246, 250), rng.uniform(0.35, 0.8))
    save('stream', canvas.picture.convert('RGB'))


if __name__ == '__main__':
    paint_marks()
    paint_heart()
    paint_lamps()
    paint_dial()
    paint_stream()
    painted('paper', 3, (250, 240, 216), (238, 221, 186), 20, line=2.6, wobble=3.2, patches=0.05, old=True)
    painted('board', 21, (212, 174, 118), (182, 140, 90), 17, line=4, wobble=2.4, lip=(11, (118, 80, 48)), patches=0.12, wood=1)
    # what is tapped is wood, too: honey-coloured where it goes on, weathered and pale beside it
    painted('main', 5, (240, 200, 128), (216, 164, 92), 24, wobble=2.4, lip=(15, (142, 92, 48)), patches=0.09, wood=0.7)
    painted('main-good', 5, (200, 206, 134), (164, 174, 98), 24, wobble=2.4, lip=(15, (98, 110, 54)), patches=0.09, wood=0.6)
    painted('plain', 8, (238, 224, 196), (214, 194, 160), 24, wobble=2.4, lip=(15, (150, 120, 84)), patches=0.09, wood=0.5)
    # keys, cards and tiles, blocks of birch: as they are, chosen, right, no longer in play, not right, and a card seen from behind
    for name, light, dark, foot in (('key', (246, 233, 204), (226, 206, 168), (164, 132, 92)), ('key-pick', (248, 214, 140), (230, 178, 98), (154, 104, 52)), ('key-good', (204, 212, 148), (168, 182, 112), (104, 120, 62)),
                                    ('key-dim', (202, 191, 174), (178, 165, 147), (124, 108, 92)), ('key-blue', (206, 219, 216), (170, 191, 194), (104, 126, 134)), ('back', (110, 152, 150), (74, 114, 120), (44, 74, 82))):
        painted(name, 11, light, dark, 30, wobble=2, lip=(14, foot), patches=0.07, wood=0.32)
    for name, bright, warmth in (('sign', 0.73, (0.9, 0.87, 0.66)), ('sign-good', 0.76, (0.78, 1.0, 0.56)), ('sign-dim', 0.68, (0.92, 0.9, 0.88))):
        cut(name, 'sign',
            [(15, 24), (27, 15.5), (150, 15.5), (237, 16.5), (240.5, 20), (242.5, 55), (238.5, 59.5), (242.5, 63), (245.5, 102), (241, 107.5), (100, 114.5), (29, 117.5), (25.5, 114)],
            1.4, bright, warmth, 0.8, away=((131.5, 34), (133.5, 93)))  # the nails: words stand there
    for name, bright, warmth in (('brick', 0.78, (1.0, 0.93, 0.82)), ('brick-pick', 0.84, (1.0, 0.82, 0.42)), ('brick-good', 0.78, (0.76, 1.0, 0.62)), ('brick-dim', 0.66, (0.94, 0.93, 0.92))):
        cut(name, 'brick',
            [(14, 13), (19, 6.5), (60, 4.8), (103, 6.5), (111, 13), (118.5, 38), (121.5, 64), (118, 84), (110, 88.5), (60, 90.2), (25, 88.6), (17.5, 80), (14, 45)],
            2, bright, warmth, 0.7)
