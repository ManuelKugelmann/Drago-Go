"""Bodies of stone, crystal, wood and root, painted by code in the look of base/heap.webp: flat faces with a light edge, thin lines, soft light from the
upper left and a warm one (a lantern) from below right. Used by break-rocks.py. All lengths in px of the finished picture."""
import cv2
import numpy as np
from PIL import Image
from joinery import noise

FINE = 3
KEY, WARM = np.array((-0.52, -0.70, 0.49)), np.array((0.72, 0.58, 0.38))
ROCK = dict(dark=(66, 65, 74), mid=(132, 129, 126), light=(206, 202, 188), wash=(128, 108, 90), line=(48, 42, 44))
CRYSTAL = dict(dark=(92, 100, 150), mid=(148, 170, 214), light=(232, 242, 250), wash=(150, 128, 196), line=(56, 56, 92))
WOOD = dict(dark=(70, 52, 44), mid=(126, 96, 72), light=(186, 154, 116), wash=(116, 84, 62), line=(46, 34, 32))
PALE = np.array((222, 190, 138), np.float32)  # wood that was under the bark
MOSS = [np.array(c, np.float32) for c in ((66, 74, 38), (106, 116, 50), (148, 152, 74))]


class Canvas:
    def __init__(self, wide, high):
        self.wide, self.high = wide, high; self.rgb, self.alpha = np.zeros((high * FINE, wide * FINE, 3), np.float32), np.zeros((high * FINE, wide * FINE), np.float32)
        y, x = np.indices(self.alpha.shape).astype(np.float32); self.x, self.y = x / FINE, y / FINE

    def part(self, left, top, right, low):
        """The piece of it between these px: what is painted there is painted here."""
        a, b, c, d = (int(np.clip(v * FINE, 0, end)) for v, end in ((left, self.alpha.shape[1]), (top, self.alpha.shape[0]), (right, self.alpha.shape[1]), (low, self.alpha.shape[0]))); piece = object.__new__(Canvas)
        piece.rgb, piece.alpha, piece.x, piece.y = (v[b:d, a:c] for v in (self.rgb, self.alpha, self.x, self.y)); return piece

    def over(self, rgb, alpha, contact=0.45, reach=5):
        """contact: how dark it makes what it lies on, close around it"""
        if contact and self.alpha.any(): near = cv2.warpAffine(cv2.GaussianBlur(alpha, (0, 0), reach * FINE), np.float32([[1, 0, reach * 0.3 * FINE], [0, 1, reach * 0.5 * FINE]]), alpha.shape[::-1]); self.rgb *= (1 - contact * np.clip(near * 1.3, 0, 1))[..., None]
        out = alpha + self.alpha * (1 - alpha); self.rgb[...] = (rgb * alpha[..., None] + self.rgb * (self.alpha * (1 - alpha))[..., None]) / np.maximum(out, 1e-4)[..., None]; self.alpha[...] = out

    def done(self):
        size = self.wide, self.high; alpha = cv2.resize(self.alpha, size, interpolation=cv2.INTER_AREA); rgb = cv2.resize(self.rgb * self.alpha[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(alpha, 1e-3)[..., None]
        return Image.fromarray(np.dstack([rgb.clip(0, 255), alpha * 255]).round().astype(np.uint8))


def faces(rng, a, b, c, cuts=(), around=9, front=6, foot=0.8):
    """Planes (nx, ny, nz, d) of a boulder with half axes a, b, c; its foot is cut flat. cuts: more planes, their d as a share of the ellipsoid's."""
    planes = []
    for i in range(around): t = 2 * np.pi * (i + rng.uniform(-0.3, 0.3)) / around; planes.append((np.cos(t), np.sin(t), rng.uniform(0.16, 0.42), rng.uniform(0.84, 1)))
    for i in range(front): t = 2 * np.pi * (i + rng.uniform(-0.35, 0.35)) / front + 0.4; tilt = rng.uniform(0.35, 0.95); planes.append((np.cos(t) * tilt, np.sin(t) * tilt, 1, rng.uniform(0.80, 0.94)))
    out = []
    for nx, ny, nz, share in [*planes, (rng.uniform(-0.15, 0.15), rng.uniform(-0.2, 0.05), 1, 0.86), *cuts]: long = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / long, ny / long, nz / long; out.append((nx, ny, nz, share * np.sqrt((a * nx) ** 2 + (b * ny) ** 2 + (c * nz) ** 2)))
    return [*out, (0, 0.995, 0.10, b * foot)]


def crystal_faces(half, long, blunt=0.9):
    """A six-sided shard along y, its point up (y < 0), its root at y = 0."""
    s = [(-0.94, 0, 0.34, half * 0.94), (-0.42, 0, 0.91, half * 0.78), (0.55, 0, 0.84, half * 0.74), (0.96, 0, 0.28, half * 0.96)]
    tip = [(-0.62, -0.62, 0.48, long * 0.62 + half * 0.05), (0.10, -0.72, 0.68, long * 0.72 * blunt + half * 0.2), (0.70, -0.60, 0.38, long * 0.60 + half * 0.12)]
    return [*s, *tip, (0, 0.99, 0.12, 2)]


def body(canvas, planes, x, y, rng, tones=ROCK, turn=0, soft=2.2, line=1.1, moss=0, wash=0.5, cracks=(), contact=0.45, clear=False, rough=1.0):
    """Paints the body cut out by the planes, its middle at x, y. soft: how round its edges are. cracks: lines of (x, y, thick) from its middle."""
    far = max(d for *_, d in planes) * (1.55 if clear else 1.2) + 18; canvas = canvas.part(x - far, y - far, x + far, y + far)
    if min(canvas.alpha.shape) < 12: return
    u, v = canvas.x - x, canvas.y - y; c, s = np.cos(turn), np.sin(turn); u, v = u * c + v * s, -u * s + v * c; h, w = u.shape; k = 1.0 * rough
    u, v = u + k * noise(rng, h, w, 8 * FINE, 8 * FINE) * 0.8, v + k * noise(rng, h, w, 8 * FINE, 8 * FINE) * 0.8
    f = np.stack([(d - nx * u - ny * v) / nz for nx, ny, nz, d in planes]); low = f.min(0); which = f.argmin(0); z = low - soft * np.log(np.exp(-(f - low) / soft).sum(0)); mask = z > 0
    if not mask.any(): return
    inside = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5) / FINE; alpha = np.clip(inside * FINE / 1.5, 0, 1)
    relief = np.clip(z, -5, None) + 0.20 * rough ** 2 * noise(rng, h, w, 7 * FINE, 12 * FINE); gy, gx = np.gradient(cv2.GaussianBlur(relief.astype(np.float32), (0, 0), 0.9 * FINE), 1 / FINE); long = np.sqrt(gx * gx + gy * gy + 1)
    n = np.stack([-gx / long, -gy / long, 1 / long], -1)
    flat = np.stack([(nx, ny, nz) for nx, ny, nz, _ in planes]).astype(np.float32)[which]; flat = np.stack([cv2.GaussianBlur(flat[..., i], (0, 0), 0.7 * FINE) for i in range(3)], -1)  # the faces as they were cut, without the unevenness
    lit = 0.35 * (n @ KEY) + 0.65 * (flat @ KEY); lit = 0.5 * lit + 0.5 * np.round(lit * 6) / 6; tint = np.array([rng.uniform(-0.10, 0.10) for _ in planes])[which]; g = np.clip(0.24 + 0.88 * lit + tint * 0.8 + 0.05 * np.round(noise(rng, h, w, 6 * FINE, 15 * FINE) * 1.5) / 1.5, 0, 1)[..., None]
    dark, mid, light = (np.array(tones[t], np.float32) for t in ('dark', 'mid', 'light')); rgb = np.where(g < 0.5, dark + (mid - dark) * g * 2, mid + (light - mid) * (g * 2 - 1))
    stain = np.clip(0.35 * noise(rng, h, w, 14 * FINE, 14 * FINE) + 0.9 * (v - v[mask].min()) / max(np.ptp(v[mask]), 1) - 0.30, 0, 1) * wash; rgb = rgb * (1 - stain[..., None]) + rgb * (np.array(tones['wash'], np.float32) / np.array(tones['mid'], np.float32)) * stain[..., None]
    lamp = np.clip(flat @ WARM - 0.45, 0, 1)[..., None]; rgb = rgb + np.array((96, 56, 16)) * lamp
    # the edges between the faces: light where they look up, a thin broken line where they do not
    second = np.partition(f, 1, 0)[1] - low; edge = np.exp(-(second / (1.5 * line)) ** 2) * (inside > 1.5); up = np.clip(lit * 1.6, 0, 1); broken = np.clip(noise(rng, h, w, 9 * FINE, 9 * FINE) + 0.35, 0, 1)
    rgb = rgb + (np.array(tones['light'], np.float32) * 1.08 - rgb) * (edge * up * 0.62)[..., None]; ink = np.array(tones['line'], np.float32); rgb = rgb + (ink - rgb) * (np.exp(-(second / (0.55 * line)) ** 2) * (1 - up) * broken * 0.6 * (inside > 1.5))[..., None]
    if clear: glow = np.clip(1 - np.abs(u) / max(np.ptp(u[mask]) * 0.42, 1), 0, 1) * np.clip((v - v[mask].min()) / max(np.ptp(v[mask]), 1), 0, 1); rgb = rgb + (np.array((214, 226, 252)) - rgb) * (0.28 * glow)[..., None]
    for points in cracks: rgb = crack(rgb, points, u, v, ink, tones, FINE)
    if moss: rgb = mossy(rgb, rng, n, inside, moss)
    rim = np.clip((1.5 * line - inside) / 0.7 + 0.5, 0, 1)[..., None] * 0.86; rgb = rgb * (1 - rim) + ink * rim
    canvas.over(rgb.clip(0, 255).astype(np.float32), alpha.astype(np.float32), contact)


def mossy(rgb, rng, n, inside, much):
    """Cushions of moss, most on what looks up and lies high."""
    h, w = inside.shape; rows = np.flatnonzero((inside > 0).any(1)); high = np.clip((np.arange(h) - rows[0]) / max(np.ptp(rows), 1), 0, 1)[:, None]; leafy = 0.8 * noise(rng, h, w, 17 * FINE, 30 * FINE) + 0.20 * noise(rng, h, w, 3.2 * FINE, 3.2 * FINE) + 0.10 * noise(rng, h, w, 1.5 * FINE, 1.2 * FINE); there = leafy + 1.1 * cv2.GaussianBlur(np.clip(-n[..., 1], -0.5, 1).astype(np.float32), (0, 0), 5 * FINE) - 0.9 * high - 1.0 + 0.9 * much
    a = np.clip(there / 0.10, 0, 1)[..., None]; spot = noise(rng, h, w, 4 * FINE, 6 * FINE); tone = np.where((spot > 0.75)[..., None], MOSS[2], np.where((spot < -0.7)[..., None], MOSS[0], MOSS[1])) * (0.78 + 0.34 * np.clip(n @ KEY, 0, 1))[..., None]
    line = np.exp(-((there - 0.03) / 0.07) ** 2)[..., None] * 0.55; rgb = rgb * (1 - a) + tone * a; return rgb * (1 - line) + np.array((44, 46, 28)) * line


def crack(rgb, points, u, v, ink, tones, fine):
    """A crack along the points: dark, wide where it starts, with a light lip below right."""
    near, thick = np.full(u.shape, 1e3, np.float32), np.zeros(u.shape, np.float32); lip = near.copy()
    for (x0, y0, t0), (x1, y1, t1) in zip(points, points[1:]):
        long = max((x1 - x0) ** 2 + (y1 - y0) ** 2, 1e-3); at = np.clip(((u - x0) * (x1 - x0) + (v - y0) * (y1 - y0)) / long, 0, 1); gap = np.hypot(u - x0 - at * (x1 - x0), v - y0 - at * (y1 - y0)) - (t0 + at * (t1 - t0)) / 2; near = np.minimum(near, gap)
        gap = np.hypot(u - 1.6 - x0 - at * (x1 - x0), v - 1.4 - y0 - at * (y1 - y0)) - (t0 + at * (t1 - t0)) / 2; lip = np.minimum(lip, gap)
    b = np.clip(0.5 - lip * 1.5, 0, 1)[..., None] * 0.7; rgb = rgb * (1 - b) + np.array(tones['light'], np.float32) * b; a = np.clip(0.5 - near * 1.8, 0, 1)[..., None]; return rgb * (1 - a) + ink * 0.72 * a


def zigzag(rng, x, y, turn, long, thick, branch=0.5):
    """-> cracks: one that runs from x, y, and what forks off it"""
    points, more, steps = [(x, y, thick)], [], max(3, round(long / 16))
    for i in range(steps):
        lean = turn + rng.uniform(-0.75, 0.75); x, y = x + np.cos(lean) * long / steps, y + np.sin(lean) * long / steps; t = thick * (1 - (i + 1) / steps) + 0.5; points.append((x, y, t))
        if 0 < i < steps - 1 and rng.uniform() < branch: more += zigzag(rng, x, y, turn + rng.choice((-1, 1)) * rng.uniform(0.6, 1.2), long * 0.38, t * 0.75, 0)
    return [points, *more]


def tube(canvas, points, tones=WOOD, line=1.1, contact=0.4, ends=(False, False), rng=None):
    """A root or a branch along points (x, y, thick), lit from the upper left. ends: which end shows pale wood."""
    p = np.array(points, np.float32); room = p[:, 2].max() + 12; canvas = canvas.part(p[:, 0].min() - room, p[:, 1].min() - room, p[:, 0].max() + room, p[:, 1].max() + room); p[:, 0] -= canvas.x[0, 0]; p[:, 1] -= canvas.y[0, 0]
    size = canvas.alpha.shape; dark, mid, light, ink = (np.array(tones[t], np.float32) for t in ('dark', 'mid', 'light', 'line'))
    def stroke(share, off):
        m = np.zeros(size, np.uint8)
        for q, r in zip(p, p[1:]): cv2.line(m, *[tuple(int(round((c + off * t * d) * FINE * 8)) for c, d in zip((cx, cy), (-0.62, -0.78))) for cx, cy, t in (q, r)], 255, max(1, round((q[2] + r[2]) / 2 * share * FINE)), cv2.LINE_AA, 3)
        return m.astype(np.float32) / 255
    full = stroke(1, 0); grown = cv2.dilate(full, np.ones((round(line * FINE) | 1,) * 2, np.uint8)); rgb = np.broadcast_to(ink, (*size, 3)).copy()
    for share, off, tone in ((1, 0, dark), (0.74, 0.10, dark * 0.35 + mid * 0.65), (0.50, 0.17, mid * 0.75 + light * 0.25), (0.20, 0.23, light)): a = stroke(share, off)[..., None]; rgb = rgb * (1 - a) + tone * a
    if rng is not None:
        grain = np.clip(noise(rng, *size, 6 * FINE, 2.2 * FINE) - 0.6, 0, 1)[..., None] * 0.35; rgb = rgb * (1 - grain) + dark * grain
    for show, (q, r) in zip(ends, ((p[0], p[1]), (p[-1], p[-2]))):
        if not show: continue
        turn = np.degrees(np.arctan2(r[1] - q[1], r[0] - q[0])); centre = tuple(int(round(c * FINE * 8)) for c in q[:2]); radius = q[2] / 2 * FINE
        for share, tone in ((1.12, ink), (0.94, PALE), (0.62, PALE * 0.86), (0.46, PALE), (0.20, PALE * 0.8)): m = np.zeros(size, np.uint8); cv2.ellipse(m, centre, (max(1, round(radius * 0.46 * share * 8)), max(1, round(radius * share * 8))), turn, 0, 360, 255, -1, cv2.LINE_AA, 3); m = m[..., None] / 255; rgb = rgb * (1 - m) + tone * m; grown = np.maximum(grown, m[..., 0])
    canvas.over(rgb.astype(np.float32), grown.astype(np.float32), contact, 3)
