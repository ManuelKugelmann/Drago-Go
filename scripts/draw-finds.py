"""Draws the finds of "Steinschatz", public/art/dig/find-<id>.webp: each a body in space (solids.py) made of what it is really made of (sources in src/data/dig.js), all in
one light, and told from the others by its shape. A piece takes 10 to 100 seconds.

Run by hand: python scripts/draw-finds.py [id …]
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

from solids import Chart, View, block, cells, clip, cloud, curve, egg, hewn, joined, mixed, moved, outline, rgb, rough, soft, tube, turned

ART = Path(__file__).resolve().parent.parent / 'public/art/dig'
PX = 384


def granite():
    body = rough(hewn(5, 13, 0.60, 0.80, (0.98, 0.90, 0.92)), 7, 0.16, 0.012); v = View(body, turned(24, -28), PX, wide=1.14); which, edge = cells(v.p, 11, 11000)
    kind = np.random.default_rng(3).random(11000)[which]; tone = np.random.default_rng(4).normal(0, 1, 11000)[which]
    c = np.where((kind < 0.48)[:, None], rgb('#cdc1b6'), np.where((kind < 0.62)[:, None], rgb('#c5a498'), np.where((kind < 0.88)[:, None], rgb('#a09da0'), rgb('#4e484c')))) * (1 + 0.05 * tone)[:, None]
    return v.paint(mixed(c, c * 0.86, soft(0.10 - edge, 0.10) * 0.5), rgb('#3c3238'), sheen=0.08, reach=1.0)


def feldspar():
    """Breaks along two ways that stand nearly upright on each other: flat, silky faces and a step or two; the other sides are rough."""
    turn = turned(26, -36, -8); body = joined(block((0.62, 0.40, 0.46), 0.012), moved(block((0.44, 0.13, 0.46), 0.012), (-0.18, 0.50, 0.0)), moved(block((0.16, 0.30, 0.34), 0.012), (0.66, -0.10, 0.12)))
    chip = hewn(29, 13, 0.78, 1.0, (1.08, 0.92, 0.9), 30); v = View(lambda p: np.maximum(body(p) + 0.004 * cloud(p, 23, 0.3), chip(p) + 0.012 * cloud(p, 22, 0.16)), turn, PX, slow=0.7)
    streak = cloud(v.p * np.float32((1, 7, 1)), 24, 0.55, 2); c = mixed(np.broadcast_to(rgb('#c69a88'), v.p.shape), rgb('#dbb9a8'), clip(0.35 + 0.45 * streak)); c = mixed(c, rgb('#ad7a69'), clip(0.5 * cloud(v.p, 25, 0.5, 2)) * 0.5)
    split = np.abs((v.p[:, 1] * 6.5 + 0.10 * cloud(v.p, 26, 0.3)) % 1 - 0.5) * 2; c = c * (1 - 0.20 * clip((split - 0.90) / 0.08) * clip(0.4 + cloud(v.p, 27, 0.4)) * (np.abs(v.n[:, 1]) < 0.6))[:, None]
    return v.paint(c, rgb('#54302c'), sheen=0.30)


def quartz():
    """Milky, breaks without any order, in shells and sharp edges; a little rust in its clefts."""
    rng = np.random.default_rng(72); lump = hewn(37, 16, 0.60, 0.92, (1.08, 0.86, 0.92), 70); way = rng.normal(size=(15, 3)); way /= np.linalg.norm(way, axis=1, keepdims=True); shells = [(np.float32(w * (r + d)), r) for w, r, d in zip(way, rng.uniform(0.7, 1.9, 15), rng.uniform(0.60, 0.78, 15))]
    def body(p):
        d = lump(p)
        for at, r in shells: d = np.maximum(d, r - np.linalg.norm(p - at, axis=1))
        return d + 0.005 * cloud(p, 34, 0.26, 2)
    v = View(body, turned(20, 40), PX); c = mixed(np.broadcast_to(rgb('#d6d5d2'), v.p.shape), rgb('#b3b8c0'), clip(0.45 + 0.5 * cloud(v.p, 35, 0.4, 2))); c = mixed(c, rgb('#eeece7'), clip(cloud(v.p, 36, 0.22, 2) - 0.4) * 0.7)
    crack = np.abs(cloud(v.p, 37, 0.42, 2)); c = mixed(c, rgb('#b48a5e'), clip(1 - crack / 0.06) * clip(0.35 + cloud(v.p, 38, 0.5)) * 0.7); return v.paint(c, rgb('#5c5660'), sheen=0.7, glow=0.14, steps=9)


def mica():
    """A book of thin leaves, silver with a breath of violet; some have come loose at the edge."""
    leaves = 26; rng = np.random.default_rng(41); size = rng.uniform(0.70, 0.86, leaves + 1); size[-5:] *= (0.98, 0.94, 0.88, 0.80, 0.66); shift = rng.normal(0, 0.022, (leaves + 1, 2)); turn6 = np.arange(6) * np.pi / 3 + 0.2; six = np.stack([np.cos(turn6), np.sin(turn6)], 1); reach = rng.uniform(0.90, 1.06, 6)
    def body(p):
        lift = 0.05 * clip(p[:, 0] - 0.1) ** 2 + 0.03 * cloud(p * np.float32((1, 0, 1)), 42, 0.7); h = (p[:, 1] - lift + 0.34) / 0.68 * leaves; k = np.clip(h.astype(int), 0, leaves); q = p[:, (0, 2)] - shift[k]
        side = ((q @ six.T.astype(np.float32)) / reach).max(1) - size[k] + 0.030 * cloud(p * np.float32((1, 0.2, 1)) + k[:, None] * 0.37, 43, 0.12); up = np.abs(p[:, 1] - lift) - 0.34; return np.maximum(side, up) * 0.62
    v = View(body, turned(33, 24, -4), PX, slow=0.55, steps=190); top = v.n[:, 1] > 0.75; k = ((v.p[:, 1] + 0.34) / 0.68 * leaves); c = mixed(np.broadcast_to(rgb('#b4abb4'), v.p.shape), rgb('#9a8f9c'), clip(0.4 + 0.5 * cloud(v.p, 44, 0.5, 2)))
    c = np.where(top[:, None], mixed(c, rgb('#dcd5d6'), clip(0.35 + 0.7 * cloud(v.p * np.float32((1, 0, 1)), 45, 0.36, 2))), mixed(c, rgb('#6f6470'), clip(np.abs(k % 1 - 0.5) * 2 - 0.55) * 1.5)); return v.paint(c, rgb('#473b48'), sheen=0.38)


def ironstone():
    """Grains of sand in bands of rust, a darker rind."""
    body = rough(hewn(51, 12, 0.62, 0.80, (1.08, 0.84, 0.92), 22), 52, 0.13, 0.014); v = View(body, turned(20, 26, 5), PX); at = v.p[:, 1] * 7.5 + 0.9 * v.p[:, 0] + 0.55 * cloud(v.p, 53, 0.6, 2); band = 0.5 + 0.34 * np.sin(at * 2.1) + 0.2 * np.sin(at * 4.7 + 1)
    c = mixed(np.broadcast_to(rgb('#a5683f'), v.p.shape), rgb('#c8965f'), soft(band - 0.62, 0.20)); c = mixed(c, rgb('#6f3d2b'), soft(0.34 - band, 0.14)); return v.paint(c, rgb('#3d211b'), reach=1.0, grain=(0.11, 0.022))


def pudding():
    """Rounded pebbles in a mortar of lime and sand."""
    rng = np.random.default_rng(61); lump = rough(hewn(62, 13, 0.62, 0.80, (1.04, 0.88, 0.92), 14), 63, 0.14, 0.014); at = rng.uniform(-1, 1, (15000, 3)).astype(np.float32); sizes = np.concatenate([rng.uniform(0.17, 0.25, 2000), rng.uniform(0.09, 0.16, 5000), rng.uniform(0.045, 0.08, 8000)]); far = lump(at); keep = []
    for k in np.flatnonzero(np.abs(far + 0.42 * sizes) < 0.22 * sizes):
        if all(np.linalg.norm(at[k] - at[j]) > (sizes[k] + sizes[j]) * 0.92 for j in keep): keep.append(k)
    places, size = at[keep], np.float32(sizes[keep]); tree = cKDTree(places); flat = rng.uniform(0.7, 1.15, (len(keep), 3)).astype(np.float32)
    def stones(p): _, near = tree.query(p, k=5, workers=2); d = np.linalg.norm((p[:, None] - places[near]) / flat[near], axis=2) - size[near]; best = d.argmin(1); row = np.arange(len(p)); return d[row, best].astype(np.float32), near[row, best]
    def body(p): return np.minimum(lump(p) + 0.03, np.maximum(stones(p)[0], lump(p) - 0.075)) * 0.8
    v = View(body, turned(20, -22), PX, steps=100); d, which = stones(v.p); tones = np.stack([rgb(t) for t in ('#878b92', '#a39683', '#bbae9a', '#77706a', '#a0705f', '#cbc1b0', '#6c777e')])[rng.integers(0, 7, len(size))]; stone = tones[which] * (1 + 0.06 * cloud(v.p, 64, 0.10, 2))[:, None]
    return v.paint(mixed(np.broadcast_to(rgb('#bfa985'), v.p.shape), stone, soft(0.004 - d, 0.012)), rgb('#443a36'), reach=1.2, crease=0.45, grain=(0.07, 0.024))


def loam():
    """A lump of moist earth, soft at its edges, cracked where it has dried, with a grain of sand here and there."""
    def cracks(p): _, edge = cells(p + 0.05 * np.stack([cloud(p, 91 + k, 0.2) for k in range(3)], 1), 71, 60); return clip(1 - edge / 0.07) * clip(0.75 + 0.9 * cloud(p, 79, 0.6))
    def body(p): return egg((0.84, 0.60, 0.74))(p) + 0.075 * cloud(p, 72, 0.42) + 0.022 * cloud(p, 73, 0.12, 2) + 0.045 * cracks(p)
    crumbs = [moved(rough(egg((r, r * 0.8, r)), 74 + i, 0.09, 0.02), at) for i, (at, r) in enumerate((((-0.80, -0.56, 0.42), 0.13), ((-0.56, -0.60, 0.66), 0.075), ((0.84, -0.52, 0.42), 0.10)))]; v = View(joined(body, *crumbs), turned(16, 12), PX, slow=0.6, steps=150)
    c = mixed(np.broadcast_to(rgb('#b0834f'), v.p.shape), rgb('#8f6239'), clip(0.40 + 0.5 * cloud(v.p, 75, 0.45, 2))); c = mixed(c, rgb('#cda26a'), clip(cloud(v.p, 76, 0.20, 2) - 0.6) * 0.6); return v.paint(c, rgb('#4a2f1e'), reach=1.6, grain=(0.05, 0.03))


def pebble():
    """Rolled round by the river; one of them has veins of lime."""
    one, two, three = moved(egg((0.64, 0.34, 0.46)), (-0.26, -0.20, 0.20), turned(0, 14, 6)), moved(egg((0.40, 0.27, 0.34)), (0.42, 0.18, -0.36), turned(0, -20, -9)), moved(egg((0.30, 0.20, 0.25)), (0.60, -0.32, 0.36), turned(0, 30, 4)); v = View(rough(joined(one, two, three), 81, 0.3, 0.006), turned(26, 0), PX)
    which = np.argmin([one(v.p), two(v.p), three(v.p)], 0); c = np.stack([rgb('#7f8a95'), rgb('#c2b294'), rgb('#a0645a')])[which] * (1 + 0.07 * cloud(v.p, 82, 0.22, 2))[:, None]; vein = np.minimum(np.abs(v.p[:, 0] * 0.9 + v.p[:, 1] * 0.5 + 0.40 + 0.10 * cloud(v.p, 83, 0.3, 2)), np.abs(v.p[:, 0] * 0.6 - v.p[:, 1] * 1.1 - 0.12 + 0.07 * cloud(v.p, 84, 0.25, 2)) * 2.2)
    return v.paint(mixed(c, rgb('#dcdad2'), soft(0.030 - vein, 0.012) * (which == 0)), rgb('#38343a'), sheen=0.16, grain=(0.05, 0.03))


def sharktooth():
    """The crown smooth and shining, sawn along both edges, on a root with two lobes, on which it stands."""
    crown = [(20, 33), (28, 48), (35, 62), (42, 77), (47, 88), (51, 95), (54, 88), (59, 75), (66, 60), (74, 46), (81, 33), (66, 26), (50, 23), (34, 26)]; saw = []
    for a, b in zip(crown[:11], crown[1:11]):
        a, b = np.float32(a), np.float32(b); many = max(2, round(np.linalg.norm(b - a) / 2.2)); out = np.float32(((b - a)[1], -(b - a)[0])); out = -out / np.linalg.norm(out)
        for k in range(many): saw += [a + (b - a) * k / many, a + (b - a) * (k + 0.5) / many + out * -0.9]
    blade, full, root = outline(saw + crown[10:]), outline(crown, soft_=0.07), outline(curve([(10, 31), (12, 19), (22, 10), (35, 9), (50, 13), (65, 9), (78, 10), (88, 19), (90, 31), (84, 41), (70, 40), (50, 34), (30, 40), (16, 41), (10, 31)]), soft_=0.05)
    def crowned(p): d = blade(p[:, 0], -p[:, 1]); return np.maximum(d, np.abs(p[:, 2] + 0.10 * p[:, 1] ** 2) - 0.19 * np.sqrt(clip(0.04 - full(p[:, 0], -p[:, 1]) / 0.42)) - 0.002) * 0.62
    def rooted(p): d = root(p[:, 0], -p[:, 1]); return np.maximum(d, np.abs(p[:, 2]) - 0.17 * np.sqrt(clip(-d / 0.13)) - 0.012) * 0.62 + 0.0035 * cloud(p, 101, 0.11, 2)
    v = View(joined(crowned, rooted), turned(12, -20, 174), PX, wide=1.1, slow=0.7, steps=160); isroot = rooted(v.p) < crowned(v.p); c = mixed(np.broadcast_to(rgb('#f7f3ea'), v.p.shape), rgb('#c3c9cb'), clip(0.5 - 1.1 * (v.p[:, 1] + 0.1) + 0.12 * cloud(v.p * np.float32((3, 0.6, 1)), 102, 0.3, 2)) * 0.8)
    c = np.where(isroot[:, None], mixed(np.broadcast_to(rgb('#80695a'), v.p.shape), rgb('#5c493f'), clip(0.4 + 0.6 * cloud(v.p, 103, 0.25, 2))), c); return v.paint(c, rgb('#38302f'), sheen=np.where(isroot, 0.08, 0.9).astype(np.float32), glow=np.where(isroot, 0, 0.18).astype(np.float32), reach=1.8)


def ammonite():
    """A coil that grows wider with every turn, ribs across it."""
    grow, whole, OPEN = 0.108, 2 * np.pi, 0.42; ribs = lambda a: np.cos(a * 12)
    def coil(p):
        x, y, z = p.T; r, angle = np.hypot(x, y), (OPEN - np.arctan2(y, x)) % whole; best, where, inner = np.full(len(p), 9, np.float32), np.zeros(len(p), np.float32), np.zeros(len(p), np.float32)
        for k in range(-1, 5):
            a = angle + whole * k; mid = 0.655 * np.exp(-grow * np.maximum(a, -0.6)); t = mid * 0.345; d = np.hypot(r - mid, z * 0.94) - t * (1 + 0.075 * ribs(a)); d = np.where(a < 0, np.maximum(d, -a * mid), d); d = np.where(a < -0.6, 9, d); less = d < best; best = np.where(less, d, best); where = np.where(less, a, where)
        return best.astype(np.float32), where
    v = View(lambda p: coil(p)[0] * 0.72 + 0.004 * cloud(p, 111, 0.1), turned(30, 14, -4), PX, wide=1.0, up=0.02, slow=0.8, steps=150); _, a = coil(v.p); mouth = (a < 0.02) & (v.n @ np.float32((-np.sin(OPEN), np.cos(OPEN), 0)) > 0.6); deep = soft(0.80 - np.hypot(np.hypot(*v.p.T[:2]) - 0.655, v.p[:, 2] * 0.94) / (0.655 * 0.345), 0.2)
    c = mixed(np.broadcast_to(rgb('#b08a58'), v.p.shape), rgb('#8a6240'), clip(0.35 + 0.6 * cloud(v.p, 112, 0.4, 2))); c = mixed(c, rgb('#d3b684'), clip(ribs(a)) * 0.45); c = mixed(c, rgb('#8d8f88'), clip(cloud(v.p, 113, 0.5, 2) - 0.7) * 0.6); c = np.where(mouth[:, None], mixed(np.broadcast_to(rgb('#c09c6c'), v.p.shape), rgb('#5a3f31'), deep), c); return v.paint(c, rgb('#3f2a20'), sheen=0.16, reach=1.6, grain=(0.04, 0.03))


def belemnite():
    """A smooth, pointed guard; the broken end shows rays from its middle and rings around it. A second piece lies behind it."""
    def guard(long, wide):
        def body(p): t = clip((p[:, 0] + long) / (2 * long)); r = wide * np.sqrt(clip(1 - (1 - t) ** 2.6)) ; return np.maximum(np.hypot(p[:, 1], p[:, 2]) - r, np.maximum(p[:, 0] - long, -long - p[:, 0])) * 0.72
        return body
    lie, lie2 = turned(0, -40, 24), turned(0, -30, 6); one = moved(guard(0.92, 0.215), (-0.02, 0.06, 0.12), lie); two = moved(guard(0.50, 0.12), (0.34, -0.50, 0.10), lie2); v = View(rough(joined(one, two), 121, 0.30, 0.006), turned(14, 0), PX, wide=1.0, up=-0.05, slow=0.75, steps=150)
    first = one(v.p) < two(v.p); q = np.where(first[:, None], (v.p - np.float32((-0.02, 0.06, 0.12))) @ lie, (v.p - np.float32((0.34, -0.50, 0.10))) @ lie2); end = q[:, 0] > np.where(first, 0.905, 0.488); r = np.hypot(q[:, 1], q[:, 2]) / np.where(first, 0.215, 0.12); ray = np.cos(np.arctan2(q[:, 2], q[:, 1]) * 17 + 0.6 * cloud(v.p, 122, 0.06))
    c = mixed(np.broadcast_to(rgb('#a27a52'), v.p.shape), rgb('#765540'), clip(0.4 + 0.6 * cloud(q * np.float32((0.25, 1, 1)), 123, 0.16, 2))); face = mixed(np.broadcast_to(rgb('#c08f58'), v.p.shape), rgb('#7a4c2c'), clip(ray) * 0.55 * clip(r * 2)); face = mixed(face, rgb('#6b4127'), soft(np.cos(r * 19) - 0.6, 0.5) * 0.5); face = mixed(face, rgb('#4a2d1f'), soft(0.10 - r, 0.05)); return v.paint(np.where(end[:, None], face, c), rgb('#38221a'), sheen=0.34)


def grus():
    """A heap of coarse sand: the grains granite falls into."""
    rng = np.random.default_rng(131); at = []
    for k in range(900): r, a = 0.96 * np.sqrt(rng.random()), rng.uniform(0, 2 * np.pi); high = -0.52 + 0.80 * (1 - r) ** 1.15; at.append((r * np.cos(a), high - rng.uniform(0, 0.05), r * np.sin(a) * 0.9))
    at += [(1.02 * np.cos(a) * f, -0.53, 0.92 * np.sin(a) * f) for a, f in zip(rng.uniform(0, 2 * np.pi, 46), rng.uniform(0.98, 1.10, 46))]; at = np.float32(at); size = rng.uniform(0.040, 0.082, len(at)).astype(np.float32); tree = cKDTree(at); turn = np.stack([turned(*rng.uniform(0, 180, 3)) for _ in at]); long = rng.uniform(0.65, 1.15, (len(at), 3)).astype(np.float32)
    def grains(p): _, near = tree.query(p, k=5, workers=2); q = np.abs(np.einsum('nkj,nkji->nki', p[:, None] - at[near], turn[near])) / long[near]; d = np.maximum(q.max(2), q.sum(2) * 0.62) - size[near]; best = d.argmin(1); row = np.arange(len(p)); return d[row, best].astype(np.float32), near[row, best]
    v = View(lambda p: grains(p)[0] * 0.6, turned(24, 0), PX, wide=1.16, up=-0.12, slow=0.8, steps=150); _, which = grains(v.p); tones = np.stack([rgb(t) for t in ('#cfc4b8', '#c0988a', '#a29fa1', '#4b4549', '#d8cfc2', '#b9a999')])[rng.choice(6, len(at), p=(0.26, 0.17, 0.20, 0.12, 0.10, 0.15))]; return v.paint(tones[which] * (1 + 0.06 * cloud(v.p, 132, 0.06))[:, None], rgb('#40353a'), reach=0.9, sheen=0.10, crease=0.35, grain=(0.04, 0.02))


def crystal():
    """Clear six-sided points, grown out of one rock."""
    rng = np.random.default_rng(141); points = [(0.03, -0.45, 0.00, 1.34, 0.195, 2, 4), (-0.33, -0.46, 0.16, 0.92, 0.135, 22, -8), (0.40, -0.46, 0.12, 0.86, 0.145, -24, 6), (-0.12, -0.46, 0.38, 0.52, 0.105, 9, 22), (0.27, -0.46, 0.42, 0.40, 0.085, -14, 24), (0.62, -0.46, 0.24, 0.42, 0.075, -42, 6), (-0.62, -0.46, 0.28, 0.44, 0.080, 40, 8)]; six = np.arange(6) * np.pi / 3
    def point(x, y, z, tall, wide, lean, fore, k):
        turn = turned(fore, 0, lean) @ turned(0, 17 * k + 8, 0); far = wide * (1 + 0.10 * np.random.default_rng(k).normal(size=6)); side = np.stack([np.cos(six), 0 * six, np.sin(six)], 1); tip = np.stack([np.cos(six) * 0.80, 0 * six + 0.60, np.sin(six) * 0.80], 1); cut = tall * 0.60 + far * 0.80 * (0.35 + 0.7 * np.random.default_rng(k + 40).random(6)); cut = np.minimum(cut, tall * 0.62)
        return (lambda p: (lambda q: np.maximum((q @ side.T.astype(np.float32) - far).max(1), np.maximum((q @ tip.T.astype(np.float32) - cut).max(1), -0.04 - q[:, 1])).astype(np.float32))((p - np.float32((x, y, z))) @ turn))
    glass = joined(*[point(*one, k) for k, one in enumerate(points)]); rock = moved(rough(hewn(142, 15, 0.72, 0.9, (1.02, 0.36, 0.66), 30), 143, 0.20, 0.014), (0, -0.60, 0.12)); v = View(lambda p: np.minimum(glass(p), rock(p) * 0.8), turned(15, -12), PX, wide=1.1, up=0.02, slow=0.85, steps=150)
    stone = rock(v.p) * 0.8 < glass(v.p); high = clip((v.p[:, 1] + 0.50) / 0.55); c = mixed(np.broadcast_to(rgb('#e3ebee'), v.p.shape), rgb('#b4c9d4'), clip(0.45 + 0.5 * cloud(v.p, 144, 0.30, 2)) * 0.8); c = mixed(c, rgb('#eceae6'), (1 - high) * 0.75); veil = np.abs(cloud(v.p, 145, 0.24, 2)); c = mixed(c, rgb('#ffffff'), clip(1 - veil / 0.10) * 0.5); c = np.where(stone[:, None], mixed(np.broadcast_to(rgb('#93857b'), v.p.shape), rgb('#6f645f'), clip(0.5 + 0.6 * cloud(v.p, 146, 0.18, 2))), c)
    return v.paint(c, rgb('#4b5866'), sheen=np.where(stone, 0.05, 0.75).astype(np.float32), glow=np.where(stone, 0, 0.30).astype(np.float32), steps=9, reach=1.6)


def humus():
    """Dark crumbs, a leaf that is going to be earth, a worm; something sprouts from it."""
    heap = lambda p: np.maximum(egg((0.98, 0.60, 0.72))(p - np.float32((0, -0.60, 0))) + 0.050 * cloud(p, 151, 0.22, 3), -0.70 - p[:, 1]); rng = np.random.default_rng(153); crumb = [moved(rough(egg((r, r * 0.85, r)), 154 + k, 0.07, 0.02), (x, -0.67, z)) for k, (x, z, r) in enumerate(((-0.92, 0.42, 0.075), (0.90, 0.46, 0.09), (0.70, 0.66, 0.06), (-0.60, 0.66, 0.065)))]
    stem = tube(curve([(-0.06, -0.10, 0.18), (-0.10, 0.18, 0.17), (-0.03, 0.42, 0.16)], 6), np.linspace(0.034, 0.026, 13)); worm = tube(curve([(0.10, -0.20, 0.60), (0.20, -0.06, 0.60), (0.32, -0.10, 0.62), (0.40, -0.24, 0.64), (0.52, -0.22, 0.62), (0.60, -0.12, 0.54)], 6), 0.045 * np.sqrt(clip(np.linspace(0.25, 1.6, 31))))
    def leaf(at, long, wide, turn, bend=0.5):
        def body(p): q = (p - np.float32(at)) @ turn; t = q[:, 0] / long; w = wide * np.sqrt(clip(t)) * clip(1 - t) ** 0.62 * 1.75; lift = -bend * long * t ** 2 + 0.35 * np.abs(q[:, 2]) ; return np.maximum(np.maximum(np.abs(q[:, 2]) - w, np.abs(q[:, 1] - lift) - 0.012), np.maximum(-q[:, 0], q[:, 0] - long)) * 0.5
        return body
    left, right, old = leaf((-0.03, 0.42, 0.16), 0.50, 0.125, turned(52, 180, -30)), leaf((-0.03, 0.42, 0.16), 0.56, 0.14, turned(52, 0, 34)), leaf((-0.60, -0.17, 0.44), 0.46, 0.12, turned(50, 14, 4), 0.25); every = [heap, joined(*crumb), stem, worm, left, right, old]; v = View(lambda p: np.min([b(p) for b in every], 0), turned(16, 0), PX, wide=1.08, up=0.06, slow=0.75, steps=110); which = np.argmin([b(v.p) for b in every], 0)
    earth = mixed(np.broadcast_to(rgb('#5d4636'), v.p.shape), rgb('#3f2f27'), clip(0.45 + 0.6 * cloud(v.p, 155, 0.16, 2))); tones = np.stack([rgb(t) for t in ('#5d4636', '#5d4636', '#8fa562', '#b98478', '#7f9d55', '#8caa5e', '#9a6b41')])[which]; ring = 1 - 0.13 * clip(np.sin(v.p[:, 0] * 95)) * (which == 3); return v.paint(np.where((which < 2)[:, None], earth, tones * (1 + 0.06 * cloud(v.p, 156, 0.12, 2))[:, None] * ring[:, None]), rgb('#2c211d'), reach=1.5, glow=np.where((which == 4) | (which == 5), 0.22, 0).astype(np.float32), grain=(0.04, 0.03))


def slab(seed, corners, chart, high, colour, turn, wide=1.1, up=0.0, thick=0.10, line='#4b3d30'):
    """A plate of stone, broken along its edge, thin layers in it; on it lies what is drawn. chart: height of the drawing, 0 to 1; colour: from places on the plate to tones."""
    round_it = outline(corners, soft_=0.004)
    def body(p): layer = np.floor((p[:, 1] + thick) / 0.036); side = round_it(p[:, 0], p[:, 2]) + 0.020 * cloud(np.stack([p[:, 0], layer * 0.7, p[:, 2]], 1), seed, 0.10, 2) - 0.012 * layer * (p[:, 1] < thick - 0.03); rise = high * chart(p[:, 0], p[:, 2]) + 0.008 * cloud(p, seed + 1, 0.5); return np.maximum(side, np.abs(p[:, 1] - rise * (p[:, 1] > 0)) - thick) * 0.7
    v = View(body, turn, PX, wide=wide, up=up, slow=0.75, steps=160); top = v.p[:, 1] > thick * 0.7; edge = mixed(np.broadcast_to(rgb('#b9a27c'), v.p.shape), rgb('#8f7a5c'), clip(0.5 + 0.7 * cloud(v.p * np.float32((0.3, 5, 0.3)), seed + 2, 0.3, 2))); return v.paint(np.where(top[:, None], colour(v.p, top), edge), rgb(line), reach=1.3, grain=(0.035, 0.03), crease=0.4)


def limestone(p, seed): c = mixed(np.broadcast_to(rgb('#dccdaa'), p.shape), rgb('#c6b48e'), clip(0.45 + 0.6 * cloud(p, seed, 0.5, 2))); return mixed(c, rgb('#b98f5e'), clip(cloud(p, seed + 1, 0.35, 2) - 0.75) * 0.5)


class Sheet:
    """A picture in one tone, drawn in a box of 100 x 100."""
    def __init__(self, many=1536): self.many, self.on = many, np.zeros((many, many), np.uint8)
    def line(self, points, wide, end=None, tone=255):
        points = np.float32(points); k = self.many / 100 * 16; radii = np.linspace(wide, wide if end is None else end, len(points)) / 2
        for a, b, r in zip(points, points[1:], (radii[:-1] + radii[1:]) / 2): cv2.line(self.on, tuple(int(x) for x in np.round(a * k)), tuple(int(x) for x in np.round(b * k)), tone, max(1, round(r * 2 * self.many / 100)), cv2.LINE_AA, 4)
        return self
    def fill(self, points, tone=255): cv2.fillPoly(self.on, [np.round(np.float32(points) / 100 * self.many * 16).astype(np.int32)], tone, cv2.LINE_AA, 4); return self
    def chart(self): return Chart(self.on.astype(np.float32) / 255)
    def raised(self, wide=1.2):
        """Round in the middle, flat at its edge."""
        far = cv2.distanceTransform((self.on > 127).astype(np.uint8), cv2.DIST_L2, 5) / self.many * 100; return Chart(cv2.GaussianBlur(np.sqrt(np.clip(far / wide, 0, 1)), (0, 0), 0.18 * self.many / 100))


def dendrite():
    """Iron and manganese that grew into the stone like small ferns, from a crack upwards."""
    c, sheet = np.random.default_rng(163), Sheet()
    def grow(x, y, long, turn, wide):
        steps = max(3, int(long / 2.6)); way = []
        for k in range(steps): way.append((x, y)); turn += c.normal(0, 0.07); x += np.sin(turn) * long / steps; y -= np.cos(turn) * long / steps
        sheet.line([*way, (x, y)], wide, wide * 0.35)
        if long > 3.4:
            for k in range(1, steps):
                for side in (-1, 1):
                    if c.random() < 0.9: grow(*way[k], long * (0.36 - 0.25 * k / steps) * c.uniform(0.6, 1.15), turn + side * c.uniform(0.75, 1.05), wide * 0.6)
    for x, y, long, turn, wide in ((21, 84, 36, -0.16, 1.1), (39, 82, 60, 0.02, 1.4), (60, 80, 48, 0.12, 1.2), (78, 77, 27, 0.24, 1.0)): grow(x, y, long, turn, wide)
    drawn = sheet.chart(); crack = Sheet().line(curve([(9, 85), (30, 83), (55, 81), (76, 77), (92, 74)]), 0.8).chart()
    def colour(p, top): c = mixed(limestone(p, 164), rgb('#a87a4c'), crack(p[:, 0], p[:, 2]) * 0.7); return mixed(c, rgb('#3a2f2c'), clip(drawn(p[:, 0], p[:, 2]) * 1.2) * 0.92)
    return slab(161, [(7, 20), (22, 9), (47, 12), (71, 6), (92, 17), (90, 44), (95, 72), (82, 91), (52, 88), (27, 94), (6, 84), (10, 52)], drawn, 0.0, colour, turned(56, -8, 3), wide=1.08)


def firstbird():
    """The neck bent back over the shoulders, both wings spread with the print of their feathers, a long tail with feathers on either side."""
    c, bones, prints = np.random.default_rng(173), Sheet(), Sheet()
    def fan(roots, ways, long, wide=2.0):
        for k in range(26): t = k / 25; x, y = (np.interp(t, np.linspace(0, 1, len(roots)), [r[i] for r in roots]) for i in (0, 1)); a = np.radians(np.interp(t, np.linspace(0, 1, len(ways)), ways)); far = np.interp(t, np.linspace(0, 1, len(long)), long); prints.line(curve([(x, y), (x + np.cos(a) * far * 0.5, y + np.sin(a) * far * 0.5), (x + np.cos(a + 0.12) * far, y + np.sin(a + 0.12) * far)], 5), wide, 0.7, int(c.uniform(120, 235)))
    fan([(34, 47), (23, 36), (17, 28)], [100, 132, 178], (21, 27, 17)); fan([(65, 47), (77, 36), (83, 28)], [80, 48, 2], (21, 27, 15)); tail = curve([(54, 63), (60, 71), (68, 79), (77, 87)])
    for k in range(4, len(tail), 1): (x, y), t = tail[k], k / len(tail); prints.line([(x, y), (x + 9 - 3 * t, y + 1 + 4 * t)], 1.4, 0.6, int(c.uniform(130, 220))); prints.line([(x, y), (x - 2 + 5 * t, y + 9 - 1 * t)], 1.4, 0.6, int(c.uniform(130, 220)))
    bone = lambda points, wide=1.9, end=None: bones.line(curve(points, 8), wide, end)
    bone([(49, 44), (45, 38), (43, 31), (46, 24), (52, 21)], 2.0, 1.7); bones.fill(curve([(51, 23), (52, 17.5), (57, 15.5), (62, 18), (70, 22.5), (73, 25), (68, 25.6), (61, 25), (55, 26), (51, 23)], 6)); prints.fill([(57 + np.cos(a) * 1.7, 20 + np.sin(a) * 1.7) for a in np.arange(12) * np.pi / 6], 255)
    bone([(49, 44), (50, 52), (54, 63)], 2.6); bone(tail[::6], 1.8, 0.8)
    for wing in (((47, 44), (34, 47), (23, 36)), ((52, 44), (65, 47), (77, 36))): bone(wing[:2], 2.3, 1.9); bone(wing[1:], 1.8); s = 1 if wing[1][0] > 50 else -1; x, y = wing[2]; bone([(x, y), (x + 4 * s, y - 6), (x + 7 * s, y - 12)], 1.4, 0.8); bone([(x, y), (x + 1 * s, y - 7), (x + 2 * s, y - 13)], 1.3, 0.7); bone([(x, y), (x + 6 * s, y - 3), (x + 11 * s, y - 6)], 1.2, 0.7)
    for k in range(6): y = 46 + k * 2.4; bone([(50 + k * 0.4, y), (44.5 + k * 0.5, y + 2.4), (43.5 + k * 0.9, y + 6)], 0.9, 0.5); bone([(50 + k * 0.4, y), (55.5 + k * 0.4, y + 1.6), (57.5 + k * 0.3, y + 5)], 0.9, 0.5)
    bone([(53, 63), (43, 65)], 2.2, 1.8); bone([(43, 65), (45, 78)], 1.7, 1.3); bone([(56, 62), (67, 60)], 2.2, 1.8); bone([(67, 60), (62, 71)], 1.7, 1.3)
    for x, y, s in ((45, 78, -1), (62, 71, 1)):
        for dx, dy in ((-5, 7), (0, 9), (4, 7)): bone([(x, y), (x + dx * 0.6, y + dy * 0.4), (x + dx, y + dy)], 1.0, 0.6)
    raised, drawn, feather = bones.raised(1.0), bones.chart(), prints.chart()
    def colour(p, top): u, w = p[:, 0], p[:, 2]; c = mixed(limestone(p, 174), rgb('#8a6440'), feather(u, w) * 0.75); return mixed(c, rgb('#7b4b2c'), clip(drawn(u, w) * 1.3))
    return slab(171, [(5, 12), (30, 7), (58, 5), (90, 8), (95, 34), (91, 62), (96, 90), (66, 95), (36, 91), (8, 95), (9, 66), (4, 40)], raised, 0.040, colour, turned(60, 7, -3), wide=1.08)


def sealily():
    """A stalk of small discs, on it a cup whose arms open like a flower, small feathers on each."""
    body, fine = Sheet(), Sheet(); stalk = curve([(43, 97), (40, 86), (43, 74), (49, 63)], 14); way = np.r_[0, np.cumsum(np.linalg.norm(np.diff(stalk, axis=0), axis=1))]
    for k, at in enumerate(np.arange(0.6, way[-1] - 1, 1.75)):
        x, y = (np.interp(at, way, stalk[:, i]) for i in (0, 1)); x2, y2 = (np.interp(at + 0.5, way, stalk[:, i]) for i in (0, 1)); a = np.array((y2 - y, x - x2)); a = a / np.linalg.norm(a) * (3.1 if k % 4 == 0 else 2.3); body.line([(x - a[0], y - a[1]), (x + a[0], y + a[1])], 1.15)
    body.fill(curve([(44, 61), (46, 57), (50, 55.5), (55, 57), (57, 61), (54, 65), (50, 66.5), (46.5, 65), (44, 61)], 6))
    for k, turn in enumerate(np.linspace(-1, 1, 11)):
        lean = turn * 0.62; long = 46 - 9 * abs(turn); arm = curve([(50.5 + turn * 5.5, 58), (50.5 + turn * 15, 45), (50.5 + turn * 21, 32), (50.5 + turn * 25 + 2 * np.sin(k * 2), 58 - long)], 14); body.line(arm, 1.9, 0.7)
        for j in range(8, len(arm), 1):
            a = np.arctan2(*(arm[j] - arm[j - 1])); far = 4.2 * (1 - 0.55 * j / len(arm))
            for s in (-1, 1): fine.line([arm[j], arm[j] + np.float32((np.sin(a + s * 0.62), np.cos(a + s * 0.62))) * far], 0.5, 0.3)
    raised, drawn, hair = body.raised(0.9), body.chart(), fine.chart(); both = Chart(np.maximum(raised.picture, 0.45 * hair.picture))
    def stone(p): c = mixed(np.broadcast_to(rgb('#aeaca4'), p.shape), rgb('#949289'), clip(0.45 + 0.6 * cloud(p, 184, 0.5, 2))); return mixed(c, rgb('#b79a78'), clip(cloud(p, 185, 0.4, 2) - 0.6) * 0.5)
    def colour(p, top): u, w = p[:, 0], p[:, 2]; c = mixed(stone(p), rgb('#93604a'), hair(u, w) * 0.85); return mixed(c, rgb('#a8694f'), clip(drawn(u, w) * 1.3))
    return slab(181, [(22, 8), (45, 3), (70, 6), (84, 20), (80, 45), (86, 68), (74, 88), (56, 97), (32, 95), (18, 80), (22, 52), (14, 28)], both, 0.050, colour, turned(62, 10, 5), wide=1.04)


def hotwater():
    """A spring in a cleft of limestone; it steams."""
    rock = lambda p: np.maximum(np.maximum(rough(hewn(191, 17, 0.72, 0.94, (1.02, 0.52, 0.74), 26), 192, 0.22, 0.020, 2)(p - np.float32((0, -0.46, 0))), 0.42 - np.linalg.norm((p - np.float32((0.02, 0.06, 0.06))) / np.float32((1.36, 0.86, 0.90)), axis=1) + 0.03 * cloud(p, 193, 0.2, 2)), -0.80 - p[:, 1]); level = -0.13
    water = lambda p: np.maximum(np.abs(p[:, 1] - level + 0.05) - 0.05, np.linalg.norm((p - np.float32((0.02, level, 0.06))) / np.float32((0.56, 1, 0.36)), axis=1) * 0.36 - 0.36); v = View(joined(rock, water), turned(30, -8), PX, wide=1.08, up=0.06, slow=0.7, steps=150); wet = water(v.p) < rock(v.p); q = (v.p - np.float32((0.02, 0, 0.06))) / np.float32((0.55, 1, 0.35)); r = np.hypot(q[:, 0], q[:, 2])
    c = mixed(np.broadcast_to(rgb('#d3cdbd'), v.p.shape), rgb('#aea793'), clip(0.42 + 0.6 * cloud(v.p, 194, 0.35, 2))); c = mixed(c, rgb('#b88f5f'), soft(0.10 - np.abs(v.p[:, 1] - level - 0.05), 0.12) * soft(1.35 - r, 0.3) * 0.7); sea = mixed(np.broadcast_to(rgb('#3f8792'), v.p.shape), rgb('#8cc0b8'), soft(r - 0.72 + 0.10 * cloud(v.p, 195, 0.2), 0.5)); ring = np.abs(np.hypot(v.p[:, 0] - 0.10, (v.p[:, 2] - 0.16) * 1.3) % 0.115 - 0.05) < 0.008; sea = mixed(sea, rgb('#d9ece6'), (ring & (r < 0.72)) * 0.55)
    picture = np.asarray(v.paint(np.where(wet[:, None], sea, c), rgb('#4a433f'), sheen=np.where(wet, 0.5, 0).astype(np.float32), grain=(0.03, 0.03))).astype(np.float32); k = PX * 2; y, x = np.indices((k, k)).astype(np.float32) / k * 100; steam = np.zeros((k, k), np.float32)
    for at, sway, turn, wide, top in ((40, 5, 0.4, 3.4, 8), (52, 6, 2.2, 4.4, 2), (63, 5, 4.1, 3.2, 12)): t = clip((66 - y) / (66 - top)); mid = at + sway * np.sin(t * 5.2 + turn) * (0.4 + t); w = wide * (0.55 + 1.5 * t); steam = np.maximum(steam, clip(1 - np.abs(x - mid) / w) ** 0.8 * clip(t * 7) * clip((1 - t) * 2.2) * (0.72 + 0.28 * np.sin(t * 14 + turn)))
    steam = np.asarray(Image.fromarray(steam).resize((PX, PX), Image.LANCZOS)); steam = clip(np.floor(steam * 4 + 0.5) / 4 * 0.5 + steam * 0.5)[..., None] * 0.78; alpha = picture[..., 3:] / 255; out = steam + alpha * (1 - steam); rgb_ = (rgb('#f3f4ef') * steam + picture[..., :3] * alpha * (1 - steam)) / np.maximum(out, 1e-4); return Image.fromarray(np.dstack([rgb_, out * 255]).clip(0, 255).round().astype(np.uint8))


FINDS = {each.__name__: each for each in (humus, loam, pebble, pudding, sharktooth, hotwater, dendrite, firstbird, sealily, ammonite, ironstone, belemnite, grus, granite, feldspar, quartz, mica, crystal)}


def grounded(picture):
    """In the middle, its foot near the lower edge: it stands on the board of the shelf."""
    x0, _, x1, foot = picture.getchannel('A').point(lambda a: 255 * (a > 90)).getbbox(); out = Image.new('RGBA', picture.size); out.paste(picture, ((PX - x0 - x1) // 2, round(PX * 0.97) - foot)); return out


def write(name): out = ART / f'find-{name}.webp'; grounded(FINDS[name]()).save(out, quality=86, method=6); return out.name, out.stat().st_size


if __name__ == '__main__':
    with Pool(4) as pool:
        for told in pool.imap_unordered(write, [name for name in FINDS if not sys.argv[1:] or name in sys.argv[1:]]): print(*told, flush=True)
