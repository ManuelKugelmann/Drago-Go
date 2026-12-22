# Paints the small plants of the map and the vines on its walls into public/art/sprites/: python scripts/paint-plants.py [folder]
# Run by hand; needs Pillow. Drawn by this code, leaf by leaf from the back to the front, light from the upper left, thin dark
# outlines like the other sprites. Plants stand on the lower edge; vines repeat from left to right and grow upwards.
import math, random, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw

ART = Path(__file__).resolve().parent.parent / 'public/art'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'sprites'
FINE = 4  # drawn this much larger, then made smaller

def mix(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))
def shade(colour, light): return mix(colour, (255, 246, 190), light) if light > 0 else mix(colour, (28, 52, 74), -light)

class Sheet:
    def __init__(self, wide, tall, seed, wraps=False):
        self.size, self.wraps, self.chance = (wide, tall), wraps, random.Random(seed)
        self.image = Image.new('RGBA', (wide * FINE, tall * FINE))
        self.draw = ImageDraw.Draw(self.image)
    def polygon(self, points, fill):
        for shift in ((-self.size[0], 0, self.size[0]) if self.wraps else (0,)):
            self.draw.polygon([((x + shift) * FINE, y * FINE) for x, y in points], fill=fill)
    def shape(self, points, colour, line=1.1):
        # the outline is the same shape a little larger, in a dark tone of its own colour
        cx, cy = sum(x for x, _ in points) / len(points), sum(y for _, y in points) / len(points)
        grown = [(x + line * (x - cx) / (math.hypot(x - cx, y - cy) or 1), y + line * (y - cy) / (math.hypot(x - cx, y - cy) or 1)) for x, y in points]
        self.polygon(grown, shade(colour, -0.62) + (255,))
        self.polygon(points, colour + (255,))
    def save(self, name):
        image = self.image.resize(self.size, Image.LANCZOS)
        image.save(OUT / f'{name}.webp', quality=88, method=6)

def curve(start, angle, length, bend, steps=14):
    # a stem: angle from straight up, bend: how far it turns on until its end. -> points with the direction there
    x, y = start
    path = [(x, y, angle)]
    for i in range(steps):
        turn = angle + bend * ((i + 1) / steps) ** 1.4
        x, y = x + math.sin(turn) * length / steps, y - math.cos(turn) * length / steps
        path.append((x, y, turn))
    return path

def ribbon(path, width, belly=0.3, side=(-1, 1)):
    n, left, right = len(path) - 1, [], []
    for i, (x, y, turn) in enumerate(path):
        t = i / n
        w = width / 2 * (min(1, (t + 0.25) / (belly + 0.25)) if t < belly else (1 - (t - belly) / (1 - belly)) ** 0.8)
        left.append((x + side[0] * w * math.cos(turn), y + side[0] * w * math.sin(turn)))
        right.append((x + side[1] * w * math.cos(turn), y + side[1] * w * math.sin(turn)))
    return left + right[::-1]

def blade(sheet, start, angle, length, width, bend, colour, belly=0.3):
    path = curve(start, angle, length, bend)
    sheet.shape(ribbon(path, width, belly), colour)
    sheet.polygon(ribbon(path, width * 0.8, belly, (-1, -0.1)), shade(colour, 0.24) + (255,))  # the side in the light

def stem(sheet, path, width, colour):
    sheet.shape(ribbon(path + path[-1:], width, 0.95), colour, 0.8)

def spot(sheet, x, y, rx, ry, colour, turn=0, line=0.9):
    points = [(x + rx * math.cos(a) * math.cos(turn) - ry * math.sin(a) * math.sin(turn), y + rx * math.cos(a) * math.sin(turn) + ry * math.sin(a) * math.cos(turn)) for a in (i * math.tau / 18 for i in range(18))]
    sheet.shape(points, colour, line) if line else sheet.polygon(points, colour + (255,))

GRASS, LEAF, DEEP = (104, 158, 74), (92, 150, 72), (58, 112, 74)

def spread_out(sheet, count):
    # places from -1 to 1, evenly filled but in no order
    places = [((i + sheet.chance.random()) / count) * 2 - 1 for i in range(count)]
    sheet.chance.shuffle(places)
    return places

def tuft(sheet, count, reach, spread, colour=GRASS, wide=9, middle=128, floor=252):
    for i, side in enumerate(spread_out(sheet, count)):
        depth = i / count
        long = reach * sheet.chance.uniform(0.6, 1) * (1 - 0.35 * abs(side)) * (1 - 0.3 * depth)
        blade(sheet, (middle + side * spread * 0.45, floor), side * 0.45, long, wide * sheet.chance.uniform(0.7, 1.1), side * 0.9 + sheet.chance.uniform(-0.2, 0.2), shade(colour, -0.32 + 0.4 * depth), 0.2)

def flower(sheet, x, y, size, colour, heart, petals=5):
    for i in range(petals):
        a = i * math.tau / petals - 1.2
        spot(sheet, x + math.cos(a) * size * 0.55, y + math.sin(a) * size * 0.48, size * 0.5, size * 0.4, shade(colour, 0.18 if math.sin(a) + math.cos(a) < 0 else -0.05), a)
    spot(sheet, x, y, size * 0.25, size * 0.22, heart, 0, 0.6)

def grass_tall():
    s = Sheet(256, 256, 3); tuft(s, 46, 215, 110); s.save('grass-tall')

def grass_seed():
    s = Sheet(256, 256, 5); tuft(s, 20, 140, 100)
    for side in spread_out(s, 11):
        path = curve((128 + side * 38, 250), side * 0.2, s.chance.uniform(165, 225), side * 0.45)
        stem(s, path, 3, (150, 160, 84))
        for k in range(9):
            x, y, turn = path[-1 - k // 2 if k < 9 else -5]
            along = k * 5.2; x, y = path[-1][0] - math.sin(path[-1][2]) * along, path[-1][1] + math.cos(path[-1][2]) * along
            blade(s, (x, y), path[-1][2] + (0.55 if k % 2 else -0.55), 13, 6, 0, (206, 178, 98), 0.5)
    tuft(s, 14, 90, 110); s.save('grass-seed')

def fern():
    s = Sheet(256, 256, 7)
    fronds = sorted(spread_out(s, 9), key=lambda v: -abs(v))
    for i, side in enumerate(fronds):
        path = curve((128 + side * 14, 250), side * 0.95, 215 - 105 * abs(side), side * 0.95, 22); colour = shade(LEAF, -0.3 + 0.36 * i / len(fronds))
        stem(s, path, 3, shade(colour, -0.2))
        for k in range(3, 23):
            x, y, turn = path[min(k, 22)]; t = k / 22; long = 30 * math.sin(math.pi * min(1, 0.18 + 0.82 * t)) + 5
            for way in (-1, 1): blade(s, (x, y), turn + way * 1.15, long, 7.5, -way * 0.35, shade(colour, 0.06 if way < 0 else -0.1), 0.35)
    s.save('fern')

def clover():
    s = Sheet(256, 256, 9)
    for i, side in enumerate(spread_out(s, 44)):
        depth = i / 44; x = 128 + side * 104 * (0.65 + 0.35 * depth); top = 166 + 66 * depth + s.chance.uniform(-8, 8)
        stem(s, curve((128 + (x - 128) * 0.8, 252), (x - 128) / 500, max(6, 252 - top), 0), 2.6, shade(LEAF, -0.2))
        size, colour = s.chance.uniform(12, 16), shade(LEAF, -0.25 + 0.4 * depth)
        for a in (-math.pi / 2, math.pi / 6, math.pi * 5 / 6):
            px, py = x + math.cos(a) * size * 0.72, top + math.sin(a) * size * 0.6
            spot(s, px, py, size * 0.68, size * 0.56, colour, a); spot(s, px + math.cos(a) * 1.5, py + math.sin(a) * 1.5, size * 0.36, size * 0.13, shade(colour, 0.3), a + math.pi / 2, 0)
        if i % 9 == 4:
            y = top - 34; stem(s, curve((x, top), 0, 30, 0.1), 2.6, LEAF)
            for k in range(16): a = k * 2.4; r = 9 * math.sqrt(1 - k / 16); spot(s, x + math.cos(a) * r, y + math.sin(a) * r * 0.85, 4, 5.5, mix((226, 150, 190), (255, 232, 240), k / 16), a, 0.6)
    s.save('clover')

def flowers(name, seed, colour, heart, size, petals, count):
    s = Sheet(256, 256, seed); tuft(s, 24, 120, 110)
    heads = sorted(((side, s.chance.uniform(0.5, 1)) for side in spread_out(s, count)), key=lambda h: -h[1])
    for side, tall in heads:
        path = curve((128 + side * 40, 250), side * 0.2, 200 * tall, side * 0.3); stem(s, path, 3.2, shade(LEAF, -0.1))
        for k in (5, 8): x, y, turn = path[k]; blade(s, (x, y), turn + (0.9 if k == 5 else -0.9), 30, 8, 0.2, LEAF)
        flower(s, path[-1][0], path[-1][1], size * s.chance.uniform(0.85, 1.1), colour, heart, petals)
    tuft(s, 16, 75, 115); s.save(name)

def bushes():
    # the bush of the meeting scene (cut from a painted sheet, see cut-sprites.py), plain and in blossom
    bush = Image.open(ART / 'encounter/bush.webp').convert('RGBA')
    bush.thumbnail((250, 250), Image.LANCZOS)
    for name in ('bush-low', 'bush-flower'):
        s = Sheet(256, 256, 19); s.image.alpha_composite(bush.resize((bush.width * FINE, bush.height * FINE), Image.LANCZOS), ((256 - bush.width) * FINE // 2, (254 - bush.height) * FINE))
        if name == 'bush-flower':
            for side in spread_out(s, 26):
                a, r = s.chance.uniform(0, math.tau), math.sqrt(s.chance.random())
                flower(s, 128 + side * 104 * math.sqrt(max(0.1, 1 - (0.75 * r * math.sin(a)) ** 2)), 254 - bush.height * 0.52 + 62 * r * math.sin(a), 11, s.chance.choice([(248, 236, 240), (244, 176, 200)]), (246, 214, 110))
        s.save(name)

def ivy_leaf(s, x, y, size, turn, colour):
    outline = [(0, 1), (0.55, 0.75), (0.95, 0.25), (0.5, 0.02), (0.42, -0.45), (0, -1), (-0.42, -0.45), (-0.5, 0.02), (-0.95, 0.25), (-0.55, 0.75)]
    at = lambda points, k=1: [(x + size * k * (px * math.cos(turn) - py * math.sin(turn)), y + size * k * (px * math.sin(turn) + py * math.cos(turn))) for px, py in points]
    s.shape(at(outline), colour, 0.9)
    s.polygon(at([(0, 0.85), (0, -0.85), (-0.36, -0.4), (-0.42, 0.05), (-0.8, 0.25), (-0.45, 0.65)]), shade(colour, 0.2) + (255,))

def vine(name, seed, roses):
    s = Sheet(256, 512, seed, wraps=True); runners = []
    for i in range(9):
        long = s.chance.uniform(0.45, 0.97) * 500; side = s.chance.uniform(-0.25, 0.25)
        path = curve((i * 28.4 + s.chance.uniform(-8, 8), 516), side, long, -side * 2, 40); runners.append((path, long)); stem(s, path, 5, (112, 88, 66))
    leaves = []
    for path, long in runners:
        for k in range(0, 41):
            x, y, _ = path[k]; t = k / 40; width = 30 * (1 - t) ** 0.6 + 6
            for _ in range(3 if t < 0.75 else 2): leaves.append((s.chance.uniform(-1, 1), x + s.chance.uniform(-1, 1) * width, y + s.chance.uniform(-8, 8), t))
    leaves.sort()
    for depth, x, y, t in leaves:
        colour = shade(mix(DEEP, LEAF, 0.35 + 0.65 * t), 0.16 * depth - 0.12); size = s.chance.uniform(7, 11) * (1.1 - 0.4 * t)
        if y > 508 - size: continue
        if roses: blade(s, (x, y + size), s.chance.uniform(-1.2, 1.2), size * 2, size * 1.25, 0.2, colour, 0.45)
        else: ivy_leaf(s, x, y, size, s.chance.uniform(-0.7, 0.7) + math.pi, colour)
    if roses:
        for i in range(34):
            path, _ = s.chance.choice(runners); x, y, _ = path[s.chance.randrange(4, 41)]; x += s.chance.uniform(-20, 20); size = s.chance.uniform(8, 12); colour = s.chance.choice([(232, 96, 120), (244, 142, 158), (250, 196, 200)])
            if y > 490: continue
            for a in range(6): spot(s, x + math.cos(a * 1.05) * size * 0.5, y + math.sin(a * 1.05) * size * 0.5, size * 0.62, size * 0.52, shade(colour, 0.12 if a in (3, 4) else -0.06), a * 1.05)
            spot(s, x, y, size * 0.5, size * 0.46, shade(colour, -0.12), 0, 0.6); spot(s, x - 0.8, y - 0.8, size * 0.24, size * 0.2, shade(colour, 0.25), 0, 0)
    s.save(name)

if __name__ == '__main__':
    jobs = [(grass_tall,), (grass_seed,), (fern,), (clover,), (bushes,), (flowers, 'flowers-blue', 11, (98, 130, 226), (250, 222, 110), 15, 6, 12),
        (flowers, 'flowers-poppy', 13, (232, 84, 62), (58, 44, 52), 23, 4, 8), (vine, 'vine-ivy', 15, False), (vine, 'vine-roses', 17, True)]
    with ProcessPoolExecutor(4) as pool:
        for job in [pool.submit(*job) for job in jobs]: job.result()
