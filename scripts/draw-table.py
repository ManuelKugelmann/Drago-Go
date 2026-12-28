"""The top of the table on the market, seen from straight above: public/art/market/table.webp, by code.

Usage: python scripts/draw-table.py
Broad boards that lie from left to right, their ends staggered; it goes on without a seam on every side. The page lays it flat before the eye (market.css), so it is kept
flatter than it is wide: shown as a square. Light from the upper left, calm enough for things and numbers that lie on it.
"""
import cv2
import numpy as np
from PIL import Image

from joinery import ART, LINE

SIZE, KEPT, FINE = 1200, (1600, 1000), 2  # how large the square is it is drawn as; px of the picture
WOOD, WORN, DIRT = np.float32((133, 95, 63)), np.float32((186, 148, 106)), np.float32((58, 40, 32))
ROWS = (176, 158, 190, 164, 182, 150, 180)  # how broad the boards are, together SIZE
JOINTS = ((250,), (820, 110), (520,), (1040, 380), (690,), (170, 930), (600,))  # where a board ends and the next begins
KNOTS = {(0, 0): ((0.36, 0.62, 13),), (1, 1): ((0.5, 0.3, 9),), (2, 0): ((0.72, 0.42, 15), (0.13, 0.75, 7)), (3, 1): ((0.3, 0.66, 11),), (4, 0): ((0.24, 0.34, 12),), (5, 0): ((0.62, 0.6, 9),), (6, 0): ((0.8, 0.3, 14), (0.35, 0.8, 8))}
clip = lambda v: np.clip(v, 0, 1)


def noise(rng, high, wide, across, along):
    """Soft unevenness, longer along the grain."""
    small = rng.standard_normal((int(high / across) + 4, int(wide / along) + 4)).astype(np.float32)
    return cv2.resize(small, (round(small.shape[1] * along), round(small.shape[0] * across)), interpolation=cv2.INTER_CUBIC)[:high, :wide]


def painted(rgb, reach):
    """As laid on with a brush: every spot takes the calmest of the four patches it lies at the corner of."""
    n = max(1, round(reach * FINE)); grey = rgb @ np.float32((0.3, 0.59, 0.11)); best = out = None
    for anchor in ((0, 0), (n, 0), (0, n), (n, n)):
        box = lambda v: cv2.blur(v, (n + 1, n + 1), anchor=anchor); mean = box(grey); spread = box(grey * grey) - mean * mean; patch = box(rgb)
        if best is None: best, out = spread, patch
        else: less = spread < best; best = np.where(less, spread, best); out = np.where(less[..., None], patch, out)
    return cv2.GaussianBlur(out, (0, 0), 0.3 * FINE)


def board(long, broad, seed, knots):
    """One board with its grain; round it the dark of the gap."""
    w, h, rng = long * FINE, broad * FINE, np.random.default_rng(seed); v, u = np.indices((h, w)).astype(np.float32) / FINE
    grain = lambda across, along: noise(rng, h, w, across * FINE, along * FINE)
    lines = v / 9.5 + 1.25 * grain(60, 330) + 0.32 * grain(22, 120); near = np.zeros_like(u); hearts = []
    for along, across, r in knots:
        far = np.hypot((u - along * long) / 2.7, v - across * broad); pull = np.exp(-(far / (3.4 * r)) ** 2); lines = lines * (1 - pull) + (far / 6.2) * pull; near = np.maximum(near, np.exp(-(far / (1.9 * r)) ** 2)); hearts.append((np.hypot((u - along * long) / 1.35, v - across * broad) + 0.8 * grain(11, 11), r))
    ring = np.abs(lines % 1 - 0.5) * 2; drawn = clip((ring - 0.80 + 0.10 * grain(14, 90)) / 0.16) * clip(0.62 + 0.5 * grain(16, 150))  # the grain: drawn lines that swell and fade
    tone = WOOD * (1 + rng.uniform(-0.09, 0.09)) * (1 + rng.uniform(-0.012, 0.012, 3).astype(np.float32))
    c = tone * (1 + 0.075 * grain(34, 240) + 0.035 * grain(5, 130) - 0.05 * clip(lines % 1))[..., None]
    rubbed = clip(0.55 * grain(70, 260) + 0.35 * grain(8, 170) - 0.35); c = c + (WORN - c) * (0.46 * rubbed)[..., None]  # where goods were pushed across
    c = c * (1 - (0.30 * drawn + 0.10 * near))[..., None]
    for far, r in hearts: c = c + (np.float32((92, 59, 40)) - c) * (0.80 * clip((r * 0.72 - far) / 3.2 + 0.5))[..., None]; c = c * (1 - 0.42 * np.exp(-((far - r * 0.72) / 1.6) ** 2) - 0.22 * np.exp(-((far - r * 1.12) / 1.3) ** 2) - 0.22 * np.exp(-(far / (r * 0.28)) ** 2))[..., None]
    for _ in range(rng.integers(1, 4)):  # cracks from an end inwards
        at, deep, left = rng.uniform(0.15, 0.85) * broad, rng.uniform(26, 92), rng.random() < 0.5; run = u if left else long - u; path = at + 5 * grain(400, 60); c = c * (1 - 0.6 * clip(1.1 - np.abs(v - path) / (1.5 * clip(1 - run / deep) + 0.05)) * (run < deep))[..., None]
    for _ in range(rng.integers(2, 6)):  # cuts of a knife
        x0, y0, turn, half = rng.uniform(0, long), rng.uniform(0, broad), rng.uniform(-0.9, 0.9), rng.uniform(10, 34); a, k = (u - x0) * np.cos(turn) + (v - y0) * np.sin(turn), -(u - x0) * np.sin(turn) + (v - y0) * np.cos(turn); k = k + a * a * 0.002
        c = c + (WORN * 1.04 - c) * (0.42 * clip(1.3 - np.abs(k) / 0.8) * clip((half - np.abs(a)) / 8))[..., None]; c = c * (1 - 0.22 * clip(1.2 - np.abs(k - 1.4) / 0.8) * clip((half - np.abs(a)) / 8))[..., None]
    ragged = 0.9 * grain(400, 46) + 0.4 * grain(400, 14); low = 0.9 * grain(400, 60) + 0.4 * grain(400, 12); ends = 0.8 * grain(24, 400)
    inside = np.minimum(np.minimum(v - 2.0 - ragged, broad - 2.0 - v - low), np.minimum(u - 1.8 - ends, long - 1.8 - u + ends))
    top, left = v - 2 - ragged, u - 1.8 - ends; c = c * (1 + 0.20 * np.exp(-((top - 3.4) / 2.4) ** 2) + 0.12 * np.exp(-((left - 3.2) / 2.2) ** 2))[..., None]
    c = c * (1 - 0.26 * np.exp(-clip((broad - 2 - v - low) / 60) * 60 / 7.5) - 0.14 * np.exp(-clip((long - 1.8 - u + ends) / 60) * 60 / 6))[..., None]
    c = painted(c.astype(np.float32), 1.5); c = c + (np.float32(LINE) * 0.8 - c) * (0.85 * clip(1.9 - inside))[..., None]
    for x0 in (17, long - 17):  # two nails at each end, sunk into the wood
        for y0 in (broad * 0.24, broad * 0.77):
            x1, y1 = x0 + rng.uniform(-2.5, 2.5), y0 + rng.uniform(-4, 4); far = np.hypot(u - x1, v - y1); c = c * (1 - 0.42 * np.exp(-(far / 7.5) ** 2) - 0.12 * np.exp(-(((v - y1) / 4) ** 2 + ((u - x1) / 34) ** 2)))[..., None]
            c = c + (np.float32((88, 80, 77)) - c) * clip((4.3 - far) / 0.9 + 0.5)[..., None]; c = c + (np.float32((52, 40, 36)) - c) * (0.8 * np.exp(-((far - 4.5) / 0.8) ** 2))[..., None]; c = c + (np.float32((156, 146, 136)) - c) * (0.6 * np.exp(-(((u - x1 + 1.4) / 1.5) ** 2 + ((v - y1 + 1.4) / 1.2) ** 2)))[..., None]
    return DIRT * 0.72 + (c - DIRT * 0.72) * clip(inside + 0.5)[..., None]


def table():
    whole = np.zeros((SIZE * FINE, SIZE * FINE, 3), np.float32); y = 0
    for i, broad in enumerate(ROWS):
        joints = sorted(JOINTS[i])
        for k, start in enumerate(joints):
            long = (joints[(k + 1) % len(joints)] - start) % SIZE or SIZE; piece = board(long, broad, 40 + 7 * i + k, KNOTS.get((i, k), ()))
            at = (np.arange(long * FINE) + start * FINE) % (SIZE * FINE); whole[y * FINE:(y + broad) * FINE, at] = piece
        y += broad
    return Image.fromarray(cv2.resize(whole, KEPT, interpolation=cv2.INTER_AREA).clip(0, 255).round().astype(np.uint8))


if __name__ == '__main__':
    assert sum(ROWS) == SIZE
    out = ART / 'market/table.webp'; table().save(out, quality=72, method=6); print(out.name, out.stat().st_size)
