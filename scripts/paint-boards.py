"""Puzzle boards that are places (public/art/boards/): the floor of an old temple with slabs that can be lifted out, stepping stones in water.

  python scripts/paint-boards.py   -> floor-5, floor-6, slab-1 .. slab-4, slab-pick, slab-good, step-1 .. step-5 (also -on, -good, -deep), step-goal .webp
A stepping stone lies in the middle of a square picture, with the rings it makes in the water; every one keeps its shape in each state.
The floor is a square of (n + 2) x (n + 2) equal cells. The n x n in the middle are hollows for the slabs (130 of the
136 px of a cell); the ring around them is what is left of the old paving; it may run out of the screen.
"""
import math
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


STEP, FOOT = 176, 132  # px of the picture of a stepping stone and about of the stone in it
WET = np.array([38, 66, 76], np.float32)
DRY = {'': (196, 192, 178), '-on': (226, 190, 116), '-good': stones.MOSS}


def ring_of(edge, by):
    """The shape, larger by so many px on every side."""
    middle = STEP / 2
    return [(middle + (x - middle) * (1 + by / (FOOT / 2)), middle + (y - middle) * (1 + by / (FOOT / 2))) for x, y in edge]


def stepping_stone(seed):
    """The four states of one stone: dry, trodden (warm light), right (moss), and under water."""
    rng, middle = np.random.default_rng(seed), STEP / 2
    waves = [(n, rng.random() * math.tau, big) for n, big in ((2, 0.045), (3, 0.04), (5, 0.018), (9, 0.007))]
    edge = []
    for turn in np.linspace(0, math.tau, 120, endpoint=False):
        square = (abs(np.cos(turn)) ** 3.4 + abs(np.sin(turn)) ** 3.4) ** (-1 / 3.4)  # between a circle and a square: room for the writing
        r = FOOT / 2 * 0.93 * square * (1 + sum(big * np.sin(n * turn + phase) for n, phase, big in waves))
        edge.append((middle + r * np.cos(turn), middle + r * np.sin(turn)))
    size = (STEP, STEP)
    below = [(x, y + 7) for x, y in ring_of(edge, 5)]
    foot = np.asarray(stones.filled(size, below).filter(ImageFilter.GaussianBlur(3)), np.float32) / 255  # the part of the stone below the water
    rings = np.zeros((STEP, STEP), np.float32)
    for by, strong in ((7, 0.85), (14, 0.4)):
        line = Image.new('L', (STEP * 3, STEP * 3), 0)
        points = [(x * 3, (y + 3) * 3) for x, y in ring_of(edge, by)]
        ImageDraw.Draw(line).line(points + points[:2], fill=255, width=6 if by < 10 else 5, joint='curve')
        broken = np.clip(0.5 + 1.9 * stones.patches(rng, size, 7), 0, 1)  # not a drawn circle: it opens here and there
        rings = np.maximum(rings, np.asarray(line.resize(size, Image.LANCZOS), np.float32) / 255 * broken * strong)
    water = np.dstack([WET * (1 - rings[..., None]) + np.array([214, 232, 230]) * rings[..., None], np.maximum(foot * 0.72, rings) * 255])
    water = Image.fromarray(np.clip(water, 0, 255).astype(np.uint8))
    out = {}
    for state, colour in DRY.items():
        dry = stones.stone(seed, size, colour, 0, 9, 0, 3, 0, 0.3, edge)
        out[state] = Image.alpha_composite(water, dry)
    under = np.asarray(out[''].filter(ImageFilter.GaussianBlur(1.6)), np.float32)
    grey = under[..., :3].mean(2, keepdims=True) / 255
    shape = np.asarray(stones.filled(size, edge).filter(ImageFilter.GaussianBlur(2.5)), np.float32)[..., None]
    out['-deep'] = Image.fromarray(np.dstack([WET * (1 + 0.85 * grey), shape * 0.8]).astype(np.uint8))
    return out


def wreath(seed):
    """Small water flowers and leaves around a stone: here the way ends."""
    rng, middle = np.random.default_rng(seed), STEP / 2
    big = Image.new('RGBA', (STEP * 4, STEP * 4))
    pen, ink = ImageDraw.Draw(big), (52, 42, 34, 255)
    for k in range(15):
        turn = k / 15 * math.tau + rng.uniform(-0.09, 0.09)
        square = (abs(np.cos(turn)) ** 3.4 + abs(np.sin(turn)) ** 3.4) ** (-1 / 3.4)
        x, y = (middle + (FOOT / 2 + 8) * square * way(turn) for way in (np.cos, np.sin))
        x, y = np.clip([x, y], 13, STEP - 13) * 4
        if k % 3:  # a round leaf with its notch
            r, green, cut = rng.uniform(8, 10.5) * 4, tuple(int(c * rng.uniform(0.9, 1.1)) for c in (112, 140, 84)), rng.uniform(0, 360)
            pen.pieslice([x - r, y - r, x + r, y + r], cut, cut + 322, fill=green, outline=ink, width=6)
        else:
            for ray in range(7):
                a = ray / 7 * math.tau + turn
                px, py, r = x + np.cos(a) * 22, y + np.sin(a) * 22, 15
                pen.ellipse([px - r, py - r, px + r, py + r], fill=(240, 226, 214, 255), outline=ink, width=4)
            pen.ellipse([x - 15, y - 15, x + 15, y + 15], fill=(222, 184, 98, 255), outline=ink, width=4)
    return big.resize((STEP, STEP), Image.LANCZOS)


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    pictures = {
        'floor-5': floor(5, 3), 'floor-6': floor(6, 4),
        'slab-1': slab(61, SAND), 'slab-2': slab(62, GREY, 'frame', 0), 'slab-3': slab(63, WARM, 'corners', 0), 'slab-4': slab(64, CLAY, None, 2, 0.5),
        'slab-pick': slab(65, (222, 188, 116), 'frame', 0, 0), 'slab-good': slab(66, stones.MOSS, 'frame', 0, 0.4),
    }
    pictures |= {f'step-{n}{state}': picture for n in range(1, 6) for state, picture in stepping_stone(80 + n).items()} | {'step-goal': wreath(90)}
    for name, picture in pictures.items():
        picture.save(OUT / f'{name}.webp', quality=84, method=6)
        print(name, picture.size, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')
