"""Frames of chalk for a place where something is missing: uneven dashes with the grain of the stone in them, to be stretched as border pictures.

  python scripts/draw-chalk.py      -> public/art/boards/chalk.webp (corners as in a box), chalk-round.webp (corners of a hole), chalk-ring.webp (a small ring, not stretched)
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
WIDE = 320  # px of a picture while it is drawn; it is saved half as large
CHALK = (255, 247, 226)
FRAMES = {'chalk': (26, 11), 'chalk-round': (92, 11), 'chalk-ring': (143, 26)}  # radius of the corners, how thick the line is


def soft(rng, size, sigma):
    field = cv2.GaussianBlur(rng.standard_normal((size, size)).astype(np.float32), (0, 0), sigma)
    return field / field.std()


def frame(radius, line, rng):
    y, x = np.mgrid[0:WIDE, 0:WIDE].astype(np.float32) + 0.5
    half, grown = WIDE / 2 - line / 2 - 3.5, line / 11
    dx, dy = np.abs(x - WIDE / 2) - (half - radius), np.abs(y - WIDE / 2) - (half - radius)
    off = np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - radius  # from the middle of the line
    # the way round, so that dashes follow the line: measured on one eighth and turned, every side with its own dashes
    around = (np.arctan2(y - WIDE / 2, x - WIDE / 2) / (2 * np.pi)) % 1
    turn = np.linspace(0, 1, 4000, endpoint=False)
    reach = half / np.maximum(np.abs(np.cos(turn * 2 * np.pi)), np.abs(np.sin(turn * 2 * np.pi)))
    way = np.cumsum(reach) / reach.sum()
    at = np.interp(around, turn, way) * 8 * half
    drawn, start = np.zeros_like(at), 0.0
    while start < 8 * half - 20 * grown:
        long, gap = rng.uniform(26, 54) * grown, rng.uniform(14, 22) * grown
        long = min(long, 8 * half - start - 12 * grown)
        thick = line / 2 * rng.uniform(0.8, 1.1)
        end = np.abs(at - (start + long / 2)) - long / 2 + soft(rng, WIDE, 5) * 1.2
        side = np.abs(off + soft(rng, WIDE, 16) * 0.9) - thick + soft(rng, WIDE, 2.5) * 0.5
        drawn = np.maximum(drawn, np.clip(0.5 - np.maximum(end, side) / 1.6, 0, 1))
        start += long + gap
    grain = np.clip(0.9 + 0.13 * soft(rng, WIDE, 1.6), 0.45, 1)
    return drawn * grain


rng = np.random.default_rng(7)
for name, (radius, line) in FRAMES.items():
    alpha = frame(radius, line, rng)
    picture = np.dstack([np.full((WIDE, WIDE, 3), CHALK, np.uint8), (alpha * 200).astype(np.uint8)])
    Image.fromarray(picture, 'RGBA').resize((WIDE // 2, WIDE // 2), Image.LANCZOS).save(OUT / f'{name}.webp', quality=80, alpha_quality=80, method=6)
