"""The fruit of "Obstsalat" and its bowl: public/art/slice/{<kind>,<kind>-cut,bowl-back,bowl-front}.webp, all by code.

Usage: python scripts/draw-fruit.py [name ...]
A fruit is a body: its skin is laid on it by where it is between its stem and its blossom, so that it bends away at the sides. Its outline is the one of
src/games/slice/fruit.js, which the game cuts and touches: a radius of 1 there is UNIT px here, the middle of the picture its middle. Light from the upper left,
tones with painted edges, a thin line in the fruit's own deep tone.
"""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from dabs import dabbed
from joinery import ART
from strokes import along_form, stroked

OUT = ART / 'slice'
SIZE, UNIT, FINE = 480, 170, 2
KEY = np.array((-0.54, -0.60, 0.59))
INK = np.array((58, 36, 24), np.float32)
SHAPES = {'apple': (1.04, 0.98), 'orange': (1.02, 1), 'melon': (1.12, 0.98), 'kiwi': (1.1, 0.95), 'plum': (1.06, 0.98), 'lemon': (1.12, 0.93), 'peach': (1.03, 1)}
rgb = lambda text: np.array([int(text[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
# how bright a spot is -> what the light does to its colour: cool and violet in the shade, warm where it falls
LIGHT = (0, 0.22, 0.45, 0.68, 0.86, 1), np.array(((0.50, 0.38, 0.45), (0.67, 0.54, 0.57), (0.86, 0.77, 0.77), (1, 0.97, 0.95), (1.13, 1.11, 1.04), (1.24, 1.21, 1.10)), np.float32)

y, x = ((np.indices((SIZE * FINE,) * 2).astype(np.float32) + 0.5) / FINE - SIZE / 2) / UNIT
clip = lambda v: np.clip(v, 0, 1)
soft = lambda v, wide: clip(v / wide + 0.5)  # 0 below, 1 above, with an edge so wide
mixed = lambda a, b, share: a + (np.asarray(b, np.float32) - a) * np.asarray(share)[..., None]
blurred = lambda v, by: cv2.GaussianBlur(np.asarray(v, np.float32), (0, 0), by * UNIT * FINE)


def curve(*p, steps=40):
    t = np.linspace(0, 1, steps, endpoint=False)[:, None]; p = np.array(p, float)
    return p[0] * (1 - t) ** 3 + 3 * p[1] * (1 - t) ** 2 * t + 3 * p[2] * (1 - t) * t * t + p[3] * t ** 3


def outline(kind):
    """The points round a fruit, as outline() in fruit.js draws them."""
    a, b = SHAPES[kind]
    if kind == 'apple':
        half = np.concatenate([curve((0, -.86), (.45, -1.16), (1.06, -.8), (1, -.05)), curve((1, -.05), (.95, .72), (.42, 1.14), (0, .94))])
        points = np.concatenate([half, half[::-1] * (-1, 1)])
    elif kind == 'lemon':
        part = np.concatenate([curve((1.06, 0), (1.06, .13), (.97, .2), (.88, .36)), curve((.88, .36), (.7, .82), (.38, 1), (0, 1))])
        points = np.concatenate([part, part[::-1] * (-1, 1), part * (-1, -1), part[::-1] * (1, -1)])
    else:
        turn = np.linspace(0, 2 * np.pi, 200, endpoint=False); points = np.stack([np.cos(turn), np.sin(turn)], -1)
    turn = np.arctan2(points[:, 1], points[:, 0]); grown = sum(much * np.cos(waves * (turn - at)) for waves, much, at in GROWTH[kind])
    if kind in DIPS: grown = grown - DIPS[kind] * np.exp(-((turn + np.pi / 2) / 0.30) ** 2)
    return points * (a, b) * (1 + grown)[:, None]


# no fruit is a ball: [how many bulges round it, how high, where the first one lies]; below: how deep the dip is its stem stands in
GROWTH = {'apple': [(3, 0.012, 0.5), (5, 0.008, 1.2)], 'orange': [(2, 0.014, 0.4), (3, 0.010, 1.9), (7, 0.004, 0)], 'melon': [(2, 0.012, 0.3), (3, 0.012, 0.9)], 'kiwi': [(1, 0.020, 0.2), (3, 0.012, 0.7), (4, 0.008, 0)],
          'plum': [(1, 0.014, 1.3), (3, 0.014, 1.7), (5, 0.004, 0)], 'lemon': [(3, 0.012, 0.3), (5, 0.010, 1.0)], 'peach': [(3, 0.018, np.pi / 2), (2, 0.008, 0.6)]}
DIPS = {'orange': 0.02, 'melon': 0.015, 'plum': 0.045, 'peach': 0.085}


def cloud(at, seed, size, rough=1):
    """Unevenness in space, of this size, -1 to 1 for the most part."""
    grid = np.random.default_rng(seed).standard_normal((24, 24, 24)).astype(np.float32); out = 0
    for k in range(rough):
        out = out + ndi.map_coordinates(grid, (at[::2, ::2] / size * 2 ** k + 7.3 * (k + 1)).transpose(2, 0, 1), order=3, mode='grid-wrap') * 0.55 ** k
    return cv2.resize(out.astype(np.float32), at.shape[1::-1], interpolation=cv2.INTER_LINEAR) * 1.15


class Body:
    """What is known of every spot of a fruit: on (it covers it), spot (where it is in space), way (which way it faces), lat (1 at its stem, -1 at its blossom), lon (round it, 0 in front of us)."""
    def __init__(self, kind, tilt=0.42, lies=0.0, scale=1.0):
        points = outline(kind) * scale; turn = np.arctan2(points[:, 1], points[:, 0]); order = np.argsort(turn)
        far = np.interp(np.arctan2(y, x), turn[order], np.hypot(*points[order].T), period=2 * np.pi).astype(np.float32)
        self.kind, self.edge = kind, (far - np.hypot(x, y)) * UNIT  # px from the outline inwards
        self.on = soft(self.edge, 1.0); s = np.clip(np.hypot(x, y) / far, 0, 1); self.s = s
        self.z = np.sqrt(np.clip(1 - s * s, 0, None)); a, b = SHAPES[kind]
        self.spot = np.stack([x / a / scale, y / b / scale, self.z], -1); long = np.linalg.norm(self.spot, axis=-1, keepdims=True); self.spot = np.where(long > 1, self.spot / long, self.spot).astype(np.float32)
        stem = np.array((np.sin(lies) * np.cos(tilt), -np.cos(lies) * np.cos(tilt), np.sin(tilt))); front = np.array((0, 0, 1.0)) - stem * stem[2]; front /= np.linalg.norm(front); side = np.cross(stem, front)
        self.up = np.clip(self.spot @ stem, -1, 1); self.lat = np.arcsin(self.up); self.lon = np.arctan2(self.spot @ side, self.spot @ front)
        self.high = self.z.copy()  # its relief: what is added here casts its shade

    def faces(self):
        high = blurred(self.high, 0.006); step = 1 / (UNIT * FINE)
        gy, gx = np.gradient(high, step); way = np.stack([-gx, -gy, np.full_like(gx, 1.0)], -1); far = np.clip(self.s, 0, 0.985)
        return way / np.linalg.norm(way, axis=-1, keepdims=True), far

    def lit(self, seed=1, flat=0.0, rough=0.035):
        """How bright it is, 0 to 1: matte, in tones with painted edges, light thrown back from the meadow below."""
        way, _ = self.faces(); g = 0.30 + 0.70 * (way @ KEY) * (1 - flat) + 0.45 * flat
        round_ = np.stack([np.cos(self.lon) * 0.5, np.sin(self.lon) * 0.5, self.lat * 1.5], -1).astype(np.float32)  # strokes run round it, not from pole to pole
        g = g + rough * (1.0 * cloud(self.spot, seed, 0.30, 2) + 0.6 * cloud(round_, seed + 1, 0.16, 2)) * (1.25 - 0.6 * clip(g))
        back = clip(way @ np.array((0.55, 0.72, 0.0)) - 0.62) * 0.55
        return clip(0.45 * g + 0.55 * (np.floor(g * 6) + soft((g * 6) % 1 - 0.5, 0.45)) / 6 + back)


def shone(colour, light):
    return colour * np.stack([np.interp(light, LIGHT[0], LIGHT[1][:, k]) for k in range(3)], -1).astype(np.float32)


def brushed(colour, body, light, along=None, seed=1, **more):
    """Its skin or its flesh laid on with the brush. along: the angle of the strokes; without it they follow the light round the body."""
    return stroked(colour, body.on, along_form(light, 40) if along is None else along, tuple(w * FINE for w in (36, 20, 9)), seed, **{'lively': 0.045, 'miss': 11, 'long': 3.0, **more})


def in_the_kitchen(colour):
    """The tones of the painted kitchen: calmer than fruit in the sun, warm from its fire."""
    grey = colour @ np.array((0.3, 0.59, 0.11), np.float32); return (grey[..., None] + (colour - grey[..., None]) * 0.86) * (0.97, 0.935, 0.90)


def down_the_skin(body):
    """From the stem to the blossom, as the skin has grown."""
    gy, gx = np.gradient(blurred(body.up, 0.02)); return np.arctan2(gy, gx)


painted = lambda colour, on, reach: dabbed(colour, reach * FINE, on, 0.35 * FINE)  # reach: px of the picture


class Sheet:
    """A picture that is painted from the back to the front."""
    def __init__(self, wide=SIZE, high=SIZE): self.rgb, self.a = np.zeros((high * FINE, wide * FINE, 3), np.float32), np.zeros((high * FINE, wide * FINE), np.float32)

    def over(self, colour, share):
        share = clip(share).astype(np.float32); a = share + self.a * (1 - share)
        self.rgb = (np.asarray(colour, np.float32) * share[..., None] + self.rgb * (self.a * (1 - share))[..., None]) / np.maximum(a, 1e-4)[..., None]; self.a = a

    def save(self, name, quality=82, size=None):
        wide, high = size or (n // FINE for n in self.a.shape[::-1]); a = cv2.resize(self.a, (wide, high), interpolation=cv2.INTER_AREA)
        out = cv2.resize(np.clip(self.rgb, 0, 255) * self.a[..., None], (wide, high), interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
        OUT.mkdir(exist_ok=True); path = OUT / f'{name}.webp'
        Image.fromarray(np.dstack([out.clip(0, 255), a * 255]).round().astype(np.uint8)).save(path, quality=quality, alpha_quality=80, method=6); print(path.name, path.stat().st_size)


def lined(sheet, body, tone, wide=(2.2, 4.8)):
    """The line round it: thin where the light falls, a little fuller away from it, uneven as drawn by hand."""
    turn = np.arctan2(y, x); away = clip(0.5 + 0.5 * np.cos(turn - np.arctan2(0.6, 0.54))); hand = 0.5 * np.sin(turn * 5 + 1) + 0.5 * np.sin(turn * 11 + 2)
    w = wide[0] + (wide[1] - wide[0]) * away + 0.5 * hand
    sheet.over(tone * 0.35 + INK * 0.5, body.on * soft(w - body.edge, 1.0) * (0.78 + 0.2 * away))


def ribbon(sheet, middle, wide, colour, steps=70, across=18, line=None, thin=1.5):
    """A leaf or a stem: middle(u), its middle line, wide(u) half its width, colour(u, v) of its spots, u along it, v across from -1 to 1."""
    u = np.linspace(0, 1, steps + 1); mid = middle(u); along = np.gradient(mid, axis=0); along /= np.linalg.norm(along, axis=1, keepdims=True) + 1e-9; side = np.stack([-along[:, 1], along[:, 0]], 1)
    v = np.linspace(-1, 1, across + 1); net = mid[:, None] + side[:, None] * (wide(u)[:, None] * v)[..., None]
    px = np.round(((net * UNIT + SIZE / 2) * FINE - 0.5) * 16).astype(int); paint, mask = np.zeros_like(sheet.rgb), np.zeros_like(sheet.a, np.uint8)
    tone = colour(*np.meshgrid((u[1:] + u[:-1]) / 2, (v[1:] + v[:-1]) / 2, indexing='ij')).astype(np.float32)
    for i in range(steps):
        for j in range(across):
            cell = np.array([px[i, j], px[i + 1, j], px[i + 1, j + 1], px[i, j + 1]], np.int32)
            cv2.fillConvexPoly(paint, cell, tone[i, j].tolist(), cv2.LINE_8, 4); cv2.fillConvexPoly(mask, cell, 1, cv2.LINE_8, 4)
    rim = np.concatenate([net[:, 0], net[::-1, -1]]); far = cv2.distanceTransform(1 - mask, cv2.DIST_L2, 5) / FINE
    if line is not None: sheet.over(line, soft(thin - far, 1.0) * 0.9)
    paint = cv2.GaussianBlur(paint * mask[..., None], (0, 0), 1.2) / np.maximum(cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.2), 1e-3)[..., None]
    sheet.over(paint, cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 0.6))


def leaf(sheet, at, turn, long, bow=0.16, tone='#7f9f55', seed=3):
    dark, light, rng = rgb(tone) * (0.66, 0.70, 0.66), rgb(tone) * (1.22, 1.17, 1.08), np.random.default_rng(seed); c, s = np.cos(turn), np.sin(turn)
    def middle(u): a, b = u * long, -bow * long * np.sin(np.pi * u ** 0.9); return np.stack([at[0] + a * c - b * s, at[1] + a * s + b * c], 1)
    def wide(u): return long * 0.24 * np.sin(np.pi * np.clip(u, 0, 1) ** 0.8) ** 0.9 * (1 + 0.05 * np.sin(u * 23 + seed)) + 0.004
    def colour(u, v):
        veins = np.abs(((u * 6.5 - np.abs(v) * 1.5) % 1) - 0.5); g = np.where(v < 0, 0.72, 0.36) + 0.16 * np.sin(np.pi * np.abs(v)) * np.where(v < 0, 1, -0.6) + rng.normal(0, 0.03, u.shape)
        out = dark + (light - dark) * clip(g)[..., None]; out = mixed(out, light * 1.12, clip(1 - veins / 0.09) * 0.4 * (np.abs(v) < 0.86)); return mixed(out, light * 1.2, clip(1 - np.abs(v) / 0.09) * 0.75 * (u < 0.94))
    ribbon(sheet, middle, wide, colour, line=rgb(tone) * (0.36, 0.40, 0.34), steps=90, across=30)


def stem(sheet, at, to, bend=0.06, thick=(0.036, 0.05), tone='#8a6844'):
    at, to = np.array(at), np.array(to); wood = rgb(tone); rng = np.random.default_rng(4); streak = rng.normal(0, 0.07, 40)
    def middle(u): u = u[:, None]; m = (at + to) / 2 + np.array((-bend, 0)); return at * (1 - u) ** 2 + 2 * m * u * (1 - u) + to * u * u
    def colour(u, v): g = 0.78 - 0.45 * v + streak[((v + 1) * 9).astype(int)]; return np.where((u > 0.93)[..., None], wood * 1.35, wood * g[..., None] * (1, 0.97, 0.95))
    ribbon(sheet, middle, lambda u: thick[0] + (thick[1] - thick[0]) * np.clip(u * 2.2 - 1.2, 0, 1) + 0.01 * (1 - u), colour, steps=40, across=12, line=wood * (0.42, 0.36, 0.36))


def pores(body, count, size, seed):
    """Small dents, evenly by chance over the skin. -> how deep every spot lies in one, 0 to 1"""
    from scipy.spatial import cKDTree
    rng = np.random.default_rng(seed); places = rng.normal(size=(count, 3)); places /= np.linalg.norm(places, axis=1, keepdims=True)
    on = body.on > 0; far = np.full(x.shape, 9.0, np.float32); d, which = cKDTree(places).query(body.spot[on]); large = rng.uniform(0.6, 1.25, count); far[on] = d / large[which]
    return clip(1 - far / size)


def cavity(body, wide, deep):
    """The hollow its stem stands in."""
    hollow = np.exp(-((np.pi / 2 - body.lat) / wide) ** 2); body.high = body.high - deep * hollow; return hollow


# ---------- the skins. -> the colour without light, the line's tone, how rough it is painted

def apple(b):
    hollow = cavity(b, 0.36, 0.30); red, deep, gold = rgb('#c2483f'), rgb('#9c2f36'), rgb('#dba256'); fan = np.stack([np.cos(b.lon) * 2.2, np.sin(b.lon) * 2.2, b.lat * 0.32], -1).astype(np.float32)
    streak = cloud(fan, 11, 0.16, 2); c = mixed(np.broadcast_to(red, (*x.shape, 3)), deep, clip(0.35 + 0.5 * streak))
    ripe = clip(0.75 * soft(cloud(b.spot, 12, 0.7) + 0.75 * b.spot[..., 0] + 0.35 * b.spot[..., 1] - 0.55, 0.9)); c = mixed(c, gold, clip(ripe * (0.72 + 0.35 * streak)))
    c = mixed(c, rgb('#b9a855'), clip(hollow * 1.15 - 0.15 + 0.2 * streak * hollow) * 0.8); return mixed(c, rgb('#f0cf9a'), pores(b, 420, 0.026, 13) * 0.55), rgb('#5a2026')


def orange(b):
    cavity(b, 0.22, 0.06); dent = pores(b, 2600, 0.052, 21); b.high = b.high - dent * 0.003 + 0.010 * cloud(b.spot, 22, 0.34); c = mixed(np.broadcast_to(rgb('#e59343'), (*x.shape, 3)), rgb('#d67a33'), clip(0.4 + 0.45 * cloud(b.spot, 23, 0.55)))
    c = mixed(c, rgb('#c9a24a'), np.exp(-((np.pi / 2 - b.lat) / 0.34) ** 2) * 0.55); return mixed(c, rgb('#bf6a30'), dent * 0.26), rgb('#6e3420')


def melon(b):
    way = np.stack([np.cos(b.lon) * 1.3, np.sin(b.lon) * 1.3, b.lat * 0.9], -1).astype(np.float32); wave = 0.11 * cloud(way, 31, 0.30, 2) + 0.05 * cloud(way, 32, 0.09)
    turn = (b.lon + wave) / (2 * np.pi / 11) + 0.5; stripe = np.abs(turn % 1 - 0.5) * 2; wide = 0.50 + 0.16 * cloud(way, 33, 0.17, 2) - 0.18 * clip((np.abs(b.lat) - 0.9) / 0.6)
    c = mixed(np.broadcast_to(rgb('#93b06c'), (*x.shape, 3)), rgb('#7da05f'), clip(0.5 + 0.5 * cloud(way, 34, 0.16, 2))); dark = soft(wide - stripe, 0.12)
    c = mixed(c, rgb('#3f6f45'), dark * 0.95); c = mixed(c, rgb('#2c5539'), soft(wide - 0.24 - stripe + 0.1 * cloud(way, 35, 0.1), 0.18) * 0.7); cavity(b, 0.16, 0.05)
    return c, rgb('#1f3527')


def kiwi(b):
    fan = np.stack([np.cos(b.lon) * 1.3, np.sin(b.lon) * 1.3, b.lat * 0.55], -1).astype(np.float32); hair = cloud(fan, 41, 0.055, 2)
    c = mixed(np.broadcast_to(rgb('#9c8256'), (*x.shape, 3)), rgb('#7f7a45'), clip(0.45 + 0.6 * cloud(b.spot, 42, 0.55))); c = mixed(c, rgb('#6b5637'), clip(-hair * 0.4) + 0.12); c = mixed(c, rgb('#c0a67a'), clip(hair * 0.32))
    end = np.pi / 2 - b.lat; b.high = b.high - 0.05 * np.exp(-(end / 0.16) ** 2); return mixed(c, rgb('#5a4630'), soft(0.10 + 0.02 * np.sin(b.lon * 5) - end, 0.05) * 0.8), rgb('#463222')


def seam(b, at, wide, deep):
    line = np.abs(np.arctan2(np.sin(b.lon - at), np.cos(b.lon - at))) * np.cos(b.lat); near = np.cos(b.lon - at) > 0; dent = np.exp(-(line / wide) ** 2) * near * clip((b.lat + 1.25) / 0.6); b.high = b.high - deep * dent; return dent


def plum(b):
    cavity(b, 0.26, 0.14); dent = seam(b, 0.62, 0.10, 0.045); c = mixed(np.broadcast_to(rgb('#5f4676'), (*x.shape, 3)), rgb('#74405f'), soft(cloud(b.spot, 51, 0.7) + 0.6 * b.spot[..., 0] - 0.2, 1.4) * 0.7)
    bloom = clip(0.40 + 0.34 * cloud(b.spot, 52, 0.42, 2) - 0.35 * b.spot[..., 0] - 0.45 * b.spot[..., 1] - 0.6 * dent); c = mixed(c, rgb('#a49fc4'), bloom * 0.50); return mixed(c, rgb('#d8c4c0'), pores(b, 300, 0.02, 53) * 0.35), rgb('#33203f')


def lemon(b):
    dent = pores(b, 1500, 0.062, 61); b.high = b.high - dent * 0.003 + 0.010 * cloud(b.spot, 62, 0.36); ends = clip((np.abs(x) - 0.92) / 0.24); c = mixed(np.broadcast_to(rgb('#e8c653'), (*x.shape, 3)), rgb('#dcb03e'), clip(0.4 + 0.45 * cloud(b.spot, 63, 0.5)))
    c = mixed(c, rgb('#a9ab4e'), ends * 0.75); return mixed(c, rgb('#b98c30'), dent * 0.3), rgb('#6b4a1e')


def peach(b):
    cavity(b, 0.27, 0.16); dent = seam(b, -0.55, 0.10, 0.05); c = mixed(np.broadcast_to(rgb('#edb877'), (*x.shape, 3)), rgb('#e9a266'), clip(0.5 + 0.4 * cloud(b.spot, 71, 0.4)))
    blush = soft(cloud(b.spot, 72, 0.55, 2) * 0.75 + 0.85 * b.spot[..., 0] - 0.45 * b.spot[..., 1] - 0.18, 1.5); c = mixed(c, rgb('#c4524a'), blush * 0.82); c = mixed(c, rgb('#a83f44'), dent * 0.4)
    return mixed(c, rgb('#f3d3ae'), clip((b.s - 0.72) / 0.28) ** 2 * 0.42), rgb('#6b2f2c')  # its down catches the light at the edge


def crowned(sheet, kind, body):
    """Stem and leaf, where it has one, laid on with a small brush, their shade on the skin."""
    if kind in ('kiwi', 'lemon'): return
    own = Sheet(); crown(own, kind, body); off = int(0.05 * UNIT * FINE); shade = cv2.GaussianBlur(np.roll(own.a, (off * 2, off), (0, 1)), (0, 0), 0.02 * UNIT * FINE); sheet.over(rgb('#2c1a1c'), shade * 0.38 * body.on)
    dark = own.rgb @ np.array((0.3, 0.59, 0.11), np.float32); sheet.over(stroked(in_the_kitchen(own.rgb), own.a, along_form(dark, 9), (14, 8), 7, 0.05, 9, long=2.4, keep=24), own.a)


def crown(sheet, kind, body):
    """They stand where its pole is, so they grow out of its hollow."""
    top = {'apple': -0.80, 'orange': -0.95, 'melon': -0.93, 'plum': -0.90, 'peach': -0.90}[kind]; shade = np.exp(-(((x - 0.02) / 0.17) ** 2 + ((y - top - 0.03) / 0.07) ** 2)); sheet.over(rgb('#2c1a1c'), shade * 0.5 * body.on)
    if kind == 'orange':
        for turn in (0.15, 1.1, 2.1, 3.0): leaf(sheet, (0, top), turn, 0.13, 0.1, '#7a8a4a', 5)
    if kind == 'melon': return stem(sheet, (0, top + 0.02), (0.15, top - 0.17), -0.05, (0.045, 0.06), '#93905a')
    leaf(sheet, (0.02, top - 0.06), -0.42, 0.52, seed=len(kind)); stem(sheet, (0, top + 0.03), (0.07, top - 0.21))


SKINS = {f.__name__: f for f in (apple, orange, melon, kiwi, plum, lemon, peach)}
GROWN = ('apple', 'melon', 'kiwi')  # the strokes run from stem to blossom
DULL = {'kiwi': 0.06, 'peach': 0.05, 'orange': 0.02, 'melon': 0.015}


def whole(kind):
    b = Body(kind, tilt={'kiwi': 0.95, 'lemon': 0.1, 'melon': 0.3}.get(kind, 0.42), lies={'kiwi': -0.7}.get(kind, 0.0)); colour, tone = SKINS[kind](b); light = b.lit(seed=ord(kind[0]), rough=0.055)
    c = shone(colour, light); sheen = np.exp(-(((x + 0.40) * 0.8 + (y + 0.47) * 0.6) / 0.24) ** 2 - (((x + 0.40) * -0.6 + (y + 0.47) * 0.8) / 0.12) ** 2) * (0.8 + 0.3 * cloud(b.spot, 90, 0.08)); c = mixed(c, rgb('#fff4dc'), clip(sheen) * (0.10 if kind in DULL else 0.24))
    c = brushed(in_the_kitchen(painted(c, b.on, 3.2)), b, light, down_the_skin(b) if kind in GROWN else None, seed=ord(kind[1]))
    sheet = Sheet(); sheet.over(c, b.on); lined(sheet, b, tone)
    if kind == 'kiwi': fuzz(sheet, b)
    crowned(sheet, kind, b); sheet.save(kind)


def fuzz(sheet, b):
    """Short hairs at its edge, so it is no smooth ball."""
    rng = np.random.default_rng(45); points = outline('kiwi'); layer = np.zeros(x.shape, np.uint8); at = lambda p: tuple(np.round((p * UNIT + SIZE / 2) * FINE * 8).astype(int).tolist())
    for _ in range(260): i = rng.integers(len(points)); p = points[i] * rng.uniform(0.975, 1.0); q = p * (1 + rng.uniform(0.008, 0.026)) + rng.normal(0, 0.012, 2); cv2.line(layer, at(p), at(q), 255, 1, cv2.LINE_AA, 3)
    sheet.over(rgb('#6d5335'), layer / 255 * 0.7)


# ---------- the berry the dragons eat, public/art/things/berry.webp: in the wine red of the painted bushes, made of beads, so that nobody takes it for an apple or a tomato, however small it is

BERRY, NEAR, UP = (150, 184), 0.85, 0.30  # px; how large it is painted here; how far its stalk leans towards us. It touches the lower edge, 1.24 times as tall as it is wide (painted/berry.js)
BEADS, BEAD, CORE = 40, 0.275, 0.725  # how many; how large they are; how far from its middle theirs lie (it is a ball of 1)


def round_it(turn, down, high=1.0, lies=0.10):
    """Spots on the berry. turn: round it, 0 in front of us; down: from its stalk (0) to its other end (pi); high: how far from its middle. -> x, y, z"""
    pole = np.array((np.sin(lies) * np.cos(UP), -np.cos(lies) * np.cos(UP), np.sin(UP))); front = np.array((0, 0, 1.0)) - pole * pole[2]; front /= np.linalg.norm(front); side = np.cross(pole, front); turn, down, high = (v[..., None] for v in np.broadcast_arrays(turn, down, high))
    return high * (np.cos(down) * pole + np.sin(down) * (np.cos(turn) * front + np.sin(turn) * side))


def sepal(sheet, turn, long, wide, tone, lift=0.2):
    """A leaf of its cap: it lies on the berry, its tip stands off a little."""
    bright, green = 0.86 - 0.28 * np.sin(turn), rgb(tone)
    def colour(u, v): g = bright + 0.22 * u - 0.12 * v + 0.22 * clip(1 - np.abs(v) / 0.16) * (u < 0.8); return green * g[..., None]
    ribbon(sheet, lambda u: NEAR * round_it(turn, 0.04 + long * u, 1.0 + lift * u ** 3)[:, :2], lambda u: wide * np.sin(np.pi * (0.30 + 0.70 * u ** 1.1)) + 0.003, colour, steps=50, across=16, line=green * (0.30, 0.34, 0.32), thin=3.4)


def berry():
    k = np.arange(BEADS) + 0.5; places = CORE * round_it(np.pi * (1 + 5 ** 0.5) * k, np.arccos(1 - 2 * k / BEADS)); a, b = x / NEAR, y / NEAR; near, which = np.full(x.shape, -9.0), np.zeros(x.shape, int)
    for i, (px, py, pz) in enumerate(places):  # the bead that lies nearest to us
        d = BEAD ** 2 - (a - px) ** 2 - (b - py) ** 2; h = np.where(d > 0, pz + np.sqrt(clip(d)), -9); which = np.where(h > near, i, which); near = np.maximum(h, near)
    on = near > -9; cover = cv2.GaussianBlur(on.astype(np.float32), (0, 0), 1.0); spot = np.stack([a, b, near], -1); way = np.where(on[..., None], spot - places[which], 0) / BEAD; whole = np.stack([a, b, np.sqrt(clip(1 - a * a - b * b))], -1)
    light = 0.32 + 0.34 * (way @ KEY) + 0.36 * (whole @ KEY); light = 0.5 * light + 0.5 * (np.floor(light * 7) + soft((light * 7) % 1 - 0.5, 0.45)) / 7; tone = np.random.default_rng(3).uniform(0, 0.7, BEADS)[which]
    c = shone(mixed(np.broadcast_to(rgb('#a5343c'), (*x.shape, 3)), rgb('#701e2c'), tone), clip(light)); c = mixed(c, rgb('#c94f4c'), np.exp(-((a - 0.34) ** 2 + (b - 0.42) ** 2) / 0.16) * 0.35)  # ripe flesh lets the light through on the far side
    c = mixed(c, rgb('#ffdcd2'), np.exp(-((way - (-0.45, -0.52, 0.72)) ** 2).sum(-1) / 0.035) * clip(whole @ KEY) * 0.55); seams = (ndi.maximum_filter(which, 3) != ndi.minimum_filter(which, 3)) & on; c = mixed(c, rgb('#45121f'), clip(1 - ndi.distance_transform_edt(~seams) / FINE / 3.2) * 0.75)
    sheet, green, foot = Sheet(), '#7f9a4e', NEAR * round_it(0.0, 0.0)[:2]; sheet.over(painted(c, cover, 3), cover); sheet.over(rgb('#45121f'), cover * soft(4.6 - ndi.distance_transform_edt(on) / FINE, 1.0) * 0.85)
    for turn in (2.6, -2.5, -1.75, 1.75, -0.92, 0.95, 0.0): sepal(sheet, turn, 0.46, 0.085, green)
    stem(sheet, foot + (0, 0.03), foot + (0.10, -0.36), 0.05, (0.042, 0.058), '#8b9a55')
    size = 2 * UNIT * NEAR / 144; left, low = SIZE / 2 - UNIT * NEAR - 3 * size, SIZE / 2 + UNIT * NEAR; box = [round(v * FINE) for v in (left, low - size * (BERRY[1] - 1), left + size * BERRY[0], low + size)]
    sheet.rgb, sheet.a = sheet.rgb[box[1]:box[3], box[0]:box[2]], sheet.a[box[1]:box[3], box[0]:box[2]]; sheet.save('../things/berry', size=BERRY)


# ---------- cut open, seen straight from the front

def within(cx, cy, rx, ry, turn=0.0):
    """How far inside an oval every spot is: 1 in its middle, 0 at its edge."""
    c, s = np.cos(turn), np.sin(turn); a, b = x - cx, y - cy; return 1 - np.hypot((a * c + b * s) / rx, (-a * s + b * c) / ry)


def fibres(b, seed, fine=0.10, long=0.9):
    """Unevenness that runs from the middle to the rim."""
    turn = np.arctan2(y, x); return cloud(np.stack([np.cos(turn), np.sin(turn), b.s * 0.22 / long], -1).astype(np.float32), seed, fine, 2)


def seeds(c, places, long, wide, tone, pale):
    """Pips: a drop that points to the middle, in a small paler bed, the light on its upper left."""
    for px, py in places:
        turn = np.arctan2(py, px); a, k = (x - px) * np.cos(turn) + (y - py) * np.sin(turn), -(x - px) * np.sin(turn) + (y - py) * np.cos(turn); half = wide * np.sqrt(clip(1 - (a / long) ** 2)) * (0.72 + 0.28 * a / long); inside = half - np.abs(k)
        c = mixed(c, pale, soft(inside + 0.012, 0.02) * 0.45 * (np.abs(a) < long * 1.25)); c = mixed(c, tone, soft(inside, 0.012) * (np.abs(a) < long)); c = mixed(c, np.minimum(tone * 1.2 + 78, 255), soft(half * 0.42 - np.hypot((x - px + wide * 0.3) / 1.6, y - py + wide * 0.3), 0.012) * 0.8 * (np.abs(a) < long))
    return c


def around(count, near, far, seed, squeeze=0.88):
    rng = np.random.default_rng(seed); turn = (np.arange(count) + rng.uniform(-0.3, 0.3, count)) / count * 2 * np.pi; r = rng.uniform(near, far, count); return np.stack([np.cos(turn) * r, np.sin(turn) * r * squeeze], 1)


def wedges(b, count, flesh, lighter, pith, squeeze=(1.0, 1.0)):
    """The slices of an orange or a lemon between their skins, full of small drops."""
    ex, ey = x / squeeze[0], y / squeeze[1]; far, turn = np.hypot(ex, ey), np.arctan2(ey, ex) + 0.17; rng = np.random.default_rng(count); cuts = (np.arange(count) + rng.uniform(-0.13, 0.13, count)) / count * 2 * np.pi - np.pi; cuts = np.append(cuts, cuts[0] + 2 * np.pi); turn = (turn - cuts[0]) % (2 * np.pi) + cuts[0]
    which = np.clip(np.searchsorted(cuts, turn) - 1, 0, count - 1); half = (cuts[which + 1] - cuts[which]) / 2; across = (turn - cuts[which]) / half - 1; side = (1 - np.abs(across)) * half * far
    inside = np.minimum(np.minimum(side - 0.014, 0.87 - 0.07 * np.abs(across) ** 3 - far), far - 0.115 - 0.05 * np.abs(across)); drops = cloud(np.stack([np.cos(turn) * 1.5, np.sin(turn) * 1.5, far * 0.55], -1).astype(np.float32), count, 0.085, 2)
    c = np.broadcast_to(pith, (*x.shape, 3)); c = mixed(c, pith * 0.94, clip(0.4 * cloud(b.spot, 81, 0.12) + 0.3)); juice = mixed(np.broadcast_to(flesh, (*x.shape, 3)), lighter, clip(0.35 + 0.55 * drops + 0.35 * clip(1 - side / 0.09))); juice = juice * (1 + 0.05 * (np.random.default_rng(5).uniform(-1, 1, count)[which]))[..., None]
    c = mixed(c, juice, soft(inside, 0.02)); return mixed(c, flesh * 0.72, soft(0.010 - np.abs(inside), 0.012) * 0.45)


def kernel(c, rx, ry, tone, bed, seed):
    """The stone of a plum or a peach in its hollow, with furrows from end to end."""
    turn = 0.16; e = within(0, 0, rx, ry, turn); c = mixed(c, bed, soft(e + 0.16, 0.16) * 0.85); c = mixed(c, bed * 0.55, soft(e + 0.06 + 0.10 * (x * 0.55 + y * 0.6), 0.09) * 0.8)
    a = (x * np.cos(turn) + y * np.sin(turn)) / rx; k = (-x * np.sin(turn) + y * np.cos(turn)) / ry; z = np.sqrt(clip(1 - a * a - k * k)); lon = np.arctan2(a, np.maximum(z, 1e-3)); spot = np.stack([lon * 0.9, k * 0.45, 0 * k], -1).astype(np.float32)
    groove = np.abs(cloud(spot, seed, 0.20, 2)); high = blurred(z * 0.34 - 0.035 * np.exp(-(groove / 0.16) ** 2), 0.004); gy, gx = np.gradient(high, 1 / (UNIT * FINE)); way = np.stack([-gx, -gy, np.ones_like(gx)], -1); way /= np.linalg.norm(way, axis=-1, keepdims=True); g = clip(0.34 + 0.64 * (way @ KEY))
    wood = mixed(np.broadcast_to(tone, (*x.shape, 3)), tone * 0.5, np.exp(-(groove / 0.13) ** 2) * 0.75); c = mixed(c, shone(wood, g), soft(e, 0.02)); return mixed(c, tone * 0.32, soft(0.018 - np.abs(e), 0.02) * 0.75)


def apple_cut(b):
    c = mixed(np.broadcast_to(rgb('#f3e5c0'), (*x.shape, 3)), rgb('#e9d59f'), clip(0.35 + 0.35 * cloud(b.spot, 101, 0.3, 2) + 0.35 * fibres(b, 102))); c = mixed(c, rgb('#d9cf8c'), clip((b.s - 0.80) / 0.16) * 0.55); core = within(0, 0.03, 0.40, 0.48)
    c = mixed(c, rgb('#efe0ae'), soft(core, 0.05) * 0.8); c = mixed(c, rgb('#b9a765'), soft(0.030 - np.abs(core), 0.03) * 0.55); c = mixed(c, rgb('#a89a58'), soft(0.018 - np.abs(x + 0.02 * np.sin(y * 9)), 0.02) * (soft(-0.30 - y, 0.1) + soft(y - 0.36, 0.1)) * 0.55)
    for side in (-1, 1):
        pod = within(side * 0.155, 0.02, 0.105, 0.235, side * 0.18); c = mixed(c, rgb('#cdb273'), soft(pod, 0.10)); c = mixed(c, rgb('#8d6d3f'), soft(0.035 - np.abs(pod), 0.04) * 0.6); c = mixed(c, rgb('#a58450'), soft(pod - 0.15 + 0.5 * (x * 0.5 + (y - 0.02) * 0.5), 0.2) * 0.4)
        a, k = x - side * 0.15, y - 0.055; pip = 1 - np.hypot(a / (0.056 * np.sqrt(clip((k + 0.15) / 0.24) + 0.02)), k / 0.125); c = mixed(c, rgb('#5f3523'), soft(pip, 0.12)); c = mixed(c, rgb('#a9704a'), soft(0.35 - np.hypot((a + 0.018) / 0.05, (k - 0.01) / 0.13), 0.3) * 0.75)
    return c


def orange_cut(b): return wedges(b, 10, rgb('#eb9138'), rgb('#f7bd66'), rgb('#f6e2b8'), (1.02, 1))
def lemon_cut(b): return wedges(b, 9, rgb('#e9ce55'), rgb('#f7eaa0'), rgb('#f7eec6'), (1.01, 0.96))


def melon_cut(b):
    c = mixed(np.broadcast_to(rgb('#d4574d'), (*x.shape, 3)), rgb('#e57a66'), clip(0.38 + 0.42 * cloud(b.spot, 111, 0.13, 3) + 0.25 * fibres(b, 112))); c = mixed(c, rgb('#eb9584'), clip(1 - b.s / 0.30) * 0.45); rim = b.s + 0.012 * cloud(b.spot, 113, 0.2)
    c = mixed(c, rgb('#efc3a2'), soft(rim - 0.845, 0.07)); c = mixed(c, rgb('#e6e6ba'), soft(rim - 0.88, 0.05)); c = mixed(c, rgb('#a9c07c'), soft(rim - 0.94, 0.04)); return seeds(c, np.concatenate([around(11, 0.56, 0.70, 114), around(6, 0.30, 0.44, 115)]) * (1.1, 1.05), 0.062, 0.036, rgb('#3b2420'), rgb('#f0a08c'))


def kiwi_cut(b):
    ray = fibres(b, 121, 0.075, 1.6); heart = within(0, 0, 0.30, 0.215); c = mixed(np.broadcast_to(rgb('#86ab3f'), (*x.shape, 3)), rgb('#a9c65c'), clip(0.30 + 0.65 * ray)); c = mixed(c, rgb('#6f9636'), clip((b.s - 0.62) / 0.3) * 0.6); c = mixed(c, rgb('#5f8a35'), np.exp(-((b.s - 0.45) / 0.12) ** 2) * 0.5)
    turn = np.arctan2(y, x); c = mixed(c, rgb('#d5dd95'), clip(np.cos(turn * 26 + 0.7 * np.sin(turn * 3)) * 3 - 2) * soft(b.s - 0.3, 0.1) * soft(0.88 - b.s, 0.12) * 0.55); c = seeds(c, np.concatenate([around(22, 0.36, 0.43, 122, 0.80), around(20, 0.46, 0.56, 123, 0.82)]), 0.042, 0.021, rgb('#2b2620'), rgb('#cdd98c'))
    c = mixed(c, rgb('#dfe2aa'), soft(heart + 0.10 * ray, 0.22)); return mixed(c, rgb('#f1efd0'), soft(heart - 0.25, 0.4) * 0.8)


def plum_cut(b):
    c = mixed(np.broadcast_to(rgb('#dba04c'), (*x.shape, 3)), rgb('#e9bd6c'), clip(0.35 + 0.5 * fibres(b, 131, 0.13) + 0.2 * cloud(b.spot, 132, 0.2))); c = mixed(c, rgb('#b4543f'), clip((b.s - 0.70 + 0.05 * fibres(b, 133, 0.2)) / 0.24) * 0.75); return kernel(c, 0.33, 0.43, rgb('#a3744a'), rgb('#c07a3c'), 137)


def peach_cut(b):
    c = mixed(np.broadcast_to(rgb('#efb866'), (*x.shape, 3)), rgb('#f7d28c'), clip(0.38 + 0.5 * fibres(b, 141, 0.13) + 0.2 * cloud(b.spot, 142, 0.2))); c = mixed(c, rgb('#e39a55'), clip((b.s - 0.82) / 0.14) * 0.5); c = mixed(c, rgb('#c2493f'), clip((0.66 + 0.10 * fibres(b, 143, 0.10) - b.s) / 0.26) * 0.85); return kernel(c, 0.35, 0.44, rgb('#94603f'), rgb('#a8403a'), 144)


RINDS = {'apple': 0.020, 'orange': 0.050, 'melon': 0.040, 'kiwi': 0.022, 'plum': 0.024, 'lemon': 0.045, 'peach': 0.022}  # how thick the skin is, seen from the front


def cut(kind):
    b = Body(kind, tilt=0.0); outside = Body(kind); skin, tone = SKINS[kind](outside); c = globals()[f'{kind}_cut'](b); g = 0.62 - 0.17 * (x * 0.6 + y * 0.7) + 0.035 * cloud(b.spot, 91, 0.3, 2); c = shone(c, 0.6 * g + 0.4 * (np.floor(g * 9) + soft((g * 9) % 1 - 0.5, 0.5)) / 9)
    wet = np.exp(-(((x + 0.42) * 0.78 + (y + 0.44) * 0.62) / 0.30) ** 2 - (((x + 0.42) * -0.62 + (y + 0.44) * 0.78) / 0.10) ** 2); c = mixed(c, rgb('#fffaf0'), clip(wet * (0.8 + 0.5 * cloud(b.spot, 92, 0.09))) * 0.26)
    rind = RINDS[kind] * UNIT * (1 + 0.12 * cloud(b.spot, 93, 0.3)); c = painted(c, b.on, 1.8); dark = shone(skin, clip(0.62 - 0.28 * (x * 0.6 + y * 0.7))); c = mixed(c, c * 0.80, soft(rind + 2.2 - b.edge, 2.5)); c = mixed(c, dark, soft(rind - b.edge, 1.2))
    c = stroked(in_the_kitchen(c), b.on, np.arctan2(y, x), tuple(w * FINE for w in (22, 11, 5)), ord(kind[2]), 0.035, 9, long=2.6, keep=26)  # the strokes run from the middle to the rim
    sheet = Sheet(); sheet.over(c, b.on); lined(sheet, b, tone); sheet.save(f'{kind}-cut')


# ---------- the bowl: half as wide as 1, 230 px; the middle of its rim at BOWL in the picture

WIDE, HIGH, BOWL, ROUND = 480, 264, (240, 64), 230
FLAT, LIP, DEEP = 0.235, 0.065, 0.745  # how round its rim is seen from there, how thick it is, how deep it is


def profile(h):
    """Half its width this far below the rim."""
    t = np.clip(h / DEEP, 0, 1); return 0.40 + 0.60 * np.sqrt(np.clip(1 - t ** 2.3, 0, 1))


def bowl():
    hs = np.linspace(0, DEEP, 500); turn = np.linspace(0, np.pi / 2, 300)[:, None]; us, vs = (profile(hs) * np.cos(turn)).ravel(), (hs + FLAT * profile(hs) * np.sin(turn)).ravel(); low = np.zeros(161); np.maximum.at(low, np.clip(np.round(us * 160).astype(int), 0, 160), vs)
    hem = lambda a: np.interp(a, np.linspace(0, 1, 161), ndi.gaussian_filter1d(low, 1.2, mode='nearest'))  # its lowest line
    v, u = np.indices((HIGH * FINE, WIDE * FINE)).astype(np.float32); u, v = ((u + 0.5) / FINE - BOWL[0]) / ROUND, ((v + 0.5) / FINE - BOWL[1]) / ROUND; at = lambda a, b, c: np.stack([a, b, c], -1).astype(np.float32)
    tone, line = rgb('#d09c66'), rgb('#54331f')
    def oval(rx, ry, cy=0.0): q = np.maximum(np.hypot(u / rx, (v - cy) / ry), 1e-3); return (1 - q) * q / np.maximum(np.hypot(u / rx ** 2, (v - cy) / ry ** 2), 1e-3)  # how far inside, in units

    grown = lambda a, b, c, seed: 0.5 * np.sin(26 * np.hypot(a * 0.55 + 0.35, c * 0.9 + 0.12) + 3 * cloud(at(a, b * 0.3, c), seed, 0.5, 2)) + 0.5 * cloud(at(a * 0.35, b * 3.0, c * 0.35), seed + 1, 0.10, 2)  # the year rings of the block it was turned from
    outer, inner = oval(1, FLAT), oval(1 - LIP, FLAT - 0.046, 0.010)
    # the inside: a hollow, its far left wall in the shade, the light on the right one
    s = np.clip(np.hypot(u / (1 - LIP), (v - 0.010) / (FLAT - 0.046)), 0, 1); depth = np.sqrt(np.clip(1 - s * s, 0, 1)); grain = grown(u, v * 4, depth, 201); g = 0.30 + 0.20 * u + 0.10 * s ** 3 - 0.20 * clip(-v / 0.2) * (1 - 0.4 * u) + 0.03 * cloud(at(u, v * 4, depth), 203, 0.2, 2); g = 0.55 * g + 0.45 * (np.floor(g * 9) + soft((g * 9) % 1 - 0.5, 0.5)) / 9
    well = shone(mixed(np.broadcast_to(tone * 0.94, (*u.shape, 3)), tone * 0.70, clip(0.4 + 0.45 * grain)), clip(g)); ringed = np.abs(np.sin(s * 15)) < 0.10; well = mixed(well, well * 0.84, ringed * 0.4 * (s > 0.2))
    rim_grain = grown(u, v * 0.4, v / FLAT, 205); rim = shone(mixed(np.broadcast_to(tone * 1.10, (*u.shape, 3)), tone * 0.82, clip(0.35 + 0.45 * rim_grain)), clip(0.80 - 0.16 * u - 0.10 * (v / FLAT) + 0.03 * cloud(at(u, v * 4, u * 0), 206, 0.2)))
    back = Sheet(WIDE, HIGH); back.over(rim, soft(outer * ROUND, 1.0)); back.over(well, soft(inner * ROUND, 1.0)); back.over(line, soft(1.5 - np.abs(inner * ROUND), 1.0) * 0.55); back.over(line, soft(2.2 - outer * ROUND, 1.0) * soft(outer * ROUND, 1.0) * 0.85)
    # the outside: every spot of it lies on a ring this far below the rim
    h = v.copy()
    for _ in range(12): w = profile(h); h = np.clip(v - FLAT * w * np.sqrt(np.clip(1 - (u / w) ** 2, 0, 1)), 0, DEEP)
    w = profile(h); a = np.clip(u / w, -1, 1); z = np.sqrt(1 - a * a); half = np.where(v > 0, np.interp(v, *silhouette()), 1)
    body = np.minimum(half - np.abs(u), (hem(np.abs(u)) - v) * 0.9); steep = -np.gradient(profile(np.linspace(0, DEEP, 400)), DEEP / 399); down = np.interp(h, np.linspace(0, DEEP, 400), np.clip(steep, 0, 3)); way = at(a, down * 0.9, z); way /= np.linalg.norm(way, axis=-1, keepdims=True)
    grain = grown(a * w, h, z * w, 211); turned = cloud(at(a * 0.25, h * 2.4, z * 0.25), 213, 0.06, 2); g = 0.42 + 0.56 * (way @ KEY) + 0.035 * turned + 0.03 * cloud(at(a, h * 2, z), 214, 0.2, 2) + 0.30 * clip(way @ np.array((0.55, 0.72, 0.0)) - 0.6); g = 0.5 * g + 0.5 * (np.floor(g * 7) + soft((g * 7) % 1 - 0.5, 0.45)) / 7
    side = mixed(np.broadcast_to(tone, (*u.shape, 3)), tone * 0.72, clip(0.38 + 0.42 * grain)); side = mixed(side, tone * 0.55, np.exp(-((h - 0.085) / 0.008) ** 2) * 0.7 + np.exp(-((h - 0.115) / 0.006) ** 2) * 0.45); side = shone(side, clip(g - 0.22 * np.exp(-(h / 0.035) ** 2)))
    front = Sheet(WIDE, HIGH); below = v > 0; cover = soft(body * ROUND, 1.0) * soft(-outer * ROUND + 1, 1.0) * below; front.over(side, cover); front.over(line, cover * soft(2.4 - body * ROUND, 1.0) * 0.85); front.over(rim, soft(outer * ROUND, 1.0) * soft(-inner * ROUND, 1.0) * below)
    front.over(line, soft(1.1 - np.abs(outer * ROUND), 1.0) * (v > 0.02) * 0.75); front.over(line, soft(2.2 - outer * ROUND, 1.0) * soft(outer * ROUND, 1.0) * below * clip((0.04 - v) / 0.02) * 0.85); front.over(line, soft(1.1 - np.abs(inner * ROUND), 1.0) * below * 0.5); front.over(rgb('#f6dcb0'), soft(1.6 - np.abs(outer * ROUND - 4.2), 1.6) * soft(-inner * ROUND - 1.5, 1.5) * below * clip(0.75 - 0.5 * u) * 0.6)
    for one, name in ((back, 'bowl-back'), (front, 'bowl-front')):
        ring = np.arctan(-u * (0.30 if one is front else -0.10))  # the strokes run round it, as it was turned
        one.rgb = stroked(in_the_kitchen(painted(one.rgb, one.a, 1.4)), one.a, ring, (26, 14, 7), 12, 0.04, 9, long=4.5, keep=24); one.save(name)


def silhouette():
    """How wide it is seen at every height: the widest of its rings there. -> heights, half widths"""
    hs = np.linspace(0, DEEP, 400); turn = np.linspace(0, np.pi / 2, 200)[:, None]; w = profile(hs); us, vs = (w * np.cos(turn)).ravel(), (hs + FLAT * w * np.sin(turn)).ravel(); at = np.linspace(0, vs.max(), 240); k = np.clip(np.searchsorted(at, vs), 0, 239); most = np.zeros(240); np.maximum.at(most, k, us); most[0] = 1; return at, np.minimum(1, ndi.gaussian_filter1d(most, 1.5, mode='nearest'))


if __name__ == '__main__':
    for name in sys.argv[1:] or [*SKINS, *(f'{kind}-cut' for kind in SKINS), 'bowl', 'berry']:
        if name in ('bowl', 'berry'): globals()[name]()
        elif name.endswith('-cut'): cut(name[:-4])
        else: whole(name)
