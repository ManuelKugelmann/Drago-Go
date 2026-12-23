"""Puzzle boards that are places: the floor of an old temple with slabs that can be lifted out (public/art/boards/).

  python scripts/paint-boards.py   -> floor-5, floor-6, slab-1 .. slab-4, slab-pick, slab-good .webp
The floor is a square of (n + 2) x (n + 2) equal cells. The n x n in the middle are hollows for the slabs (130 of the
136 px of a cell); the ring around them is what is left of the old paving; it may run out of the screen.
"""
from importlib import import_module
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

stones = import_module('paint-stones')
OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
CELL, SLAB = 136, 130  # px of a cell and of the slab in it
SAND, GREY, WARM, CLAY = (212, 200, 174), (200, 195, 180), (208, 192, 160), (204, 184, 158)
EARTH, MOSS = np.array([74, 60, 47], np.float32), np.array([104, 118, 66], np.float32)


def carved(picture, kind):
    """A worn groove: a dark line, and below and to the right of it a light one. It keeps clear of the middle, where the writing stands."""
    w, h = picture.size
    drawn = Image.new('L', (w * 3, h * 3), 0)
    pen, near, far = ImageDraw.Draw(drawn), 0.095, 0.875
    if kind == 'frame':
        pen.rounded_rectangle([w * 3 * near, h * 3 * near, w * 3 * far, h * 3 * far], 16, outline=255, width=6)
    if kind == 'corners':
        for x in (near, far):
            for y in (near, far):
                pen.arc([w * 3 * (x - 0.13), h * 3 * (y - 0.13), w * 3 * (x + 0.13), h * 3 * (y + 0.13)], *((0, 90) if x < 0.5 and y < 0.5 else (90, 180) if y < 0.5 else (270, 360) if x < 0.5 else (180, 270)), fill=255, width=7)
    line = drawn.resize((w, h), Image.LANCZOS)
    worn = Image.fromarray(np.uint8(np.clip(0.6 + 0.5 * stones.patches(np.random.default_rng(5), (w, h), 5), 0.1, 1) * 255))
    line = ImageChops.multiply(line, worn)
    paint = np.asarray(picture.convert('RGB'), np.float32)
    dark, light = (np.asarray(each, np.float32)[..., None] / 255 for each in (line, ImageChops.offset(line, 2, 2)))
    paint = paint * (1 - 0.34 * dark) + (255 - paint) * 0.3 * light * (1 - dark)
    out = Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8))
    out.putalpha(picture.getchannel('A'))
    return out


def slab(seed, colour, kind=None, cracks=1, lichen=0.25, corner=11, rough=1.3):
    return carved(stones.stone(seed, (SLAB, SLAB), colour, corner, 7, rough, 3, cracks, lichen), kind)


def moss(rng, size, lines):
    """How much moss there is, 0 .. 1: in cushions along the joints."""
    field = Image.new('L', size, 0)
    pen = ImageDraw.Draw(field)
    for x, y in lines:
        r = rng.uniform(3, 9)
        pen.ellipse((x - r, y - r, x + r, y + r), fill=255)
    return np.asarray(field.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255


def floor(n, seed):
    rng, cells = np.random.default_rng(seed), n + 2
    size = (cells * CELL, cells * CELL)
    wide = size[0]
    grain = 0.11 * stones.patches(rng, size, cells * 3) + 0.1 * stones.patches(rng, size, cells * 14) + 0.07 * (rng.random((wide, wide)).astype(np.float32) - 0.5)
    paint = EARTH * (1 + grain[..., None])
    # hollows: the walls at the top and at the left throw a shadow, the ones at the bottom and at the right catch light
    y, x = np.mgrid[0:wide, 0:wide].astype(np.float32)
    inner = (x > CELL) & (x < wide - CELL) & (y > CELL) & (y < wide - CELL)
    edge = (CELL - SLAB) / 2
    left, top = x % CELL - edge, y % CELL - edge
    deep = np.clip(1 - np.minimum(left, top) / 16, 0, 1) * inner
    catch = np.clip(1 - (SLAB - np.maximum(left, top)) / 5, 0, 1) * inner
    joint = ((np.minimum(left, top) < 0) | (np.maximum(left, top) > SLAB)) & inner
    paint = paint * (1 - 0.45 * deep[..., None]) * (1 + 0.35 * catch[..., None])
    paint = np.where(joint[..., None], np.array([112, 98, 78], np.float32) * (1 + grain[..., None]), paint)
    # moss sits where the joints cross, more of it towards the rim
    spots = []
    for a in range(1, n + 2):
        for b in range(1, n + 2):
            for _ in range(int(rng.integers(0, 4)) + 3 * (a in (1, n + 1) or b in (1, n + 1))):
                along = rng.normal(0, 24)
                spots.append((a * CELL + along, b * CELL + rng.normal(0, 1.2)) if rng.random() < 0.5 else (a * CELL + rng.normal(0, 1.2), b * CELL + along))
    grown = moss(rng, size, spots)
    green = MOSS * (1 + 2.2 * grain[..., None] + 0.22 * stones.patches(rng, size, cells * 9)[..., None])
    paint = paint * (1 - grown[..., None]) + green * grown[..., None]
    picture = Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8)).convert('RGBA')
    # around the board: trodden earth that runs out unevenly, on it what is left of the old paving, darker than what is played with
    out = np.maximum(np.maximum(CELL - x, x - wide + CELL), np.maximum(CELL - y, y - wide + CELL)) / CELL  # cells away from the board
    earth = np.clip((0.5 + 0.34 * stones.patches(rng, size, cells * 2) - out) * 4, 0, 1)
    alpha = Image.fromarray(np.uint8(earth * 255))
    ring = [(a, b) for a in range(cells) for b in range(cells) if a in (0, cells - 1) or b in (0, cells - 1)]
    for k, (a, b) in enumerate(ring):
        if rng.random() < (0.55 if a in (0, cells - 1) and b in (0, cells - 1) else 0.2): continue
        long, high = (round(SLAB * rng.uniform(0.66, 0.96)) for _ in range(2))
        old = stones.stone(seed * 100 + k, (long, high), [c * rng.uniform(0.56, 0.66) for c in (SAND, GREY, CLAY)[k % 3]], 17, 6, 3.4, 3, 2, 0.9).rotate(rng.uniform(-9, 9), Image.BICUBIC, expand=True)
        # close to the board, with a little chance along it
        put = lambda at, length: CELL - length - 4 if at == 0 else wide - CELL + 4 if at == cells - 1 else round(at * CELL + (CELL - length) / 2 + rng.uniform(-9, 9))
        place = (max(0, put(a, old.width) - int(rng.integers(0, 9)) * (a == 0)), max(0, put(b, old.height) - int(rng.integers(0, 9)) * (b == 0)))
        shade = Image.new('L', size, 0)
        shade.paste(150, (place[0] + 4, place[1] + 6), old.getchannel('A'))
        shade = shade.filter(ImageFilter.GaussianBlur(4))
        picture = Image.composite(Image.new('RGBA', size, (30, 24, 20, 255)), picture, shade)
        alpha = ImageChops.lighter(alpha, shade)
        picture.paste(old, place, old)
        alpha.paste(255, place, old.getchannel('A'))
    picture.putalpha(alpha)
    return picture


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    pictures = {
        'floor-5': floor(5, 3), 'floor-6': floor(6, 4),
        'slab-1': slab(61, SAND), 'slab-2': slab(62, GREY, 'frame', 0), 'slab-3': slab(63, WARM, 'corners', 0), 'slab-4': slab(64, CLAY, None, 2, 0.5),
        'slab-pick': slab(65, (222, 188, 116), 'frame', 0, 0), 'slab-good': slab(66, stones.MOSS, 'frame', 0, 0.4),
    }
    for name, picture in pictures.items():
        picture.save(OUT / f'{name}.webp', quality=84, method=6)
        print(name, picture.size, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')
