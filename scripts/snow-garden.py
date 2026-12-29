"""The garden while snow lies, public/art/garden/snow/: lawn.webp with its wall, trees.webp and trees-far.webp, and sky.webp with
its hills, by code out of the painted ones; and public/art/land/garden-wall-snow.webp, the wall behind the endless land.
Snow lies where the painting has its light, on the upper side of every clump of leaves, on the wall and all over the lawn; what is left between keeps
its drawing in quiet, cool colours.

  python scripts/snow-garden.py <folder>

The lawn is made out of lawn-wash.webp in that folder, and laid beside it as lawn-wash-snow.webp: scripts/paint-lawn-snow.py paints it over.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART, noise
from tone import to_lab, to_rgb

WASHED = Path(sys.argv[1])

SHADE, LIGHT = np.array((178, 195, 220), np.float32), np.array((248, 249, 251), np.float32)  # of the snow
FOOT = ((0, 457), (276, 427), (471, 404), (643, 391), (804, 380), (1080, 376), (1356, 379), (1528, 388), (1700, 402), (1884, 420), (2034, 441), (2160, 457))  # px of the lawn's painting: where the wall meets it
soft = lambda field, px: cv2.GaussianBlur(field.astype(np.float32), (0, 0), px)
step = lambda low, high, field: (lambda t: t * t * (3 - 2 * t))(np.clip((field - low) / (high - low), 0, 1))
lower = lambda field, px: np.pad(field, ((px, 0), (0, 0)))[:len(field)]  # moved down
over = lambda under, colour, share: under * (1 - share[..., None]) + colour * share[..., None]


def load(file):
    picture = np.asarray(Image.open(file).convert('RGBA')).astype(np.float32)
    return picture[..., :3], picture[..., 3] / 255


def lab(rgb):
    return to_lab(rgb / 255).astype(np.float32) * 100


def cold(colours, left, brighter=0.0):
    """The same drawing with so much of its colour left, a little bluer."""
    return to_rgb(np.dstack([colours[..., 0] + brighter, colours[..., 1] * left - 0.3, colours[..., 2] * left - 1.6]) / 100) * 255


def snow(lit):
    return SHADE + (LIGHT - SHADE) * lit[..., None]


def crowns(name, fine, share):
    """fine: px, how fine its leaves are drawn; share: how much of the leaves is covered."""
    rgb, alpha = load(ART / f'garden/{name}.webp')
    colours = lab(rgb)
    light, whole = colours[..., 0], np.maximum(soft(alpha, fine), 1e-3)
    even, broad = soft(light * alpha, fine) / whole, soft(light * alpha, fine * 7) / np.maximum(soft(alpha, fine * 7), 1e-3)
    leaves = step(-1, 1.6, soft((colours[..., 2] - 0.9 * colours[..., 1]) * alpha, 2) / np.maximum(soft(alpha, 2), 1e-3) - 3.4)  # trunks and branches are brown, not green
    upper = (soft(alpha * leaves, fine * 5) - lower(soft(alpha * leaves, fine * 5), round(fine * 9))) * 26  # more on the upper side of a crown than below
    much = even + 0.5 * (even - broad) + upper + 1.6 * noise(np.random.default_rng(4), *alpha.shape, fine * 3, fine * 4)  # every clump has its own light and shade
    edge = np.percentile(much[(leaves > 0.8) & (alpha > 0.9)], 100 - share)
    lies = step(edge - 0.9, edge + 0.9, much) * leaves
    lies = np.maximum(lies, step(0.35, 0.6, np.clip(alpha - lower(soft(alpha, 1), fine), 0, 1)) * leaves) * step(0.2, 0.7, alpha)  # and along its upper edge
    below = np.clip(lower(soft(lies, 1), fine) - lies, 0, 1)  # the snow throws a little shade on the leaves under it
    top = np.percentile(much[lies > 0.9], 80)
    ink = np.clip((even - light - 2) / 14, 0, 1)
    lit = np.clip((much - edge) / (top - edge), 0, 1) ** 0.8 * (1 - 0.6 * step(0, 1, np.clip(soft(lies, fine) - 0.55, 0, 1) < 0.18)) - 0.5 * ink  # rounded: cooler towards its rim
    out = cold(colours, 0.42, 3) * (1 - 0.28 * below[..., None])
    return np.dstack([over(out, snow(np.clip(0.12 + 0.88 * lit, 0, 1)), lies * 0.96), alpha * 255])


def walled(rgb, alpha, top, foot, field):
    """A lawn with a wall behind it. top, foot: of the wall, px in every column; field(seed, high, across, along): soft noise."""
    high, wide = alpha.shape
    y = np.arange(high)[:, None]
    colours = lab(rgb)
    size = (foot - top) / 104  # where the wall is nearer, its snow is thicker
    wave = lambda px, seed: field(seed, 1, 1, px)[0]

    # the lawn: broad light and shade as painted, a few blades still look out
    light, broad = colours[..., 0], soft(colours[..., 0], 16)
    least, most = np.percentile(broad[y[:, 0] > foot.max() + 13], (3, 96))
    lit = 0.25 + 0.75 * np.clip((broad - least) / (most - least), 0, 1) + 0.05 * field(12, high, 20, 170)
    blades = np.clip((soft(light, 5) - light - 2) / 12, 0, 1) * step(0, 24, y - foot)
    white = over(snow(np.clip(lit, 0, 1)), np.array((122, 132, 128), np.float32), blades * 0.6)

    # the wall in quiet colours; a drift against its foot, and a thick cap with rolling lower edge on it
    out = cold(colours, 0.4, 3)
    drift = foot - size * np.maximum(9, 17 + 7 * wave(90, 3) + 3 * wave(26, 4))
    lies = step(-1.5, 1.5, y - drift)
    grass = np.clip((soft(light, 7) - light) / 14, 0, 1) * step(size * 2, size * 7, foot - y)  # its tufts look out of the drift
    out = over(out, white * 0.97, lies * (1 - 0.75 * grass))
    out = over(out, np.array((120, 138, 170), np.float32), 0.35 * lies * step(9, 0, np.abs(y - drift - 3)))  # the drift's own soft edge
    crest, brim = top - size * np.maximum(3.5, 9 + 4 * wave(60, 5) + 1.6 * wave(18, 6)), top + size * np.maximum(3.5, 9 + 6 * wave(44, 7) + 2.4 * wave(15, 8))
    cap = step(-1, 1, y - crest) * step(-1, 1, brim - y)
    out = over(out, np.array((92, 104, 128), np.float32), 0.45 * step(size * 7, 0, y - brim) * step(-1, 1, y - brim) * (alpha > 0.5))  # its shade on the stones
    part = np.clip((y - crest) / np.maximum(brim - crest, 1), 0, 1)
    out = over(out, snow(1 - 0.85 * part ** 2.2), cap)
    line = np.clip(1 - np.abs(y - crest - 0.7) / 1.3, 0, 1) * 0.35 + np.clip(1 - np.abs(y - brim) / 1.3, 0, 1) * 0.5
    out = over(out, np.array((96, 112, 142), np.float32), line)
    return np.dstack([out, np.maximum(alpha, cap) * 255])


def lawn():
    rgb, alpha = load(WASHED / 'lawn-wash.webp')
    x = np.arange(alpha.shape[1])
    foot, top = soft(np.interp(x, *zip(*FOOT))[None], 30)[0], soft((alpha > 0.5).argmax(0)[None], 12)[0]
    return walled(rgb, alpha, top, foot, lambda seed, high, across, along: noise(np.random.default_rng(seed), high, len(x), across, along))


def strip():
    """The same wall as it stands behind the endless land (unroll-wall.py), with 16 px more air for the snow on it. It goes on without an end: three of it side by side, of which the middle one is kept."""
    picture = np.pad(np.asarray(Image.open(ART / 'land/garden-wall.webp').convert('RGBA')).astype(np.float32), ((16, 0), (0, 0), (0, 0)))
    wide = picture.shape[1]
    def field(seed, high, across, along):
        few = np.random.default_rng(seed).standard_normal((max(2, int(high / across) + 2), round(wide / along))).astype(np.float32)
        big = cv2.resize(np.tile(few, 3), (wide * 3, max(high, few.shape[0] * across)), interpolation=cv2.INTER_CUBIC)
        return big[:high]
    whole = np.tile(picture, (1, 3, 1))
    out = walled(whole[..., :3], whole[..., 3] / 255, np.full(wide * 3, 20.0, np.float32), np.full(wide * 3, 124.0, np.float32), field)[:, wide:2 * wide]
    ends = step(0, 1, (np.arange(len(out)) - len(out) + 70) / 68)[:, None, None]  # its last row is one colour, as in summer
    out[..., :3] += (out[-70:, :, :3].mean((0, 1)) - out[..., :3]) * ends
    return out


def sky():
    """Only the hills at its lower edge turn white; what is far stays in the haze."""
    rgb = np.asarray(Image.open(ART / 'garden/sky.webp').convert('RGB')).astype(np.float32)
    colours = lab(rgb)
    y = np.arange(len(rgb))[:, None] / len(rgb)
    green = step(0, 3, soft(-colours[..., 1] + 0.55 * colours[..., 2], 3) - 1.2) * step(0.5, 0.62, y)
    near = np.clip(soft(green, 4) * 1.15, 0, 1)
    light = soft(colours[..., 0], 2)
    low, high = np.percentile(light[near > 0.8], (4, 96))
    lit = 0.35 + 0.65 * np.clip((light - low) / (high - low), 0, 1)
    return over(rgb, snow(lit) * np.array((0.96, 0.98, 1), np.float32), near * 0.9)


(ART / 'garden/snow').mkdir(exist_ok=True)
Image.fromarray(sky().clip(0, 255).round().astype(np.uint8)).save(ART / 'garden/snow/sky.webp', quality=80, method=6)
Image.fromarray(lawn().clip(0, 255).round().astype(np.uint8), 'RGBA').save(WASHED / 'lawn-wash-snow.webp', lossless=True)
for name, picture in (('garden/snow/trees', crowns('trees', 3, 46)), ('garden/snow/trees-far', crowns('trees-far', 2, 46)), ('land/garden-wall-snow', strip())):
    file = ART / f'{name}.webp'
    Image.fromarray(picture.clip(0, 255).round().astype(np.uint8), 'RGBA').save(file, quality=80, method=6)
    print(file.name, picture.shape[1::-1], file.stat().st_size)
