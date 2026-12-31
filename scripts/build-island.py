"""The adventure's map as a landscape: one island of many parts, seen at a slant: a low meadow,
a mountain, a wooded saddle over a bay, a snowy peak, dry sandstone land, the summit. One path leads over all of them; beside it lie the places.
This works out its form (heights, rough things, light) as a picture that an image model paints over, and how far away every spot of it is.

  <python with torch> -u -X utf8 scripts/build-island.py                       devlog/review/island/guide.png and form.npz
  <python with torch> -u -X utf8 scripts/build-island.py --write <painting>  public/art/deep/island.webp, island.json and src/data/island.js
Metres: x to the right, y up from the sea, d away from the beach. The path is all the dragon can walk; the order of the places along it is the order of the levels.
"""
import base64, json, math, sys
from pathlib import Path
import numpy as np, torch
from PIL import Image

ROOT = Path(__file__).parent.parent
REVIEW = ROOT / 'devlog' / 'review' / 'island'
GPU = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
WIDE, HIGH = 3072, 1728
# the eye looks DOWN degrees down at the middle of the island, AWAY metres from it; UP: half of what it sees upright, for one metre of the way it looks
MIDDLE, DOWN, AWAY, UP = (0., 74., 168.), math.radians(20), 700., .243
C, S = math.cos(DOWN), math.sin(DOWN)
EYE = (0., MIDDLE[1] + AWAY * S, MIDDLE[2] - AWAY * C)
SEA_ENDS = 2100.  # so far away the sea lies in the haze and the sky begins
NAMES = ['four-stones', 'sea', 'cavern', 'crystal', 'forest', 'snow', 'oasis', 'summit']
SPOT = {'four-stones': (-180, 10, 98), 'sea': (48, 7.5, 92), 'cavern': (-84, 32, 175), 'crystal': (66, 45, 199), 'forest': (146, 48, 248), 'snow': (236, 54, 226), 'oasis': (-172, 60, 358), 'summit': (-4, 126, 406)}
# where the dragon stands, beside each of them: the spot of the path nearest to x, d
BESIDE = {'four-stones': (-149, 89), 'sea': (76, 86), 'cavern': (-52, 171), 'crystal': (96, 189), 'forest': (172, 220), 'snow': (204, 224), 'oasis': (-139, 344), 'summit': (-30, 384)}
# the path: x, height, d
WAY = [(-88, 2.4, 4), (-90, 4.5, 26), (-116, 7, 52), (-158, 9.5, 76), (-134, 10, 104), (-86, 10, 104), (-42, 8, 82), (0, 6.5, 66), (38, 6.5, 68), (76, 11, 86), (90, 18, 111), (70, 25, 133), (28, 29, 142), (-22, 31, 146),
       (-64, 31.5, 153), (-52, 35, 171), (-20, 40, 184), (18, 43, 184), (62, 44, 176), (92, 45, 186), (114, 46.5, 208), (142, 47.5, 224), (172, 49, 220), (196, 52, 208), (219, 53.5, 204), (204, 58, 224), (196, 64, 240), (184, 70, 264),
       (160, 76, 288), (128, 79, 304), (90, 80, 316), (48, 80, 324), (4, 77, 327), (-42, 72, 326), (-92, 64, 324), (-128, 60, 327), (-150, 59.5, 336), (-126, 63, 353), (-100, 71, 367), (-74, 83, 376), (-46, 101, 382), (-25, 117, 385), (-10, 124.5, 389)]
def smooth_way(fine=60):
    """the path as a line without corners through all its points -> x, height, d"""
    points = np.array([one[:3] for one in WAY], float); ends = np.concatenate([[2 * points[0] - points[1]], points, [2 * points[-1] - points[-2]]]); line = []
    for i in range(len(points) - 1):
        a, b, c, d = ends[i:i + 4]; t = np.linspace(0, 1, fine, endpoint=False)[:, None]; line.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(line + [points[-1:]])
LINE = smooth_way()
def spine(t):
    """a share of the way up -> x, height, d of the path"""
    at = np.asarray(t, float) * (len(LINE) - 1); return tuple(np.interp(at, np.arange(len(LINE)), LINE[:, k]) for k in range(3))

# the shore: ovals that melt into one another: middle x, d; half as wide, half as deep; over so many metres the land falls to the sea (few: a cliff, many: a beach)
SHORE_OF = [(-176, 92, 88, 62, 30), (-96, 44, 58, 50, 44), (-22, 66, 78, 46, 26), (52, 102, 60, 48, 12), (-92, 186, 92, 66, 16), (10, 196, 104, 66, 9), (62, 260, 92, 66, 9),
            (150, 246, 66, 54, 7), (108, 216, 44, 34, 8), (240, 236, 66, 56, 9), (110, 326, 116, 52, 10), (-20, 340, 130, 60, 12), (-166, 346, 92, 54, 9), (0, 410, 110, 46, 10)]
# how high the land lies beside the path: x, d, height, how rough
LIES = [(-236, 80, 7, 2), (-226, 124, 13, 4), (-176, 52, 7, 2), (-176, 140, 17, 5), (-124, 140, 17, 5), (-60, 118, 15, 6), (-14, 40, 4, 1), (-6, 104, 15, 8), (22, 40, 4, 1), (96, 84, 15, 9), (106, 130, 24, 11), (-134, 196, 34, 11), (-168, 216, 30, 10), (-110, 236, 50, 14),
        (-56, 214, 52, 12), (0, 220, 58, 14), (104, 236, 56, 12), (140, 268, 58, 7), (180, 232, 54, 7), (262, 214, 53, 9), (288, 250, 56, 12), (110, 350, 62, 8), (150, 330, 58, 8), (190, 312, 54, 8), (60, 352, 74, 9), (-206, 330, 55, 7), (-236, 350, 50, 7), (-196, 386, 64, 8), (-140, 390, 74, 10), (30, 376, 96, 16), (64, 404, 84, 16)]
# what rises out of it: x, d, height, how steep
PEAKS = [(246, 266, 112, 1.35), (276, 258, 84, 1.3), (216, 282, 90, 1.2), (-34, 262, 78, .95), (34, 256, 76, .9), (-96, 262, 66, .8), (26, 398, 122, 1.9), (-36, 404, 112, 1.7), (52, 378, 92, 1.5), (-226, 380, 78, 1.1)]
BAY = (146, 20., 29.)  # the opening in the rock under the saddle: x, half as wide, how high
# the places that are caves: an opening in a rock face behind the spot. Where its middle is beside the spot, how far behind it, half as wide, how high, how deep; the rock over it: half as
# wide, how high above the spot, how deep; its colour, and the light from inside
CAVES = {'sea': dict(at=(-2, 9), wide=10, high=15.5, deep=20, rock=(30, 24, 30), stone=(.45, .52, .53), glow=(.16, .62, .66)),
         'cavern': dict(at=(-2, 9), wide=9.5, high=15.5, deep=20, rock=(31, 27, 34), stone=(.60, .47, .33), glow=(.95, .58, .24)),
         'crystal': dict(at=(-2, 9), wide=9, high=16, deep=18, rock=(30, 27, 32), stone=(.50, .47, .55), glow=(.52, .46, .86)),
         'snow': dict(at=(-1, 9), wide=8, high=12.5, deep=16, rock=(27, 24, 30), stone=(.66, .74, .82), glow=(.40, .68, .92))}

def share_at(x, d): return float(np.argmin((LINE[:, 0] - x) ** 2 + (LINE[:, 2] - d) ** 2)) / (len(LINE) - 1)

def fract(v): return v - torch.floor(v)
def hash2(x, y): return fract(torch.sin(x * 127.1 + y * 311.7) * 43758.5453)
def noise(x, y):
    i, j = torch.floor(x), torch.floor(y); f, g = x - i, y - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return (hash2(i, j) * (1 - f) + hash2(i + 1, j) * f) * (1 - g) + (hash2(i, j + 1) * (1 - f) + hash2(i + 1, j + 1) * f) * g
def fbm(x, y): return noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .27 + noise(x * 4.3, y * 4.3 + 5) * .18
def step(a, b, v): s = ((v - a) / (b - a)).clamp(0, 1); return s * s * (3 - 2 * s)
def on(v): return torch.tensor(np.asarray(v), dtype=torch.float32, device=GPU)
SX, SY, SD = [on(v) for v in spine(np.linspace(0, 1, 420))]
AX, AD, AY, AR = [on(v) for v in zip(*LIES, *[(x, d, y, 4.) for x, y, d in zip(*spine(np.linspace(0, 1, 90)))])]
def by_rows(work, x, d, n=48): return torch.cat([work(a, b) for a, b in zip(x.split(n), d.split(n))])
def path_gap(x, d): return ((x[..., None] - SX) ** 2 + (d[..., None] - SD) ** 2).min(-1).values.sqrt()

def ovals(x, d):
    """how far inside each oval, metres; below 0: outside"""
    edge = .22 * (fbm(x / 21, d / 21) - .5) + .34 * (fbm(x / 58 + 5, d / 58) - .5); return torch.stack([(1 + edge - torch.sqrt(((x - px) / wide) ** 2 + ((d - pd) / deep) ** 2)) * min(wide, deep) for px, pd, wide, deep, _ in SHORE_OF], -1)
def coast(x, d): return 9 * torch.logsumexp(ovals(x, d) / 9, -1)
def melt(a, b, k): m = ((b - a) / k * .5 + .5).clamp(0, 1); return a + (b - a) * m + k * m * (1 - m)  # the higher of the two, without an edge
def height(x, d):
    each = ovals(x, d); inside = 9 * torch.logsumexp(each / 9, -1); fall = (torch.softmax(each / 14, -1) * on([one[4] for one in SHORE_OF])).sum(-1) * (.5 + 1.1 * noise(x / 13 + 2, d / 13))
    r2 = (x[..., None] - AX) ** 2 + (d[..., None] - AD) ** 2; w = torch.exp(-r2 / (2 * 21 ** 2)) + 1e-4 / (1 + (r2 / 3600) ** 2); whole = w.sum(-1); lies, rough = (w * AY).sum(-1) / whole, (w * AR).sum(-1) / whole
    ridges = 1 - torch.abs(2 * fbm(x / 30 + 3, d / 30) - 1); crags = 1 - torch.abs(2 * fbm(x / 12 + 7, d / 12) - 1)
    h = lies + rough * ((ridges - .62) * 1.5 + (crags - .62) * .7)
    for px, pd, top, steep in PEAKS: gone = torch.sqrt((x - px) ** 2 + (d - pd) ** 2 + 9); h = melt(h, top - gone * steep * (.8 + .5 * ridges) - 9 * (1 - crags), 7.)
    gap = (x[..., None] - SX) ** 2 + (d[..., None] - SD) ** 2; w = torch.exp(-gap / (2 * 5.5 ** 2)); near = w.max(-1).values; h = h + ((w * SY).sum(-1) / (w.sum(-1) + 1e-6) - h) * step(.03, .6, near)
    for px, py, pd in SPOT.values(): flat = step(23, 13, torch.sqrt((x - px) ** 2 + ((d - pd) * 1.15) ** 2)); h = h * (1 - flat) + py * flat
    free = step(5.5, 10, torch.sqrt(gap.min(-1).values))
    for name, cave in CAVES.items():  # the rock with a cave in it: a steep uneven face, behind it the land goes on
        (sx, sy, sd), (wide, tall, deep) = SPOT[name], cave['rock']; aside = (x - sx - cave['at'][0]) / wide; back = d - sd - cave['at'][1] - 9 * aside ** 2 - 4.5 * (noise(x / 5.5 + sx, d / 40) - .5)
        top = tall * (1 - .30 * aside ** 2 - .34 * (noise(x / 7 + sd, d / 9) - .3)) * step(1.18, .62, aside.abs() + .16 * (noise(x / 4, d / 5) - .5))
        rise = .66 * step(-.5, 2.2, back) + .34 * step(3, 11, back); here = step(1.28, 1.1, aside.abs()) * step(-1, .2, back) * step(deep * 1.7, deep * 1.4, back) * free; h = h + (melt(h, sy + top * rise * step(deep * 1.5, deep * .5, back) - 1.2, 1.4) - h) * here
    return -8 + (h + 8) * step(-3, 1, inside) * (.16 + .84 * (inside / fall).clamp(0, 1) ** .62) * (inside > -3)
def cave_at(name): (x, y, d), cave = SPOT[name], CAVES[name]; return x + cave['at'][0], y, d + cave['at'][1], cave
def inside(name, x, y, d):
    """in this cave"""
    cx, cy, cd, cave = cave_at(name); up = (y - cy) / cave['high']; back = (d - cd) / cave['deep']; wide = cave['wide'] * (.86 + .30 * noise(y / 2.7 + cx, d / 6)) * (1 - .35 * back.clamp(0, 1))
    return (back > -.5) & (back < 1) & (up > -.02) & ((x - cx - 1.6 * torch.sin(y / 4 + cx)).abs() < wide) & (up < (1 - .4 * back.clamp(0, 1)) * (1 - ((x - cx - 1.6 * torch.sin(y / 4 + cx)) / wide) ** 2).clamp(min=0) ** .62)
def hollow(x, y, d):
    there = in_bay(x, y, d)
    for name in CAVES: there = there | inside(name, x, y, d)
    return there
def in_bay(x, y, d): return ((x - BAY[0]).abs() < BAY[1] + 3) & (y > -1.5) & (y < BAY[2] * (1 - ((x - BAY[0] - 2.5 * torch.sin(y / 5)) / BAY[1]) ** 2).clamp(min=0) ** .5) & (d < 240)

THINGS, SHADES = [], []  # kind, x, y, d, size, height, colour, lean, the place it belongs to
def spot_of(net, x, d): return float(net[min(NET[0] - 1, max(0, round((x - LAND[0]) / (LAND[1] - LAND[0]) * (NET[0] - 1)))), min(NET[1] - 1, max(0, round((d - LAND[2]) / (LAND[3] - LAND[2]) * (NET[1] - 1))))])
def ground(x, d): return spot_of(GROUND, x, d)
def put(kind, x, d, a, b, colour, up=0., lean=0., own=None, foot=None): y = foot if foot is not None else SPOT[own][1] if own else ground(x, d); THINGS.append((kind, float(x), y + up, float(d), float(a), float(b), colour, lean, own)); SHADES.extend([(x, y, d, a)] if kind in ('rock', 'box', 'spike') or (kind == 'post' and a > 5) else [])
def leaf(x, d, s, c=(.27, .47, .20), own=None):
    """a broad-leaved tree: an uneven crown of clumps, broad, round or slender; no two alike"""
    SHADES.append((x, ground(x, d), d, s * 1.05)); any_ = np.random.default_rng(int(abs(x) * 731 + abs(d) * 97)); kind = any_.random(); broad, tall, many = (1.25, 1.75, 9) if kind < .4 else (.62, 2.9, 7) if kind < .62 else (.95, 2.1, 8)
    for k in range(many):
        turn, out, up = any_.uniform(0, 6.28), any_.uniform(.15, .8) * broad, any_.uniform(.55, 1.) * tall; size = any_.uniform(.3, .62) * (1.15 - .45 * up / tall) * (.8 + .2 * broad); tone = .8 + .34 * any_.random()
        put('crown', x + s * out * math.cos(turn), d + s * out * .8 * math.sin(turn), s * size, s * size * any_.uniform(.62, .95), tuple(v * tone for v in c), s * up, own=own)
    put('crown', x, d, s * .6 * broad, s * .5, tuple(v * .72 for v in c), s * tall * .68, own=own); put('post', x, d, s * .1, s * tall * .7, (.36, .29, .21), own=own)
def fir(x, d, s, c=(.16, .36, .25), own=None):
    SHADES.append((x, ground(x, d), d, s * .33)); thin = .8 + .35 * (math.sin(x * 5.1 + d) * .5 + .5)
    for k in range(5): put('needles', x, d, s * (.34 - .058 * k) * thin, s * .34, tuple(v * (.86 + .07 * k) for v in c), s * (.1 + .17 * k), own=own)
    put('post', x, d, s * .05, s * .2, (.35, .25, .18), own=own)
SNOWY = (.62, .74, .74)
def places():
    x, y, d = SPOT['four-stones']
    for a, b, tall in ((-12, 3, 15), (-4.4, 6, 21), (4.4, 6, 18), (12, 2, 13)): put('box', x + a, d + b, 3.1, tall, (.68, .68, .67), 0, a * .008, own='four-stones')
    # what is inside spills out: water with reeds; stalagmites and warm sand; crystals; ice
    x, y, d = SPOT['sea']
    for a, b, r in ((-2, 14, 7.5), (-3, 6, 7), (-6, -1, 8.5), (-12, -7, 5.5)): put('pond', x + a, d + b, r, .6, (.20, .60, .66), .2, own='sea')
    for a, b in ((-15, 1), (-16.5, -3), (-14, 4), (3.5, -3), (4.5, 0), (2, -6), (-19, -8), (-17.5, -11)):
        for k in range(4): put('cone', x + a + .9 * math.cos(k * 2.1 + a), d + b + .9 * math.sin(k * 2.1 + a), .32, 5 + (k * 1.7 + a) % 2.4, (.40, .52, .27), 0, .05 * math.sin(k * 3 + a), own='sea')
    for a, b, s, t in ((-12.5, 7, 3.4, 4.6), (8.5, 7, 3.8, 5.4), (6.5, 3.5, 2.2, 2.2)): put('rock', x + a, d + b, s, t, CAVES['sea']['stone'], own='sea')
    x, y, d = SPOT['cavern']
    for a, b, r, s in ((-11, 6.5, 1.7, 8), (-8.8, 3.6, 1.1, 4), (7.4, 6.8, 1.8, 9.5), (9.8, 4, 1.2, 4.5), (4.6, 13, 1.2, 5), (-6.6, 14, 1.3, 6)): put('cone', x + a, d + b, r, s, (.70, .56, .40), own='cavern')
    for a, b, r, s in ((-6.2, 9.4, .9, 4.2), (-3.6, 9.2, .7, 2.6), (1.6, 9.3, .8, 3.4)): put('icicle', x + a, d + b, r, s, (.62, .49, .35), 11.6 - .10 * (a + 2) ** 2, own='cavern')
    x, y, d = SPOT['crystal']
    for a, b, r, s, l, c in ((-10.5, 7, 1.7, 13, -.34, 0), (-12.5, 4.6, 1.2, 7.5, -.55, 1), (-8.6, 4, .9, 4.6, -.2, 1), (6.4, 7.2, 1.6, 12, .30, 1), (8.8, 5.2, 1.2, 7.5, .5, 0), (5.6, 3.6, .8, 3.8, .2, 0), (-5, 17, 1.5, 9, .2, 1), (1.5, 18, 1.7, 10, -.15, 0), (13.5, 1, .8, 3.6, .3, 1), (-16.5, 0, .9, 4, -.3, 0)):
        put('spike', x + a, d + b, r, s, [(.56, .50, .70), (.47, .60, .72)][c], 0, l, own='crystal')
    for a, b, s, l in ((-13, 16, 10, -.3), (9, 17, 12, .28), (3, 14.5, 8, .1)): put('spike', x + a, d + b, 1.5, s, (.54, .52, .72), 0, l, own='crystal', foot=ground(x + a, d + b) - 1.5)
    x, y, d = SPOT['forest']
    for a, b, s in ((-13, 3, 21), (-6, 8, 27), (3, 10, 30), (11, 5, 23), (-17, 10, 22), (17, 11, 21), (-10, 15, 27), (0, 18, 28), (9, 16, 25)): fir(x + a, d + b, s, own='forest')
    x, y, d = SPOT['snow']
    for a, r, s in ((-5.6, .7, 3), (-4, .9, 4.6), (-2.2, .7, 3), (-.4, .9, 3.8), (1.4, .8, 4.4), (3, .6, 2.6)): put('icicle', x + a, d + 9.2, r, s, (.80, .90, .97), 9.9 - .10 * (a + 1) ** 2, own='snow')
    for a, b, s, t in ((-9.5, 7, 3.6, 3.4), (7.4, 7, 3.2, 3), (5.6, 3.8, 1.8, 1.5)): put('ball', x + a, d + b, s, t, (.95, .97, 1.), own='snow')
    for a, b, s in ((-17, 6, 17), (15, 4, 15)): fir(x + a, d + b, s, SNOWY, own='snow')
    x, y, d = SPOT['oasis']; put('disc', x, d, 19, .5, (.80, .68, .47), .1, own='oasis'); put('pond', x + 3, d - 4, 8.5, .8, (.25, .52, .54), .3, own='oasis')
    for a, b, s, t in ((-14, 9, 8, 15), (4, 17, 10, 19), (-4, 15, 7, 12), (15, 9, 6, 9)): put('rock', x + a, d + b, s, t, (.70, .53, .37), own='oasis')
    for a, b, s in ((-10, 0, 17), (9, 4, 20), (-4, 6, 14)):
        put('post', x + a, d + b, 1.0, s, (.55, .40, .24), own='oasis')
        for k in range(8):
            for r, size, drop in ((1.6, 1.9, 0), (4.0, 1.8, .5), (6.2, 1.5, 2.0)): put('frond', x + a + r * math.cos(k * .79 + a), d + b + r * .8 * math.sin(k * .79 + a), size, .8, (.30, .57, .24), s - drop, own='oasis')
    x, y, d = SPOT['summit']
    stone = (.60, .60, .57); put('post', x, d, 13, 2.5, stone, own='summit'); put('post', x, d, 10.5, 5, stone, own='summit'); put('post', x, d, 7.4, 21, (.64, .63, .59), own='summit'); put('post', x, d, 8.2, 2, stone, 20.5, own='summit'); put('cone', x, d, 8.8, 9, (.27, .31, .36), 22, own='summit')
    put('mouth', x - 1, d - 7.2, 2.6, 8, (.16, .13, .12), 5, own='summit')
    for a, b, tall in ((-15, -3, 7), (15, -4, 9), (17, 5, 6)): put('box', x + a, d + b, 1.7, tall, stone, 0, a * .006, own='summit')

def seen_at(x, y, d):
    """a place -> its shares of the picture, and how far away along the way the eye looks"""
    dy, dz = np.asarray(y) - EYE[1], np.asarray(d) - EYE[2]; far = dz * C - dy * S; return .5 + x / far / (2 * UP * WIDE / HIGH), .5 - (dy * C + dz * S) / far / (2 * UP), far
def extent(name):
    """what a place takes in the picture"""
    box = [9., 9., -9., -9.]
    if name in CAVES: cx, cy, cd, cave = cave_at(name); u, v, far = seen_at(cx, cy, cd); r = cave['wide'] / far / (2 * UP * WIDE / HIGH); box = [u - r, seen_at(cx, cy + cave['high'], cd)[1], u + r, v]
    for kind, x, y, d, a, b, _, lean, own in THINGS:
        if own != name: continue
        for h in (0., b): u, v, far = seen_at(x + lean * h, y + h, d); r = a / far / (2 * UP * WIDE / HIGH) * (.4 if h and kind in ('cone', 'spike', 'needles') else 1); box = [min(box[0], u - r), min(box[1], v), max(box[2], u + r), max(box[3], v)]
    return box
def inside_net(x, d): return max(abs(ground(x + 2, d) - ground(x - 2, d)), abs(ground(x, d + 2) - ground(x, d - 2))) / 4
def growth():
    """trees and stones where they hide neither the path, nor the dragon on it, nor a place"""
    rng = np.random.default_rng(11); px, py, pd = spine(np.linspace(0, 1, 240)); lower, upper = seen_at(px, py, pd), seen_at(px, py + 12, pd); boxes = [extent(name) for name in NAMES]; grown = []
    for turn in range(16000):
        if len(grown) > 330: break
        x, d = (rng.normal(146, 26), rng.normal(258, 17)) if turn < 500 else (rng.uniform(-270, 300), rng.uniform(14, 430))
        if spot_of(SHORE, x, d) < 7 or min((px - x) ** 2 + (pd - d) ** 2) < 81 or any(math.hypot(x - a, d - b) < 6. for a, b in grown) or any(math.hypot(x - sx, d - sd - 5) < 24 for sx, _, sd in SPOT.values()): continue
        if inside_net(x, d) > 1.5: continue  # nothing grows on a cliff
        if turn > 500 and .5 + .5 * math.sin(x / 31 + 1.7 * math.sin(d / 37)) * math.cos(d / 26 - x / 71) < rng.uniform(.38, .62): continue  # groves and clearings
        zone = min(SPOT, key=lambda name: (d - SPOT[name][2]) ** 2 + (x - SPOT[name][0]) ** 2); needle = zone == 'snow' or (zone == 'forest' and rng.random() < .93) or (zone in ('summit') and rng.random() < .55); s = rng.uniform(11, 21) if needle else rng.uniform(3.8, 7.4)
        if zone == 'snow' and ground(x, d) > 72: continue
        if (zone == 'oasis' and rng.random() < .85) or (zone == 'four-stones' and rng.random() < .6): continue
        tall, half = (s, s * .36) if needle else (s * 2.2, s); y = ground(x, d); u, foot, far = seen_at(x, y, d); _, head, _ = seen_at(x, y + tall, d); r = half / far / (2 * UP * WIDE / HIGH)
        if ((lower[2] > far) & (np.abs(lower[0] - u) < r * 1.15) & (lower[1] > head) & (upper[1] < foot)).any(): continue
        if any(u + r > l and u - r < R and foot > t and head < b and far < 9999 for l, t, R, b in boxes): continue
        grown.append((x, d)); fir(x, d, s, SNOWY if zone == 'snow' else (.16, .36, .25)) if needle else leaf(x, d, s, (.30 + rng.uniform(-.04, .08), .50 + rng.uniform(-.05, .05), .20))
    for x, d, s, t in ((-14, 12, 5, 3), (4, 6, 3, 2), (150, 96, 9, 10), (166, 108, 5, 5), (118, 60, 6, 4), (226, 150, 7, 8), (-262, 28, 7, 5), (-276, 210, 12, 14), (-256, 226, 6, 6), (330, 330, 15, 20)): put('rock', x, d, s, t, (.50, .48, .44), foot=-1.)

def body(kind, qx, qy, qz, a, b):
    """about how far it is to a thing whose foot is at 0"""
    r = torch.sqrt(qx * qx + qz * qz); egg = lambda: torch.sqrt((qx / a) ** 2 + (qy / b) ** 2 + (qz / a) ** 2) - 1
    if kind in ('ball', 'frond'): return egg() * min(a, b) * .7
    if kind == 'crown': return (egg() * min(a, b) * .7 + (noise(qx / a * 2.6 + b, qy / a * 2.6 + qz / a * 2.1 + a) - .42) * a * .42 + (noise(qx * 1.4 + 3, qy * 1.4 + qz) - .5) * .5) * .75
    if kind == 'rock': return (egg() * min(a, b) * .7 + torch.abs(2 * noise(qx / a * 1.5 + a, qy / a * .9 + qz / a * .8 + 3) - 1) * a * .2 - a * .08) * .8
    if kind == 'dome': return torch.maximum(egg() * min(a, b) * .7, -qy)
    if kind in ('post', 'pond', 'disc'): return torch.maximum(r - a, (qy - b / 2).abs() - b / 2)
    if kind == 'needles': turn = torch.atan2(qz, qx); return (r - a * (1 - qy / b) * (.82 + .3 * noise(turn * 3.2 + b * 7, qy / b * 2 + a * 9))) * .6 + torch.where(qy < 0, -qy, 0.) * .4
    if kind == 'icicle': return torch.maximum((r - a * (qy / b).clamp(0, 1)) * .8, (qy - b / 2).abs() - b / 2)
    if kind == 'cone': return torch.maximum((r - a * (1 - qy / b)) * .8, -qy)
    if kind == 'spike': return torch.maximum(torch.maximum(r - a, (r - a * 3 * (1 - qy / b)) * .7), -qy - 1)
    if kind == 'box': wide = a * (1.08 - .34 * qy / b + .3 * noise(qx * 0 + a + b, qy / 3.1)); return torch.maximum(torch.maximum(qx.abs() - wide, qz.abs() - wide * .8), (qy - b / 2 + qx * .28).abs() - b / 2) * .8
    return torch.maximum((torch.sqrt((qx / a) ** 2 + (qy.clamp(min=0) / b) ** 2) - 1) * a, qz.abs() - 4.) * .8 + torch.where(qy < 0, 50., 0.)  # the mouth of a cave

NET = (2700, 1900); LAND = (-340., 340., -60., 440.)
def land_net(work): X, D = torch.meshgrid(torch.linspace(LAND[0], LAND[1], NET[0], device=GPU), torch.linspace(LAND[2], LAND[3], NET[1], device=GPU), indexing='ij'); return by_rows(work, X, D)
def land(x, d):
    u, v = (x - LAND[0]) / (LAND[1] - LAND[0]) * 2 - 1, (d - LAND[2]) / (LAND[3] - LAND[2]) * 2 - 1
    h = torch.nn.functional.grid_sample(GRID[None, None], torch.stack([v, u], -1)[None], align_corners=True, padding_mode='border')[0, 0]; return torch.where((u.abs() > 1) | (v.abs() > 1), torch.full_like(h, -8.), h)

def part_of(x, y, d, size):
    """the part of the picture round a place: slices of its rows and columns, or None"""
    u, v, away = [float(q) for q in seen_at(x, y, d)]; r = size / away / (2 * UP) * HIGH; x0, x1, y0, y1 = max(0, int(u * WIDE - r)), int(u * WIDE + r) + 2, max(0, int(v * HIGH - r)), int(v * HIGH + r) + 2
    return None if x1 <= x0 or y1 <= y0 or x0 >= WIDE or y0 >= HIGH else (slice(y0, y1), slice(x0, x1))
def look():
    v, u = torch.meshgrid((torch.arange(HIGH, device=GPU) + .5) / HIGH, (torch.arange(WIDE, device=GPU) + .5) / WIDE, indexing='ij'); b = (.5 - v) * 2 * UP
    rx, ry, rz = (u - .5) * 2 * UP * WIDE / HIGH, b * C - S, C + b * S; sea = torch.where(ry < -1e-4, -EYE[1] / ry.clamp(max=-1e-4), torch.full_like(ry, 1e6)); sea = torch.where(sea > SEA_ENDS, torch.full_like(sea, 1e6), sea)
    far, kind, t, done = sea.clone(), torch.where(sea < 1e5, 1, 0), torch.full_like(rx, 480.), torch.zeros_like(rx, dtype=torch.bool)  # 0 sky, 1 sea, 2 land, 3.. things
    for _ in range(900):
        x, y, d = rx * t, EYE[1] + ry * t, EYE[2] + rz * t; hit = ~done & (y < land(x, d)) & (t < sea); hit[hit.clone()] = ~hollow(x[hit], y[hit], d[hit]); far = torch.where(hit, t - .3, far); kind = torch.where(hit, 2, kind); done |= hit | (t > sea); t = t + .6
    for index, (what, x, y, d, a, b, _, lean, _) in enumerate(THINGS):
        if what == 'crown': y -= b * .1
        size = max(a, b * .5) * 1.5 + abs(lean) * b + 3; away = float(seen_at(x + lean * b / 2, y + b / 2, d)[2]); cut = part_of(x + lean * b / 2, y + b / 2, d, size)
        if cut is None: continue
        RX, RY, RZ = rx[cut], ry[cut], rz[cut]; s = torch.full_like(RX, away - size); free = torch.ones_like(RX, dtype=torch.bool); found = ~free
        for turn in range(70):
            if turn % 5 == 4 and not bool(free.any()): break
            qy = EYE[1] + RY * s - y; gap = body(what, RX * s - x - lean * qy, qy, EYE[2] + RZ * s - d, a, b); found |= free & (gap < .08); free &= (gap >= .08) & (s < away + size); s = torch.where(free, s + gap.clamp(min=.06), s)
        better = found & (s < far[cut]); far[cut] = torch.where(better, s, far[cut]); kind[cut] = torch.where(better, index + 3, kind[cut])
    return rx, ry, rz, far, kind

ZONES = [(-150, 90, 130, 70, (.47, .57, .31)), (10, 90, 80, 50, (.45, .55, .32)), (-80, 180, 90, 50, (.47, .52, .31)), (40, 200, 80, 60, (.44, .50, .33)), (146, 250, 44, 42, (.29, .40, .25)), (246, 244, 54, 56, (.90, .93, .96)),
         (100, 330, 90, 40, (.48, .52, .38)), (-30, 330, 60, 40, (.58, .57, .40)), (-176, 356, 76, 52, (.75, .63, .44)), (0, 405, 70, 40, (.50, .54, .42))]  # what covers the ground: x, d, half as wide, half as deep, colour
def rocks_of_caves(x, y, d, soil, steep):
    """the stone round every cave has its own colour; inside it gets dark, and light comes from the depth and lies on the ground before it. -> the colour, and how much of it shines by itself"""
    shines = torch.zeros_like(soil)
    for name in CAVES:
        cx, cy, cd, cave = cave_at(name); near = torch.exp(-(((x - cx) / 26) ** 2 + ((d - cd - 6) / 24) ** 2) ** 2); stone = on(cave['stone']) * (.74 + .5 * fbm(x / 5, y / 3.1))[..., None]; soil = soil + (stone - soil) * (near * step(.55, 1.1, steep))[..., None]
        back = (d - cd) / cave['deep']; there = inside(name, x, y, d - .6) | inside(name, x, y + .7, d - .6); soil = torch.where(there[..., None], stone * (.62 - .5 * back.clamp(0, 1))[..., None], soil)
        glow = on(cave['glow']); shines = shines + glow * ((there * step(.35, 1.05, back) * step(1.0, .1, (y - cy) / cave['high'])) * .8)[..., None]
        shines = shines + glow * (.22 * torch.exp(-(((x - cx) / 8) ** 2 + ((d - cd) / 9) ** 2)) * (steep < .8))[..., None]
    return soil, shines
def paint(rx, ry, rz, far, kind):
    x, y, d = rx * far, EYE[1] + ry * far, EYE[2] + rz * far; e = .5; nx, nd = (land(x + e, d) - land(x - e, d)) / (2 * e), (land(x, d + e) - land(x, d - e)) / (2 * e); normal = torch.stack([-nx, torch.ones_like(nx), -nd], -1)
    weights = [torch.exp(-(((x - px) / wide) ** 2 + ((d - pd) / deep) ** 2) * 1.6) + 1e-5 / (1 + ((x - px) ** 2 + (d - pd) ** 2) / 1e4) for px, pd, wide, deep, _ in ZONES]; whole = sum(weights); mixed = lambda under, over, share: under + (over - under) * share[..., None]
    soil = sum(w[..., None] * on(one[4]) for one, w in zip(ZONES, weights)) / whole[..., None] * (.84 + .3 * fbm(x / 9, d / 9))[..., None]; snowy, dry = weights[5] / whole, weights[8] / whole
    rock = mixed(on([.52, .45, .38]) * (.76 + .46 * fbm(x / 6, y / 3.4))[..., None], on([.72, .78, .87]), .5 * snowy); rock = mixed(rock, on([.68, .50, .35]) * (.8 + .4 * fbm(x / 40, y / 2.6))[..., None], dry); soil = mixed(soil, rock, step(.8, 1.35, torch.sqrt(nx ** 2 + nd ** 2)))
    soil = mixed(soil, on([.86, .77, .58]), step(4.6, 2.2, y) * step(1.1, .6, torch.sqrt(nx ** 2 + nd ** 2))); gap = by_rows(path_gap, x, d); trodden = step(4.3, 3.2, gap + 1.2 * (noise(x / 3, d / 3) - .5)) * step(1.5, .8, torch.sqrt(nx ** 2 + nd ** 2)); soil = mixed(soil * (1 - .3 * step(6.2, 4.4, gap) * (1 - trodden))[..., None], on([.78, .68, .50]), trodden)
    beside = by_rows(coast, x, d); sea = mixed(on([.20, .42, .54]).expand(*x.shape, 3), on([.36, .64, .65]), step(-34, 0, beside)); foam = step(-3.4, -1.2, land(x, d) + 1.6 * noise(x / 5, d / 5)) + step(.9, .0, (beside + 12 + 3 * noise(x / 9, d / 9)).abs()) * .45
    sea = mixed(sea, on([.96, .99, 1.]), (.8 * foam).clamp(0, 1)) + .05 * (fbm(x / 60, d / 22) - .5)[..., None]; dark = in_bay(x, y - 1, d - 6) & (d > 206) & (kind == 2); soil = torch.where(dark[..., None], on([.13, .17, .20]), soil); soil, shines = rocks_of_caves(x, y, d, soil, torch.sqrt(nx ** 2 + nd ** 2)); shines = shines * (kind == 2)[..., None]; sea = torch.where((((x - BAY[0]).abs() < BAY[1] + 1) & (d > 196) & (d < 250))[..., None], on([.13, .27, .33]), sea); colour = torch.where((kind == 2)[..., None], soil, sea); normal = torch.where((kind == 1)[..., None], on([0., 1., 0.]), normal)
    for index, (what, tx, ty, td, a, b, c, lean, _) in enumerate(THINGS):
        cut = part_of(tx + lean * b / 2, ty + b / 2, td, max(a, b * .5) * 1.5 + abs(lean) * b + 3); mine = kind[cut] == index + 3 if cut else None
        if cut is None or not bool(mine.any()): continue
        X, Y, D = x[cut][mine], y[cut][mine], d[cut][mine]; py = Y - ty; px, pd = X - tx - lean * py, D - td; near = [body(what, px + i, py + j, pd + k, a, b) for i, j, k in ((.2, 0, 0), (-.2, 0, 0), (0, .2, 0), (0, -.2, 0), (0, 0, .2), (0, 0, -.2))]
        normal[cut][mine] = torch.stack([near[0] - near[1], near[2] - near[3], near[4] - near[5]], -1) + 1e-6
        rough = (.62 + .76 * noise(X * 1.1, Y * 1.1 + td))[:, None] if what == 'crown' else (.78 + .44 * fbm(X / 2.6, Y / 2.6 + td))[:, None] if what in ('ball', 'rock', 'cone', 'box', 'needles') else 1.; colour[cut][mine] = on(c) * rough
    normal = normal / normal.norm(dim=-1, keepdim=True); sun = on([-.55, .72, -.42]); sun = sun / sun.norm(); light = (normal * sun).sum(-1).clamp(0, 1); shadow = torch.ones_like(light)
    for k in range(1, 50): s = k * 1.8; shadow = torch.where(land(x + sun[0] * s, d + sun[2] * s) > y + sun[1] * s + .9, 0., shadow)
    for tx, ty, td, a in SHADES:  # what stands throws a soft round shadow
        cut = part_of(tx + a, ty, td + a, a * 4)
        if cut: X, Y, D = x[cut], y[cut], d[cut]; shadow[cut] *= 1 - .5 * (kind[cut] <= 2) * torch.exp(-(((X - tx - a * .9) / (a * 1.1)) ** 2 + ((D - td - a * .7) / (a * .9)) ** 2) * 1.2) * ((Y - ty).abs() < 7)
    lit = colour * (on([.50, .55, .70]) + on([.66, .58, .42]) * (light * shadow)[..., None]) + shines; lit = mixed(lit, on([.86, .93, .95]), step(800., SEA_ENDS * .93, far))
    up = ((torch.arange(HIGH, device=GPU) / HIGH) / .085).clamp(0, 1)[:, None].expand(HIGH, WIDE); lit = torch.where((kind == 0)[..., None], mixed(on([.55, .76, .90]).expand(*x.shape, 3), on([.86, .93, .95]), up), lit); return (lit.clamp(0, 1) * 255).byte().cpu().numpy()

HEAD = """// Made by scripts/build-island.py: the path over the adventure's island and its places (public/art/deep/island.webp, island.json).
// Metres. The eye is at [0, 0, away] and looks along -z. unit: what the picture shows in the plane z = 0. up: which way is up there, for the eye looks down a little.
// path: from the beach to the summit, a step every `step` metres. places: at: the foot of a place; box: what it takes of the picture (shares); stand: so far along the
// path (metres) one stands beside it; out: the other side of it, 1 right, -1 left.
"""
def write(painting):
    """the files of the game, from the painting and the form that was kept"""
    import cv2
    deep = ROOT / 'public' / 'art' / 'deep'; Image.open(painting).convert('RGB').save(deep / 'island.webp', quality=80, method=6)
    columns, rows = 224, 126; far = np.load(REVIEW / 'form.npz')['far'].clip(0, SEA_ENDS)
    far = cv2.erode(far, np.ones((3, 3), np.uint8))  # the edge of a thing belongs to the thing
    far = np.array([[far[min(HIGH - 1, round(r / rows * HIGH)), min(WIDE - 1, round(c / columns * WIDE))] for c in range(columns + 1)] for r in range(rows + 1)])
    (deep / 'island.json').write_text(json.dumps(dict(columns=columns, rows=rows, scale=16, far=base64.b64encode((far * 16).round().astype('<u2').tobytes()).decode())))
    def at(x, y, d): dy, dz = y - EYE[1], d - EYE[2]; return [round(float(x), 1), round(float(dy * C + dz * S), 1), round(float(AWAY - (dz * C - dy * S)), 1)]
    fine = np.linspace(0, 1, 4000); x, y, d = spine(fine); long = np.concatenate([[0], np.cumsum(np.sqrt(np.diff(x) ** 2 + np.diff(y) ** 2 + np.diff(d) ** 2))]); every = 4.; count = int(long[-1] // every); t = np.interp(np.arange(count + 1) * every, long, fine); x, y, d = spine(t)
    y = land(on(x)[None], on(d)[None])[0].cpu().numpy(); path = [at(*one) for one in zip(x, y, d)]
    where = {name: dict(at=at(*SPOT[name]), box=[round(float(v), 4) for v in extent(name)], stand=round(float(np.interp(share_at(*BESIDE[name]), fine, long)), 1), out=-1 if BESIDE[name][0] > SPOT[name][0] else 1) for i, name in enumerate(NAMES)}
    one = json.dumps(dict(unit=[round(2 * UP * AWAY * WIDE / HIGH, 1), round(2 * UP * AWAY, 1)], away=AWAY, up=[0, round(C, 4), round(S, 4)], step=every, path=path, places=where), separators=(',', ':')).replace('"places":', '\n"places":').replace('},"', '},\n"')
    (ROOT / 'src' / 'data' / 'island.js').write_text(HEAD + 'export const ISLAND = ' + one + ';\n', encoding='utf8'); print(count, 'steps,', round(float(long[-1])), 'm;', *[f'{f.name} {f.stat().st_size // 1024} K' for f in deep.glob('island*')])

if __name__ == '__main__':
    REVIEW.mkdir(parents=True, exist_ok=True); GRID = land_net(height); GROUND, SHORE = GRID.cpu().numpy(), land_net(coast).cpu().numpy(); places()
    if '--write' in sys.argv: write(sys.argv[sys.argv.index('--write') + 1]); sys.exit()
    growth(); seen = look(); Image.fromarray(paint(*seen)).save(REVIEW / 'guide.png')
    px, py, pd = spine(np.linspace(0, 1, 200)); u, v, far = seen_at(px, py + 2.5, pd); there = seen[3].cpu().numpy()[(v * HIGH).astype(int).clip(0, HIGH - 1), (u * WIDE).astype(int).clip(0, WIDE - 1)]; hidden = np.nonzero(there < far - 9)[0] / 199
    print('hidden parts of the path:', [round(float(one), 2) for one in hidden]); print({name: [round(v, 2) for v in extent(name)] for name in NAMES})
    np.savez_compressed(REVIEW / 'form.npz', far=seen[3].cpu().numpy(), kind=seen[4].cpu().numpy())
