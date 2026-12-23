"""The meadow with the path of the school years: public/art/school/class-path.webp, 768 x 1344, and where its 13 stones lie.

  python scripts/paint-class-path.py guide.png   writes the drawing that shows the painter the course of the path
  python scripts/paint-class-path.py             finishes the painting (scripts/school/path.webp, FLUX.2 klein 4B on our own computer, painted over that
                                                 drawing) and prints the stones: x, y and the width of the path there, in percent of the picture
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public' / 'art' / 'school' / 'class-path.webp'
WIDE, HIGH, FAR = 768, 1344, 300  # FAR: px down to where the ground would end
STONES = 13


def hill(x):
    return FAR - 70 * np.exp(-((x - 384) / 300) ** 2) + 30


def path(steps):
    """The middle of the path from the lower edge to the hill: [(x, y, half its width)]."""
    t = np.linspace(0, 1, steps)
    y = HIGH + 30 - (HIGH + 30 - (hill(384) + 6)) * t
    near = (y - FAR) / (HIGH - FAR)
    swing = 250 * (0.32 + 0.68 * near) * np.sin(t * np.pi * 4) * (1 - 0.15 * t) * np.minimum(1, (1 - t) * 6)
    return np.stack([384 + swing, y, 13 + 62 * np.maximum(near, 0) ** 0.9], 1)


def guide(name):
    picture = Image.new('RGB', (WIDE, HIGH), (150, 196, 226))
    pen = ImageDraw.Draw(picture)
    pen.polygon([(0, HIGH)] + [(x, hill(x)) for x in range(0, WIDE + 1, 8)] + [(WIDE, HIGH)], fill=(142, 170, 96))
    for more, colour in ((2, (120, 140, 80)), (0, (214, 190, 150))):
        for x, y, r in path(400): pen.ellipse((x - r - more, y - r * 0.38 - more, x + r + more, y + r * 0.38 + more), fill=colour)
    picture.filter(ImageFilter.GaussianBlur(1.5)).save(name)


def finish():
    paint = np.asarray(Image.open(HERE / 'school' / 'path.webp').convert('RGB'), np.float32)
    # soft things have no line: the thin dark lines in the sky are filled from beside them
    y, x = np.mgrid[0:HIGH, 0:WIDE]
    sky = np.clip((hill(x) - 7 - y) / 5, 0, 1)[..., None]
    filled = np.stack([ndimage.gaussian_filter(ndimage.grey_closing(paint[..., c], 9), 1.6) for c in range(3)], 2)
    paint = paint * (1 - sky) + filled * sky
    grey = paint.mean(2, keepdims=True)
    paint = grey + (paint - grey) * 1.28  # a little deeper, it came out pale
    paint = 255 * (np.clip(paint, 0, 255) / 255) ** 1.14
    Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8)).save(OUT, quality=84, method=6)
    print(OUT.name, round(OUT.stat().st_size / 1024, 1), 'KB')
    # the stones: from the lower edge to the hill, closer together where the path is narrow
    way = path(4000)
    inside = way[(way[:, 1] < HIGH - 62) & (way[:, 1] > hill(384) + 26)]
    step = np.hypot(np.diff(inside[:, 0]), np.diff(inside[:, 1]) / 0.6) / (inside[1:, 2] + 26)  # a way seen at a slant
    far = np.concatenate([[0], np.cumsum(step)])
    for k in range(STONES):
        x, y, r = inside[np.searchsorted(far, far[-1] * k / (STONES - 1) - 1e-9)]
        print(f'{k + 1}: [{x / WIDE * 100:.1f}, {y / HIGH * 100:.1f}, {2 * r / WIDE * 100:.1f}],')


if __name__ == '__main__':
    guide(sys.argv[1]) if len(sys.argv) > 1 else finish()
