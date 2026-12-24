"""Paints the places on the map of the adventures: public/art/adventure/place-<kind>.webp (360 x 390, the foot in the middle of the lower edge),
the flag of a finished place (place-flag.webp), the cloud over one not reached yet (place-cloud.webp) and the glitter of its crystal (place-sparkle.webp).

Put together from our own pictures (stones, trees, ice, crystals, grounds) and shapes filled with their paint.
Run by hand: python scripts/draw-places.py [name …]; `sky` needs the pictures of draw-cloudplace.py and draw-clouds.py
"""
import math
import random
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public/art'
W, H, FINE = 360, 390, 2
FOOT = H - 14  # px: where things stand
INK = (58, 36, 24)


def art(name): return Image.open(ART / f'{name}.webp').convert('RGBA')


def cut(name):
    picture = art(name)
    return picture.crop(picture.getchannel('A').point(lambda a: 255 * (a > 30)).getbbox())


def stand(on, piece, x, foot, wide=None, tall=None, flip=False):
    """Puts a piece on the picture; x: its middle, foot: its lower edge, px of the finished picture."""
    k = wide / piece.width if wide else tall / piece.height
    size = (round((wide or piece.width * k) * FINE), round((tall or piece.height * k) * FINE))
    piece = piece.resize(size, Image.LANCZOS)
    if flip: piece = piece.transpose(Image.FLIP_LEFT_RIGHT)
    on.alpha_composite(piece, (round(x * FINE - size[0] / 2), round(foot * FINE - size[1])))


def curve(points, close=True, steps=10):
    """A soft line through the points (Catmull-Rom)."""
    out, n = [], len(points)
    for i in range(n if close else n - 1):
        a, b, c, d = (points[(i + k) % n] if close else points[min(max(i + k, 0), n - 1)] for k in (-1, 0, 1, 2))
        for s in range(steps):
            t = s / steps
            out.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out if close else out + [points[-1]]


def area(points):
    mask = Image.new('L', (W * FINE, H * FINE), 0)
    ImageDraw.Draw(mask).polygon([(x * FINE, y * FINE) for x, y in points], fill=255)
    return mask.filter(ImageFilter.GaussianBlur(0.8))


def paint_of(name, box, scale=1.0, tint=None, strong=0.0, calm=0.0):
    """The paint of a picture, laid over the whole place. box: a part of it without its rim (shares).
    calm: how much of its light and dark is taken away (0 … 1)."""
    source = art(name)
    w, h = source.size
    piece = source.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h))).convert('RGB')
    side = max(8, round(piece.width * scale * FINE)), max(8, round(piece.height * scale * FINE))
    piece = piece.resize(side, Image.LANCZOS)
    out = Image.new('RGB', (W * FINE, H * FINE))
    for i in range(0, W * FINE // side[0] + 1):  # every second one mirrored, so that no seam shows
        for j in range(0, H * FINE // side[1] + 1):
            tile = piece.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else piece
            out.paste(tile.transpose(Image.FLIP_TOP_BOTTOM) if j % 2 else tile, (i * side[0], j * side[1]))
    if calm: out = Image.blend(out, out.resize((6, 6), Image.BOX).resize(out.size, Image.BICUBIC), calm)
    if tint:
        grey = np.asarray(out.convert('L')).astype(float)[..., None] / 255
        colour = np.array(tint, float) * (0.55 + 0.75 * grey)
        out = Image.fromarray((np.asarray(out) * (1 - strong) + colour * strong).clip(0, 255).astype(np.uint8))
    return out


def solid(on, points, paint, line=2.6, light=0.34, dark=0.42):
    """A thing filled with paint, lit from the upper left, darker at its lower right, with an outline."""
    mask = area(points)
    inside = np.asarray(mask).astype(float) / 255
    ys, xs = np.nonzero(inside > 0.5)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    gy, gx = np.mgrid[0:H * FINE, 0:W * FINE]
    slope = (gx - x0) / max(1, x1 - x0) * 0.6 + (gy - y0) / max(1, y1 - y0) * 0.4
    pixels = np.asarray(paint).astype(float)
    pixels += (255 - pixels) * (np.clip(0.42 - slope, 0, 1) / 0.42 * light)[..., None]
    pixels *= 1 - (np.clip(slope - 0.5, 0, 1) / 0.5 * dark)[..., None] * np.array((1, 0.92, 0.78))
    rim = mask.filter(ImageFilter.MaxFilter(2 * round(line * FINE / 2) + 1))
    on.paste(INK + (255,), (0, 0), rim)
    on.paste(Image.fromarray(pixels.clip(0, 255).astype(np.uint8)), (0, 0), mask)
    return mask


def shade(on, points, colour, soft, strong, within=None):
    mask = area(points).filter(ImageFilter.GaussianBlur(soft * FINE))
    if within is not None: mask = Image.fromarray(np.minimum(np.asarray(mask), np.asarray(within)))
    layer = Image.new('RGBA', on.size, colour + (0,))
    layer.putalpha(mask.point(lambda a: round(a * strong)))
    on.alpha_composite(layer)


def line(on, points, wide, colour=INK, strong=255):
    layer = Image.new('RGBA', on.size, colour + (0,))
    ImageDraw.Draw(layer).line([(x * FINE, y * FINE) for x, y in points], fill=colour + (strong,), width=round(wide * FINE), joint='curve')
    on.alpha_composite(layer)


def oval(x, y, rx, ry, n=24): return [(x + rx * math.cos(k / n * math.tau), y + ry * math.sin(k / n * math.tau)) for k in range(n)]


def mound(on, paint, top, wide, rough=0.0, seed=1):
    """Low ground a place stands on: flat below, bulging above."""
    chance = random.Random(seed)
    rise = [(180 - wide / 2 + wide * k / 8, FOOT - 20 - (FOOT - 20 - top) * math.sin(math.pi * k / 8) ** 0.75 + chance.uniform(-rough, rough)) for k in range(9)]
    return solid(on, curve(rise + [(180 + wide * 0.36, FOOT - 2), (180, FOOT + 4), (180 - wide * 0.36, FOOT - 2)]), paint, dark=0.3)


def new(): return Image.new('RGBA', (W * FINE, H * FINE), (0, 0, 0, 0))


GRASS = ('adventure/ground-island-floor', (0, 0, 1, 1))
STONE = ('encounter/rock', (0.26, 0.2, 0.68, 0.72))


def island():
    """Four standing stones on a green hill."""
    out = new()
    grass = paint_of(*GRASS, 0.7)
    mound(out, grass, 236, 336)
    for n, (x, foot, wide, tall, lean) in enumerate( ((104, 292, 58, 142, -7), (252, 290, 56, 132, 8), (156, 322, 64, 218, -3), (222, 326, 62, 180, 6))):
        shade(out, oval(x + 16, foot - 2, wide * 0.8, 11), (40, 62, 30), 4, 0.5)
        half, across = wide / 2, 0.26 + 0.05 * n
        stone = paint_of(STONE[0], (across, 0.24, across + 0.3, 0.62), 3.7, (196, 194, 200), 0.5, calm=0.4)
        whole = solid(out, curve([(x - half, foot), (x - half * 0.95 + lean * 0.4, foot - tall * 0.5), (x - half * 0.72 + lean, foot - tall * 0.9), (x - half * 0.1 + lean, foot - tall), (x + half * 0.62 + lean, foot - tall * 0.93), (x + half * 0.92 + lean * 0.5, foot - tall * 0.45), (x + half, foot), (x, foot + 7)]), stone)
        cap = curve([(x - half * 1.1 + lean, foot - tall * 0.84), (x - half * 0.5 + lean, foot - tall * 0.8), (x + lean, foot - tall * 0.87), (x + half * 0.5 + lean, foot - tall * 0.81), (x + half * 1.2 + lean, foot - tall * 0.88), (x + half + lean, foot - tall * 1.1), (x - half + lean, foot - tall * 1.1)])
        shade(out, cap, (112, 160, 62), 0.6, 0.94, whole)
        # a spiral scratched into it, as on the stones of the game
        middle, turn = foot - tall * 0.46, [(k / 34 * 5.2 * math.pi) for k in range(35)]
        line(out, [(x + lean * 0.5 + (2 + a * 0.75) * math.cos(a), middle + (2 + a * 0.8) * math.sin(a)) for a in turn], 2.4, (66, 62, 74), 170)
    for x, foot, wide in ((66, 330, 74), (296, 332, 80), (188, 352, 88)): stand(out, cut('sprites/flowers'), x, foot, wide=wide)
    return out


def cave(kind):
    """A rock by itself with a dark mouth; what is inside shows at it."""
    out = new()
    tint = {'sea': ((150, 168, 186), 0.35), 'cavern': ((196, 170, 138), 0.45), 'crystal': ((150, 136, 186), 0.45)}[kind]
    if kind == 'sea': mound(out, paint_of('encounter/sand', (0.36, 0.4, 0.7, 0.8), 0.8), 300, 350)
    else: mound(out, paint_of(*GRASS, 0.7), 300, 346)
    rock = solid(out, curve([(34, FOOT - 22), (40, 262), (78, 196), (112, 122), (166, 84), (222, 92), (262, 140), (300, 194), (326, 268), (330, FOOT - 22), (180, FOOT - 10)]), paint_of(*STONE, 2.8, *tint, calm=0.05), line=3, dark=0.5)
    for points in (((78, 196), (98, 214), (92, 262), (74, 300)), ((222, 92), (232, 128), (262, 150)), ((286, 214), (272, 252), (292, 306)), ((128, 122), (146, 134), (142, 152))): line(out, curve(list(points), False), 2, INK, 130)
    mouth = curve([(112, FOOT - 24), (108, 290), (126, 226), (178, 190), (232, 222), (252, 286), (248, FOOT - 24), (180, FOOT - 16)])
    shade(out, [(x + (x - 180) * 0.12, y + (y - 290) * 0.1) for x, y in mouth], (52, 44, 60), 5, 0.6, rock)
    deep = {'sea': (30, 62, 88), 'cavern': (52, 36, 34), 'crystal': (52, 36, 88)}[kind]
    hole = solid(out, mouth, Image.new('RGB', out.size, deep), line=3, light=0, dark=0)
    glow = {'sea': (84, 206, 224), 'cavern': (244, 176, 92), 'crystal': (196, 132, 255)}[kind]
    shade(out, oval(184, 318, 58, 46), glow, 20, 0.62, hole)
    if kind == 'sea':
        shade(out, curve([(90, 350), (120, 330), (180, 324), (246, 332), (274, 352), (180, 372)]), (78, 190, 214), 1, 1.0, hole)
        water = solid(out, curve([(112, 346), (150, 338), (214, 338), (250, 346), (292, 364), (240, FOOT + 6), (126, FOOT + 6), (76, 364)]), paint_of('adventure/ground-island-water', (0, 0, 1, 1), 0.6), line=2, dark=0.1)
        for x, y, wide in ((150, 352, 40), (214, 360, 46), (168, 372, 54)): line(out, curve([(x - wide / 2, y + 2), (x - wide / 6, y - 3), (x + wide / 6, y + 2), (x + wide / 2, y - 2)], False), 3, (240, 252, 255), 220)
        stand(out, cut('encounter/rock'), 62, FOOT - 2, wide=62)
        stand(out, cut('encounter/rock'), 310, FOOT, wide=50, flip=True)
    if kind == 'cavern':
        drips, paint = new(), paint_of(*STONE, 1.6, (226, 194, 150), 0.72, calm=0.4)  # nothing hangs down: it would look like teeth
        stand(drips, cut('adventure/cave-stalagmite'), 202, 346, wide=76)
        solid(drips, curve([(122, 176), (136, 236), (139, 286), (134, 330), (118, FOOT - 6), (172, FOOT - 6), (158, 332), (154, 286), (158, 234), (176, 176)]), paint, line=2)
        for y in (252, 292): line(drips, curve([(139, y), (147, y + 4), (155, y)], False), 1.6, INK, 110)
        drips.putalpha(Image.fromarray(np.minimum(np.asarray(drips.getchannel('A')), np.asarray(hole))))
        out.alpha_composite(drips)
        for x, wide in ((62, 92), (300, 82)): stand(out, cut('adventure/cave-stalagmite'), x, FOOT - 2, wide=wide)
    if kind == 'crystal':
        stand(out, cut('adventure/cave-crystal-violet'), 74, FOOT, wide=128)
        stand(out, cut('adventure/cave-crystal-blue'), 296, FOOT + 2, wide=104, flip=True)
    return out


def forest():
    """Firs close together, with bushes at their feet."""
    out = new()
    mound(out, paint_of(*GRASS, 0.7), 304, 340)
    for x, foot, wide in ((180, 372, 300),): shade(out, oval(x, foot - 10, wide / 2, 14), (24, 56, 30), 6, 0.55)
    for name, x, foot, tall, flip in (('tree-spruce', 104, 326, 236, False), ('tree-spruce', 262, 324, 226, True), ('tree-fir', 180, 348, 324, False), ('tree-fir', 82, 356, 206, True), ('tree-fir', 276, 358, 214, False)): stand(out, cut(f'sprites/{name}'), x, foot, tall=tall, flip=flip)
    for x, foot, wide in ((124, FOOT, 92), (246, FOOT + 2, 104)): stand(out, cut('sprites/bush-low'), x, foot, wide=wide)
    return out


def peak(on, sides, paint, snow, tooth):
    """A mountain of facets: a lit left and a dark right side, snow with a ragged edge. sides: left foot, top, right foot, the ridge's foot."""
    (lx, ly), (tx, ty), (rx, ry), (mx, my) = sides
    whole = solid(on, [(lx, ly), (lx + (tx - lx) * 0.42, ly + (ty - ly) * 0.5), (lx + (tx - lx) * 0.55, ly + (ty - ly) * 0.52), (tx - 8, ty + 6), (tx, ty), (tx + 9, ty + 8), (tx + (rx - tx) * 0.4, ty + (ry - ty) * 0.44), (tx + (rx - tx) * 0.54, ty + (ry - ty) * 0.48), (rx, ry), (mx, my)], paint, line=3, light=0.4, dark=0.25)
    ridge = [(tx, ty), (tx + 8, ty + (my - ty) * 0.24), (tx - 6, ty + (my - ty) * 0.46), (tx + 12, ty + (my - ty) * 0.72), (mx, my)]
    shade(on, ridge + [(rx, ry), (rx, ty), (tx, ty)], (44, 46, 96), 0.7, 0.3, whole)
    down = ty + (my - ty) * snow
    wide = [(tx + (k / 8 - 0.5) * (rx - lx) * 1.1, down + (tooth if k % 2 else -tooth) * (1 + 0.3 * math.sin(k * 2.3)) + abs(k - 4) * tooth * 0.2) for k in range(9)]
    shade(on, wide + [(rx, ty - 20), (lx, ty - 20)], (252, 253, 255), 0.5, 1.0, whole)
    shade(on, [(max(x, tx + (6 if y < down else -2)), y) for x, y in wide if x >= tx - 10] + [(rx, ty), (tx, ty)], (150, 176, 224), 1.2, 0.62, whole)
    return whole


def snow():
    """A hill of ice with a snowy fir."""
    out = new()
    white = paint_of('adventure/ground-snow-floor', (0, 0, 1, 1), 0.8)
    ice = paint_of('adventure/spot-ice-block', (0.2, 0.3, 0.6, 0.8), 1.9, (150, 206, 240), 0.3)
    peak(out, ((26, FOOT - 18), (134, 74), (300, FOOT - 18), (150, FOOT - 10)), ice, 0.42, 17)
    peak(out, ((172, FOOT - 14), (262, 178), (346, FOOT - 14), (270, FOOT - 8)), ice, 0.45, 11)
    solid(out, curve([(14, FOOT - 22), (60, 330), (120, 338), (190, 322), (270, 336), (326, 328), (348, FOOT - 20), (300, FOOT + 2), (180, FOOT + 6), (60, FOOT + 2)]), white, line=2.6, dark=0.2)
    shade(out, oval(214, 356, 62, 9), (110, 140, 190), 4, 0.5)
    stand(out, cut('adventure/snow-fir'), 208, 360, tall=226)
    stand(out, cut('adventure/snow-rock'), 82, FOOT, wide=84)
    stand(out, cut('adventure/snow-fir'), 292, FOOT + 1, tall=128, flip=True)
    return out


def desert():
    """A palm on a dune."""
    out = new()
    sand = paint_of('adventure/ground-desert-floor', (0, 0, 1, 1), 0.8, (252, 206, 120), 0.45)
    solid(out, curve([(12, FOOT - 14), (54, 330), (112, 288), (166, 262), (214, 290), (280, 318), (346, FOOT - 14), (270, FOOT + 4), (90, FOOT + 4)]), sand, dark=0.24)
    dune = area(curve([(166, 262), (214, 290), (280, 318), (346, FOOT - 14), (270, FOOT + 4), (150, FOOT + 4), (196, 340), (176, 300)]))
    shade(out, curve([(168, 264), (214, 290), (280, 318), (344, FOOT - 14), (270, FOOT + 2), (160, FOOT + 2), (204, 340), (180, 300)]), (176, 100, 48), 1.6, 0.34, dune)
    for x, y, wide in ((74, 344, 60), (108, 324, 54), (104, 360, 80)): line(out, curve([(x - wide / 2, y + 3), (x, y - 4), (x + wide / 2, y + 2)], False), 2.4, (190, 120, 58), 130)
    shade(out, oval(166, 318, 74, 9), (140, 78, 40), 4, 0.45)
    stand(out, cut('adventure/desert-palm'), 150, 324, tall=262)
    stand(out, cut('adventure/desert-bush'), 272, FOOT - 6, wide=92)
    stand(out, cut('encounter/rock-sand'), 58, FOOT - 2, wide=56)
    return out


def summit():
    """The peak the stars stand over; its upper quarter stays free for them."""
    out = new()
    rock = paint_of(*STONE, 2.8, (142, 148, 196), 0.66, calm=0.1)
    peak(out, ((8, FOOT - 16), (88, 226), (210, FOOT - 16), (104, FOOT - 6)), rock, 0.3, 10)
    peak(out, ((160, FOOT - 16), (278, 212), (354, FOOT - 16), (262, FOOT - 6)), rock, 0.3, 10)
    peak(out, ((52, FOOT - 10), (180, 84), (316, FOOT - 10), (184, FOOT)), rock, 0.42, 16)
    solid(out, curve([(10, FOOT - 16), (70, 348), (140, 356), (220, 350), (290, 346), (350, FOOT - 16), (270, FOOT + 4), (90, FOOT + 4)]), paint_of(*GRASS, 0.7), dark=0.28)
    for name, x, foot, tall in (('tree-spruce', 66, FOOT - 4, 84), ('tree-spruce', 104, FOOT + 2, 66), ('tree-fir', 292, FOOT - 2, 88), ('tree-fir', 256, FOOT + 3, 62)): stand(out, cut(f'sprites/{name}'), x, foot, tall=tall)
    return out


def sky():
    """A small island of cloud with a tree that carries stars, under a rainbow."""
    out = new()
    for k, colour in enumerate(((244, 118, 112), (250, 178, 96), (250, 226, 120), (132, 212, 146), (112, 178, 244), (176, 142, 232))):
        line(out, [(196 + (150 - k * 9) * math.cos(a), 300 + (236 - k * 9) * math.sin(a)) for a in (math.pi * (1 + n / 40) for n in range(41))], 10, colour, 215)
    stand(out, cut('encounter/cloud-high'), 292, 340, wide=132, flip=True)
    stand(out, cut('encounter/cloud-high'), 62, 338, wide=112)
    stand(out, cut('adventure/sky-tree'), 162, 318, tall=228)
    stand(out, cut('encounter/cloud-wide'), 182, FOOT + 6, wide=340, tall=128)
    stand(out, cut('adventure/sky-bush'), 270, FOOT - 26, wide=100)
    return out


def flag():
    """A small red flag on a wooden pole; its foot in the middle of the lower edge."""
    out = new()
    wood = paint_of('things/plank', (0.1, 0.3, 0.9, 0.7), 1.4)
    cloth = curve([(186, 44), (236, 30), (284, 56), (338, 44), (322, 92), (338, 146), (284, 154), (236, 130), (186, 144)], steps=12)
    whole = solid(out, cloth, Image.new('RGB', out.size, (228, 74, 58)), line=7, light=0.3, dark=0.3)
    shade(out, curve([(252, 30), (290, 50), (286, 156), (246, 134)]), (120, 22, 34), 8, 0.42, whole)
    shade(out, curve([(196, 52), (226, 42), (224, 74), (198, 82)]), (255, 214, 190), 6, 0.6, whole)
    solid(out, [(168, 26), (192, 26), (194, FOOT), (166, FOOT)], wood, line=7)
    solid(out, oval(180, 24, 19, 18), Image.new('RGB', out.size, (255, 208, 84)), line=7)
    return out


def sparkle():
    """The glitter of a crystal: a bright star of four long tips in its own soft light."""
    out = new()
    rays = lambda far, near, turn=0.0: [(180 + (far if k % 2 == 0 else near) * math.cos(turn + k * math.pi / 4), 195 + (far if k % 2 == 0 else near) * math.sin(turn + k * math.pi / 4)) for k in range(8)]
    shade(out, oval(180, 195, 104, 104), (196, 244, 255), 30, 0.75)
    for points, colour in ((rays(176, 44), (62, 104, 178)), (rays(98, 34, math.pi / 4), (62, 104, 178)), (rays(82, 24, math.pi / 4), (160, 226, 250)), (rays(156, 32), (190, 240, 255)), (rays(118, 20), (255, 255, 255))):
        out.paste(colour + (255,), (0, 0), area(points))
    return out


def cloud():
    """Soft banks of cloud: a place under them is not reached yet. No dark outline, soft things have none."""
    out = new()
    balls = ((70, 300, 58), (128, 226, 66), (206, 190, 78), (276, 254, 66), (300, 316, 52), (190, 300, 84), (120, 322, 56), (244, 330, 50))
    whole = Image.fromarray(np.max([np.asarray(area(oval(x, y, r, r * 0.88))) for x, y, r in balls], 0))
    out.paste((120, 136, 186, 255), (0, 0), whole.filter(ImageFilter.MaxFilter(5)).point(lambda a: round(a * 0.8)))
    out.paste((190, 204, 236, 255), (0, 0), whole)
    for colour, dx, dy, less, soft in (((228, 236, 251), -0.1, -0.14, 0.9, 3), ((255, 255, 255), -0.2, -0.28, 0.72, 5)):
        part = Image.fromarray(np.max([np.asarray(area(oval(x + dx * r, y + dy * r, r * less, r * less * 0.88)).filter(ImageFilter.GaussianBlur(soft * FINE))) for x, y, r in balls], 0))
        out.paste(colour + (255,), (0, 0), Image.fromarray(np.minimum(np.asarray(part), np.asarray(whole))))
    return out


PLACES = {'island': island, 'sea': lambda: cave('sea'), 'cavern': lambda: cave('cavern'), 'crystal': lambda: cave('crystal'), 'forest': forest, 'snow': snow, 'desert': desert, 'summit': summit, 'sky': sky, 'flag': flag, 'cloud': cloud, 'sparkle': sparkle}


def main():
    for name, draw in PLACES.items():
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        picture = draw().resize((W, H), Image.LANCZOS)
        if name == 'flag': picture = picture.resize((W // 2, H // 2), Image.LANCZOS)
        if name == 'sparkle': picture = picture.crop((0, 15, 360, 375)).resize((128, 128), Image.LANCZOS)
        file = ART / f'adventure/place-{name}.webp'
        picture.save(file, quality=86, method=6)
        print(file.name, file.stat().st_size)


if __name__ == '__main__': main()
