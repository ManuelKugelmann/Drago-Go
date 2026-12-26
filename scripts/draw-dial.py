"""The dial of the "Uhrenturm", public/art/things/tower-dial.webp: one of the brass gears of the painted tower, with an old enamel plate in it. The game draws
marks, numbers and hands on it (src/games/clock/face.js). Usage: python scripts/draw-dial.py"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/art/things/tower-dial.webp'
PX, FINE, HALF = 640, 2, 110  # the picture, and what it shows of the drawing: -HALF ... HALF
TEETH, TIP, ROOT, RIM, PLATE = 48, 108.5, 102.5, 98.5, 91.5  # radii
BRASS, BRIGHT, DEEP, LINE = (np.array(c, np.float32) for c in ((154, 130, 54), (222, 196, 110), (92, 72, 34), (58, 42, 24)))
ENAMEL, WARM, WORN = (np.array(c, np.float32) for c in ((246, 238, 214), (228, 212, 172), (176, 146, 100)))


def noise(size, blur, seed):
    grain = cv2.GaussianBlur(np.random.default_rng(seed).normal(size=size).astype(np.float32), (0, 0), blur); return grain / grain.std()


def dial():
    n = PX * FINE; unit = n / (2 * HALF); y, x = ((np.mgrid[0:n, 0:n] + 0.5) / unit - HALF).astype(np.float32); r, a = np.hypot(x, y), np.arctan2(y, x); size = (n, n)
    soft = lambda lo, hi, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - lo) / (hi - lo), 0, 1)); lay = lambda under, over, much: under + (over - under) * np.clip(much, 0, 1)[..., None]
    lit = (-x * 0.6 - y * 0.8) / np.maximum(r, 1)  # 1 where a slope looks to the upper left
    wob = noise(size, 26, 1) * 0.25
    tooth = soft(-0.25, 0.25, np.cos(a * TEETH)); edge = ROOT + (TIP - ROOT) * tooth + wob; inside = (edge - r) * unit
    # the ring: a flat band with a rounded edge outside and a groove inside
    ring = np.broadcast_to(BRASS, (*size, 3)).copy(); ring *= (1 + 0.07 * noise(size, 18, 2) + 0.03 * noise(size, 2.5, 3))[..., None]
    outer, inner = np.clip(1 - inside / (2.4 * unit), 0, 1), np.clip(1 - np.abs(r - PLATE - 1.6) / 1.8, 0, 1)
    ring = lay(ring, BRIGHT, outer * np.clip(lit, 0, 1) * 0.8 + inner * np.clip(-lit, 0, 1) * 0.7); ring = lay(ring, DEEP, outer * np.clip(-lit, 0, 1) * 0.75 + inner * np.clip(lit, 0, 1) * 0.7)
    ring = lay(ring, LINE, np.exp(-((r - RIM - wob) / 0.38) ** 2) * 0.55)
    for turn in np.arange(12) * np.pi / 6 + np.pi / 12:  # rivets, between the hours
        rx, ry = x - 95.4 * np.cos(turn), y - 95.4 * np.sin(turn); d = np.hypot(rx, ry); ring = lay(ring, LINE, np.exp(-((d - 1.75) / 0.35) ** 2) * 0.7); ring = lay(ring, BRIGHT, np.exp(-(((rx + 0.5) ** 2 + (ry + 0.6) ** 2) / 0.9)) * 0.8)
    # the plate: domed a little, yellowed towards its edge, a few fine cracks
    yellow = soft(0.35, 1, r / PLATE) * 0.55 + 0.10 * noise(size, 40, 4) + 0.05 * noise(size, 9, 5); plate = lay(np.broadcast_to(ENAMEL, (*size, 3)).copy(), WARM, yellow)
    plate = lay(plate, WORN, 0.55 * soft(PLATE - 9, PLATE, r) * (0.55 + 0.45 * soft(-0.4, 1, lit)))  # the ring throws its shadow on it from the upper left
    plate = lay(plate, WORN, 0.35 * soft(1.3, 2.6, noise(size, 12, 6)) * soft(0.6, 0.95, r / PLATE)); plate = lay(plate, np.array((255, 252, 240), np.float32), 0.5 * np.exp(-(((x + 34) / 46) ** 2 + ((y + 42) / 26) ** 2)))
    crack = np.zeros(size, np.float32); chance = np.random.default_rng(12)
    for start in (0.62, 2.5, 4.4):
        at, way = np.array((np.cos(start), np.sin(start))) * (PLATE - 1), start + np.pi + chance.uniform(-0.5, 0.5); points = [at]
        for _ in range(9): way += chance.normal(0, 0.42); at = at + np.array((np.cos(way), np.sin(way))) * chance.uniform(1.6, 3.4); points.append(at)
        cv2.polylines(crack, [((np.array(points) + HALF) * unit * 8).astype(np.int32)], False, 1.0, 1, cv2.LINE_AA, 3)
    plate = lay(plate, WORN * 0.8, crack * 0.55)
    picture = lay(ring, plate, np.clip((PLATE - r) * unit / 2 + 0.5, 0, 1)); picture = lay(picture, LINE, np.exp(-((r - PLATE) / 0.42) ** 2) * 0.8); picture = lay(picture, LINE, np.clip(1.5 - inside / (0.55 * unit), 0, 1) * 0.85)
    alpha = np.clip(inside / 2 + 0.5, 0, 1); rgba = cv2.resize(np.dstack([picture.clip(0, 255) * alpha[..., None], alpha * 255]).astype(np.float32), (PX, PX), interpolation=cv2.INTER_AREA)
    rgba[..., :3] /= np.maximum(rgba[..., 3:] / 255, 1e-3); return Image.fromarray(rgba.clip(0, 255).round().astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    dial().save(OUT, quality=86, method=6); print(OUT.name, OUT.stat().st_size)
