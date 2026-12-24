"""The five glitter crystals (public/art/things/crystal-1 to -5): cut faces with light in them, no black contour. And the crystal clusters of the
adventure lose the flecks that cutting them out once left in them.
  python scripts/draw-crystals.py
"""
import math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public/art'
FINE, SIZE = 5, (96, 176)
COLOURS = {1: (92, 190, 226), 2: (226, 122, 152), 3: (158, 112, 214), 4: (112, 188, 124), 5: (228, 176, 72)}
# the corners, in shares of the picture: every crystal is cut a little differently
def corners(chance):
    lean, low = chance.uniform(-.05, .05), chance.uniform(.27, .36)
    top = (.5 + lean, .015)
    left, mid, more, right = (.10, low + chance.uniform(-.02, .05)), (.37 + lean, low + .07), (.70 + lean, low + .05), (.90, low - chance.uniform(0, .05))
    feet = (.17, .94), (.40, .985), (.68, .98), (.84, .93)
    return top, (left, mid, more, right), feet

def mix(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))

def crystal(n, colour):
    chance = random.Random(n * 7); wide, high = (FINE * s for s in SIZE); top, row, feet = corners(chance)
    at = lambda p: (p[0] * wide, p[1] * high)
    light, deep = mix(colour, (255, 255, 255), .72), mix(colour, (30, 24, 66), .52)
    out = Image.new('RGBA', (wide, high))
    faces = [([row[0], row[1], feet[1], feet[0]], .50, .95), ([row[1], row[2], feet[2], feet[1]], .06, .62), ([row[2], row[3], feet[3], feet[2]], .42, 1.0),
             ([top, row[1], row[0]], .30, .46), ([top, row[2], row[1]], .0, .16), ([top, row[3], row[2]], .22, .52)] # corners, how deep its colour is above and below
    ys = np.linspace(0, 1, high)[:, None]; xs = np.linspace(0, 1, wide)[None, :]
    for points, above, below in faces:
        mask = Image.new('L', (wide, high)); ImageDraw.Draw(mask).polygon([at(p) for p in points], fill=255)
        y0, y1 = min(p[1] for p in points), max(p[1] for p in points); t = np.clip((ys - y0) / (y1 - y0), 0, 1) ** 1.2
        streak = .10 * np.sin((xs * 9 + ys * 3.1 + chance.random() * 6) * 2.2) * (1 - t) + .05 * np.sin((xs * 23 - ys * 7) * 2)
        depth = np.clip(above + (below - above) * t + streak, 0, 1)[..., None]
        tone = np.where(depth < .5, np.array(light) + (np.array(colour) - np.array(light)) * depth * 2, np.array(colour) + (np.array(deep) - np.array(colour)) * (depth * 2 - 1))
        out.paste(Image.fromarray(np.broadcast_to(tone, (high, wide, 3)).clip(0, 255).astype('uint8')), mask=mask)
    whole = [at(p) for p in (top, row[3], feet[3], feet[2], feet[1], feet[0], row[0])]
    inside = Image.new('L', (wide, high)); ImageDraw.Draw(inside).polygon(whole, fill=255)
    # light that has got into it: a glow low in the middle, and the veils one sees in rock crystal
    glow = Image.new('L', (wide, high)); pen = ImageDraw.Draw(glow)
    pen.ellipse((wide * .28, high * .60, wide * .74, high * .92), fill=150)
    for _ in range(4):
        x, y, a = chance.uniform(.3, .7) * wide, chance.uniform(.4, .85) * high, chance.uniform(-.5, .1); long = chance.uniform(.10, .22) * high
        pen.line((x, y, x + math.cos(a - 1) * long, y + math.sin(a - 1) * long), fill=90, width=FINE * 3)
    glow = Image.composite(glow.filter(ImageFilter.GaussianBlur(FINE * 5)), Image.new('L', glow.size), inside)
    out = Image.composite(Image.new('RGBA', out.size, (*mix(light, (255, 255, 255), .4), 255)), out, glow.point(lambda v: round(v * .75)))
    # the edges between the faces catch light; the outer one is a thin line of its own deep colour
    lines = Image.new('RGBA', out.size); pen = ImageDraw.Draw(lines); white = (*mix(light, (255, 255, 255), .6), 215)
    for a, b in ((row[1], feet[1]), (row[2], feet[2]), (top, row[1]), (top, row[2]), (row[0], row[1]), (row[1], row[2]), (row[2], row[3])): pen.line((*at(a), *at(b)), fill=white, width=round(FINE * .8))
    pen.line([*whole, whole[0]], fill=(*mix(deep, (30, 24, 50), .25), 235), width=round(FINE * 1.3), joint='curve')
    for x, y, r in ((.46 + chance.uniform(-.06, .1), .40, .05), (.24, .52, .025)): # two glints
        for w, h in ((r * 2.6, r * .28), (r * .5, r * 1.5)): pen.ellipse(((x - w / 2) * wide, (y - h / 2) * high, (x + w / 2) * wide, (y + h / 2) * high), fill=(255, 255, 255, 235))
    out.alpha_composite(lines.filter(ImageFilter.GaussianBlur(FINE * .22)))
    out.resize(SIZE, Image.LANCZOS).save(ART / f'things/crystal-{n}.webp', quality=88, method=6)

def mend(name):
    """Small holes inside the picture, and what was left of the ground in them, get the colour around them."""
    file = ART / f'{name}.webp'; picture = np.asarray(Image.open(file).convert('RGBA')).astype(float); high, wide, _ = picture.shape
    solid = picture[..., 3] > 200
    outside = Image.new('L', (wide + 2, high + 2), 255); outside.paste(Image.fromarray((~solid * 255).astype('uint8')), (1, 1)); ImageDraw.floodfill(outside, (0, 0), 128)
    hole = np.asarray(outside)[1:-1, 1:-1] == 255
    r, g, b = (picture[..., k] for k in range(3)); crystal = np.zeros_like(solid); rows = np.arange(high)[:, None] < high * .66
    dull = solid & rows & (np.max(picture[..., :3], -1) - np.min(picture[..., :3], -1) < 46) & (np.max(picture[..., :3], -1) < 200) # grey or brown among the coloured faces
    spoiled = np.asarray(Image.fromarray(((hole | dull) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    spoiled &= solid | hole
    good, colour = (solid & ~spoiled).astype(float), picture[..., :3].copy()
    colour[spoiled] = 0
    while spoiled.any() and good.any(): # from the rim inwards
        near = np.zeros_like(good); sums = np.zeros_like(colour)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                near += np.roll(good, (dy, dx), (0, 1)); sums += np.roll(colour * good[..., None], (dy, dx), (0, 1))
        now = spoiled & (near > 0)
        if not now.any(): break
        colour[now] = sums[now] / near[now][:, None]; good[now] = 1; spoiled = spoiled & ~now
    picture[..., :3] = colour; picture[..., 3] = np.where(hole, 255, picture[..., 3])
    Image.fromarray(picture.clip(0, 255).astype('uint8')).save(file, quality=88, method=6)

if __name__ == '__main__':
    for n, colour in COLOURS.items(): crystal(n, colour)
    for name in ('adventure/cave-crystal-blue', 'adventure/cave-crystal-violet'): mend(name)
