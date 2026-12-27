"""Plants of their own for the caverns of the home, drawn leaf by leaf: every cavern has others (`things` in src/data/worlds.js).

  python scripts/cave-plants.py [name ...]     writes public/art/plants/<name>.webp: fern, fern-2, iris, dwarf-pine, heather, heather-2, dry-shrub, dry-shrub-2,
                                               frost-grass (the grass of the meeting places under hoar frost), anemones

Soft light from the upper left, the foot in the shade, lines thin and a deep tone of the plant's own colour. Muted like the paintings they stand in.
"""
import math
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from tone import to_lab, to_rgb

ART = Path(__file__).resolve().parent.parent / 'public/art'
FINE, PART = 4, 16  # drawn so much larger; cv2 counts in parts of a pixel


class Sheet:
    """Colours and cover in units of the finished picture; y goes down, the foot is at `foot`."""

    def __init__(self, wide, high):
        self.wide, self.high, self.foot = wide, high, high - 5
        self.rgb = np.zeros((high * FINE, wide * FINE, 3), np.uint8)
        self.cover = np.zeros((high * FINE, wide * FINE), np.uint8)

    def shape(self, points, colour, line=0.55, deep=0.5):
        at = np.round(np.array(points, float) * FINE * PART).astype(np.int32)
        for picture, tone in ((self.rgb, tuple(map(float, colour))), (self.cover, 255.0)):
            cv2.fillPoly(picture, [at], tone, cv2.LINE_AA, 4)
        if line:
            self.stroke(list(points) + [points[0]], [c * deep for c in colour], line)

    def stroke(self, points, colour, width):
        at = np.round(np.array(points, float) * FINE * PART).astype(np.int32)
        for picture, tone in ((self.rgb, tuple(map(float, colour))), (self.cover, 255.0)):
            cv2.polylines(picture, [at], False, tone, max(1, round(width * FINE)), cv2.LINE_AA, 4)

    def finished(self, low=0.55, lit=1.1, side=0.12):
        """Its foot in the shade, its left side a little lighter; then made small."""
        down, across = np.mgrid[:self.rgb.shape[0], :self.rgb.shape[1]]
        down, across = down / self.rgb.shape[0], across / self.rgb.shape[1]
        light = np.interp(down, [0.1, 0.55, 1], [lit, 1, low]) * (1 + side * (0.5 - across))
        rgb = np.clip(self.rgb * light[..., None], 0, 255)
        size = (self.wide, self.high)
        cover = cv2.resize(self.cover.astype(np.float32), size, interpolation=cv2.INTER_AREA)
        spread = cv2.resize(rgb * (self.cover[..., None] / 255.0), size, interpolation=cv2.INTER_AREA)
        rgb = spread / np.maximum(cover[..., None] / 255, 1e-3)
        return np.dstack([np.clip(rgb, 0, 255), cover]).round().astype(np.uint8)


def mix(a, b, share):
    return [x + (y - x) * share for x, y in zip(a, b)]


def bow(root, turn, long, droop, steps=24):
    """A stalk from its root: turn 0 is upright, to the right is more; droop bends it down on its way."""
    points, (x, y) = [root], root
    for i in range(steps):
        way = turn + droop * (i / steps) ** 1.4 * (1 if turn >= 0 else -1)
        x, y = x + math.sin(way) * long / steps, y - math.cos(way) * long / steps
        points.append((x, y))
    return points


def blade(at, turn, long, half, bend=0.0, fullest=0.4):
    """A leaf as a shape: from its foot to its tip, fullest at that share of its length."""
    ahead, aside = (math.sin(turn), -math.cos(turn)), (math.cos(turn), math.sin(turn))
    sides = ([], [])
    for i in range(9):
        t = i / 8
        full = half * (math.sin(math.pi * t ** (math.log(0.5) / math.log(fullest))) ** 0.8 if 0 < t < 1 else 0)
        swing = bend * long * t * t
        for sign, side in zip((-1, 1), sides):
            side.append((at[0] + ahead[0] * long * t + aside[0] * (swing + sign * full), at[1] + ahead[1] * long * t + aside[1] * (swing + sign * full)))
    return sides[0] + sides[1][::-1]


def frond(sheet, chance, root, turn, long, droop, colour, wide=0.2):
    stalk = bow(root, turn, long, droop)
    sheet.stroke(stalk, mix(colour, (70, 52, 30), 0.55), 1.5)
    for i in range(3, len(stalk) - 1):
        t = i / (len(stalk) - 1)
        (x0, y0), (x1, y1) = stalk[i - 1], stalk[i + 1]
        way, size = math.atan2(x1 - x0, y0 - y1), long * wide * min(1, (t - 0.05) * 5) * (1 - t) ** 0.62 + 1.2
        for sign in (-1, 1):
            up = math.sin(way + sign * 1.1) * -0.5 + math.cos(way + sign * 1.1) * 0.5  # a leaflet that looks to the light is lighter
            tone = mix([c * 0.74 for c in colour], [min(255, c * 1.22) for c in colour], min(1, max(0, 0.45 + 0.5 * up + chance.uniform(-0.12, 0.12))))
            sheet.shape(blade(stalk[i], way + sign * (1.12 - 0.35 * t), size, max(0.9, size * 0.17), bend=sign * -0.1, fullest=0.35), tone, 0.4)


def fern(seed, lean=0.0):
    chance, sheet = np.random.default_rng(seed), Sheet(300, 190)
    root, back, front = (150, 183), (62, 88, 52), (122, 142, 74)
    turns = [-1.25, 1.2, -0.95, 0.98, -0.62, 0.66, -0.3, 0.36, 0.02, -1.42, 1.4, -0.8, 0.84]
    for i, turn in enumerate(turns):
        share = i / (len(turns) - 1)
        long = (150 - 42 * abs(turn) ** 1.6 * 0.6) * chance.uniform(0.86, 1.04) * (0.72 if i >= 9 else 1)
        frond(sheet, chance, (root[0] + turn * 7, root[1]), turn + lean + chance.uniform(-0.08, 0.08), long, chance.uniform(0.75, 1.15), mix(back, front, share))
    return sheet.finished()


def iris(seed=5):
    chance, sheet = np.random.default_rng(seed), Sheet(260, 300)
    for i in range(30):
        aside, share = ((i * 0.618) % 1) * 2 - 1, i / 29
        long = chance.uniform(140, 235) * (1 - 0.3 * abs(aside))
        tone = mix((58, 86, 62), (128, 150, 88), share * chance.uniform(0.6, 1))
        leaf = blade((130 + aside * 34, 296), aside * 0.42, long, chance.uniform(4.2, 6.2), bend=aside * 0.16, fullest=0.42)
        sheet.shape(leaf, tone, 0.6)
        sheet.stroke([(130 + aside * 34, 294), leaf[4], leaf[7]], [c * 0.82 for c in tone], 0.5)
        if i in (9, 14, 21):  # a stalk with its flower: three petals hang, three stand
            stalk = bow((130 + aside * 24, 296), aside * 0.34, 268 - i * 4, 0.12)
            sheet.stroke(stalk, (92, 116, 70), 2.4)
            x, y = stalk[-1]
            for turn, size, colour in ((-0.35, 17, (222, 186, 92)), (0.4, 16, (228, 194, 102)), (2.0, 25, (212, 170, 72)), (-2.05, 25, (216, 176, 78)), (3.1, 22, (226, 188, 90))):
                sheet.shape(blade((x, y), turn, size, size * 0.3, bend=0.12 * (1 if turn > 0 else -1), fullest=0.6), colour, 0.6, 0.6)
            sheet.shape(blade((x, y - 2), 3.1, 9, 2.4, fullest=0.5), (150, 98, 48), 0)
            sheet.shape(blade((x, y + 12), 0.1, 16, 4, fullest=0.5), (96, 118, 66), 0.5)
    return sheet.finished(0.5)


def pine(seed=3):
    """Low and wide, as it grows high up: twigs lie on the ground and lift their ends, every end a brush of needles."""
    chance, sheet, ends = np.random.default_rng(seed), Sheet(330, 190), []
    for i in range(27):
        side = -1 if i % 2 else 1
        turn, long = side * (0.02 + 1.42 * ((i * 0.618) % 1)), chance.uniform(80, 150)
        twig = bow((165 + side * chance.uniform(0, 14), 184), turn, long * (0.6 + 0.48 * abs(turn) / 1.4), -abs(turn) * 0.7)
        ends.append((twig, abs(turn)))
        sheet.stroke(twig[:18], (84, 62, 46), 3.4)
    brushes = [(twig[k], math.atan2(twig[k][0] - twig[k - 2][0], twig[k - 2][1] - twig[k][1]), k / 24) for twig, _ in ends for k in range(9, 25, 3)]
    for (x, y), way, t in sorted(brushes, key=lambda one: -one[0][1] * 0.25 + one[2] * 60 + chance.uniform(-12, 12)):
        tone = mix((44, 70, 58), (112, 138, 96), min(1, max(0, t * 1.1 - 0.25 + (110 - y) * 0.0035)))
        for k in range(34):
            off = (k % 17 - 8) / 8
            long = (20 + 9 * t) * (1 - 0.25 * abs(off)) * chance.uniform(0.85, 1.1)
            turn = way + off * 1.25 + chance.uniform(-0.05, 0.05)
            shade = chance.uniform(0.78, 1.18) * (1.1 if off < 0 else 0.94)
            foot = (x - math.sin(way) * chance.uniform(0, 8), y + math.cos(way) * chance.uniform(0, 8))
            sheet.stroke([foot, (foot[0] + math.sin(turn) * long, foot[1] - math.cos(turn) * long)], [min(255, c * shade) for c in tone], 1.0)
        if t > 0.95:
            sheet.shape(blade((x, y), way, 9, 2.1, fullest=0.5), (158, 126, 86), 0.4)
    return sheet.finished(0.55, 1.08)


def heather(seed, wide=300):
    chance, sheet = np.random.default_rng(seed), Sheet(wide, 150)
    middle, sprigs = wide / 2, []
    for i in range(int(wide * 0.36)):
        aside = ((i * 0.618) % 1) * 2 - 1
        rise = (1 - abs(aside) ** 2.4) * (0.82 + 0.18 * math.sin(aside * 7 + seed))
        sprigs.append((aside, 34 + 92 * rise * chance.uniform(0.5, 1), chance.random()))
    for number, (aside, long, luck) in enumerate(sorted(sprigs, key=lambda one: -one[1])):
        stalk = bow((middle + aside * middle * 0.66, 147), aside * 0.62 + chance.uniform(-0.3, 0.3), long, 0.25, 16)
        near = number / len(sprigs)
        green, opens = mix((62, 76, 54), (112, 120, 76), near * 0.7 + luck * 0.3), chance.uniform(0.34, 0.66)  # from where on its stalk it is in flower
        sheet.stroke(stalk, mix(green, (92, 66, 48), 0.5), 1.2)
        for k in range(1, len(stalk)):
            t = k / (len(stalk) - 1)
            (x, y), way = stalk[k], math.atan2(stalk[k][0] - stalk[k - 1][0], stalk[k - 1][1] - stalk[k][1])
            for sign in (-1, 1):
                if t < opens:
                    sheet.stroke([(x, y), (x + math.sin(way + sign * 0.9) * 6, y - math.cos(way + sign * 0.9) * 6)], [c * chance.uniform(0.85, 1.15) for c in green], 1.1)
                else:
                    rose = mix((140, 84, 82), (206, 158, 146), min(1, 0.25 + 0.5 * near + 0.3 * luck - 0.15 * sign + chance.uniform(-0.1, 0.1)))
                    size = 6.4 * (1.25 - t * 0.6)
                    sheet.shape(blade((x, y), way + sign * 1.35, size, size * 0.34, fullest=0.55), rose, 0.35, 0.62)
    return sheet.finished(0.6)


def shrub(seed):
    """Dry twigs of the desert with a few small grey leaves at their ends."""
    chance, sheet, leaves = np.random.default_rng(seed), Sheet(280, 190), []

    def grow(at, turn, long, thick, left):
        twig = bow(at, turn, long, chance.uniform(-0.5, 0.35), 8)
        wood = mix((112, 86, 66), (176, 146, 112), chance.uniform(0.2, 0.9))
        sheet.stroke(twig, [c * 0.55 for c in wood], thick + 0.9)
        sheet.stroke([(x - thick * 0.12, y) for x, y in twig], wood, thick)
        if left == 0:
            leaves.extend((twig[k], turn + sign * chance.uniform(0.5, 1.1)) for k in (4, 6, 8) for sign in (-1, 1) if chance.random() < 0.72)
            return
        for sign in (-1, 1, chance.choice((-1, 1)))[:3 if left > 1 else 2]:
            grow(twig[-1 if sign > 0 else -3], turn + sign * chance.uniform(0.22, 0.62), long * chance.uniform(0.62, 0.84), thick * 0.66, left - 1)

    for turn in (-1.0, 0.95, -0.55, 0.5, 0.0):
        grow((140 + turn * 10, 186), turn + chance.uniform(-0.1, 0.1), 52 - 8 * abs(turn), 3.6, 3)
    for at, turn in leaves:
        sheet.shape(blade(at, turn, chance.uniform(6, 10), 2.3, fullest=0.55), mix((126, 128, 92), (182, 178, 132), chance.random()), 0.35, 0.6)
    return sheet.finished(0.72)


def frost():
    """The grass of the meeting places with hoar frost on it: white at the tips, a cool green at the foot."""
    values = np.asarray(Image.open(ART / 'encounter/grass.webp').convert('RGBA'), float) / 255
    lab, down = to_lab(values[..., :3]), np.linspace(0, 1, values.shape[0])[:, None]
    white = np.clip(1.15 - down * 0.95, 0.25, 0.95)
    lab[..., 0] = lab[..., 0] * (1 - 0.42 * white) + 0.42 * white * 0.98 + 0.05
    for channel, cool in ((1, -0.012), (2, -0.026)):
        lab[..., channel] = lab[..., channel] * (0.3 - 0.2 * white) + cool
    return (np.clip(np.dstack([to_rgb(lab), values[..., 3]]), 0, 1) * 255).round().astype(np.uint8)


def anemones(seed=9):
    chance, sheet = np.random.default_rng(seed), Sheet(300, 170)
    for i in range(52):
        aside, share = ((i * 0.618) % 1) * 2 - 1, i / 51
        stalk = bow((150 + aside * 78, 166), aside * 0.55, (62 - 50 * share) * chance.uniform(0.85, 1.1), 0.3, 10)
        tone = mix((58, 84, 52), (118, 138, 80), share)
        sheet.stroke(stalk, tone, 1.4)
        for turn in (-1.15, -0.45, 0.25, 0.95):
            sheet.shape(blade(stalk[-1], turn + aside * 0.4, chance.uniform(20, 28), 5.4, bend=0.1, fullest=0.55), [c * chance.uniform(0.88, 1.12) for c in tone], 0.5)
    for i in range(11):
        aside = -0.92 + i * 0.184 + chance.uniform(-0.06, 0.06)
        stalk = bow((150 + aside * 72, 160), aside * 0.55 + chance.uniform(-0.1, 0.1), chance.uniform(84, 132) * (1 - 0.2 * abs(aside)), 0.3, 12)
        sheet.stroke(stalk, (112, 104, 72), 1.4)
        (x, y), flat, spin = stalk[-1], chance.uniform(0.6, 0.85), chance.uniform(0, 1)
        for k in range(6):
            turn = spin + k * math.pi / 3
            petal = [(px, y + (py - y) * flat) for px, py in blade((x, y), turn, 13.5, 4.6, fullest=0.62)]
            sheet.shape(petal, mix((214, 206, 200), (246, 242, 230), 0.5 + 0.5 * math.cos(turn + 0.8)), 0.45, 0.62)
        sheet.shape([(x + math.cos(a) * 3, y + math.sin(a) * 2.5) for a in np.linspace(0, 6, 12)], (206, 176, 92), 0.4)
    return sheet.finished(0.55, 1.04)


PLANTS = {'fern': lambda: fern(2), 'fern-2': lambda: fern(7, 0.16), 'iris': iris, 'dwarf-pine': pine, 'heather': lambda: heather(4), 'heather-2': lambda: heather(11, 220),
          'dry-shrub': lambda: shrub(6), 'dry-shrub-2': lambda: shrub(21), 'frost-grass': frost, 'anemones': anemones}


def trimmed(picture):
    """Cut at the sides and above to what is seen, below to the foot."""
    rows, columns = np.where(picture[..., 3].max(1) > 12)[0], np.where(picture[..., 3].max(0) > 12)[0]
    return picture[max(0, rows[0] - 2):rows[-1] + 1, max(0, columns[0] - 2):columns[-1] + 3]


if __name__ == '__main__':
    (ART / 'plants').mkdir(exist_ok=True)
    for name in sys.argv[1:] or PLANTS:
        Image.fromarray(trimmed(PLANTS[name]())).save(ART / f'plants/{name}.webp', quality=88, method=6)
