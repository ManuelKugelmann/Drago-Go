"""The field of snow with hollows of the game Schneeball-Doppel: python scripts/paint-hollows.py -> public/art/boards/snow-field.webp

It is 4.6 x 4.6 cells large, the 4 x 4 hollows begin 0.3 cells from its edge.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
patches = import_module('paint-stones').patches


def snow_field(cell=180):
    rng, wide = np.random.default_rng(12), round(cell * 4.6)
    size = (wide, wide)
    y, x = np.mgrid[0:wide, 0:wide].astype(np.float32) + 0.5
    height = 7 * patches(rng, size, 6) + 3 * patches(rng, size, 17)
    for a in range(4):
        for b in range(4):
            wobble = 1 + 0.03 * math.sin(a * 2.1 + b)
            dx, dy = (x - (a + 0.8) * cell) / (cell * 0.44 * wobble), (y - (b + 0.8) * cell) / (cell * 0.44)
            r = (np.abs(dx) ** 2.7 + np.abs(dy) ** 2.7) ** (1 / 2.7)
            height += -27 / (1 + np.exp(np.minimum((r - 0.9) * 17, 60))) + 5 * np.exp(-((r - 1.06) / 0.09) ** 2)  # pressed in, with a small wall around it
    slope_y, slope_x = np.gradient(height)
    light = np.clip(0.5 + (slope_x + slope_y * 1.25) * 0.2, 0, 1)[..., None]  # from the upper left
    low = np.clip(-height / 32, 0, 1)[..., None]
    shade, flat, bright = (np.array(c, np.float32) for c in ((126, 150, 184), (205, 217, 230), (248, 249, 247)))
    paint = np.where(light < 0.5, shade + (flat - shade) * light * 2, flat + (bright - flat) * (light - 0.5) * 2)
    paint = paint * (1 - low * 0.3) + np.array([150, 174, 206], np.float32) * low * 0.3
    steps = np.round((paint / 255) * 26) / 26 * 255  # in clear tones, like the painted backdrops
    paint = paint * 0.45 + steps * 0.55 + (rng.random((wide, wide, 1)) - 0.5) * 5
    glint = rng.random((wide, wide)) > 0.99965
    paint[np.asarray(Image.fromarray(np.uint8(glint * 255)).filter(ImageFilter.MaxFilter(3))) > 0] = 255
    # the drift ends in an uneven, round edge with an inked line on its lower side
    dx, dy = np.abs(x - wide / 2) / (wide / 2), np.abs(y - wide / 2) / (wide / 2)
    out = (dx ** 9 + dy ** 9) ** (1 / 9) + 0.015 * patches(rng, size, 9) + 0.008 * patches(rng, size, 24)
    alpha = np.clip((0.975 - out) * wide * 0.3, 0, 1)
    line = np.clip(1 - np.abs(out - 0.968) * wide * 0.22, 0, 1)[..., None] * 0.8
    under = np.clip((out - 0.93) * 20, 0, 1)[..., None] * np.clip((x + y) / wide - 0.75, 0, 1)[..., None]
    paint = paint * (1 - 0.35 * under)
    paint = paint * (1 - line) + np.array([52, 74, 106], np.float32) * line
    return Image.fromarray(np.dstack([np.clip(paint, 0, 255), alpha * 255]).astype(np.uint8))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    snow_field().save(OUT / 'snow-field.webp', quality=86, method=6)
