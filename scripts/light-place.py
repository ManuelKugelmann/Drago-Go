"""Light for the painting of an adventure place, by code. In a cave what falls through its windows reaches the near ground, the shade is cool instead of
grey, moss lies in patches, and the water shines back on the rock over it. Under the sky the sun lies in patches on the land, warm in the light and cool in the shade,
and the distance fades into the air. Everywhere the ways run out where they end, narrower and under the ground from beside them.
Only colours change; every stone, way and shore stays where build-place.py put it.

python -X utf8 scripts/light-place.py <place> <painting> public/art/deep/place-<place>.webp
<painting> is the one build-place.py --write was given: always light that one, never the lit picture again. Needs torch (the CPU is enough), because it asks build-place.py for the ways.
"""
import base64, importlib.util, json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from tone import to_lab, to_rgb

name, source, out = sys.argv[1:4]; ROOT = Path(__file__).parent.parent
spec = importlib.util.spec_from_file_location('place', ROOT / 'scripts' / 'build-place.py'); place = importlib.util.module_from_spec(spec); sys.argv = [sys.argv[0], name]; spec.loader.exec_module(place)
# water: how high it lies; shafts: light on the ground from a (x, depth) at the window to b near the eye, so wide at both ends (metres); beams: the same light seen in the air,
# in shares of the picture; moss: how much of it
PLACES = {
    'sea': dict(water=[-14.4, -4.35], moss=.6, shafts=[dict(a=(-25, 62), b=(-6, -58), wide=(9, 21), colour=(1.18, 1.03, .86), gain=.55, seed=3), dict(a=(20, 68), b=(34, -45), wide=(12, 13), colour=(.96, 1.08, 1.14), gain=.42, seed=5)],
                beams=[((.275, .14), (.42, .76), (.06, .17), (1, .87, .62), .17), ((.68, .1), (.80, .72), (.08, .15), (.72, .92, 1), .13)]),
    'crystal': dict(water=[-14.4, -4.0, 3.2], moss=1, shafts=[dict(a=(14, 74), b=(-8, -60), wide=(13, 26), colour=(1.08, 1.07, .98), gain=.5, seed=3)], beams=[((.63, .1), (.45, .78), (.09, .2), (.8, .95, 1), .09)]),
    'cavern': dict(water=[-14.3, -9.6, -4.3], moss=1, shafts=[dict(a=(9, 64), b=(-8, -62), wide=(11, 27), colour=(1.2, 1.03, .76), gain=.62, seed=3), dict(a=(-44, 58), b=(-40, -20), wide=(6, 10), colour=(1.1, 1.05, .85), gain=.35, seed=5)],
                   beams=[((.58, .12), (.43, .80), (.075, .2), (1, .87, .58), .2)]),
    # under the sky. sun: how large its patches on the ground are (metres), how much of the ground lies in it, and its seed; day, dusk: how the light and
    # the shade change what they fall on; air: colour of the distance, from where to where, how much; pale: how much of its colour the land loses; caps: snow on the cliffs
    'forest': dict(water=[-14.4], sun=(17, .06, 4), day=(.27, .19, .06), dusk=(-.11, -.05, .06), air=((.80, .88, .88), 18, 70, .42)),
    'four-stones': dict(water=[-15.9], sun=(22, .02, 44), day=(.27, .19, .06), dusk=(-.11, -.05, .06), air=((.80, .89, .95), 25, 90, .34)),
    'snow': dict(water=[-15.2], sun=(24, .0, 8), day=(.09, .05, -.02), dusk=(-.19, -.11, .01), air=((.84, .91, .97), 25, 90, .38), caps=1),
    'oasis': dict(water=[-15.2], sun=(30, .2, 6), day=(.15, .12, .07), dusk=(-.20, -.18, -.03), air=((.86, .88, .90), 15, 80, .45), pale=.3),
}
P = PLACES[name]

def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def soft(x, s): return cv2.GaussianBlur(np.float32(x), (0, 0), s)
def noise(x, z, scale, seed):
    grid = np.random.default_rng(seed).uniform(-1, 1, (512, 512)).astype(np.float32)
    return cv2.remap(grid, np.float32(x / scale + 256), np.float32(z / scale + 256), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def cloudy(x, z, scale, seed, n=4): return sum(noise(x + 17 * i, z + 31 * i, scale / 2 ** i, seed + i) * .5 ** i for i in range(n)) / 1.5
def along(lum, mask, r=5, e=1e-3):
    """the mask with its rim laid on the edges of the painting"""
    b = lambda q: cv2.blur(q, (2 * r + 1, 2 * r + 1)); mi, mp = b(lum), b(mask); a = (b(lum * mask) - mi * mp) / (b(lum * lum) - mi * mi + e)
    return np.clip(b(a) * lum + b(mp - a * mi), 0, 1)

# ---- the painting and what stands where in it; what is soft is worked out at half its size
net = json.loads((ROOT / f'public/art/deep/place-{name}.json').read_text()); size = Image.open(ROOT / f'public/art/deep/place-{name}.webp').size; W, H = size[0] // 2, size[1] // 2
C = np.asarray(Image.open(source).convert('RGB').resize(size, Image.LANCZOS)).astype(np.float32) / 255; C = cv2.bilateralFilter(C, 7, .055, 2.5)  # its fine grain would grow with the light
far = np.frombuffer(base64.b64decode(net['far']), '<u2').astype(np.float32).reshape(net['rows'] + 1, net['columns'] + 1) / net.get('scale', 1); AWAY, TALL = place.AWAY, 2 * place.UP * place.AWAY
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u, v = (xx + .5) / W, (yy + .5) / H; f = cv2.remap(far, u * net['columns'], v * net['rows'], cv2.INTER_LINEAR)
X, Y, Z = (u - .5) * TALL * W / H * f / AWAY, (.5 - v) * TALL * f / AWAY, AWAY - f; high = Y * place.C + Z * place.S; D = Y * place.S - Z * place.C  # metres from the middle of the picture: aside, up, into it
steep = np.abs(np.gradient(cv2.blur(high, (7, 7)), axis=0)) / (np.abs(np.gradient(cv2.blur(D, (7, 7)), axis=0)) + 1e-3)
big = lambda q: cv2.resize(np.float32(q), size, interpolation=cv2.INTER_LINEAR)

small = cv2.resize(C, (W, H), interpolation=cv2.INTER_AREA); lum = small @ np.float32([.3, .59, .11]); hsv = cv2.cvtColor(small, cv2.COLOR_RGB2HSV); hue, full, value = hsv[..., 0], hsv[..., 1], hsv[..., 2]
blue = soft((hue > 158) & (hue < 215) & (full > .3), 5); foam = smooth(.12, .4, soft((hue > 140) & (hue < 215) & ((full > .3) | (value > .62)), 7))

# ---- the ways: how far it is to one, and their free ends
FINE = .1; lines = [line - (0, place.MIDDLE[2]) for line in place.trodden()]; clear = np.ones((2600, 1800), np.uint8); on_net = lambda q: ((q - (-90, -130)) / FINE)
for line in lines: cv2.polylines(clear, [np.round(on_net(line)).astype(np.int32).reshape(-1, 1, 2)], False, 0)
def to_way(net): at = on_net(np.stack([X, D], -1)).astype(np.float32); return cv2.remap(net, at[..., 0], at[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=99)
gap = to_way(cv2.distanceTransform(clear, cv2.DIST_L2, 5) * FINE); level = steep < .5; way = soft(1 - smooth(1.0, 1.5, gap), 1) * level
def run_out(C):
    """where a way ends it gets narrower, and the ground from beside it lies over what is left"""
    ends = [(k, side) for k, line in enumerate(lines) for side in (0, -1) if all(np.hypot(*(other - line[side]).T).min() > 2.2 for i, other in enumerate(lines) if i != k)]
    for k, side in ends:
        line = lines[k] if side == 0 else lines[k][::-1]; s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line, axis=0).T))]); part = line[s < 9]; s = s[s < 9]
        near = np.hypot(X - line[0][0], D - line[0][1]) < 9; y, x = np.nonzero(near & (gap < 4))
        if len(y) < 40 or level[y, x].mean() < .5 or blue[y, x].mean() > .3: continue  # it ends in the water or out of sight
        y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; bx, bd = X[y0:y1, x0:x1], D[y0:y1, x0:x1]
        q = np.hypot(bx[..., None] - part[:, 0], bd[..., None] - part[:, 1]); i = q.argmin(-1); left, aside = s[i], q.min(-1) + .35 * noise(bx, bd, 1.1, 7 + k)
        left = left - np.where(i == 0, aside, 0); keep = 1 - smooth(.8, 1.25, aside / np.maximum(.05, smooth(-.3, 5.2, left)))  # so much of it stays
        gone = (1 - smooth(2.1, 2.7, q.min(-1))) * (1 - keep) * (left < 6) * level[y0:y1, x0:x1]
        gone = cv2.resize(soft(gone, .8), ((x1 - x0) * 2, (y1 - y0) * 2), interpolation=cv2.INTER_LINEAR); h, w = gone.shape; Y0, X0 = 2 * y0, 2 * x0; m = gone > .03; best = (9, None)
        for dy in range(-160, 161, 16):  # the calmest piece of ground near by without a way, a thing or water in it
            for dx in range(-420, 421, 20):
                a, b = Y0 + dy, X0 + dx
                if a < 0 or b < 0 or a + h > size[1] or b + w > size[0] or free[a:a + h, b:b + w][m].min() < .9: continue
                cost = GRAIN[a:a + h, b:b + w][m].std() + 5e-5 * (abs(dx) + 2 * abs(dy))
                if cost < best[0]: best = (cost, GRAIN[a:a + h, b:b + w])
        # its colour comes from the bare ground all round it, its grain from that piece
        r = 110; box = np.s_[max(0, Y0 - r):Y0 + h + r, max(0, X0 - r):X0 + w + r]; inner = np.s_[min(r, Y0):min(r, Y0) + h, min(r, X0):min(r, X0) + w]; bare = np.float32(free[box] > .9)[..., None]; fill = 0; sure = 0
        for reach in (12, 30, 60):
            weight = cv2.GaussianBlur(bare, (0, 0), reach)[..., None]; colour = cv2.GaussianBlur(C[box] * bare, (0, 0), reach) / (weight + 1e-4); part = smooth(.01, .12, weight) * (1 - sure); fill = fill + colour * part; sure = sure + part
        fill = (fill / (sure + 1e-4))[inner]; gone = gone * smooth(.2, .8, sure[inner][..., 0])
        if best[1] is not None: fill = fill + best[1]
        C[Y0:Y0 + h, X0:X0 + w] += (np.clip(fill, 0, 1) - C[Y0:Y0 + h, X0:X0 + w]) * gone[..., None]
    return C
dry = cv2.erode(np.float32(level & (blue < .1) & (D < 60)), np.ones((5, 5))); free = big(dry * (gap > 2.5)); GRAIN = C - cv2.GaussianBlur(C, (0, 0), 9); C = run_out(C)

# ---- what is water, flat ground, cliff; near: it fades out into the distance and towards what hangs from above
water = along(lum, soft(sum((np.abs(high - w) < .35) for w in P['water']).clip(0, 1) * (steep < .12) * (blue > .35), 1.5))
flat = along(lum, soft((1 - smooth(.35, .8, steep)) * (1 - water) * (D < 80), 2)); cliff = np.clip(1 - flat - water, 0, 1) * (D < 75); near = (1 - smooth(30, 62, D)) * (1 - smooth(15, 26, high))
rgb = lambda q, c: q[..., None] * np.float32(c)

def cave(C):
    lab = cv2.cvtColor(C, cv2.COLOR_RGB2LAB); l = soft(cv2.cvtColor(small, cv2.COLOR_RGB2LAB)[..., 0], 1.5); beside = soft(l * flat, 45) / (soft(flat, 45) + 1e-3)
    lit = []
    for s in P['shafts']:
        (ax, ad), (bx, bd) = s['a'], s['b']; t = np.clip((D - ad) / (bd - ad), 0, 1.15); off = np.abs(X - ax - (bx - ax) * t + 2.2 * cloudy(X, D, 9, s['seed'])) / (s['wide'][0] + (s['wide'][1] - s['wide'][0]) * t)
        lit.append(soft((1 - smooth(.66, 1.0, off + .34 * cloudy(X, D * 1.3, 8, s['seed'] + 9))) * (1 - .4 * smooth(.7, 1.1, t)) * smooth(.12, .5, t) * near, 2))  # at the window the painting has it already
    # the ground is calm: thin cracks and hard rims close, the way goes over softly into what lies beside it
    m = big(.7 * flat * (D < 45)); lab[..., 0] += (cv2.morphologyEx(lab[..., 0], cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))) - lab[..., 0]) * m
    m = big(soft(way * flat, 3)); lab[..., 0] += (big(beside) - lab[..., 0]) * m * .4; lab[..., 2] += m * np.clip(10 - lab[..., 2], 0, 5)
    # moss, torn at its rim, never on the way, less of it where the light lies
    torn = cloudy(X, D * 1.5, 15, 11) + .3 * cloudy(X, D * 1.6, 2.6, 23) + .16 * cloudy(X, D * 2, .8, 29) - (1 - P['moss']) * (.25 + lit[0])
    moss = big(smooth(.02, .1, torn - .5 * soft(way, 5)) * flat * (1 - foam) * (D < 45)); grain = cv2.resize(cloudy(X * 1.4, D * 1.2, .8, 41), size, interpolation=cv2.INTER_CUBIC)
    lab[..., 0] += moss * (1 + 2.2 * grain); lab[..., 1] += moss * (-6 - lab[..., 1] * .5); lab[..., 2] += moss * (10 - lab[..., 2] * .3)
    C = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
    light = 1 + rgb(near, (.12, .16, .19)) + rgb(cliff * near, (.14, .16, .23)) + rgb(water * near, (.04, .12, .12))
    for s, hit in zip(P['shafts'], lit): light += rgb(hit * (flat + .4 * cliff + .4 * water) * s['gain'], np.float32(s['colour']) * 1.55 - 1)
    # the water shines back on the rock that stands over it
    rows = np.arange(H, dtype=np.float32)[:, None]; under = np.minimum.accumulate(np.where(water > .5, rows, 9e9)[::-1], axis=0)[::-1]; above = soft(np.minimum(under - rows, 450), 7)
    light += rgb(np.exp(-above / 48) * (cliff + .12 * flat) * near * (.75 + .35 * cloudy(X, high * 2, 5, 61)), (.12, .72, .78))
    R = C * big(light); R += big(near)[..., None] * .18 * (R - .42) * (1 - np.abs(2 * R - 1).clip(0, 1))
    # air: the light on its way, and mist over the water
    for (ax, ay), (bx, by), (wa, wb), colour, much in P['beams']:
        t = np.clip((v - ay) / (by - ay), 0, 1); q = (u - ax - (bx - ax) * t) / (wa + (wb - wa) * t); ray = np.exp(-2.2 * q * q) * smooth(0, .12, t) * (1 - smooth(.45, 1, t)) * (1 + .35 * np.sin(q * 9 + 1.3) + .2 * np.sin(q * 21))
        R += (1 - R) * big(np.clip(ray * much, 0, 1))[..., None] * np.float32(colour)
    mist = big(np.exp(-above / 28) * (water * .6 + cliff) * np.clip(.45 + .9 * cloudy(X, D, 14, 71), 0, 1) * near * .24)[..., None]; return R + (np.float32([.62, .86, .88]) - R) * mist

def no_pool(R, most=.05, over=.36, dark=2.2):
    """Lit water in a cave turns to the turquoise of a swimming pool: above the colour the sea has outdoors only a third of it is left, and it lies deeper. White foam has no colour and stays."""
    lab = to_lab(np.clip(R, 0, 1)); a, b = lab[..., 1], lab[..., 2]; full = np.hypot(a, b); more = np.maximum(full - most, 0) * smooth(165, 180, np.degrees(np.arctan2(b, a)) % 360) * smooth(250, 232, np.degrees(np.arctan2(b, a)) % 360)
    return to_rgb(np.dstack([lab[..., 0] * (1 - dark * more), *(q * (1 - (1 - over) * more / np.maximum(full, 1e-4)) for q in (a, b))]))

def sky(C):
    lab = cv2.cvtColor(C, cv2.COLOR_RGB2LAB); land = big(1 - smooth(120, 170, D)); small_wet = soft((hue > 165) & (hue < 235) & (full > np.where(value < .62, .16, .42)) & (high < 12), 2); wet = big(small_wet); size_, share, seed = P['sun']; water_near = small_wet
    sun = soft(smooth(-.1, .13, cloudy(X + .4 * high, D * 1.25, size_, seed) + .16 * cloudy(X, D * 1.4, 4, seed + 9) + share), 2); lit = big(sun) * land * (1 - wet)
    green = smooth(-1, -8, lab[..., 1]) * smooth(8, 20, lab[..., 2]) * land * (1 - wet)
    if 'pale' in P: warm = land * (1 - wet) * smooth(4, 14, lab[..., 1]); lab[..., 1] *= 1 - warm * P['pale'] * 1.3; lab[..., 2] *= 1 - warm * P['pale']
    if 'caps' in P:  # snow hangs over the brink of the cliffs, in tongues of its own length each
        rock = soft((steep > .4) & (D < 60) & (value < .62) & (full < .3) & (water_near < .5), 1) > .5; since = np.full(W, -9e9, np.float32); fall = np.zeros((H, W), np.float32)
        for row in range(8, H):  # metres down from the brink, where bright snow lies above it
            starts = rock[row] & ~rock[row - 1]; since = np.where(starts, np.where(lum[row - 6] > .6, row, -9e9), since); fall[row] = row - since
        fall = fall * f / 250 * TALL / H; tongue = .5 + 1.5 * np.abs(noise(X, high * .1, 1.5, 51)) + 1.1 * smooth(.1, .8, noise(X, high * .1, 4.5, 53))
        cap = smooth(.14, -.14, fall - tongue) * rock; cap = big(soft(np.max([np.roll(cap, -k, 0) for k in range(6)], 0), .7))  # over the dark line at the brink, too
        under = big(soft(smooth(.7, .1, fall - tongue) * smooth(-.1, .1, fall - tongue) * rock, 1)); lab[..., 0] *= 1 - .3 * under
        lab += cap[..., None] * (np.dstack([87 - 9 * np.clip(big(fall / tongue), 0, 1), np.full(cap.shape, -1), np.full(cap.shape, -5)]) - lab)
    # every thing has a warm side in the light and a cool one in the shade
    fold = np.clip((lab[..., 0] - cv2.GaussianBlur(lab[..., 0], (0, 0), 16)) / 9, -1.5, 1.5) * land * (1 - wet)
    # one olive becomes many greens: sunlit grass and leaves, and bluish shade, now a little warmer, now cooler
    drift = big(cloudy(X, D * 1.3, 11, seed + 21)); lab[..., 0] += green * drift * 3; lab[..., 1] += green * drift * 2.5
    lab[..., 1] += green * (-1 - 3 * (1 - lit)) + np.minimum(fold, 0) * -.6; lab[..., 2] += green * (lab[..., 2] * (-.26 + .11 * lit + .1 * drift)) + fold * 2.2
    lab[..., 1] += wet * -5; lab[..., 2] += wet * -4; lab[..., 0] += wet * (7 + .12 * (50 - lab[..., 0]))
    C = np.clip(cv2.cvtColor(np.float32(lab), cv2.COLOR_LAB2RGB), 0, 1)
    lit = lit[..., None]; shade = (land * (1 - wet))[..., None] - lit; R = C * (1 + lit * (np.float32(P['day']) - green[..., None] * np.float32([.07, .01, -.04])) + shade * np.float32(P['dusk']))
    colour, start, end, much = P['air']; air = big(smooth(start, end, D) * (D < 170) * much)[..., None]; return R + (np.float32(colour) - R) * air

R = (cave if 'shafts' in P else sky)(C); R = np.where(R > .8, .8 + .2 * (1 - np.exp(-(R - .8) / .2)), R)  # nothing burns out
if 'shafts' in P: R = no_pool(R)
Image.fromarray((np.clip(R, 0, 1) * 255 + .5).astype(np.uint8)).save(out, **(dict(quality=84, method=6) if out.endswith('.webp') else {})); print(name, size, 'lit')
