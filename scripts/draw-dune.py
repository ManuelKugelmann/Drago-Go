"""The dune a dragon of the desert hides behind: public/art/encounter/sand.webp. Usage: python scripts/draw-dune.py

A ridge drawn by the wind from its top down to the front parts the side in the sun (from the upper left) from the one in the shade. Its colours are those of
the painted desert; both ends and its foot run out, so it grows out of any sand. Only the crest has a line, as thin as those of the painting."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/art/encounter/sand.webp'
W, H, FINE = 384, 225, 3
LIT, WARM, SHADE, DEEP, LINE = (np.array(c, np.float32) for c in ((250, 219, 152), (233, 184, 120), (184, 128, 88), (150, 98, 72), (112, 72, 50)))
CREST = [(0, 0.80), (0.12, 0.70), (0.27, 0.49), (0.42, 0.23), (0.53, 0.07), (0.60, 0.045), (0.67, 0.12), (0.77, 0.36), (0.88, 0.62), (1, 0.80)]  # its outline: across, down
RIDGE = [(0.04, 0.60), (0.16, 0.555), (0.32, 0.60), (0.50, 0.56), (0.68, 0.45), (0.85, 0.40), (1, 0.42)]  # down, across


def curve(points, at):
    """A smooth line through the points (monotone pieces, so it never swings over)."""
    x, y = np.array(points, np.float64).T; d = np.diff(y) / np.diff(x)
    m = np.r_[d[0], np.where(d[:-1] * d[1:] > 0, 2 * d[:-1] * d[1:] / np.where(d[:-1] + d[1:] == 0, 1, d[:-1] + d[1:]), 0), d[-1]]
    i = np.clip(np.searchsorted(x, at) - 1, 0, len(d) - 1); h = x[i + 1] - x[i]; t = np.clip((at - x[i]) / h, 0, 1)
    return (2 * t**3 - 3 * t**2 + 1) * y[i] + (t**3 - 2 * t**2 + t) * h * m[i] + (3 * t**2 - 2 * t**3) * y[i + 1] + (t**3 - t**2) * h * m[i + 1]


def cloudy(size, across, down, seed):
    grain = np.random.default_rng(seed).normal(size=size).astype(np.float32); grain = cv2.GaussianBlur(grain, (0, 0), across, sigmaY=down); return grain / grain.std()


def dune():
    w, h = W * FINE, H * FINE; y, x = np.mgrid[0:h, 0:w].astype(np.float32); x, y = x / w, y / h; soft = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    wob = cloudy((h, w), 60, 26, 3) * 0.004; crest = curve(CREST, x[0])[None] + 0.004 * np.sin(x * 41); inside = y - crest; ridge = curve(RIDGE, y) + wob
    side = x - ridge  # below 0: in the sun
    down = np.clip(inside / np.maximum(1 - crest, 0.05), 0, 1)
    sun = LIT + (WARM - LIT) * soft(0.1, 0.95, down + 0.35 * soft(0.1, 0.5, -side) + cloudy((h, w), 60, 9, 5) * 0.06)[..., None]
    dark = DEEP + (SHADE - DEEP) * soft(0.0, 0.42, side + 0.25 * down + cloudy((h, w), 50, 10, 8) * 0.03)[..., None]
    dark = dark + (WARM - dark) * (0.75 * soft(0.45, 1, down))[..., None]  # light thrown back by the sand before it
    # ripples of the wind: they follow the slope and are closer together far up
    wave = np.sin((down ** 0.8 * 62 + side * 26 + cloudy((h, w), 40, 12, 11) * 0.9)); fall = soft(0.35, 0.95, wave) * soft(0.12, 0.45, down) * soft(0.02, 0.12, -side) * (0.5 + 0.5 * soft(-1, 1, cloudy((h, w), 46, 20, 13)))
    sun = sun + (SHADE - sun) * (0.34 * fall)[..., None]
    part = soft(-0.006, 0.006 + 0.10 * soft(0.3, 1, y), side)[..., None]; out = sun + (dark - sun) * part
    glint = np.exp(-(side / 0.007) ** 2) * (side < 0.004) * soft(1, 0.35, y); out = out + (np.array((255, 238, 186)) - out) * (0.7 * glint)[..., None]
    out *= (1 + 0.012 * cloudy((h, w), 9, 2.5, 17))[..., None]
    near = inside * h / np.sqrt(1 + (np.gradient(crest[0]) * h) ** 2)[None]  # px to the crest
    ends = soft(0.05, 0.34, x) * soft(0.03, 0.27, 1 - x)
    line = np.clip(1.25 - np.abs(near - 2.6) / 2.2, 0, 1) * ends * 0.75; out = out + (LINE - out) * line[..., None]
    alpha = np.clip(near / 2 + 0.5, 0, 1) * soft(0, 1, np.clip(1 - np.hypot(np.maximum(0, np.abs(x - 0.52) - 0.17) / 0.33, np.maximum(0, y - 0.60) / 0.40), 0, 1) * 2.1)
    rgba = np.dstack([out.clip(0, 255) * alpha[..., None], alpha * 255]).astype(np.float32); rgba = cv2.resize(rgba, (W, H), interpolation=cv2.INTER_AREA)
    rgba[..., :3] /= np.maximum(rgba[..., 3:] / 255, 1e-3)
    return Image.fromarray(rgba.clip(0, 255).round().astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    dune().save(OUT, quality=88, method=6); print(OUT.name, OUT.stat().st_size)
