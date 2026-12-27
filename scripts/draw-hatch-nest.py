"""Where a dragon hatches: the bed of embers an egg stands in and the mist of the void at its rim, public/art/hatch/{bed,bed-front,bed-glow,mist-1..3}.webp, by code.

Usage: python scripts/draw-hatch-nest.py [bed] [mist]
bed: the stones behind and the embers under their ash; bed-front: the stones in front and the ash before the egg, drawn over its foot (FOOT: where it stands); bed-glow: the light of the embers, white, for the game to
colour. All three have one size and lie over each other. The ring is seen as flat as the egg where it opens (draw-egg.py).
"""
import sys

import cv2
import numpy as np
from PIL import Image

from carving import FINE, ROCK, Canvas, body, faces
from joinery import ART, noise

SIZE = WIDE, HIGH = 520, 200
MIDDLE, ROUND = (260, 96), (206, 58)  # of the ring the stones lie on
FOOT = (260, 134)                     # where the lower edge of the egg comes to lie
CHAR = dict(dark=(34, 29, 31), mid=(62, 54, 53), light=(122, 112, 106), wash=(70, 50, 46), line=(30, 25, 27))
ASH = np.array(((92, 86, 84), (140, 133, 128), (190, 184, 176)), np.float32)
OUT = ART / 'hatch'


def saved(name, picture):
    picture.save(OUT / f'{name}.webp', quality=88, method=6)


def stones(canvas, rng, turns, size):
    """Stones on the ring, those farther away first."""
    for turn in sorted(turns, key=np.sin):
        depth = 0.80 + 0.20 * np.sin(turn); big = size * depth * rng.uniform(0.86, 1.14); flat = rng.uniform(0.62, 0.78)
        x, y = MIDDLE[0] + np.cos(turn) * ROUND[0], MIDDLE[1] + np.sin(turn) * ROUND[1]
        body(canvas, faces(rng, big, big * flat, big * 0.75, around=7, front=4), x, y, rng, ROCK, rng.uniform(-0.2, 0.2), soft=1.8, line=0.9, wash=0.75, contact=0.5, rough=0.85)


def round_the_ring(count):
    """Turns at which so many stones lie evenly along the ring as it is seen."""
    t = np.linspace(0, 2 * np.pi, 2000); way = np.concatenate([[0], np.cumsum(np.hypot(np.diff(np.cos(t) * ROUND[0]), np.diff(np.sin(t) * ROUND[1] * 2.1)))])
    return np.interp((np.arange(count) + 0.35) / count * way[-1], way, t)


def bed():
    rng = np.random.default_rng(4); back = Canvas(*SIZE); x, y = back.x, back.y; h, w = x.shape
    far = np.hypot((x - MIDDLE[0]) / (ROUND[0] + 4), (y - MIDDLE[1] - 2) / (ROUND[1] + 2))  # 1 at the ring
    # the hollow with its ash
    hump = noise(rng, h, w, 9 * FINE, 26 * FINE) + 0.5 * noise(rng, h, w, 3 * FINE, 7 * FINE); gy, gx = np.gradient(cv2.GaussianBlur(hump.astype(np.float32), (0, 0), 1.5 * FINE), 1 / FINE)
    g = np.clip(0.62 - 0.30 * far ** 2 - 2.0 * gx - 2.6 * gy + 0.05 * noise(rng, h, w, 1.2 * FINE, 1.6 * FINE), 0, 1)[..., None]
    ash = np.where(g < 0.5, ASH[0] + (ASH[1] - ASH[0]) * g * 2, ASH[1] + (ASH[2] - ASH[1]) * (g * 2 - 1))
    back.over(ash.astype(np.float32), np.clip((1 - far) * ROUND[1] * FINE / 2, 0, 1).astype(np.float32), 0)
    ring = round_the_ring(17) + rng.uniform(-0.03, 0.03, 17)
    stones(back, rng, [t for t in ring if np.sin(t) <= 0.12], 33)
    # embers: charred pieces, larger in front; the gaps between them glow
    heat, lumps = np.zeros((h, w), np.float32), Canvas(*SIZE)
    places = []
    for _ in range(900):
        t, r = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform(0, 1)) * 0.80; px, py = MIDDLE[0] + np.cos(t) * r * ROUND[0], MIDDLE[1] + 4 + np.sin(t) * r * ROUND[1]
        if all(np.hypot(px - a, (py - b) * 2.3) > 23 for a, b, _ in places): places.append((px, py, 1 - r))
    for px, py, deep in sorted(places, key=lambda one: one[1]):
        big = rng.uniform(11, 17) * (0.85 + 0.3 * (py - MIDDLE[1]) / ROUND[1])
        body(lumps, faces(rng, big, big * 0.56, big * 0.7, around=7, front=5), px, py, rng, CHAR, rng.uniform(-0.4, 0.4), soft=0.9, line=0.6, wash=0.3, contact=0.35, rough=0.6)
        heat = np.maximum(heat, np.exp(-(((x - px) / 21) ** 2 + ((y - py - 3) / 9.5) ** 2) ** 1.4) * (0.35 + 0.65 * min(1, deep * 1.7)))
    gap = heat * (1 - lumps.alpha * 0.96); patch = np.clip(0.75 + 0.6 * noise(rng, h, w, 12 * FINE, 26 * FINE), 0.15, 1.1); gap *= patch
    floor = np.array((58, 34, 32)) + (np.array((150, 64, 40)) - np.array((58, 34, 32))) * np.clip(gap * 1.25, 0, 1)[..., None]
    back.over(floor.astype(np.float32), np.clip(heat * 2.2 - 0.35, 0, 1).astype(np.float32), 0.25)
    # the lower edge of a piece is hot: it lies on the others
    low = np.clip(lumps.alpha - np.roll(lumps.alpha, -round(2.6 * FINE), 0), 0, 1) * patch * np.clip(heat * 1.5, 0, 1)
    lumps.rgb[...] = lumps.rgb * (1 - 0.8 * low[..., None]) + np.array((206, 98, 52)) * 0.8 * low[..., None]
    back.over(lumps.rgb.copy(), lumps.alpha.copy(), 0.3)
    # ash has settled on them
    dust = np.clip(1.1 * noise(rng, h, w, 8 * FINE, 22 * FINE) + 0.35 * noise(rng, h, w, 1.1 * FINE, 1.8 * FINE) + 0.9 * far ** 2 - 0.42, 0, 1) * np.clip((0.99 - far) / 0.05, 0, 1) * 0.80
    back.rgb[...] = back.rgb * (1 - dust[..., None]) + (ASH[2] * 0.96) * dust[..., None]
    fore = Canvas(*SIZE); heap = FOOT[1] - 12 + 2.6 * noise(rng, h, w, 400, 13 * FINE) + 0.05 * np.abs(x - FOOT[0])  # the egg has sunk in: before it lies the same ash again
    fore.over(back.rgb.copy(), (np.clip(y - heap, 0, 1) * back.alpha).astype(np.float32), 0)
    stones(fore, rng, [t for t in ring if np.sin(t) > 0.12], 37)
    core = np.clip(gap * 1.3 + low * 0.9, 0, 1) * (1 - 0.8 * dust); a, b = (cv2.GaussianBlur(core.astype(np.float32), (0, 0), s * FINE) for s in (3, 16))
    seen = np.clip(core ** 1.4 * 0.85 + a * 0.32 + b * 0.62, 0, 1) * np.clip(np.minimum.reduce([x, w / FINE - x, y, h / FINE - y]) / 16, 0, 1)
    glow = Canvas(*SIZE); glow.over(np.full((h, w, 3), 255, np.float32), seen.astype(np.float32), 0)
    return dict(zip(('bed', 'bed-front', 'bed-glow'), (one.done() for one in (back, fore, glow))))


VOID = np.array(((122, 119, 124), (90, 84, 100), (53, 47, 62)), np.float32)  # at the edge greenish grey, inside darker and more violet


def mist(seed, wide=400, high=260):
    """Smoke in water: patches of dark that a slow stream has drawn out into veils."""
    rng = np.random.default_rng(seed); k = 2; h, w = high * k, wide * k; y, x = np.indices((h, w)).astype(np.float32); u, v = (x / w - 0.5) * 2, (y / h - 0.5) * 2
    much = np.zeros((h, w), np.float32)
    for i in range(7):  # where it lay before
        a, b, r = rng.uniform(-0.55, 0.55), rng.uniform(-0.34, 0.36), rng.uniform(0.26, 0.46); much += np.exp(-(((u - a) / (r * 1.7)) ** 2 + ((v - b) / r) ** 2)) * rng.uniform(0.5, 1)
    much *= 0.72 + 0.5 * noise(rng, h, w, 9 * k, 34 * k)
    streams = [cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), s * k) for s in (44, 20, 9)]
    flow = [np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)]
    for one, share in zip(streams, (1.0, 0.62, 0.30)):  # it turns round, it never gathers
        dy, dx = np.gradient(one / one.std()); size = np.hypot(dx, dy).mean(); flow[0] += dy / size * share; flow[1] -= dx / size * share
    for _ in range(26): much = cv2.remap(much, x - flow[0] * 1.5 * k, y - flow[1] * 1.1 * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    much = np.clip(much * np.clip(1.25 - np.hypot(u, v * 1.02) ** 2.4 * 1.35, 0, 1), 0, None); much = much / np.percentile(much, 96)
    veil = np.clip(much - cv2.GaussianBlur(much, (0, 0), 7 * k), -0.5, 0.5)  # the folds of the veils
    deep = np.clip(cv2.GaussianBlur(much, (0, 0), 9 * k) * 1.25, 0, 1)[..., None]
    rgb = np.where(deep < 0.5, VOID[0] + (VOID[1] - VOID[0]) * deep * 2, VOID[1] + (VOID[2] - VOID[1]) * (deep * 2 - 1)) * (1 + 0.42 * veil[..., None])
    rgb = rgb * (np.array((0.97, 1.03, 0.96)) * (1 - deep) + deep)  # a sickly green where it is thin
    alpha = np.clip(1 - np.exp(-2.1 * np.clip(much + 0.6 * veil, 0, None) ** 1.2), 0, 1) * 0.90
    alpha *= np.clip(np.minimum.reduce([x, w - 1 - x, y, h - 1 - y]) / (12 * k), 0, 1)
    a = cv2.resize(alpha.astype(np.float32), (wide, high), interpolation=cv2.INTER_AREA); rgb = cv2.resize((rgb * alpha[..., None]).astype(np.float32), (wide, high), interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
    return Image.fromarray(np.dstack([rgb.clip(0, 255), a * 255]).round().astype(np.uint8))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); asked = sys.argv[1:] or ('bed', 'mist')
    if 'bed' in asked:
        for name, picture in bed().items(): saved(name, picture)
    if 'mist' in asked:
        for k, seed in enumerate((2, 5, 9), 1): saved(f'mist-{k}', mist(seed))
