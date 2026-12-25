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
MOSS = [np.array(c, np.float32) for c in ((64, 72, 36), (116, 120, 46), (164, 160, 74))]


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
    rim = np.clip((1.5 * line - inside) / 0.7 + 0.5, 0, 1)[..., None] * 0.86; rgb = rgb * (1 - rim) + ink * rim
    canvas.over(rgb.clip(0, 255).astype(np.float32), alpha.astype(np.float32), contact)
    if moss: moss_on(canvas, mask, -flat[..., 1], rng, moss)


def moss_on(canvas, mask, up_there, rng, much):
    """Cushions of moss along the upper edge of a body and on the ledges in it. mask: the body, up_there: how far its faces look up, -1 .. 1; much: 0 .. 1."""
    h, w = mask.shape; cols = np.arange(w); some = mask.any(0); rows = np.arange(h)[:, None]
    if some.sum() < 12 * FINE: return
    top = np.where(some, mask.argmax(0), h).astype(np.float32); inner = cols[some]; edge = cv2.GaussianBlur(np.interp(cols, inner, top[some]).astype(np.float32)[None], (0, 0), 1.5 * FINE)[0]
    ledge = mask & (up_there > 0.16) & ~np.vstack([(up_there > 0.05)[3 * FINE:], np.ones((3 * FINE, w), bool)]) & np.vstack([mask[8 * FINE:], np.zeros((8 * FINE, w), bool)]) & (rows > top + 15 * FINE)  # where a face that looks up ends in one that does not
    has = ledge.any(0); beds = [(edge, some, much)]
    if has.sum() > 14 * FINE: beds.insert(0, (cv2.GaussianBlur(np.interp(cols, cols[has], ledge.argmax(0)[has]).astype(np.float32)[None], (0, 0), 3 * FINE)[0], has, much - 0.45))
    for line, where, share in beds:
        steep = np.abs(np.gradient(cv2.GaussianBlur(line[None], (0, 0), 3 * FINE)[0])); thick = np.clip(1.0 * noise(rng, 2, w, 1, 30 * FINE)[0] + share - 0.12, 0, 1.7) * np.clip(1.9 - steep, 0, 1) * cv2.GaussianBlur(where.astype(np.float32)[None], (0, 0), 3 * FINE)[0] ** 3
        bed(canvas, line, thick * 17 * FINE, rng)


def bed(canvas, line, thick, rng):
    """One cushion: it lies on the line, bulges a little over it and hangs down in tufts, so thick (both in fine px for each column)."""
    h, w = canvas.alpha.shape; y = np.arange(h, dtype=np.float32)[:, None]; cols = np.arange(w); full = np.clip(thick / (5 * FINE), 0, 1)
    if thick.max() < 3 * FINE: return
    hump = np.abs(np.sin(cols / (5.5 * FINE) + 1.6 * noise(rng, 2, w, 1, 14 * FINE)[0])); tuft = cols / (3.4 * FINE) + 0.9 * noise(rng, 2, w, 1, 7 * FINE)[0]; tip = 1 - 2 * np.abs(tuft % 1 - 0.5); long = np.interp(np.floor(tuft), np.arange(-5, w), np.random.default_rng(int(rng.integers(1e6))).uniform(0.2, 1, w + 5))
    top = line - full * (1.6 + 2.6 * hump) * FINE; low = line + thick * (0.72 + 0.16 * hump) + full * tip * long * 6.5 * FINE; there = np.clip((y - top) / 1.5, 0, 1) * np.clip((low - y) / 1.5, 0, 1) * (thick > 0.6 * FINE)
    shade = cv2.warpAffine(cv2.GaussianBlur(there.astype(np.float32), (0, 0), 2.2 * FINE), np.float32([[1, 0, 1.2 * FINE], [0, 1, 3.2 * FINE]]), (w, h)); canvas.rgb *= (1 - 0.42 * np.clip(shade * 1.2, 0, 1) * (canvas.alpha > 0.5))[..., None]
    deep = (y - top) / np.maximum(low - top, 1); soft = noise(rng, h, w, 4.5 * FINE, 5.5 * FINE); hair = noise(rng, h, w, 4 * FINE, 0.8 * FINE)
    g = np.clip(1.02 - 1.05 * deep + 0.16 * soft + 0.13 * hair + 0.10 * (hump - 0.5), 0, 1)[..., None]; dark, mid, light = MOSS; rgb = np.where(g < 0.5, dark + (mid - dark) * g * 2, mid + (light - mid) * (g * 2 - 1))
    rim = np.clip(1 - np.abs(y - top - 1.3 * FINE) / (1.1 * FINE), 0, 1)[..., None] * 0.55; rgb = rgb * (1 - rim) + np.array((190, 190, 108)) * rim; under = np.clip(1 - (low - y) / (0.9 * FINE), 0, 1)[..., None] * 0.55; rgb = (rgb * (1 - under) + np.array((40, 44, 28)) * under).astype(np.float32).copy(); alpha = there.astype(np.float32).copy()
    for x in rng.choice(cols, max(3, round((thick > 5 * FINE).sum() / (7 * FINE)))):  # single blades that stand out of it
        if thick[x] < 5 * FINE: continue
        lean, tall = rng.uniform(-0.6, 0.6), rng.uniform(4, 8.5) * FINE; a = (x, top[x] + 3 * FINE); b = (x + lean * tall, top[x] - tall * 0.75); m = np.zeros((h, w), np.uint8)
        cv2.line(m, tuple(int(v * 8) for v in a), tuple(int(v * 8) for v in ((a[0] + b[0]) / 2 - lean * FINE, (a[1] + b[1]) / 2)), 255, max(1, round(0.9 * FINE)), cv2.LINE_AA, 3); cv2.line(m, tuple(int(v * 8) for v in ((a[0] + b[0]) / 2 - lean * FINE, (a[1] + b[1]) / 2)), tuple(int(v * 8) for v in b), 255, max(1, round(0.5 * FINE)), cv2.LINE_AA, 3)
        m = m[..., None] / 255; rgb = rgb * (1 - m) + (mid if rng.uniform() < 0.5 else light) * m; alpha = np.maximum(alpha, m[..., 0])
    canvas.over(rgb.clip(0, 255).astype(np.float32), alpha.astype(np.float32), 0)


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
