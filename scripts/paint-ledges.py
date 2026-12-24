"""Paints what grows and lies on the ledges of the hollow world: python scripts/paint-ledges.py [name ...] -> public/art/base/ledge-<name>.webp
Run by hand; needs numpy and Pillow. Laid down by this code stroke by stroke, dark ones first and light ones last, as with a flat brush: dull colours,
no outline, light from the upper left. Things stand on the lower edge; vine and icicle hang from the upper one."""
import math, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'base'
FINE = 3  # painted so much larger
SUN, SHADE = np.array([255, 238, 196.0]), np.array([30, 40, 58.0])
LIGHT = np.array([-0.55, -0.68, 0.48])  # where the light comes from: right, down, towards us


class Sheet:
    def __init__(self, wide, high, seed):
        self.wide, self.high, self.dice = wide, high, np.random.default_rng(seed)
        self.image = Image.new('RGBA', (wide * FINE, high * FINE))
        self.pen = ImageDraw.Draw(self.image)

    def fill(self, points, colour):
        self.pen.polygon([(x * FINE, y * FINE) for x, y in points], fill=(*np.clip(np.round(colour), 0, 255).astype(int).tolist(), 255))

    def stroke(self, points, width, colour, taper=0.8, hairs=3, loose=0.05):
        """One stroke of the brush along points: hairs beside each other, each a little lighter or darker. taper: how much thinner it ends."""
        way = np.array(points, float)
        step = np.gradient(way, axis=0)
        side = np.stack([-step[:, 1], step[:, 0]], 1) / np.maximum(np.hypot(*step.T), 1e-6)[:, None]
        share = np.linspace(0, 1, len(way))
        half = width / 2 * np.minimum(1, (share + 0.12) / 0.3) * (1 - taper * share ** 1.6)
        for i in range(hairs):
            a, b = (2 * i / hairs - 1) * half * 1.02, (2 * (i + 1) / hairs - 1) * half * 1.02 + 0.3
            tone = 1 + self.dice.normal(0, loose)
            self.fill([*(way + side * a[:, None]), *(way + side * b[:, None])[::-1]], np.array(colour) * tone)

    def save(self, name):
        picture = self.image.resize((self.wide, self.high), Image.LANCZOS)
        picture.save(OUT / f'ledge-{name}.webp', quality=86, method=6)
        print(name, picture.size)


def lit(colour, light):
    """light: -1 in deep shade .. 1 in full light"""
    colour = np.array(colour, float)
    return colour + (SUN - colour) * 0.42 * light if light > 0 else colour + (SHADE - colour) * 0.72 * -light


def bow(x, y, turn, long, bend, steps=12):
    """A curved way from a place: turn 0 is up, bend: how far it has turned at its end."""
    out = [(x, y)]
    for i in range(steps):
        a = turn + bend * ((i + 1) / steps) ** 1.3
        x, y = x + math.sin(a) * long / steps, y - math.cos(a) * long / steps
        out.append((x, y))
    return out


def fern(sheet):
    dice = sheet.dice
    fronds = sorted([(side, dice.uniform(0.75, 1)) for side in np.linspace(-1, 1, 11)], key=lambda one: -abs(one[0]) + dice.normal(0, 0.35))
    for i, (side, size) in enumerate(fronds):
        near = i / len(fronds)
        way = bow(160 + side * 14, 236, side * 0.75, 205 * size * (1 - 0.18 * abs(side)), side * 1.0 + dice.normal(0, 0.12), 21)
        for j in range(3, len(way)):
            (x, y), (px, py) = way[j], way[j - 1]
            turn, share = math.atan2(x - px, py - y), j / len(way)
            for hand in (-1, 1):
                long = 40 * size * math.sin(math.pi * min(1, 0.16 + 0.86 * share)) ** 0.8 + 4
                out = turn + hand * (1.15 - 0.4 * share)
                facing = -math.sin(out) * 0.45 + math.cos(out) * 0.35
                colour = lit((94, 108, 68), facing - 0.75 + 0.8 * near + 0.25 * share + dice.normal(0, 0.09))
                sheet.stroke(bow(x, y, out, long, -hand * 0.5, 6), 6.2 * size, colour, 0.92, 2)
        sheet.stroke(way, 3.2, lit((112, 104, 62), -0.5 + 0.6 * near), 0.7, 2)


def cushion(sheet, humps, colour, count, long=7):
    """Round cushions of short strokes that stand out from them. humps: [x, foot, rx, ry], the far ones first"""
    dice = sheet.dice
    for x, foot, rx, ry in humps:
        round_ = [(x + rx * math.cos(a), foot - ry * max(0, math.sin(a))) for a in np.linspace(0, math.pi, 30)]
        sheet.fill(round_, lit(colour, -0.75))
        places = [(a, r) for a, r in zip(dice.uniform(0, math.pi, count), np.sqrt(dice.uniform(0, 1, count)))]
        for a, r in sorted(places, key=lambda one: one[1] * math.sin(one[0]), reverse=True):
            u, v = r * math.cos(a), r * math.sin(a)
            light = np.dot([u, -v, math.sqrt(max(0, 1 - r * r))], LIGHT) * 1.25 - 0.32 - 0.5 * (1 - v) ** 3
            sheet.stroke(bow(x + u * rx * 0.97, foot - v * ry * 0.97, u * 1.1 + dice.normal(0, 0.3), long * dice.uniform(0.7, 1.2), dice.normal(0, 0.3), 3), 4.6, lit(colour, np.clip(light + dice.normal(0, 0.13), -1, 0.9)), 0.8, 1)


def moss(sheet):
    dice, colour = sheet.dice, (104, 112, 64)
    cushion(sheet, [(96, 138, 66, 78), (210, 139, 82, 92), (276, 141, 40, 46), (40, 141, 38, 42), (146, 143, 66, 62), (232, 144, 52, 44)], colour, 1500)
    for _ in range(20):
        x = dice.uniform(80, 262)
        way = bow(x, 84 + abs(x - 175) * 0.32, dice.normal(0, 0.2), dice.uniform(20, 36), dice.normal(0, 0.5), 6)
        sheet.stroke(way, 1.7, (132, 92, 58), 0.2, 1)
        sheet.stroke(bow(*way[-1], 0.7, 7, 0.4, 4), 4, (150, 112, 66), 0.5, 1)


def leaf(sheet, x, y, turn, size, colour, light):
    """A pointed leaf of a few strokes from its stalk, the half in the light lighter."""
    for hand, more in ((-1, 0.16), (1, -0.14)):
        for k in (1.0, 0.62, 0.28):
            sheet.stroke(bow(x, y, turn + hand * 0.62 * k, size * (1.08 - 0.26 * k), -hand * 1.0 * k, 7), size * 0.34, lit(colour, light + more * hand * -math.cos(turn) + sheet.dice.normal(0, 0.05)), 0.85, 2)
    sheet.stroke(bow(x, y, turn, size * 0.92, 0, 4), size * 0.055, lit(colour, light + 0.4), 0.6, 1)


def vine(sheet):
    dice = sheet.dice
    for x, long, near in [(62, 215, 0), (150, 250, 0.1), (208, 170, 0.25), (34, 130, 0.45), (108, 296, 0.6), (180, 226, 0.85), (78, 168, 1)]:
        way = bow(x, -4, math.pi + dice.normal(0, 0.07), long, dice.normal(0, 0.35), 30)
        sheet.stroke(way, 4.2, lit((104, 84, 58), -0.7 + 0.6 * near), 0.6, 2)
        for j in range(2, len(way), 2):
            hand, share = 1 if j % 4 else -1, j / len(way)
            leaf(sheet, *way[j], math.pi - hand * dice.uniform(0.5, 1.15), (31 - 13 * share) * dice.uniform(0.85, 1.12), (88, 108, 66), -0.62 + 0.72 * near + hand * -0.08 + dice.normal(0, 0.07))
        leaf(sheet, *way[-1], math.pi, 17, (112, 126, 72), -0.4 + 0.6 * near)


def reed(sheet):
    dice = sheet.dice
    for i in range(46):
        near, side = i / 46, dice.uniform(-1, 1)
        sheet.stroke(bow(142 + side * 62, 318, side * 0.16, dice.uniform(150, 275) * (1 - 0.25 * near), side * dice.uniform(0.1, 0.95), 16), dice.uniform(5, 9), lit((116, 120, 72), -0.75 + 0.85 * near - side * 0.18 + dice.normal(0, 0.08)), 0.95, 3)
        if i in (14, 22, 29, 35, 40):
            side = {14: -0.75, 22: 0.7, 29: 0.1, 35: -0.35, 40: 0.42}[i]
            way = bow(142 + side * 46, 316, side * 0.1, {14: 238, 22: 252, 29: 286, 35: 262, 40: 222}[i], side * 0.22, 20)
            sheet.stroke(way, 4, lit((142, 128, 84), -0.2 + 0.2 * near), 0.4, 2)
            head = way[-6:-1]
            for off, light in ((3.2, -0.55), (0, -0.05), (-3.4, 0.35)):
                sheet.stroke([(x + off, y) for x, y in head], 8.4, lit((112, 78, 54), light), 0.25, 3)


def crystal(sheet):
    dice = sheet.dice
    grey = (118, 124, 150)
    for x, foot, turn, long, wide in [(92, 176, -0.52, 92, 26), (206, 178, 0.5, 104, 28), (126, 178, -0.2, 142, 34), (180, 178, 0.2, 124, 32), (152, 184, 0.02, 168, 42), (72, 188, -0.75, 58, 20), (228, 188, 0.72, 62, 22), (112, 190, -0.34, 70, 26), (194, 190, 0.32, 74, 26)]:
        up, side = np.array([math.sin(turn), -math.cos(turn)]), np.array([math.cos(turn), math.sin(turn)])
        at = lambda u, v: np.array([x, foot]) + side * u * wide / 2 + up * v * long
        ridge, tip = dice.uniform(-0.3, 0.05), (dice.uniform(-0.25, 0.25), 1)
        for a, b, light in ((-1, ridge, 0.42), (ridge, 0.55, -0.12), (0.55, 1, -0.62)):  # its faces from left to right
            light -= 0.35 * turn
            shoulder = lambda u: 0.76 + 0.08 * u * (1 if turn < 0 else -1)
            sheet.fill([at(a, 0), at(a, shoulder(a)), at(*tip), at(b, shoulder(b)), at(b, 0)], lit(grey, light - 0.12))
            for _ in range(16):
                u, v = dice.uniform(a, b), dice.uniform(0, 0.5)
                end = v + dice.uniform(0.12, 0.3)
                sheet.stroke([at(u, v), at(u, (v + end) / 2), at(u, end)], wide * (b - a) * 0.16, lit((132, 122, 158) if dice.random() < 0.4 else grey, light + 0.5 * (end - 0.55) + dice.normal(0, 0.1)), 0.5, 2)
            sheet.stroke([at(a * 0.96, 0.02), at(a * 0.96, 0.4), at(a * 0.96, shoulder(a))], 1.5, lit(grey, light + 0.45), 0.3, 1)
    cushion(sheet, [(92, 196, 52, 26), (212, 196, 56, 28), (150, 198, 66, 22)], (112, 106, 98), 420, 6)


def cap(sheet, x, y, wide, high, colour, lean=0.0):
    """The hat of a mushroom, its edge at y: its dark lower side, then strokes over the round."""
    dice = sheet.dice
    turned = lambda u, v: (x + u * math.cos(lean) - v * math.sin(lean), y + u * math.sin(lean) + v * math.cos(lean))
    sheet.fill([turned(wide * math.cos(a), high * 0.2 * math.sin(a)) for a in np.linspace(0, math.tau, 40)], lit(colour, -0.8))
    for a in np.linspace(0.15, math.pi - 0.15, 22): sheet.stroke([turned(0, 0), turned(wide * 0.9 * math.cos(a), high * 0.17 * math.sin(a))], 1.6, lit(colour, -0.5), 0, 1)
    dome = [turned(wide * math.cos(a), -high * math.sin(a) ** 0.85 + (0 if a <= math.pi else 0)) for a in np.linspace(0, math.pi, 40)]
    sheet.fill([*dome, *[turned(wide * u, high * 0.1 * (1 - u * u)) for u in np.linspace(-1, 1, 20)]], lit(colour, -0.3))
    for _ in range(330):
        u, v = dice.uniform(-0.95, 0.95), dice.uniform(0.02, 0.96)
        if u * u + v * v > 0.93: continue
        light = np.dot([u, -v, math.sqrt(max(0, 1 - u * u - v * v))], LIGHT) * 1.3 - 0.45
        long = 0.16 * wide
        sheet.stroke([turned(u * wide - long, -v * high - long * 0.35 * -u), turned(u * wide, -v * high), turned(u * wide + long * 0.6, -v * high + long * 0.45 * u)], high * 0.1, lit(colour, np.clip(light + dice.normal(0, 0.09), -0.9, 0.8)), 0.6, 2)


def mushroom(sheet):
    dice = sheet.dice
    for x, foot, tall, wide, high, lean, colour in [(214, 212, 92, 44, 34, 0.12, (142, 106, 76)), (84, 212, 72, 38, 28, -0.14, (150, 112, 78)), (150, 216, 138, 72, 52, -0.03, (146, 98, 70)), (112, 218, 40, 24, 19, -0.1, (160, 124, 86)), (198, 219, 48, 29, 23, 0.1, (154, 116, 80)), (244, 219, 28, 17, 14, 0.12, (160, 124, 88))]:
        way = bow(x - lean * 60, foot, lean, tall, -lean * 0.8, 10)
        for off, light in ((0.34, -0.6), (0.12, -0.2), (-0.12, 0.12), (-0.34, 0.4)):
            sheet.stroke([(u + off * wide * 0.36, v) for u, v in way], wide * 0.15, lit((186, 168, 138), light), 0.12, 3)
        cap(sheet, *way[-1], wide, high, colour, lean)
    cushion(sheet, [(90, 222, 46, 16), (222, 222, 50, 17), (156, 224, 60, 15)], (100, 110, 60), 380, 6)


def branch(sheet):
    dice, bark = sheet.dice, (118, 100, 82)
    def limb(x, y, turn, long, wide, depth):
        way = bow(x, y, turn, long, dice.normal(0, 0.45), 16)
        for off, light in ((0.36, -0.72), (0.12, -0.35), (-0.12, 0.05), (-0.34, 0.42)):
            sheet.stroke([(u + off * wide * 0.8, v + off * wide * 0.5) for u, v in way], wide * 0.34, lit(bark, light - 0.1 * depth), 0.72, 3, 0.07)
        for _ in range(int(long * wide / 45)):
            k = dice.integers(0, len(way) - 4)
            off = dice.uniform(-0.4, 0.4) * wide * (1 - k / len(way))
            sheet.stroke([(u + off, v + off * 0.4) for u, v in way[k:k + 4]], 1.8, lit(bark, dice.choice([-0.85, -0.6, 0.3])), 0.7, 1)
        if depth < 3:
            for share in (0.42, 0.66, 0.86)[:3 if depth < 2 else 2]:
                hand = dice.choice([-1, 1])
                limb(*way[int(share * 16)], turn + hand * dice.uniform(0.5, 0.95), long * dice.uniform(0.34, 0.52), wide * (1 - 0.66 * share) * 0.72, depth + 1)
    limb(58, 206, 1.02, 262, 27, 0)
    limb(74, 208, -0.35, 92, 15, 1)
    cushion(sheet, [(70, 214, 48, 24), (150, 216, 40, 13)], (104, 114, 60), 420, 6)


def icicle(sheet):
    dice, ice = sheet.dice, (142, 164, 178)
    for x, long, wide in [(38, 88, 22), (236, 104, 24), (86, 168, 32), (196, 186, 32), (140, 262, 42), (62, 112, 26), (168, 128, 28), (112, 142, 26), (216, 70, 22), (18, 48, 18), (258, 56, 18)]:
        half = lambda t: wide / 2 * (1 - t) ** 0.72 * (1 + 0.07 * math.sin(t * 19 + x))
        steps = np.linspace(0, 1, 24)
        sheet.fill([*[(x - half(t), -2 + t * long) for t in steps], *[(x + half(t), -2 + t * long) for t in steps[::-1]]], lit(ice, -0.3))
        for _ in range(70):
            u, t = dice.uniform(-0.92, 0.92), dice.uniform(0, 0.86)
            end = min(0.98, t + dice.uniform(0.08, 0.24))
            light = (0.75 if -0.62 < u < -0.3 else 0.12 - 0.62 * max(0, u)) - 0.3 * (1 - t) ** 3
            sheet.stroke([(x + u * half(k), -2 + k * long) for k in np.linspace(t, end, 5)], wide * 0.1, lit(ice, light + dice.normal(0, 0.1)), 0.7, 2)


THINGS = {'fern': (fern, 320, 240, 3), 'moss': (moss, 320, 146, 5), 'vine': (vine, 236, 310, 8), 'reed': (reed, 284, 320, 4), 'crystal': (crystal, 300, 200, 6), 'mushroom': (mushroom, 300, 226, 7), 'branch': (branch, 320, 220, 12), 'icicle': (icicle, 276, 268, 9)}

def one(name):
    paint, wide, high, seed = THINGS[name]
    sheet = Sheet(wide, high, seed)
    paint(sheet)
    sheet.save(name)


if __name__ == '__main__':
    with Pool(4) as pool: pool.map(one, sys.argv[1:] or THINGS)
