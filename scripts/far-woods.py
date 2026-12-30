"""The woods behind and beside an adventure place step back: with every row they lose their lines of ink, their small marks and their contrast and come nearer to the tone of the
hills behind them; and they stand lower in some places, so that no wall of trees closes the picture and the hills look over them. The relief goes along with the painting.
Nothing changes where one walks. Runs last, after build-place.py, light-place.py and mend-paintings.py, always from the picture and the relief as they were before it.

  python -X utf8 scripts/far-woods.py <place> [folder]     public/art/deep/place-<place>.webp and .json; or a picture in that folder, to look at
"""
import base64, hashlib, importlib.util, io, json, subprocess, sys
from pathlib import Path
import cv2, numpy as np, torch
from PIL import Image

NAME, FOLDER = sys.argv[1], next(iter(sys.argv[2:]), None); ROOT = Path(__file__).resolve().parent.parent; DEEP, NOTES = ROOT / 'public/art/deep', ROOT / 'scripts/lighter.json'
BEFORE = '79e0e7a8b^'  # the last pictures without this, saved finely; after a new painting: the commit that brings it
# low: (across, how high the woods stay there) from the left to the right edge, 1: as painted; tone: of the air, L a b, without it that of the hills;
# much: how far the last row goes there; side: how strongly the woods at the sides take part, at the back
WOODS = {
    'snow': dict(low=[(0, .9), (.08, .84), (.2, .62), (.33, .7), (.42, .9), (.5, .72), (.6, .6), (.7, .86), (.8, .62), (.9, .76), (1, .92)], much=.76, side=.6),
    'four-stones': dict(low=[(0, .95), (.08, .9), (.19, .54), (.29, .56), (.4, .84), (.5, .56), (.58, .5), (.68, .7), (.8, .92), (.9, .74), (1, .88)], much=.8, side=.36, tone=(79, -8, 1)),
    'forest': dict(low=[(0, .96), (.1, .8), (.2, .62), (.3, .72), (.42, .95), (.53, .66), (.62, .6), (.72, .84), (.82, .66), (.92, .9), (1, .96)], much=.74, side=.2, tone=(80, -7, 6)),
    'oasis': dict(low=[(0, 1), (.2, .92), (.36, .84), (.46, .72), (.56, .78), (.7, .96), (.84, .86), (1, 1)], much=.66, side=.3),
    'summit': dict(low=[(0, .95), (.16, .85), (.32, .6), (.5, .8), (.66, .58), (.8, .8), (1, .95)], much=.76, side=.55),
}[NAME]
INK, MARK = 7, (9, 14, 5)  # px: so thin are lines that go; the filter that takes small marks away
TIP, DARKER = 110, 7  # px of half the size: so far a tip may reach over the tree the relief knows; so much darker than the hills (L) it is

sys.argv = [sys.argv[0], NAME]; spec = importlib.util.spec_from_file_location('place', ROOT / 'scripts/build-place.py'); place = importlib.util.module_from_spec(spec); spec.loader.exec_module(place)
before = lambda file: subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/{file}'], cwd=ROOT, capture_output=True, check=True).stdout
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def soft(x, s): return cv2.GaussianBlur(np.float32(x), (0, 0), s, borderType=cv2.BORDER_REPLICATE)
def along(lum, mask, r=5, e=1e-3):
    """the mask with its rim laid on the edges of the painting"""
    b = lambda q: cv2.blur(q, (2 * r + 1, 2 * r + 1)); mi, mp = b(lum), b(mask); a = (b(lum * mask) - mi * mp) / (b(lum * lum) - mi * mi + e); return np.clip(b(a) * lum + b(mp - a * mi), 0, 1)
CLOUD = np.random.default_rng(5).uniform(-1, 1, (512, 512)).astype(np.float32)
def noise(x, z, scale): return cv2.remap(CLOUD, np.float32(x / scale + 97) % 500, np.float32(z / scale + 57) % 500, cv2.INTER_CUBIC)

# ---- where every spot of the painting lies: X aside, D into the picture, both in metres from the shore; high: above the sea; worked out at half its size
whole = np.asarray(Image.open(io.BytesIO(before(f'place-{NAME}.webp'))).convert('RGB')).astype(np.float32) / 255; net = json.loads(before(f'place-{NAME}.json')); H, W = (n // 2 for n in whole.shape[:2])
far = np.frombuffer(base64.b64decode(net['far']), '<u2').astype(np.float32).reshape(net['rows'] + 1, net['columns'] + 1); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u, v = (xx + .5) / W, (yy + .5) / H
f = cv2.remap(far / net.get('scale', 1), u * net['columns'], v * net['rows'], cv2.INTER_LINEAR); tall = 2 * place.UP * place.AWAY
X, Y, Z = (u - .5) * tall * W / H * f / place.AWAY, (.5 - v) * tall * f / place.AWAY, place.AWAY - f; high, D = Y * place.C + Z * place.S + place.MIDDLE[1], Y * place.S - Z * place.C + place.MIDDLE[2]
BACK = place.FAR_BACK; over = high - place.of_net(place.worked_out()[0], torch.tensor(np.float32(X)), torch.tensor(np.float32(D))).numpy()  # above the ground there: a tree, a rock

# ---- what is only scenery: the land where the map of the place has sea, and the trees that hang together with it
nearest, which = np.full(X.shape, 1e9, np.float32), np.zeros(X.shape, np.int32)
for n, (px, pd) in enumerate(place.SPOTS): gone = ((X - px) / place.CELL) ** 2 + ((D - pd) / place.ROW) ** 2; closer = gone < nearest; nearest[closer], which[closer] = gone[closer], n
squares = [(c, r) for c, r, _ in place.CELLS]; outside = {at for at in squares if place.sign(*at) == '~'}; grown = set(outside)
for _ in range(3): grown |= {(c, r) for c, r in squares if place.sign(c, r) == 'T' and any((c + a, r + b) in grown for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
outside, grown = (np.array([at in kind for at in squares])[which] for kind in (outside, grown))

# ---- the tips of the trees: thin and dark before the sky, the relief counts them as sky. They belong to the tree under them, and lie as far away as it does
trees = cv2.morphologyEx(np.uint8((over > 1.2) & (D < BACK + 75)), cv2.MORPH_OPEN, np.ones((9, 5))) > 0; first = np.where(trees.any(0), trees.argmax(0), 0)
seen = cv2.cvtColor(cv2.resize(whole, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2LAB)[..., 0]; dark = seen < np.median(seen[(D >= BACK + 75) & (D < BACK + 170)]) - DARKER
over_them = (yy < first + 3) & (yy > first - TIP) & (first > 0); parts = cv2.connectedComponents(np.uint8((dark | trees) & (over_them | trees)))[1]; tips = over_them & dark & np.isin(parts, np.unique(parts[trees]))
under = np.minimum(first + 6, H - 1).astype(int); D, high, over = (np.where(tips, q[under, np.arange(W)][None], q) for q in (D, high, over)); grown |= tips; trees |= tips
first = np.where(trees.any(0), trees.argmax(0), 0)

def aired(picture):
    small = cv2.resize(picture, (W, H), interpolation=cv2.INTER_AREA); lum = small @ np.float32([.3, .59, .11]); big = lambda q: cv2.resize(np.float32(q), (2 * W, 2 * H), interpolation=cv2.INTER_LINEAR)
    land = (D < BACK + 75) & (high > 4.2) & ((over > .8) | (D < BACK + 26)); hills = (D >= BACK + 75) & (D < BACK + 170)
    back = smooth(BACK - 26, BACK + 36, D + 4 * noise(X, D, 14)) * .92; side = WOODS['side'] * smooth(0, BACK * .75, D) * smooth(2.2, 11.2, high)
    share = big(soft(np.maximum(along(lum, soft(grown & land, 1.2)) * back, along(lum, soft(outside & land, 1.2)) * side), 2.5))
    lab = cv2.cvtColor(picture, cv2.COLOR_RGB2LAB); tone = np.float32(WOODS.get('tone') or np.median(cv2.cvtColor(small, cv2.COLOR_RGB2LAB)[hills], 0)); light = lab[..., 0]
    light = light + (soft(cv2.morphologyEx(light, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (INK, INK))), 1.2) - light) * np.clip(share * 1.25, 0, 1) * .85
    calm = cv2.bilateralFilter(np.float32(light), *MARK); lab[..., 0] = calm + (light - calm) * (1 - .75 * share)
    return np.clip(cv2.cvtColor(lab + (tone - lab) * (share * WOODS['much'])[..., None], cv2.COLOR_LAB2RGB), 0, 1)

def lowered():
    """-> for every spot of the new picture the row (0 .. H) of the old one that is seen there. Under the foot of the woods nothing moves; the hills over them grow down, their peaks stay"""
    level = lambda line, wide: cv2.erode(np.float32(line)[None], np.ones((1, wide)))
    top = soft(level(np.where(trees.any(0), first, H * .2), 121), 24)[0] - 4; woods = cv2.morphologyEx(np.uint8(grown | (over > 1.2)), cv2.MORPH_CLOSE, np.ones((9, 9))) > 0
    down = np.float32([first[n] + 6 + (~woods[first[n] + 6:, n]).argmax() for n in range(W)]); foot = np.clip(soft(level(cv2.medianBlur(down[None], 5)[0], 61), 22)[0], top + 20, H * .27)
    stays = np.interp(u[0], *zip(*WOODS['low'])); stays = soft(np.float32(stays)[None], W * .03)[0] + .04 * noise(u[:1] * 90, u[:1] * 0, 1.6)[0]; new = foot - (foot - top) * stays
    bend = np.minimum(1.8, .95 * new / np.maximum(new - top, 1e-3)); hill = yy - (new - top) * (np.minimum(yy, new) / new) ** bend
    return np.where(yy >= foot, yy, np.where(yy >= new, foot - (foot - yy) / stays, hill)).astype(np.float32)

row = lowered(); wide = np.tile(np.arange(2 * W, dtype=np.float32), (2 * H, 1)); moved = cv2.resize(row - yy, (2 * W, 2 * H), interpolation=cv2.INTER_LINEAR) * 2
done = cv2.remap(aired(whole), wide, np.arange(2 * H, dtype=np.float32)[:, None] + moved, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
at_x, at_y = np.meshgrid(np.arange(net['columns'] + 1), np.arange(net['rows'] + 1)); shift = cv2.remap(row - yy, np.float32(at_x / net['columns'] * W - .5), np.float32(at_y / net['rows'] * H - .5), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
far = far[np.clip(np.round(at_y + shift / H * net['rows']), 0, net['rows']).astype(int), at_x]; picture = Image.fromarray((done.clip(0, 1) * 255 + .5).astype(np.uint8))
if FOLDER: picture.save(Path(FOLDER) / f'place-{NAME}.png', compress_level=1); sys.exit()
file = DEEP / f'place-{NAME}.webp'; picture.save(file, quality=80, method=6); (DEEP / f'place-{NAME}.json').write_text(json.dumps({**net, 'far': base64.b64encode(far.astype('<u2').tobytes()).decode()}), newline='\n')
notes = json.loads(NOTES.read_text()); notes[f'deep/place-{NAME}'] = hashlib.sha1(file.read_bytes()).hexdigest(); NOTES.write_text(json.dumps(notes, indent=1) + '\n', newline='\n'); print(NAME, file.stat().st_size // 1024, 'KB')
