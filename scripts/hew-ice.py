"""The ice of the adventures, drawn by code: what closes a way until a fire dragon melts it, public/art/adventure/spot-ice-block.webp, a broken lump of
clear ice with smaller ones at its foot; and the floe an ice dragon lays on the water, spot-ice-floe.webp, a broken slab.

Usage: python scripts/hew-ice.py [folder]
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from carving import FINE, Canvas, body, faces, zigzag
from joinery import ART, noise

SIZE, FOOT = 192, 188
ICE = dict(dark=(52, 104, 142), mid=(104, 166, 196), light=(214, 239, 245), wash=(84, 146, 186), line=(38, 70, 100))
DEEP, THROUGH = np.array((0.60, 0.80, 0.90), np.float32), np.array((176, 232, 236), np.float32)  # its middle takes light away; the light that has come through leaves it below right
WHITE = np.array((236, 247, 250), np.float32)
LUMPS = [  # middle, half axes, turn, more cuts; the ones behind first
    ((146, 0), (36, 50, 28), 0.10, ((0.8, -0.9, 0.5, 0.74),)),
    ((88, 0), (64, 100, 46), -0.05, ((0.75, -1, 0.45, 0.76), (-0.9, -0.7, 0.5, 0.84), (0.25, -0.15, 1, 0.80))),
    ((36, 0), (30, 32, 24), -0.12, ((-0.6, -1, 0.5, 0.78),)),
    ((122, 0), (27, 22, 20), 0.06, ((0.5, -1, 0.6, 0.80),)),
    ((168, 0), (17, 14, 14), 0.2, ()),
]


def veils(canvas, lump, rng, count):
    """Old breaks inside the ice: pale planes that shine through, each with one bright edge."""
    (x, _), (a, b, _), *_ = lump; y = FOOT - b * 0.8
    for k in range(count):
        turn = 0.5 + 2.4 * k + rng.uniform(-0.2, 0.2); long, wide = b * rng.uniform(0.35, 0.6), a * rng.uniform(0.35, 0.6)
        cx, cy = x + 0.42 * a * np.cos(2.1 * k + 2.4), y + 0.46 * b * np.sin(2.1 * k + 2.4)  # round the middle, so that they do not join into a zigzag
        along, side = np.array((np.sin(turn), -np.cos(turn))), np.array((np.cos(turn), np.sin(turn)))
        corners = np.array([(cx, cy) + along * long * p + side * wide * q for p, q in ((-0.5, 0), (0.5, 0.08), (0.28, 0.9), (-0.32, 0.7))])
        plane, seam = (np.zeros(canvas.alpha.shape, np.uint8) for _ in range(2)); cv2.fillPoly(plane, [np.round(corners * FINE).astype(int)], 255, cv2.LINE_AA)
        cv2.line(seam, *[tuple(int(v) for v in np.round(c * FINE)) for c in corners[:2]], 255, 2, cv2.LINE_AA)
        ends = np.clip(1.15 - np.abs((canvas.x - cx) * along[0] + (canvas.y - cy) * along[1]) / (long * 0.5), 0, 1); fall = np.clip(1 - np.abs((canvas.x - cx) * side[0] + (canvas.y - cy) * side[1]) / wide, 0, 1); m = (plane / 255 * fall * 0.34 + cv2.GaussianBlur(seam, (0, 0), 0.8) / 255 * 0.6 * ends) * (canvas.alpha > 0.9)
        canvas.rgb += (WHITE - canvas.rgb) * m[..., None]


def clear(canvas, lump):
    """Clear, not chalky: deeper blue in the middle, bright where the light leaves it again, nowhere warmer than blue-green."""
    (x, _), (a, b, _), *_ = lump; y = FOOT - b * 0.8; inside = cv2.distanceTransform((canvas.alpha > 0.5).astype(np.uint8), cv2.DIST_L2, 5) / FINE; core = np.clip(inside / (a * 0.55), 0, 1) ** 1.3
    canvas.rgb *= 1 + (DEEP - 1) * core[..., None]
    away = np.clip((canvas.x - x) / a * 0.62 + (canvas.y - y) / b * 0.78, 0, 1) * np.clip(1.15 - core, 0, 1); canvas.rgb += (THROUGH - canvas.rgb) * (0.75 * away)[..., None]
    canvas.rgb[..., 0] = np.minimum(canvas.rgb[..., 0], canvas.rgb[..., 1] * 0.93)


def rime(canvas, rng, deep):
    """Frost: white where the ice looks up, thin and uneven."""
    h, w = canvas.alpha.shape; there = canvas.alpha > 0.5; top = np.where(there.any(0), there.argmax(0), h).astype(np.float32); down = (np.arange(h)[:, None] - top) / FINE
    thick = deep * np.clip(0.75 + 0.5 * noise(rng, 2, w, 1, 9 * FINE)[0], 0.1, 1.6) * np.clip(1.7 - np.abs(np.gradient(cv2.GaussianBlur(top[None], (0, 0), 2 * FINE)[0])), 0.15, 1)
    m = np.clip((thick - down) / 2.2, 0, 1) * (down > 0.6) * canvas.alpha * 0.85; canvas.rgb += (WHITE - canvas.rgb) * m[..., None]


def block():
    canvas = Canvas(SIZE, SIZE)
    for k, lump in enumerate(LUMPS):
        (x, _), (a, b, c), turn, cuts = lump; rng = np.random.default_rng(40 + k); alone = Canvas(SIZE, SIZE)
        body(alone, faces(rng, a, b, c, cuts, around=7, front=4), x, FOOT - b * 0.8, rng, ICE, turn, soft=0.7, line=0.9, wash=0.5, clear=True, rough=0.3, contact=0)
        clear(alone, lump); veils(alone, lump, rng, 5 if a > 50 else 2 if a > 25 else 0); rime(alone, rng, 5 if a > 50 else 3)
        canvas.over(alone.rgb, alone.alpha, 0.35, 4)
    return canvas.done()


def floe():
    """A slab seen at the slant of the places: its rim has corners, no two sides are as long."""
    canvas, rng = Canvas(SIZE, SIZE), np.random.default_rng(12); (x, y), (a, b), thick = (96, 98), (94, 66), 26; size = canvas.alpha.shape
    big = [(0.10, 1.0), (0.62, 0.99), (1.30, 0.97), (1.95, 0.90), (2.75, 1.0), (3.35, 0.99), (4.05, 0.88), (4.75, 1.0), (5.60, 0.97)]; rim = []  # its corners: turn, share of the half axes
    for (t, r), (t2, r2) in zip(big, big[1:] + [(big[0][0] + 2 * np.pi, big[0][1])]):
        p, q = (np.array((x + a * k * np.cos(w), y + b * k * np.sin(w))) for w, k in ((t, r), (t2, r2))); rim.append(p); share = rng.uniform(0.3, 0.7)
        rim.append(p + (q - p) * share + np.array((q - p)[::-1] * (-1, 1)) * rng.uniform(-0.05, 0.10)); chip = rng.uniform(0.06, 0.12)
        if rng.uniform() < 0.6: rim.append(p + (q - p) * (share + chip) + np.array((q - p)[::-1] * (-1, 1)) * rng.uniform(0.02, 0.10))
    rim = np.array(rim)
    filled = lambda corners: cv2.fillPoly(np.zeros(size, np.uint8), [np.round(np.array(corners) * FINE).astype(np.int32)], 255, cv2.LINE_AA).astype(np.float32) / 255
    lines = lambda pairs, wide, soft: cv2.GaussianBlur(sum(cv2.line(np.zeros(size, np.uint8), *[tuple(int(v) for v in np.round(np.array(p) * FINE)) for p in pair], 255, wide, cv2.LINE_AA).astype(np.float32) for pair in pairs) / 255, (0, 0), soft)
    dark, mid, light, ink = (np.array(ICE[t], np.float32) for t in ('dark', 'mid', 'light', 'line')); low = rim + np.stack([np.zeros(len(rim)), thick * rng.uniform(0.82, 1.06, len(rim))], -1); uneven = noise(rng, *size, 7 * FINE, 16 * FINE)[..., None]
    sides = [(p, q, w, v) for p, q, w, v in zip(rim, np.roll(rim, -1, 0), np.roll(low, -1, 0), low) if p[0] > q[0]]  # the ones that look at us
    for p, q, w, v in sides:
        face = filled((p, q, w, v)); lit = 0.42 - 0.34 * ((p + q)[0] / 2 - x) / a; deep = np.clip((canvas.y - (p[1] + q[1]) / 2) / thick, 0, 1)[..., None]
        canvas.over((dark + (mid - dark) * lit * 2) * (1.06 - 0.12 * deep) + (THROUGH - mid) * 0.5 * deep + 5 * uneven, face, 0)
    top = filled(rim); far = np.clip((canvas.y - y) / b * 0.5 + 0.5, 0, 1)[..., None]; inner = np.clip(cv2.distanceTransform((top > 0.5).astype(np.uint8), cv2.DIST_L2, 5) / FINE / 34, 0, 1)[..., None]
    canvas.over((light * (1 - 0.40 * inner * (0.6 + 0.4 * far)) + mid * 0.40 * inner * (0.6 + 0.4 * far) + 7 * np.round(uneven * 1.5) / 1.5).clip(0, 255), top, 0)
    for from_, turn, long in ((3, 4.0, 62), (10, 5.7, 46), (17, 2.0, 42)):  # cracks that run in from corners of the rim
        points = zigzag(rng, *rim[from_], turn, long, 1.8, 0.4); m = lines([(s[:2], t[:2]) for line in points for s, t in zip(line, line[1:])], 3, 0.9)[..., None] * top[..., None]; canvas.rgb += (mid * 0.92 - canvas.rgb) * 0.75 * np.clip(m, 0, 1); shine = np.roll(m, (3, 3), (0, 1)); canvas.rgb += (WHITE - canvas.rgb) * 0.8 * np.clip(shine, 0, 1)
    snow = np.clip(noise(rng, *size, 9 * FINE, 24 * FINE) - 0.75 + 0.5 * (1 - inner[..., 0]), 0, 0.5) * 2 * top; canvas.rgb += (WHITE - canvas.rgb) * (0.75 * snow)[..., None]
    edge = np.clip(lines([(p, q) for p, q, *_ in sides], 5, 1.0), 0, 1)[..., None]; canvas.rgb += (WHITE - canvas.rgb) * 0.8 * edge * (canvas.alpha > 0.9)[..., None]
    seams = np.clip(lines([(p, v) for p, *_, v in sides[:-1]], 2, 0.9), 0, 1)[..., None]; canvas.rgb += (ink - canvas.rgb) * 0.22 * seams
    inside = cv2.distanceTransform((canvas.alpha > 0.5).astype(np.uint8), cv2.DIST_L2, 5) / FINE; line = np.clip((1.3 - inside) / 0.7 + 0.5, 0, 1)[..., None] * 0.8; canvas.rgb += (ink - canvas.rgb) * line
    return canvas.done()


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'adventure'
    for name, picture in (('block', block()), ('floe', floe())): picture.save(out / f'spot-ice-{name}.webp', quality=88, method=6); print(name, picture.getbbox())
