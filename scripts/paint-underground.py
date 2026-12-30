"""What the endless land behind the garden is made of underground, seen from the side: public/art/land/earth.webp (1024 x 1024: most of what one sees is earth, so nothing in it comes back soon),
root.webp, vein.webp and fibre.webp (512 x 512). They go on over all four edges. The earth is that of the farm (paint-soil.py: clods with their own slant, in the light from the upper left), the stones and the crystals in it are painted ones of ours.

  python scripts/paint-underground.py [folder] [name ...]     writes the sheets, or only pictures to look at into the folder
"""
import importlib, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

from joinery import ART

soil = importlib.import_module('paint-soil')
step, mix, soft, drift, clods, lit, toned = soil.step, soil.mix, soil.soft, soil.drift, soil.clods, soil.lit, soil.toned
MEAN = {'earth': (123, 89, 58), 'root': (130, 99, 69), 'vein': (142, 141, 148), 'fibre': (98, 111, 54)}  # their colour at large: that of the material (LOOKS in src/data/land.js) with what lies in it
DRUSES = ((262, 300, 190, 18), (610, 120, 150, -34), (900, 420, 205, 8), (520, 560, 170, 40), (160, 760, 200, -20), (720, 820, 185, 24), (985, 930, 150, -48), (395, 985, 150, 6))  # px in the vein: where they sit in the crevices of the rock, how long the longest crystal is, how it leans
STONES = ('encounter/rock-sand', 'encounter/rock-sand-2', 'encounter/rock-sand-3', 'things/material-stone')


def on(colour, picture, share, left, top):
    """A picture lies on the sheet, over its edges too."""
    at = np.ix_(np.arange(top, top + picture.shape[0]) % soil.H, np.arange(left, left + picture.shape[1]) % soil.W); colour[at] = mix(colour[at], picture, share)


def lumps(colour, seed, size, keep, wobble, strokes, dim=1.0, line=0.6):
    """Clods lie on it, each with its shade to the lower right and a line on the side away from the light."""
    slant, inside, which, many, rng = clods(seed, size, keep, wobble); (sx, sy), body = (slant[..., 0], slant[..., 1]), step(0.1, 0.26, inside)
    cast = np.roll(soft(body, 3 + size * 12), (round(size * 40), round(size * 52)), (0, 1)) * (1 - body)
    shine = 0.14 + 0.62 * dim * lit(sx * 0.9, sy * 0.9) + rng.normal(0, 0.05, many)[which] + strokes * 0.7
    rim = body * (1 - step(0.22, 0.46, inside)) * step(0.05, 0.8, (sx + sy) * 0.8)
    return mix(mix(mix(colour, soil.TONES[0], cast * 0.5), toned(shine), body), soil.INK, rim * line)


def tube(colour, points, radius, tones, seed, shade=0.45, through=None):
    """A root: a round body along points, as thick as radius says at each of them, with grain along it. through: 0 or 1, the root leaves the sheet across or down and comes in again on the other side."""
    fine = np.linspace(0, len(points) - 1, len(points) * 4); points, radius = [np.float32(np.stack([np.interp(fine, range(len(one)), part) for part in one.T], 1)) for one in (np.float32(points), np.float32(radius)[:, None])]; radius = radius[:, 0]; most = int(radius.max() * 2 + 8); (x0, y0), (x1, y1) = np.floor(points.min(0)).astype(int) - most, np.ceil(points.max(0)).astype(int) + most
    if through == 0: x0, x1 = 0, soil.W
    if through == 1: y0, y1 = 0, soil.H
    y, x = np.mgrid[y0:y1, x0:x1].astype(np.float32); far, near = cKDTree(points).query(np.stack([x, y], -1).reshape(-1, 2), workers=4); far, near = far.reshape(x.shape), near.reshape(x.shape)
    way = np.gradient(points, axis=0); way /= np.linalg.norm(way, axis=1)[:, None] + 1e-6; long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))])
    if through is not None: long = points[:, through] * 1.0; round_ = lambda every: soil.W / (2 * np.pi * max(1, np.round(soil.W / (2 * np.pi * every))))
    else: round_ = lambda every: every
    thick = float(radius.mean())
    off = (x - points[near, 0]) * -way[near, 1] + (y - points[near, 1]) * way[near, 0]; r = radius[near]; across = np.clip(off / r, -1, 1); body = np.clip((r - far) / 1.6 + 0.5, 0, 1)
    slant = across / np.sqrt(np.maximum(1 - across ** 2, 0.08)); grain = np.sin(across * 9 + 3 * np.sin(long[near] / round_(thick * 5) + seed) + seed) * np.sin(long[near] / round_(thick * 3.1) + across * 2 + seed * 2)
    light = 0.2 + 0.56 * lit(slant * -way[near, 1] * 0.8, slant * way[near, 0] * 0.8) + 0.07 * grain * step(3, 9, r); at = np.clip(light, 0, 1) * (len(tones) - 1); low = np.floor(at).astype(int).clip(0, len(tones) - 2)
    cast = cv2.GaussianBlur(np.roll(body, (round(r.max() * 0.45) + 2, round(r.max() * 0.4) + 2), (0, 1)), (0, 0), 2 + float(r.max()) * 0.18)
    on(colour, np.broadcast_to(soil.TONES[0], (*body.shape, 3)), cast * shade, x0, y0); on(colour, np.broadcast_to(soil.INK, (*body.shape, 3)), np.clip((r + 1.6 - far) / 1.6, 0, 1) * 0.55, x0, y0)
    painted, bark = mix(np.float32(tones)[low], np.float32(tones)[low + 1], step(0.25, 0.75, at - low)), np.zeros_like(body)
    if thick > 9:  # lines of the bark, broken off here and there, closer together towards its lower side
        for k, line in enumerate((-0.62, -0.3, -0.02, 0.2, 0.4, 0.58, 0.74)):
            wavers = line + 0.07 * np.sin(long[near] / round_(thick * 2.3) + k * 2 + seed); there = np.sin(long[near] / round_(thick * (1.6 + 0.23 * k)) + k * 4.1 + seed) + 0.5 * np.sin(long[near] / round_(thick * 0.9) + k)
            bark = np.maximum(bark, np.clip(1.5 - np.abs(across - wavers) * r / 1.5, 0, 1) * step(-0.25, 0.35, there))
    on(colour, mix(painted, np.float32(tones[0]) * 0.86, bark * 0.62), body, x0, y0)


def wander(rng, x, y, turn, long, bend=0.06, down=0.02):
    """A way that a root takes: it wavers and is drawn downwards."""
    way, lean = [(x, y)], 0
    for _ in range(int(long / 4)):
        lean = lean * 0.9 + rng.normal(0, bend); turn += lean * 0.3 + down * np.cos(turn); x, y = x + 4 * np.cos(turn), y + 4 * np.sin(turn); way.append((x, y))
    return np.float32(way)


def rootlets(colour, rng, x, y, long, thick, tones, deep=0):
    """A fine root with its branches, thinner and thinner."""
    way = wander(rng, x, y, rng.uniform(0.9, 2.2) if not deep else rng.uniform(0.2, 2.9), long); n = len(way)
    for at in sorted(rng.uniform(0.2, 0.85, rng.integers(2, 5) if not deep else rng.integers(0, 2))): k = int(at * n); rootlets(colour, rng, *way[k], long * rng.uniform(0.3, 0.5), thick * (1 - at) * 0.8 + 0.9, tones, deep + 1) if deep < 2 else None
    tube(colour, way, np.linspace(thick, 0.9, n) * (np.clip(np.arange(n) / 6, 0.25, 1) if not deep else 1), tones, rng.uniform(0, 9), 0.3)


def stone(colour, name, wide, turn, left, top, tint, sunk):
    """A painted stone sits in the earth: its foot runs out into it. tint: a colour it takes on a little; sunk: so much of its height."""
    picture = Image.open(ART / f'{name}.webp').convert('RGBA'); picture = picture.crop(picture.getbbox()).rotate(turn, Image.BICUBIC, expand=True); picture = picture.resize((wide, round(wide * picture.height / picture.width)), Image.LANCZOS)
    a = np.pad(np.asarray(picture, np.float32), ((12, 12), (12, 12), (0, 0))); there = a[..., 3] / 255; grey = a[..., :3].mean(2, keepdims=True); own = ((a[..., :3] * 0.35 + grey * 0.65) * 0.6 + 52) * np.float32(tint)
    foot = 1 - step(1 - sunk * 1.5, 1 - sunk * 0.2, np.linspace(0, 1, there.shape[0])[:, None] + cv2.GaussianBlur(np.random.default_rng(wide).standard_normal(there.shape).astype(np.float32), (0, 0), 5) * 0.8)
    cast = cv2.GaussianBlur(np.roll(there, (5, 6), (0, 1)), (0, 0), 5); on(colour, np.broadcast_to(soil.TONES[0], own.shape), cast * 0.6, left, top); on(colour, own, there * foot, left, top)


def earth():
    soil.sheet(1024, 1024, (320, 236)); rng = np.random.default_rng(12); wobble = drift(8, 9, 7) * 10, drift(9, 9, 7) * 7
    strokes = drift(52, 80, 9) * 0.07 + drift(53, 22, 5) * 0.045 + drift(54, 230, 90) * 0.13; bands = step(0.0, 0.85, drift(51, 230, 84)); there = lambda least, most, power: lambda x, y: least + (most - least) * bands[int(y) % soil.H, int(x) % soil.W] ** power
    colour = toned(0.4 + strokes)
    slant, inside, which, many, own = clods(33, 0.62, lambda x, y: 1, wobble); crack = (1 - step(0.015, 0.05, inside)) * step(0.0, 0.7, drift(38, 90, 50)); colour = mix(mix(colour, soil.INK, crack * 0.4), soil.TONES[3], np.roll(crack, (3, 3), (0, 1)) * (1 - crack) * 0.2)
    colour = lumps(colour, 21, 0.07, there(0.015, 0.16, 1), wobble, strokes, 0.86, 0.3)
    colour = lumps(colour, 22, 0.14, there(0.008, 0.5, 2), wobble, strokes, 0.9, 0.45)
    colour = lumps(colour, 23, 0.25, there(0.01, 0.5, 3), wobble, strokes, 0.88, 0.5)
    for _ in range(15): rootlets(colour, rng, rng.uniform(0, soil.W), rng.uniform(0, soil.H), rng.uniform(130, 420), rng.uniform(2.6, 5.4), ((104, 76, 52), (146, 110, 74), (184, 146, 100), (206, 172, 124)))
    for _ in range(10):
        x, y, wide = rng.integers(0, soil.W), rng.integers(0, soil.H), int(rng.choice((56, 78, 104, 150), p=(0.35, 0.3, 0.25, 0.1)))
        for k in range(rng.integers(1, 4)): stone(colour, STONES[rng.integers(len(STONES))], max(20, int(wide * 0.62 ** k)), rng.uniform(-40, 40), int(x + k * wide * 0.8), int(y + rng.integers(-14, 14)), (1.04, 0.94, 0.8), 0.22)
    return colour


def root():
    soil.sheet(512, 512, (380, 290)); rng = np.random.default_rng(5); wobble = drift(8, 9, 7) * 10, drift(9, 9, 7) * 7; strokes = drift(62, 60, 9) * 0.07 + drift(63, 22, 5) * 0.045 + drift(64, 150, 70) * 0.1
    colour = lumps(lumps(toned(0.26 + strokes), 71, 0.08, lambda x, y: 0.05, wobble, strokes, 0.66, 0.3), 72, 0.17, lambda x, y: 0.12, wobble, strokes, 0.66, 0.45); bark = ((80, 58, 42), (120, 91, 64), (160, 126, 90), (196, 161, 119), (224, 194, 152))
    along = np.arange(-60, soil.W + 61, 6)
    for across, at, thick in ((1, 230, 10), (0, 880, 14), (1, 480, 13), (0, 505, 18), (1, 960, 17), (0, 245, 20), (1, 720, 24), (0, 120, 38), (0, 985, 27), (0, 640, 30), (0, 780, 36), (0, 370, 54)):  # the thin ones behind
        turn = along / soil.W * 2 * np.pi; sway = sum(rng.uniform(0.5, 1) * high * np.sin(k * turn + rng.uniform(0, 6.28)) for k, high in ((1, 62), (2, 34), (3, 12))); swell = 1 + 0.12 * np.sin(2 * turn + rng.uniform(0, 6)) + 0.08 * np.sin(5 * turn + rng.uniform(0, 6))
        tube(colour, np.stack([along, at + sway] if not across else [at + sway, along], 1), thick * swell, bark, rng.uniform(0, 9), 0.6, across)
        for part in (0.5, 0.24, 0.22): k = rng.integers(20, len(along) - 20); start = (along[k], at + sway[k]) if not across else (at + sway[k], along[k]); rootlets(colour, rng, *start, rng.uniform(90, 200) if part < 0.3 else rng.uniform(300, 460), max(2.6, min(thick * part, 13)), bark[1:] if part < 0.3 else bark, 1)
    return colour


def crystals(rng, high):
    """A druse: some of our crystals side by side, grown out of one spot, nearly without colour. -> its picture"""
    side = int(high * 2.4); druse = Image.new('RGBA', (side, side))
    for turn, long in sorted(((rng.uniform(-8, 8) + lean, high * size * rng.uniform(0.85, 1.1)) for lean, size in ((-62, 0.5), (56, 0.55), (-36, 0.72), (32, 0.7), (0, 1))), key=lambda one: one[1]):
        one = Image.open(ART / f'things/crystal-{rng.choice((1, 3))}.webp').convert('RGBA'); one = one.resize((max(8, int(long * 0.5)), int(long)), Image.LANCZOS); whole = Image.new('RGBA', (side, side)); whole.paste(one, (side // 2 - one.width // 2, side // 2 - one.height), one); druse.alpha_composite(whole.rotate(-turn, Image.BICUBIC, center=(side // 2, side // 2)))
    a = np.asarray(druse, np.float32).copy(); grey = a[..., :3].mean(2, keepdims=True); a[..., :3] = np.clip(((a[..., :3] * 0.14 + grey * 0.86) - 150) * 0.95 + np.float32((170, 171, 199)), 0, 246); return a


def vein():
    soil.sheet(512, 512); rng = np.random.default_rng(8); wall = np.asarray(Image.open(ART / 'adventure/ground-cave-wall.webp').convert('RGB').resize((soil.W, soil.H), Image.LANCZOS), np.float32)
    light = wall.mean(2, keepdims=True); colour = 255 * ((light * 0.75 + wall * 0.25) / 255) ** 0.62 * np.float32((0.98, 0.97, 1.02))  # the painted wall of the caves, in more light
    for x, y, high, turn in DRUSES:
        picture = np.asarray(Image.fromarray(crystals(rng, high).astype(np.uint8)).rotate(turn, Image.BICUBIC), np.float32); there = picture[..., 3] / 255; half = there.shape[0] // 2
        down, across = np.mgrid[-half:-half + there.shape[0], -half:-half + there.shape[0]].astype(np.float32); far = np.hypot(down, across) / high
        on(colour, np.broadcast_to(np.float32((44, 41, 54)), picture[..., :3].shape), np.maximum((1 - step(0.15, 0.75, far)) * 0.75, cv2.GaussianBlur(np.roll(there, (8, 9), (0, 1)), (0, 0), 6) * 0.6), x - half, y - half); on(colour, picture[..., :3], there * (0.1 + 0.9 * step(0.04, 0.24, far)), x - half, y - half)
    return colour


def fibre():
    """Long grass, tuft before tuft: the painted one of the meadow, lying over to one side or the other; some of it dry, like the sheaf in the purse."""
    soil.sheet(512, 1536); rng = np.random.default_rng(6); high = soil.H // 3; colour = np.zeros((soil.H, soil.W, 3), np.float32) + np.float32((40, 48, 24)); tuft = Image.open(ART / 'encounter/grass.webp').convert('RGBA'); rows = 10
    tufts = sorted((high / rows * (row + rng.uniform(-0.25, 0.25)), soil.W / 5 * (k + row % 2 / 2 + rng.uniform(-0.2, 0.2)), rng.uniform(0.38, 0.5) * soil.W, rng.uniform(-38, 38), rng.random(), rng.uniform(0.86, 1.1)) for row in range(rows) for k in range(5))
    for down in (0, high, 2 * high):  # three times one below the other; the middle one is kept, so that the upper edge lies before the lower one
        for y, x, wide, turn, dry, bright in tufts:
            one = tuft.transpose(Image.FLIP_LEFT_RIGHT) if x % 2 < 1 else tuft; one = one.resize((round(wide), round(wide * tuft.height / tuft.width)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True); a = np.asarray(one, np.float32); there = a[..., 3] / 255; grey = a[..., :3].mean(2, keepdims=True)
            share, tint = (0.62, (1.36, 1.2, 0.66)) if dry > 0.76 else (0.5, (1.08, 1.12, 0.58)); own = (a[..., :3] * (1 - share) + grey * np.float32(tint) * share) * bright; foot = step(0, 0.75, np.linspace(1, 0, there.shape[0])[:, None]); left, top = round(x - one.width / 2), round(y + down - one.height * 0.8)
            cast = cv2.GaussianBlur(np.roll(there, (9, 7), (0, 1)), (0, 0), 6); on(colour, np.broadcast_to(np.float32((34, 42, 22)), own.shape), cast * 0.5, left, top); on(colour, own * (0.42 + 0.58 * foot)[..., None], there, left, top)
    return colour[high:2 * high]


SHEETS = {'earth': earth, 'root': root, 'vein': vein, 'fibre': fibre}

if __name__ == '__main__':
    folder = next((Path(one) for one in sys.argv[1:] if Path(one).is_dir()), None)
    for name in [one for one in sys.argv[1:] if one in SHEETS] or SHEETS:
        colour = SHEETS[name](); colour *= np.float32(MEAN[name]) / colour.mean((0, 1)); picture = Image.fromarray(cv2.resize(colour.clip(0, 255).astype(np.uint8), (colour.shape[1] // soil.FINE, colour.shape[0] // soil.FINE), interpolation=cv2.INTER_AREA))
        if folder: picture.save(folder / f'{name}.png'); continue
        file = ART / f'land/{name}.webp'; picture.save(file, quality=78, method=6); print(name, file.stat().st_size)
