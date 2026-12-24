"""The cave mouths of the dragons' home, put together from painted pieces: an outline of its own for every one, stones, roots, crystals or
ice around it. Writes public/art/base/door-<id>.webp (the hole is see-through) and src/data/entrances.js: where the hole is.
  python scripts/build-entrances.py [id ...]
"""
import json, math, random, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART, OUT, DATA = ROOT / 'public/art', ROOT / 'public/art/base', ROOT / 'src/data/entrances.js'
FINE = 2          # drawn so many times larger, then made smaller
INK = (38, 24, 18)

# size: of the picture, px. hole: points [x, y] in shares of it, run through softly, clockwise from the lower left; the first and the last lie on the ground.
# ring: the stones around it, of which size (share of the picture's shorter side), tint: what the plain rock between them is multiplied with.
# hang, stand: [picture, x, y (of its top or its foot), size, turned by degrees]; stands and hangs over the stones.
DOORS = {
    'pantry': dict(size=(560, 400), hole=[(.13, .88), (.10, .60), (.17, .36), (.33, .24), (.52, .20), (.70, .25), (.85, .40), (.90, .64), (.86, .88)], ring=['encounter/rock'], big=.17, tint=(206, 180, 150),
                   hang=[('base/hang-5', .30, .12, .62, 0), ('base/hang-1', .78, .12, .50, 0), ('base/hang-5', .16, .22, .40, 0)], stand=[('encounter/berry-bush', .12, 1.0, .40, 0), ('encounter/berry-bush', .90, 1.0, .30, 0)]),
    'nests': dict(size=(440, 520), hole=[(.18, .90), (.13, .66), (.17, .42), (.30, .22), (.50, .15), (.68, .24), (.80, .44), (.86, .68), (.80, .90)], ring=['encounter/rock'], big=.19, tint=(188, 190, 150),
                  hang=[('base/hang-2', .36, .06, .46, 0), ('base/hang-1', .66, .10, .50, 0), ('base/hang-4', .25, .16, .40, 0)], stand=[('sprites/fern', .12, 1.0, .36, 0), ('encounter/grass', .88, 1.0, .28, 0), ('things/nest', .80, .99, .34, 0)]),
    'play': dict(size=(500, 460), hole=[(.24, .90), (.13, .74), (.11, .52), (.20, .30), (.40, .17), (.62, .17), (.80, .30), (.88, .53), (.84, .75), (.73, .90)], ring=['encounter/rock', 'adventure/boulder'], big=.16, tint=(210, 196, 160),
                 hang=[('base/hang-3', .74, .10, .42, 0)], stand=[('sprites/bush-flower', .12, 1.0, .40, 0), ('encounter/flowers', .88, 1.0, .34, 0), ('things/toy-ball', .72, .98, .15, 0)]),
    'nook': dict(size=(380, 540), hole=[(.22, .91), (.24, .70), (.27, .54), (.17, .38), (.26, .20), (.50, .12), (.74, .20), (.83, .38), (.73, .54), (.76, .70), (.78, .91)], ring=['adventure/boulder'], big=.17, tint=(170, 140, 120),
                 hang=[('things/lantern', .50, .07, .30, 0)], stand=[('school/book-german', .12, 1.0, .20, -8), ('school/book-math', .23, 1.0, .18, 6), ('things/book-yellow', .86, 1.0, .30, 0), ('things/book-blue', .87, .955, .26, 0)]),
    'sea': dict(size=(600, 330), hole=[(.08, .86), (.09, .62), (.20, .42), (.36, .36), (.50, .26), (.68, .30), (.82, .46), (.92, .64), (.93, .86)], ring=['adventure/boulder', 'encounter/stone-flat'], big=.20, tint=(150, 170, 176),
                hang=[('base/hang-1', .62, .18, .56, 0)], stand=[('encounter/reeds', .09, 1.0, .52, 0), ('encounter/reeds', .93, 1.0, .42, 0)]),
    'cave-fire': dict(size=(360, 580), hole=[(.24, .92), (.20, .72), (.30, .52), (.26, .34), (.40, .14), (.56, .10), (.62, .28), (.74, .46), (.70, .64), (.82, .80), (.80, .92)], ring=['encounter/rock-fire'], big=.24, tint=(120, 84, 80),
                      hang=[], stand=[('encounter/spikes-fire', .16, 1.0, .46, 0), ('encounter/spikes-fire-slim', .88, 1.0, .40, 0)]),
    'cave-ice': dict(size=(460, 480), hole=[(.12, .90), (.20, .66), (.32, .42), (.48, .20), (.62, .11), (.72, .28), (.80, .50), (.87, .70), (.90, .90)], ring=['adventure/snow-rock'], big=.20, tint=(176, 206, 232),
                     hang=[('things/crystal-1', .40, .26, .22, 184), ('things/crystal-1', .50, .14, .28, 176), ('things/crystal-1', .70, .16, .30, 181), ('things/crystal-1', .78, .36, .20, 177), ('things/crystal-1', .30, .42, .16, 183)], stand=[('adventure/cave-crystal-blue', .13, 1.0, .30, 0), ('adventure/snow-bush-empty', .90, 1.0, .26, 0)]),
    'cave-water': dict(size=(580, 380), hole=[(.10, .88), (.08, .66), (.16, .44), (.30, .30), (.44, .34), (.56, .24), (.74, .26), (.88, .44), (.92, .68), (.89, .88)], ring=['encounter/stone-flat', 'encounter/rock'], big=.21, tint=(158, 184, 184),
                       hang=[('base/hang-1', .24, .18, .60, 0), ('base/hang-1', .82, .20, .50, 0)], stand=[('encounter/reeds', .10, 1.0, .46, 0), ('encounter/grass', .90, 1.0, .30, 0)]),
    'cave-desert': dict(size=(540, 440), hole=[(.12, .90), (.10, .64), (.16, .40), (.28, .24), (.42, .28), (.48, .42), (.56, .26), (.70, .15), (.84, .26), (.91, .50), (.90, .90)], ring=['encounter/rock-sand'], big=.18, tint=(236, 196, 140),
                        hang=[], stand=[('encounter/cactus', .10, 1.0, .46, 0), ('encounter/sand', .84, 1.01, .40, 0), ('adventure/desert-bush', .93, .99, .20, 0)]),
    'cave-forest': dict(size=(420, 540), hole=[(.20, .91), (.14, .74), (.16, .54), (.28, .38), (.42, .26), (.50, .10), (.60, .26), (.74, .38), (.86, .54), (.86, .74), (.80, .91)], ring=['encounter/rock'], big=.18, tint=(150, 160, 116),
                        hang=[('base/hang-4', .34, .22, .56, 8), ('base/hang-4', .66, .20, .62, -6), ('base/hang-2', .48, .02, .30, 0), ('base/hang-1', .80, .34, .44, 0), ('base/hang-1', .18, .36, .40, 0)], stand=[('sprites/fern', .14, 1.0, .40, 0), ('sprites/fern', .86, 1.0, .34, 0), ('adventure/cave-bush', .95, .99, .22, 0)]),
    'cave-mountain': dict(size=(480, 520), hole=[(.16, .91), (.12, .70), (.22, .58), (.18, .38), (.36, .30), (.42, .14), (.60, .20), (.76, .16), (.82, .40), (.90, .56), (.86, .91)], ring=['encounter/rock', 'adventure/boulder'], big=.18, tint=(176, 168, 190),
                          hang=[('things/crystal-3', .58, .16, .20, 180), ('things/crystal-3', .30, .27, .16, 186)], stand=[('adventure/cave-crystal-violet', .14, 1.0, .36, 0), ('adventure/cave-crystal-blue', .90, 1.0, .28, 0), ('adventure/cave-stalagmite', .78, .985, .20, 0)]),
}
DOORS['nests2'] = dict(size=(520, 390), hole=[(.14, .88), (.10, .62), (.20, .40), (.38, .30), (.56, .18), (.74, .26), (.88, .46), (.88, .88)], ring=['encounter/rock'], big=.18, tint=(196, 186, 150),
                       hang=[('base/hang-3', .30, .22, .46, 0), ('base/hang-1', .70, .14, .52, 0)], stand=[('encounter/grass', .10, 1.0, .30, 0), ('encounter/rock', .88, 1.0, .20, 0)])
DOORS['nests3'] = dict(size=(380, 500), hole=[(.20, .90), (.16, .64), (.22, .36), (.42, .16), (.62, .14), (.78, .32), (.84, .62), (.80, .90)], ring=['encounter/rock', 'adventure/boulder'], big=.20, tint=(196, 182, 160),
                       hang=[('base/hang-1', .42, .08, .46, 0)], stand=[('sprites/bush-low', .14, 1.0, .34, 0), ('encounter/grass', .82, 1.0, .20, 0)])
DOORS['gate'] = dict(size=(400, 500), hole=[(.20, .90), (.18, .56), (.24, .34), (.40, .20), (.58, .18), (.75, .32), (.82, .56), (.80, .90)], ring=['encounter/rock', 'encounter/stone-flat'], big=.17, tint=(206, 190, 150),
                     hang=[('base/hang-3', .30, .10, .40, 0), ('base/hang-1', .74, .12, .44, 0)], stand=[('encounter/flowers', .14, 1.0, .26, 0), ('garden/plant-3', .88, 1.0, .34, 0)])

def picture(name, cache={}):
    if name not in cache:
        cache[name] = Image.open(ART / f'{name}.webp').convert('RGBA')
        box = cache[name].getchannel('A').point(lambda a: 255 * (a > 24)).getbbox()
        cache[name] = cache[name].crop(box)
    return cache[name]

def soft(points, steps=14):
    """A soft line through the points (Catmull-Rom)."""
    line = []
    for i in range(len(points) - 1):
        a, b, c, d = points[max(0, i - 1)], points[i], points[i + 1], points[min(len(points) - 1, i + 2)]
        for s in range(steps):
            t = s / steps
            line.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return line + [points[-1]]

def along(line, step):
    """Points on the line, `step` apart, each with the direction of the line there."""
    out, left = [], 0
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        long = math.hypot(x1 - x0, y1 - y0)
        while left < long:
            t = left / long
            out.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, math.atan2(y1 - y0, x1 - x0)))
            left += step
        left -= long
    return out

def put(onto, name, x, y, tall, turn=0, foot=True, light=1.0, mirrored=False):
    piece = picture(name)
    tall = min(tall, tall * tall / (piece.width * tall / piece.height) * 1.3) # flat things are given by how wide they are
    piece = piece.resize((max(1, round(piece.width * tall / piece.height)), max(1, round(tall))), Image.LANCZOS)
    if mirrored: piece = piece.transpose(Image.FLIP_LEFT_RIGHT)
    if turn: piece = piece.rotate(turn, Image.BICUBIC, expand=True)
    if light != 1.0:
        alpha = piece.getchannel('A'); piece = ImageEnhance.Brightness(piece.convert('RGB')).enhance(light).convert('RGBA'); piece.putalpha(alpha)
    onto.alpha_composite(piece, (max(0, min(onto.width - 1, round(x - piece.width / 2))), max(0, round(y - piece.height if foot is True else y if foot is False else y - piece.height / 2)))) if x - piece.width / 2 >= 0 else onto.alpha_composite(piece.crop((round(piece.width / 2 - x), 0, piece.width, piece.height)), (0, max(0, round(y - piece.height if foot is True else y if foot is False else y - piece.height / 2))))

def door(name, own):
    chance = random.Random(name)
    wide, high = (FINE * n for n in own['size'])
    line = soft([(x * wide, y * high) for x, y in own['hole']])
    short, ground = min(wide, high), max(own['hole'][0][1], own['hole'][-1][1]) * high
    hole = Image.new('L', (wide, high), 0); ImageDraw.Draw(hole).polygon(line, fill=255)

    # the plain rock around the hole: painted stone, darker towards the hole, with an ink line
    rim = Image.new('L', (wide, high), 0); pen = ImageDraw.Draw(rim)
    for x, y, _ in along(line, short * .02):
        r = short * (.10 + .03 * math.sin(x * .011 + y * .017) + .015 * math.sin(x * .031 - y * .023)); pen.ellipse((x - r, y - r, x + r, y + r), fill=255)
    rock = Image.open(ART / 'base-rock.webp').convert('RGB'); tile = round(short * .8); rock = rock.resize((tile, tile), Image.LANCZOS)
    stone = Image.new('RGB', (wide, high))
    for x in range(0, wide, tile):
        for y in range(0, high, tile): stone.paste(rock, (x, y))
    stone = ImageChops.multiply(stone, Image.new('RGB', (wide, high), tuple(own['tint'])))
    full = Image.new('RGBA', (wide, high)); outline = rim.filter(ImageFilter.MaxFilter(2 * round(short * .006) + 1))
    full.paste(INK, mask=outline); full.paste(stone, mask=rim)

    # the stones, from the top down, each over the one above it
    spots, gone, way_on = [], 0, along(line, short * .01)
    while gone < len(way_on): # large and small ones in no order, and here and there none: a wreath of equal stones looks laid by hand
        x, y, way = way_on[gone]; tall = short * own['big'] * chance.choice((.5, .62, .8, 1.05, 1.4, 1.75)); out = tall * chance.uniform(.10, .36)
        if chance.random() < .86: spots.append((y - math.cos(way) * out, x + math.sin(way) * out, tall))
        gone += max(4, round(tall * chance.uniform(.42, .74) / (short * .01)))
    for foot in (line[0], line[-1]): spots.append((foot[1] - short * .06, foot[0] + (short * .07 if foot is line[-1] else -short * .07), short * own['big'] * 1.7))
    for y, x, tall in sorted(spots):
        kind = chance.choice(own['ring'])
        put(full, kind, x, min(y + tall / 2, ground + tall * .22), tall * (.6 if kind == 'encounter/stone-flat' else 1), chance.uniform(-40, 40), True, chance.uniform(.82, 1.04), chance.random() < .5)

    # nothing of it lies in the hole but what reaches over its edge a little; the edge throws its shadow inwards
    inner = hole.filter(ImageFilter.MinFilter(2 * round(short * .012) + 1)).filter(ImageFilter.GaussianBlur(short * .003))
    alpha = full.getchannel('A'); full.putalpha(ImageChops.subtract(alpha, inner))
    dark = ImageChops.multiply(ImageChops.invert(hole.filter(ImageFilter.GaussianBlur(short * .045))), hole).point(lambda v: min(255, round(v * 1.25)))
    shade = Image.new('RGBA', (wide, high), (24, 16, 22, 0)); shade.putalpha(dark); shade.alpha_composite(full); full = shade

    for name_, x, y, tall, turn in own['hang']: put(full, name_, x * wide, y * high, tall * high, turn, False)
    for name_, x, y, tall, turn in own['stand']: put(full, name_, x * wide, min(y, 1) * high, tall * high, turn, True)
    small = full.resize(own['size'], Image.LANCZOS)
    small.save(OUT / f'door-{name}.webp', quality=82, method=6)
    # a little larger than the hole that is seen: the rim covers its edge
    cx, cy = (sum(p[k] for p in line) / len(line) for k in (0, 1))
    grown = [(cx + (x - cx) * 1.03, cy + (y - cy) * 1.03) for x, y, _ in along(line, short * .09)]
    return {'wide': own['size'][0], 'high': own['size'][1], 'ground': round(ground / high, 3), 'hole': [[round(100 * x / wide, 1), round(100 * y / high, 1)] for x, y in grown]}

HEAD = """// Made by scripts/build-entrances.py: the painted openings of the home's caverns, public/art/base/door-<id>.webp. wide, high: of the picture, px;
// ground: where one steps in, as a share of its height; hole: the opening as points [x, y] in percent of the picture.
export const ENTRANCES = """

if __name__ == '__main__':
    known = json.loads(DATA.read_text('utf8').split('ENTRANCES = ')[1].rstrip(';\n')) if DATA.exists() else {}
    for one in sys.argv[1:] or DOORS:
        known[one] = door(one, DOORS[one])
        print(one, (OUT / f'door-{one}.webp').stat().st_size)
    DATA.write_text(HEAD + json.dumps({key: known[key] for key in DOORS if key in known}, separators=(',', ':')).replace('},"', '},\n"') + ';\n', 'utf8', newline='\n')
