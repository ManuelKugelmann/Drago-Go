"""What is seen far behind the places inside the hollow world, public/art/backdrops/, by code out of the caverns painted for each land:

  <land>-far.webp                the upper part of a cavern, softly lit and in haze; where it is open to the light a far landscape lies in the mist
  <land>-left.webp, -right.webp  the walls that stand nearer at both sides, cut out along their painted outlines

  python scripts/build-backdrops.py <folder with the originals of the paintings>

Which place belongs to which land: src/data/backdrops.js.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from joinery import ART

ORIGINALS, OUT = Path(sys.argv[1]), ART / 'backdrops'
WIDE, HIGH = 2944, 896
# far: the cavern; air: the haze above, in the middle, at the foot; lift, rich: softer light, stronger colours; clear: how much of the painting comes through the haze
# view: the landscape in the light, its part of the picture, how wide, its middle and its foot, and where the mist over it ends, as shares of its height
# open: the opening between two outlines, px of the painting: rows, and the edge in each of them
# walls: the painting, its light as above, and the outlines
LANDS = {
    'forest': {
        'far': 'nests-wide-joined.png', 'air': ((0.70, 0.84, 0.74), (0.88, 0.94, 0.80), (0.96, 0.96, 0.84)), 'lift': 2.1, 'rich': 1.35, 'clear': 0.74,
        'view': {'art': 'garden/sky.webp', 'box': (200, 262, 1000, 430), 'wide': 900, 'middle': 1400, 'foot': 900, 'mist': (0.10, 0.42)},
        'open': {'left': ((300, 340, 430, 520, 600, 623), (770, 764, 745, 800, 800, 770)), 'right': ((300, 420, 520, 623), (1080, 1090, 1150, 1165))},
        'walls': {
            'art': 'cave-forest-wide-joined.png', 'air': (0.84, 0.92, 0.80), 'lift': 2.1, 'rich': 1.3, 'clear': 0.84,
            'left': ((-20, -20), (520, -20), (566, 60), (632, 188), (560, 300), (440, 436), (372, 540), (346, 650), (362, 760), (420, 880), (452, 932), (560, 1000), (640, 1130), (650, 1364), (-20, 1364)),
            'right': ((2068, -20), (1440, -20), (1500, 130), (1640, 230), (1760, 370), (1810, 520), (1700, 660), (1540, 800), (1410, 900), (1390, 1010), (1440, 1090), (1390, 1364), (2068, 1364)),
        },
    },
}
SHAFTS = ((1010, 120, 0.16), (1215, 70, 0.12), (1390, 150, 0.10))  # light that falls in: where it comes in and how wide, px of the far picture; how strong
WALL = {'high': 980, 'beside': 150, 'size': 0.72}  # so much of a wall's height is used, so many px at the painting's edge are not; its size against the painting

rise = lambda low, high, field: (lambda t: t * t * (3 - 2 * t))(np.clip((field - low) / (high - low), 0, 1))
loaded = lambda file: np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255
sized = lambda picture, wide, high: cv2.resize(picture, (wide, high), interpolation=cv2.INTER_LANCZOS4).clip(0, 1)


def lit(picture, lift, rich):
    soft = 1 - (1 - picture) ** lift
    grey = soft.mean(2, keepdims=True)
    return (grey + (soft - grey) * rich).clip(0, 1)


def saved(name, picture):
    Image.fromarray((picture.clip(0, 1) * 255 + 0.5).astype(np.uint8)).save(OUT / f'{name}.webp', quality=84, method=6)


def far(air, lift, rich, clear, view, open, **land):
    y, x = np.mgrid[0:HIGH, 0:WIDE].astype(np.float32)
    down, across = (y / HIGH)[..., None], x / WIDE
    above, middle, low = (np.array(one, np.float32) for one in air)
    haze = above + (middle - above) * rise(0, 0.6, down) + (low - middle) * rise(0.45, 1, down)
    painting = loaded(ORIGINALS / land['far'])
    scale = WIDE / painting.shape[1]
    cavern = sized(painting[:round(HIGH / scale)], WIDE, HIGH)
    aside = np.maximum(rise(0.30, 0, across), rise(0.72, 1, across))[..., None]
    share = clear * (1 - 0.45 * rise(0.62, 1, down)) * (1 - 0.30 * aside)
    picture = haze * (1 - share) + lit(cavern, lift, rich) * share

    # the landscape, where the painting is bright between the two outlines
    left, top, right, bottom = view['box']
    wide = view['wide']
    high = round(wide * (bottom - top) / (right - left))
    x0, y0 = view['middle'] - wide // 2, view['foot'] - high
    land = haze.copy()
    land[y0:, x0:x0 + wide] = sized(loaded(ART / view['art'])[top:bottom, left:right], wide, high)[:HIGH - y0]
    seen = rise(*((y0 + share * high) / HIGH for share in view['mist']), down[..., 0]) * (1 - 0.5 * rise(0.93, 1, down[..., 0]))
    px, py = x / scale, y / scale
    bright = cv2.GaussianBlur(cavern.mean(2), (0, 0), 5)
    seen *= rise(-10, 70, px - np.interp(py, *open['left'])) * (1 - rise(-120, 60, px - np.interp(py, *open['right'])))
    seen *= np.where(px < 800, rise(0.55, 0.72, bright), 1) * (0.25 + 0.75 * rise(0.42, 0.66, bright))
    seen = 0.92 * seen[..., None]
    picture = picture * (1 - seen) + (land * 0.86 + haze * 0.14) * seen

    shafts = sum(strong * np.exp(-((x - at - y * 0.42) / broad) ** 4) for at, broad, strong in SHAFTS)[..., None]
    return picture + (1 - picture) * shafts * (1 - rise(0.55, 1, down)) * rise(0, 0.12, down)


def smooth(points, steps=8):
    """A smooth line through all the points and back to the first."""
    points, line = np.array(points, float), []
    t = np.linspace(0, 1, steps, endpoint=False)[:, None]
    for i in range(len(points)):
        a, b, c, d = (points[(i + k) % len(points)] for k in (-1, 0, 1, 2))
        line.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(point) for point in np.vstack(line)]


def wall(side, art, air, lift, rich, clear, **outlines):
    painting = loaded(ORIGINALS / art)
    high, wide = painting.shape[:2]
    shape = Image.new('L', (wide * 2, high * 2))
    ImageDraw.Draw(shape).polygon([(x * 2, y * 2) for x, y in smooth(outlines[side])], fill=255)
    shape = np.asarray(shape.resize((wide, high), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    across = np.where(shape.max(0) > 0.02)[0]
    part = np.s_[:WALL['high'], WALL['beside']:across.max() + 7] if side == 'left' else np.s_[:WALL['high'], across.min() - 6:wide - WALL['beside']]
    share = clear * (1 - 0.35 * np.clip(np.linspace(-1.5, 1, WALL['high']), 0, 1))[:, None, None]
    picture = np.dstack([np.array(air) * (1 - share) + lit(painting[part], lift, rich) * share, shape[part]]).astype(np.float32)
    picture = Image.fromarray((picture.clip(0, 1) * 255 + 0.5).astype(np.uint8))
    return np.asarray(picture.resize([round(length * WALL['size']) for length in picture.size], Image.LANCZOS)) / 255


OUT.mkdir(exist_ok=True)
for name, land in LANDS.items():
    saved(f'{name}-far', far(**land))
    for side in ('left', 'right'):
        saved(f'{name}-{side}', wall(side, **land['walls']))
