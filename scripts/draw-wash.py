"""The edge of a watercolour on paper, as a mask for the pictures of a book: public/art/boards/wash.webp. By code alone.
Full in the middle; at the ends the strokes of a broad brush run out one by one, above and below the paint stops in an uneven line.

  python scripts/draw-wash.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards' / 'wash.webp'
WIDE, HIGH, FINE = 512, 256, 2  # it is drawn larger than it is saved

rnd = np.random.default_rng(11)
w, h = WIDE * FINE, HIGH * FINE
y, x = np.mgrid[0:h, 0:w].astype(np.float32)


def noise(across, down):
    field = cv2.GaussianBlur(rnd.normal(size=(h, w)).astype(np.float32), (0, 0), sigmaX=across, sigmaY=down)
    return field / field.std()


# how far a point lies inside, px: rows of strokes at the ends, a slow wave above and below
strokes = cv2.GaussianBlur(np.repeat(rnd.uniform(0, 1, h // 26 + 1), 26)[:h].astype(np.float32)[:, None], (1, 0), sigmaX=0.01, sigmaY=4)
ends = np.minimum(x - 14 - 46 * strokes, w - 14 - 46 * strokes[::-1] - x)
rims = np.minimum(y - 16, h - 16 - y) + 5 * noise(60, 1)[:1] + 2.4 * noise(9, 1)[:1]
corner = 74.0
inside = np.where((ends < corner) & (rims < corner), corner - np.hypot(np.maximum(corner - ends, 0), np.maximum(corner - rims, 0)), np.minimum(ends, rims))
inside = inside + 4 * noise(16, 5) + 2.2 * noise(4, 1.6)
cover = np.clip(inside / 9, 0, 1)
dry = np.clip((noise(26, 0.9) - 0.7) / 0.5, 0, 1) * np.clip(1 - ends / 80, 0, 1)  # the brush runs dry: the paper shows between its hairs
cover = cover * (1 - 0.75 * dry)
cover = np.asarray(Image.fromarray((cover * 255).astype(np.uint8)).resize((WIDE, HIGH), Image.LANCZOS))
Image.fromarray(np.dstack([np.zeros((HIGH, WIDE, 3), np.uint8), cover]), 'RGBA').save(OUT, quality=60, alpha_quality=70, method=6)
print(OUT.name, OUT.stat().st_size)
