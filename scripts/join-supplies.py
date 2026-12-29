"""What the wagon of the Brückenbauer carries, one hand and one light with the wagon: public/art/things/supply-<id>.webp.

Usage: python scripts/join-supplies.py [folder for a picture of all of them]
Seen from the side and a little from above, flat below, so they can stand on each other. Sack, apples and hay are cut from our paintings.
Every picture ends FOOT px below the foot of its thing.
"""
import sys
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from joinery import ART, DARK, FINE, IRON, LINE, OAK, PALE, SHADE, Picture, noise, rope
from strokes import repainted

FOOT, TILT = 4, 0.2  # TILT: how far a level circle opens, seen a little from above


def smooth(x, low, high): t = np.clip((x - low) / (high - low), 0, 1); return t * t * (3 - 2 * t)


def round_light(u, seed, deep=0.3):
    """Brushed light on something round. u: -1 its left edge, 1 its right."""
    w = u + 0.05 * noise(np.random.default_rng(seed), *u.shape, 16 * FINE, 16 * FINE)
    return (1 + 0.13 * smooth(-w, 0.05, 0.3) * smooth(w, -0.95, -0.72) - deep * 0.5 * smooth(w, 0.28, 0.4) - deep * 0.5 * smooth(w, 0.62, 0.74) - deep * 0.3 * smooth(-w, 0.88, 0.98))[..., None]


def brushed(shape, seed, wide=26, strong=0.045):
    rng = np.random.default_rng(seed)
    return (1 + strong * noise(rng, *shape, 9 * FINE, wide * FINE) + strong * 0.6 * noise(rng, *shape, 3 * FINE, wide * 0.5 * FINE))[..., None]


def turned(p, cx, top, foot, radius):
    """Something turned on a wheel. radius(t): its half width, t = 0 at the top edge, 1 at the foot.
    -> mask of its side, u across, t down (level circles sag towards us), mask of its upper face"""
    x, y = p.grid(); t = np.clip((y - top) / (foot - top), 0, 1)
    for _ in range(3): r = radius(t); u = np.clip((x - cx) / r, -1, 1); t = (y - top - r * TILT * np.sqrt(1 - u * u)) / (foot - top - radius(1.0) * TILT); t = np.clip(t, -0.2, 1.2)
    r = radius(np.clip(t, 0, 1)); side = (np.abs(x - cx) < r) & (t >= 0) & (t <= 1)
    r0 = radius(0.0); face = np.hypot((x - cx) / r0, (y - top) / (r0 * TILT)) < 1
    return side, (x - cx) / r, t, face


def pumpkin():
    p = Picture(230, 196); x, y = p.grid(); cx, cy, foot = 115, 112, 192
    for i, (at, rx, ry) in enumerate(((-72, 36, 58), (72, 36, 58), (-49, 38, 68), (49, 38, 68), (-25, 34, 75), (25, 34, 75), (0, 29, 79))):
        u, v = (x - cx - at) / rx, (y - cy) / ry
        mask = (np.abs(u) ** 2.2 + np.abs(v) ** 2.2 < 1) & (y < foot)
        whole = np.clip((x - cx) / 108, -1, 1)
        tone = round_light(whole, 3, 0.36) * brushed(u.shape, 10 + i, 7, 0.028) * (1 - 0.17 * smooth(np.abs(u), 0.55, 1) - 0.2 * smooth(v, 0.45, 1) + 0.07 * smooth(-v, 0.3, 0.8))[..., None]
        p.solid(mask, np.array((200, 122, 60), np.float32) * tone, 0.16, line=0.8, tone=(126, 66, 34))
    dent = np.hypot((x - cx) / 30, (y - 40) / 9)
    p.over(np.full((*x.shape, 3), (140, 78, 40), np.float32), 0.55 * smooth(-dent, -1, -0.3))
    mid = cx + 4 + 14 * smooth(-y, -40, -8) ; half = 7.5 + 6 * smooth(y, 28, 42) + 2 * smooth(-y, -14, -6)
    stem = (np.abs(x - mid) < half) & (y > 7 + (x - mid) * 0.25) & (y < 43 - 0.02 * (x - mid) ** 2)
    ribs = 1 - 0.25 * smooth(np.sin((x - mid) / half * 6), 0.3, 0.9) - 0.2 * smooth(x - mid, 0, 6)
    return p.solid(stem, np.array((116, 122, 72), np.float32) * ribs[..., None], 0.35, line=0.9)


def apples():
    p = Picture(220, 176)
    for x, foot, wide, turn, tone in ((40, 90, 50, 8, (0.74, 0.76, 0.76)), (87, 82, 52, -12, (0.72, 0.74, 0.74)), (134, 84, 50, 14, (0.72, 0.80, 0.72)), (180, 90, 50, -8, 0.76), (62, 105, 55, -16, (0.99, 1.0, 0.96)), (111, 101, 57, 7, (0.96, 1.14, 0.92)), (160, 105, 55, -18, 1.0)):
        p.paste('slice/apple', x, foot, wide, turn, tone, 0.45, box=(60, 6, 420, 412))
    p.lay(SHADE, (14, 126), (206, 126), 84, 3, shade=0.3, light=0.2)
    for i, y in enumerate((89, 122, 155)): p.lay(OAK if i else PALE, (8, y), (212, y), 31, 71 + i, shade=0.4)
    for i, x in enumerate((19, 201)):
        p.lay(PALE, (x, 70), (x, 172), 21, 83 + i, shade=0.4, light=0.7)
        for y in (89, 122, 155): p.nail(x, y)
    return p


def flour():
    p = Picture(180, 204); p.paste('things/scoop-sack-4', 90, 200, 173, 0, (0.93, 0.89, 0.8), 0); x, y = p.grid()
    ear = np.abs(x - 90 - 0.0012 * (y - 176) ** 2) < 1.6; ear &= (y > 104) & (y < 176)
    for i in range(5):
        for side in (-1, 1):
            cy = 112 + i * 10; cx = 90 + 0.0012 * (cy - 176) ** 2 + side * 6.5; a, b = x - cx, y - cy; c, s = np.cos(side * 0.5), np.sin(side * 0.5)
            ear |= np.hypot((a * c + b * s) / 4.2, (-a * s + b * c) / 7.6) < 1
    p.over(np.full((*x.shape, 3), (150, 108, 62), np.float32), cv2.GaussianBlur(ear.astype(np.float32), (0, 0), 1.2) * 0.85)  # printed on
    return p


def water():
    p = Picture(196, 216); cx, top, foot = 98, 24, 212
    side, u, t, face = turned(p, cx, top, foot, lambda t: 74 + 16 * (1 - (2 * t - 1) ** 2))
    angle = np.arcsin(np.clip(u, -1, 1)) / (np.pi / 10) + 0.5; stave = np.floor(angle).astype(int); near = np.abs(angle - np.round(angle))
    tones = np.random.default_rng(5).uniform(0.9, 1.07, 40)[stave + 20]
    grain = noise(np.random.default_rng(6), *u.shape, 60 * FINE, 3 * FINE)
    near = np.where(t < 0.02, 1, near)
    wood = np.array(OAK, np.float32) * (tones * (1 + 0.05 * grain) * (1 - 0.42 * smooth(-near * np.sqrt(np.clip(1 - u * u, 0.05, 1)), -0.075, -0.02)))[..., None] * round_light(u, 7, 0.42)
    p.solid(side | face, wood, 0)
    for a, b in ((0.05, 0.12), (0.24, 0.31), (0.69, 0.76), (0.88, 0.95)):
        hoop = side & (t > a) & (t < b); edge = 1 + 0.22 * smooth(-(t - a) / (b - a), -0.45, -0.15)
        p.solid(hoop, np.array(IRON, np.float32) * 0.92 * edge[..., None] * round_light(u, 8, 0.5), 0.25, line=0.7)
    x, y = p.grid(); far = np.hypot((x - cx) / 74, (y - top) / (74 * TILT))
    p.solid(face, np.array(PALE, np.float32) * brushed(u.shape, 9), 0, line=0.8)
    inner = np.hypot((x - cx) / 65, (y - top - 0.6) / (65 * TILT - 0.6)) < 1; p.solid(inner, np.array(SHADE, np.float32) * 0.9, 0, line=0.6)
    pool = inner & (np.hypot((x - cx) / 65, (y - top - 5) / (65 * TILT)) < 1)
    glint = smooth(np.sin((y - top) * 1.1 + 1.5 * np.sin(x / 17)), 0.75, 0.95) * smooth(-np.abs(x - cx + 14), -40, -20)
    p.solid(pool, np.array((84, 142, 152), np.float32) * (1 + 0.4 * glint)[..., None], 0, line=0.35, tone=(52, 88, 96))
    return p


def cheese():
    p = Picture(236, 124); cx, top, r, high = 118, 30, 112, 62; x, y = p.grid(); foot = top + high + r * TILT
    side, u, t, face = turned(p, cx, top, foot, lambda t: 0 * t + r)
    a, b = np.radians(38), np.radians(78)  # the piece that is cut out, seen from above; 90 is towards us
    at = lambda angle: (cx + np.cos(angle) * r, top + np.sin(angle) * r * TILT)
    turn = np.arctan2((y - top) / TILT, x - cx); gap = face & (turn > a) & (turn < b)
    across = np.arccos(np.clip(u, -1, 1)); side &= ~((across > a) & (across < b)); body = (side | face) & ~gap
    # the two cut faces: from the middle to the rim, straight down
    cuts = []
    for angle, light in ((b, 1.05), (a, 0.86)):
        rx, ry = at(angle); share = (x - cx) / (rx - cx); down = y - (top + share * (ry - top)); cuts.append(((share > 0) & (share < 1) & (down > 0) & (down < high), share, down, light))
    rng = np.random.default_rng(12)
    for mask, share, down, light in (cuts[1], cuts[0]):
        inside = np.array((238, 208, 128), np.float32) * light * brushed(x.shape, 13, 14, 0.03); holes = np.zeros(x.shape, np.float32)
        for _ in range(7):
            s0, d0, size = rng.uniform(0.15, 0.9), rng.uniform(10, high - 10), rng.uniform(3.5, 7)
            wide = np.abs(np.cos(b if light > 1 else a)) * r; holes = np.maximum(holes, smooth(-np.hypot((share - s0) * max(wide, 24) / size / 0.8, (down - d0) / size), -1.05, -0.9))
        p.solid(mask, inside * (1 - 0.24 * holes)[..., None], 0, line=0.8, tone=(140, 96, 44))
    rind = np.array((206, 154, 74), np.float32) * brushed(x.shape, 14) * round_light(u, 15, 0.36) * (1 - 0.14 * smooth(t, 0.7, 1))[..., None]
    p.solid(body & side, rind, 0, tone=(120, 78, 38))
    upper = np.array((232, 192, 108), np.float32) * brushed(x.shape, 16, 40) * (1 + 0.06 * smooth(-(x - cx) / r, 0, 0.6))[..., None]
    return p.solid(face & ~gap, upper, 0, line=0.8, tone=(140, 96, 44))


def planks():
    """Boards for the bridge, tied up; the upper ones are seen a little from above."""
    p = Picture(256, 112)
    p.lay(PALE, (22, 18), (240, 18), 14, 90, shade=0, light=0.3)
    for i, (x0, x1, y, tone) in enumerate(((14, 242, 97, OAK), (8, 236, 75, PALE), (18, 250, 53, OAK), (10, 240, 32, PALE))): p.lay(tone, (x0, y), (x1, y), 22, 91 + i, shade=0.4)
    for x in (62, 192): rope(p, [(x + 4, 13), (x, 26), (x - 1, 60), (x + 1, 107)], 8)
    return p


def hay():
    """A bale of single stalks in the colours of our painted haystack."""
    p = Picture(236, 156); x, y = p.grid(); rng = np.random.default_rng(21)
    paint = np.asarray(Image.open(ART / 'encounter/haystack.webp').convert('RGB').crop((110, 170, 310, 290))).reshape(-1, 3).astype(np.float32)
    paint = paint[np.argsort(paint.sum(1))]; straw = np.array((206, 168, 96), np.float32)
    pick = lambda low, high: paint[int(rng.uniform(low, high) * (len(paint) - 1))] * 0.55 + straw * 0.45
    face, body = np.zeros((*x.shape, 3), np.float32), np.zeros(x.shape, np.uint8)
    face[:] = pick(0.1, 0.12); cv2.rectangle(body, (13 * FINE, 15 * FINE), (223 * FINE, 146 * FINE), 1, -1)
    for i in range(2600):
        long, at, level = rng.uniform(12, 44), rng.uniform(10, 226), 12 + 137 * rng.uniform() ** 0.95
        lean = rng.normal(0, 0.11); ends = [max(at - long / 2, rng.uniform(6, 13)), min(at + long / 2, rng.uniform(223, 230))]
        light = 0.62 if level < 38 else 0.42 - 0.2 * (level - 38) / 111
        a, b = [(round(e * FINE), round(np.clip(level + (e - at) * lean, 13, 151) * FINE)) for e in ends]
        thick = max(1, round(rng.uniform(0.7, 2.0) * FINE))
        cv2.line(face, a, b, pick(max(0, light - 0.32), min(1, light + 0.36)).tolist(), thick, cv2.LINE_AA); cv2.line(body, a, b, 1, thick)
    light = 1 + 0.1 * smooth(-y, -38, -34) - 0.16 * smooth(y, 105, 150) - 0.12 * smooth(x, 160, 228) - 0.1 * smooth(-np.abs(y - 39), -4, 0)
    p.solid(body > 0, (face * light[..., None]).clip(0, 255), 0, tone=(120, 78, 34))
    for at in (68, 168): rope(p, [(at + 5, 13), (at, 38), (at - 1, 90), (at + 1, 151)], 7, shade=0.4)
    return p


def honey():
    p = Picture(176, 188); cx, top, foot = 88, 44, 184
    side, u, t, face = turned(p, cx, top, foot, lambda t: 56 + 24 * np.sin(np.clip(t, 0, 1) * 2.7) ** 0.8 - 8 * np.clip(t - 0.75, 0, 1) * 4 if np.ndim(t) else (56.0 if t < 0.5 else 62.0))
    x, y = p.grid(); clay = np.array((176, 116, 74), np.float32) * brushed(x.shape, 31) * round_light(u, 32, 0.44)
    p.solid(side | face, clay, 0)
    p.solid(side & (t > 0.0) & (t < 0.12), np.array((196, 136, 90), np.float32) * round_light(u, 33, 0.4), 0.25, line=0.8)  # its thick rim
    ends = 0.2 + 0.1 * np.sin(u * 5 + 0.6) + 0.27 * np.exp(-((u + 0.3) / 0.11) ** 2) + 0.16 * np.exp(-((u - 0.22) / 0.09) ** 2) + 0.36 * np.exp(-((u - 0.52) / 0.08) ** 2)
    flow = side & (t < ends); glow = 1 + 0.28 * smooth(-np.abs(u + 0.36), -0.06, -0.01) * smooth(ends - t, 0.03, 0.1)
    p.solid(flow, np.array((224, 158, 52), np.float32) * glow[..., None] * round_light(u, 34, 0.3), 0.35, line=0.7, tone=(142, 82, 26))
    lid, lu, lt, upper = turned(p, cx, 30, 56, lambda t: 62.0)
    p.solid(lid | upper, np.array(OAK, np.float32) * round_light(lu, 35, 0.4) * brushed(x.shape, 36, 40), 0.35, line=0.9)
    p.solid(upper, np.array(PALE, np.float32) * brushed(x.shape, 37, 50, 0.06), 0, line=0.8)
    knob = np.hypot((x - cx) / 13, (y - 19) / 11) < 1
    return p.solid(knob, np.array(OAK, np.float32) * round_light((x - cx) / 13, 38, 0.4), 0.45, line=0.9)


ALL = dict(pumpkin=pumpkin, apples=apples, flour=flour, water=water, cheese=cheese, planks=planks, hay=hay, honey=honey)
SMOOTH = ('pumpkin', 'cheese', 'honey')  # what has no grain of its own is laid on with the brush
def one(name): picture = ALL[name]().done(); return repainted(picture) if name in SMOOTH else picture


if __name__ == '__main__':
    with Pool(4) as pool: made = dict(zip(ALL, pool.map(one, ALL)))
    for name, picture in made.items(): picture.save(ART / 'things' / f'supply-{name}.webp', quality=88, method=6)
    if len(sys.argv) > 1:
        sheet, x = Image.new('RGBA', (1080, 640), (120, 140, 115, 255)), 0
        for i, picture in enumerate(made.values()):
            sheet.alpha_composite(picture, (10 + i % 4 * 265, 230 - picture.height if i < 4 else 470 - picture.height))
            small = picture.resize((40, round(40 * picture.height / picture.width)), Image.LANCZOS); sheet.alpha_composite(small, (20 + i * 60, 540 - small.height))
            small = picture.resize((80, round(80 * picture.height / picture.width)), Image.LANCZOS); sheet.alpha_composite(small, (20 + i * 100, 630 - small.height))
        sheet.save(Path(sys.argv[1]) / 'supplies.png')
