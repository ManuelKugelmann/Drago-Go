"""The grain field dragons are met on where the map has farmland: our meadow painting, its ground made a track between ripe barley.

  python scripts/build-field.py [folder]
Writes public/art/deep/field-*.webp and field*.json (upright: with the meadow's own trees in front; field-wide for tablets and desktops), the flat
picture encounter-field.webp, and what stands there: encounter/barley.webp, encounter/barley-low.webp, encounter/poppies.webp. No painting run.
How near everything is comes from the ears themselves: each stands on its own spot of the floor; where a dragon walks and hides the ground is level.
"""
import base64, hashlib, json, sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART, noise

FINE = 3
STEM, EAR, SHADE, LINE, GREEN = (186, 160, 92), (222, 188, 110), (158, 118, 62), (112, 80, 44), (128, 142, 74)
EYE = 1.75  # how high the eye of a meeting is, and
UNIT = 204 / 356.4  # so many px one unit of its world is for every px below the horizon, in a painting 1344 high
TALL, HALF = 0.98, 0.98  # the barley; half the track, units
FROM = 0.505  # share of the height where the field begins


def curve(a, b, c, n=14):
    t = np.linspace(0, 1, n)[:, None]; a, b, c = (np.array(p, float) for p in (a, b, c)); return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c


def line(img, points, colour, thick):
    cv2.polylines(img, [np.round(points * 16).astype(np.int32)], False, (*colour, 255), max(1, round(thick)), cv2.LINE_AA, 4)


def leaf(img, points, wide, colour):
    d = np.gradient(points, axis=0); side = np.stack([-d[:, 1], d[:, 0]], 1); side /= np.linalg.norm(side, axis=1)[:, None] + 1e-6
    w = (np.sin(np.linspace(0.25, np.pi, len(points))) * wide)[:, None]; cv2.fillPoly(img, [np.round(np.vstack([points + side * w, (points - side * w)[::-1]]) * 16).astype(np.int32)], (*colour, 255), cv2.LINE_AA, 4)


def tone(colour, by, warm=0):
    return tuple(int(np.clip(c * by + w * warm, 0, 255)) for c, w in zip(colour, (1, 0.2, -1)))


def barley(img, rng, x, foot, tall, light):
    """One stalk with its nodding ear and long awns; all in fine px."""
    lean = rng.normal(0.05, 0.10); u = tall / 100; top = (x + lean * tall, foot - tall * 0.80); points = curve((x, foot), (x + lean * tall * 0.15, foot - tall * 0.5), top)
    green = rng.uniform() < 0.18; body = tone(GREEN if green else STEM, light * rng.uniform(0.92, 1.05))
    line(img, points, tone(LINE, light), 2.4 * u); line(img, points, body, 1.4 * u)
    if rng.uniform() < 0.55:
        k = rng.integers(4, 9); way = rng.choice([-1, 1]); a = points[k]; reach = rng.uniform(0.14, 0.24) * tall; leaf(img, curve(a, a + (way * reach * 0.6, -reach * 0.8), a + (way * reach * 1.2, -reach * 0.2)), 1.7 * u, tone(body, 0.94))
    bow = (1 if lean + rng.normal(0, 0.05) > 0 else -1) * rng.uniform(0.04, 0.12); ear = curve(points[-1], points[-1] + (bow * tall * 0.3, -tall * 0.12), points[-1] + (bow * tall * 1.3, -tall * 0.17), 9)
    way = np.gradient(ear, axis=0); way /= np.linalg.norm(way, axis=1)[:, None]; side = np.stack([-way[:, 1], way[:, 0]], 1)
    fat, step = 1.75 * u, np.linalg.norm(ear[1] - ear[0])
    for k in range(9):  # grain by grain from the foot of the ear, each with its line; the next pair covers the end of the last
        for s in (-1, 1):
            at = ear[k] + side[k] * s * fat * 0.75; angle = np.degrees(np.arctan2(way[k][1], way[k][0])) + s * 22; lit = light * (1.05 if side[k][0] * s < 0.1 else 0.88) * rng.uniform(0.96, 1.05)
            for axes, colour in (((step * 0.86 + 0.6 * u, fat * 0.78 + 0.6 * u), tone(LINE, light * 1.1)), ((step * 0.86, fat * 0.78), tone(EAR, lit))): cv2.ellipse(img, tuple(np.round(at * 16).astype(int)), tuple(np.round(np.array(axes) * 16).astype(int)), angle, 0, 360, (*colour, 255), -1, cv2.LINE_AA, 4)
    for k in range(1, 9):
        for s in (-1, 1): a = ear[k] + side[k] * s * fat; line(img, np.stack([a, a + (way[k] + side[k] * s * rng.uniform(0.18, 0.42)) * tall * rng.uniform(0.13, 0.19)]), tone(EAR, light * rng.uniform(0.92, 1.08)), 0.7 * u)


def poppy(img, rng, x, foot, tall, light, blue=False):
    u = tall / 100; top = np.array((x + rng.uniform(-0.12, 0.12) * tall, foot - tall)); points = curve((x, foot), (x, foot - tall * 0.6), top); line(img, points, tone((70, 88, 46), light), 2.2 * u); line(img, points, tone(GREEN, light * 0.95), 1.3 * u)
    if blue:
        for turn in np.linspace(0, 2 * np.pi, 9)[:-1]: a = top + np.array((np.cos(turn), np.sin(turn) * 0.62)) * 5.2 * u; cv2.ellipse(img, tuple(np.round(a * 16).astype(int)), (round(3.4 * u * 16), round(1.9 * u * 16)), np.degrees(turn), 0, 360, (*tone((86, 112, 178), light * rng.uniform(0.85, 1.12)), 255), -1, cv2.LINE_AA, 4)
        cv2.circle(img, tuple(np.round(top * 16).astype(int)), round(2.2 * u * 16), (*tone((66, 72, 120), light), 255), -1, cv2.LINE_AA, 4); return
    for dx, dy, wide, high, shade in ((-3.6, -1.6, 6.4, 6.0, 0.84), (3.8, -1.8, 6.4, 6.0, 0.90), (0, 1.0, 8.0, 5.6, 1.0)):
        at = tuple(np.round((top + (dx * u, dy * u)) * 16).astype(int)); cv2.ellipse(img, at, (round((wide + 0.7) * u * 16), round((high + 0.7) * u * 16)), 0, 0, 360, (*tone((112, 40, 34), light), 255), -1, cv2.LINE_AA, 4)
        cv2.ellipse(img, at, (round(wide * u * 16), round(high * u * 16)), 0, 0, 360, (*tone((198, 78, 58), light * shade), 255), -1, cv2.LINE_AA, 4)
    cv2.ellipse(img, tuple(np.round((top + (0, -1.8 * u)) * 16).astype(int)), (round(2.4 * u * 16), round(1.7 * u * 16)), 0, 0, 360, (*tone((66, 46, 48), light), 255), -1, cv2.LINE_AA, 4)


def small(img, wide, high):
    """The fine picture made small, its colours not mixed with what is empty."""
    data = img.astype(np.float32); a = data[..., 3:] / 255; both = cv2.resize(np.dstack([data[..., :3] * a, a]), (wide, high), interpolation=cv2.INTER_AREA)
    return Image.fromarray(np.dstack([both[..., :3] / np.maximum(both[..., 3:], 1e-4), both[..., 3] * 255]).clip(0, 255).astype(np.uint8))


def stand(seed, wide, high, stalks, flowers=0, tufts=0.0, dome=0.0):
    """A stand of barley as a thing: back rows darker, front rows light, blades at its foot. dome: how much lower it is at its sides."""
    rng = np.random.default_rng(seed); W, H = wide * FINE, high * FINE; img = np.zeros((H, W, 4), np.uint8); rows = 5
    for r in range(rows):
        light = 0.70 + 0.32 * r / (rows - 1); foot = H * (0.955 + 0.035 * r / (rows - 1)); n = stalks // rows
        for i in rng.permutation(n):
            at = (i + rng.uniform(0.1, 0.9)) / n; off = abs(at * 2 - 1); barley(img, rng, W * (0.17 + 0.66 * at), foot - off ** 2 * H * 0.02, H * rng.uniform(0.72, 0.86) * (1 - dome * off ** 2) * (1 - 0.05 * r), light)
        if r >= 2:
            for _ in range(flowers): poppy(img, rng, W * rng.uniform(0.18, 0.82), foot, H * rng.uniform(0.42, 0.66), light, rng.uniform() < 0.4)
    for _ in range(round(wide * 0.16)):
        x = W * rng.uniform(0.12, 0.88); t = H * rng.uniform(0.08, 0.20); way = rng.uniform(-0.6, 0.6); points = curve((x, H * 0.992), (x + way * t * 0.3, H * 0.992 - t * 0.7), (x + way * t, H * 0.992 - t)); leaf(img, points, 2.6 * FINE, LINE); leaf(img, points, 1.9 * FINE, tone(GREEN if rng.uniform() < 0.6 else STEM, rng.uniform(0.85, 1.1)))
    return small(img, wide, high)


def tufted(seed):
    """A piece of a row for the painting: 230 x 200 px, foot at its lower edge."""
    rng = np.random.default_rng(seed); W, H = 230 * FINE, 200 * FINE; img = np.zeros((H, W, 4), np.uint8)
    for r, light in enumerate((0.80, 0.92, 1.04)):
        for i in range(5): barley(img, rng, W * (0.30 + 0.40 * (i + rng.uniform(0, 1)) / 5), H * rng.uniform(0.95, 0.995), H * rng.uniform(0.74, 0.86), light)
    return small(img, 230, 200)


def blades(seed, flowers=False):
    """Grass at the edge of the track, with a poppy now and then: 120 x 90 px."""
    rng = np.random.default_rng(seed); W, H = 120 * FINE, 90 * FINE; img = np.zeros((H, W, 4), np.uint8)
    for r in range(3):
        for _ in range(9): x = W * rng.uniform(0.2, 0.8); t = H * rng.uniform(0.4, 0.85); way = rng.uniform(-0.5, 0.5); points = curve((x, H), (x + way * t * 0.3, H - t * 0.7), (x + way * t, H - t)); leaf(img, points, 2.6 * FINE, (76, 92, 48)); leaf(img, points, 2.0 * FINE, tone((136, 156, 80), 0.78 + 0.13 * r + rng.uniform(-0.05, 0.05)))
        if flowers: poppy(img, rng, W * rng.uniform(0.25, 0.75), H, H * rng.uniform(0.62, 0.86), 0.95)
    return small(img, 120, 90)


def middle(v, horizon, wide):
    """Where the middle of the track is in the row v: straight ahead in front, farther off it bends to the right."""
    far = np.clip((0.70 - v) / (0.70 - FROM), 0, 1); return wide / 2 + 150 * far ** 2 - 185 * far ** 3.2


def ground(top, horizon, rng):
    """The track over the meadow's own short grass: two ruts, grass between them and at the sides."""
    high, wide = top.shape[:2]; y, x = np.indices((high, wide)).astype(np.float32); unit = np.maximum((y - horizon * high) * UNIT, 1)
    off = (x - middle(y / high, horizon, wide)) / unit; near = np.clip((y / high - FROM) / 0.4, 0, 1)
    pale = top.mean(2, keepdims=True); grass = (pale + (top - pale) * 0.84) * np.array((1.03, 0.98, 0.98), np.float32)
    rough = noise(rng, high, wide, 26, 20) * 0.030 + noise(rng, high, wide, 5, 7) * 0.012
    rut = 0.20 - np.abs(np.abs(off) - 0.52) + rough; a = np.clip(rut * unit / 1.8 + 0.5, 0, 1)[..., None]
    earth = np.array((206, 178, 130), np.float32) * (1 - 0.20 * near)[..., None] * (1 + 0.05 * noise(rng, high, wide, 4, 26) + 0.03 * noise(rng, high, wide, 2, 3))[..., None]
    earth *= 1 - np.array((0.20, 0.20, 0.28), np.float32) * np.clip(1 - rut / 0.07, 0, 1)[..., None]
    earth *= 1 + 0.12 * np.clip(1 - np.abs(np.abs(off) - 0.50) / 0.05, 0, 1)[..., None]
    out = grass * (1 - a) + earth * a
    return out * (1 - 0.34 * np.clip((np.abs(off) - HALF + 0.30) / 0.30, 0, 1))[..., None]  # shade at the foot of the barley


SIDE = 448  # px the wide painting goes on to each side: a window twice as wide as high does not see past it
# the hills there (px from the old edge, height), the clouds (left edge, top, size, the other way round), the pale trees (left edge) and the large one over the seam (middle, foot, height)
LEFT = dict(hill=((0, 232), (90, 208), (210, 214), (330, 262), (448, 300)), clouds=((-425, 60, 0.95, 1),), pale=(-455, -345, -235, -140), tree=(-86, 672, 440), bush=(8, 700, 190))
RIGHT = dict(hill=((0, 287), (110, 330), (230, 338), (340, 306), (448, 262)), clouds=((130, 118, 0.8, 0),), pale=(-30, 70, 175, 285), tree=(112, 690, 470), bush=(-4, 704, 196))


def longer(base):
    """The wide meadow painting carried on to both sides: sky and grass as at its edge, new hills, its own clouds and pale trees, and a tree over each seam."""
    h, w = base.shape[:2]; out = np.pad(base, ((0, 0), (SIDE, SIDE), (0, 0)), mode='edge'); rng = np.random.default_rng(9)
    cloud = base[32:178, 612:975]; sky = np.median(base[32:178, 1010:1050], 1)[:, None]; cover = np.clip((cloud[..., :1] - sky[..., :1] - 6) / 62, 0, 1); cover[np.indices(cover.shape[:2])[0] > 94 + 0.8 * np.arange(cover.shape[1])[None]] = 0; cloud = np.dstack([np.clip((cloud - sky * (1 - cover)) / np.maximum(cover, 0.08), 0, 255), cover * 255])
    pale = base[430:622, 392:572]; soft = np.clip(np.minimum.reduce(np.broadcast_arrays(np.arange(180)[None], np.arange(180)[None, ::-1], np.arange(192)[:, None])) / 26, 0, 1); pale = np.dstack([pale, soft * 255])
    for side, plan in ((-1, LEFT), (1, RIGHT)):
        cols = np.arange(SIDE); x = SIDE - 1 - cols if side < 0 else SIDE + w + cols; edge = np.median(base[:, :14] if side < 0 else base[:, -14:], 1)
        top = plan['hill'][0][1]; heaven = np.median(base[:, 1010:1050], 1); high = edge.copy(); high[top - 12:] = edge[top - 13] + (heaven[top - 12:] - heaven[top - 13]) * 0.5; out[:640, x] = high[:640, None]
        knots = np.array(plan['hill'], float); line_ = np.interp(cols, knots[:, 0], knots[:, 1]); line_ = cv2.GaussianBlur(np.pad(line_, 60, mode='reflect', reflect_type='odd')[None].astype(np.float32), (0, 0), 22)[0, 60:-60] + 1.2 * noise(rng, 2, SIDE, 1, 9)[0]
        body = np.array([np.median(base[a:a + 6, b:b + 40], (0, 1)) for a, b in ((250, 40), (300, 10), (345, 8), (390, 60))]); y = np.arange(640)[:, None]; t = np.clip((y - line_[None]) / 260, 0, 1); green = np.stack([np.interp(t, (0, 0.3, 0.6, 1), body[:, k]) for k in range(3)], -1)
        green *= 1 + (0.045 * np.tanh(3 * noise(rng, 640, SIDE, 70, 120)))[..., None]; a = np.clip(y - line_[None], 0, 1)[..., None]; part = out[:640, x]; part = part * (1 - a) + green * a
        ink = (np.exp(-((y - line_[None] - 1) / 1.1) ** 2) * (0.55 + 0.25 * noise(rng, 640, SIDE, 640, 24)))[..., None].clip(0, 1); out[:640, x] = part + (np.array((74, 104, 70)) - part) * ink
        grass = np.median(base[628:660, 420:560], (0, 1)); m = np.clip((np.arange(640) - 612) / 6, 0, 1)[:, None, None]; out[:640, x] = out[:640, x] * (1 - m) + grass * m
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA'); picture = lambda data: Image.fromarray(data.clip(0, 255).astype(np.uint8))
    for start, plan in ((SIDE, LEFT), (SIDE + w, RIGHT)):
        for x, y, size, turned in plan['clouds']: p = picture(cloud); p = p.resize((round(p.width * size), round(p.height * size)), Image.LANCZOS); im.alpha_composite(p.transpose(Image.FLIP_LEFT_RIGHT) if turned else p, (start + x, y))
        for k, x in enumerate(plan['pale']): p = picture(pale); im.alpha_composite(p.transpose(Image.FLIP_LEFT_RIGHT) if k % 2 else p, (start + x, 432 + (0, 9, 4, 12)[k]))
        for name, (x, foot, tall) in (('sprites/tree-linden', plan['tree']), ('encounter/bush', plan['bush'])):  # as calm as what is painted behind them
            thing = Image.open(ART / f'{name}.webp').convert('RGBA'); thing = thing.crop(thing.getchannel('A').getbbox()); thing = thing.resize((round(tall * thing.width / thing.height), tall), Image.LANCZOS)
            data = np.asarray(thing).astype(np.float32).copy(); grey = data[..., :3].mean(-1, keepdims=True); data[..., :3] = (grey + (data[..., :3] - grey) * 0.86) * 0.80 + np.array((36, 40, 26)); data[..., :3] = cv2.GaussianBlur(data[..., :3], (0, 0), 0.8) * 0.6 + data[..., :3] * 0.4
            im.alpha_composite(picture(data), (start + x - thing.width // 2, foot - tall))
    return np.asarray(im.convert('RGB')).astype(np.float32)


def field(plan):
    name, folder = plan; rng = np.random.default_rng(5); deep = ART / 'deep'; wide_one = name == 'field-wide'; own = 'meadow-wide' if wide_one else 'meadow'
    numbers = json.loads((deep / f'{own}.json').read_text()); horizon, slope = numbers['horizon'], numbers['slope']
    upright = np.asarray(Image.open(deep / 'meadow-behind.webp').convert('RGB')).astype(np.float32); h, w = upright.shape[:2]
    # the short grass of the upright painting without its old path and without the dark blades in front
    lawn = upright.copy()
    for cx, cy, rx, ry, turn, dx, dy in ((0.46, 0.63, 0.20, 0.09, -20, 0.19, 0), (0.50, 0.545, 0.10, 0.05, 0, -0.24, 0)):
        m = np.zeros((h, w), np.float32); cv2.ellipse(m, (round(cx * w), round(cy * h)), (round(rx * w), round(ry * h)), turn, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 13)[..., None]; lawn = lawn * (1 - m) + np.roll(lawn, -round(dx * w), 1) * m
    broad = cv2.GaussianBlur(lawn, (0, 0), 30); row = broad.mean(1, keepdims=True); even = np.linspace(0, 1, h)[:, None, None]; want = row * (1 - even) + np.array((132, 158, 74), np.float32) * even
    lawn = np.where(np.indices((h, w))[0][..., None] > 0.5 * h, lawn - broad + want, lawn)
    if wide_one:
        base = longer(np.asarray(Image.open(deep / 'meadow-wide-behind.webp').convert('RGB')).astype(np.float32)); W = base.shape[1]; x0 = (W - w) // 2; y, x = np.indices((h, W)).astype(np.float32)
        m = np.clip((y / h - 0.505) / 0.02, 0, 1) * np.clip(np.minimum(x - x0, x0 + w - x) / 60, 0, 1); laid = np.zeros_like(base); laid[:, x0:x0 + w] = lawn; base = base * (1 - m[..., None]) + laid * m[..., None]
    else: base = lawn
    W = base.shape[1]; start = int(0.49 * h); worked = ground(base, horizon, rng); fade = np.clip((np.arange(h) / h - 0.497) / 0.012, 0, 1)[:, None, None]; base = base * (1 - fade) + worked * fade
    pad = 220; im = Image.fromarray(np.pad(base.clip(0, 255).astype(np.uint8), ((pad, pad), (pad, pad), (0, 0)), mode='edge')).convert('RGBA'); feet = np.zeros((h, W), np.float32)
    pieces = [np.asarray(tufted(20 + k)).astype(np.float32) for k in range(6)]; wind = sum(noise(rng, h + 200, W, a, b) * c for a, b, c in ((46, 330, 0.8), (17, 120, 0.4)))
    verge = [blades(40 + k, k == 3) for k in range(4)]; foot = FROM * h
    while foot < 1.32 * h:
        unit = (foot - horizon * h) * UNIT; tall = TALL * unit; high = max(5, round(tall)); far = np.clip((0.66 - foot / h) / 0.155, 0, 1)
        ready = []
        for p in pieces:
            tint = p.copy(); rgb = tint[..., :3] * (1 - 0.10 * rng.uniform()); up = np.linspace(1, 0, 200)[:, None, None]; rgb *= 0.62 + 0.46 * np.clip(up / 0.55, 0, 1); calm = np.array((206, 176, 106), np.float32); rgb = calm + (rgb - calm) * (1 - 0.72 * far); rgb = rgb * (1 - 0.22 * far) + np.array((226, 212, 158)) * 0.22 * far
            tint[..., :3] = rgb.clip(0, 255); ready.append(tint)
        step = 0.20 * unit; mid = middle(foot / h, horizon, W); x = -unit * 0.3 + rng.uniform(0, step)
        while x < W + unit * 0.3:
            edge = np.clip(abs(x - W / 2) / 1024 - 0.45, 0, 0.55) * 0.052 if wide_one else 0  # its trees stand nearer at the sides
            if abs(x - mid) > (HALF + rng.uniform(-0.04, 0.10)) * unit and foot / h > FROM + edge:
                p = ready[rng.integers(6)]; hh = max(4, round(high * rng.uniform(0.92, 1.08))); ww = max(3, round(hh * 1.15)); piece = p * [1, 1, 1, 1]
                piece[..., :3] = (piece[..., :3] * (1 + (0.05 + 0.04 * far) * wind[int(min(foot, h + 150)), int(np.clip(x, 0, W - 1))])).clip(0, 255); piece = Image.fromarray(piece.astype(np.uint8)).resize((ww, hh), Image.LANCZOS)
                if rng.uniform() < 0.5: piece = piece.transpose(Image.FLIP_LEFT_RIGHT)
                left, top = round(x - ww / 2), round(foot - hh); im.alpha_composite(piece, (max(0, left + pad), top + pad)) if left + pad >= 0 and left + pad < im.width and top + pad < im.height else None
                x0, x1 = max(0, left + ww * 3 // 10), min(W, left + ww * 7 // 10)
                if x1 > x0 and top < h: feet[max(0, top + hh // 6):min(h, round(foot)), x0:x1] = foot
            x += step * rng.uniform(0.75, 1.25)
        for s in (-1, 1):
            for _ in range(2):
                p = verge[rng.integers(len(verge))]; hh = max(3, round(unit * rng.uniform(0.20, 0.36))); piece = p.resize((max(3, round(hh * p.width / p.height)), hh), Image.LANCZOS); x = mid + s * (HALF - rng.uniform(-0.06, 0.12)) * unit
                at = (round(x - piece.width / 2) + pad, round(foot + unit * 0.05 - hh) + pad)
                if at[0] >= 0 and at[0] + piece.width < im.width and at[1] + hh < im.height: im.alpha_composite(piece, at)
        foot += max(2.6, 0.13 * unit)
    done = im.crop((pad, pad, pad + W, pad + h)).convert('RGB'); done.save(folder / 'deep' / f'{name}-behind.webp', quality=84, method=6)
    # how near: on the floor by the row, in the barley by the row of its foot; above the field as in the meadow
    columns, rows = numbers['columns'], numbers['rows']; old = np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(rows + 1, columns + 1).astype(np.float32)
    if wide_one: more = SIDE * columns // 2048; old = np.pad(old, ((0, 0), (more, more)), mode='edge'); columns = numbers['columns'] = columns + 2 * more
    v = np.arange(h, dtype=np.float32)[:, None] / h
    off = np.abs(np.arange(W)[None] - middle(v, horizon, W)) / np.maximum((v * h - horizon * h) * UNIT, 1); stands = np.clip((off - 2.6) / 0.8, 0, 1) * (feet > 0)  # level where a dragon walks and hides
    n = v + (feet / h - v) * stands - horizon; n = cv2.GaussianBlur((n * slope * 255).astype(np.float32), (0, 0), 5); spots = np.ix_(np.minimum(np.arange(rows + 1) * h // rows, h - 1), np.minimum(np.arange(columns + 1) * W // columns, W - 1))
    share = np.clip((np.arange(rows + 1) / rows - 0.49) / 0.025, 0, 1)[:, None]; numbers['behind'] = base64.b64encode((old * (1 - share) + n[spots] * share).round().clip(0, 255).astype(np.uint8).tobytes()).decode()
    (folder / 'deep' / f'{name}.json').write_text(json.dumps(numbers))
    # which way it faces: the meadow's own above, up and a little to the child in the field, livelier where the ears are
    shape = np.asarray(Image.open(deep / f'{own}-behind-shape.webp').convert('RGB')).astype(np.float32)
    if wide_one: shape = np.pad(shape, ((0, 0), (round(SIDE * shape.shape[1] / 2048),) * 2, (0, 0)), mode='edge')
    sh, sw = shape.shape[:2]; calm = np.broadcast_to(np.median(shape[round(0.6 * sh):round(0.8 * sh)], (0, 1)), shape.shape).copy()
    light = cv2.cvtColor(np.asarray(done.resize((sw, sh), Image.LANCZOS)), cv2.COLOR_RGB2GRAY).astype(np.float32); light -= cv2.GaussianBlur(light, (0, 0), 6)
    calm[..., 0] += cv2.Sobel(light, cv2.CV_32F, 1, 0, ksize=3) * 0.10; calm[..., 1] += np.clip(light, -40, 40) * 0.5; m = np.clip((np.arange(sh) / sh - 0.49) / 0.02, 0, 1)[:, None, None]
    Image.fromarray((shape * (1 - m) + calm * m).clip(0, 255).astype(np.uint8)).save(folder / 'deep' / f'{name}-behind-shape.webp', quality=80, method=6)
    if not wide_one:  # in front only the two trees
        for part in ('near', 'near-shape'):
            near = Image.open(deep / f'meadow-{part}.webp'); data = np.asarray(near.convert('RGBA')).copy()
            if part == 'near': data[round(0.485 * data.shape[0]):, :, 3] = 0; front = Image.fromarray(data); front.save(folder / 'deep' / f'field-{part}.webp', quality=84, method=6)
            else: near.save(folder / 'deep' / f'field-{part}.webp', quality=80, method=6)
        flat = done.convert('RGBA'); flat.alpha_composite(front); flat.convert('RGB').save(folder / 'encounter-field.webp', quality=82, method=6)
    return name


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    for sub in ('deep', 'encounter'): (folder / sub).mkdir(parents=True, exist_ok=True)
    with Pool(2) as pool: print(*pool.map(field, [('field', folder), ('field-wide', folder)]))
    for name, picture in (('barley', stand(3, 380, 360, 85, flowers=1, dome=0.16)), ('barley-low', stand(8, 330, 250, 60, flowers=3, dome=0.3)), ('poppies', None)):
        if picture is None:
            rng = np.random.default_rng(12); img = np.zeros((190 * FINE, 260 * FINE, 4), np.uint8)
            for r in range(3):
                for _ in range(14): x = rng.uniform(0.12, 0.88); t = 190 * FINE * rng.uniform(0.25, 0.5); way = rng.uniform(-0.6, 0.6); f = 186 * FINE; pts = curve((x * 780, f), (x * 780 + way * t * 0.3, f - t * 0.7), (x * 780 + way * t, f - t)); leaf(img, pts, 3 * FINE, (70, 88, 46)); leaf(img, pts, 2.2 * FINE, tone(GREEN, 0.8 + 0.12 * r + rng.uniform(-0.05, 0.05)))
                for _ in range(4): poppy(img, rng, 780 * rng.uniform(0.16, 0.84), 186 * FINE, 190 * FINE * rng.uniform(0.5, 0.82), 0.86 + 0.08 * r, rng.uniform() < 0.35)
            picture = small(img, 260, 190)
        picture.save(folder / 'encounter' / f'{name}.webp', quality=88, method=6)
    if folder == ART:  # in the tone of the meadow already: one-tone.py leaves them alone
        notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text())
        known.update({name: hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest() for name in ('encounter-field', 'deep/field-behind', 'deep/field-near', 'deep/field-wide-behind', 'encounter/barley', 'encounter/barley-low', 'encounter/poppies')})
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
