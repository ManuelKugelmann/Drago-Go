"""One place of the adventure as a landscape: its map of squares (src/data/islands.js) becomes a hillside seen from low in front: ground that hangs together is a terrace,
the river runs down over steps, what blocks the way is a cliff, a tree or water, and only so high that it hides no spot behind it. Nothing in it looks like squares.
This works out its form as a picture that an image model paints over, and how far away every spot of it is.

  <python with torch> -u -X utf8 scripts/build-place.py four-stones                      devlog/review/places/four-stones/guide.png, plan.png and form.npz
  <python with torch> -u -X utf8 scripts/build-place.py four-stones --write <painting>   public/art/deep/place-four-stones.webp, .json and its part of src/data/landscapes.js
                                                                                        (then scripts/light-place.py, if the place is known there: it lights the same painting)
Metres: x to the right, y up from the sea, d away from the child.
"""
import base64, importlib.util, json, math, re, subprocess, sys
from collections import deque
from pathlib import Path
import numpy as np, torch
from PIL import Image, ImageDraw

ROOT = Path(__file__).parent.parent
spec = importlib.util.spec_from_file_location('build_island', Path(__file__).with_name('build-island.py')); island = importlib.util.module_from_spec(spec); spec.loader.exec_module(island)
noise, fbm, step, on, GPU = island.noise, island.fbm, island.step, island.on, island.GPU

NAME = sys.argv[1]; TALL = NAME == 'summit'  # a way of 43 rows up a mountain: a tall picture, seen from far away, so that its upper half is not seen from below
WIDE, HIGH = (1920, 4032) if TALL else (3072, 2304)  # over the summit there is sky for the stars at the end of the story
CELL, ROW = 6., 6.9          # how wide a square is, and how far one row lies behind the other
RISE, STEP_UP = 2. if TALL else 1.45, 2.6    # so much higher lies every row than the one before it; and a terrace above the one it is entered from
DOWN, AWAY = math.radians(20), 900. if TALL else 250.  # how steeply the eye looks down, and how far away the middle of the picture is
UP = .16423 if TALL else .1935  # half of what it sees upright, for one metre of the way it looks
C, S = math.cos(DOWN), math.sin(DOWN)
SEA_ENDS, NEAREST = AWAY + (360 if TALL else 220), AWAY - (190 if TALL else 120)  # so far away the sea lies in the haze and the sky begins
LOW = 1.6                    # the lowest row lies so high above the sea

import time; T0 = time.time()
def said(what): print(round(time.time() - T0), 's', what)
def level(name):
    """the place's data, read by node: it is a module of the game"""
    code = "Promise.all([import('./src/data/islands.js'), import('./src/data/abilities.js')]).then(([{ ISLANDS, FINALE }, { ABILITIES }]) => console.log(JSON.stringify([...ISLANDS, FINALE].map((one) => ({ ...one, wet: one.powers.map(({ needs }) => ABILITIES[needs].ground === 'river') })))))"
    said = subprocess.run(['node', '-e', code], capture_output=True, text=True, encoding='utf8', cwd=ROOT).stdout
    return next(one for one in json.loads(said) if one['id'] == name)

DATA = level(NAME); ROWS = DATA['rows']; H, W = len(ROWS), max(map(len, ROWS)); SEED = sum(map(ord, NAME)) % 97
THEME = DATA.get('theme') or 'meadow'; CAVE, WOOD, SNOW, SAND_SEA = [THEME == name for name in ('cave', 'forest', 'snow', 'desert')]
REVIEW = ROOT / 'devlog' / 'review' / 'places' / NAME
sign = lambda c, r: ROWS[r][c] if 0 <= r < H and 0 <= c < W else '~'
WAY = lambda one: one not in '~TR='        # one stands there, or a thing does
FORDS = {at for at, wet in zip([(c, r) for r in range(H) for c in range(W) if sign(c, r) == 'P'], DATA['wet']) if wet}  # a dragon freezes the water there, or finds the way through it
def across(c, r): return sign(c, r) == 'B' or (c, r) in FORDS  # one gets over the river there
def wild(c, r):
    """sea of the map that is land in the picture: the mountain's foot behind the place, and here and there at its sides; nobody walks there"""
    if sign(c, r) != '~' or r > H * .72: return False
    if CAVE and r < 1: return r > -2
    if WOOD: return r < H - 1  # no island: the wood goes on all round
    if r < 1 or (r < H * .3 and 1 < c < W - 2 and not any(WAY(sign(c + a, r + 1)) and WAY(sign(c + a, r - 1)) for a in (0,))): return True
    return (c < 1 or c > W - 2) and math.sin(r * .9 + (3 if c < 1 else 0) + SEED) > .1
KIND = {'~': 0, '=': 1, 'B': 1, 'T': 2, 'R': 3}  # 4: ground, 2: what is wild, too

def swing(c, r, sin=math.sin):
    """on a long way the terraces swing up and down; what lies there swings with them, the water, too"""
    if not TALL: return 0.
    foot = (H - 1 - r) / 7; foot = foot.clamp(0, 1) if torch.is_tensor(foot) else min(1., max(0., foot))  # not at the shore: it would dip into the sea
    return 5.5 * foot * sin(c * .36 + r * .23 + .5)
def bent(c, r):
    """the middle of a square in the landscape: x, d. Pushed aside, so that rows are no rows"""
    a = math.sin(c * 1.3 + r * 2.1 + SEED) + math.sin(c * .5 - r * .9 + 2 * SEED); b = math.sin(c * 1.9 - r * 1.1 + 3 * SEED) + math.sin(c * .43 + r * .7 + SEED)
    return (c - (W - 1) / 2) * CELL + .6 * a + 2.6 * math.sin(r * .55 + SEED) + 1.1 * math.sin(r * 1.23), (H - 1 - r) * ROW + .5 * b + 2. * math.sin(c * .45 + SEED) + swing(c, r)
CELLS = [(c, r, 2 if wild(c, r) else 1 if (c, r) in FORDS else KIND.get(sign(c, r), 4)) for r in range(-4, H + 3) for c in range(-4, W + 4)]
SPOTS = [bent(c, r) for c, r, _ in CELLS]
CALM = {'oasis': (12, 6, .22)}.get(NAME)  # from this row up to that one the land hardly rises: a pond with banks lies there, not a gorge
FAR_BACK = (H - 1) * ROW; MIDDLE = (0., LOW + RISE * (H - 1) / 2 + (12. if TALL else -2.6 if CALM else 2.), FAR_BACK / 2 + (11.5 if TALL else 7.5)); EYE = (0., MIDDLE[1] + AWAY * S, MIDDLE[2] - AWAY * C)

def terraces():
    """what hangs together is a terrace; one that is entered from below lies higher than the one before it -> how much higher every square lies"""
    of, count = {}, 0
    for r in range(H):
        for c in range(W):
            if (c, r) in of or sign(c, r) not in '.,@': continue
            todo = deque([(c, r)]); of[c, r] = count
            while todo:
                x, y = todo.popleft()
                for to in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if sign(*to) in '.,@' and to not in of: of[to] = count; todo.append(to)
            count += 1
    lift = [0.] * count
    for turn in range(count + 2):  # until all are in their order
        before = list(lift)
        for r in range(H):
            for c in range(W):
                if sign(c, r) in '~TR=.,@': continue
                north, south, east, west = [of.get(at) for at in ((c, r - 1), (c, r + 1), (c + 1, r), (c - 1, r))]
                if north is not None and south is not None and north != south: lift[north] = max(lift[north], lift[south] + (STEP_UP if not across(c, r) else .9))
                elif sign(c, r) == 'B' and east is not None and west is not None and east != west: lift[east] = lift[west] = max(lift[east], lift[west])
    assert lift == before, 'the terraces climb over one another in a ring'
    up = {at: lift[n] for at, n in of.items()}
    for r in range(H):  # a thing stands as high as what lies round it; a way up in the middle of both
        for c in range(W):
            if WAY(sign(c, r)) and (c, r) not in up:
                near = [up[at] for at in ((c, r - 1), (c, r + 1), (c + 1, r), (c - 1, r)) if at in of]; up[c, r] = (max(near) + min(near)) / 2 if near else None
    for c, r in [at for at, height in up.items() if height is None]:  # with nothing but water and a bridge beside it: as high as the bridge
        up[c, r] = max([up[at] for at in ((c, r - 1), (c, r + 1), (c + 1, r), (c - 1, r)) if up.get(at) is not None], default=0.); print('alone in the water:', sign(c, r), (c, r), round(up[c, r], 2))
    ups = dict(up)
    for r in range(-4, H + 3):  # what blocks the way belongs to the terrace behind it: the cliff is its lower edge
        for c in range(-4, W + 4):
            if (c, r) in up: continue
            behind = [ups[c, k] for k in range(r - 1, max(-1, r - 4), -1) if (c, k) in ups][:1]; beside = [ups[c + a, r + b] for a in (-1, 0, 1) for b in (-1, 0, 1) if (c + a, r + b) in ups]
            up[c, r] = behind[0] if behind else max(beside) if beside else (max(lift) if r < H * .3 else sum(lift) / max(1, count) * .6)
    return up
LIFT = terraces()
def rise(d):
    if not CALM: return LOW + RISE * d / ROW
    low, high = ((H - 1 - r) * ROW for r in CALM[:2]); within = d.clamp(low, high) if torch.is_tensor(d) else min(high, max(low, d)); return LOW + RISE * (d - (1 - CALM[2]) * (within - low)) / ROW
def stands_at(c, r): return rise(bent(c, r)[1]) + LIFT[c, r]
def calm(c, r): return stands_at(c, r) - RISE / ROW * swing(c, r)  # without the swing

def reaches():
    """the river in calm reaches, with a fall between two rows where it is narrow -> [(from here on up, d, how high its water stands)], from the lowest to the highest"""
    rows = {r: [c for c in range(W) if sign(c, r) == '=' or across(c, r)] for r in range(H)}; rows = {r: cells for r, cells in rows.items() if cells}; out, low, long_ = [], None, 0
    for r in sorted(rows, reverse=True):
        narrow = len(rows[r]) == 1 and len(rows.get(r + 1, [0])) == 1
        if low is None or r + 1 not in rows or (narrow and long_ >= 2):  # a pond further up has a height of its own
            banks = [calm(c + a, r) for c in rows[r] for a in (-1, 1) if (c + a, r) in LIFT and WAY(sign(c + a, r)) and (c + a, r) not in FORDS] or [calm(c, r) for c in rows[r] if (c, r) in FORDS] or [rise(bent(rows[r][0], r)[1])]
            front = [calm(c, r + 1) + .35 for c in rows[r] if (c, r + 1) in LIFT and WAY(sign(c, r + 1)) and not across(c, r + 1)]  # nor does it stand far above the bank before it
            out.append(((H - 1 - r - .5) * ROW, min([min(banks) - .55, *front]))); low, long_ = r, 0
        long_ += 1
    return out
REACHES = reaches()

def shares(x, d):
    """how much of a point belongs to sea, river, trees and what is wild, rocks, ground; and how high the squares round it lie"""
    x, d = x + 1.5 * (noise(x / 2.6 + SEED, d / 2.6) - .5), d + 1.5 * (noise(x / 2.6 + 7, d / 2.6 + SEED) - .5); sums = [torch.zeros_like(x) + 1e-6 for _ in range(5)]; high, whole = torch.zeros_like(x), torch.zeros_like(x) + 1e-9
    for (c, r, kind), (px, pd) in zip(CELLS, SPOTS):
        near = (x - px).abs().lt(10) & (d - pd).abs().lt(11)
        if near.any():
            gone = ((x[near] - px) / CELL) ** 2 + ((d[near] - pd) / ROW) ** 2; sums[kind][near] += torch.exp(-gone / (2 * .36 ** 2))
            if kind not in (0, 1): w = torch.exp(-gone / (2 * .21 ** 2)); high[near] += w * LIFT[c, r]; whole[near] += w
    all_ = torch.stack(sums, -1); return all_ / all_.sum(-1, keepdim=True), high / whole
def worked_out():
    """the land as a net: how high it lies, how high the water, and what is there"""
    X, D = torch.meshgrid(torch.linspace(*LAND[:2], NET[0], device=GPU), torch.linspace(*LAND[2:], NET[1], device=GPU), indexing='ij'); part, lifted = shares(X, D); sea, river, trees, rocks, ground = part.unbind(-1)
    outside = step(0., 5., torch.maximum(-(X - SPOTS[0][0]), torch.maximum(X - SPOTS[-1][0], torch.maximum(-(D + 3 * ROW), D - (H + 2) * ROW)))); sea = torch.maximum(sea, outside)
    crags = 1 - (2 * fbm(X / 5 + 2, D / 5) - 1).abs(); ridges = 1 - (2 * fbm(X / 15 + 3, D / 19 + SEED) - 1).abs(); fine = 1 - (2 * fbm(X / 6 + 1, D / 8) - 1).abs()
    h = rise(D) + lifted + .5 * (fbm(X / 9, D / 9 + SEED) - .5) + (rocks + trees) * (.3 + 1.5 * (fbm(X / 4 + 3, D / 4) - .4)) * (1 - ground)
    coast = step(.64, .40, sea + .16 * (crags - .6) + .22 * (noise(X / 11 + SEED, D / 11) - .5)); front = step(3.2 * ROW, .6 * ROW, D) * (0 if CAVE else 1); beach = step(.96, .30, sea + .10 * (noise(X / 8, D / 8 + 3) - .5))
    dunes = 1.2 + 3.4 * (1 - (2 * fbm(X / 26 + .5 * torch.sin(D / 17), D / 11 + SEED) - 1).abs()) ** 2 if SAND_SEA else -5.
    cliff = coast ** .45 * (1 - front) + (.72 * beach + .28 * coast) * front; h = dunes + (h - dunes) * cliff  # low in front it is a beach, further up a cliff
    level_ = torch.full_like(h, REACHES[0][1] if REACHES else -20.); wave = 1.2 * (noise(X / 3 + 11, D / 9) - .5)
    for (_, below), (start, above) in zip(REACHES, REACHES[1:]): level_ = level_ + (above - below) * step(-.5, .5, D + wave - start)
    if TALL: level_ = level_ + RISE / ROW * swing(X / CELL + (W - 1) / 2, H - 1 - D / ROW, torch.sin)
    narrow = river + .16 * (noise(X / 7 + 4, D / 5) - .5); bed = step(.46, .62, narrow); h = h + (torch.minimum(h, level_ - .9) - h) * bed
    water = torch.where(narrow > .34, level_, torch.full_like(h, -20.)); water = torch.where(sea > (.5 if not SAND_SEA else .7), torch.full_like(h, -20.), water)
    if CAVE: global BEHIND; BEHIND = beyond_openings(h, X, D); return torch.maximum(h, cave_wall(X, D)), water, part
    back = step((H - .9) * ROW, (H + 2.5) * ROW, D + 2.5 * (crags - .5) - 4 * (part[..., 2] > .5) * (D > (H * .7) * ROW))
    for ax, ad, top, wide, long_, bend in BEYOND:  # the mountain behind the place
        top = top * {'forest': .62, 'desert': .7, 'snow': 1.1}.get(THEME, 1)
        u, v = (X - ax) / wide, (D - ad) / long_; gone = torch.sqrt((u + bend * v) ** 2 + v ** 2); hill = top * ((1 - gone).clamp(-.4, 1) * (.55 + .62 * ridges) + .30 * (fine - .6) * (1 - gone).clamp(0, 1)); h = torch.maximum(h, torch.where(gone < 1.35, hill * back - 5 * (1 - back), torch.full_like(h, -9.)))
    return h, water, part
# a cave: its lake is the sea, a wall of rock stands round it, and through openings one sees bright caverns behind: x, foot, half as wide, height, light
OPENINGS = {'sea': [(-36, 29, 13, 14, (1., .86, .62)), (26, 30, 19, 17, (.72, .93, 1.))], 'cavern': [(10, 31, 16, 17, (1., .88, .66)), (-50, 28, 9, 12, (.70, .93, .86))], 'crystal': [(-4, 30, 22, 16, (.80, .84, 1.)), (50, 28, 9, 12, (.95, .80, .98))]}.get(NAME, [])
def cave_wall(X, D):
    """how high the rock stands round a cave, in ledges"""
    over = torch.maximum(D - (FAR_BACK + 10), X.abs() - 47 - .20 * D.clamp(min=0)) + 7 * (fbm(X / 9 + 2, D / 9 + SEED) - .5) + 8 * (noise(X / 17 + SEED, D / 17) - .5); up = over.clamp(min=0) * 5
    return torch.where(over > 0, up + 3.4 * torch.sin(up / 4.6) + 5 * (fbm(X / 4, D / 4) - .5), torch.full_like(up, -9.))
def through(x, y, d):
    """is this in one of the openings of the wall"""
    out = torch.zeros_like(x, dtype=torch.bool)
    for ax, foot, wide, high, _ in OPENINGS: out |= (((x - ax) / wide).abs() ** 2.4 + ((y - foot).clamp(min=0) / high) ** 2.4 + .5 * (fbm(x / 5 + ax, y / 5) - .5) < 1) & (y > foot - 3)
    return out & (d > FAR_BACK + 2)
def beyond_openings(ground, X, D):
    """the ground of the caverns behind: ledges and towers of rock in the light"""
    h = ground
    for ax, foot, wide, _, _ in OPENINGS: far = step(5, 14, D - FAR_BACK); h = torch.where((X - ax).abs() < wide * 1.7, h * (1 - far) + far * (foot - 1.5 + .05 * (D - FAR_BACK) + 1.6 * fbm(X / 5, D / 7) + 44 * (fbm(X / 9 + ax, D / 13) - .52).clamp(min=0) * step(26, 48, D - FAR_BACK)), h)
    return h
NET = (2600, 2600); LAND = (-170., 170., -34., FAR_BACK + 200 if TALL else 340.)
# x, d, height, half as wide, half as long, how much it leans
BEYOND = [(-46, FAR_BACK + 46, 40, 74, 58, .3), (4, FAR_BACK + 84, 36, 66, 66, -.2), (54, FAR_BACK + 50, 34, 66, 52, -.35), (-104, FAR_BACK + 66, 22, 46, 44, .2), (112, FAR_BACK + 74, 18, 50, 46, .1)]
if TALL: BEYOND = [(-62, FAR_BACK + 120, 100, 60, 50, .3), (58, FAR_BACK + 130, 95, 70, 50, -.25), (6, FAR_BACK + 150, 82, 90, 46, .1)]  # one stands on the mountain: only its neighbours look over the rim
def of_net(net, x, d):
    u, v = (x - LAND[0]) / (LAND[1] - LAND[0]) * 2 - 1, (d - LAND[2]) / (LAND[3] - LAND[2]) * 2 - 1
    return torch.nn.functional.grid_sample(net[None, None], torch.stack([v, u], -1)[None], align_corners=True, padding_mode='border')[0, 0]
def height_at(x, d):
    """on the processor: asked for thousands of single spots"""
    i, j = [min(n - 1.001, max(0., (q - a) / (b - a) * (n - 1))) for q, a, b, n in ((x, *LAND[:2], NET[0]), (d, *LAND[2:], NET[1]))]; k, l = int(i), int(j); f, g = i - k, j - l
    return float((HEIGHTS[k, l] * (1 - f) + HEIGHTS[k + 1, l] * f) * (1 - g) + (HEIGHTS[k, l + 1] * (1 - f) + HEIGHTS[k + 1, l + 1] * f) * g)

def seen_at(x, y, d):
    """a place -> its shares of the picture, and how far away along the way the eye looks"""
    dy, dz = np.asarray(y) - EYE[1], np.asarray(d) - EYE[2]; far = dz * C - dy * S; return .5 + np.asarray(x) / far / (2 * UP * WIDE / HIGH), .5 - (dy * C + dz * S) / far / (2 * UP), far

# ---- what grows and stands there
THINGS, SHADES = [], []  # kind, x, y, d, size, height, colour, lean
def put(kind, x, d, a, b, colour, up=0., lean=0., foot=None): THINGS.append((kind, float(x), (height_at(x, d) if foot is None else foot) + up, float(d), float(a), float(b), colour, lean))
def shade(x, d, r): SHADES.append((x, height_at(x, d), d, r))
RNG = np.random.default_rng(SEED)
def leaf_tree(x, d, tall, c=(.27, .46, .20), clumps=13):
    shade(x, d, tall * .42); broad = RNG.uniform(.34, .46) * tall; tilt = RNG.uniform(-.06, .06)
    put('post', x, d, tall * .045, tall * .55, (.36, .29, .21), -.2, tilt)
    for k in range(clumps): turn, out, up = RNG.uniform(0, 6.28), RNG.uniform(.1, .74) * broad, RNG.uniform(.42, .92) * tall; size = RNG.uniform(.13, .24) * tall * (1.2 - .5 * up / tall); tone = .72 + .42 * up / tall + RNG.uniform(-.06, .06); put('crown', x + out * math.cos(turn) + tilt * up, d + out * .8 * math.sin(turn), size, size * RNG.uniform(.6, .85), tuple(v * tone for v in c), up)
def bush(x, d, size, c=(.30, .47, .22)):
    shade(x, d, size * .8)
    for k in range(5): turn = k * 1.26 + RNG.uniform(0, 1); s = size * RNG.uniform(.36, .52); put('crown', x + size * .45 * math.cos(turn), d + size * .4 * math.sin(turn), s, s * .8, tuple(v * RNG.uniform(.85, 1.12) for v in c), size * RNG.uniform(.2, .5))
def rock(x, d, size, tall, c=(.55, .52, .47)):
    shade(x, d, size); tone = RNG.uniform(.88, 1.1)
    put('rock', x, d, size, tall, tuple(v * tone for v in c), -.12 * tall)
def room_up(c, r):
    """how high something may stand on this square, so that it does not hide the feet of what stands behind it"""
    x, d = bent(c, r); best = 13.
    for k in range(1, 7):
        for side in (0, -1, 1):
            if WAY(sign(c + side, r - k)): bx, bd = bent(c + side, r - k); best = min(best, ((bd - d) * S + (stands_at(c + side, r - k) - stands_at(c, r)) * C) / C - (.9 if side == 0 else 1.4))
    return best
def spikes(x, d, tall, many=4, c=(.50, .46, .43)):
    shade(x, d, tall * .3)
    for k in range(many): turn = k * 2.4 + RNG.uniform(0, 1); out = .16 * tall * k ** .6; up = tall * (1 - .17 * k) * RNG.uniform(.8, 1.05); tone = RNG.uniform(.86, 1.1); put('cone', x + out * math.cos(turn), d + out * math.sin(turn), up * RNG.uniform(.13, .20), up, tuple(v * tone for v in c), -.2, RNG.uniform(-.06, .06))
def crystals(x, d, tall):
    c = ((.47, .67, .80), (.62, .54, .78), (.50, .74, .71))[int(RNG.integers(3))]; shade(x, d, tall * .4)
    for k in range(5): turn = k * 1.26 + RNG.uniform(0, .8); up = tall * (1 if k == 0 else RNG.uniform(.35, .75)); out = 0 if k == 0 else tall * .2; put('crystal', x + out * math.cos(turn), d + out * math.sin(turn), up * .13, up, tuple(min(1, v * RNG.uniform(.9, 1.15)) for v in c), -.2, .34 * math.cos(turn) * (k > 0))
def hung():
    """what hangs from the roof of a cave: nearer ones lower and darker, a frame for the picture"""
    for k in range(46):
        u = RNG.uniform(-.01, 1.01); near = RNG.random() < .3; far = RNG.uniform(200, 240) if near else RNG.uniform(290, 322); low = RNG.uniform(.01, .075) * (1.5 if near else 1) * (.4 + 1.3 * abs(u - .5) * 2); b = (.5 - low) * 2 * UP; x = (u - .5) * 2 * UP * WIDE / HIGH * far
        long_ = RNG.uniform(12, 26); put('drop', x, EYE[2] + far * (C + b * S), long_ * RNG.uniform(.09, .15), long_, (.24, .23, .27) if near else (.40, .37, .38), 0, 0, EYE[1] + far * (b * C - S))
def grown():
    def wood(x, d, most):  # what blocks the way there, never the same twice
        if CAVE:
            if NAME == 'crystal' and RNG.random() < .5: return crystals(x, d, min(most, RNG.uniform(3, 6.5)))
            if d > FAR_BACK + 2 and RNG.random() < .22: return put('post', x, d, RNG.uniform(1.1, 2.3), 64, (.46, .43, .41), -1, RNG.uniform(-.03, .03), rise(FAR_BACK) - 2)  # a column up to the roof
            if RNG.random() < .55: spikes(x, d, max(1.1, min(most, RNG.uniform(1.8, 5) if RNG.random() < .7 else RNG.uniform(6, 11))), int(RNG.integers(2, 6)))
            return rock(x + RNG.uniform(-2, 2), d + RNG.uniform(-1.5, .4), RNG.uniform(.9, 2.2), min(max(.9, most), RNG.uniform(1, 2.6)))
        if SAND_SEA:
            if most > 5 and RNG.random() < .7: palm(x, d, min(most, RNG.uniform(7, 11)))
            elif RNG.random() < .6: rock(x + RNG.uniform(-2, 2), d + RNG.uniform(-1.5, .6), RNG.uniform(1.2, 3), min(max(1., most), RNG.uniform(1.2, 4)), STONE)
            return
        if SNOW or (WOOD and RNG.random() < .45):
            if most > 5: fir(x + RNG.uniform(-1.6, 1.6), d + RNG.uniform(-1.2, 1.6), min(most, RNG.uniform(8, 15)))
            elif most > 2: fir(x + RNG.uniform(-1.6, 1.6), d, min(most, RNG.uniform(2.4, 4.5)))
        elif most > 6: leaf_tree(x + RNG.uniform(-1.6, 1.6), d + RNG.uniform(-1.2, 1.6), min(most, RNG.uniform(7.5, 13)))
        kinds = RNG.random()
        if most > 2 and kinds < .7 and not SNOW: bush(x + RNG.uniform(-2.2, 2.2), d + RNG.uniform(-1.5, 1), min(most, RNG.uniform(1.4, 2.7)))
        if kinds > .45: rock(x + RNG.uniform(-2, 2), d + RNG.uniform(-1.8, .4), RNG.uniform(.8, 2.), min(max(.9, most), RNG.uniform(.9, 2.4)))
        if most <= 2 and kinds < .5 and not SNOW: bush(x + RNG.uniform(-2, 2), d + RNG.uniform(-.6, .8), min(1.5, max(.7, most)))
    for c, r, kind in CELLS:
        one = sign(c, r); x, d = bent(c, r)
        if one == 'R': most = room_up(c, r); rock(x, d, 2.3, min(most, 3.6)); rock(x + 2, d - 1.2, 1.2, 1.3); rock(x - 1.9, d - 1, 1., 1.)
        elif kind == 2 and height_at(x, d) > 1 and r > -3: wood(x, d, room_up(c, r))
        if not (0 <= r < H and 0 <= c < W and WAY(one) and one != 'B'): continue
        grown_, shaded_ = len(THINGS), len(SHADES)
        for a, b in ((-1, 0), (1, 0), (0, -1), (0, 1)):  # small growth at the rim of the ground, never where one walks
            if WAY(sign(c + a, r + b)) or RNG.random() < .6: continue
            ox, od = bent(c + a, r + b); t = RNG.uniform(.38, .47); px, pd = x + (ox - x) * t + RNG.uniform(-2, 2) * abs(b), d + (od - d) * t + RNG.uniform(-2, 2) * abs(a)
            if (SNOW or SAND_SEA) and RNG.random() < .6: continue
            if CAVE and RNG.random() < .55: (crystals if NAME == 'crystal' and RNG.random() < .5 else spikes)(px, pd, RNG.uniform(.8, 1.7))
            elif RNG.random() < .3: rock(px, pd, RNG.uniform(.4, .9), RNG.uniform(.4, .9))
            else:
                for k in range(int(RNG.integers(2, 5))): put('cone', px + RNG.uniform(-.8, .8), pd + RNG.uniform(-.5, .5), .10, RNG.uniform(.6, 1.5), (.40, .52, .25), 0, RNG.uniform(-.3, .3))
        if (c, r) in FORDS: del THINGS[grown_:], SHADES[shaded_:]  # nothing grows in the water
    if CAVE: return hung()
    planted = []
    for k in range(5200):  # woods on the slopes behind
        if len(planted) > {'forest': 150, 'desert': 0}.get(THEME, 90): break
        x, d = RNG.uniform(-120, 130), RNG.uniform(FAR_BACK + 4, FAR_BACK + 60); y = height_at(x, d)
        if y < 5 or y > 21 or max(abs(height_at(x + 2, d) - y), abs(height_at(x, d + 2) - y)) > 2.2 or any(math.hypot(x - a, d - b) < 4.2 for a, b in planted) or math.sin(x / 9 + SEED) + math.sin(d / 7 + x / 15) < -.1: continue
        planted.append((x, d)); leaf_tree(x, d, RNG.uniform(5.5, 9.5), (.30, .45, .25), 6) if not SNOW and RNG.random() < .55 else fir(x, d, RNG.uniform(8, 13))
    for x, d, s, t in ((-64, 8, 4.5, 4), (-57, 1, 2.2, 1.8), (62, 20, 5, 6), (69, 28, 2.6, 2.4), (59, 3, 2, 1.4), (-74, 66, 6, 8), (78, 88, 5, 7)): put('rock', x, d, s, t, (.52, .50, .46), 0, 0, -.8)
def palm(x, d, tall):
    shade(x, d, tall * .3); lean = RNG.uniform(-.16, .16); put('post', x, d, tall * .035, tall * .86, (.50, .38, .26), -.2, lean)
    for k in range(11): turn = k * .57 + RNG.uniform(0, .3); aside = math.cos(turn); put('cone', x + lean * tall * .86, d + .12 * tall * math.sin(turn), tall * .055, tall * RNG.uniform(.16, .26), tuple(v * RNG.uniform(.8, 1.2) for v in (.36, .50, .26)), tall * .82, 1.9 * aside)
    for k in range(5): turn = k * 1.26; put('crown', x + lean * tall * .86 + tall * .26 * math.cos(turn), d + tall * .2 * math.sin(turn), tall * .13, tall * .05, tuple(v * RNG.uniform(.75, 1.05) for v in (.34, .47, .25)), tall * .82)
    for k in range(3): put('crown', x + RNG.uniform(-2, 2), d - RNG.uniform(0, 1.2), RNG.uniform(.5, .9), RNG.uniform(.5, .9), (.42, .52, .28), .3)
def fir(x, d, tall, c=(.17, .35, .25)):
    shade(x, d, tall * .22); thin = RNG.uniform(.8, 1.15); put('post', x, d, tall * .03, tall * .25, (.35, .25, .18), -.2)
    for k in range(4): put('needles', x, d, tall * (.25 - .054 * k) * thin, tall * .38, tuple(v * (.84 + .09 * k) for v in c), tall * (.10 + .19 * k))

def trodden():
    """the ways the feet have worn: a few trunks with branches to everything on a terrace, no corners -> lines of points"""
    import heapq
    ground = lambda at: sign(*at) in '.,@'; goals = [(c, r) for r in range(H) for c in range(W) if WAY(sign(c, r)) and sign(c, r) not in '.,X']; worn, lines = set(), []
    start = next(at for at in goals if sign(*at) == '@') if any(sign(*at) == '@' for at in goals) else goals[-1]; done, waits = {start}, [at for at in goals if at != start]
    for goal in sorted(waits, key=lambda at: abs(at[0] - start[0]) + abs(at[1] - start[1])):
        best, back, todo = {goal: 0.}, {goal: None}, [(0., goal)]; found = None  # from the thing to the nearest way there is
        while todo:
            far, at = heapq.heappop(todo)
            if far > best[at]: continue
            if at != goal and (at in worn or at in done): found = at; break
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    to = (at[0] + a, at[1] + b)
                    if to == at or not (WAY(sign(*to)) and (ground(to) or to in done or sign(*to) in 'DGBP')): continue
                    if a and b and not (WAY(sign(at[0] + a, at[1])) and WAY(sign(at[0], at[1] + b))): continue
                    cost = far + math.hypot(a, b) * (1. + .25 * math.sin(to[0] * 2.3 + to[1] * 1.7))
                    if cost < best.get(to, 1e9): best[to] = cost; back[to] = at; heapq.heappush(todo, (cost, to))
        done.add(goal)
        if found is None: continue
        line = []
        while found is not None: line.append(found); found = back[found]
        worn |= {at for at in line if ground(at)}; points = np.array([bent(*at) for at in line])
        for _ in range(3): points[1:-1] = points[1:-1] * .4 + (points[:-2] + points[2:]) * .3  # it runs in bends, not round corners
        if lines:  # it begins on the way it leaves
            known = np.concatenate(lines); nearest = known[np.argmin(((known - points[0]) ** 2).sum(1))]
            if math.dist(nearest, points[0]) < 1.6 * ROW: points[0] = nearest
        t = np.linspace(0, len(points) - 1, 30 * len(points)); line = np.stack([np.interp(t, np.arange(len(points)), points[:, k]) for k in (0, 1)], 1)
        for _ in range(420): line[1:-1] = line[1:-1] * .4 + (line[:-2] + line[2:]) * .3
        along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line, axis=0).T))]); beside = np.gradient(line, axis=0)[:, ::-1] * (1, -1); beside /= np.linalg.norm(beside, axis=1, keepdims=True) + 1e-9
        away = np.clip(np.minimum(along, along[-1] - along) / 7, 0, 1); lines.append(line + beside * (away * 1.3 * np.sin(along / 4.3 + len(lines) * 2.1))[:, None])
    return lines
def way_gap():
    """metres to the nearest worn way, as a net"""
    import cv2
    clear = np.ones(NET, np.uint8); at = lambda q, a, b, n: np.clip(np.round((q - a) / (b - a) * (n - 1)), 0, n - 1).astype(int)
    for line in trodden(): clear[at(line[:, 0], *LAND[:2], NET[0]), at(line[:, 1], *LAND[2:], NET[1])] = 0
    apart = [(LAND[1] - LAND[0]) / NET[0], (LAND[3] - LAND[2]) / NET[1]]; return on(cv2.distanceTransform(clear, cv2.DIST_L2, 5) * (sum(apart) / 2))

# ---- the picture
def part_of(x, y, d, size):
    """the part of the picture round a thing: slices of its rows and columns, or None"""
    u, v, away = [float(q) for q in seen_at(x, y, d)]; r = size / away / (2 * UP) * HIGH; x0, x1, y0, y1 = max(0, int(u * WIDE - r)), int(u * WIDE + r) + 2, max(0, int(v * HIGH - r)), int(v * HIGH + r) + 2
    return None if x1 <= x0 or y1 <= y0 or x0 >= WIDE or y0 >= HIGH else (slice(y0, y1), slice(x0, x1))
def body(kind, qx, qy, qz, a, b):
    """about how far it is to a thing whose foot is at 0; a, b: its size and height, for many things at once"""
    r = torch.sqrt(qx * qx + qz * qz); egg = lambda: (torch.sqrt((qx / a) ** 2 + (qy / b) ** 2 + (qz / a) ** 2) - 1) * torch.minimum(a, b) * .7
    if kind == 'crown': return (egg() + (noise(qx / a * 2.6 + b, qy / a * 2.6 + qz / a * 2.1 + a) - .42) * a * .42 + (noise(qx * 1.4 + 3, qy * 1.4 + qz) - .5) * .5 * (a / 2).clamp(max=1)) * .75
    if kind == 'rock': return (egg() + torch.abs(2 * noise(qx / a * 1.5 + a, qy / a * .9 + qz / a * .8 + 3) - 1) * a * .2 - a * .08) * .8
    if kind == 'post': return torch.maximum(r - a, (qy - b / 2).abs() - b / 2)
    if kind == 'drop': return torch.maximum(torch.maximum((r - a * (.10 + .90 * (qy / b).clamp(0, 1) ** 1.3) * (.7 + .6 * noise(qy * .9 + a * 9, a * 5))) * .6, qy - b), -qy)
    if kind == 'crystal': ring = torch.maximum(qx.abs(), torch.maximum((qx * .5 + qz * .866).abs(), (qx * .5 - qz * .866).abs())); return torch.maximum(torch.maximum(ring - a, qy + ring * 1.3 - b) * .8, -qy)
    if kind == 'needles': turn = torch.atan2(qz, qx); return (r - a * (1 - qy / b) * (.82 + .3 * noise(turn * 3.2 + b * 7, qy / b * 2 + a * 9))) * .6 + torch.where(qy < 0, -qy, 0.) * .4
    return torch.maximum((r - a * (1 - qy / b)) * .8, -qy)  # a cone
def extent(what, x, y, d, a, b, lean):
    """the middle of a thing, how far it reaches, and how far away it is"""
    size = max(a, b * (1. if what in ('crown', 'rock') else .5)) * 1.3 + abs(lean) * b + .4; mx, my = x + lean * b / 2, y if what in ('crown', 'rock') else y + b / 2; return mx, my, size, float(seen_at(mx, my, d)[2])
def things_seen(rx, ry, rz, far, kind):
    """marches to all things, many of the same kind and about the same size in one go"""
    groups = {}
    for index, (what, x, y, d, a, b, _, lean) in enumerate(THINGS):
        mx, my, size, away = extent(what, x, y, d, a, b, lean); u, v, _ = [float(q) for q in seen_at(mx, my, d)]; half = size / away / (2 * UP) * HIGH; side = next(n for n in (16, 32, 64, 128, 256, 512, 1024) if n >= 2 * half or n == 1024)
        px, py = round(u * WIDE - side / 2), round(v * HIGH - side / 2)
        if px < WIDE and py < HIGH and px + side > 0 and py + side > 0: groups.setdefault((what, side), []).append((index, px, py, x, y, d, a, b, lean, size, away))
    for (what, side), members in groups.items():
        many = max(1, min(256, 3 * 1024 * 1024 // side ** 2)); rows, columns = torch.meshgrid(torch.arange(side, device=GPU), torch.arange(side, device=GPU), indexing='ij')
        for part in (members[i:i + many] for i in range(0, len(members), many)):
            table = on([one[3:] for one in part]); x, y, d, a, b, lean, size, away = [q[:, None, None] for q in table.unbind(1)]; at = torch.tensor([one[:3] for one in part], device=GPU)[:, :, None, None]
            i, j = rows + at[:, 2], columns + at[:, 1]; inside = (i >= 0) & (i < HIGH) & (j >= 0) & (j < WIDE); i, j = i.clamp(0, HIGH - 1), j.clamp(0, WIDE - 1); RX, RY, RZ, limit = rx[i, j], ry[i, j], rz[i, j], far[i, j]
            s = (away - size).expand(RX.shape).clone(); free = inside & (s < limit); found = torch.zeros_like(free)
            for turn in range(46):
                qy = EYE[1] + RY * s - y; gap = body(what, RX * s - x - lean * qy, qy, EYE[2] + RZ * s - d, a, b); found |= free & (gap < .03); free &= (gap >= .03) & (s < away + size); s = torch.where(free, s + gap.clamp(min=.025), s)
                if turn % 12 == 11 and not bool(free.any()): break
            found &= s < limit
            for n in range(len(part)):  # one after the other: they stand before one another
                y0, x0 = int(at[n, 2, 0, 0]), int(at[n, 1, 0, 0]); a0, b0, a1, b1 = max(0, y0), max(0, x0), min(HIGH, y0 + side), min(WIDE, x0 + side); cut, own = (slice(a0, a1), slice(b0, b1)), (n, slice(a0 - y0, a1 - y0), slice(b0 - x0, b1 - x0))
                better = found[own] & (s[own] < far[cut]); far[cut] = torch.where(better, s[own], far[cut]); kind[cut] = torch.where(better, part[n][0] + 4, kind[cut])
def look():
    v, u = torch.meshgrid((torch.arange(HIGH, device=GPU) + .5) / HIGH, (torch.arange(WIDE, device=GPU) + .5) / WIDE, indexing='ij'); b = (.5 - v) * 2 * UP
    rx, ry, rz = (u - .5) * 2 * UP * WIDE / HIGH, b * C - S, C + b * S; sea = torch.where(ry < -1e-4, -EYE[1] / ry.clamp(max=-1e-4), torch.full_like(ry, 1e6)); sea = torch.where(sea > SEA_ENDS, torch.full_like(sea, 1e6), sea)
    far, kind = sea.clone().flatten(), torch.where(sea < 1e5, 1, 0).flatten()  # 0 sky, 1 sea, 2 land, 3 river, 4.. things
    left = torch.arange(far.numel(), device=GPU); X, Y, Z, ends = rx.flatten(), ry.flatten(), rz.flatten(), sea.flatten(); FINE = .4
    def under(which, t):
        at = (X[which] * t)[None], (EYE[2] + Z[which] * t)[None]; y = EYE[1] + Y[which] * t; high = of_net(GRID, *at)[0]
        if CAVE: high = torch.where(through(at[0][0], y, at[1][0]), of_net(BEHIND, *at)[0], high)
        return y < torch.maximum(high, of_net(WATER, *at)[0])
    for turn in range(int((SEA_ENDS + 90 - NEAREST) / FINE)):  # only those that have met nothing yet go on
        t = NEAREST + turn * FINE; hit = under(left, t)
        if hit.any():
            there = left[hit]; low, high = torch.full((len(there),), t - FINE, device=GPU), torch.full((len(there),), t, device=GPU)
            for _ in range(6): middle = (low + high) / 2; inside = under(there, middle); high = torch.where(inside, middle, high); low = torch.where(inside, low, middle)
            near = low < ends[there]; there, at = there[near], low[near]; far[there] = at; x, d = (X[there] * high[near])[None], (EYE[2] + Z[there] * high[near])[None]; kind[there] = torch.where(of_net(WATER, x, d)[0] > of_net(GRID, x, d)[0], 3, 2)
        if turn % 8 == 0 or hit.any(): left = left[~hit & (ends[left] > t)]
        if not len(left): break
    far, kind = far.view(HIGH, WIDE), kind.view(HIGH, WIDE); said('land seen')
    things_seen(rx, ry, rz, far, kind)
    return rx, ry, rz, far, kind

# ground, sandy squares, rock, patches, worn ways, shallow and deep water
GRASS, SAND, STONE, PATCH, TROD, SHALLOW, DEEP = {
    'meadow': ([.46, .55, .30], [.84, .75, .56], [.58, .52, .44], [.36, .48, .24], [.76, .66, .47], [.36, .64, .65], [.20, .42, .54]),
    'cave': ([.50, .46, .41], [.72, .64, .50], [.44, .41, .41], [.38, .43, .33], [.66, .59, .49], [.24, .58, .58], [.07, .22, .29]),
    'forest': ([.38, .46, .27], [.62, .55, .38], [.47, .46, .42], [.28, .38, .21], [.58, .48, .35], [.30, .50, .46], [.14, .29, .31]),
    'snow': ([.88, .91, .95], [.76, .85, .92], [.51, .52, .57], [.80, .86, .93], [.71, .68, .66], [.47, .68, .77], [.17, .34, .48]),
    'desert': ([.85, .71, .49], [.52, .58, .32], [.70, .49, .36], [.79, .63, .41], [.72, .57, .39], [.36, .64, .62], [.18, .43, .48])}[THEME]
def paint(rx, ry, rz, far, kind):
    x, y, d = rx * far, EYE[1] + ry * far, EYE[2] + rz * far; e = .25; high = lambda a, b: of_net(GRID, a, b); nx, nd = (high(x + e, d) - high(x - e, d)) / (2 * e), (high(x, d + e) - high(x, d - e)) / (2 * e); steep = torch.sqrt(nx ** 2 + nd ** 2); normal = torch.stack([-nx, torch.ones_like(nx), -nd], -1)
    mixed = lambda under, over, share: under + (over - under) * share[..., None]; many = lambda c: on(c).expand(*x.shape, 3); sandy = torch.zeros_like(x)
    for r in range(H):  # the sandy squares: a beach in front, dry earth further up
        for c in range(W):
            if sign(c, r) == ',': px, pd = bent(c, r); near = ((x - px).abs() < 9) & ((d - pd).abs() < 9) & (kind == 2); sandy[near] += torch.exp(-((x[near] - px) ** 2 + (d[near] - pd) ** 2) / (2 * 2.9 ** 2))
    soil = many(GRASS) * (.78 + .42 * fbm(x / 7, d / 7))[..., None]; soil = mixed(soil, many(PATCH), (.8 if CAVE else .5) * step(.5, .7, fbm(x / 3 + 4, d / 3))); soil = mixed(soil, many(SAND), step(.62, .95, sandy + .5 * (noise(x / 1.7, d / 1.7) - .5)) * (.35 + .65 * step(3.4 * ROW, .5 * ROW, d)))
    gap = GAPS_AT(x, d); trail = step(1.45, .7, gap + .7 * (noise(x / 1.6, d / 1.6) - .5) + 1.3 * (noise(x / 5 + 7, d / 5) - .5)) * step(4.2, 2.6, steep); soil = mixed(soil * (1 - .14 * step(2.3, 1.3, gap))[..., None], on(TROD) * ((.96 + .08 * noise(x * .7, d * .7)) if SNOW else (.9 + .2 * noise(x * 1.3, d * 1.3)))[..., None], trail)  # in snow without a pattern: it was painted as running water
    rocky = on(STONE) * (.70 + .52 * fbm(x / 3.4, y / 1.7))[..., None]; soil = mixed(soil, rocky, step(.75, 1.25, steep) * (1 - trail)); soil = mixed(soil, many(SAND) * .96, step(1.6, .5, y) * step(1.2, .7, steep))
    shore = -of_net(COAST, x, d); sea = mixed(many(DEEP), many(SHALLOW), step(14 if CAVE else 26, 1, shore)); sea = mixed(sea, many([.96, .99, 1.]), (.25 if CAVE else .8) * step(1.6, .3, (shore + .9 * noise(x / 3, d / 3)).abs())) + .05 * (fbm(x / 40, d / 12) - .5)[..., None]
    fall = ((of_net(WATER, x, d + .3) - of_net(WATER, x, d - .3)) / .6).clamp(0, 9); flow = many(SHALLOW) * (.86 + .28 * noise(x * .9, d / 2.4))[..., None]; flow = mixed(flow, many([.93, .97, .98]), step(.35, 1.3, fall) * (.6 + .4 * noise(x * 2.4, y * .5)))
    colour = torch.where((kind == 1)[..., None], sea, torch.where((kind == 3)[..., None], flow, soil)); normal = torch.where(((kind == 1) | (kind == 3))[..., None], on([0., 1., 0.]), normal)
    table, tones = on([one[1:6] + one[7:] for one in THINGS]), on([one[6] for one in THINGS])
    for what in {one[0] for one in THINGS}:
        mine = torch.isin(kind, torch.tensor([i + 4 for i, one in enumerate(THINGS) if one[0] == what], device=GPU)); own = kind[mine] - 4; tx, ty, td, a, b, lean = table[own].unbind(1); X, Y, D = x[mine], y[mine], d[mine]; py = Y - ty; px, pd = X - tx - lean * py, D - td; e = .06
        near = [body(what, px + i, py + j, pd + k, a, b) for i, j, k in ((e, 0, 0), (-e, 0, 0), (0, e, 0), (0, -e, 0), (0, 0, e), (0, 0, -e))]; normal[mine] = torch.stack([near[0] - near[1], near[2] - near[3], near[4] - near[5]], -1) + 1e-6
        rough = (.66 + .68 * noise(X * 2.3, Y * 2.3 + td))[:, None] if what == 'crown' else (.78 + .44 * fbm(X / 1.1, Y / 1.1 + td))[:, None]; colour[mine] = tones[own] * rough
    normal = normal / normal.norm(dim=-1, keepdim=True)
    if SNOW: colour = mixed(colour, many([.92, .95, .98]), step(.25, .55, normal[..., 1] + .3 * (noise(x / 1.3, d / 1.3 + y) - .5)) * (kind >= 4) * .92)  # snow lies on what stands there
    sun = on([-.55, .72, -.42]); sun = sun / sun.norm(); light = (normal * sun).sum(-1).clamp(0, 1); shadow = torch.ones_like(light)
    for k in range(1, 50): s = k * .5; shadow = torch.where(high(x + sun[0] * s, d + sun[2] * s) > y + sun[1] * s + .25, 0., shadow)
    for tx, ty, td, a in SHADES:  # what stands throws a soft round shadow
        cut = part_of(tx + a, ty, td + a, a * 4)
        if cut: X, Y, D = x[cut], y[cut], d[cut]; shadow[cut] *= 1 - .6 * (kind[cut] <= 3) * torch.exp(-(((X - tx - a * .8) / (a * 1.1)) ** 2 + ((D - td - a * .6) / (a * .9)) ** 2) * 1.2) * ((Y - ty).abs() < 4)
    if CAVE: return cave_light(x, y, d, far, kind, colour, normal, light)
    lit = colour * (on([.50, .55, .70]) + on([.66, .58, .42]) * (light * shadow)[..., None]); lit = mixed(lit, on([.86, .93, .95]), .92 * step(AWAY + (120 if TALL else 20), SEA_ENDS - 14, far))
    up = ((torch.arange(HIGH, device=GPU) / HIGH) / .12).clamp(0, 1)[:, None].expand(HIGH, WIDE); lit = torch.where((kind == 0)[..., None], mixed(many([.55, .76, .90]), on([.86, .93, .95]), up), lit); return (lit.clamp(0, 1) * 255).byte().cpu().numpy()

def cave_light(x, y, d, far, kind, colour, normal, light):
    """a cave is lit through its openings: warm or cool light that falls in, and little from above"""
    lit = colour * (on([.56, .59, .67]) + on([.52, .50, .45]) * light[..., None]); mist = torch.zeros_like(colour); lit = lit * (1 - .45 * step(26, 74, y) * (kind == 2))[..., None]
    for ax, foot, wide, high, glow in OPENINGS:
        to = torch.stack([ax - x, foot + high * .45 - y, FAR_BACK + 6 - d], -1); gone = to.norm(dim=-1); facing = ((normal * to).sum(-1) / gone).clamp(0, 1) * .8 + .2; lit = lit + colour * on(glow) * (1.5 * facing / (1 + (gone / (wide * 2.3)) ** 2))[..., None]
        near = ((x - ax).abs() < wide * 1.7)[..., None]; mist = torch.where(near, on(glow) * .98, mist)
    behind = ((d > FAR_BACK + 26) & through(x, y, d)) | (kind == 0); share = torch.where(kind == 0, 1., step(6, 62, d - FAR_BACK) * .86 + .06) * behind; lit = lit * (1 - share)[..., None] + mist * share[..., None]
    return (lit.clamp(0, 1) * 255).byte().cpu().numpy()
def river_bank(c, r):
    """how high the planks of a bridge lie: as the ground at both its ends"""
    return max(stands_at(*at) for at in ((c, r - 1), (c, r + 1), (c - 1, r), (c + 1, r)) if sign(*at) in '.,@') + .1
def ford(x, d):
    """how high one stands in shallow water, or on its ice"""
    return float(of_net(WATER, on([[x]]), on([[d]]))[0, 0]) + .15
def spots():
    """where one stands: a square -> metres, or None"""
    return [[(lambda x, d: (x, ford(x, d) if (c, r) in FORDS else river_bank(c, r) if sign(c, r) == 'B' else height_at(x, d), d))(*bent(c, r)) if WAY(sign(c, r)) else None for c in range(W)] for r in range(H)]
def plan(picture):
    """the squares on the picture, to look at: every spot with its sign, a box as large as a dragon and a finger there"""
    im = Image.fromarray(picture).copy(); pen = ImageDraw.Draw(im); there = far_.cpu().numpy(); hidden = []
    for r, row in enumerate(spots()):
        for c, at in enumerate(row):
            if not at: continue
            u, v, far = [float(q) for q in seen_at(*at)]; k = 1 / far / (2 * UP) * HIGH; px, py = u * WIDE, v * HIGH; one = sign(c, r); pen.ellipse([px - 2.2 * k, py - .8 * k, px + 2.2 * k, py + .8 * k], outline=(255, 255, 255) if one in '.,' else (255, 60, 40), width=3)
            if one not in '.,': pen.rectangle([px - 2.6 * k, py - 5 * k, px + 2.6 * k, py], outline=(255, 60, 40), width=4); pen.text((px - 10, py - 5 * k - 24), one, fill=(255, 0, 0), font_size=44)
            _, foot, _ = seen_at(at[0], at[1] + .8, at[2]); gone = there[min(HIGH - 1, max(0, int(foot * HIGH))), min(WIDE - 1, max(0, int(px)))] < far - 2.5
            if gone: hidden.append((c, r, one))
    im.save(REVIEW / 'plan.png'); print('spots whose feet are hidden:', hidden)

def write(painting):
    """the files of the game, from the painting and the form that was kept"""
    import cv2
    deep = ROOT / 'public' / 'art' / 'deep'; Image.open(painting).convert('RGB').save(deep / f'place-{NAME}.webp', quality=80, method=6); columns, rows = (132, 256) if TALL else (224, 168); SCALE = 32 if TALL else 64
    form = np.load(REVIEW / 'form.npz'); sky = 0 if CAVE else round(float(np.median((form['kind'][:, WIDE // 3:WIDE * 2 // 3] != 0).argmax(0))) / HIGH, 3)  # from the top down to where the land begins
    far = form['far'].clip(0, SEA_ENDS); far = cv2.erode(far, np.ones((3, 3), np.uint8)); far = np.array([[far[min(HIGH - 1, round(r / rows * HIGH)), min(WIDE - 1, round(c / columns * WIDE))] for c in range(columns + 1)] for r in range(rows + 1)])
    (deep / f'place-{NAME}.json').write_text(json.dumps(dict(columns=columns, rows=rows, scale=SCALE, far=base64.b64encode((far * SCALE).round().clip(0, 65535).astype('<u2').tobytes()).decode())))
    def at(x, y, d): dy, dz = y - EYE[1], d - EYE[2]; return [round(float(x), 2), round(float(dy * C + dz * S), 2), round(float(AWAY - (dz * C - dy * S)), 2)]
    one = dict(unit=[round(2 * UP * AWAY * WIDE / HIGH, 2), round(2 * UP * AWAY, 2)], away=AWAY, cell=CELL, up=[0, round(C, 4), round(S, 4)], sky=sky, spots=[[at(*spot) if spot else None for spot in row] for row in spots()])
    data = ROOT / 'src' / 'data' / 'landscapes.js'; known = dict(re.findall(r"^    '([\w-]+)': (\{.*\}),$", data.read_text(encoding='utf8'), re.M)) if data.exists() else {}; known[NAME] = json.dumps(one, separators=(',', ':'))
    data.write_text(HEAD + 'export const LANDSCAPES = {\n' + ''.join(f"    '{key}': {value},\n" for key, value in known.items()) + '};\n', encoding='utf8'); print(*[f'{f.name} {f.stat().st_size // 1024} K' for f in deep.glob(f'place-{NAME}*')])
HEAD = """// Made by scripts/build-place.py: the places of the adventure as painted landscapes (public/art/deep/place-<id>.webp, .json), and where in them one stands.
// Metres. The eye is at [0, 0, away] and looks along -z. unit: what the picture shows in the plane z = 0. cell: how wide a square of the level (islands.js) is.
// up: which way is up there, for the eye looks down a little. sky: share of the picture's height that is sky, in its middle. spots: [row][column] of the level -> where the ground is there, null where nobody stands.
"""

if __name__ == '__main__':
    REVIEW.mkdir(parents=True, exist_ok=True); GRID, WATER, PART = worked_out(); HEIGHTS = GRID.cpu().numpy()
    COAST = (GRID > -.2).float(); import cv2  # how far from the shore: metres, more than 0 on land
    flat = COAST.cpu().numpy().astype(np.uint8); far_out = cv2.distanceTransform(flat, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - flat, cv2.DIST_L2, 5); COAST = on(far_out * (LAND[1] - LAND[0]) / NET[0])
    if '--write' in sys.argv: write(sys.argv[sys.argv.index('--write') + 1]); sys.exit()
    NEAR = way_gap(); GAPS_AT = lambda x, d: of_net(NEAR, x + 1.1 * (noise(x / 5 + 5, d / 5) - .5), d + 1.1 * (noise(x / 5, d / 5 + 9) - .5))
    said('form'); grown(); said(f'{len(THINGS)} things'); seen = look(); said('seen'); far_ = seen[3]; picture = paint(*seen); Image.fromarray(picture).save(REVIEW / 'guide.png'); np.savez_compressed(REVIEW / 'form.npz', far=seen[3].cpu().numpy(), kind=seen[4].cpu().numpy()); plan(picture); print(len(THINGS), 'things')
