"""The layers of "Steinschatz" as they stand in the wall of a pit: public/art/dig/<layer>.webp, 512 x 512, going on over all four edges. Clay, gravel and rock of the endless land are the same sheets.
Every layer is a relief that lies in the light from the upper left, laid on in broad strokes (paint-soil.py); a line is drawn only in its crevices, and breaks off. Contrast stays low: names, flags and a line lie on it.

  python scripts/paint-strata.py [folder] [layer ...]     writes the sheets, or only pictures to look at into the folder
"""
import importlib, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART

soil, under = importlib.import_module('paint-soil'), importlib.import_module('paint-underground')
step, mix, soft, drift, clods, lit, toned = soil.step, soil.mix, soil.soft, soil.drift, soil.clods, soil.lit, soil.toned
SIDE = 512
UNIT = (320, 236)
MEAN = {'soil': (105, 74, 54), 'gravel': (158, 156, 150), 'pudding': (206, 176, 112), 'flinz': (165, 174, 134), 'seasand': (222, 206, 162), 'deeplime': (198, 206, 210), 'slab': (226, 211, 175), 'lime': (201, 194, 172),
        'sandstone': (178, 114, 68), 'clay': (91, 98, 110), 'grus': (203, 182, 160), 'granite': (186, 150, 146)}  # the colour of the ground at large, like TINTS in src/games/dig/pit.js

rgb = lambda text: [int(text[k:k + 2], 16) for k in (0, 2, 4)]


def palette(*tones, ink):
    """Five tones from the crevice to the light."""
    soil.TONES, soil.INK = np.float32([rgb(tone) for tone in tones]), np.float32(rgb(ink))


def rising(height):
    """How a relief leans to the right and down, at every px."""
    return [-(np.roll(height, -1, axis) - np.roll(height, 1, axis)) / 2 for axis in (1, 0)]


def strokes(seed, much=1.0, long=1.0):
    return much * (drift(seed, 70 * long, 8) * 0.06 + drift(seed + 1, 20 * long, 5) * 0.045 + drift(seed + 2, 210, 80) * 0.08)


def beds(rows, wave, seed, long=None, jag=0, broken=0.0, ragged=0.0):
    """Beds of stone one over the other. rows: how high they are beside each other; wave: px their joints go up and down; long: px from one upright crack to the next, None: no cracks; jag: px a crack goes to and fro;
    broken: the share of cracks that end inside the bed, so its two sides are one stone; ragged: px the joints are eaten into. -> px to the nearest joint or crack, which stone it is, how far down in its bed 0..1, which bed"""
    rng, x = np.random.default_rng(seed), np.arange(soil.W); turn = x / soil.W * 2 * np.pi; waves = [sum(rng.uniform(-1, 1) * wave / k * np.sin(k * turn + rng.uniform(0, 6.3)) for k in (1, 2, 3, 5)) for _ in rows]
    tops = np.concatenate([[0], np.cumsum(rows)]) / np.sum(rows) * soil.H; edges = np.float32([top + one for top, one in zip(tops, [*waves, waves[0]])])
    y = (soil.Y + drift(seed + 50, 14, 5) * ragged - edges[0]) % soil.H + edges[0]; bed = np.clip((y[None] >= edges[:, None, :]).sum(0) - 1, 0, len(rows) - 1); below, above = [np.take_along_axis(edges, bed + k, 0) for k in (0, 1)]
    down, near = (y - below) / (above - below), np.minimum(y - below, above - y); stone = np.zeros_like(bed)
    if long:
        for k in range(len(rows)):
            here = bed == k; many = max(1, round(soil.W / long)); at = (np.arange(many) + 0.5 + rng.uniform(-0.3, 0.3, many)) * soil.W / many; high = tops[k + 1] - tops[k]; far = np.full(here.sum(), 1e9, np.float32); left_of, whole = np.zeros(here.sum(), int), 0
            for middle in at:
                way = middle + np.interp(down[here], np.linspace(0, 1, 6), np.cumsum(rng.uniform(-1, 1, 6)) * jag); off = (soil.X[here] - way + soil.W / 2) % soil.W - soil.W / 2; ends = rng.uniform(0.35, 0.8) if rng.random() < broken else None
                far = np.minimum(far, np.hypot(off, np.maximum(0, down[here] - ends) * high) if ends else np.abs(off))
                if not ends: left_of += soil.X[here] >= way; whole += 1
            near[here] = np.minimum(near[here], far); stone[here] = k * 100 + left_of % max(1, whole)
    return near, stone, down, bed


def shoulder(near, px):
    """How high a stone stands that is rounded off over so many px at its rim."""
    return px * np.sqrt(1 - (1 - np.clip(near / px, 0, 1)) ** 2)


def painted(height, base, strong, extra=0):
    """The relief in its light. base: how light a level face is, 0..1; strong: how much light and shade there are."""
    across, down = rising(height); return toned(base + strong * (lit(across, down) - lit(np.float32(0), np.float32(0))) + extra)


def inked(colour, near, seed, wide=2.4, much=0.7):
    """A line along what is nearest: thicker here, gone there, as from a brush."""
    firm = step(-0.75, 0.35, drift(seed, 34, 22)); return mix(colour, soil.INK, (1 - step(0.2, wide * (0.6 + 0.8 * firm), near)) * firm * much)


def pebbles(colour, seed, size, keep, colours, strong=1.0, broken=False, cast=0.5):
    """Stones that water has rolled, or broken ones with flat faces, each of its own colour."""
    wobble = (drift(seed + 9, 9, 8) * 9, drift(seed + 10, 9, 8) * 8) if broken else (drift(seed + 9, 60, 50) * 16, drift(seed + 10, 60, 50) * 12); slant, inside, which, many, rng = clods(seed, size, keep, wobble); own = np.float32([rgb(one) for one in colours])[rng.integers(len(colours), size=many)][which]
    body, edge = step(0.12, 0.3, inside), np.clip(1 - inside, 0, 1); lean = np.float32(0.7) if broken else 0.45 + 0.95 * edge ** 1.6; light = lit(slant[..., 0] * 1.05 * lean, slant[..., 1] * 1.05 * lean) + rng.normal(0, 0.05, many)[which] + drift(seed + 3, 16, 6) * 0.05
    steps = np.interp(light, (0.1, 0.34, 0.44, 0.64, 0.74, 0.9, 1.0), (0.56, 0.62, 0.78, 0.84, 1.0, 1.03, 1.12)); steps = 1 + (steps - 1) * strong; cool = np.stack([steps, steps ** 0.95, steps ** 0.84], -1)
    shade = np.roll(soft(body, 3 + size * 14), (round(size * 34), round(size * 44)), (0, 1)) * (1 - body); colour = mix(colour, soil.TONES[0], shade * cast); rim = body * (1 - step(0.18, 0.42, inside)) * step(0, 0.7, (slant[..., 0] + slant[..., 1]) * 0.8)
    return mix(mix(colour, own * cool, body), soil.INK, rim * 0.5)


def humus():
    palette('3c281d', '553a2a', '6d4c36', '875f44', 'a37854', ink='2c1d16'); rng, wobble, wash = np.random.default_rng(4), (drift(8, 9, 7) * 10, drift(9, 9, 7) * 7), strokes(1); loose = step(0, 0.8, drift(5, 200, 90)); some = lambda least, most: lambda x, y: least + (most - least) * loose[int(y) % soil.H, int(x) % soil.W]
    colour = toned(0.36 + wash)
    for seed, size, keep in ((21, 0.13, some(0.05, 0.3)), (22, 0.26, some(0.05, 0.6)), (23, 0.44, some(0.02, 0.45))): colour = under.lumps(colour, seed, size, keep, wobble, wash, 0.86, 0.45)
    for x, y, long in ((120, 40, 330), (520, 470, 380), (860, 160, 300), (300, 760, 300), (760, 800, 260)): under.rootlets(colour, rng, x, y, long, 9, ((92, 68, 48), (134, 100, 68), (172, 134, 92), (196, 160, 114)))
    return colour


def gravel():
    palette('57524b', '6c675e', '837d73', '9a9488', 'aea89b', ink='46403a'); colours = ('c3bcad', 'b4ada0', 'a6a8a8', 'cec5b4', 'b9ab98', '9ea5a8', 'bfb5a6', 'b7a08e')
    colour = toned(0.2 + strokes(3)); always = lambda x, y: 1
    for seed, size, keep in ((31, 0.15, always), (32, 0.3, always), (33, 0.5, lambda x, y: 0.22)): colour = pebbles(colour, seed, size, keep, colours, 0.9, cast=0.75)
    return colour


def pudding():
    palette('8f7e5e', 'aa9771', 'c1ad86', 'd3c19b', 'e2d3b0', ink='6f5f46'); colours = ('b6b0a3', 'a2a7a8', 'c79e80', 'd7ccb4', 'b0a184', '9d978d', 'c4b290')
    colour = under.lumps(painted(drift(44, 7, 6) * 2.6 + drift(45, 24, 18) * 5, 0.56, 0.5, strokes(4)), 41, 0.09, lambda x, y: 0.25, (0, 0), strokes(4), 1.0, 0.25)
    for seed, size, keep in ((42, 0.2, 0.2), (43, 0.32, 0.36), (46, 0.5, 0.14)): colour = pebbles(colour, seed, size, lambda x, y: keep, colours, 0.8, cast=0.6)
    return colour


def flinz():
    palette('85835f', '9c9a73', 'b1af88', 'c4c29e', 'd5d3b5', ink='6d6b4d'); near, _, down, bed = beds((9, 14, 6, 11, 17, 7, 12, 15, 9), 16, 51, ragged=9); own = np.random.default_rng(2).normal(0, 0.07, 9)[bed]
    lines = np.sin(down * 21 + drift(53, 160, 30) * 5) * step(-0.2, 0.6, drift(54, 150, 26)) * 0.035
    return inked(painted(shoulder(near, 13) * 0.75 + drift(52, 11, 6) * 1.6, 0.56, 0.55, own + lines + strokes(5, long=1.6)), near, 55, 2.2, 0.5)


def shell(colour, x, y, long, turn):
    """A cockle in the sand: ribs that run together in its hinge."""
    reach = int(long * 1.7); down, across = np.mgrid[-reach:reach, -reach:reach].astype(np.float32); c, s = np.cos(turn), np.sin(turn); a, b = (across * c + down * s) / long, (down * c - across * s) / long + 0.45
    far, angle = np.hypot(a, b), np.arctan2(a, -b + 1e-6); rim = 1.0 - 0.16 * (angle / 1.3) ** 2 + 0.02 * np.cos(angle * 15); inside = np.clip((rim - far) * long / 1.8, 0, 1) * (1 - step(1.22, 1.32, np.abs(angle)))
    high = np.sqrt(np.clip(1 - (far / rim) ** 2 * 0.86, 0, 1)) * 0.5 * long + 0.022 * long * np.cos(angle * 15) * step(0.12, 0.5, far); gy, gx = np.gradient(high); light = np.clip(0.34 + 0.62 * lit(-gx, -gy) + 0.05 * np.sin(far * 26), 0, 1)
    tones = np.float32([rgb(one) for one in ('a78463', 'c9a684', 'e2c8a8', 'f1dfc6', 'faf0de')]); at = light * 4; low = np.floor(at).astype(int).clip(0, 3); own = mix(tones[low], tones[low + 1], step(0.2, 0.8, at - low))
    under.on(colour, np.broadcast_to(soil.TONES[0], own.shape), cv2.GaussianBlur(np.roll(inside, (7, 8), (0, 1)), (0, 0), 6) * 0.55, x - reach, y - reach); under.on(colour, np.broadcast_to(soil.INK, own.shape), cv2.dilate(inside, np.ones((3, 3))) * 0.6, x - reach, y - reach)
    under.on(colour, own, inside * (1 - step(0.55, 1.0, down / long + 0.12 * np.sin(across / 9))), x - reach, y - reach)


def seasand():
    palette('b79f68', 'cdb67f', 'dfca97', 'ecdbae', 'f6e9c6', ink='9c8350'); near, _, down, bed = beds((16, 23, 13, 27, 21), 20, 61); lean = np.array((0.42, -0.34, 0.3, -0.46, 0.38))[bed]; along = (soil.X * np.round(lean * 6) * 2 * np.pi / soil.W) + down * 13 + drift(63, 120, 40) * 2.4
    lines = np.sin(along) * 0.055 + np.sin(along * 2 + 1) * 0.03 * step(-0.2, 0.7, drift(64, 90, 40)); colour = inked(painted(shoulder(near, 20) * 0.4 + drift(62, 5, 4) * 0.9, 0.6, 0.45, lines + strokes(6, 0.8)), near, 65, 2.0, 0.35)
    for x, y, long, turn in ((190, 300, 52, 0.5), (720, 620, 60, -0.6), (430, 900, 44, 2.4), (930, 130, 40, -2.2)): shell(colour, x, y, long, turn)
    return colour


def rock(rows, wave, long, seed, jag, broken, base=0.6, round_=20, rough=1.0, wash=1.0):
    """Beds with upright cracks, every stone a little lighter or darker and tilted its own way. -> its colour, px to the nearest crevice, how far down in its bed"""
    near, stone, down, _ = beds(rows, wave, seed, long, jag, broken, ragged=5 * rough); rng = np.random.default_rng(seed); own, side, up = [rng.normal(0, much, stone.max() + 1)[stone] for much in (0.055, 0.1, 0.1)]
    chips = step(0.35, 0.95, drift(seed + 3, 30, 20)) * 6; height = shoulder(near, round_) * 0.8 - chips * rough + drift(seed + 4, 10, 8) * 2.4 * rough
    return painted(height, base, 0.6, own + side * 0.4 + up * 0.4 + strokes(seed + 5, wash)), near, down


def deeplime():
    palette('7e8b95', '9caab3', 'b9c5cb', 'd3dbde', 'e8ecec', ink='61707b'); colour, near, down = rock((23, 32, 21, 24), 15, 340, 71, 26, 0.4, round_=26); wet = step(0.45, 1.1, drift(75, 26, 150)) * step(0, 0.35, down)
    colour = inked(mix(colour, colour * (0.8, 0.85, 0.89), wet * 0.7), near, 76, 3, 0.75); gleam = step(0.55, 0.9, drift(77, 4, 46)) * wet; return mix(colour, np.float32((236, 246, 250)), gleam * 0.6)  # water runs down its face


def slab():
    palette('a48a58', 'c5ab77', 'ddc697', 'ecdbb4', 'f7ecd0', ink='836a40'); colour, near, down = rock((8, 6, 9, 7, 6, 10, 7, 8, 6, 9, 8, 7, 9), 6, 330, 81, 5, 0.25, 0.62, 9, 0.5, 0.7)
    return inked(mix(colour, soil.TONES[0], (1 - step(0, 0.32, down)) * 0.3), near, 86, 2.6, 0.7)  # each plate juts out over the next


def lime():
    palette('8b846c', 'a8a188', 'c4bda4', 'd9d3bd', 'e9e5d3', ink='6d664f'); colour, near, _ = rock((27, 22, 29, 22), 15, 310, 91, 24, 0.45, round_=24); return inked(colour, near, 96, 3, 0.75)


def sandstone():
    palette('8a4c29', 'a5623a', 'be7a4a', 'd29260', 'e3ae7d', ink='6d3a20'); near, _, down, bed = beds((13, 7, 17, 9, 14, 6, 19, 11), 24, 101, ragged=8); own = np.float32((-0.05, 0.12, 0.02, -0.12, 0.07, -0.02, 0.1, -0.08))[bed]
    along = down * (9 + 3 * (bed % 3)) + soil.X * 2 * np.pi / soil.W * np.array((0, 2, -1, 0, 1, 0, -2, 0))[bed] + drift(103, 150, 40) * 3
    return inked(painted(shoulder(near, 15) * 0.7 + drift(104, 12, 6) * 2, 0.54, 0.55, own + np.sin(along) * 0.075 + strokes(105, long=1.5)), near, 106, 2.4, 0.6)


def clay():
    palette('3c4350', '4c5462', '5d6574', '707988', '858e9b', ink='2c323e'); soil.sheet(SIDE, SIDE, (520, 210)); wobble = drift(111, 40, 22) * 30, drift(112, 40, 22) * 18; colour = toned(0.4 + strokes(113, 1.2, 1.6))
    for seed, size, keep in ((114, 0.62, 0.7), (115, 0.36, 0.4)):  # it breaks in flat shells
        slant, inside, which, many, rng = clods(seed, size, lambda x, y: keep, wobble); body = step(0.03, 0.2, inside); light = 0.16 + 0.52 * lit(slant[..., 0] * 0.55, slant[..., 1] * 0.8) + rng.normal(0, 0.05, many)[which] + strokes(116)
        colour = mix(mix(colour, soil.TONES[0], np.roll(soft(body, 9), (9, 10), (0, 1)) * (1 - body) * 0.5), toned(light), body); colour = mix(colour, soil.INK, body * (1 - step(0.06, 0.22, inside)) * step(0, 0.7, slant[..., 0] + slant[..., 1]) * 0.5)
    soil.sheet(SIDE, SIDE, UNIT); return colour


def grus():
    palette('8d7461', 'a98e79', 'c2a893', 'd5bfab', 'e5d4c3', ink='6d5646'); colour = painted(drift(121, 9, 7) * 2.4, 0.5, 0.5, strokes(12)); colours = ('dccbbc', 'cd9f90', 'e6dccf', '9c938d', 'cbb4a1', 'b99c8a')
    for seed, size, keep in ((122, 0.08, 0.5), (123, 0.15, 0.55), (124, 0.27, 0.3)): colour = pebbles(colour, seed, size, lambda x, y: keep, colours, 0.8, True, 0.5)
    return colour


def granite():
    palette('7d6460', '9c827d', 'b89f99', 'cfb9b2', 'e2d2cb', ink='5b4643'); wobble = drift(131, 44, 40) * 40, drift(132, 44, 40) * 34; slant, inside, which, many, rng = clods(133, 1.05, lambda x, y: 1, wobble, close=True); near = inside * 130
    colour = painted(shoulder(near, 46) * 0.9 + drift(134, 12, 10) * 2.6, 0.58, 0.62, rng.normal(0, 0.05, many)[which] + strokes(135)); body = step(3, 14, near)
    for seed, tone, much in ((136, 'e2ab9d', 0.42), (137, 'f0e6df', 0.45), (138, '77696a', 0.34)): colour = mix(colour, np.float32(rgb(tone)), step(0.7, 0.86, drift(seed, 4.2, 3.4)) * body * much)  # its three minerals
    return inked(colour, near, 139, 5, 0.8)


SHEETS = {'soil': humus, 'gravel': gravel, 'pudding': pudding, 'flinz': flinz, 'seasand': seasand, 'deeplime': deeplime, 'slab': slab, 'lime': lime, 'sandstone': sandstone, 'clay': clay, 'grus': grus, 'granite': granite}

if __name__ == '__main__':
    folder = next((Path(one) for one in sys.argv[1:] if Path(one).is_dir()), None); soil.sheet(SIDE, SIDE, UNIT)
    for name in [one for one in sys.argv[1:] if one in SHEETS] or SHEETS:
        colour = SHEETS[name](); off = np.float32(MEAN[name]) / colour.mean((0, 1)); colour = colour * off.mean() * (off / off.mean()) ** 0.4; picture = Image.fromarray(cv2.resize(colour.clip(0, 255).astype(np.uint8), (SIDE, SIDE), interpolation=cv2.INTER_AREA))
        if folder: picture.save(folder / f'{name}.png'); continue
        file = ART / f'dig/{name}.webp'; picture.save(file, quality=78, method=6); print(name, file.stat().st_size)
