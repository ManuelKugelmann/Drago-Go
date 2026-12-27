"""What lies before a closed cavern and is cleared away piece by piece, public/art/clear/<name>.webp, each whole, -cracked and -rest (what is left of it),
all three of the same size with the same foot; and three of the materials one gathers, public/art/things/material-*.webp (the crystal: draw-ember-crystal.py). All drawn by code.

Usage: python scripts/break-rocks.py [name ...]
"""
import sys
from multiprocessing import Pool
import numpy as np
from carving import CRYSTAL, FINE, PALE, ROCK, WOOD, Canvas, body, crack, crystal_faces, faces, tube, zigzag
from joinery import ART

BOULDERS = {  # size of the picture, half axes, more cuts (nx, ny, nz, share), where the cracks start and where they run to
    'boulder-1': dict(size=(340, 214), axes=(152, 112, 90), cuts=((-0.5, -1, 0.5, 0.80), (0.4, -0.9, 0.9, 0.84)), seed=11, cracks=((-20, -84, 1.45, 150, 6), (70, -40, 2.3, 80, 4))),
    'boulder-2': dict(size=(230, 320), axes=(98, 168, 80), cuts=((0.9, -0.55, 0.5, 0.78), (-1, 0.2, 0.7, 0.84)), seed=23, cracks=((10, -120, 1.75, 210, 6), (-60, 10, 0.3, 90, 4))),
    'boulder-3': dict(size=(320, 262), axes=(150, 150, 84), cuts=((0.72, -0.85, 0.28, 0.44), (0.5, -0.6, 1, 0.66), (-0.9, -0.3, 0.4, 0.86)), seed=37, cracks=((-60, -80, 1.15, 170, 6), (20, 10, 0.1, 90, 4))),
}


def rubble(canvas, rng, left, right, foot, high, big, count, tones=ROCK, moss=0.0):
    """Broken pieces on the ground between left and right: large ones behind, small ones in front; they lie highest in the middle."""
    middle, half = (left + right) / 2, (right - left) / 2
    for i in range(count):
        share = i / max(count - 1, 1); size = big * (1 - 0.72 * share) * rng.uniform(0.8, 1.15); x = middle + ((i * 0.618 + 0.2) % 1 * 2 - 1) * (half - size) * (0.6 + 0.4 * share); hill = 1 - ((x - middle) / half) ** 2; flat = rng.uniform(0.52, 0.8)
        y = foot - size * flat * 0.78 - (1 - share) * high * (1.5 * hill ** 2 - 0.3) * rng.uniform(0.5, 1); body(canvas, faces(rng, size, size * flat, size * 0.7, around=7, front=4), x, y, rng, tones, rng.uniform(-0.3, 0.3), soft=1.0, line=0.85, wash=0.6, moss=moss if share < 0.3 else 0, contact=0.55)


def boulder(name, state):
    b = BOULDERS[name]; (w, h), rng = b['size'], np.random.default_rng(b['seed']); canvas = Canvas(w, h); ax, ay, az = b['axes']; planes = faces(rng, ax, ay, az, b['cuts']); foot = h - 4
    if state == 'rest': rubble(canvas, np.random.default_rng(b['seed'] + 1), 6, w - 6, foot, h * 0.17, w * 0.18, 21, moss=0.8); return canvas
    cracks = [line for x, y, turn, long, thick in b['cracks'] for line in zigzag(np.random.default_rng(b['seed'] + 5), x, y, turn, long, thick)] if state == 'cracked' else ()
    body(canvas, planes, w / 2, foot - ay * 0.8, np.random.default_rng(b['seed'] + 2), moss=0.75, cracks=cracks)
    rubble(canvas, np.random.default_rng(b['seed'] + 3), 4, w - 4, foot, 0, *((19, 9) if state == 'cracked' else (9, 3))); return canvas


def shards(canvas, rng, items, cracks=False):
    for x, y, half, long, turn in items: body(canvas, crystal_faces(half, long, rng.uniform(0.86, 1)), x, y, rng, CRYSTAL, turn, soft=0.5, line=1.0, wash=0.45, clear=True, rough=0.25, contact=0.35, cracks=zigzag(rng, -half * 0.5, -long * 0.62, 0.9, long * 0.5, 3.4, 0.7) if cracks and half > 20 else ())


def crystal(_, state):
    canvas, rng = Canvas(300, 290), np.random.default_rng(5); foot = 286
    if state == 'rest':
        rubble(canvas, rng, 20, 280, foot, 12, 46, 6); shards(canvas, rng, [(70, 268, 12, 58, 1.75), (232, 262, 13, 62, -1.35), (150, 246, 10, 40, -0.35), (118, 252, 8, 26, 0.3)]); rubble(canvas, rng, 14, 286, foot, 0, 17, 10); shards(canvas, rng, [(176, 282, 7, 34, -1.8), (44, 283, 6, 28, 1.2)]); return canvas
    body(canvas, faces(rng, 118, 52, 60), 150, foot - 44, rng, wash=0.5)
    shards(canvas, rng, [(112, 236, 20, 128, -0.42), (196, 238, 19, 120, 0.44), (76, 246, 14, 78, -0.86), (228, 246, 14, 74, 0.90), (150, 244, 31, 206, 0.03), (120, 252, 15, 88, -0.20), (182, 252, 16, 96, 0.24)], state == 'cracked')
    body(canvas, faces(rng, 58, 30, 30), 92, foot - 22, rng, wash=0.6, moss=0.9); body(canvas, faces(rng, 66, 33, 30), 206, foot - 24, rng, wash=0.6); body(canvas, faces(rng, 40, 22, 26), 150, foot - 16, rng, wash=0.6)
    if state == 'cracked': shards(canvas, rng, [(36, 282, 8, 40, 1.3), (268, 281, 8, 36, -1.45)]); rubble(canvas, rng, 6, 294, foot, 0, 15, 7)
    return canvas


def trunk(canvas, rng, x0, y0, x1, y1, thick, moss=1.0, cracks=(), left=True, right=False, rim=1.6):
    """A trunk from its cut end (left) to the other one: bark with long ridges, moss on its back."""
    import cv2
    from carving import KEY, WARM, moss_on
    from joinery import noise
    long, turn = np.hypot(x1 - x0, y1 - y0), np.arctan2(y1 - y0, x1 - x0); c, s = np.cos(turn), np.sin(turn); u, v = canvas.x - x0, canvas.y - y0; u, v = u * c + v * s, -u * s + v * c; h, w = u.shape; r = thick / 2
    r_here = r * (1 + 0.05 * np.sin(u / 23 + 1)) + 0.9 * noise(rng, h, w, 6 * FINE, 14 * FINE); jag = 5 * noise(rng, h, w, 3.4 * FINE, 60 * FINE); end = np.sqrt(np.clip(1 - (v / r) ** 2, 0, 1)) * r * 0.42
    mask = (np.abs(v) < r_here) & (u > -end) & (u < long + (jag if not right else end)); z = np.sqrt(np.clip(r_here ** 2 - v ** 2, 0, None)); ridge = noise(rng, h, w, 2.6 * FINE, 26 * FINE) + 0.5 * noise(rng, h, w, 1.5 * FINE, 12 * FINE); z = z + 0.9 * ridge
    gy, gx = np.gradient(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 0.7 * FINE), 1 / FINE); m = np.sqrt(gx * gx + gy * gy + 1); n = np.stack([-gx / m, -gy / m, 1 / m], -1); lit = n @ KEY; lit = 0.5 * lit + 0.5 * np.round(lit * 6) / 6
    dark, mid, light, ink = (np.array(WOOD[t], np.float32) for t in ('dark', 'mid', 'light', 'line')); g = np.clip(0.36 + 0.60 * lit + 0.05 * ridge, 0, 1)[..., None]; rgb = np.where(g < 0.5, dark + (mid - dark) * g * 2, mid + (light - mid) * (g * 2 - 1)); gap = np.clip((-ridge - 1.0) / 0.35, 0, 1)[..., None] * 0.7; rgb = rgb * (1 - gap) + ink * gap
    rgb = rgb + np.array((74, 40, 10)) * np.clip(n @ WARM - 0.35, 0, 1)[..., None]; inside = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5) / FINE
    if not right: raw = np.clip((u - long - jag + 13 + 5 * noise(rng, h, w, 2.4 * FINE, 9 * FINE)) / 2, 0, 1)[..., None]; fibre = PALE * (0.84 + 0.12 * np.round(noise(rng, h, w, 1.6 * FINE, 30 * FINE)))[..., None]; rgb = rgb * (1 - raw) + fibre * raw
    for points in cracks: rgb = crack(rgb, points, u, v, ink, dict(WOOD, light=PALE), FINE)
    edge = np.clip((rim - inside) / 0.7 + 0.5, 0, 1)[..., None] * 0.86; rgb = rgb * (1 - edge) + ink * edge; ring = np.hypot(u / 0.42, v) / r + 0.03 * noise(rng, h, w, 6 * FINE, 6 * FINE)
    if left:
        a = np.clip((0.99 - ring) * r * 0.9, 0, 1)[..., None]; year = 0.90 + 0.10 * np.sin(ring * r * 0.95); face = PALE * year[..., None] * (1.02 - 0.16 * np.clip(v / r, -1, 1))[..., None]; bark = np.clip((ring - 0.86) / 0.03, 0, 1)[..., None]; face = face * (1 - bark) + mid * 0.8 * bark
        for lean in (0.7, 2.6, 4.4): beam = np.clip(0.8 - np.abs(np.sin(np.arctan2(v, u / 0.42) - lean)) * ring * r * 0.5, 0, 1) * (np.cos(np.arctan2(v, u / 0.42) - lean) > 0) * (ring < 0.7); face = face * (1 - 0.5 * beam[..., None]) + ink * 0.5 * beam[..., None]
        rgb = rgb * (1 - a) + face * a; line = np.exp(-((ring - 0.985) * r / 0.9) ** 2)[..., None] * 0.8 * (np.hypot(u / 0.42, v) < r * 1.05)[..., None]; rgb = rgb * (1 - line) + ink * line; mask |= ring < 1; inside = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5) / FINE
    canvas.over(rgb.clip(0, 255).astype(np.float32), np.clip(inside * FINE / 1.5, 0, 1).astype(np.float32), 0.5)
    if moss: back = mask & (u > r * 0.35) & (u < long - 8); moss_on(canvas, back, np.where(v < -r * 0.1, 0.6, -0.5), rng, moss)


def chips(canvas, rng, left, right, foot, count, long=22):
    for _ in range(count): x, y, t = rng.uniform(left, right), foot - rng.uniform(2, 9), rng.uniform(-0.35, 0.35); l = long * rng.uniform(0.5, 1.1); tube(canvas, [(x - l / 2, y - np.sin(t) * l / 2, 1.5), (x, y, rng.uniform(4, 6.5)), (x + l / 2, y + np.sin(t) * l / 2, 1.2)], dict(WOOD, dark=PALE * 0.62, mid=PALE * 0.84, light=PALE * 1.08), 0.8, 0.4)


def log(_, state):
    canvas, rng = Canvas(340, 150), np.random.default_rng(7); foot = 146
    if state == 'rest': trunk(canvas, rng, 34, 112, 118, 116, 58, 0.9); trunk(canvas, rng, 214, 122, 292, 114, 44, 0.7); trunk(canvas, rng, 138, 134, 196, 128, 21, 0); chips(canvas, rng, 20, 320, foot, 15, 28); return canvas
    tube(canvas, [(236, 62, 26), (252, 36, 21), (262, 12, 17)], WOOD, 1.2, 0, ends=(False, True), rng=rng)
    trunk(canvas, rng, 40, 86, 312, 78, 100, 1.05, [*zigzag(np.random.default_rng(3), 118, -48, 1.35, 96, 8), *zigzag(np.random.default_rng(4), 150, 4, 0.1, 120, 5)] if state == 'cracked' else ())
    if state == 'cracked': chips(canvas, rng, 70, 300, foot, 10, 26)
    return canvas


def roots(_, state):
    """They hang from the upper edge. Cracked: some are cut off and show pale wood. What is left: stumps above, pieces on the ground."""
    canvas, rng = Canvas(340, 320), np.random.default_rng(14); foot = 316; strands = []; deep = dict(WOOD, dark=(50, 40, 38), mid=(96, 74, 58), light=(150, 122, 92))
    for i in range(15):  # each starts somewhere above and leans to the other side, so that they cross; the thick ones last
        big = i / 14; x = 20 + 300 * ((i * 4) % 15) / 14 + rng.uniform(-9, 9); thick, long = 6 + 24 * big ** 1.6 + rng.uniform(0, 5), rng.uniform(170, 300); aim = np.clip(x + rng.choice((-1, 1)) * rng.uniform(30, 130), 24, 316); swing, wave, turns = rng.uniform(9, 24), rng.uniform(0, 6.3), rng.uniform(4, 9); n = 40
        strands.append([(np.clip(x + (aim - x) * 0.62 * t ** 1.5 + swing * (np.sin(wave + turns * t) - np.sin(wave)) * (0.35 + 0.65 * t), 8, 332), -8 + long * t, thick * (1 - 0.82 * t ** 1.2) * (1 + 0.10 * np.sin(wave + 23 * t))) for t in np.linspace(0, 1, n)])
    for i, p in enumerate(strands):
        cut = state == 'rest' or state == 'cracked' and i % 5 in (1, 3); end = max(5, round((0.13 + 0.10 * ((i * 7) % 5) / 4 if state == 'rest' else 0.34 + 0.25 * ((i * 7) % 5) / 4) * 40)) if cut else 40; p = p[:end]
        for k in (9, 17, 24) if i % 3 else (13,):  # side roots
            if k < end - 3: at, side, reach = p[k], rng.choice((-1, 1)), rng.uniform(24, 62); tube(canvas, [(np.clip(at[0] + side * reach * t + 5 * np.sin(7 * t + i), 4, 336), at[1] + reach * 1.2 * t ** 1.5, max(1.4, at[2] * 0.5 * (1 - 0.85 * t))) for t in np.linspace(0, 1, 14)], deep, 0.8, 0.3, rng=rng)
        tube(canvas, p, deep if i < 6 else WOOD, 1.0, 0.55, ends=(False, cut), rng=rng)
    if state == 'whole': return canvas
    for i in range(9 if state == 'rest' else 3):
        x, l, t = 30 + 280 * ((i * 4) % 9) / 8, rng.uniform(44, 92), rng.uniform(9, 20); y = foot - t * 0.62 - (0 if i > 3 else rng.uniform(4, 16)); bend = rng.uniform(-16, 16); half = min(l / 2, x - 8, 332 - x); tube(canvas, [(x + half * s, y - abs(bend) * 0.5 * (1 - s * s) - 2 * s, t * (1 - 0.25 * (s + 1))) for s in np.linspace(-1, 1, 16)], WOOD, 1.0, 0.5, ends=(True, i % 2 == 0), rng=rng)
    return canvas


def material(name, _):
    canvas, rng = Canvas(128, 128), np.random.default_rng(3)
    if name == 'material-stone': 
        body(canvas, faces(rng, 26, 21, 20, around=7, front=4), 100, 100, rng, soft=1.4, line=0.9, wash=0.5, rough=0.7, contact=0.5)
        body(canvas, faces(rng, 50, 45, 40, ((-0.55, -1, 0.75, 0.80), (0.95, 0.1, 0.5, 0.84), (-0.3, 0.35, 1, 0.80)), around=7, front=3), 56, 74, rng, soft=1.6, line=1.0, wash=0.5, rough=0.7)
        body(canvas, faces(rng, 17, 12, 12, around=7, front=4), 84, 113, rng, soft=1.2, line=0.9, wash=0.6, rough=0.7, contact=0.5)
    elif name == 'material-wood': trunk(canvas, rng, 36, 52, 113, 41, 42, 0, right=True, rim=0.8); trunk(canvas, rng, 24, 96, 111, 84, 50, 0, right=True, rim=0.8)
    else:
        straw = dict(dark=(104, 92, 50), mid=(166, 152, 88), light=(220, 208, 146), wash=(140, 120, 60), line=(72, 62, 38))
        for i in range(44):  # stalks, thin towards their ends, no two of one length or tone
            t = (i * 19 % 44) / 43 * 2 - 1; bow, up, down, tone = rng.uniform(-6, 6), rng.uniform(0.86, 1.04), rng.uniform(0.84, 1.0), rng.uniform(0.84, 1.10)
            tube(canvas, [(64 + t * (13 + 40 * abs(s) ** 1.6) + bow * s * abs(s), 64 + 55 * s * (1 - 0.13 * t * t), 4.6 - 3.0 * abs(s) ** 1.5) for s in np.linspace(-up, down, 15)], {k: v if k == 'line' else tuple(min(255, c * tone) for c in v) for k, v in straw.items()}, 0.45, 0.22)
        band = dict(dark=(112, 72, 50), mid=(160, 110, 74), light=(208, 162, 116), wash=(0, 0, 0), line=(62, 42, 34))
        for y in (58, 64, 70): tube(canvas, [(46 + 36 * t, y + 6 * np.sin(np.pi * t) + 1.5 * t, 6.2) for t in np.linspace(0, 1, 12)], band, 0.6, 0.35)
    return canvas


THINGS = {**{n: boulder for n in BOULDERS}, 'log': log, 'roots': roots, 'crystal': crystal}


def make(job):
    name, state = job
    if state: THINGS[name](name, state).done().save(ART / 'clear' / f"{name}{'' if state == 'whole' else '-' + state}.webp", quality=88, method=6)
    else: material(name, state).done().save(ART / 'things' / f'{name}.webp', quality=90, method=6)


if __name__ == '__main__':
    (ART / 'clear').mkdir(exist_ok=True); jobs = [(n, s) for n in THINGS for s in ('whole', 'cracked', 'rest')] + [(f'material-{n}', None) for n in ('stone', 'wood', 'fibre')]
    with Pool(3) as pool: pool.map(make, [j for j in jobs if len(sys.argv) < 2 or j[0] in sys.argv[1:]], 1)
