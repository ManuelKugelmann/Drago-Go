"""Chest and gate of the adventure places in 320 px instead of 192: today's pictures (their colours, their softened lines) with the fine detail of their larger originals.

  python -X utf8 scripts/finer-things.py <folder of originals> [folder]      writes public/art/adventure/{chest-closed,chest-open,gate-closed,gate-open}.webp

Once only: it starts from the pictures of 192 px. No line gets darker than the darkest today's picture has close by, so nothing is outlined in black again.
Then scripts/weather-things.py makes the iron, snow, cave, forest and desert ones out of them.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, label, maximum_filter, minimum_filter
from scipy.optimize import minimize

ART = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'adventure'
FROM, OUT = Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else ART
PX = 320
THINGS = {'chest-closed': 'chest-closed', 'chest-open': 'chest-open', 'gate-closed': 'gate-closed', 'gate-open': 'gate-closed'}  # today's -> its original; the posts of the open gate are those of the shut one
NEAR = 5  # px: so close by is looked for the darkest and the brightest
PINHOLE = 100  # px: smaller ones in the middle of a thing are closed
RIM = .16  # its edge is sharper than today's, which mixes with the ground: so much brighter its line has the same tone


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def grey(a): return a[..., :3].mean(-1)
def each(a, how): return np.stack([np.asarray(how(Image.fromarray(a[..., i]))) for i in range(a.shape[-1])], -1)
def large(a): return each(a, lambda one: one.resize((PX, PX), Image.BICUBIC))


def read(path):
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]
    return a


def seen(original, size, k, x, y):
    """The original as it lies in a picture of that size: one of its px is k of ours."""
    first = original if k >= 1 else np.stack([gaussian_filter(original[..., i], .5 * (1 / k ** 2 - 1) ** .5) for i in range(4)], -1)
    return each(first, lambda one: one.transform((size, size), Image.AFFINE, (1 / k, 0, x, 0, 1 / k, y), Image.BICUBIC))


def lies(original, today):
    """-> k, x, y with which the original covers today's picture best"""
    (t0, l0), (_, r0) = (f(np.argwhere(original[..., 3] > .5), 0) for f in (np.min, np.max))
    (t1, l1), (_, r1) = (f(np.argwhere(today[..., 3] > .5), 0) for f in (np.min, np.max))
    k = (r1 - l1) / (r0 - l0)
    first = [k, l0 - l1 / k, t0 - t1 / k]
    miss = lambda v: float(((lambda w: grey(w) + .6 * w[..., 3] - grey(today) - .6 * today[..., 3])(seen(original, len(today), *v)) ** 2).mean())
    around = [first, [k * 1.02, *first[1:]], [k, first[1] + 3, first[2]], [k, first[1], first[2] + 3]]
    return minimize(miss, first, method='Nelder-Mead', options=dict(initial_simplex=around, maxiter=90)).x


def alike(a, b):
    """0..1: where two pictures show the same"""
    x, y, xx, yy, xy = [gaussian_filter(v, 3) for v in (grey(a), grey(b), grey(a) ** 2, grey(b) ** 2, grey(a) * grey(b))]
    return smooth(.55, .85, (xy - x * y) / np.sqrt(np.maximum(xx - x * x, 2e-5) * np.maximum(yy - y * y, 2e-5))) * smooth(.25, .08, gaussian_filter(np.abs(a[..., 3] - b[..., 3]), 1.5))


laid = {}
for name, source in THINGS.items():
    own, shut = read(ART / f'{name}.webp'), read(ART / f'{source}.webp')
    if len(own) != 192: sys.exit(f'{name} is not today\'s picture of 192 px any more')
    if source not in laid:
        original = next(FROM.rglob(f'{source}.webp'))
        original = read(original)
        k, x, y = lies(original, shut)
        laid[source] = shut, seen(original, PX, k * PX / 192, x, y), large(seen(original, 192, k, x, y))
    shut, fine, coarse = laid[source]
    much = np.clip(large(alike(own, shut)[..., None].astype(np.float32))[..., 0], 0, 1) if name != source else 1
    whole = large(own)
    alpha = np.clip(whole[..., 3] + much * (fine[..., 3] - coarse[..., 3]), 0, 1)
    holes, _ = label(alpha < .98)
    alpha[(np.bincount(holes.ravel())[holes] < PINHOLE) & (holes > 0)] = 1
    colour = np.clip(whole[..., :3] / np.maximum(whole[..., 3:], 1e-3), 0, 1)
    light, solid = grey(colour), whole[..., 3] > .6
    low, high = minimum_filter(np.where(solid, light, 1), NEAR), maximum_filter(np.where(solid, light, 0), NEAR)
    wanted = light * (1 + much * (np.clip((grey(fine) + .06) / (grey(coarse) + .06), .5, 1.8) - 1))
    held = np.where(low <= high, np.clip(wanted, low, np.maximum(high * 1.06, low)), light) * (1 + RIM * much * smooth(3, 1, distance_transform_edt(alpha > .5)))
    colour = np.clip(colour * (held / np.maximum(light, 1e-3))[..., None], 0, 1)
    Image.fromarray((np.dstack([colour, alpha]) * 255 + .5).astype(np.uint8)).save(OUT / f'{name}.webp', quality=86, method=6)
