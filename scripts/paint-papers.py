"""Strips of paper with a word on them, as they are laid on a page (public/art/boards/): torn at both ends, cut at the long sides.

  python scripts/paint-papers.py   -> strip-1 .. strip-3, strip-pick, strip-good, strip-dim .webp, 320 x 112
They are laid as a border picture: 44 px at the left and at the right and 20 px above and below stay as they are, the middle is stretched.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
patches = import_module('paint-stones').patches
SIZE, FINE, END = (320, 112), 3, 44
CREAM, PICK, GOOD, DIM = (243, 233, 207), (240, 212, 146), (196, 206, 158), (210, 200, 182)
LINE, FIBRE = np.array([112, 88, 62], np.float32), np.array([253, 249, 238], np.float32)


def torn(rng, x, deep):
    """A torn end from top to bottom, around x."""
    ys = np.linspace(5, SIZE[1] - 5, 46)
    walk = np.cumsum(rng.normal(0, 1, len(ys)))
    walk -= np.linspace(walk[0], walk[-1], len(ys))
    return [(x + deep * w / (np.abs(walk).max() + 1e-6) + rng.normal(0, 0.5), y) for w, y in zip(walk, ys)]


def filled(points):
    mask = Image.new('L', (SIZE[0] * FINE, SIZE[1] * FINE), 0)
    ImageDraw.Draw(mask).polygon([(x * FINE, y * FINE) for x, y in points], fill=255)
    return np.asarray(mask.resize(SIZE, Image.LANCZOS), np.float32) / 255


def strip(seed, colour):
    rng, (wide, high) = np.random.default_rng(seed), SIZE
    left, right = torn(rng, 13, 6), torn(rng, wide - 13, 6)
    # the ends are uneven, the long sides straight where the picture is stretched
    sheet = filled(left + right[::-1])
    print_ = filled([(x + 4 + 2.2 * math.sin(y * 0.4 + seed), y) for x, y in left] + [(x - 4 - 2.2 * math.sin(y * 0.33 + seed), y) for x, y in right[::-1]])  # up to here its surface; beyond it the white fibres
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    ends = np.clip((END - 5 - np.minimum(x, wide - x)) / 14, 0, 1) * 1.0  # grain only there: the middle is stretched, a pattern in it would become stripes
    tone = (0.03 * patches(rng, SIZE, 7) + 0.022 * patches(rng, SIZE, 34) + 0.018 * (rng.random((high, wide)) - 0.5)) * ends
    paint = np.array(colour, np.float32) * (1 + tone[..., None])
    paint = paint * (1 - 0.07 * np.clip((y - high + 19) / 14, 0, 1)[..., None])  # it bends down a little below
    paint = paint + (255 - paint) * 0.25 * np.clip(1 - np.abs(y - 9) / 5, 0, 1)[..., None]
    paint = FIBRE * (1 - print_[..., None]) + paint * print_[..., None]
    inside = np.asarray(Image.fromarray(np.uint8(sheet * 255)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6)), np.float32)[..., None] / 255
    paint = LINE * (1 - inside) + paint * inside
    return Image.fromarray(np.dstack([np.clip(paint, 0, 255), sheet * 255]).astype(np.uint8))


if __name__ == '__main__':
    for name, seed, colour in (('strip-1', 1, CREAM), ('strip-2', 2, CREAM), ('strip-3', 3, CREAM), ('strip-pick', 4, PICK), ('strip-good', 5, GOOD), ('strip-dim', 6, DIM)):
        strip(seed, colour).save(OUT / f'{name}.webp', quality=86, method=6)
        print(name, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')
