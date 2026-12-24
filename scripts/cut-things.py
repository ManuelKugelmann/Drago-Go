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


def paint_pot(name='pot', soup=True):
    canvas = Canvas(260, 230, 5)
    for x, lean in ((82, -12), (178, 12)):
        canvas.bar([(x, 186), (x + lean, 211)], 11, (84, 92, 104))
    body = [*curve((34, 52), (20, 96), (32, 150), (74, 192), (130, 200), (186, 192), (228, 150), (240, 96), (226, 52))]
    canvas.solid(body, (112, 126, 142), 0.6, 0.09, 6)
    canvas.glaze(oval(130, 200, 84, 34), (255, 150, 60), 0.5, 12)  # the fire below it
    canvas.glaze(curve((50, 84), (44, 116), (58, 150), (66, 146), (56, 114), (62, 84)), (226, 236, 244), 0.55, 4)
    for x, turn in ((26, 1), (234, -1)):
        canvas.bar(curve((x + 4 * turn, 74), (x - 12 * turn, 84), (x - 10 * turn, 104), (x + 2 * turn, 108)), 7, (118, 130, 144))
    canvas.solid(oval(130, 48, 112, 26), (134, 148, 164), 0.6, 0.06, 6)
    canvas.solid(oval(130, 47, 90, 17), (196, 92, 74) if soup else (66, 72, 84), 0.35, 0.1, 4)  # berry soup, or the dark inside
    if not soup: canvas.glaze(curve((52, 52), (90, 62), (130, 63), (170, 62), (208, 52), (170, 57), (130, 58), (90, 57)), (150, 164, 180), 0.6, 3)
    for x, y, r in ((96, 46, 9), (142, 52, 10), (172, 43, 8)) if soup else ():
        berry(canvas, x, y, r)
    save(name, canvas.picture, 230)


def paint_bowl():
    canvas = Canvas(230, 130, 7)
    canvas.solid([*curve((12, 34), (26, 84), (76, 118), (115, 122), (154, 118), (204, 84), (218, 34))], (222, 190, 140), 0.8, 0.07, 6)
    canvas.line(curve((26, 68), (70, 92), (115, 98), (160, 92), (204, 68)), 6, (184, 106, 70), 0.75)
    canvas.solid(oval(115, 34, 103, 21), (240, 214, 168), 0.5, 0.05, 5.5)
    canvas.solid(oval(115, 35, 86, 14), (150, 108, 72), 0.4, 0.05, 3.5)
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
    canvas.solid([(42, 42), (189, 38), (190, 147), (44, 151)], (62, 92, 88), 0.25, 0.16, 4)
    for line in (((62, 82), (92, 81)), ((77, 67), (77, 96)), ((112, 81), (142, 80)), ((62, 122), (168, 120))):
        canvas.line(line, 5.5, (244, 241, 228), 0.92)
    canvas.line([(156, 66), (168, 66)], 5, (255, 214, 110), 0.95)
    canvas.line([(162, 60), (162, 72)], 5, (255, 214, 110), 0.95)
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
    canvas = Canvas(180, 190, 13)
    sheet = [(14, 26), (62, 10), (112, 26), (166, 10), (168, 160), (114, 178), (64, 162), (14, 178)]
    canvas.solid(sheet, (246, 226, 176), 0.4, 0.07, 5)
    canvas.glaze([(62, 10), (112, 26), (114, 178), (64, 162)], (150, 104, 60), 0.18, 1)
    canvas.glaze(curve((22, 96), (60, 74), (112, 104), (164, 66), (166, 100), (114, 140), (62, 112), (20, 134)), (92, 172, 190), 0.6, 2)
    canvas.glaze(oval(46, 52, 22, 15), (120, 176, 86), 0.65, 2)
    canvas.glaze(oval(134, 140, 24, 16), (120, 176, 86), 0.65, 2)
    for k in range(5):
        x = 40 + k * 19
        canvas.line([(x, 136 - k * 15 + (k % 2) * 7), (x + 9, 130 - k * 15 + (k % 2) * 7)], 5.5, (176, 60, 56))
    canvas.line([(132, 40), (152, 58)], 6.5, (176, 60, 56))
    canvas.line([(152, 38), (133, 60)], 6.5, (176, 60, 56))
    for x, bottom in ((62, 162), (113, 178)):
        canvas.line([(x, 14 if x < 100 else 28), (x + 1, bottom)], 2.2, (150, 104, 60), 0.8)
    save('map', canvas.picture, 170)


def paint_blanket():
    canvas = Canvas(270, 150, 17)
    points = curve((10, 132), (16, 60), (76, 26), (150, 12), (222, 34), (254, 70), (260, 132), (200, 142), (130, 138), (60, 144), (10, 132))
    canvas.solid(points, (188, 104, 98), 0.6, 0.12, 6)
    for x0, x1 in ((64, 54), (128, 126), (200, 210)):
        canvas.line(curve((x0, 34), ((x0 + x1) / 2 - 6, 84), (x1, 134)), 10, (253, 232, 206), 0.85)
    canvas.line(curve((22, 86), (92, 104), (180, 104), (248, 86)), 9, (253, 232, 206), 0.85)
    star = [(164 + math.sin(math.radians(k * 36)) * (20 if k % 2 == 0 else 9), 66 - math.cos(math.radians(k * 36)) * (20 if k % 2 == 0 else 9)) for k in range(10)]
    canvas.solid(star, (226, 178, 92), 0.4, 0.05, 3)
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
