"""An old garden wall of fitted stones, as two pictures that go on without a seam (public/art/boards/).

  python scripts/paint-garden-wall.py   -> garden-wall .webp (goes on to every side), garden-wall-top .webp (its uppermost stones; goes on to the sides)
Both are 360 CSS px wide, two px of the picture to each. The number stones of "Verliebte Zahlen" lie in it (src/games/lovers/lovers.css).
"""
from importlib import import_module
import numpy as np
from PIL import Image
from scipy import ndimage

wall = import_module('paint-wall')
WIDE, HIGH, TOP = 720, 560, 132
STONE, INK, MOSS = np.array([168, 157, 134], np.float32), np.array([62, 52, 42], np.float32), np.array([112, 126, 70], np.float32)
LONG = 1.3  # so much wider than high a stone is
HANGS = 26  # px the shadow of the uppermost stones reaches down


def soft(rng, size, px, seams):
    """Noise between -1 and 1 in patches of so many px, without a seam."""
    field = ndimage.gaussian_filter(rng.standard_normal((size[1], size[0])), px, mode=seams)
    return (field / np.abs(field).max()).astype(np.float32)


def stones(rng, size, middles, copies, seams):
    """-> how far inside of its stone every point is (px), and the number of the stone. copies: how far the picture goes on, [(x, y)]."""
    y, x = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
    x, y = x + 7 * soft(rng, size, 16, seams), y + 6 * soft(rng, size, 16, seams)
    everywhere = np.concatenate([middles + np.array(by, np.float32) for by in copies])
    near, own = wall.fitted(x / LONG, y, everywhere / np.array([LONG, 1], np.float32))
    return near + 1.6 * soft(rng, size, 5, seams), own % len(middles)


def painted(rng, size, near, own, count, seams):
    height = 13 * np.clip(near / 9, 0, 1) ** 0.6 + 1.6 * soft(rng, size, 9, seams) + 1.2 * soft(rng, size, 3, seams)
    slope_y, slope_x = np.gradient(ndimage.gaussian_filter(height, 1.6, mode=seams))
    light = np.clip((slope_x + slope_y * 1.3) * 0.28, -1, 1)[..., None]  # from the upper left
    broad = soft(rng, size, 26, seams) * 0.6 + soft(rng, size, 11, seams) * 0.4
    tone, warm = rng.uniform(-0.09, 0.09, count)[own][..., None], rng.uniform(-1, 1, count)[own][..., None]
    paint = STONE * (1 + tone + 0.07 * np.round(broad * 3)[..., None] / 3 + 0.05 * broad[..., None] + 0.03 * (rng.random((*own.shape, 1)) - 0.5)) * (1 + warm * np.array([0.035, 0.0, -0.05]))
    paint = np.where(light < 0, paint * (1 + 0.55 * light), paint + (np.array([255, 244, 216]) - paint) * 0.42 * light)
    joint = np.clip(1 - near / 3.4, 0, 1)[..., None]
    paint = paint * (1 - 0.8 * joint) + INK * 0.8 * joint
    grown = np.clip((soft(rng, size, 15, seams) - 0.34) * 5, 0, 1) * np.clip(1.25 - near / 15, 0, 1)  # moss creeps out of the joints
    return paint * (1 - 0.75 * grown[..., None]) + MOSS * (1 + 0.25 * soft(rng, size, 3, seams)[..., None]) * 0.75 * grown[..., None]


def body():
    rng, size, across, down = np.random.default_rng(21), (WIDE, HIGH), 4, 4
    middles = np.array([((a + 0.5 + (b % 2) / 2 + rng.uniform(-0.17, 0.17)) * WIDE / across, (b + 0.5 + rng.uniform(-0.13, 0.13)) * HIGH / down) for b in range(down) for a in range(across)], np.float32)
    near, own = stones(rng, size, middles, [(a * WIDE, b * HIGH) for a in (-1, 0, 1) for b in (-1, 0, 1)], 'wrap')
    return painted(rng, size, near, own, len(middles), 'wrap')


def uppermost():
    """Flat stones that lie on top and reach a little over; below them their shadow on the wall."""
    rng, size, across = np.random.default_rng(34), (WIDE, TOP), 4
    foot = TOP - HANGS
    middles = np.array([((a + 0.5 + rng.uniform(-0.14, 0.14)) * WIDE / across, foot / 2) for a in range(across)], np.float32)
    seams = ('nearest', 'wrap')  # up and down it ends, to the sides it goes on
    near, own = stones(rng, size, middles, [(a * WIDE, 0) for a in (-1, 0, 1)], seams)
    y = np.mgrid[0:TOP, 0:WIDE][0].astype(np.float32)
    lies = rng.uniform(6, 24, across)[own] + 5 * soft(rng, size, 22, seams)  # each a little higher or lower
    near = wall.both(near, np.minimum(y - lies, foot + 3 * soft(rng, size, 14, seams) - y), 15)
    paint = painted(rng, size, near, own, across, seams)
    solid = np.clip(near * 0.8 + 0.9, 0, 1)
    under = np.clip(1 - (y - foot) / HANGS, 0, 1) ** 1.6 * (y > foot - 14) * 0.5
    alpha = solid + (1 - solid) * under
    paint = (paint * solid[..., None] + INK * ((1 - solid) * under)[..., None]) / np.maximum(alpha, 1e-3)[..., None]
    return np.dstack([paint, alpha * 255])


if __name__ == '__main__':
    for name, picture in {'garden-wall': body(), 'garden-wall-top': uppermost()}.items():
        out = wall.OUT / f'{name}.webp'
        Image.fromarray(np.clip(picture, 0, 255).astype(np.uint8)).save(out, quality=80, method=6)
        print(name, picture.shape[1::-1], round(out.stat().st_size / 1024, 1), 'KB')
