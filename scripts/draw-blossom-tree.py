"""The tree in blossom, made out of our own green trees by code: the masses in the light are white and pale pink blossom, young leaves stay in the shade between them.

  python scripts/draw-blossom-tree.py [folder]   garden/things/tree-green -> garden/things/tree-blossom, sprites/tree-oak -> sprites/tree-blossom (public/art, or into the folder to look at)

When one of the two green trees is made anew, run it again, then ground-colours.py and one-tone.py know the new picture by its sha1 (*.json).
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
PAIRS = (('garden/things/tree-green', 'garden/things/tree-blossom'), ('sprites/tree-oak', 'sprites/tree-blossom'))
BLOSSOM = 0.0125  # across, share of the tree's height: a tree is five metres high, this is a small cluster of petals
FINE = 4  # they are drawn so many times larger
PETALS = ((97, 2, 2), (94, 5, 2), (90, 9, 2), (86, 12, 3))  # Lab, by turns
HEART = (76, 8, 34)


def smooth(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def lab(rgb): return cv2.cvtColor(np.float32(rgb), cv2.COLOR_RGB2LAB)


def rgb(values): return np.clip(cv2.cvtColor(np.float32(values), cv2.COLOR_LAB2RGB), 0, 1)


def soft(field, px): return cv2.GaussianBlur(np.float32(field), (0, 0), px)


def bloom(picture, seed):
    rng = np.random.default_rng(seed)
    alpha, colour = np.float32(picture)[..., 3] / 255, lab(np.float32(picture)[..., :3] / 255)
    alpha = np.maximum(alpha, cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) * (soft(alpha, 6) > 0.9))  # no pinholes in the crown
    light, a, b = np.moveaxis(colour, 2, 0)
    ys, xs = np.where(alpha > 0.5)
    top, tall = ys.min(), ys.max() - ys.min()
    down = (np.arange(alpha.shape[0])[:, None] - top) / tall
    leaves = np.uint8((alpha > 0.5) & (a < -2) & (down < 0.76))  # its grass stays grass
    leaves = cv2.morphologyEx(leaves, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (round(tall * 0.013) | 1,) * 2))
    body = soft(alpha > 0.5, tall * 0.004)
    crown = np.where(alpha > 0, soft(leaves, tall * 0.004) / np.maximum(body, 0.05), 0).clip(0, 1)  # as much at the outline as within
    near = tall * 0.012
    around = soft(light * crown, near) / np.maximum(soft(crown, near), 1e-3)  # how light the mass is, without its lines
    lit = smooth(33, 50, around) * crown
    line = smooth(5, 16, around - light) * lit
    # petals in the light, a dull rose where it fades, the lines in their own dark tone
    petal = np.dstack([np.interp(light, [30, 45, 60, 78], [50, 66, 81, 95]), np.interp(light, [30, 45, 60, 78], [15, 13, 8, 2]), np.interp(light, [30, 78], [0, 5])])
    petal = petal * (1 - line[..., None]) + np.float32((44, 15, 5)) * line[..., None]
    leaf = np.dstack([light + 4, a * 0.8, b * 0.9])
    done = colour * (1 - crown[..., None]) + (leaf * (1 - lit[..., None]) + petal * lit[..., None]) * crown[..., None]
    done = rgb(done)

    # single blossoms in loose groups: in the light, where it fades, and over the edge of the masses, which are no longer cut out like leaves
    size = BLOSSOM * tall
    high, wide = alpha.shape
    sheet = np.zeros((high * FINE, wide * FINE, 4), np.float32)
    edge = soft(alpha, size * 0.5)
    grain = soft(rng.random(alpha.shape), size * 1.1)
    group = smooth(0.4, 1.3, (grain - grain.mean()) / grain.std())
    fades, rim = (lit > 0.1) & (lit < 0.85), (np.abs(edge - 0.5) < 0.2) & (soft(lit, size) > 0.25)
    chance = np.where(down < 0.74, group * (0.16 * lit + 0.5 * fades + 0.5 * rim), 0)
    places, taken = np.argwhere(chance > 0.02), []
    rng.shuffle(places)
    cells = {}
    for y, x in places:
        if rng.random() > chance[y, x]: continue
        cell = (int(y // size), int(x // size))
        if any((y - v) ** 2 + (x - u) ** 2 < (size * 0.92) ** 2 for i in (-1, 0, 1) for j in (-1, 0, 1) for v, u in cells.get((cell[0] + i, cell[1] + j), ())): continue
        cells.setdefault(cell, []).append((y, x))
        taken.append((y, x))
    for y, x in sorted(taken):
        bright = float(np.clip((around[y, x] - 38) / 30, 0, 1))
        tone = PETALS[min(3, int(rng.integers(0, 2) + (1 - bright) * 2.4))]
        ink = lambda values, much=1.0: (*[float(v) for v in rgb(np.float32([[values]]))[0, 0]], much)
        r, turn, flat = size * 0.5 * FINE * rng.uniform(0.75, 1.15), rng.uniform(0, 6.28), rng.uniform(0.6, 1)
        middle = np.array([(x + 0.5) * FINE, (y + 0.5) * FINE])
        spots = [middle + r * 0.55 * np.array([np.cos(turn + i * 1.2566), np.sin(turn + i * 1.2566) * flat]) for i in range(5)]
        dark = (tone[0] - 17, tone[1] + 7, 3)
        for spot in spots: cv2.circle(sheet, tuple(int(v) for v in spot + (0, r * 0.12)), int(r * 0.62), ink(dark, 0.55), -1, cv2.LINE_AA)
        for spot in spots: cv2.circle(sheet, tuple(int(v) for v in spot), int(r * 0.52), ink(tone), -1, cv2.LINE_AA)
        cv2.circle(sheet, tuple(int(v) for v in middle), max(1, int(r * 0.2)), ink(HEART), -1, cv2.LINE_AA)
    sheet[..., :3] *= sheet[..., 3:]
    sheet = cv2.resize(sheet, (wide, high), interpolation=cv2.INTER_AREA)
    over = sheet[..., 3:]
    done = done * alpha[..., None] * (1 - over) + sheet[..., :3]
    alpha = alpha + over[..., 0] * (1 - alpha)
    return Image.fromarray((np.dstack([done / np.maximum(alpha, 1e-3)[..., None], alpha]).clip(0, 1) * 255).round().astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    for seed, (green, blossom) in enumerate(PAIRS):
        done = bloom(Image.open(ART / f'{green}.webp').convert('RGBA'), 5 + seed)
        out = (Path(sys.argv[1]) / f'{Path(blossom).parent.name}-blossom.png') if len(sys.argv) > 1 else ART / f'{blossom}.webp'
        done.save(out, **({} if out.suffix == '.png' else dict(quality=86, method=6)))
        print(out.name, done.size)
