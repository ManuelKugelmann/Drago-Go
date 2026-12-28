"""The field of snow with hollows of the game Schneeball-Doppel: python scripts/paint-hollows.py -> public/art/boards/snow-field.webp

It is 4.6 x 4.6 cells large, the 4 x 4 hollows begin 0.3 cells from its edge. Painted as the ice cave behind it: clear tones side by side,
cream where the light falls and blue in the shade, contours thick on the shaded side and running out on the other.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
patches = import_module('paint-stones').patches
DEEP, SHADE, FLAT, LIT = (np.array(c, np.float32) for c in ((104, 142, 196), (152, 183, 220), (214, 227, 239), (252, 248, 236)))
INK = np.array([38, 66, 112], np.float32)


def step(value, edge, soft):
    """0 below the edge, 1 above it; soft: how wide the way between is."""
    t = np.clip((value - edge) / soft + 0.5, 0, 1)
    return t * t * (3 - 2 * t)


def laid(paint, colour, much):
    return paint + (colour - paint) * much[..., None]


def snow_field(cell=180):
    rng, wide = np.random.default_rng(12), round(cell * 4.6)
    size = (wide, wide)
    y, x = np.mgrid[0:wide, 0:wide].astype(np.float32) + 0.5
    broad, fine, grain = patches(rng, size, 5), patches(rng, size, 19), patches(rng, size, 60)
    brush = 0.6 * fine + 0.4 * grain  # every edge between two tones wavers as a brush does
    lean = (x + y) / (2 * wide)  # 0 at the upper left, where the light comes from

    # drifts between the hollows
    paint = np.broadcast_to(FLAT, (wide, wide, 3)).copy()
    drift = broad + 0.12 * brush
    paint = laid(paint, LIT, step(drift, -0.1, 0.9))
    paint = laid(paint, SHADE, step(-drift, 0.4, 0.5) * 0.4)

    def hollow(dx, dy, wobble):
        px, py = dx / (cell * 0.41 * wobble), dy / (cell * 0.41)
        return (np.abs(px) ** 2.6 + np.abs(py) ** 2.6) ** (1 / 2.6)

    for a in range(4):
        for b in range(4):
            wobble = 1 + 0.03 * math.sin(a * 2.1 + b)
            dx, dy = x - (a + 0.8) * cell, y - (b + 0.8) * cell
            r = hollow(dx, dy, wobble) + 0.018 * fine
            side = (dx + 1.2 * dy) / np.maximum(1, np.hypot(dx, dy) * 1.56)  # -1 towards the light, 1 away from it
            inside = step(-r, -1, 0.03)
            wall = step(-np.abs(r - 1.1), -0.1, 0.05)  # the small wall that was pressed up round it
            paint = laid(paint, LIT, wall * step(-side + 0.2 * brush, 0, 0.5))
            paint = laid(paint, SHADE, wall * step(side + 0.2 * brush, 0.25, 0.3) * 0.85)
            floor = FLAT * 0.62 + SHADE * 0.38
            paint = laid(paint, floor, inside)
            paint = laid(paint, LIT, inside * step(r + 0.06 * brush, 0.8, 0.06) * step(side, 0.2, 0.4))  # its far side catches the light
            shifted = hollow(dx - cell * 0.075, dy - cell * 0.1, wobble) + 0.05 * brush
            paint = laid(paint, SHADE * 0.55 + DEEP * 0.45, inside * step(shifted, 0.92, 0.05))  # the shadow of the near wall
            paint = laid(paint, DEEP, inside * step(shifted, 1.08, 0.08) * 0.8)
            thick = np.clip(0.021 - 0.017 * side + 0.006 * fine, 0.003, 0.05)
            paint = laid(paint, INK, step(-np.abs(r - 1), -thick, 0.016) * np.clip(0.86 - 0.5 * side, 0.2, 0.9))

    # the end of the drift: uneven and round; towards the child its cut side is seen, in the shade
    dx, dy = np.abs(x - wide / 2) / (wide / 2), np.abs(y - wide / 2) / (wide / 2)
    out = (dx ** 9 + dy ** 9) ** (1 / 9) + 0.014 * patches(rng, size, 9) + 0.007 * patches(rng, size, 24)
    near = step(y / wide + 0.012 * fine, 0.945, 0.012)
    paint = laid(paint, SHADE * 0.5 + DEEP * 0.5, near)
    paint = laid(paint, DEEP * 0.9, near * step(brush + (y / wide - 0.96) * 14, 0.2, 0.3) * 0.8)
    crest = step(-np.abs(y / wide + 0.012 * fine - 0.945), -0.0024, 0.003) * step(dx, -1, 1) * step(-dx, -0.93, 0.05)
    paint = laid(paint, INK, crest * 0.55)
    line = step(-np.abs(out - 0.972), -np.where(lean > 0.5, 0.011, 0.007), 0.005)
    paint = laid(paint, INK, line * 0.9)
    alpha = step(-out, -0.973, 0.006)

    glint = np.asarray(Image.fromarray(np.uint8((rng.random((wide // 3, wide // 3)) > 0.9984) * 255)).resize(size, Image.BICUBIC), np.float32) / 255
    paint = laid(paint, np.array([255, 255, 255], np.float32), np.clip(glint, 0, 1) * (1 - near))
    paint += (4 * grain + 2 * fine)[..., None]
    return Image.fromarray(np.dstack([np.clip(paint, 0, 255), alpha * 255]).astype(np.uint8))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    snow_field().save(OUT / 'snow-field.webp', quality=82, method=6)
