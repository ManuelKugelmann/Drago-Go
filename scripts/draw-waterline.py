"""The water round what stands in it at a meeting, by code alone: python scripts/draw-waterline.py -> public/art/encounter/waterline.webp

The water closes over the foot of a rock in a bow that hangs lowest in the middle, with a pale edge right at the stone, its dark mirror image below that and two
broken rings farther out. Grey in itself: at every place it takes on the tone of the water there (src/data/extents.js, takes)."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'public/art/encounter/waterline.webp'
W, H, FINE = 420, 150, 3
LINE, SAG = 34, 40  # px from the top to the waterline at both sides, and how much lower it hangs in the middle
HALF = 158          # px from the middle to where the bow ends beside the rock

rng = np.random.default_rng(11)
w, h = W * FINE, H * FINE
y, x = np.indices((h, w)).astype(np.float32) / FINE
u = (x - W / 2) / HALF


def wave(size, seed):
    small = np.random.default_rng(seed).standard_normal(int(W / size) + 4).astype(np.float32)
    return cv2.resize(small[None], (w, 1), interpolation=cv2.INTER_CUBIC)[0]


def bow(widen, seed, lively=1.2):
    """How far below the top a ring lies in every column; widen: how much larger than the waterline it is."""
    v = np.clip(1 - (u[0] / (1 + widen)) ** 2, 0, 1)
    return LINE + SAG * (1 + widen * 1.5) * np.sqrt(v) + wave(26, seed) * lively, np.abs(u[0]) < 1 + widen


def stroke(at, there, thick, gaps, seed):
    """A line of the brush along it, thicker in the middle, running thin at its ends, with gaps."""
    body = np.clip(1.15 - (np.abs(u[0]) / 1.12) ** 4, 0, 1) * np.clip(wave(30, seed) * .5 + 1 - gaps, 0, 1) * there
    return np.clip((thick * body - np.abs(y - at)) / .9 + .5, 0, 1) * (body > .04)


line, inside = bow(0, 3, .7)
below = y - line  # px under the waterline
ends = np.clip((1 - np.abs(u)) / .10, 0, 1)
water = np.clip(below / 1.2 + .5, 0, 1) * np.clip(1 - below / 44, 0, 1) ** .8 * inside * ends
mirror = np.clip(1 - below / 26, 0, 1) * np.clip(1.1 - u ** 2, 0, 1)
tone = 150 - 62 * mirror + 7 * np.sin(below / 2.6 + wave(40, 9) * 1.2) * np.clip(below / 12, 0, 1)

colour, alpha = np.repeat(tone[..., None], 3, 2), water * .96
for widen, thick, gaps, strength, seed in ((0, 1.4, .25, .8, 4), (.09, .95, .6, .5, 5), (.2, .8, .85, .36, 6)):
    at, there = bow(widen, seed + 20)
    light = stroke(at if widen else line, there, thick, gaps, seed) * strength
    colour = colour * (1 - light[..., None]) + 236 * light[..., None]
    alpha = np.maximum(alpha, light)

out = np.dstack([colour, alpha * 255])
small = cv2.resize(np.dstack([out[..., :3] * alpha[..., None], out[..., 3]]), (W, H), interpolation=cv2.INTER_AREA)
small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
Image.fromarray(small.clip(0, 255).round().astype(np.uint8)).save(OUT, quality=88, method=6)
print(OUT.name, round(OUT.stat().st_size / 1024, 1), 'KB')
