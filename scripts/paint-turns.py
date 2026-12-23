# Repairs the dragons seen from the front, from half behind and from behind (public/art/dragons/turns/): what their other
# pictures have and these were painted without, and what was left over from cutting. Figures and heads stay where they are.
# The fourth cell (closed eyes) is repaired here as well. Reads turns/ and worn/flower.webp.
# Run by hand after cut-turns.py and paint-lids.py: python scripts/paint-turns.py [species ...]
# The first run keeps each strip as it was in scripts/turned/; every run starts from there. After cutting a species anew
# delete its file there.
import sys
from importlib.machinery import SourceFileLoader
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
poses = SourceFileLoader('paint_asleep', str(ROOT / 'scripts/paint-asleep.py')).load_module()
cut, inside, tidy = poses.cut, poses.inside, poses.tidy
CELL, SHUT = 320, 960  # px of a cell: front, halfBack, back, front with closed eyes; where the last one starts
INK = (24, 20, 18)

def laid(piece, hold, at, turn=0, size=1):
    return poses.laid(piece, hold, at, turn, size, onto=(4 * CELL, CELL))

def on(strip, *pieces):
    for piece in pieces: strip.alpha_composite(piece)
    return strip

def line(strip, points, width=2.2):
    fine = Image.new('L', (strip.width * 4, strip.height * 4))
    ImageDraw.Draw(fine).line([(x * 4, y * 4) for x, y in points], fill=255, width=round(width * 4), joint='curve')
    strip.paste((*INK, 255), (0, 0), fine.resize(strip.size, Image.BOX))
    return strip

def longer(strip, whole, top, end, sides, narrow):
    """The tail goes on from its row `top` down to `end`, there `narrow` times as wide. whole: the picture that row is taken from."""
    left, right = sides
    row, middle, out = np.asarray(whole)[top].astype(np.float32), (left + right) / 2, np.asarray(strip).copy()
    xs = np.arange(left, right + 1)
    for y in range(top, end):
        wide = 1 - (1 - narrow) * (y - top) / (end - top)
        for k in range(4): out[y, xs, k] = np.maximum(out[y, xs, k] if k == 3 else 0, np.interp(middle + (xs - middle) / wide, xs, row[xs, k], 0, 0))
    return Image.fromarray(out)

def recoloured(strip, outline, wanted, colour):
    """Pixels inside the outline that `wanted` picks get `colour` of theirs."""
    pixels = np.asarray(strip).astype(np.float32).copy()
    share = (np.asarray(inside(outline, strip.size)) / 255.0 * wanted(pixels))[..., None]
    pixels[..., :3] += (colour(pixels) - pixels[..., :3]) * share
    return Image.fromarray(pixels.clip(0, 255).astype(np.uint8))

def kaktuskralle(strip):
    flower = Image.open(ROOT / 'public/art/dragons/worn/flower.webp').convert('RGBA').crop(FLOWER)
    whole = Image.new('RGBA', strip.size)
    whole.paste(flower, (0, 0))
    middle = (flower.width / 2, flower.height / 2)
    return on(strip, *(laid(whole, middle, (x + 129, 58), -14, 33 / flower.width) for x in (0, SHUT)))

def blattwedel(strip):
    pale = lambda p: np.clip((p[..., 2] - 120) / 50, 0, 1)
    green = lambda p: np.array([122, 146, 84], np.float32)
    strip = tidy(tidy(strip, [(426, 76), (437, 76), (435.5, 88), (438, 99), (426, 99)]), [(831, 80), (840, 80), (840, 98), (831, 98)])
    strip = recoloured(strip, [(434, 78), (450, 78), (450, 116), (434, 116)], pale, green)
    strip = recoloured(strip, [(818, 78), (832, 78), (832, 118), (818, 118)], pale, green)
    return line(line(strip, [(438.5, 77), (437, 87), (439, 98), (444, 111)]), [(829, 77), (830.2, 88), (827.5, 101), (821.5, 113)])

def seerosenschweif(strip):
    pixels = np.asarray(strip).astype(np.float32).copy()
    pink = np.clip((np.minimum(pixels[..., 0], pixels[..., 2]) - pixels[..., 1] - 12) / 25, 0, 1)
    where = sum(np.asarray(inside([(x + a, b), (x + c, b), (x + c, d), (x + a, d)], strip.size)) / 255.0 for x in (0, SHUT) for a, b, c, d in ((190, 175, 203, 200), (164, 234, 184, 258)))
    pixels[..., 3] *= 1 - pink * where
    strip = Image.fromarray(pixels.astype(np.uint8))
    lily = cut(strip, [(478, 40), (570, 40), (570, 102), (536, 98), (530, 90), (526, 87), (521, 91), (516, 99), (478, 102)])
    # the tail goes on straight down to the lily instead of ending in a point beside the foot
    strip = longer(tidy(strip, [(788, 252), (815, 252), (806, 270), (792, 292), (778, 292), (779, 284), (781.5, 279.5), (784.5, 274), (786.3, 268), (787, 258)]), strip, 252, 292, (789, 810), 0.7)
    return on(strip, laid(lily, (526, 91), (799, 307), 6, 0.66))

def farnfluegel(strip):
    fern = cut(strip, [(530, 54), (586, 54), (586, 100), (570, 102), (565, 98), (559, 99), (555, 104), (530, 106)])
    strip = tidy(strip, [(538, 174), (562, 174), (571, 181), (575, 190), (575.5, 201), (573, 207), (562, 211), (538, 211)])
    strip = line(strip, [(569, 177), (574.5, 188), (576.5, 199), (574, 207)], 2)
    return on(strip, laid(fern, (563, 97), (800, 286), 165, 0.74))

def sonnenschuppe(strip):
    horn = cut(strip, [(815, 71), (821, 62), (829, 59), (834, 48), (839, 42), (847, 44), (846, 62), (840, 76), (831, 86), (824, 80)])
    strip = tidy(strip, [(419, 53), (428.5, 53), (431, 69), (424, 72), (419, 68)])  # a yellow spike that would show beside the horn
    other = ImageOps.mirror(horn)  # x becomes 1280 - x
    return on(strip, laid(other, (480, 80), (800, 80)), laid(horn, (800, 80), (471, 80)), laid(other, (480, 80), (471, 80)))

def felsenpurzel(strip):
    grey = lambda p: np.clip((42 - (p[..., 0] - p[..., 2])) / 22, 0, 1)
    def brown(p):
        light = p[..., :3] @ np.array([0.3, 0.59, 0.11], np.float32)
        return np.dstack([np.interp(light, (0, 40, 112, 160, 235), tones) for tones in ((8, 48, 146, 190, 232), (6, 24, 76, 122, 178), (6, 18, 58, 104, 158))])
    wings = [[(x + a, b) for a, b in side] for x in (0, SHUT) for side in ([(20, 90), (118, 90), (126, 112), (146, 126), (146, 162), (100, 178), (20, 178)], [(202, 90), (300, 90), (300, 178), (222, 178), (174, 162), (174, 126), (195, 112)])]
    for outline in (*wings, [(655, 90), (770, 90), (784, 118), (787, 140), (785, 158), (772, 164), (768, 178), (655, 178)], [(950, 90), (830, 90), (814, 118), (810, 140), (812, 158), (826, 164), (830, 178), (950, 178)]):
        strip = recoloured(strip, outline, grey, brown)
    return strip

REPAIRS = {repair.__name__: repair for repair in (kaktuskralle, blattwedel, seerosenschweif, farnfluegel, sonnenschuppe, felsenpurzel)}
FLOWER = (0, 0, 57, 55)  # the picture from the side in worn/flower.webp (dragonDressing.js)

def paint(species):
    path, kept = ROOT / f'public/art/dragons/turns/{species}.webp', ROOT / f'scripts/turned/{species}.webp'
    if not kept.exists():
        kept.parent.mkdir(exist_ok=True)
        Image.open(path).convert('RGBA').save(kept, quality=95, method=6)
    REPAIRS[species](Image.open(kept).convert('RGBA')).save(path, quality=88, alpha_quality=95, method=6)
    return species, path.stat().st_size

if __name__ == '__main__':
    with Pool(4) as pool:
        for done in pool.imap(paint, sys.argv[1:] or REPAIRS): print(*done)
