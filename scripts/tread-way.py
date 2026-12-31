"""The way that is trodden through field and yard, public/art/farm/way.webp: straightened out of two paintings the game had once, of the ways to the market, stones, ruts and frayed edge and all, as a strip that goes on over both ends.

  python scripts/tread-way.py [--look folder]

A strip runs from left to right as one walks; over its whole height lies the way with a little beside it, see-through where grass grows (src/farm/ground.js: pathMesh)."""
import io
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

from by_example import cut
from joinery import ART
from tone import to_lab, to_rgb

KEPT = 'b37c555b1'                               # the commit with the two paintings as they were when the way was taken out of them
SIZE, BESIDE, OVER = (256, 2048), 1.22, 90       # px high and wide, powers of two; so much wider than the way the strip is; so far two pieces lie over each other
LONG = 1.9                                       # a painted way is seen at a slant: so many times longer it is than it looks, against its width
# painting, first and last row, x where the way is in the first row; which of its sides is up
PIECES = [('ways-behind', 1492, 1772, 555, 1), ('ways-wide-behind', 796, 984, 965, 1), ('ways-behind', 1492, 1772, 555, -1), ('ways-wide-behind', 796, 984, 965, -1)]


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def sandy(paint):
    """How much each px is trodden earth, 0..1: redder than it is green, where grass is not. Stones that lie in it count as earth."""
    red, green, blue = (paint[..., n].astype(np.float32) for n in range(3))
    return step(4, 18, red - green + 0.15 * (red - blue - 40))


def straight(name, first, last, x, side):
    """-> Lab and how solid it is, along the way"""
    file = subprocess.run(['git', 'show', f'{KEPT}:public/art/deep/{name}.webp'], cwd=ART, capture_output=True, check=True).stdout
    paint = np.asarray(Image.open(io.BytesIO(file)).convert('RGB'))
    earth = sandy(paint)
    firm = cv2.morphologyEx((earth > 0.5).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    rims = []
    for y in range(first, last):
        row = np.flatnonzero(np.diff(np.pad(firm[y], 1).astype(int)))
        left, right = min(zip(row[::2], row[1::2]), key=lambda ends: 0 if ends[0] <= x <= ends[1] else min(abs(ends[0] - x), abs(ends[1] - x)))
        rims.append((left, right))
        x = (left + right) / 2
    rows = np.arange(first, last)
    left, right = (np.polyval(np.polyfit(rows - first, side_, 3), rows - first) for side_ in np.float32(rims).T)
    middle, half = (left + right) / 2, (right - left) / 2
    # the farther a row, the more of the way it shows: as much as it is narrower, once more
    along = np.cumsum(LONG * SIZE[0] / BESIDE / (2 * half) * (half.mean() / half))
    many = int(along[-1])
    y = np.interp(np.arange(many), along, rows)
    across = np.linspace(-BESIDE, BESIDE, SIZE[0])[:, None] * side
    maps = (np.float32(np.interp(y, rows, middle) + across * np.interp(y, rows, half)), np.float32(np.repeat(y[None], SIZE[0], 0)))
    solid = np.maximum(earth, cv2.erode(firm, np.ones((5, 5), np.uint8)).astype(np.float32))
    lab = to_lab(paint / 255).astype(np.float32) * 100
    strip = cv2.remap(np.dstack([lab, solid * 100]), *maps, cv2.INTER_CUBIC)
    strip[..., 3] *= 1 - step(1.08, 1.2, np.abs(across))
    return strip


def joined(first, second):
    """Laid over each other by OVER px and cut along the line on which nobody sees it."""
    one, two = first[:, -OVER:], second[:, :OVER]
    old, new = np.zeros(one.shape[:2], bool), np.zeros(one.shape[:2], bool)
    old[:, :3], new[:, -3:] = True, True
    shown = cv2.GaussianBlur(np.float32(cut(one, two, old, new)), (0, 0), 1.2)[..., None]
    return np.concatenate([first[:, :-OVER], one * (1 - shown) + two * shown, second[:, OVER:]], 1)


def even(piece):
    """With little of the broad light and shade of its painting, or one would see where it repeats; stones and strokes a little clearer, as they are seen smaller here."""
    lab, solid = piece[..., :3], np.clip(piece[..., 3:], 0, 100) / 100
    near = cv2.GaussianBlur(lab * solid, (0, 0), 46) / np.maximum(cv2.GaussianBlur(solid, (0, 0), 46)[..., None], 0.02)
    return np.dstack([near + (lab - near) * 1.15 - 0.7 * (near - EARTH), solid * 100])


EARTH = np.float32(to_lab(np.float32([[(0.815, 0.722, 0.55)]]))[0, 0] * 100)
if __name__ == '__main__':
    pieces = [even(straight(*piece)) for piece in PIECES]
    strip = pieces[0]
    for piece in pieces[1:]: strip = joined(strip, piece)
    strip = joined(strip, strip[:, :OVER + 1])[:, OVER:-1]
    print('long', strip.shape[1])
    strip = cv2.resize(strip, SIZE[::-1], interpolation=cv2.INTER_AREA if strip.shape[1] > SIZE[1] else cv2.INTER_CUBIC)
    colour, solid = np.clip(to_rgb(strip[..., :3] / 100), 0, 1), np.clip(strip[..., 3], 0, 100) / 100
    picture = Image.fromarray((np.dstack([colour, solid]) * 255).round().astype(np.uint8))
    file = ART / 'farm/way.webp'
    picture.save(file, quality=74, alpha_quality=60, method=6)
    print(file.stat().st_size // 1000, 'KB')
    if '--look' in sys.argv:
        ground = Image.new('RGBA', picture.size, (128, 158, 72, 255)); ground.alpha_composite(picture)
        ground.convert('RGB').save(f'{sys.argv[sys.argv.index("--look") + 1]}/way-look.png')
