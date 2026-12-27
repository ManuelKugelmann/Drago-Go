"""The egg of a dragon, for the nest where it hatches: public/art/hatch/{egg,shell-*}.webp, all by code: its skin as it is seen from before. The game lays it round a body
(src/hatch/egg-body.js), whose flanks are seen, too: so there is no line round it, and it runs on beyond the edge of the egg.

Usage: python scripts/draw-egg.py [name ...]
egg: plain light shell, the game gives it a colour. shell-<land>: what the land it comes from has left on it. Both are of one size and lie over each other.
It is a body that is round about its axis: every mark is laid on it by where it is on the shell, so that it bends away with it at the sides. Light from the upper left.
"""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

from joinery import ART

WIDE, HIGH, FINE = 300, 390, 3
TOP, FOOT, HALF, FULLER = 9.75, 380.25, 141.0, 0.14  # px: where it begins and stands, half its width; so much wider below than above: the outline of the body
KEY = np.array((-0.52, -0.62, 0.59))
SHELL = np.array(((140, 131, 124), (198, 190, 177), (235, 230, 217)), np.float32)
LANDS = ('fire', 'ice', 'water', 'desert', 'forest', 'mountain', 'sky')

y, x = (np.indices((HIGH * FINE, WIDE * FINE)).astype(np.float32) + 0.5) / FINE
x -= WIDE / 2


def half(at):
    """Half the width of the egg at this height."""
    v = np.clip((at - TOP) / (FOOT - TOP) * 2 - 1, -1, 1)
    return HALF * np.sqrt(np.clip(1 - v * v, 0, 1)) * (1 + FULLER * v)


W = np.maximum(half(y), 1e-3)
round_ = np.arcsin(np.clip(x / W, -1, 1))        # how far round the egg a spot is, 0 in front of us
z = np.sqrt(np.clip(W * W - x * x, 0, None))
steep = np.gradient(half(np.arange(0, HIGH, 1 / FINE) + 0.5 / FINE), 1 / FINE).astype(np.float32)[:, None]
steep = np.clip(steep, -6, 6)
NORMAL = np.stack([x / W, -np.broadcast_to(steep, x.shape), z / W], -1); NORMAL /= np.linalg.norm(NORMAL, axis=-1, keepdims=True)
ON = (np.abs(x) < W) & (y > TOP) & (y < FOOT)
INSIDE = cv2.distanceTransform(ON.astype(np.uint8), cv2.DIST_L2, 5) / FINE
BEYOND = ndi.distance_transform_edt(INSIDE < 0.7, return_distances=False, return_indices=True)  # for every spot the next one that is well on the egg
SPOT = np.stack([x, y, z], -1)                   # where it is in space
ALONG = np.cumsum(np.sqrt(1 + steep ** 2), 0) / FINE  # px of the way from its tip down to here


def cloud(seed, size, rough=1):
    """Unevenness in space, of this size in px, -1 to 1 for the most part: no seam, no stretching at the sides."""
    grid = np.random.default_rng(seed).standard_normal((32, 32, 32)).astype(np.float32); out = 0
    for k in range(rough):
        at = (SPOT[::2, ::2] / size * 2 ** k + 7.3 * (k + 1)).transpose(2, 0, 1)
        out = out + ndi.map_coordinates(grid, at, order=3, mode='grid-wrap') * 0.55 ** k
    return cv2.resize(out.astype(np.float32), x.shape[::-1], interpolation=cv2.INTER_LINEAR) * 1.15


def scattered(seed, count):
    """So many places on the side of the shell that is seen, evenly by chance. -> places in space"""
    rng = np.random.default_rng(seed); ys, xs = np.where(ON); weight = 1 / np.clip(NORMAL[ys, xs, 2], 0.12, 1)
    pick = rng.choice(len(ys), count, replace=False, p=weight / weight.sum())
    return SPOT[ys[pick], xs[pick]]


def near(places, k=1):
    """How far every spot of the shell is from the next of these places, and which it is."""
    far, which = np.full((*x.shape, k), 1e3, np.float32), np.zeros((*x.shape, k), int)
    a, b = cKDTree(places).query(SPOT[ON], k=k); far[ON], which[ON] = a.reshape(-1, k), b.reshape(-1, k)
    return far, which


def lit():
    """How bright the shell is, 0 to 1: matte, softly uneven, light thrown back from below."""
    bump = 2.6 * cloud(1, 34, 2) + 0.45 * cloud(2, 9)
    gy, gx = np.gradient(cv2.GaussianBlur(bump, (0, 0), 2), 1 / FINE)
    light = NORMAL @ KEY - 0.55 * np.clip(gx * KEY[0] + gy * KEY[1], -0.3, 0.3)
    back = np.clip(NORMAL @ np.array((0.62, 0.66, 0.1)) - 0.55, 0, 1) * 0.42
    g = 0.30 + 0.62 * light
    return np.clip(0.55 * g + 0.45 * np.round(g * 7) / 7 + back + 0.03 * cloud(3, 5), 0, 1)


LIT = cv2.GaussianBlur(lit().astype(np.float32), (0, 0), 0.8 * FINE)
ramp = lambda tones, g: np.where(g[..., None] < 0.5, tones[0] + (tones[1] - tones[0]) * g[..., None] * 2, tones[1] + (tones[2] - tones[1]) * (g[..., None] * 2 - 1))
mixed = lambda a, b, share: a + (np.asarray(b, np.float32) - a) * share[..., None]
soft = lambda v, wide=1.0: np.clip(v / wide + 0.5, 0, 1)


def saved(name, rgb, alpha):
    rgb, alpha = (one[tuple(BEYOND)] for one in (rgb, alpha)); size = WIDE, HIGH; alpha = np.clip(alpha, 0, 1).astype(np.float32); a = cv2.resize(alpha, size, interpolation=cv2.INTER_AREA)
    rgb = cv2.resize((np.clip(rgb, 0, 255) * alpha[..., None]).astype(np.float32), size, interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
    Image.fromarray(np.dstack([rgb.clip(0, 255), a * 255]).round().astype(np.uint8)).save(OUT / f'{name}.webp', quality=88, method=6)


def shell():
    """The plain shell with its pores. -> RGB"""
    rgb = ramp(SHELL, LIT); rgb = rgb * (1 + 0.035 * cloud(4, 60, 2) + 0.02 * cloud(5, 4))[..., None]
    far, which = near(scattered(11, 900)); size = np.random.default_rng(12).uniform(0.35, 1.5, 900)[which[..., 0]] * (0.8 + 0.4 * cloud(6, 40))
    pore = soft(size - far[..., 0], 0.8) * 0.42
    lip = np.roll(pore, (round(-0.9 * FINE), round(-0.9 * FINE)), (0, 1))  # its lower right edge catches the light
    rgb = mixed(rgb, SHELL[2] * 1.03, np.clip(lip - pore, 0, 1) * 0.6); return mixed(rgb, SHELL[0] * 0.72, pore)


# ---------- what a land leaves on it. -> RGB and how much it covers; the light of the shell comes over it

def veins(size, seed, count):
    """How far from the next edge between cells: a net of cracks."""
    places = []
    for one in scattered(seed, count * 4):  # none too close to another: no cell is only a crack
        if len(places) < count and all(np.linalg.norm(one - other) > size * 0.62 for other in places): places.append(one)
    warp = np.stack([cloud(seed + k, size, 2) for k in (1, 2, 3)], -1) * size * 0.16
    far = np.full((*x.shape, 2), 1e3, np.float32); far[ON] = cKDTree(np.array(places)).query((SPOT + warp)[ON], k=2)[0]
    return (far[..., 1] - far[..., 0]) / 2


def fire():
    low = np.clip((y - 60) / 260, 0, 1); wide = (0.6 + 3.0 * low ** 1.3) * (0.75 + 0.45 * cloud(21, 30))
    edge = veins(46, 28, 46); fine = veins(20, 26, 170)
    crust, core = soft(wide - edge, 2.0), soft(wide * 0.42 - edge - 0.7, 1.2) * 0.8
    small = soft(0.75 * low + 0.35 * cloud(23, 26) - fine, 1.0) * 0.55
    ash = np.clip(low * 1.1 - 0.45 + 0.35 * cloud(24, 24, 2), 0, 1) * 0.42
    rgb = mixed(np.full((*x.shape, 3), (70, 60, 60), np.float32), (134, 68, 48), core)
    return rgb, np.maximum.reduce([crust * 0.88, small, ash])


def drawn(lines):
    """Lines on the shell: [(places as (way round in px, way down in px), thick, brightness)]. -> how much is covered, by brightness 0 and 1"""
    out = [np.zeros(x.shape, np.uint8) for _ in range(2)]
    down = ALONG[:, 0]
    for points, thick, tone in lines:
        p = np.array(points); at = np.interp(p[:, 1], down, np.arange(len(down)) / FINE); w = half(at)
        keep = np.abs(p[:, 0] / HALF) < 1.5; px = WIDE / 2 + w * np.sin(np.clip(p[:, 0] / HALF, -1.5, 1.5))
        q = np.round(np.stack([px, at], -1)[keep] * FINE * 16).astype(np.int32)
        if len(q) > 1: cv2.polylines(out[tone], [q], False, 255, max(1, round(thick * FINE)), cv2.LINE_AA, 4)
    return [a.astype(np.float32) / 255 for a in out]


def ice():
    """Ferns of frost that grow in from below and from the sides."""
    rng, lines = np.random.default_rng(31), []
    def fern(u, s, turn, long, thick, bend, tone, deep):
        steps = max(3, int(long / (9.5 if deep == 2 else 5.5))); points = [(u, s)]
        for i in range(steps):
            turn += bend / steps + rng.normal(0, 0.02); u, s = u + np.cos(turn) * long / steps, s + np.sin(turn) * long / steps; points.append((u, s))
            share = i / steps
            if deep and i > 0:
                for way in (-1, 1):
                    size = long * (0.40 if deep == 2 else 0.30) * (1 - share) ** 0.75 * min(1, 0.4 + share * 3) * rng.uniform(0.55, 1.15)
                    if size > 2.5 and rng.uniform() < 0.93: fern(u, s, turn + way * rng.uniform(0.95, 1.08), size, max(0.45, thick * 0.55), -way * 0.18, tone, deep - 1)
        lines.append((points, thick * 0.9, tone))
    for u, s, turn, long, bend, tone in ((-66, 450, -2.25, 230, 1.75, 1), (84, 452, -1.05, 260, -1.55, 1), (-8, 456, -1.25, 190, -1.5, 1), (196, 330, -2.75, 200, 1.35, 1), (-200, 300, -0.55, 190, -1.5, 1), (30, 456, -1.9, 190, 1.3, 0),
                                         (-150, 420, -1.0, 190, 1.2, 0), (150, 420, -2.0, 180, -1.2, 0), (196, 190, 2.85, 150, -1.3, 0), (-196, 150, 0.30, 150, -1.2, 1)):
        fern(u, s, turn, long, 1.7, bend, tone, 2)
    dark, light = drawn(lines); rim = np.clip((y - 250) / 130, 0, 1) * np.clip(0.7 + 0.5 * cloud(33, 20, 2), 0, 1)
    glaze = np.clip(np.maximum(cv2.GaussianBlur(light, (0, 0), 5 * FINE) * 1.5, rim * 0.8), 0, 1) * 0.42
    shade = np.roll(light, (round(0.9 * FINE), round(0.8 * FINE)), (0, 1)) * (1 - light) * 0.5
    rgb = np.full((*x.shape, 3), (196, 214, 228), np.float32); rgb = mixed(rgb, (142, 168, 194), np.maximum(dark, shade)); rgb = mixed(rgb, (246, 250, 252), light)
    return rgb, np.maximum.reduce([glaze, dark * 0.62, shade, light * 0.86])


def water():
    """Rows of scales that come and go."""
    r, row, long = 14.5, 13.0, 23.0; u, s = round_ * HALF, ALONG + 3 * cloud(41, 70)
    lay, inner, rim = np.zeros(x.shape, bool), np.zeros(x.shape, np.float32), np.zeros(x.shape, np.float32)
    first = np.floor((s - r) / row)
    for k in range(4):  # the upper row lies over the lower one
        i = first + k; off = (i % 2) * long / 2; middle = np.round((u - off) / long) * long + off
        far = np.hypot((u - middle) * 1.12, s - i * row); here = (far < r) & ~lay
        inner[here], rim[here] = (s - i * row)[here] / r, far[here] / r; lay |= here
    much = np.clip(0.55 + 0.75 * cloud(42, 62, 2) + 0.55 * np.clip((y - 150) / 200, -0.6, 1), 0, 1)
    edge = np.clip((rim - 0.80) / 0.14, 0, 1); bright = np.clip(1 - np.abs(rim - 0.72) / 0.10, 0, 1) * np.clip(inner * 1.4, 0, 1)
    rgb = mixed(np.full((*x.shape, 3), (134, 160, 164), np.float32), (84, 112, 122), np.maximum(edge, np.clip(-inner * 0.9, 0, 1) * 0.6)); rgb = mixed(rgb, (214, 226, 222), bright * 0.8)
    return rgb, much * np.maximum.reduce([0.46 * np.ones(x.shape), edge * 0.82, bright * 0.7]) * lay


def desert():
    """What the wind makes of sand: ripples that run together."""
    phase = (ALONG + 0.10 * round_ * HALF + 15 * cloud(51, 75, 2) + 3.2 * cloud(52, 22)) / 12.5; at = phase % 1
    crest, lee = np.clip(1 - np.abs(at - 0.50) / 0.20, 0, 1), np.clip(1 - np.abs(at - 0.74) / 0.17, 0, 1)
    much = np.clip(0.62 + 0.75 * cloud(53, 58, 2), 0, 1); grain = near(scattered(54, 2600))[0][..., 0]
    rgb = mixed(np.full((*x.shape, 3), (206, 172, 128), np.float32), (156, 118, 82), lee); rgb = mixed(rgb, (240, 220, 182), crest)
    dots = soft(0.75 - grain, 0.8) * 0.5 * np.clip(0.4 + cloud(55, 40), 0, 1); rgb = mixed(rgb, (140, 104, 74), dots)
    return rgb, np.maximum(much * np.maximum.reduce([0.40 * np.ones(x.shape), crest * 0.72, lee * 0.78]), dots)


def forest():
    """Moss on its shoulder and at its foot, lichen between."""
    shape = 0.55 * cloud(61, 52) + 0.30 * cloud(62, 17) + 0.20 * cloud(63, 5); lies = np.maximum(np.clip(0.9 - np.hypot(x + 74, y - 92) / 105, 0, 1), np.clip((y - 268) / 95, 0, 1) * 0.95)
    deep = shape * 0.62 + lies * 1.25 - 0.66; moss = soft(deep, 0.10); tuft = 0.46 + 0.17 * cloud(64, 7) + 0.13 * cloud(65, 2.2)
    gy, gx = np.gradient(cv2.GaussianBlur(np.clip(deep, -0.1, 0.35), (0, 0), 1.4 * FINE), 1 / FINE); up = np.clip(-(gx * KEY[0] + gy * KEY[1]) * -14, -0.5, 0.5)
    green = ramp(np.array(((70, 76, 48), (112, 118, 72), (156, 156, 100)), np.float32), np.clip(tuft + up, 0, 1))
    under = np.roll(moss, (round(2.4 * FINE), round(1.5 * FINE)), (0, 1)) * (1 - moss) * 0.45  # it lies on the shell
    places = scattered(66, 17); size = np.random.default_rng(67).uniform(5, 17, 17); far, which = near(places)
    r = far[..., 0] / size[which[..., 0]] * (1 + 0.13 * cloud(68, 9) + 0.10 * cloud(69, 3.5)); disc = soft(1 - r, 0.14); ring = np.clip(1 - np.abs(r - 0.86) / 0.16, 0, 1)
    pale = np.array(((176, 184, 158), (196, 172, 108)), np.float32)[(which[..., 0] % 4 == 0).astype(int)]
    pale = mixed(pale * (0.93 + 0.07 * cloud(70, 3))[..., None], (214, 218, 196), ring * 0.8); pale = mixed(pale, (118, 122, 98), np.clip(1 - r / 0.4, 0, 1) * 0.35)
    rgb = mixed(np.full((*x.shape, 3), (64, 58, 50), np.float32), pale, disc); rgb = np.where(disc[..., None] > 0.01, rgb, (64, 58, 50)); rgb = rgb * (1 - moss[..., None]) + green * moss[..., None]
    return rgb, np.maximum.reduce([moss, under, disc * 0.78])


def mountain():
    """Layers, tilted, with flecks of crystal in them."""
    rng = np.random.default_rng(71); at = ALONG + 0.26 * round_ * HALF + 9 * cloud(72, 80, 2) + 1.6 * cloud(73, 12)
    seams = np.cumsum(np.concatenate([[-90], rng.choice((7, 9, 14, 18, 27, 34), 40)])); which = np.clip(np.searchsorted(seams, at) - 1, 0, 39)
    to = np.minimum(np.abs(at - seams[which]), np.abs(at - seams[which + 1])); tone = rng.integers(0, 3, 41)[which]
    rgb = np.array(((112, 112, 120), (158, 150, 142), (134, 128, 128)), np.float32)[tone] * (1 + 0.05 * cloud(74, 8))[..., None]; band = np.array((0.62, 0.20, 0.44))[tone]
    seam = soft(0.9 - to, 0.9) * np.clip(0.75 + 0.5 * cloud(75, 26), 0, 1); rgb = mixed(rgb, (70, 68, 78), seam)
    fleck = np.zeros(x.shape, np.float32); face = fleck.copy()
    for (px, py, pz), size, turn in zip(scattered(76, 58), rng.uniform(1.6, 5.0, 58), rng.uniform(0, 3.1, 58)):
        wide = max(0.3, pz / half(py)); a, b = (x - px) / wide, y - py; c, s = np.cos(turn), np.sin(turn); a, b = a * c + b * s, -a * s + b * c
        d = size - np.maximum(np.abs(a) * 1.5 + np.abs(b) * 0.55, np.abs(b) * 1.0); on = soft(d, 0.7); fleck = np.maximum(fleck, on); face = np.where(on > 0, (a > 0) * 1.0, face)
    rgb = mixed(rgb, (236, 242, 248), fleck * (1 - face)); rgb = mixed(rgb, (158, 176, 204), fleck * face)
    return rgb, np.maximum.reduce([band, seam * 0.8, fleck * 0.96])


def sky():
    """Night that thins out downwards, with a few small stars."""
    much = np.clip(1.08 - (y + 0.35 * x) / 265 + 0.42 * cloud(81, 64, 2), 0, 1); rng = np.random.default_rng(82)
    far, which = near(scattered(83, 5200)); size = rng.uniform(0.3, 1.9, 5200) ** 1.2; there = rng.uniform(0, 1, 5200)[which[..., 0]] < np.clip(much * 1.35, 0, 1)
    dots = soft(size[which[..., 0]] - far[..., 0], 0.7) * there; wash = np.clip(much * 1.25 - 0.28, 0, 1) ** 1.4 * 0.74
    rgb = mixed(np.full((*x.shape, 3), (84, 88, 126), np.float32) * (1 + 0.10 * cloud(84, 30, 2))[..., None], (56, 58, 94), dots)
    star = np.zeros(x.shape, np.float32); places = scattered(85, 120); picked = [p for p in places if np.clip(1.08 - (p[1] + 0.35 * p[0]) / 265, 0, 1) > 0.28][:34]
    for k, (px, py, pz) in enumerate(picked):
        wide = max(0.35, pz / half(py)); a, b = (x - px) / wide, y - py; r = (0.8, 1.0, 1.3, 2.0)[k % 4]; d = np.hypot(a, b)
        star = np.maximum(star, soft(r - d, 0.9)); star = np.maximum(star, np.exp(-(d / (r * 2.6)) ** 2) * 0.38)
        if k % 4 == 3: star = np.maximum(star, np.exp(-(np.minimum(np.abs(a), np.abs(b)) / 0.42) ** 2) * np.clip(1 - d / (r * 3.6), 0, 1) * 0.85)
    return mixed(rgb, (246, 238, 212), star), np.maximum.reduce([wash, dots * 0.8, star])


def land(name):
    rgb, much = globals()[name](); shade = 0.60 + 0.56 * LIT
    return rgb * shade[..., None], much


if __name__ == '__main__':
    OUT = ART / 'hatch'; OUT.mkdir(exist_ok=True); asked = sys.argv[1:]; wants = lambda name: not asked or name in asked
    if wants('egg'): saved('egg', shell(), np.ones(x.shape, np.float32))
    for one in LANDS:
        if wants(f'shell-{one}'): saved(f'shell-{one}', *land(one))
