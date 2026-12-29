"""What is built in the garden, painted like the meadow it stands in: nothing is drawn with a ruler, the brush goes along its forms, its lines are brown and thin where the light falls,
and it has the light of the trees on it, warm from the upper left, cool and green below. Used by paint-garden.py."""
import cv2
import numpy as np
from PIL import Image

from strokes import repainted

SUN, LEAFY, INK = np.array((1.13, 1.07, 0.95), np.float32), np.array((0.80, 0.87, 0.90), np.float32), np.array((84, 58, 46), np.float32)
blur = lambda a, s: cv2.GaussianBlur(np.asarray(a, np.float32), (0, 0), s)


def clouds(rng, shape, size):
    field = blur(rng.normal(size=shape), size); return field / field.std()


def by_hand(rgba, rng, much, size):
    """Every edge wavers a little. much: px, size: of the waves, px"""
    y, x = np.indices(rgba.shape[:2]).astype(np.float32); pre = rgba.copy(); pre[..., :3] *= pre[..., 3:]
    pre = cv2.remap(pre, x + much * clouds(rng, x.shape, size), y + much * clouds(rng, x.shape, size), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 1)
    return np.dstack([pre[..., :3] / np.maximum(pre[..., 3:], 1e-3), pre[..., 3]]).clip(0, 1)


def lit(rgb, on, rng):
    """rgb: 0 to 255. The light of the garden: from the upper left on the whole body, and through leaves in patches."""
    high, wide = on.shape; size = np.sqrt(on.sum()); y, x = np.indices(on.shape).astype(np.float32); ys, xs = np.where(on > 0.5)
    down, right = (y - ys.min()) / max(np.ptp(ys), 1), (x - xs.min()) / max(np.ptp(xs), 1); body = blur(on, size * 0.05); gy, gx = np.gradient(body); turned = np.clip((gx * 0.6 + gy * 0.8) * size * 0.05 * 2.2, -1, 1)
    patches = 1 / (1 + np.exp(-(clouds(rng, on.shape, size * 0.11) + 0.35 * clouds(rng, on.shape, size * 0.035) + 0.5) * 3.2))
    share = np.clip(0.70 + 0.5 * turned - 0.34 * down - 0.10 * right + 0.34 * (patches - 0.5), 0, 1)[..., None]
    grey = rgb @ np.array((0.3, 0.59, 0.11), np.float32); own = blur(np.clip((grey - 196) / 26, 0, 1) * np.clip((rgb[..., 0] - rgb[..., 2] - 24) / 30, 0, 1), 2)[..., None]  # what shines by itself: a lamp, a window
    return rgb * ((LEAFY + (SUN - LEAFY) * share) * (1 - own) + own), share[..., 0]


def painted(rgba, seed, widths=(17, 9, 5), waver=1.5):
    """rgba: 0 to 1, one thing. -> the same, painted"""
    rng = np.random.default_rng(seed); room = 12; there = rgba[..., 3] > 0.03; ys, xs = np.where(there); top, left = max(0, ys.min() - room), max(0, xs.min() - room); cut = rgba[top:ys.max() + room, left:xs.max() + room]
    cut = by_hand(cut.astype(np.float32), rng, waver, 26); sheet = Image.fromarray((cut * 255).round().astype(np.uint8)); brushed = np.asarray(repainted(sheet, widths, seed, fine=2, lively=0.05, miss=13, keep=30)).astype(np.float32); on = cut[..., 3]
    rgb, share = lit(brushed[..., :3], on, rng); grey = rgb @ np.array((0.3, 0.59, 0.11), np.float32)
    line = np.clip((cv2.morphologyEx(grey, cv2.MORPH_CLOSE, np.ones((7, 7))) - grey - 14) / 40, 0, 1) * np.clip((118 - grey) / 50, 0, 1)
    rgb = rgb + (INK * (0.86 + 0.5 * share[..., None]) - rgb) * (line * 0.55)[..., None]  # no black in the garden
    out = np.zeros_like(rgba); out[top:top + cut.shape[0], left:left + cut.shape[1]] = np.dstack([rgb.clip(0, 255) / 255, on]); return out
