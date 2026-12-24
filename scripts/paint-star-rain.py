"""Falling stars for "Funkenfluss" (power of the sky dragons): public/art/things/star-rain.webp, 256 x 640, goes on at all four sides.

  python scripts/paint-star-rain.py
Each star has four rays like the sparks of the game (`twinkle` in src/games/ember/sprites.js) and draws a thin fading trail upwards.
"""
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'things' / 'star-rain.webp'
WIDE, HIGH = 256, 640
CREAM, LILAC = np.array([255, 244, 214]), np.array([196, 200, 236])
# x, y of the star, its size, length of the trail
STARS = [(44, 150, 17, 190), (196, 60, 12, 130), (120, 330, 20, 230), (222, 420, 15, 170), (66, 520, 12, 120), (158, 600, 9, 90), (18, 340, 8, 80)]

y, x = np.mgrid[0:HIGH, 0:WIDE].astype(float)
light, warm = np.zeros((HIGH, WIDE)), np.zeros((HIGH, WIDE))
for sx, sy, size, trail in STARS:
    dx = (x - sx + WIDE / 2) % WIDE - WIDE / 2
    dy = (y - sy + trail * 0.6 + HIGH / 2) % HIGH - HIGH / 2 - trail * 0.6  # the middle of star and trail, so neither is cut at an edge
    up = np.clip(-dy / trail, 0, 1)
    tail = np.exp(-(dx / (size * 0.17 * (1 - up) + 0.6)) ** 2) * (1 - up) ** 1.6 * (dy < 0) * 0.75
    # four rays, the upright ones longer: |x/a|^p + |y/b|^p < 1 with p below 1 is such a star
    shape = (np.abs(dx) / (size * 0.72)) ** 0.62 + (np.abs(dy) / (size * 1.1)) ** 0.62
    star = np.clip((1 - shape) * size * 0.35, 0, 1)
    glow = np.exp(-(dx ** 2 + dy ** 2) / (size * 0.95) ** 2) * 0.4
    light = 1 - (1 - light) * (1 - np.clip(tail, 0, 1)) * (1 - star) * (1 - glow)
    warm = np.maximum(warm, np.clip(star + glow * 1.6, 0, 1))
colour = LILAC + (CREAM - LILAC) * warm[..., None]
Image.fromarray(np.dstack([colour, light * 255]).round().astype(np.uint8)).save(OUT, quality=86, method=6)
print(OUT.name, OUT.stat().st_size)
