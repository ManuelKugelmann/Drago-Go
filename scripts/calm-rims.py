"""Takes the small steps out of the cliffs of Brückenbauer, public/art/builder/bank-*.webp, once, after build-builder-lands.py and trim-banks.py: the paintings have them from the rough model
they were made over. Steps give themselves away: looked at closely their edges run only level or upright, though as a whole they go another way; leaves and grass run every way and stay as they are.
There every spot becomes the mean of its neighbours along the line that runs through it, and the edge is made crisp again.

  python scripts/calm-rims.py [land …]
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'builder'
TONE = np.float32((0.3, 0.59, 0.11, 0.5))
REACH = 9              # px a line is followed to either side
STEPPED = (0.16, 0.40) # from where on edges count as stepped, and where they do for sure
INNER = ('ice',)       # lands whose bright rim of snow must stay: only what lies inside is calmed


def step(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def blurred(a, wide): return cv2.GaussianBlur(a, (0, 0), wide)
def slopes(grey): return cv2.Scharr(grey, -1, 1, 0) / 16, cv2.Scharr(grey, -1, 0, 1) / 16


def along(a):
    """a: high x wide x 4, colour times cover. -> every spot as the mean along its line, where there is a clear one"""
    gx, gy = slopes(blurred(a @ TONE, 1)); xx, xy, yy = (blurred(v, 5) for v in (gx * gx, gx * gy, gy * gy)); turn = 0.5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2; dx, dy = np.cos(turn), np.sin(turn)
    clear = step((np.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy + 1e-5) - 0.30) / 0.32) * step((xx + yy) / 2.5e-3); y0, x0 = np.indices(xx.shape).astype(np.float32); total, weight = a.copy(), 1
    for way in (-1, 1):
        x, y, ux, uy = x0, y0, dx * way, dy * way
        for k in range(1, REACH + 1):
            x, y, much = x + ux, y + uy, np.exp(-(k / REACH * 1.5) ** 2); total += much * cv2.remap(a, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); weight += much
            nx, ny = (cv2.remap(v, x, y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE) for v in (dx, dy)); same = np.where(nx * ux + ny * uy < 0, -1, 1).astype(np.float32); ux, uy = nx * same, ny * same
    return a + (total / weight - a) * clear[..., None]


def stepped(a):
    """1 where all edges round a spot run level or upright, 0 where they run every way."""
    gx, gy = slopes(a @ TONE); much = gx * gx + gy * gy; four = ((gx * gx - gy * gy) ** 2 - 4 * (gx * gy) ** 2) / np.maximum(much, 1e-7)
    return step((blurred(blurred(four, 7) / (blurred(much, 7) + 2e-5), 3) - STEPPED[0]) / (STEPPED[1] - STEPPED[0]))


def calmed(a, inner=False):
    line, near = along(a), np.ones((5, 5), np.uint8); crisp = np.clip(line + 0.9 * (line - blurred(line, 1.6)), cv2.erode(line, near), cv2.dilate(line, near)); share = stepped(a)
    if inner: share = share * blurred(step((cv2.erode(a[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) - 0.6) / 0.3), 2)
    return a + (crisp - a) * share[..., None]


if __name__ == '__main__':
    for file in sorted(OUT.glob('bank-*.webp')):
        land = file.stem.split('-')[1]
        if sys.argv[1:] and land not in sys.argv[1:]: continue
        was = np.asarray(Image.open(file).convert('RGBA')).astype(np.float32) / 255; cover = was[..., 3:]; now = calmed(np.dstack([was[..., :3] * cover, cover]), land in INNER); cover = now[..., 3:].clip(0, 1)
        colour = np.where(cover > 0.02, now[..., :3] / np.maximum(cover, 0.02), was[..., :3]); before = file.stat().st_size
        Image.fromarray((np.dstack([colour, cover]).clip(0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(file, quality=84, method=6, alpha_quality=80); print(file.name, before // 1024, '->', file.stat().st_size // 1024, 'KB')
