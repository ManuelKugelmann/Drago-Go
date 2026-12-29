"""The grass of the farm and of the hill of the first questions, public/art/farm/field.webp, and the way trodden into it, way.webp: in the hand of the garden's lawn (paint-lawn.py), as sheets that go
on over all their edges. The broad light and shade of a slope is no part of them, or one would see where they repeat; it comes from the ground (src/scene3d/drifts.js).

  python scripts/paint-field.py <folder with meadow-bare.png, as for paint-lawn.py>
"""
import importlib.util
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from by_example import cut, painted
from joinery import ART
from tone import to_rgb

FIELD, WAY, OVER = (1024, 1024), (256, 1024), 150               # px high and wide, powers of two; so far a sheet is painted on beyond its edge
EARTH = np.float32(((168, 134, 92), (196, 164, 116), (216, 187, 138), (229, 204, 158)))  # of the garden's way, from its shaded strokes to the light
spec = importlib.util.spec_from_file_location('lawn', Path(__file__).with_name('paint-lawn.py'))
lawn = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lawn)
rng, step = np.random.default_rng(9), lawn.step


def drift(size, across, down):
    """Soft patches that go on over all edges, about -2..2."""
    high, wide = size
    field = cv2.GaussianBlur(np.tile(rng.standard_normal(size), (3, 3)).astype(np.float32), (0, 0), across, sigmaY=down)[high:2 * high, wide:2 * wide]
    return field / field.std()


def closed(sheet, over):
    """sheet: painted on by `over` px to the right and below. -> without them, its edges fit to each other along a way on which nobody sees it"""
    for _ in range(2):
        wide = sheet.shape[1] - over
        first, second = sheet[:, wide:], sheet[:, :over]
        old, new = np.zeros(first.shape[:2], bool), np.zeros(first.shape[:2], bool)
        old[:, :3], new[:, -3:] = True, True
        shown = cv2.GaussianBlur(np.float32(cut(first, second, old, new)), (0, 0), 1.6)[..., None]
        sheet = np.concatenate([first * (1 - shown) + second * shown, sheet[:, over:wide]], 1).transpose(1, 0, 2)
    return sheet


def field():
    found, bare = lawn.sources()
    tones = np.float32([bare[y - 14:y + 14, x - 23:x + 23].reshape(-1, 3).mean(0) for x, y in lawn.SUN])
    light = 0.86 - 0.2 * step(0.2, 1.5, 0.75 * drift(FIELD, 90, 22) + 0.5 * drift(FIELD, 26, 8))
    light = np.pad(light, ((0, OVER), (0, OVER)), 'wrap')
    place = np.clip((1 - light) * 3, 0, 2.99)
    first = place.astype(int)
    share = (place - first)[..., None]
    sheet = closed(painted(tones[first] * (1 - share) + tones[first + 1] * share, found, seed=3, mends=50, rows=10 ** 4, reach=40), OVER)
    return to_rgb((sheet * (1, 1, 0.88) - (3, 0, 0)) / 100).clip(0, 1) * 255


def way():
    place = 2.1 + 0.42 * drift(WAY, 60, 14) + 0.2 * drift(WAY, 14, 4)
    for _ in range(34):                                          # flat strokes of shade, as where the ground dips a little
        x, y, half, deep, much = rng.uniform(0, WAY[1]), rng.uniform(0, WAY[0]), rng.uniform(26, 90), rng.uniform(3, 8), rng.uniform(0.5, 1.1)
        down, across = np.mgrid[:WAY[0], :WAY[1]].astype(np.float32)
        aside, off = (across - x + WAY[1] / 2) % WAY[1] - WAY[1] / 2, (down - y + WAY[0] / 2) % WAY[0] - WAY[0] / 2
        place -= much * step(1.1, 0.8, np.hypot(aside / half, (off - 3 * np.sin(aside / half * 2 + x)) / deep))
    place = np.clip(place, 0, 2.99)
    first = place.astype(int)
    share = step(0.2, 0.8, place - first)[..., None]
    return EARTH[first] * (1 - share) + EARTH[first + 1] * share


for name, picture, quality in (('field', field(), 78), ('way', way(), 80)):
    file = ART / f'farm/{name}.webp'
    Image.fromarray(picture.round().astype(np.uint8)).save(file, quality=quality, method=6)
    print(name, file.stat().st_size // 1000, 'KB')
