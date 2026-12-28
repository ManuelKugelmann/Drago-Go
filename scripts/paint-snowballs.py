"""The snowballs of the game Schneeball-Doppel: python scripts/paint-snowballs.py -> public/art/kit/snow-<step>.webp

Pressed by hand: lumpy, in clear tones side by side as the ice cave behind them, the contour thick on the shaded side and running out towards the light.
Their upper half stays plain, a number lies on it. One light for each doubling, on the same snow: day, ice, glacier, dusk, first sun, evening sun.
"""
from importlib import import_module
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'kit'
patches = import_module('paint-stones').patches
hollows = import_module('paint-hollows')
step, laid = hollows.step, hollows.laid
SIZE, OVER = 160, 3  # px of a picture; painted so many times larger
# lit, flat, shade, deep, contour
TONES = [
    ('#fffdf6', '#e4edf6', '#a9c2e2', '#7f9fcf', '#2f4d80'), ('#f2fbff', '#c3e0f5', '#83b4de', '#5a8fc6', '#22497c'), ('#e2f8fa', '#9fd3e0', '#5da6c2', '#3b82a6', '#1b4a66'),
    ('#f7f2ff', '#d3cdec', '#a097d2', '#7a72b6', '#3c3674'), ('#fffaf0', '#f6dfc4', '#d9ac8c', '#b98570', '#6b4236'), ('#fff6d2', '#f4d58c', '#d3a257', '#b27d3e', '#664020'),
]


def snowball(tones):
    rng, wide = np.random.default_rng(5), SIZE * OVER
    size = (wide, wide)
    y, x = (np.mgrid[0:wide, 0:wide].astype(np.float32) + 0.5) / wide * 2 - 1
    turn, broad, fine = np.arctan2(y, x), patches(rng, size, 5), patches(rng, size, 17)
    brush = 0.6 * broad + 0.4 * fine
    rim = 0.93 + 0.012 * np.sin(turn * 7 + 0.6) + 0.009 * np.sin(turn * 11 + 2.1) + 0.006 * np.sin(turn * 17)
    r = np.hypot(x, y) / rim
    lit, flat, shade, deep, ink = (np.array([int(tone[i:i + 2], 16) for i in (1, 3, 5)], np.float32) for tone in tones)
    away = (x * 0.62 + y * 0.78) + 0.05 * brush  # -1 towards the light, 1 away from it
    paint = np.broadcast_to(lit, (wide, wide, 3)).copy()
    paint = laid(paint, flat, step(np.hypot(x + 0.2, y + 0.26) + 0.09 * brush, 0.74, 0.16))
    paint = laid(paint, shade, step(np.hypot(x + 0.24, y + 0.3) + 0.06 * brush, 1.02, 0.05))
    paint = laid(paint, deep, step(np.hypot(x + 0.3, y + 0.38) + 0.07 * brush, 1.24, 0.06) * 0.8)
    paint = laid(paint, flat, step(r, 0.93, 0.05) * step(away, 0.45, 0.4) * 0.5)  # the snow beside it shines back
    for at, far, long in ((2.35, 0.66, 0.5), (1.15, 0.68, 0.42), (0.35, 0.74, 0.34), (-2.75, 0.8, 0.3), (-0.55, 0.82, 0.26)):  # dents of the fingers
        along = (np.angle(np.exp(1j * (turn - at)))) / (long / 2)
        dent = step(1 - np.abs(along), 0.25, 0.5) * step(-np.abs(r - far - 0.05 * along ** 2), -0.026 * np.clip(1 - along * 0.5, 0.3, 1.5), 0.016)
        light = step(1 - np.abs(along), 0.25, 0.5) * step(-np.abs(r - far - 0.05 - 0.05 * along ** 2), -0.018, 0.02)
        paint = laid(laid(paint, lit, light * 0.8), shade * 0.55 + deep * 0.45, dent * 0.85)
    thick = np.clip(0.03 + 0.026 * away + 0.008 * fine, 0.012, 0.07)
    paint = laid(paint, ink, step(r, 1 - thick, 0.02) * np.clip(0.72 + 0.25 * away, 0.45, 0.95))
    paint += (2.5 * fine)[..., None]
    picture = Image.fromarray(np.dstack([np.clip(paint, 0, 255), step(-r, -1.005, 0.012) * 255]).astype(np.uint8))
    return picture.resize((SIZE, SIZE), Image.LANCZOS)


if __name__ == '__main__':
    for number, tones in enumerate(TONES):
        snowball(tones).save(OUT / f'snow-{number}.webp', quality=86, method=6)
