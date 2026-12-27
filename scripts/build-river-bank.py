"""The river bank dragons are met on where the map has running water: our meadow painting, a river through its ground, gravel at the shore.

  python scripts/build-river-bank.py [folder]
Writes public/art/deep/river-*.webp and river*.json (upright, and river-wide for tablets and desktops) and the flat picture encounter-river.webp. No painting run.
The river is laid out in the measures of the meeting (units: a dragon is about 2 high, the eye 1.75 above the ground, 8 before the dragon), so shore, stones and reeds have
the size of their place. In the water lies what stands behind it: the painting's own hills and sky, upside down, broken by drawn ripples.
"""
import base64, hashlib, importlib, json, sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator

from carry_on import grown, meadow, shaped
from joinery import ART, noise

EYE, AWAY = 1.75, 8.0  # the eye above the ground and before the dragon
FINE = 3
# the two shores, seen from above: (how far from the eye, how far to the right of the middle)
NEAR_SHORE = [(3.0, -5.2), (5.0, -3.7), (7.0, -2.95), (9.0, -2.6), (10.5, -2.25), (11.35, -1.6), (11.3, -0.75), (10.75, 0.0), (10.45, 0.9), (10.6, 2.2), (11.0, 4.4), (11.8, 8.0), (13.2, 14.0), (15.5, 26.0)]  # a tongue of land with a dragon on it, and one behind the reeds
FAR_SHORE = [(3.0, -12.0), (5.0, -9.6), (8.0, -7.4), (11.0, -6.3), (14.0, -5.5), (17.0, -4.2), (19.6, -2.0), (21.6, 1.5), (23.0, 6.0), (24.2, 13.0), (25.5, 26.0)]
GRAVEL = 0.80  # so wide the gravel lies along the near shore, units
LIP = 0.20  # so high the other bank stands over the water


class View:
    """Where a spot of the ground lies in the painting, as the meeting hangs it (scene3d/relief.js hangRelief)."""
    def __init__(self, numbers, high, wide):
        self.h, self.w = high, wide; tall = (5 - EYE) / numbers['horizon']; low = max(1, (EYE + 2.2) / ((1 - numbers['horizon']) * tall))
        self.line = numbers['horizon'] * high; self.fall = EYE * AWAY * high / (tall * low); self.across = AWAY * high / tall

    def at(self, x, d): return self.w / 2 + x * self.across / d, self.line + self.fall / d

    def ground(self):
        y, x = np.indices((self.h, self.w)).astype(np.float32); d = self.fall / np.maximum(y - self.line, 1.0); return (x - self.w / 2) * d / self.across, d

    def unit(self, d): return self.across / d


class Plan:
    """The river from above: how far every spot lies from its two shores, in units; inside the river both are above 0."""
    STEP, LEFT, NEAREST = 0.02, -16.0, 2.5

    def __init__(self):
        wave = lambda t, seed: sum(np.sin(t * k + seed * k) * a for k, a in ((1.7, 0.05), (4.1, 0.03), (9.3, 0.014)))
        def shore(spots, seed):  # a point every STEP of the way: how far to the right, how far off
            p = np.array(spots, float); way = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); at = np.arange(0, way[-1], self.STEP); return np.stack([PchipInterpolator(way, p[:, 1])(at) + wave(at, seed), PchipInterpolator(way, p[:, 0])(at) + wave(at, seed + 1)], 1)
        near, far = shore(NEAR_SHORE, 1), shore(FAR_SHORE, 4); d = np.gradient(near, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; self.inland = np.stack([d[:, 1], -d[:, 0]], 1)
        self.shape = round((27 - self.NEAREST) / self.STEP), round((27 - self.LEFT) / self.STEP); to = lambda line: np.round((line - (self.LEFT, self.NEAREST)) / self.STEP * 16).astype(np.int32)
        river = np.zeros(self.shape, np.uint8); cv2.fillPoly(river, [to(np.vstack([near, far[::-1]]))], 1, cv2.LINE_8, 4); self.near, self.far = near, far
        away = lambda line: cv2.distanceTransform(1 - self.drawn(to(line)), cv2.DIST_L2, 5) * self.STEP
        inside = river > 0; sign = np.where(inside, 1, -1); self.to_near, self.to_far = away(near) * sign, away(far) * sign

    def drawn(self, points):
        img = np.zeros(self.shape, np.uint8); cv2.polylines(img, [points], False, 1, 1, cv2.LINE_8, 4); return img

    def ask(self, table, x, d): return cv2.remap(table.astype(np.float32), ((x - self.LEFT) / self.STEP).astype(np.float32), ((d - self.NEAREST) / self.STEP).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def soft(value, a, b): return np.clip((value - a) / (b - a), 0, 1)  # 0 at a, 1 at b


def ripples(x, d, seed):
    """Long flat strokes, as large as their place asks for; far off they grow with the distance, or they would be dust. About -1..1"""
    rng = np.random.default_rng(seed); tile = noise(rng, 1024, 1024, 7, 52); total = np.zeros_like(x); weight = np.zeros_like(x)
    for k, size in enumerate((0.36, 0.72, 1.5, 3.0)):  # one step of size after the other, each where the ground is so far away
        share = np.clip(1 - np.abs(np.log2(np.maximum(d, 1) / 5.5) - k), 0, 1)
        if k == 0: share = np.maximum(share, (d < 5.5).astype(np.float32))
        got = cv2.remap(tile.astype(np.float32), ((x / size * 90 + 300 * k) % 1000).astype(np.float32), ((d / size * 60 + 170 * k) % 1000).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); total += got * share; weight += share
    return total / np.maximum(weight, 1e-3)


def water(scene, view, plan, x, d, rng):
    """What the river shows: the scenery upside down, broken by the ripples, over the green of its own depth."""
    h, w = scene.shape[:2]; y, col = np.indices((h, w)).astype(np.float32); wave = ripples(x, d, 11); unit = view.unit(d)
    calm = cv2.GaussianBlur(scene, (0, 0), sigmaX=5, sigmaY=9); mirror_y = np.clip(2 * view.line - y + wave * 0.10 * unit * 0.5, 0, view.line - 2); mirror_x = np.clip(col + wave * 0.12 * unit, 0, w - 1)
    seen = cv2.remap(calm, mirror_x, mirror_y, cv2.INTER_LINEAR); grey = seen.mean(2, keepdims=True); seen = grey + (seen - grey) * 0.82
    steep = np.clip((8.5 / np.maximum(d, 1)), 0.25, 1)[..., None]  # near the child one looks into the water, far off only onto it
    deep = np.array((70, 122, 124), np.float32) * (1 + 0.05 * noise(rng, h, w, 40, 160))[..., None]
    out = seen * np.array((0.80, 0.89, 0.90), np.float32) * (1 - 0.52 * steep) + deep * 0.52 * steep
    light, dark = soft(wave, 1.05, 1.35)[..., None], soft(wave, -0.95, -1.30)[..., None]
    out = out + (np.array((226, 240, 232), np.float32) - out) * light * 0.38; return out * (1 - 0.15 * dark)


def pebbles(view, plan, rng, high, wide):
    """The gravel, stone by stone, the far ones first. -> RGBA in the painting's own size"""
    img = np.zeros((high * 2, wide * 2, 4), np.uint8); tones = ((198, 192, 178), (176, 172, 164), (208, 194, 166), (160, 164, 164), (186, 172, 152), (222, 216, 200)); spots = []
    for (x, d), (nx, nd) in zip(plan.near, plan.inland):
        if d < 4 or abs(x) > 0.62 * wide * d / view.across: continue
        for _ in range(rng.poisson(1.7)): off = rng.uniform(-0.55, GRAVEL * 1.12); spots.append((d + nd * off + rng.normal(0, 0.03), x + nx * off, rng.uniform(0.022, 0.062) * (1.7 if rng.uniform() < 0.10 else 1)))
    for d, x, r in sorted(spots, reverse=True):
        off = float(plan.ask(plan.to_near, np.array([[x]], np.float32), np.array([[d]], np.float32))[0, 0]); px, py = view.at(x, d); u = view.unit(d); a = r * u * 2; b = a * rng.uniform(0.50, 0.66); wet = 0.80 if off > -0.10 else 1
        if a < 1.1 or off < -GRAVEL * rng.uniform(0.75, 1.15): continue
        body = np.array(tones[rng.integers(len(tones))], np.float32) * rng.uniform(0.90, 1.04) * wet; turn = rng.uniform(-14, 14); at = lambda dx, dy: (round((px * 2 + dx) * 16), round((py * 2 - b * 0.4 + dy) * 16)); axes = lambda k: (max(1, round(a * k * 16)), max(1, round(b * k * 16)))
        for (dx, dy), k, colour in (((b * 0.12, b * 0.26), 1.06, body * 0.50), ((0, 0), 1.0, body * 0.84), ((-a * 0.10, -b * 0.14), 0.80, body), ((-a * 0.24, -b * 0.30), 0.42, np.minimum(body * 1.10, 246))): cv2.ellipse(img, at(dx, dy), axes(k), turn, 0, 360, (*map(int, colour), 255), -1, cv2.LINE_AA, 4)
    small = cv2.resize(np.dstack([img[..., :3].astype(np.float32) * (img[..., 3:] / 255.0), img[..., 3] / 255.0]).astype(np.float32), (wide, high), interpolation=cv2.INTER_AREA); return np.dstack([small[..., :3] / np.maximum(small[..., 3:], 1e-3), small[..., 3]])


def thing(name, tall, far, turned=False):
    """One of our pictures so many px high, as calm as what is painted at that distance (far 0..1)."""
    p = Image.open(ART / f'{name}.webp').convert('RGBA'); p = p.crop(p.getchannel('A').getbbox()); p = p.resize((max(2, round(tall * p.width / p.height)), max(2, round(tall))), Image.LANCZOS)
    if turned: p = p.transpose(Image.FLIP_LEFT_RIGHT)
    data = np.asarray(p).astype(np.float32).copy(); haze = np.array((186, 200, 134), np.float32); data[..., :3] = data[..., :3] * (1 - 0.42 * far) + haze * 0.42 * far; return Image.fromarray(data.clip(0, 255).astype(np.uint8))


def lawn(upright):
    """The short grass of the upright painting without its old path and without the dark blades in front (as in build-field.py)."""
    h, w = upright.shape[:2]; out = upright.copy()
    for cx, cy, rx, ry, turn, dx in ((0.46, 0.63, 0.20, 0.09, -20, 0.19), (0.50, 0.545, 0.10, 0.05, 0, -0.24)):
        m = np.zeros((h, w), np.float32); cv2.ellipse(m, (round(cx * w), round(cy * h)), (round(rx * w), round(ry * h)), turn, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 13)[..., None]; out = out * (1 - m) + np.roll(out, -round(dx * w), 1) * m
    return out


IN_WATER = 0.42
# reeds and stones: picture, how far from the eye, how far from the middle, height in units, the other way round
AT_SHORE = [  # what stands in the water has a share of itself under it (IN_WATER)
    ('encounter/reeds', 23.4, 5.4, 2.0, 0), ('encounter/reeds', 21.9, 1.0, 1.7, 1), ('encounter/bush', 21.4, -2.6, 1.5, 0), ('encounter/reeds', 19.9, -2.5, 1.7, 0), ('encounter/reeds', 18.0, -4.4, 1.9, 1), ('encounter/rock', 17.6, -2.9, 0.75, 0), ('encounter/reeds', 16.0, -5.4, 1.8, 0),
            ('encounter/reeds', 12.4, 8.6, 1.5, 0), ('things/stone-6', 14.6, -1.75, 0.50, 0), ('things/stone-4', 13.6, -2.35, 0.42, 1), ('encounter/rock', 10.4, -2.75, 0.62, 0), ('things/stone-2', 9.6, -3.1, 0.44, 1), ('things/stone-3', 14.2, 3.6, 0.5, 0), ('encounter/rock', 13.2, 4.6, 0.6, 1)]


def bank(plan_of):
    name, folder = plan_of; rng = np.random.default_rng(17); deep = ART / 'deep'; wide_one = name == 'river-wide'; blades = importlib.import_module('build-field').blades
    numbers, near = grown() if wide_one else (json.loads((deep / 'meadow.json').read_text()), None); slope = numbers['slope']
    upright = np.asarray(Image.open(deep / 'meadow-behind.webp').convert('RGB')).astype(np.float32); h, w = upright.shape[:2]; base = lawn(upright)
    if wide_one:
        long = meadow().astype(np.float32); W = long.shape[1]; x0 = (W - w) // 2; y, x = np.indices((h, W)).astype(np.float32)
        m = np.clip((y / h - 0.50) / 0.02, 0, 1) * np.clip(np.minimum(x - x0, x0 + w - x) / 110, 0, 1) * np.clip((0.79 - y / h) / 0.05, 0, 1); laid = np.zeros_like(long); laid[:, x0:x0 + w] = base; base = long * (1 - m[..., None]) + laid * m[..., None]
    W = base.shape[1]; view, plan = View(numbers, h, W), Plan(); x, d = view.ground(); seen = d < 26
    scene = base.copy()
    if not wide_one: front = np.asarray(Image.open(deep / 'meadow-near.webp').convert('RGBA').resize((w, h), Image.LANCZOS)).astype(np.float32); a = front[..., 3:] / 255; scene = scene * (1 - a) + front[..., :3] * a
    to_near, to_far = plan.ask(plan.to_near, x, d), plan.ask(plan.to_far, x, d); unit = view.unit(d); px = 1 / unit; inside = soft(np.minimum(to_near, to_far), -0.7 * px, 0.7 * px) * seen
    rough = noise(rng, h, W, 14, 22) * 0.07 + noise(rng, h, W, 5, 8) * 0.03; out = base.copy()
    # the gravel under water and before it, darker where it is wet
    ground = np.array((188, 178, 156), np.float32) * (1 + 0.06 * noise(rng, h, W, 3, 5) + 0.04 * noise(rng, h, W, 20, 40))[..., None]; stones = pebbles(view, plan, rng, h, W); ground = ground * 0.84 * (1 - stones[..., 3:]) + stones[..., :3] * stones[..., 3:]
    lies = soft(to_near + rough, -GRAVEL - 0.05, -GRAVEL + 0.05) * seen * (to_far > -99); lies = lies * (np.abs(to_near) < np.abs(to_far)); ground *= (1 - 0.22 * soft(to_near, -0.16, -0.03))[..., None]
    out = out * (1 - lies[..., None]) + ground * lies[..., None]
    shade = soft(to_near + rough, -GRAVEL - 0.16, -GRAVEL - 0.03) * (1 - lies) * seen * (np.abs(to_near) < np.abs(to_far)); out *= (1 - 0.20 * shade)[..., None]
    river = water(scene, view, plan, x, d, rng); clear = (soft(to_near, 0.62, 0.02) * np.clip(9 / np.maximum(d, 1), 0, 1) * 0.62)[..., None]; river = river * (1 - clear) + ground * np.array((0.70, 0.86, 0.84), np.float32) * clear
    under = soft(to_far, 0.55 + 0.02 * d, 0.0)[..., None]; river *= 1 - 0.40 * under * np.array((1, 0.86, 0.84), np.float32)  # the other bank darkens the water at its foot
    edge = np.exp(-((to_near - 0.035 - 0.5 * px) / np.maximum(0.018, 0.55 * px)) ** 2)[..., None] * 0.62; river += (np.array((236, 244, 236), np.float32) - river) * edge
    out = out * (1 - inside[..., None]) + river * inside[..., None]
    pad = 260; im = Image.fromarray(np.pad(out.clip(0, 255).astype(np.uint8), ((pad, pad), (pad, pad), (0, 0)), mode='edge')).convert('RGBA'); feet = np.zeros((h, W), np.float32)
    def put(p, at_x, foot, share=0.012, stands=False):
        left, top = round(at_x - p.width / 2), round(foot - p.height * (1 - share))
        if left + pad < 0 or left + pad + p.width > im.width or top + pad < 0 or top + pad + p.height > im.height: return
        im.alpha_composite(p, (left + pad, top + pad))
        if stands: a, b = max(0, left + p.width * 3 // 10), min(W, left + p.width * 7 // 10); feet[max(0, top + p.height // 8):max(0, min(h, round(foot))), a:b] = foot
    # the lip of the other bank: earth, dark at its foot, grass hanging over it
    lip = Image.new('RGBA', im.size); data = np.zeros((im.height * 1, im.width, 4), np.uint8)
    line = np.array([view.at(a, b) for a, b in plan.far if b > 4]); tall = np.array([LIP * view.unit(b) for a, b in plan.far if b > 4])
    for k, (colour, alpha) in enumerate((((92, 78, 52), 255), ((120, 102, 66), 255), ((126, 132, 66), 255))):
        up = tall * (0, 0.35, 0.72)[k]; poly = np.vstack([line - np.stack([0 * up, up], 1), (line - np.stack([0 * tall, tall * 1.12], 1))[::-1]]) + pad; cv2.fillPoly(data, [np.round(poly * 16).astype(np.int32)], (*colour, alpha), cv2.LINE_AA, 4)
    im.alpha_composite(Image.fromarray(data)); tufts = [blades(60 + k) for k in range(5)]; edges = []
    step = 0
    for a, b in plan.far[::-1]:
        u = view.unit(b); at_x, foot = view.at(a, b); step += 1
        if step % max(1, round(0.11 / 0.02 * (0.5 + b / 30))) == 0: edges.append((b, at_x, foot - LIP * u * rng.uniform(0.35, 1.0), u * rng.uniform(0.18, 0.36)))
    for (a, b), (na, nb) in zip(plan.near, plan.inland):
        if rng.uniform() < 0.07: off = GRAVEL + rng.uniform(-0.12, 0.16); at_x, foot = view.at(a + na * off, b + nb * off); edges.append((b, at_x, foot, view.unit(b) * rng.uniform(0.14, 0.30)))
    for name_, b, a, high, turned in AT_SHORE: at_x, foot = view.at(a, b); edges.append((b, at_x, foot, (name_, high * view.unit(b), turned)))
    for b, at_x, foot, what in sorted(edges, key=lambda one: one[2]):
        far = float(np.clip((b - 7) / 16, 0, 1))
        if isinstance(what, tuple): 
            p, wet = thing(what[0], what[1], far * 0.8, what[2]), 'rock' in what[0] or 'stone' in what[0]
            if wet:  # its foot is under the water: cut along a bow, the pale edge of the water round it, its dark picture before it
                a = np.asarray(p).copy(); k = round(a.shape[0] * (1 - IN_WATER)); across = np.linspace(-1, 1, a.shape[1]); bow = k + np.sqrt(np.clip(1 - across ** 2, 0, 1)) * a.shape[0] * 0.10 - a.shape[0] * 0.05
                a[..., 3] = (a[..., 3] * np.clip(bow[None] - np.arange(a.shape[0])[:, None] + 0.5, 0, 1)).astype(np.uint8); p = Image.fromarray(a[:k + round(a.shape[0] * 0.06)]); width = p.width
                mark = np.zeros((im.height, im.width, 4), np.uint8); mid = (round((at_x + pad) * 16), round((foot + pad) * 16))
                for dy, rx, ry, colour in ((0.09, 0.42, 0.16, (38, 66, 62, 110)), (0.012, 0.475, 0.095, (222, 236, 228, 96)), (-0.004, 0.455, 0.080, (52, 78, 72, 200))): cv2.ellipse(mark, (mid[0], mid[1] + round(dy * width * 16)), (round(rx * width * 16), round(ry * width * 16)), 0, 0, 360, colour, -1, cv2.LINE_AA, 4)
                im.alpha_composite(Image.fromarray(mark))
            put(p, at_x, foot + (0.05 * p.height if wet else 0), 0.03, True); continue
        p = tufts[rng.integers(5)]; hh = max(3, round(what)); p = p.resize((max(3, round(hh * p.width / p.height)), hh), Image.LANCZOS); t = np.asarray(p).astype(np.float32).copy(); t[..., :3] = t[..., :3] * (1.04, 1.10, 0.86) * (1 - 0.45 * far) + np.array((190, 208, 104)) * 0.45 * far; put(Image.fromarray(t.clip(0, 255).astype(np.uint8)), at_x, foot, 0.05)
    done = im.crop((pad, pad, pad + W, pad + h)).convert('RGB'); done.save(folder / 'deep' / f'{name}-behind.webp', quality=78 if wide_one else 84, method=6)
    columns, rows = numbers['columns'], numbers['rows']; old = (near if wide_one else np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(rows + 1, columns + 1)).astype(np.float32)
    v = np.arange(h, dtype=np.float32)[:, None] / h; n = v + (feet / h - v) * (feet > 0) - numbers['horizon']; n = cv2.GaussianBlur((n * slope * 255).astype(np.float32), (0, 0), 5); spots = np.ix_(np.minimum(np.arange(rows + 1) * h // rows, h - 1), np.minimum(np.arange(columns + 1) * W // columns, W - 1))
    share = np.clip((np.arange(rows + 1) / rows - 0.49) / 0.025, 0, 1)[:, None]; numbers['behind'] = base64.b64encode((old * (1 - share) + n[spots] * share).round().clip(0, 255).astype(np.uint8).tobytes()).decode(); (folder / 'deep' / f'{name}.json').write_text(json.dumps(numbers))
    shape = (shaped() if wide_one else np.asarray(Image.open(deep / 'meadow-behind-shape.webp').convert('RGB'))).astype(np.float32); sh, sw = shape.shape[:2]; calm = np.broadcast_to(np.median(shape[round(0.6 * sh):round(0.8 * sh)], (0, 1)), shape.shape).copy()
    light = cv2.cvtColor(np.asarray(done.resize((sw, sh), Image.LANCZOS)), cv2.COLOR_RGB2GRAY).astype(np.float32); light -= cv2.GaussianBlur(light, (0, 0), 6); calm[..., 0] += cv2.Sobel(light, cv2.CV_32F, 1, 0, ksize=3) * 0.10; calm[..., 1] += np.clip(light, -40, 40) * 0.5; m = np.clip((np.arange(sh) / sh - 0.49) / 0.02, 0, 1)[:, None, None]
    wet = cv2.resize(inside.astype(np.float32), (sw, sh), interpolation=cv2.INTER_AREA)[..., None]; calm[..., 1:2] = calm[..., 1:2] * (1 - wet) + 140 * wet  # the river looks at the child, not up: no snow stays lying on it
    Image.fromarray((shape * (1 - m) + calm * m).clip(0, 255).astype(np.uint8)).save(folder / 'deep' / f'{name}-behind-shape.webp', quality=80, method=6)
    if not wide_one:  # in front the two trees and the flowers, not the fence
        for part in ('near', 'near-shape'):
            near = Image.open(deep / f'meadow-{part}.webp')
            if part == 'near': data = np.asarray(near.convert('RGBA')).copy(); hh = data.shape[0]; data[round(0.485 * hh):round(0.68 * hh), :, 3] = 0; front = Image.fromarray(data); front.save(folder / 'deep' / f'river-{part}.webp', quality=84, method=6)
            else: near.save(folder / 'deep' / f'river-{part}.webp', quality=80, method=6)
        flat = done.convert('RGBA'); flat.alpha_composite(front.resize(flat.size)); flat.convert('RGB').save(folder / 'encounter-river.webp', quality=82, method=6)
    return name


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    (folder / 'deep').mkdir(parents=True, exist_ok=True)
    with Pool(2) as pool: print(*pool.map(bank, [('river', folder), ('river-wide', folder)]))
    if folder == ART:  # in the tone of the meadow already: one-tone.py leaves them alone
        notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text()); known.update({name: hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest() for name in ('encounter-river', 'deep/river-behind', 'deep/river-near', 'deep/river-wide-behind')}); notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
