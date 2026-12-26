"""Hewn stones for walls that are built in games, public/art/wall/: stone-<wide>.webp (and a second one, <wide>b) for walls (each brings its own dark joint, so they fit together without
anything behind them), gap.webp for a place that waits, slab-<n>.webp for flagstones that lie on the ground; top.webp: what is seen of the upper side of a wall, foot.webp: the grass it
stands in, both without a seam at their sides.

Usage: python scripts/hew-stones.py
"""
from multiprocessing import Pool
import cv2
import numpy as np
from PIL import Image, ImageDraw
from joinery import ART, noise

HIGH, FINE = 100, 3
WARM, COOL, MOSS = np.array((206, 192, 166), np.float32), np.array((168, 170, 172), np.float32), np.array((128, 140, 84), np.float32)
STONES = {f'stone-{w}': dict(wide=w, seed=i * 7 + 3) for i, w in enumerate((96, 130, 170, 210, 260, 320))}
STONES |= {f'stone-{w}b': dict(wide=w, seed=80 + i * 5) for i, w in enumerate((96, 130, 170))}  # the narrow ones often stand side by side
STONES |= {'gap': dict(wide=190, seed=5, hollow=True)} | {f'slab-{i + 1}': dict(wide=200, high=112, seed=50 + i * 3, slab=True) for i in range(4)}


def smooth(v): v = np.clip(v, 0, 1); return v * v * (3 - 2 * v)


def stone(wide, seed, high=HIGH, hollow=False, slab=False):
    w, h = wide * FINE, high * FINE; rng = np.random.default_rng(seed); y, x = np.indices((h, w)).astype(np.float32); joint = 5 * FINE if not slab else 3 * FINE
    corner = rng.uniform(9, 20, 4) * FINE; lean = rng.uniform(-3, 3, 4) * FINE * (0.6 if hollow else 1)
    left, right = joint + lean[0] * (y / h - 0.5), w - joint + lean[1] * (y / h - 0.5); top, low = joint + lean[2] * (x / w - 0.5), h - joint + lean[3] * (x / w - 0.5)
    dx, dy = np.minimum(x - left, right - x), np.minimum(y - top, low - y); r = np.where(x < w / 2, np.where(y < h / 2, corner[0], corner[1]), np.where(y < h / 2, corner[2], corner[3]))
    inside = np.where((dx < r) & (dy < r), r - np.hypot(r - dx, r - dy), np.minimum(dx, dy)) + 0.9 * FINE * noise(rng, h, w, 12 * FINE, 12 * FINE) + 0.35 * FINE * noise(rng, h, w, 3 * FINE, 3 * FINE)
    body = np.clip(inside / 2 + 0.5, 0, 1)[..., None]
    # the light comes from the upper left: broken edges, flat strokes of a brush on the face
    bevel = (8 + 2.5 * noise(rng, h, w, 9 * FINE, 14 * FINE)) * FINE; tall = np.clip(inside / bevel, 0, 1) * 8 * FINE + 1.1 * FINE * noise(rng, h, w, 16 * FINE, 30 * FINE); gy, gx = np.gradient(cv2.GaussianBlur(tall.astype(np.float32), (0, 0), 1.4 * FINE)); light = -(gx * 0.62 + gy * 0.92)
    if hollow: light = -light
    steps = 4; light = np.clip(light, -1, 1); light = 0.35 * light + 0.65 * np.round(light * steps) / steps
    patch = np.round((noise(rng, h, w, 9 * FINE, 26 * FINE) + 0.18 * noise(rng, h, w, 1.5 * FINE, 5 * FINE)) * 1.5) / 1.5
    tone = WARM + (COOL - WARM) * np.clip(0.24 + 0.16 * patch, 0, 0.6)[..., None]; tone = tone * (1 + 0.04 * patch + 0.012 * noise(rng, h, w, 2, 3))[..., None]
    if hollow: tone = np.array((92, 80, 76), np.float32) * (1 + 0.05 * patch)[..., None]
    tone = tone * (1 + np.where(light > 0, 0.26, 0.42) * light)[..., None]
    if hollow: tone *= (0.72 + 0.28 * smooth((y - top) / (26 * FINE)))[..., None]
    if not hollow:
        green = smooth((noise(rng, h, w, 6 * FINE, 9 * FINE) - 0.9) / 0.6) * smooth(1 - inside / (17 * FINE)) * (0.55 if not slab else 0.4); tone = tone * (1 - green[..., None]) + MOSS * (0.8 + 0.3 * light)[..., None] * green[..., None]
        for _ in range(rng.integers(1, 3)):  # a crack or two that come in from the edge
            side = rng.integers(0, 2); px, py = (rng.uniform(0.1, 0.9) * w, joint if side else h - joint); turn = np.pi * (0.5 if side else -0.5) + rng.uniform(-0.7, 0.7); mark = np.zeros((h, w), np.float32)
            for step in range(rng.integers(3, 6)):
                nx, ny = px + np.cos(turn) * 6 * FINE, py + np.sin(turn) * 6 * FINE; cv2.line(mark, (round(px * 8), round(py * 8)), (round(nx * 8), round(ny * 8)), 1, max(1, round((1.7 - step * 0.28) * FINE)), cv2.LINE_AA, 3); px, py = nx, ny; turn += rng.uniform(-0.7, 0.7)
            tone = tone * (1 - 0.52 * mark[..., None]) + np.roll(mark, FINE, 0)[..., None] * (1 - mark[..., None]) * 16
    line = np.exp(-((inside - 0.6 * FINE) / (0.85 * FINE)) ** 2)[..., None] * 0.8; tone = tone * (1 - line) + np.array((58, 50, 50)) * line
    if slab: out, alpha = tone, body[..., 0]
    else:  # the joint around it: earth in shade, open to the outside with a soft uneven edge
        earth = np.array((86, 76, 70), np.float32) * (1 + 0.10 * noise(rng, h, w, 5, 7))[..., None]; out = earth * (1 - body) + tone * body; alpha = np.clip((inside + 7.5 * FINE) / (1.5 * FINE), 0, 1)
    pic = Image.fromarray(np.dstack([out.clip(0, 255), alpha * 255]).astype(np.uint8)); return pic.resize((wide, high), Image.LANCZOS)


def top(high=26):
    """Stones seen flat from before and above, so lighter than the faces under them."""
    widths = (118, 86, 142, 104, 96, 150, 124); whole = Image.new('RGBA', (sum(widths), high), (92, 82, 76, 255)); x = 0
    for i, wide in enumerate(widths):
        face = np.asarray(stone(wide, 200 + i * 9, high=62).resize((wide, high), Image.LANCZOS)).astype(np.float32); face[..., :3] = face[..., :3] * 1.07 + 10
        whole.paste(Image.fromarray(face.clip(0, 255).astype(np.uint8)), (x, 0)); x += wide
    data = np.asarray(whole).astype(np.float32).copy(); y = np.arange(high)[:, None]; data[..., :3] *= (0.86 + 0.14 * smooth(y / 7))[..., None]  # its far edge turns away
    rng = np.random.default_rng(3); edge = 1.6 + 1.1 * np.interp(np.arange(x), np.linspace(0, x, 60), np.r_[(r := rng.standard_normal(59)), r[0]]); data[..., 3] *= np.clip(y - edge + 0.5, 0, 1)
    return Image.fromarray(data.clip(0, 255).astype(np.uint8))


def foot(wide=640, high=64, f=4):
    """Blades in three rows, the hindmost dark; below they go over into the ground."""
    rng = np.random.default_rng(8); whole = Image.new('RGBA', (wide * f, high * f)); ground = high - 14
    for count, tall, tones in ((210, (16, 34), ((38, 66, 52), (46, 78, 56))), (170, (12, 30), ((60, 98, 58), (72, 110, 60), (52, 88, 58))), (70, (10, 24), ((104, 138, 70), (122, 152, 78)))):
        layer = Image.new('RGBA', whole.size); draw = ImageDraw.Draw(layer); clumps = rng.uniform(0, wide, count // 9)
        for i in range(count):
            x = (clumps[i % len(clumps)] + rng.normal(0, 13)) % wide; up = rng.uniform(*tall) * (0.72 if i % 3 else 1); lean = rng.normal(0, 0.34) * up; thick = rng.uniform(1.0, 1.9); foot_y = ground + rng.uniform(0, 7)
            t = np.linspace(0, 1, 9); px, py = x + lean * t ** 1.8, foot_y - up * (t - 0.12 * t ** 3 * abs(lean) / 8); half = thick * (1 - t) ** 0.8
            tone = tones[rng.integers(len(tones))]; blade = [*zip(px - half, py), *zip((px + half)[::-1], py[::-1])]
            for shift in (-wide, 0, wide): draw.polygon([((a + shift) * f, b * f) for a, b in blade], fill=(*tone, 255))
        whole.alpha_composite(layer)
    data = np.asarray(whole.resize((wide, high), Image.LANCZOS)).astype(np.float32).copy(); y = np.arange(high)[:, None]; data[..., 3] *= 1 - smooth((y - ground + 2) / 12)
    return Image.fromarray(data.clip(0, 255).astype(np.uint8))


def make(name): (ART / 'wall').mkdir(exist_ok=True); stone(**STONES[name]).save(ART / 'wall' / f'{name}.webp', quality=88, method=6)


if __name__ == '__main__':
    with Pool(3) as pool: pool.map(make, STONES)
    top().save(ART / 'wall/top.webp', quality=88, method=6); foot().save(ART / 'wall/foot.webp', quality=84, method=6)
