"""The woods behind and beside an adventure place step back: with every row they lose their lines of ink, their small marks and their contrast and come nearer to the tone of the
hills behind them; and they stand lower in some places, so that no wall of trees closes the picture. The hills come down with them just as they are painted: peaks the picture cut off
get their tips, and where only trees were seen the feet of the hills lie in haze. The relief goes along with the painting.
The pictures of forest and oasis are from before the hills came down like that: they have next to none, and lie well as they are.
Nothing changes where one walks. Runs last, after build-place.py, light-place.py and mend-paintings.py, always from the picture and the relief as they were before it.

  <python with torch> -X utf8 scripts/far-woods.py <place> [folder]     public/art/deep/place-<place>.webp and .json; or a picture in that folder, to look at
"""
import base64, hashlib, importlib.util, io, json, subprocess, sys
from pathlib import Path
import cv2, numpy as np, torch
from PIL import Image

NAME, FOLDER = sys.argv[1], next(iter(sys.argv[2:]), None); ROOT = Path(__file__).resolve().parent.parent; DEEP, NOTES = ROOT / 'public/art/deep', ROOT / 'scripts/lighter.json'
BEFORE = '79e0e7a8b^'  # the last pictures without this, saved finely; after a new painting: the commit that brings it
# low: (across, how high the woods stay there) from the left to the right edge, 1: as painted; tone: of the air, L a b, without it that of the hills;
# much: how far the last row goes there; side: how strongly the woods at the sides take part, at the back;
# greener: than the hills (a) every tip of a tree is, where a dark peak stands right behind the woods
WOODS = {
    'snow': dict(low=[(0, .9), (.08, .84), (.2, .62), (.33, .7), (.42, .9), (.5, .72), (.6, .6), (.7, .86), (.8, .62), (.9, .76), (1, .92)], much=.76, side=.6),
    'four-stones': dict(low=[(0, .95), (.08, .9), (.19, .54), (.29, .56), (.4, .84), (.5, .56), (.58, .5), (.68, .7), (.8, .92), (.9, .74), (1, .88)], much=.8, side=.36, tone=(79, -8, 1), greener=2),
    'forest': dict(low=[(0, .96), (.1, .8), (.2, .62), (.3, .72), (.42, .95), (.53, .66), (.62, .6), (.72, .84), (.82, .66), (.92, .9), (1, .96)], much=.74, side=.2, tone=(80, -7, 6)),
    'oasis': dict(low=[(0, 1), (.2, .92), (.36, .84), (.46, .72), (.56, .78), (.7, .96), (.84, .86), (1, 1)], much=.66, side=.3),
    'summit': dict(low=[(0, .95), (.16, .85), (.32, .6), (.5, .8), (.66, .58), (.8, .8), (1, .95)], much=.76, side=.55),
}[NAME]
INK, MARK = 7, (9, 14, 5)  # px: so thin are lines that go; the filter that takes small marks away
PEAK, STEEP = 4.5, .5  # so much another colour than the sky (Lab) a peak is that the upper edge cuts off; how high its tip is, in widths of the cut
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
BACK = place.FAR_BACK; over = high - place.of_net(place.worked_out()[0], *(torch.tensor(np.float32(q), device=place.GPU) for q in (X, D))).cpu().numpy()  # above the ground there: a tree, a rock

# ---- what is only scenery: the land where the map of the place has sea, and the trees that hang together with it
nearest, which = np.full(X.shape, 1e9, np.float32), np.zeros(X.shape, np.int32)
for n, (px, pd) in enumerate(place.SPOTS): gone = ((X - px) / place.CELL) ** 2 + ((D - pd) / place.ROW) ** 2; closer = gone < nearest; nearest[closer], which[closer] = gone[closer], n
squares = [(c, r) for c, r, _ in place.CELLS]; outside = {at for at in squares if place.sign(*at) == '~'}; grown = set(outside)
for _ in range(3): grown |= {(c, r) for c, r in squares if place.sign(c, r) == 'T' and any((c + a, r + b) in grown for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
outside, grown = (np.array([at in kind for at in squares])[which] for kind in (outside, grown))

# ---- the tips of the trees: thin and dark before the sky, the relief counts them as sky. They belong to the tree under them, and lie as far away as it does
trees = cv2.morphologyEx(np.uint8((over > 1.2) & (D < BACK + 75)), cv2.MORPH_OPEN, np.ones((9, 5))) > 0; first = np.where(trees.any(0), trees.argmax(0), 0)
seen = cv2.cvtColor(cv2.resize(whole, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2LAB); hills = np.median(seen[(D >= BACK + 75) & (D < BACK + 170)], 0); dark = (seen[..., 0] < hills[0] - DARKER) & (seen[..., 1] < hills[1] - WOODS.get('greener', -99))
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
    """-> for every spot of the new picture the row of the old one that is seen there if it belongs to the woods, less than 0: none; and how many rows the hills come down.
    Under the foot of the woods nothing moves"""
    level = lambda line, wide: cv2.erode(np.float32(line)[None], np.ones((1, wide)))
    top = soft(level(np.where(trees.any(0), first, H * .2), 121), 24)[0] - 4; woods = cv2.morphologyEx(np.uint8(grown | (over > 1.2)), cv2.MORPH_CLOSE, np.ones((9, 9))) > 0
    down = np.float32([first[n] + 6 + (~woods[first[n] + 6:, n]).argmax() for n in range(W)]); foot = np.clip(soft(level(cv2.medianBlur(down[None], 5)[0], 61), 22)[0], top + 20, H * .27)
    stays = np.interp(u[0], *zip(*WOODS['low'])); stays = soft(np.float32(stays)[None], W * .03)[0] + .04 * noise(u[:1] * 90, u[:1] * 0, 1.6)[0]; new = foot - (foot - top) * stays
    return np.where(yy >= foot, yy, np.where(yy >= new, foot - (foot - yy) / stays, yy - new + top)).astype(np.float32), int(np.ceil((new - top).max()))

def filled(picture, known):
    """what is not known, out of what lies round it: the farther away, the softer"""
    done, sure = picture * known[..., None], known.copy()
    for s in (4, 12, 36, 110): near = soft(known, s); part = soft(picture * known[..., None], s) / np.maximum(near, 1e-4)[..., None]; new = np.clip(near * 6, 0, 1) * (1 - sure); done += part * new[..., None]; sure += new
    return done / np.maximum(sure, 1e-4)[..., None]

def sky_over(hills, down):
    """how the colour of the sky changes aside and downwards, found where it is bare, and carried on over the upper edge; -> as many rows as asked for, and what of the edge is no sky"""
    small = cv2.cvtColor(cv2.resize(hills, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2LAB); rows, wide = small.shape[:2]
    of = lambda y, x: np.stack([np.ones_like(x), x, x * x, y, x * y], -1); y, x = np.mgrid[0:rows, 0:wide].astype(np.float32); at = of(y / rows, x / wide - .5); bare = y < rows * .35
    for near in (12, 9, 7, 6): fit = np.linalg.lstsq(at[bare], small[bare], rcond=None)[0]; bare = (np.abs(small - at @ fit).sum(-1) < near) & (y < rows * .5)
    y, x = np.mgrid[-down:0, 0:4 * wide].astype(np.float32) / 4; above = of(np.maximum(y, -rows * .6) / rows, x / wide - .5) @ fit
    edge = cv2.cvtColor(hills[:1], cv2.COLOR_RGB2LAB); off = edge - above[-1:, :edge.shape[1]]; other = np.uint8(soft(np.abs(off).sum(-1), 3) > PEAK); other = cv2.morphologyEx(cv2.morphologyEx(other, cv2.MORPH_CLOSE, np.ones((1, 61))), cv2.MORPH_OPEN, np.ones((1, 25)))
    off = filled(off, np.float32(cv2.dilate(other, np.ones((1, 41))) == 0)); above = above[:, :edge.shape[1]] + soft(off, 12) * np.exp(np.arange(-down, 0) / 90)[:, None, None]
    return cv2.cvtColor(np.float32(above), cv2.COLOR_LAB2RGB), other

def tipped(hills, down):
    """the hills and the sky, and over them as many rows as they come down: there the sky goes on, and every peak that the upper edge cut off runs together in a tip"""
    above, cut = sky_over(hills, down); at = np.arange(hills.shape[1]); count, parts = cv2.connectedComponents(cut); chance = np.random.default_rng(11)
    for n in range(1, count):
        there = np.flatnonzero(parts[0] == n); a, b = there[0], there[-1]; high = min(down - 8, int((b - a) * STEEP)); summit = a + (b - a) * (.42 + .16 * (n % 2)); up = np.arange(1, high) / high
        steps = np.linspace(0, 1, 9); left, right = (np.interp(up, steps, np.concatenate([[1], 1 - np.cumsum(s) / s.sum()])) for s in chance.uniform(.15, 1.85, (2, 8)))  # each side is steep and flat by turns
        for k, l, r in zip(range(1, high), left, right):  # row by row the lines of the upper edge come nearer to the summit
            of = np.where(at < summit, summit + (at - summit) / max(l, .01), summit + (at - summit) / max(r, .01)); inside = np.clip(np.minimum((of - a) * l, (b - of) * r) / 1.5, 0, 1)[:, None]
            above[down - k] += (cv2.remap(hills[:1], np.float32(of)[None], np.zeros((1, len(at)), np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[0] - above[down - k]) * inside
    return np.concatenate([above, hills])

row, down = lowered(); picture = aired(whole); double = lambda q: cv2.resize(np.float32(q), (2 * W, 2 * H), interpolation=cv2.INTER_LINEAR); wide = np.tile(np.arange(2 * W, dtype=np.float32), (2 * H, 1))
lum = picture @ np.float32([.3, .59, .11]); has = np.flatnonzero((first > 0) & (first < H * .27)); below = np.uint8(yy >= np.interp(np.arange(W), has, first[has])); matte = along(lum, double(below), 7)
rows = double(row) * 2; woods = cv2.remap(picture, wide, rows, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); matte = cv2.remap(matte, wide, rows, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * (rows >= 0)
known = double(1 - cv2.dilate(below, np.ones((9, 9)))) > .99; part = slice(0, int(H * .7)); hills = filled(picture[part], np.float32(known[part])); under = np.maximum(0, np.arange(hills.shape[0])[:, None] - soft(known[part].sum(0)[None], 20))
lab = cv2.cvtColor(np.float32(hills), cv2.COLOR_RGB2LAB); tone = np.float32(WOODS.get('tone') or np.median(lab[known[part]], 0)); lab += (tone - lab) * (.75 * smooth(-60, 90, under))[..., None]; hills = tipped(np.float32(np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)), 2 * down)
behind = np.concatenate([hills, np.repeat(hills[-1:], 2 * H, 0)])[:2 * H]; done = behind + (woods - behind) * matte[..., None]

at_x, at_y = np.meshgrid(np.arange(net['columns'] + 1), np.arange(net['rows'] + 1)); of = lambda q: cv2.remap(np.float32(q), np.float32(at_x / net['columns'] * W - .5), np.float32(at_y / net['rows'] * H - .5), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
to_net = lambda q: np.clip(np.round(q / H * net['rows']), 0, net['rows']).astype(int); last = to_net(np.maximum(of(np.tile(first, (H, 1))) - 8, 0))  # the lowest row where hills were seen
far = np.where(of(cv2.resize(matte, (W, H), interpolation=cv2.INTER_AREA)) > .5, far[to_net(of(row)), at_x], far[np.minimum(to_net(np.maximum(of(yy) - down, 0)), last), at_x]); picture = Image.fromarray((done.clip(0, 1) * 255 + .5).astype(np.uint8))
if FOLDER: picture.save(Path(FOLDER) / f'place-{NAME}.png', compress_level=1); sys.exit()
file = DEEP / f'place-{NAME}.webp'; picture.save(file, quality=80, method=6); (DEEP / f'place-{NAME}.json').write_text(json.dumps({**net, 'far': base64.b64encode(far.astype('<u2').tobytes()).decode()}), newline='\n')
notes = json.loads(NOTES.read_text()); notes[f'deep/place-{NAME}'] = hashlib.sha1(file.read_bytes()).hexdigest(); NOTES.write_text(json.dumps(notes, indent=1) + '\n', newline='\n'); print(NAME, file.stat().st_size // 1024, 'KB')
