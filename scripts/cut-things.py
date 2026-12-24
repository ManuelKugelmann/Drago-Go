"""The things in the dragons' home as painted pictures: public/art/things/.

Usage: python scripts/cut-things.py
Lectern and lantern are cut from two backdrops (scripts/things/), basket, garden gate, caves and goals board are icons
(scripts/icons/) without their light rim, signpost, chest and boulders come from the map and the adventure. What nobody has painted yet (pot,
bowl, berry, slate, map, blanket, plank) is painted here: light from the upper left, soft patches, a thin edge of its own tone.
The tunnel is the way out of the adventure's cave in other colours. The crystals: draw-crystals.py.
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from brush import FINE, INK, Canvas, berry, curve, edge, oval

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
OUT = ART / 'things'


def save(name, picture, longest):
    picture = picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    scale = min(1, longest / max(picture.size))
    picture = picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS)
    OUT.mkdir(exist_ok=True)
    picture.save(OUT / f'{name}.webp', quality=88, method=6)
    print(name, picture.size, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')


def cut(name, outline, holes=(), longest=300, lift=1.0):
    picture = Image.open(HERE / 'things' / f'{name}.webp').convert('RGB')
    mask = Image.new('L', (picture.width * FINE, picture.height * FINE), 0)
    pen = ImageDraw.Draw(mask)
    pen.polygon([(x * FINE, y * FINE) for x, y in outline], fill=255)
    for hole in holes:
        pen.polygon([(x * FINE, y * FINE) for x, y in hole], fill=0)
    if lift != 1:
        data = np.asarray(picture, np.float32) / 255
        picture = Image.fromarray((np.clip(data ** lift, 0, 1) * 255).astype(np.uint8))
    picture.putalpha(mask.resize(picture.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.5)))
    save(name, picture, longest)


def without_rim(name, source, longest=220, white=256):
    """An icon without the light line around it. white: what is as light as this and grey goes everywhere."""
    picture = Image.open(HERE / 'icons' / f'{source}.webp').convert('RGBA')
    big = picture.resize((picture.width * 2, picture.height * 2), Image.LANCZOS)
    data = np.asarray(big).astype(np.int32)
    light = (data[..., :3].min(axis=2) > 150) & (data[..., :3].max(axis=2) - data[..., :3].min(axis=2) < 70)
    outside = (data[..., 3] < 128) | ((data[..., :3].min(axis=2) > white) & (data[..., :3].max(axis=2) - data[..., :3].min(axis=2) < 32))
    for _ in range(14):  # from outside through light pixels only
        wide = np.asarray(Image.fromarray((outside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
        outside = outside | (wide & light)
    alpha = Image.fromarray(((~outside) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    big.putalpha(alpha)
    save(name, big, longest)


# ---------- painted here ----------

def paint_berry():
    canvas = Canvas(96, 100, 3)
    canvas.solid(curve((48, 24), (62, 6), (84, 8), (74, 24), (48, 26)), (120, 176, 78), 0.4, 0.08, 3.5)
    canvas.line(curve((50, 23), (62, 16), (74, 12)), 2, (70, 112, 48))
    berry(canvas, 46, 58, 34)
    canvas.bar(curve((46, 26), (44, 14), (38, 6)), 3, (118, 82, 50))
    save('berry', canvas.picture, 96)


def grainy(canvas, strength, step=1, across=1):
    """The surface of what is painted so far: small light and dark spots. step: their size in px, across: how much wider than high."""
    small = canvas.rng.normal(0, 1, (max(2, canvas.height // step), max(2, canvas.width // (step * across)))).astype(np.float32)
    spots = np.asarray(Image.fromarray(small).resize((canvas.width, canvas.height), Image.BICUBIC))[..., None]
    data = np.asarray(canvas.picture, np.float32).copy()
    data[..., :3] = np.clip(data[..., :3] * (1 + spots * strength), 0, 255)
    canvas.picture = Image.fromarray(data.astype(np.uint8))


def paint_pot(name='pot', soup=True):
    """Cast iron, black with soot at the bottom, worn light at the rim."""
    canvas = Canvas(260, 230, 5)
    for x, lean in ((82, -12), (178, 12)):
        canvas.bar([(x, 184), (x + lean, 211)], 11, (58, 54, 54))
    body = [*curve((34, 52), (20, 96), (32, 150), (74, 192), (130, 200), (186, 192), (228, 150), (240, 96), (226, 52))]
    canvas.solid(body, (92, 88, 88), 0.85, 0.16, 4)
    canvas.glaze(oval(134, 204, 104, 46), (38, 30, 30), 0.7, 14)  # soot
    canvas.glaze(curve((48, 84), (42, 116), (56, 150), (76, 152), (64, 114), (70, 82)), (196, 190, 180), 0.34, 9)
    canvas.glaze(curve((222, 92), (222, 130), (200, 166), (190, 160), (208, 128), (210, 94)), (150, 112, 84), 0.4, 8)  # light of the room from behind
    canvas.line(curve((25, 104), (76, 122), (130, 126), (184, 122), (235, 104)), 3.4, (60, 55, 56), 0.7)  # the seam of the casting
    canvas.line(curve((26, 101), (76, 119), (130, 123), (184, 119), (234, 101)), 1.6, (160, 152, 142), 0.45)
    grainy(canvas, 0.035, 2)
    for x, turn in ((26, 1), (234, -1)):
        canvas.bar(curve((x + 4 * turn, 74), (x - 12 * turn, 84), (x - 10 * turn, 104), (x + 2 * turn, 108)), 7, (84, 79, 78))
    canvas.solid(oval(130, 48, 112, 26), (118, 112, 108), 0.7, 0.12, 4)
    canvas.line(curve((22, 44), (60, 28), (118, 23), (170, 26)), 2.6, (206, 198, 184), 0.6)
    canvas.solid(oval(130, 47, 90, 17), (150, 74, 56) if soup else (48, 42, 42), 0.35, 0.18, 3)  # berry soup, or the dark inside
    canvas.glaze(curve((42, 45), (72, 32), (130, 29), (188, 32), (218, 45), (188, 39), (130, 36), (72, 39)), (24, 14, 16), 0.6, 3)  # shade of the rim
    if soup:
        for x, y, w in ((70, 50, 20), (120, 58, 26), (196, 50, 16)): canvas.line(curve((x - w / 2, y), (x, y + 2.5), (x + w / 2, y)), 1.8, (222, 160, 124), 0.6)
    else: canvas.glaze(curve((52, 52), (90, 62), (130, 63), (170, 62), (208, 52), (170, 57), (130, 58), (90, 57)), (150, 140, 130), 0.5, 3)
    for x, y, r in ((96, 46, 9), (142, 52, 10), (172, 43, 8)) if soup else ():
        berry(canvas, x, y, r)
    save(name, canvas.picture, 230)


def paint_bowl():
    """Fired clay under a pale glaze that ran down and stopped above the foot."""
    canvas = Canvas(230, 130, 7)
    outside = [*curve((12, 34), (26, 84), (76, 118), (115, 122), (154, 118), (204, 84), (218, 34))]
    canvas.solid(outside, (164, 116, 82), 0.85, 0.14, 4)
    ends = [(20 + k * 19, 74 + 27 * math.sin(math.pi * k / 10) + (6 if k % 2 else -3) * (0.4 + k % 3 / 2)) for k in range(11)]
    glazed = Canvas(230, 130, 8)
    glazed.solid([*curve((12, 34), (14, 58), ends[0]), *curve(*ends), *curve(ends[-1], (216, 58), (218, 34))], (206, 190, 158), 0.85, 0.12, 0)
    glazed.picture.putalpha(ImageChops.multiply(glazed.picture.getchannel('A'), canvas.mask(outside)))
    canvas.picture.alpha_composite(glazed.picture)
    canvas.line(curve(*ends), 2.2, (132, 98, 72), 0.6)
    for _ in range(46):  # specks of iron in the glaze
        x, y = canvas.rng.uniform(24, 206), canvas.rng.uniform(48, 84)
        canvas.line([(x, y), (x + 0.8, y)], canvas.rng.uniform(1, 2.2), (112, 80, 58), 0.55)
    canvas.glaze(curve((32, 62), (44, 88), (62, 98), (60, 84), (50, 62)), (255, 250, 234), 0.45, 5)
    canvas.line(outside, 1.8, edge((164, 116, 82)))
    canvas.solid(oval(115, 34, 103, 21), (214, 200, 170), 0.6, 0.08, 3.6)
    canvas.solid(oval(115, 35, 90, 15), (146, 112, 82), 0.5, 0.12, 2.5)
    canvas.glaze(curve((28, 32), (70, 21), (115, 19), (160, 21), (202, 32), (160, 29), (115, 27), (70, 29)), (66, 44, 34), 0.5, 3)
    save('bowl', canvas.picture, 200)


def wood(canvas, points, colour=(196, 138, 84), grain=5, ink=5):
    canvas.solid(points, colour, 0.45, 0.1, ink)
    xs, ys = [x for x, _ in points], [y for _, y in points]
    long_x = max(xs) - min(xs) > max(ys) - min(ys)
    for _ in range(grain):
        along, across = canvas.rng.uniform(0.08, 0.55), canvas.rng.uniform(0.2, 0.8)
        reach = canvas.rng.uniform(0.2, 0.38)
        at = lambda a, c: (min(xs) + (max(xs) - min(xs)) * (a if long_x else c), min(ys) + (max(ys) - min(ys)) * (c if long_x else a))
        canvas.line(curve(at(along, across), at(along + reach / 2, across + 0.05), at(along + reach, across)), 1.8, (120, 74, 42), 0.75)


def paint_slate():
    canvas = Canvas(230, 280, 9)
    wood(canvas, [(64, 40), (78, 40), (46, 272), (26, 272)], (150, 98, 58), 3)
    wood(canvas, [(152, 40), (166, 40), (204, 272), (184, 272)], (150, 98, 58), 3)
    wood(canvas, [(24, 24), (206, 20), (208, 164), (26, 168)], (206, 150, 94), 9, 6)
    grainy(canvas, 0.05, 2, 6)
    canvas.solid([(42, 42), (189, 38), (190, 147), (44, 151)], (58, 78, 74), 0.3, 0.2, 4)
    canvas.glaze([(44, 44), (188, 40), (188, 50), (52, 54), (52, 148), (45, 149)], (18, 26, 26), 0.5, 3)  # shade of the frame
    for x, y, wide, high, much in ((96, 104, 46, 14, 0.16), (150, 98, 30, 18, 0.13), (76, 134, 26, 7, 0.14)): canvas.glaze(oval(x, y, wide, high), (214, 220, 208), much, 7)  # wiped off by hand
    for line in (((62, 82), (92, 81)), ((77, 67), (77, 96)), ((112, 81), (142, 80)), ((62, 122), (168, 120))):
        canvas.line(line, 5.5, (236, 232, 218), 0.9)
    for line in ([(156, 66), (168, 66)], [(162, 60), (162, 72)]): canvas.line(line, 5, (240, 204, 118), 0.9)
    grainy(canvas, 0.03)  # chalk
    wood(canvas, [(20, 164), (212, 160), (213, 174), (20, 178)], (176, 120, 72), 4)
    canvas.solid([(150, 154), (180, 153), (180, 162), (150, 163)], (250, 246, 232), 0.3, 0.03, 2.5)
    save('slate', canvas.picture, 260)


def paint_book(name, colour, seed):
    canvas = Canvas(150, 52, seed)
    canvas.solid([(14, 12), (140, 10), (140, 40), (14, 42)], (250, 238, 208), 0.3, 0.05, 4)
    for y in (20, 27, 34):
        canvas.line([(30, y), (137, y - 1)], 1.4, (190, 164, 120), 0.8)
    canvas.solid([*curve((142, 4), (20, 6), (6, 16), (6, 36), (20, 48), (142, 48)), (142, 40), (26, 41), (16, 34), (16, 18), (26, 12), (142, 12)], colour, 0.7, 0.08, 4)
    save(name, canvas.picture, 130)


def paint_map():
    """Old paper, folded three times: hills, trees and a river drawn with a pen, the way in red."""
    canvas, pen = Canvas(180, 190, 13), (112, 78, 52)
    sheet = [(14, 26), (30, 22), (38, 17), (62, 10), (90, 20), (112, 26), (140, 17), (166, 10), (167, 60), (164, 84), (168, 110), (168, 160), (144, 167), (114, 178), (88, 168), (64, 162), (36, 171), (14, 178), (16, 130), (12, 96), (15, 60)]
    canvas.solid(sheet, (216, 194, 148), 0.4, 0.14, 3.5)
    for x, y, r in ((22, 34, 22), (160, 150, 26), (118, 172, 20), (60, 12, 16)): canvas.glaze(oval(x, y, r, r * 0.8), (150, 108, 66), 0.35, 9)  # aged at the corners
    for field in ([(62, 10), (112, 26), (114, 178), (64, 162)],): canvas.glaze(field, (120, 82, 52), 0.2, 1)
    canvas.glaze([(46, 14), (62, 10), (64, 162), (48, 166)], (255, 244, 214), 0.3, 5)
    canvas.glaze([(114, 26), (130, 22), (132, 172), (114, 178)], (255, 244, 214), 0.35, 5)
    canvas.glaze(curve((22, 100), (60, 80), (112, 108), (166, 74), (166, 94), (114, 128), (62, 100), (20, 120)), (92, 138, 146), 0.6, 1.5)
    for bank in (((18, 100), (60, 80), (112, 108), (166, 74)), ((17, 120), (62, 100), (114, 128), (166, 94))): canvas.line(curve(*bank), 1.5, (66, 100, 108), 0.75)
    for x, y, w in ((38, 54, 26), (54, 62, 20), (94, 62, 24), (88, 152, 26)):  # hills, dark on one side
        canvas.glaze(curve((x - w / 2, y), (x, y - w * 1.1), (x + w / 2, y)), (128, 132, 84), 0.5, 1.5)
        canvas.glaze([(x, y - w * 0.55), (x + w * 0.28, y - w * 0.3), (x + w / 2, y), (x, y)], (84, 82, 58), 0.5, 2)
        canvas.line(curve((x - w / 2, y), (x, y - w * 1.1), (x + w / 2, y)), 1.7, pen, 0.85)
    for x, y in ((130, 142), (143, 148), (152, 136), (32, 154), (43, 148)):
        canvas.line([(x, y), (x, y + 7)], 1.8, pen, 0.9)
        canvas.solid(oval(x, y - 3, 6, 7), (112, 128, 78), 0.6, 0.1, 2.4)
    for k in range(6):
        x, y = 34 + k * 17, 138 - k * 13 + (k % 2) * 6
        canvas.line([(x, y), (x + 8, y - 5)], 4.2, (156, 62, 50), 0.92)
    canvas.line([(134, 38), (152, 57)], 5.4, (156, 62, 50), 0.95)
    canvas.line([(152, 37), (134, 58)], 5.4, (156, 62, 50), 0.95)
    for x, y, foot in ((62, 14, 161), (112, 28, 177)):
        canvas.line([(x, y), (x + 1, foot)], 1.6, (122, 84, 54), 0.7)
    grainy(canvas, 0.022, 2)
    save('map', canvas.picture, 170)


def paint_blanket():
    """Wool, thrown over somebody: folds from the top to the hem, two broad stripes and a sewn-on star."""
    canvas = Canvas(270, 160, 17)
    for k in range(46):  # the fringe, behind the hem
        x = 14 + k * 5.35
        foot = 134 + 7 * math.sin(k * 0.62)
        canvas.line(curve((x, foot - 6), (x + 1, foot + 4), (x + canvas.rng.uniform(-3, 3), foot + 12)), 2.6, (196, 172, 138) if k % 2 else (168, 142, 110))
    hem = [(260 - k * 10, 134 + 7 * math.sin((46 - k * 1.87) * 0.62)) for k in range(26)]
    cloth = [*curve((10, 130), (16, 64), (76, 28), (150, 14), (222, 36), (254, 72), hem[0]), *curve(*hem)]
    canvas.solid(cloth, (150, 84, 76), 0.75, 0.14, 0)
    inside = canvas.mask(cloth)
    over = Canvas(270, 160, 18)
    for low, wide, colour in ((26, 15, (206, 184, 150)), (47, 5, (206, 184, 150))):  # stripes that run along the hem
        over.line(curve(*((x, y - low - 8 * math.sin(math.pi * (260 - x) / 250)) for x, y in hem)), wide, colour, 0.9)
    over.picture.putalpha(ImageChops.multiply(over.picture.getchannel('A'), inside))
    canvas.picture.alpha_composite(over.picture)
    for top, foot, wide in (((58, 44), (36, 136), 9), ((104, 30), (86, 138), 11), ((150, 28), (140, 136), 10), ((192, 34), (196, 138), 11), ((226, 52), (236, 134), 8)):
        middle = ((top[0] + foot[0]) / 2 + (foot[0] - top[0]) * 0.2, (top[1] + foot[1]) / 2)
        fold = curve(top, middle, foot)
        canvas.glaze([*fold, *[(x + wide * k / len(fold), y) for k, (x, y) in reversed(list(enumerate(fold)))]], (58, 28, 40), 0.62, 3)
        canvas.glaze([*[(x - 2, y) for x, y in fold], *[(x - 2 - wide * k / len(fold), y) for k, (x, y) in reversed(list(enumerate(fold)))]], (255, 226, 190), 0.3, 3)
    star = lambda large: [(168 + math.sin(math.radians(k * 36)) * large * (1 if k % 2 == 0 else 0.48), 62 - math.cos(math.radians(k * 36)) * large * (1 if k % 2 == 0 else 0.48)) for k in range(10)]
    canvas.solid(star(19), (196, 154, 84), 0.5, 0.1, 2.6)
    grainy(canvas, 0.05, 1, 3)
    canvas.line([*cloth, cloth[0]], 1.8, edge((150, 84, 76)))
    save('blanket', canvas.picture, 230)


def paint_nest():
    canvas = Canvas(260, 100, 27)
    canvas.solid(oval(130, 52, 118, 40), (226, 182, 92), 0.6, 0.1, 5)
    canvas.solid(oval(130, 42, 84, 22), (150, 104, 52), 0.5, 0.1, 0)
    for k in range(210):  # straws, laid round the hollow
        turn, out = canvas.rng.uniform(0, 360), canvas.rng.uniform(0.76, 1.03)
        long, tone = canvas.rng.uniform(12, 24), canvas.rng.uniform(0.72, 1.18)
        spot = lambda t, o: (130 + math.cos(math.radians(t)) * 116 * o, 51 + math.sin(math.radians(t)) * 38 * o - (3 if t > 180 else 0))
        colour = tuple(int(min(255, c * tone)) for c in (232, 188, 98))
        canvas.line(curve(spot(turn, out), spot(turn + long / 2, out + canvas.rng.uniform(-0.05, 0.05)), spot(turn + long, out + canvas.rng.uniform(-0.09, 0.07))), 2.6 if k % 9 else 1.8, colour if k % 9 else (120, 78, 38), 0.95)
    save('nest', canvas.picture, 240)


def paint_plank():
    canvas = Canvas(290, 46, 19)
    wood(canvas, [(6, 6), (284, 6), (266, 38), (24, 38)], (190, 130, 78), 8)
    save('plank', canvas.picture, 290)


def paint_kite():
    """Paper over two sticks: four fields, each turned a little differently to the light, and a tail with bows."""
    canvas = Canvas(170, 250, 31)
    top, left, right, foot, middle = (84, 8), (12, 84), (156, 80), (88, 182), (84, 82)
    canvas.line(curve(foot, (100, 200), (84, 216), (98, 240)), 2.2, (120, 92, 62))
    for x, y, colour in ((97, 202, (188, 104, 98)), (87, 219, (214, 178, 104)), (96, 234, (188, 104, 98))):
        canvas.solid([(x, y), (x - 9, y - 5), (x - 8, y + 5)], colour, 0.4, 0.05, 2)
        canvas.solid([(x, y), (x + 9, y - 5), (x + 8, y + 5)], colour, 0.4, 0.05, 2)
    for field, colour in (((top, left, middle), (128, 172, 190)), ((top, right, middle), (92, 142, 168)), ((left, foot, middle), (214, 200, 164)), ((right, foot, middle), (182, 164, 128))):
        canvas.solid(list(field), colour, 0.35, 0.12, 0)
    canvas.line([top, left, foot, right, top], 2.4, edge((92, 142, 168)))
    for stick in ((top, foot), (left, right)):
        canvas.bar(curve(stick[0], middle, stick[1]), 2.6, (150, 108, 66))
    save('kite', canvas.picture, 150)


def paint_tunnel():
    """The way deeper into a cavern: the stone gate of the adventure in the brown of the home, and a quiet light far inside."""
    data = np.asarray(Image.open(ART / 'adventure/cave-exit-open.webp').convert('RGBA'), np.float32) / 255
    colour, seen = data[..., :3], data[..., 3:]
    grey = colour @ np.array([0.3, 0.59, 0.11], np.float32)
    y, x = np.mgrid[0:data.shape[0], 0:data.shape[1]] / np.array(data.shape[:2]).reshape(2, 1, 1)
    warm = np.clip((colour[..., 0] - colour[..., 2] - 0.1) / 0.12, 0, 1) * (np.abs(x - 0.51) < 0.225) * (y < 0.8)  # the light in the opening, not that on the stones
    warm = np.asarray(Image.fromarray((warm * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1)), np.float32)[..., None] / 255
    stones = np.array([0.63, 0.53, 0.44], np.float32) * (0.12 + 1.75 * grey[..., None])
    far = np.exp(-((x - 0.52) / 0.16) ** 2 - ((y - 0.62) / 0.2) ** 2)[..., None]
    inside = np.array([0.2, 0.14, 0.11], np.float32) + (np.array([0.93, 0.74, 0.46], np.float32) * (0.4 + 0.6 * grey[..., None]) - np.array([0.2, 0.14, 0.11], np.float32)) * far
    picture = np.dstack([np.clip(stones * (1 - warm) + inside * warm, 0, 1), seen])
    save('tunnel', Image.fromarray((picture * 255).round().astype(np.uint8)), 190)


if __name__ == '__main__':
    cut('lectern', [(116, 28), (150, 27), (180, 18), (205, 16), (225, 20), (242, 33), (252, 45), (262, 33), (280, 20), (300, 16.5), (325, 20), (350, 27), (378, 29), (394, 41),
                    (410, 43), (432, 79), (460, 97), (520, 134), (521, 158), (516, 175), (432, 207), (430, 216), (416, 226), (398, 262), (396, 385), (432, 434), (440, 478),
                    (400, 494), (100, 494), (62, 478), (78, 436), (90, 400), (110, 385), (110, 250), (92, 226), (76, 215), (73, 205), (0, 186), (0, 142), (26, 108), (52, 79),
                    (63, 79), (82, 44), (100, 44)], longest=300, lift=0.82)
    cut('lantern', [(27, 66), (32, 50), (34, 30), (44, 17), (57, 12), (70, 17), (78, 28), (82, 50), (86, 60), (92, 64), (96, 74), (94, 84), (98, 110), (102, 150), (104, 168),
                    (94, 180), (100, 196), (99, 204), (80, 210), (57, 212), (35, 208), (21, 202), (22, 196), (34, 183), (16, 176), (13, 165), (18, 130), (20, 86), (19, 72)],
        holes=[[(36, 60), (38, 32), (46, 20.5), (57, 16.5), (68, 20.5), (75, 30), (78, 48), (81, 61), (73, 58), (73, 52), (77, 47), (70, 40), (60, 36), (57, 33), (54, 36), (44, 40), (37, 47), (42, 52), (42, 58)]],
        longest=190, lift=0.85)
    without_rim('basket', 'basket')
    without_rim('basket-front', 'basket-front')
    without_rim('gate', 'garden', 300, white=170)
    for name, icon in (('cave', 'home'), ('goals', 'goals'), ('crystal-cave', 'adventure')):
        without_rim(name, icon, 200)
    paint_berry()
    paint_pot()
    paint_pot('pot-empty', soup=False)
    paint_bowl()
    paint_slate()
    for name, colour, seed in (('book-red', (172, 72, 62), 21), ('book-blue', (76, 116, 150), 22), ('book-yellow', (204, 158, 74), 23)):
        paint_book(name, colour, seed)
    paint_map()
    paint_blanket()
    paint_plank()
    paint_nest()
    paint_kite()
    paint_tunnel()
