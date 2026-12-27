"""Light for the painting of an adventure cave: what falls through its windows reaches the near ground, the shade is cool instead of grey, moss lies
in large soft patches, and the water shines back on the rock over it. Only colours change; every stone, way and shore stays where build-place.py put it.

python scripts/light-place.py <place> <painting> public/art/deep/place-<place>.webp [masks.png]
<painting> is the one build-place.py --write was given: always light that one, never the lit picture again.
"""
import base64, json, sys
import cv2, numpy as np
from PIL import Image

W, H = 1280, 960                                   # what is soft is worked out at this size; the painting is kept as large as it is shown
UP, WIDE, HIGH, AWAY = np.float32([0, .9397, .342]), 129., 96.75, 250.   # the camera of build-place.py
# shafts: light on the ground from a (x, depth) at the window to b near the eye, so wide at both ends (metres); beams: the same light seen in the air, in shares of the picture
PLACES = {
    'cavern': dict(water=[-14.3, -9.6, -4.3], shafts=[dict(a=(9, 64), b=(-8, -62), wide=(11, 27), colour=(1.2, 1.03, .76), gain=.62, seed=3), dict(a=(-44, 58), b=(-40, -20), wide=(6, 10), colour=(1.1, 1.05, .85), gain=.35, seed=5)],
                   beams=[((.58, .12), (.43, .80), (.075, .2), (1, .87, .58), .2)]),
}

def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def soft(x, s): return cv2.GaussianBlur(x.astype(np.float32), (0, 0), s)
def noise(x, z, scale, seed):
    grid = np.random.default_rng(seed).uniform(-1, 1, (512, 512)).astype(np.float32)
    return cv2.remap(grid, (x / scale + 256).astype(np.float32), (z / scale + 256).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def cloudy(x, z, scale, seed, n=4): return sum(noise(x + 17 * i, z + 31 * i, scale / 2 ** i, seed + i) * .5 ** i for i in range(n)) / 1.5
def along(lum, mask, r=5, e=1e-3):
    """the mask with its rim laid on the edges of the painting"""
    b = lambda q: cv2.blur(q, (2 * r + 1, 2 * r + 1)); mi, mp = b(lum), b(mask); a = (b(lum * mask) - mi * mp) / (b(lum * lum) - mi * mi + e)
    return np.clip(b(a) * lum + b(mp - a * mi), 0, 1)

name, source, out = sys.argv[1:4]; P = PLACES[name]
net = json.load(open(f'public/art/deep/place-{name}.json')); size = Image.open(f'public/art/deep/place-{name}.webp').size
far = np.frombuffer(base64.b64decode(net['far']), '<u2').astype(np.float32).reshape(net['rows'] + 1, net['columns'] + 1) / net.get('scale', 1)
C = np.asarray(Image.open(source).convert('RGB').resize(size, Image.LANCZOS)).astype(np.float32) / 255; C = cv2.bilateralFilter(C, 7, .055, 2.5)  # its fine grain would grow with the light
small = cv2.resize(C, (W, H), interpolation=cv2.INTER_AREA); lum = small @ np.float32([.3, .59, .11])
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u, v = (xx + .5) / W, (yy + .5) / H; f = cv2.remap(far, u * net['columns'], v * net['rows'], cv2.INTER_LINEAR)
X, Y, Z = (u - .5) * WIDE * f / AWAY, (.5 - v) * HIGH * f / AWAY, AWAY - f; high = Y * UP[1] + Z * UP[2]; D = Y * UP[2] - Z * UP[1]
steep = np.abs(np.gradient(cv2.blur(high, (7, 7)), axis=0)) / (np.abs(np.gradient(cv2.blur(D, (7, 7)), axis=0)) + 1e-3)
hsv = cv2.cvtColor(small, cv2.COLOR_RGB2HSV); blue = soft(((hsv[..., 0] > 158) & (hsv[..., 0] < 215) & (hsv[..., 1] > .3)).astype(np.float32), 5)
foam = smooth(.12, .4, soft((hsv[..., 0] > 140) & (hsv[..., 0] < 215) & ((hsv[..., 1] > .3) | (hsv[..., 2] > .62)), 7))
water = along(lum, soft(sum((np.abs(high - w) < .35) for w in P['water']).clip(0, 1) * (steep < .12) * (blue > .35), 1.5))
flat = along(lum, soft((1 - smooth(.35, .8, steep)) * (1 - water) * (D < 80), 2)); cliff = np.clip(1 - flat - water, 0, 1) * (D < 75); near = (1 - smooth(30, 62, D)) * (1 - smooth(15, 26, high))  # what hangs from above and the far wall stay as they are
lab = cv2.cvtColor(small, cv2.COLOR_RGB2LAB); l, b = soft(lab[..., 0], 1.5), soft(lab[..., 2] + lab[..., 1], 1.5)
ground = lambda q: soft(q * flat, 45) / (soft(flat, 45) + 1e-3)
way = smooth(3, 8, l - ground(l)) * smooth(.5, 3, b - ground(b) + .25 * (l - ground(l))) * flat * (D < 45); way = soft(cv2.morphologyEx(cv2.morphologyEx((way > .4).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)), 1.5)
if len(sys.argv) > 4: Image.fromarray((np.concatenate([np.stack([cliff, flat, water], -1), np.repeat(way[..., None], 3, -1)], 1) * 255).astype(np.uint8)).save(sys.argv[4])

big = lambda q: cv2.resize(q.astype(np.float32), size, interpolation=cv2.INTER_LINEAR)
lab = cv2.cvtColor(C, cv2.COLOR_RGB2LAB)
# the ground is calm: thin cracks and hard rims close, the way goes over softly into what lies beside it
closed = cv2.morphologyEx(lab[..., 0], cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))); m = big(.7 * flat * (D < 45)); lab[..., 0] += (closed - lab[..., 0]) * m
beside = big(ground(l)); m = big(soft(way, 4)); lab[..., 0] += (beside - lab[..., 0]) * m * .4; lab[..., 2] += m * np.clip(13 - lab[..., 2], 0, 7)
# moss, torn at its rim, never on the way
torn = cloudy(X, D * 1.5, 15, 11) + .3 * cloudy(X, D * 1.6, 2.6, 23) + .16 * cloudy(X, D * 2, .8, 29); moss = big(smooth(.02, .1, torn - .5 * smooth(.05, .5, soft(way, 5))) * flat * (1 - foam) * (D < 45)); grain = cv2.resize(cloudy(X * 1.4, D * 1.2, .8, 41), size, interpolation=cv2.INTER_CUBIC)
lab[..., 0] += moss * (1 + 2.2 * grain); lab[..., 1] += moss * (-6 - lab[..., 1] * .5); lab[..., 2] += moss * (10 - lab[..., 2] * .3)
C = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
# light
rgb = lambda q, c: q[..., None] * np.float32(c)
light = 1 + rgb(near, (.12, .16, .19))
for s in P['shafts']:
    (ax, ad), (bx, bd) = s['a'], s['b']; t = np.clip((D - ad) / (bd - ad), 0, 1.15); off = np.abs(X - ax - (bx - ax) * t + 2.2 * cloudy(X, D, 9, s['seed'])) / (s['wide'][0] + (s['wide'][1] - s['wide'][0]) * t)
    hit = (1 - smooth(.66, 1.0, off + .34 * cloudy(X, D * 1.3, 8, s['seed'] + 9))) * (1 - .4 * smooth(.7, 1.1, t)) * smooth(.12, .5, t) * near
    light += rgb(soft(hit, 2) * (flat + .4 * cliff + .4 * water) * s['gain'], np.float32(s['colour']) * 1.55 - 1)
rows = np.arange(H, dtype=np.float32)[:, None]; under = np.minimum.accumulate(np.where(water > .5, rows, 9e9)[::-1], axis=0)[::-1]; above = soft(np.minimum(under - rows, 450), 7)
light += rgb(np.exp(-above / 48) * (cliff + .12 * flat) * near * (.75 + .35 * cloudy(X, high * 2, 5, 61)), (.12, .72, .78)) + rgb(cliff * near, (.14, .16, .23)) + rgb(water * near, (.04, .12, .12))
near_big = cv2.resize(near.astype(np.float32), size)[..., None]; R = C * cv2.resize(light.astype(np.float32), size, interpolation=cv2.INTER_LINEAR); R += near_big * .09 * (R - .42) * (1 - np.abs(2 * R - 1).clip(0, 1)) * 2; R = np.where(R > .8, .8 + .2 * (1 - np.exp(-(R - .8) / .2)), R)
# air: the light on its way, and mist over the water
for (ax, ay), (bx, by), (wa, wb), colour, much in P['beams']:
    t = np.clip((v - ay) / (by - ay), 0, 1); q = (u - ax - (bx - ax) * t) / (wa + (wb - wa) * t); ray = np.exp(-2.2 * q * q) * smooth(0, .12, t) * (1 - smooth(.45, 1, t)) * (1 + .35 * np.sin(q * 9 + 1.3) + .2 * np.sin(q * 21))
    R += (1 - R) * big(np.clip(ray * much, 0, 1))[..., None] * np.float32(colour)
mist = big(np.exp(-above / 28) * (water * .6 + cliff) * np.clip(.45 + .9 * cloudy(X, D, 14, 71), 0, 1) * near * .24)[..., None]; R += (np.float32([.62, .86, .88]) - R) * mist
Image.fromarray((np.clip(R, 0, 1) * 255 + .5).astype(np.uint8)).save(out, **(dict(quality=84, method=6) if out.endswith('.webp') else {}))
print(name, size, 'lit')
