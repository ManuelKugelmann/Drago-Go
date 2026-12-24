"""The adventure's map as a landscape: one island in the sea, seen at a slant. A path climbs in bends from the beach to the summit, in every bend lies a place.
This works out its form (heights, rough things, light) as a picture that an image model paints over, and how far away every spot of it is.

  <python with torch> -u -X utf8 scripts/build-island.py                       devlog/review/island/guide.png and form.npz
  <python with torch> -u -X utf8 scripts/build-island.py --write <wide> <near>  public/art/deep/island-wide.webp, island.webp, island.json and src/data/island.js:
                                                                               <wide>: the painting; <near>: its middle, painted finer
Metres: x to the right, y up from the sea, d away from the beach. The path is all the dragon can walk; the order of the places along it is the order of the levels.
"""
import base64, json, math, sys
from pathlib import Path
import numpy as np, torch
from PIL import Image

ROOT = Path(__file__).parent.parent
REVIEW = ROOT / 'devlog' / 'review' / 'island'
GPU = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
WIDE, HIGH = 2048, 1152
# the eye looks DOWN degrees down at the middle of the island, AWAY metres from it; UP: half of what it sees upright, for one metre of the way it looks
MIDDLE, DOWN, AWAY, UP = (0., 74., 168.), math.radians(20), 700., .243
C, S = math.cos(DOWN), math.sin(DOWN)
EYE = (0., MIDDLE[1] + AWAY * S, MIDDLE[2] - AWAY * C)
SEA_ENDS = 2100.  # so far away the sea lies in the haze and the sky begins
FROM, TO, LOW, TOP = 10., 326., 3., 142.  # the path: from the beach to the summit
NAMES = ['four-stones', 'sea', 'cavern', 'crystal', 'forest', 'snow', 'oasis', 'summit']
T = [.095, .225, .355, .485, .615, .745, .87, 1.]  # where on the way up each lies
OUT = 13.  # a place lies so far outside its bend
STAND = 15.  # and the dragon stands before it so far inside the bend

def side(i): return -1. if i % 2 == 0 else 1.
KNOTS = [(0., .1)] + [(t, side(i)) for i, t in enumerate(T[:-1])] + [(1., 0.)]
def spine(t):
    """a share of the way up -> x, height, d of the path"""
    t = np.asarray(t, float); x = np.zeros_like(t)
    for (a, p), (b, q) in zip(KNOTS, KNOTS[1:]): s = np.clip((t - a) / (b - a), 0, 1); x = np.where((t >= a) & (t <= b), p + (q - p) * (.5 - .5 * np.cos(np.pi * s)), x)
    return x * (25 + 5 * t), LOW + (TOP - LOW) * t ** 1.18, FROM + (TO - FROM) * t
SPOT = {}
for i, name in enumerate(NAMES):
    x, y, d = [float(v) for v in spine(T[i])]; SPOT[name] = (x + (side(i) * OUT if name != 'summit' else 0), y, d + (5 if name != 'summit' else 12))

def fract(v): return v - torch.floor(v)
def hash2(x, y): return fract(torch.sin(x * 127.1 + y * 311.7) * 43758.5453)
def noise(x, y):
    i, j = torch.floor(x), torch.floor(y); f, g = x - i, y - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return (hash2(i, j) * (1 - f) + hash2(i + 1, j) * f) * (1 - g) + (hash2(i, j + 1) * (1 - f) + hash2(i + 1, j + 1) * f) * g
def fbm(x, y): return noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .27 + noise(x * 4.3, y * 4.3 + 5) * .18
def step(a, b, v): s = ((v - a) / (b - a)).clamp(0, 1); return s * s * (3 - 2 * s)
def on(v): return torch.tensor(np.asarray(v), dtype=torch.float32, device=GPU)
SX, SY, SD = [on(v) for v in spine(np.linspace(0, 1, 260))]
def by_rows(work, x, d, n=48): return torch.cat([work(a, b) for a, b in zip(x.split(n), d.split(n))])
def path_gap(x, d): return ((x[..., None] - SX) ** 2 + (d[..., None] - SD) ** 2).min(-1).values.sqrt()

def coast(x, d):
    """how far inside the island, metres; below 0: sea"""
    left = x < 0; half = 58 + 20 * step(50, 130, d) + 4 * step(180, 260, d) - 24 * step(34, -14, d) - 40 * step(300, 392, d)
    lobes = torch.where(left, 17 * torch.sin(d / 27 + .4) + 7 * torch.sin(d / 11.3), 15 * torch.sin(d / 31 + 2.2) + 8 * torch.sin(d / 12.7 + 1)) * .5
    return torch.minimum(half + lobes - x.abs(), torch.minimum(d + 12 - .004 * x * x + 5 * torch.sin(x / 13), 372 - d + 7 * torch.sin(x / 9)))
def height(x, d):
    t = ((d - FROM) / (TO - FROM)).clamp(0, 1.06); ramp = LOW + (TOP - LOW) * t ** 1.18; inside = coast(x, d)
    flank = step(-6, 50, inside) ** .8; beach = step(52, 18, d); back = step(395, 340, d)
    wild = ramp * flank * back + (fbm(x / 15, d / 15) - .42) * 20 * step(8, 30, inside) * (1 - beach) + (1 - torch.abs(2 * fbm(x / 34 + 3, d / 34) - 1)) * 12 * step(110, 260, d) * flank
    gap = (x[..., None] - SX) ** 2 + (d[..., None] - SD) ** 2; w = torch.exp(-gap / (2 * 6.5 ** 2)); near = w.max(-1).values; h = wild + ((w * SY).sum(-1) / (w.sum(-1) + 1e-6) - wild) * step(.02, .6, near)
    for px, py, pd in SPOT.values(): flat = step(27, 13, torch.sqrt((x - px) ** 2 + ((d - pd) * 1.1) ** 2)); h = h * (1 - flat) + py * flat
    shore = step(-3, 7, inside); return -8 + (h + 8) * (shore * (1 - beach) + beach * step(-9, 34, inside) ** .8)

THINGS = []  # kind, x, y, d, size, height, colour, lean, the place it belongs to
def ground(x, d): return float(height(on([[x]]), on([[d]]))[0, 0])
def put(kind, x, d, a, b, colour, up=0., lean=0., own=None, foot=None): THINGS.append((kind, float(x), (foot if foot is not None else SPOT[own][1] if own else ground(x, d)) + up, float(d), float(a), float(b), colour, lean, own))
def leaf(x, d, s, c=(.27, .47, .20), own=None):
    turn = x * 7.1 + d * 3.3
    for k, (r, up) in enumerate(((.0, 1.35), (.5, 1.15), (.56, 1.05), (.52, 1.3), (.3, 1.85))): put('ball', x + s * r * math.cos(turn + k * 2.2), d + s * r * .8 * math.sin(turn + k * 2.2), s * (.62 - .05 * (k % 3) + (.24 if k == 0 else 0)), s * (.8 if k == 0 else .52), tuple(v * (1 + .05 * (k % 3) - .05) for v in c), s * up, own=own)
    put('post', x, d, s * .15, s, (.42, .30, .20), own=own)
def fir(x, d, s, c=(.16, .36, .25), own=None):
    for k in range(3): put('cone', x, d, s * (.36 - .085 * k), s * .52, c, s * (.12 + .25 * k), own=own)
    put('post', x, d, s * .05, s * .2, (.35, .25, .18), own=own)
SNOWY = (.62, .74, .74)
def places():
    x, y, d = SPOT['four-stones']
    for a, b, tall in ((-12, 3, 15), (-4.4, 6, 21), (4.4, 6, 18), (12, 2, 13)): put('box', x + a, d + b, 3.1, tall, (.68, .68, .67), 0, a * .008, own='four-stones')
    for name, stone in (('sea', (.40, .52, .58)), ('cavern', (.60, .45, .30)), ('crystal', (.50, .46, .57))):
        x, y, d = SPOT[name]
        for a, b, s, t in ((-1, 11, 13, 23), (-12, 10, 9, 12), (11, 9, 8, 17), (6, 17, 13, 26), (-8, 15, 10, 19), (16, 6, 5, 7), (-17, 5, 4.5, 5)): put('rock', x + a, d + b, s, t, stone, own=name)
        put('mouth', x - 1, d - 1.5, 6.4, 12, {'sea': (.10, .45, .55), 'cavern': (.32, .17, .07), 'crystal': (.20, .10, .34)}[name], own=name)
    x, y, d = SPOT['sea']; put('pond', x - 1, d - 7, 8, .6, (.20, .66, .74), .2, own='sea')
    x, y, d = SPOT['cavern']
    for a, b, s in ((-9, -5, 7), (9, -5, 5.5)): put('cone', x + a, d + b, 2.0, s, (.72, .56, .38), own='cavern')
    x, y, d = SPOT['crystal']
    for a, b, s, l, c in ((-10, -5, 15, -.3, 0), (-14, -2, 9, -.5, 1), (9, -5, 13, .3, 1), (13, -3, 8, .5, 0), (-6, 9, 29, -.12, 0), (7, 12, 26, .16, 1)): put('spike', x + a, d + b, 2.6, s, [(.70, .46, .94), (.42, .74, .95)][c], 0, l, own='crystal')
    x, y, d = SPOT['forest']
    for a, b, s in ((-13, 3, 21), (-6, 8, 27), (3, 10, 30), (11, 5, 23), (-17, 10, 22), (17, 11, 21), (-10, 15, 27), (0, 18, 28), (9, 16, 25)): fir(x + a, d + b, s, own='forest')
    x, y, d = SPOT['snow']
    put('cone', x + 2, d + 13, 16, 30, (.90, .95, 1.), -1, own='snow'); put('cone', x + 13, d + 14, 10, 18, (.84, .91, .99), -1, own='snow'); put('ball', x - 5, d - 3, 5.2, 4.6, (.95, .97, 1.), own='snow'); put('mouth', x - 5, d - 6.5, 1.9, 3, (.35, .52, .72), own='snow')
    for a, b, s in ((-14, 4, 17), (-9, 10, 21), (12, 3, 14)): fir(x + a, d + b, s, SNOWY, own='snow')
    x, y, d = SPOT['oasis']; put('disc', x, d, 19, .5, (.93, .78, .47), .1, own='oasis'); put('pond', x, d - 2, 11, .8, (.14, .64, .72), .3, own='oasis')
    for a, b, s in ((-11, 5, 19), (10, 6, 21), (-1, 9, 16)):
        put('post', x + a, d + b, 1.0, s, (.55, .40, .24), own='oasis')
        for k in range(8):
            for r, size, drop in ((1.6, 1.9, 0), (4.0, 1.8, .5), (6.2, 1.5, 2.0)): put('frond', x + a + r * math.cos(k * .79 + a), d + b + r * .8 * math.sin(k * .79 + a), size, .8, (.30, .57, .24), s - drop, own='oasis')
    x, y, d = SPOT['summit']
    put('post', x, d, 15, 4, (.74, .75, .82), own='summit'); put('post', x, d, 10, 20, (.90, .89, .87), own='summit'); put('dome', x, d, 10.8, 10, (.24, .33, .66), 20, own='summit'); put('spike', x, d, 1.1, 10, (.98, .80, .30), 30, own='summit')
    put('mouth', x, d - 10, 3.3, 10, (.12, .12, .26), 3.6, own='summit')
    for a in (-13, 13): put('post', x + a, d - 5, 1.5, 15, (.90, .89, .87), own='summit')

def seen_at(x, y, d):
    """a place -> its shares of the picture, and how far away along the way the eye looks"""
    dy, dz = np.asarray(y) - EYE[1], np.asarray(d) - EYE[2]; far = dz * C - dy * S; return .5 + x / far / (2 * UP * WIDE / HIGH), .5 - (dy * C + dz * S) / far / (2 * UP), far
def extent(name):
    """what a place takes in the picture"""
    box = [9., 9., -9., -9.]
    for kind, x, y, d, a, b, _, lean, own in THINGS:
        if own != name: continue
        for h in (0., b): u, v, far = seen_at(x + lean * h, y + h, d); r = a / far / (2 * UP * WIDE / HIGH) * (.4 if h and kind in ('cone', 'spike') else 1); box = [min(box[0], u - r), min(box[1], v), max(box[2], u + r), max(box[3], v)]
    return box
def growth():
    """trees and stones where they hide neither the path, nor the dragon on it, nor a place"""
    rng = np.random.default_rng(11); px, py, pd = spine(np.linspace(0, 1, 240)); lower, upper = seen_at(px, py, pd), seen_at(px, py + 12, pd); boxes = [extent(name) for name in NAMES]; grown = []
    for _ in range(5000):
        if len(grown) > 105: break
        x, d = rng.uniform(-80, 80), rng.uniform(16, 366); X, D = on([[x]]), on([[d]]); inside = float(coast(X, D))
        if inside < 9 or float(path_gap(X, D)) < 9 or any(math.hypot(x - a, d - b) < 7.5 for a, b in grown) or any(math.hypot(x - sx, d - sd - 5) < 25 for sx, _, sd in SPOT.values()): continue
        zone = min(SPOT, key=lambda name: (d - SPOT[name][2]) ** 2 + (.5 * (x - SPOT[name][0])) ** 2); needle = zone == 'snow' or zone == 'summit' or (zone in ('forest', 'crystal') and rng.random() < .75); s = rng.uniform(13, 19) if needle else rng.uniform(4.4, 6.6)
        if zone == 'oasis' and rng.random() < .7: continue
        tall, half = (s, s * .36) if needle else (s * 2.2, s); y = ground(x, d); u, foot, far = seen_at(x, y, d); _, head, _ = seen_at(x, y + tall, d); r = half / far / (2 * UP * WIDE / HIGH)
        if ((lower[2] > far) & (np.abs(lower[0] - u) < r * 1.15) & (lower[1] > head) & (upper[1] < foot)).any(): continue
        if any(u + r > l and u - r < R and foot > t and head < b and far < 9999 for l, t, R, b in boxes): continue
        grown.append((x, d)); fir(x, d, s, SNOWY if zone in ('snow', 'summit') else (.16, .36, .25)) if needle else leaf(x, d, s, (.30 + rng.uniform(-.04, .08), .50 + rng.uniform(-.05, .05), .20))
    for x, d, s, t in ((-168, 95, 13, 15), (-181, 104, 8, 8), (-150, 88, 6, 5), (205, 150, 17, 24), (226, 160, 11, 12), (188, 141, 7, 6), (-262, 330, 24, 32), (-236, 322, 13, 14), (128, 20, 6, 5), (300, 520, 34, 40), (268, 510, 18, 20), (-360, 760, 50, 46), (-410, 800, 40, 30)):
        put('rock', x, d, s, t, (.55, .52, .46), foot=-1.); 
        if s > 12: put('ball', x + 1, d + 2, s * .62, t * .4, (.33, .52, .24), t * .8, foot=-1.)

def body(kind, qx, qy, qz, a, b):
    """about how far it is to a thing whose foot is at 0"""
    r = torch.sqrt(qx * qx + qz * qz); egg = lambda: torch.sqrt((qx / a) ** 2 + (qy / b) ** 2 + (qz / a) ** 2) - 1
    if kind in ('ball', 'frond'): return egg() * min(a, b) * .7
    if kind == 'rock': return (egg() * min(a, b) * .7 + torch.abs(2 * noise(qx / a * 1.5 + a, qy / a * .9 + qz / a * .8 + 3) - 1) * a * .2 - a * .08) * .8
    if kind == 'dome': return torch.maximum(egg() * min(a, b) * .7, -qy)
    if kind in ('post', 'pond', 'disc'): return torch.maximum(r - a, (qy - b / 2).abs() - b / 2)
    if kind == 'cone': return torch.maximum((r - a * (1 - qy / b)) * .8, -qy)
    if kind == 'spike': return torch.maximum(torch.maximum(r - a, (r - a * 3 * (1 - qy / b)) * .7), -qy - 1)
    if kind == 'box': wide = a * (1.08 - .34 * qy / b + .3 * noise(qx * 0 + a + b, qy / 3.1)); return torch.maximum(torch.maximum(qx.abs() - wide, qz.abs() - wide * .8), (qy - b / 2 + qx * .28).abs() - b / 2) * .8
    return torch.maximum((torch.sqrt((qx / a) ** 2 + (qy.clamp(min=0) / b) ** 2) - 1) * a, qz.abs() - 4.) * .8 + torch.where(qy < 0, 50., 0.)  # the mouth of a cave

NET = (900, 1700); LAND = (-110., 110., -60., 420.)
def land_net(): X, D = torch.meshgrid(torch.linspace(LAND[0], LAND[1], NET[0], device=GPU), torch.linspace(LAND[2], LAND[3], NET[1], device=GPU), indexing='ij'); return by_rows(height, X, D)
def land(x, d):
    u, v = (x - LAND[0]) / (LAND[1] - LAND[0]) * 2 - 1, (d - LAND[2]) / (LAND[3] - LAND[2]) * 2 - 1
    h = torch.nn.functional.grid_sample(GRID[None, None], torch.stack([v, u], -1)[None], align_corners=True, padding_mode='border')[0, 0]; return torch.where((u.abs() > 1) | (v.abs() > 1), torch.full_like(h, -8.), h)

def look():
    v, u = torch.meshgrid((torch.arange(HIGH, device=GPU) + .5) / HIGH, (torch.arange(WIDE, device=GPU) + .5) / WIDE, indexing='ij'); b = (.5 - v) * 2 * UP
    rx, ry, rz = (u - .5) * 2 * UP * WIDE / HIGH, b * C - S, C + b * S; sea = torch.where(ry < -1e-4, -EYE[1] / ry.clamp(max=-1e-4), torch.full_like(ry, 1e6)); sea = torch.where(sea > SEA_ENDS, torch.full_like(sea, 1e6), sea)
    far, kind, t, done = sea.clone(), torch.where(sea < 1e5, 1, 0), torch.full_like(rx, 480.), torch.zeros_like(rx, dtype=torch.bool)  # 0 sky, 1 sea, 2 land, 3.. things
    for _ in range(900):
        x, y, d = rx * t, EYE[1] + ry * t, EYE[2] + rz * t; hit = ~done & (y < land(x, d)) & (t < sea); far = torch.where(hit, t - .3, far); kind = torch.where(hit, 2, kind); done |= hit | (t > sea); t = t + .6
    for index, (what, x, y, d, a, b, _, lean, _) in enumerate(THINGS):
        u0, v0, away = [float(q) for q in seen_at(x + lean * b / 2, y + b / 2, d)]; size = max(a, b * .5) * 1.5 + abs(lean) * b + 3; r = size / away / (2 * UP) * HIGH
        x0, x1, y0, y1 = max(0, int(u0 * WIDE - r)), int(u0 * WIDE + r) + 2, max(0, int(v0 * HIGH - r)), int(v0 * HIGH + r) + 2
        if x1 <= x0 or y1 <= y0 or x0 >= WIDE or y0 >= HIGH: continue
        cut = (slice(y0, y1), slice(x0, x1)); RX, RY, RZ = rx[cut], ry[cut], rz[cut]; s = torch.full_like(RX, away - size); free = torch.ones_like(RX, dtype=torch.bool); found = ~free
        for _ in range(70): qy = EYE[1] + RY * s - y; gap = body(what, RX * s - x - lean * qy, qy, EYE[2] + RZ * s - d, a, b); found |= free & (gap < .08); free &= (gap >= .08) & (s < away + size); s = torch.where(free, s + gap.clamp(min=.06), s)
        better = found & (s < far[cut]); far[cut] = torch.where(better, s, far[cut]); kind[cut] = torch.where(better, index + 3, kind[cut])
    return rx, ry, rz, far, kind

ZONES = {'four-stones': (.44, .62, .27), 'sea': (.48, .63, .33), 'cavern': (.56, .53, .31), 'crystal': (.47, .52, .40), 'forest': (.27, .45, .24), 'snow': (.92, .95, 1.), 'oasis': (.78, .66, .42), 'summit': (.60, .66, .66)}
def paint(rx, ry, rz, far, kind):
    x, y, d = rx * far, EYE[1] + ry * far, EYE[2] + rz * far; e = .5; nx, nd = (land(x + e, d) - land(x - e, d)) / (2 * e), (land(x, d + e) - land(x, d - e)) / (2 * e); normal = torch.stack([-nx, torch.ones_like(nx), -nd], -1)
    weights = {name: torch.exp(-(((d - pd) / 22) ** 2 + ((x - px) / 34) ** 2)) + 1e-4 * torch.exp(-((d - pd) / 45) ** 2) for name, (px, _, pd) in SPOT.items()}; whole = sum(weights.values()) + 1e-9; mixed = lambda under, over, share: under + (over - under) * share[..., None]
    soil = sum(w[..., None] * on(ZONES[name]) for name, w in weights.items()) / whole[..., None] * (.84 + .3 * fbm(x / 9, d / 9))[..., None]; snowy = weights['snow'] / whole
    rock = mixed(on([.52, .45, .38]) * (.76 + .46 * fbm(x / 6, y / 3.4))[..., None], on([.72, .80, .92]), .55 * snowy); soil = mixed(soil, rock, step(.95, 1.7, torch.sqrt(nx ** 2 + nd ** 2)))
    soil = mixed(soil, on([.93, .83, .60]), step(6., 2.6, y)); gap = by_rows(path_gap, x, d); trodden = step(4.3, 3.2, gap + 1.2 * (noise(x / 3, d / 3) - .5)); soil = mixed(soil * (1 - .3 * step(6.2, 4.4, gap) * (1 - trodden))[..., None], on([.88, .75, .53]), trodden)
    inside = by_rows(coast, x, d); sea = mixed(on([.15, .43, .61]).expand(*x.shape, 3), on([.34, .73, .75]), step(-34, 0, inside)); foam = step(-3.4, -1.2, land(x, d) + 1.6 * noise(x / 5, d / 5)) + step(.9, .0, (inside + 14 + 3 * noise(x / 9, d / 9)).abs()) * .45
    sea = mixed(sea, on([.96, .99, 1.]), (.8 * foam).clamp(0, 1)) + .07 * (fbm(x / 26, d / 9) - .5)[..., None]; colour = torch.where((kind == 2)[..., None], soil, sea); normal = torch.where((kind == 1)[..., None], on([0., 1., 0.]), normal)
    for index, (what, tx, ty, td, a, b, c, lean, _) in enumerate(THINGS):
        mine = kind == index + 3
        if not bool(mine.any()): continue
        py = y[mine] - ty; px, pd = x[mine] - tx - lean * py, d[mine] - td; near = [body(what, px + i, py + j, pd + k, a, b) for i, j, k in ((.2, 0, 0), (-.2, 0, 0), (0, .2, 0), (0, -.2, 0), (0, 0, .2), (0, 0, -.2))]
        normal[mine] = torch.stack([near[0] - near[1], near[2] - near[3], near[4] - near[5]], -1) + 1e-6; rough = (.78 + .44 * fbm((px + tx) / 2.6, (py + ty) / 2.6 + td))[:, None] if what in ('ball', 'rock', 'cone', 'box') else 1.; colour[mine] = on(c) * rough
    normal = normal / normal.norm(dim=-1, keepdim=True); sun = on([-.55, .72, -.42]); sun = sun / sun.norm(); light = (normal * sun).sum(-1).clamp(0, 1); shadow = torch.ones_like(light)
    for k in range(1, 50): s = k * 1.8; shadow = torch.where(land(x + sun[0] * s, d + sun[2] * s) > y + sun[1] * s + .9, 0., shadow)
    for what, tx, ty, td, a, b, c, lean, _ in THINGS:  # what stands throws a soft round shadow
        if what in ('pond', 'mouth', 'disc', 'frond'): continue
        shadow = shadow * (1 - .5 * (kind <= 2) * torch.exp(-(((x - tx - a * .9) / (a * 1.1)) ** 2 + ((d - td - a * .7) / (a * .9)) ** 2) * 1.2) * ((y - ty).abs() < 7))
    lit = colour * (on([.50, .55, .70]) + on([.66, .58, .42]) * (light * shadow)[..., None]); lit = mixed(lit, on([.86, .93, .95]), step(800., SEA_ENDS * .93, far))
    up = ((torch.arange(HIGH, device=GPU) / HIGH) / .085).clamp(0, 1)[:, None].expand(HIGH, WIDE); lit = torch.where((kind == 0)[..., None], mixed(on([.55, .76, .90]).expand(*x.shape, 3), on([.86, .93, .95]), up), lit); return (lit.clamp(0, 1) * 255).byte().cpu().numpy()

HEAD = """// Made by scripts/build-island.py: the path over the adventure's island and its places (public/art/deep/island.webp, island-wide.webp, island.json).
// Metres. The eye is at [0, 0, away] and looks along -z. unit: what the wide picture shows in the plane z = 0; near: how much of its width, in the middle, is island.webp.
// path: from the beach to the summit, a step every `step` metres. places: at: the foot of a place; box: what it takes of the wide picture (shares); stand: so far along the
// path (metres) one stands before it.
"""
def write(wide, near):
    """the files of the game, from the painting and the form that was kept"""
    import cv2
    deep = ROOT / 'public' / 'art' / 'deep'; Image.open(wide).convert('RGB').save(deep / 'island-wide.webp', quality=84, method=6); Image.open(near).convert('RGB').save(deep / 'island.webp', quality=86, method=6)
    columns, rows = 224, 126; far = np.load(REVIEW / 'form.npz')['far'].clip(0, SEA_ENDS)
    far = cv2.erode(far, np.ones((3, 3), np.uint8))  # the edge of a thing belongs to the thing
    far = np.array([[far[min(HIGH - 1, round(r / rows * HIGH)), min(WIDE - 1, round(c / columns * WIDE))] for c in range(columns + 1)] for r in range(rows + 1)])
    (deep / 'island.json').write_text(json.dumps(dict(columns=columns, rows=rows, scale=16, far=base64.b64encode((far * 16).round().astype('<u2').tobytes()).decode())))
    def at(x, y, d): dy, dz = y - EYE[1], d - EYE[2]; return [round(float(x), 1), round(float(dy * C + dz * S), 1), round(float(AWAY - (dz * C - dy * S)), 1)]
    fine = np.linspace(0, 1, 4000); x, y, d = spine(fine); long = np.concatenate([[0], np.cumsum(np.sqrt(np.diff(x) ** 2 + np.diff(y) ** 2 + np.diff(d) ** 2))]); every = 4.; count = int(long[-1] // every); t = np.interp(np.arange(count + 1) * every, long, fine); x, y, d = spine(t)
    y = land(on(x)[None], on(d)[None])[0].cpu().numpy(); path = [at(*one) for one in zip(x, y, d)]
    where = {name: dict(at=at(*SPOT[name]), box=[round(float(v), 4) for v in extent(name)], stand=round(float(np.interp(T[i] - .028 if name != 'summit' else .985, fine, long)), 1)) for i, name in enumerate(NAMES)}
    one = json.dumps(dict(unit=[round(2 * UP * AWAY * WIDE / HIGH, 1), round(2 * UP * AWAY, 1)], away=AWAY, near=round(714 / WIDE, 4), step=every, path=path, places=where), separators=(',', ':')).replace('"places":', '\n"places":').replace('},"', '},\n"')
    (ROOT / 'src' / 'data' / 'island.js').write_text(HEAD + 'export const ISLAND = ' + one + ';\n', encoding='utf8'); print(count, 'steps,', round(float(long[-1])), 'm;', *[f'{f.name} {f.stat().st_size // 1024} K' for f in deep.glob('island*')])

if __name__ == '__main__':
    REVIEW.mkdir(parents=True, exist_ok=True); GRID = land_net(); places()
    if '--write' in sys.argv: write(*sys.argv[sys.argv.index('--write') + 1:][:2]); sys.exit()
    growth(); seen = look(); Image.fromarray(paint(*seen)).save(REVIEW / 'guide.png')
    np.savez_compressed(REVIEW / 'form.npz', far=seen[3].cpu().numpy(), kind=seen[4].cpu().numpy())
