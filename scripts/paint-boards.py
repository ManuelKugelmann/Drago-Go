"""Puzzle boards that are places (public/art/boards/): the floor of an old temple with slabs that can be lifted out, stepping stones in water.

  python scripts/paint-boards.py   -> floor-5, floor-6, slab-1 .. slab-4, slab-pick, slab-good, step-1 .. step-5, step-goal .webp
A stepping stone lies in the middle of a square picture, with the rings it makes in the water; every one keeps its shape in each state.
The floor holds n x n hollows for the slabs, which lie in arches (src/games/gems/arches.js says where; node is asked for it), 130 of the
136 px of a cell each; around them runs one cell of trodden earth that fades out, it may run out of the screen.
"""
import json
import math
import subprocess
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


def arches(n):
    """Where the slabs of a board lie, and how much room it takes, as the game has it."""
    ask = f"import('./src/games/gems/arches.js').then((m) => console.log(JSON.stringify([m.roomOf({n}), Array.from({{ length: {n * n} }}, (_, cell) => m.placeOf(cell, {n}))])))"
    return json.loads(subprocess.run(['node', '-e', ask], cwd=OUT.parents[2], capture_output=True, check=True, text=True).stdout)


def floor(n, seed):
    rng, (room, places) = np.random.default_rng(seed), arches(n)
    wide, high = (round((room[side] + 2) * CELL) for side in ('wide', 'high'))
    size, cells = (wide, high), n + 2
    grain = 0.11 * stones.patches(rng, size, cells * 3) + 0.1 * stones.patches(rng, size, cells * 14) + 0.07 * (rng.random((high, wide)).astype(np.float32) - 0.5)
    paint = EARTH * (1 + grain[..., None])
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    # hollows: the walls at the top and at the left throw a shadow, the ones at the bottom and at the right catch light
    inside = np.full((high, wide), -1e3, np.float32)  # px inside of the nearest hollow, below 0 in a joint
    deep, catch, spots = np.zeros_like(inside), np.zeros_like(inside), []
    for place in places:
        turn = math.radians(place['tilt'])
        dx, dy = x - (place['x'] + 1.5) * CELL, y - (place['y'] + 1.5) * CELL
        u, v = dx * math.cos(turn) + dy * math.sin(turn), dy * math.cos(turn) - dx * math.sin(turn)
        near = SLAB / 2 - np.maximum(abs(u), abs(v))
        inside = np.maximum(inside, near)
        here = near > 0
        deep = np.where(here, np.clip(1 - (SLAB / 2 + np.minimum(u, v)) / 16, 0, 1), deep)
        catch = np.where(here, np.clip(1 - (SLAB / 2 - np.maximum(u, v)) / 5, 0, 1), catch)
        rim = place['x'] < 0.5 or place['x'] > n - 1.5 or place['y'] < 0.7 or place['y'] > n - 1.5
        for _ in range(int(rng.integers(1, 5)) + 3 * rim):  # moss sits where the joints cross, more of it towards the rim
            a, b = rng.choice([-1, 1], 2) * CELL / 2
            a, b = (a + rng.normal(0, 24), b + rng.normal(0, 1.2)) if rng.random() < 0.5 else (a + rng.normal(0, 1.2), b + rng.normal(0, 24))
            spots.append(((place['x'] + 1.5) * CELL + a * math.cos(turn) - b * math.sin(turn), (place['y'] + 1.5) * CELL + a * math.sin(turn) + b * math.cos(turn)))
    paint = paint * (1 - 0.45 * deep[..., None]) * (1 + 0.35 * catch[..., None])
    joint = np.clip(1 - inside, 0, 1) * np.clip(1.6 + inside / 9, 0, 1)
    paint = paint * (1 - joint[..., None]) + np.array([112, 98, 78], np.float32) * (1 + grain[..., None]) * joint[..., None]
    grown = moss(rng, size, spots)
    green = MOSS * (1 + 2.2 * grain[..., None] + 0.22 * stones.patches(rng, size, cells * 9)[..., None])
    paint = paint * (1 - grown[..., None]) + green * grown[..., None]
    picture = Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8)).convert('RGBA')
    # around the board: trodden earth that runs out unevenly into the ground of the game (public/art/ground-temple.webp)
    out = np.clip(-inside / CELL, 0, None)  # cells away from the slabs
    earth = np.clip((0.42 + 0.3 * stones.patches(rng, size, cells * 2) - out) * 2.6, 0, 1)
    picture.putalpha(Image.fromarray(np.uint8(np.where(out <= 0.06, 1, earth) * 255)))
    return picture.resize((round(wide * 0.75), round(high * 0.75)), Image.LANCZOS)  # earth and moss: soft enough, and the slabs cover most of it


UNIT = 1.75  # px of a unit: a stone is 176 units wide with its water, on a large screen it is shown about 300 px wide
STEP, FOOT = round(176 * UNIT), 132 * UNIT  # px of the picture of a stepping stone and about of the stone in it
WET = np.array([38, 66, 76], np.float32)
DRY = (196, 192, 178)


def ring_of(edge, by):
    """The shape, larger by so many px on every side."""
    middle = STEP / 2
    return [(middle + (x - middle) * (1 + by / (FOOT / 2)), middle + (y - middle) * (1 + by / (FOOT / 2))) for x, y in edge]


def stepping_stone(seed):
    """One stone, dry. Trodden, right and under water are colours of this one picture, added while it is drawn (src/games/path/path.css)."""
    rng, middle = np.random.default_rng(seed), STEP / 2
    waves = [(n, rng.random() * math.tau, big) for n, big in ((2, 0.045), (3, 0.04), (5, 0.018), (9, 0.007))]
    edge = []
    for turn in np.linspace(0, math.tau, 120, endpoint=False):
        square = (abs(np.cos(turn)) ** 3.4 + abs(np.sin(turn)) ** 3.4) ** (-1 / 3.4)  # between a circle and a square: room for the writing
        r = FOOT / 2 * 0.93 * square * (1 + sum(big * np.sin(n * turn + phase) for n, phase, big in waves))
        edge.append((middle + r * np.cos(turn), middle + r * np.sin(turn)))
    size = (STEP, STEP)
    below = [(x, y + 7 * UNIT) for x, y in ring_of(edge, 5 * UNIT)]
    foot = np.asarray(stones.filled(size, below).filter(ImageFilter.GaussianBlur(3 * UNIT)), np.float32) / 255  # the part of the stone below the water
    rings = np.zeros((STEP, STEP), np.float32)
    for by, strong in ((7, 0.85), (14, 0.4)):
        line = Image.new('L', (STEP * 3, STEP * 3), 0)
        points = [(x * 3, (y + 3 * UNIT) * 3) for x, y in ring_of(edge, by * UNIT)]
        ImageDraw.Draw(line).line(points + points[:2], fill=255, width=round((6 if by < 10 else 5) * UNIT), joint='curve')
        broken = np.clip(0.5 + 1.9 * stones.patches(rng, size, 7), 0, 1)  # not a drawn circle: it opens here and there
        rings = np.maximum(rings, np.asarray(line.resize(size, Image.LANCZOS), np.float32) / 255 * broken * strong)
    water = np.dstack([WET * (1 - rings[..., None]) + np.array([214, 232, 230]) * rings[..., None], np.maximum(foot * 0.72, rings) * 255])
    water = Image.fromarray(np.clip(water, 0, 255).astype(np.uint8))
    return Image.alpha_composite(water, stones.stone(seed, size, DRY, 0, 9 * UNIT, 0, 3, 0, 0.3, edge))


def wreath(seed):
    """Small water flowers and leaves around a stone: here the way ends."""
    rng, middle = np.random.default_rng(seed), STEP / 2
    big = Image.new('RGBA', (STEP * 4, STEP * 4))
    pen, px = ImageDraw.Draw(big), 4 * UNIT  # one unit in the large picture
    for k in range(15):
        turn = k / 15 * math.tau + rng.uniform(-0.09, 0.09)
        square = (abs(np.cos(turn)) ** 3.4 + abs(np.sin(turn)) ** 3.4) ** (-1 / 3.4)
        x, y = (middle + (FOOT / 2 + 8 * UNIT) * square * way(turn) for way in (np.cos, np.sin))
        x, y = np.clip([x, y], 13 * UNIT, STEP - 13 * UNIT) * 4
        if k % 3:  # a round leaf with its notch
            r, green, cut = rng.uniform(8, 10.5) * px, tuple(int(c * rng.uniform(0.9, 1.1)) for c in (112, 140, 84)), rng.uniform(0, 360)
            pen.pieslice([x - r, y - r, x + r, y + r], cut, cut + 322, fill=green, outline=(62, 78, 46), width=round(0.9 * px))
        else:
            for ray in range(7):
                a = ray / 7 * math.tau + turn
                u, v, r = x + np.cos(a) * 5.5 * px, y + np.sin(a) * 5.5 * px, 3.75 * px
                pen.ellipse([u - r, v - r, u + r, v + r], fill=(240, 226, 214, 255), outline=(150, 118, 104), width=round(0.7 * px))
            pen.ellipse([x - r, y - r, x + r, y + r], fill=(222, 184, 98, 255), outline=(140, 98, 42), width=round(0.7 * px))
    return big.resize((STEP, STEP), Image.LANCZOS)


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    pictures = {
        'floor-5': floor(5, 3), 'floor-6': floor(6, 4),
        'slab-1': slab(61, SAND), 'slab-2': slab(62, GREY, 'frame', 0), 'slab-3': slab(63, WARM, 'corners', 0), 'slab-4': slab(64, CLAY, None, 2, 0.5),
        'slab-pick': slab(65, (222, 188, 116), 'frame', 0, 0), 'slab-good': slab(66, stones.MOSS, 'frame', 0, 0.4),
    }
    pictures |= {f'step-{n}': stepping_stone(80 + n) for n in range(1, 6)} | {'step-goal': wreath(90)}
    for name, picture in pictures.items():
        picture.save(OUT / f'{name}.webp', quality=84, method=6)
        print(name, picture.size, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')
