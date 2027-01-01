"""The oak without its leaves, for winter: the trunk of our own picture (public/art/sprites/tree-oak.webp), and out of them boughs, branches and twigs that grow by numbers, in the colours and
with the thin dark line of that trunk. A shoot begins inside the wood it leaves, as thick as it is there, and leaves it in a bend: nothing is stuck on.

python scripts/bare-oak.py [folder]     writes sprites/tree-oak-bare.webp
"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ART = Path(__file__).resolve().parent.parent / 'public/art'
FINE = 4                                # drawn so many times as large
LIGHT, WOOD, SHADE, LINE = (104, 76, 60), (76, 53, 45), (55, 39, 37), (36, 28, 29)
CUT = 262                               # above this row of the picture the old trunk ends, a little under its fork
# what grows out of it: where it begins, which way (0 = up, right is more), how long, how thick there, all in points of the picture
STEMS = [((194.5, 284), 0.0, 222, 21), ((187, 286), -0.66, 212, 11), ((203, 284), 0.66, 214, 11), ((143, 229), -1.15, 112, 5), ((246, 231), 1.15, 112, 5), ((195, 226), 0.42, 156, 7.5), ((193, 214), -0.44, 150, 7.5)]
# by level: bends, how far it turns at each, how much it goes back to the sky, how its shoots leave it, how long and how thick those are beside it
GROWTH = [(7, 0.17, 0.06, 0.62, 0.50, 0.60), (5, 0.20, 0.10, 0.56, 0.60, 0.62), (4, 0.22, 0.12, 0.50, 0.62, 0.70), (3, 0.20, 0.10, 0, 0, 0)]


def grown(chance, stems=STEMS):
    """-> [(level, [(x, y)], [half the width there])]"""
    shoots = []

    def grow(start, way, length, half, level, side, first):
        bends, turns, up, leaves, long, thick = GROWTH[level]
        points, halves, young = [start], [half], []
        for i in range(1, bends + 1):
            part, (x, y) = length / bends * chance.uniform(0.85, 1.15), points[-1]
            points.append((x + math.sin(way) * part, y - math.cos(way) * part))
            halves.append(half * (0.04 + 0.96 * (1 - i / bends) ** (1.15 if level == 0 else 0.9)))
            side = -side
            if level + 1 < len(GROWTH) and i >= first and (level < 2 or i >= bends - 1):
                # it leaves from a little further down, in the middle of the wood
                young.append((i, way + side * leaves * chance.uniform(0.8, 1.2), length * long * (1.1 - 0.6 * i / bends), side))
            way -= side * turns * chance.uniform(0.6, 1.4)
            way -= way * up
        shoots.append((level, points, halves))
        for i, turned, far, turn in young:
            grow(points[i], turned, far, max(0.55, min(halves[i] * 1.0, halves[i - 1] * thick)), level + 1, turn, 1)
    for start, way, length, half in stems:
        grow(start, way, length, half, 0, chance.choice((-1, 1)), 3)
    return shoots


def smooth(points, halves, parts=6):
    points, halves = np.float64([points[0], *points, points[-1]]), np.float64([halves[0], *halves, halves[-1]])
    line = []
    for i in range(1, len(points) - 2):
        a, b, c, d = points[i - 1:i + 3]
        for t in np.linspace(0, 1, parts, endpoint=i == len(points) - 3):
            line.append((*(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)), halves[i] + (halves[i + 1] - halves[i]) * t))
    return np.float64(line)


def band(line, left, right, more=0.0):
    """The outline of a shoot between two shares of its width, -1 .. 1."""
    way = np.gradient(line[:, :2], axis=0)
    way /= np.maximum(1e-6, np.hypot(*way.T))[:, None]
    across, half = np.stack([-way[:, 1], way[:, 0]], 1), (line[:, 2] + more)[:, None]
    return [tuple(point) for point in np.vstack([line[:, :2] + across * half * left, (line[:, :2] + across * half * right)[::-1]]) * FINE]


def painted(size, shoots):
    wide, high = size
    sheet = Image.new('RGBA', (wide * FINE, high * FINE), (*LINE, 0))
    pen = ImageDraw.Draw(sheet)
    lines = [(level, smooth(points, halves)) for level, points, halves in sorted(shoots, key=lambda one: (-one[0], one[2][0]))]   # the fine ones lie behind, the stem before all
    for level, line in lines:
        pen.polygon(band(line, -1, 1, 0.8 if level < 2 else 0.3), fill=(*LINE, 255))
        if level > 2:
            continue
        pen.polygon(band(line, -1, 1), fill=(*WOOD, 255))
        way = line[-1, :2] - line[0, :2]
        left = -1 if way[0] >= 0 or abs(way[0]) < abs(way[1]) else 1      # the side the light falls on, from the upper left
        pen.polygon(band(line, left * 0.9, left * 0.35), fill=(*LIGHT, 255))
        pen.polygon(band(line, -left * 1.0, -left * 0.3), fill=(*SHADE, 255))
    return sheet.resize(size, Image.LANCZOS)


def main(folder):
    oak = Image.open(ART / 'sprites/tree-oak.webp').convert('RGBA')
    wide, high = oak.size
    points = np.asarray(oak).astype(float)
    r, g, b, a = points.transpose(2, 0, 1)
    y, x = np.mgrid[0:high, 0:wide]
    old = a * (y >= CUT) * ((y > 284) | (abs(x - 194.5) < 24))                             # no tips of leaves beside it
    new = np.asarray(painted((wide, high), grown(random.Random(11)))).astype(float)
    much = (np.where(new[..., 3] > 128, np.clip((y - CUT) / 20, 0, 1), 1) * old / 255)[..., None]      # where both are, one goes over into the other
    whole = Image.fromarray(np.uint8(np.dstack([new[..., :3] * (1 - much) + points[..., :3] * much, np.maximum(new[..., 3], old)]).clip(0, 255)))
    file = Path(folder) / 'sprites/tree-oak-bare.webp'
    file.parent.mkdir(parents=True, exist_ok=True)
    whole.save(file, quality=80, alpha_quality=70, method=6)
    print(file.name, whole.size, file.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else ART)
