"""Bodies that are thought through in space, seen by one eye and painted: for draw-finds.py. A body is a function that tells how far a point is from its skin
(below 0: inside); what it is made of is asked at the points of its skin, so grains, bands and veins go through the whole stone and turn round its edges."""
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

FINE = 2
KEY = np.float32((-0.50, 0.66, 0.56))  # where the light comes from; x to the right, y up, z towards us
LIGHT = (0, 0.22, 0.45, 0.68, 0.86, 1), np.float32(((0.42, 0.34, 0.42), (0.60, 0.51, 0.55), (0.84, 0.76, 0.76), (1, 0.97, 0.94), (1.13, 1.10, 1.02), (1.26, 1.22, 1.10)))
rgb = lambda text: np.float32([int(text[i:i + 2], 16) for i in (1, 3, 5)])
clip = lambda v: np.clip(v, 0, 1)
soft = lambda v, wide: clip(v / wide + 0.5)
mixed = lambda a, b, share: a + (np.asarray(b, np.float32) - a) * np.asarray(share, np.float32)[..., None]


def turned(about_x=0.0, about_y=0.0, about_z=0.0):
    """How a body is turned towards us, in degrees: first about its upright axis, then tipped forward, then rolled."""
    a, b, c = np.radians((about_x, about_y, about_z)); X = np.array(((1, 0, 0), (0, np.cos(a), -np.sin(a)), (0, np.sin(a), np.cos(a)))); Y = np.array(((np.cos(b), 0, np.sin(b)), (0, 1, 0), (-np.sin(b), 0, np.cos(b)))); Z = np.array(((np.cos(c), -np.sin(c), 0), (np.sin(c), np.cos(c), 0), (0, 0, 1)))
    return (Z @ X @ Y).astype(np.float32)


def cloud(p, seed, size, rough=1):
    """Unevenness in space, of this size, -1 to 1 for the most part."""
    rng = np.random.default_rng(seed); grid = rng.standard_normal((20, 20, 20)).astype(np.float32); out = np.zeros(len(p), np.float32)
    for k in range(rough):  # every layer lies turned another way, so none shows its grid
        q = p @ turned(*rng.uniform(20, 70, 3)) * (2 ** k / size) + 6.3 * (k + 1); low = np.floor(q); f = q - low; out += ndi.map_coordinates(grid, (low + f * f * (3 - 2 * f)).T, order=1, mode='grid-wrap') * 0.55 ** k
    return out * 1.35


def cells(p, seed, many, reach=1.3):
    """Grains in space. -> which one a point lies in, how near it is to the next one (0 at the border)"""
    places = np.random.default_rng(seed).uniform(-reach, reach, (many, 3)); far, which = cKDTree(places).query(p, k=2, workers=2); return which[:, 0], (far[:, 1] - far[:, 0]) / far.mean()


def hewn(seed, many=14, near=0.62, far=0.86, squash=(1, 1, 1), round_=26):
    """A broken lump: flat faces that meet in edges, a little worn. round_: the larger, the sharper."""
    rng = np.random.default_rng(seed); k = np.arange(many) + 0.5; high = 1 - 2 * k / many; turn = np.pi * (1 + 5 ** 0.5) * k; way = np.stack([np.cos(turn) * np.sqrt(1 - high ** 2), high, np.sin(turn) * np.sqrt(1 - high ** 2)], 1) + rng.normal(0, 0.24, (many, 3)); way = (way / np.linalg.norm(way, axis=1, keepdims=True)).astype(np.float32); deep = rng.uniform(near, far, many).astype(np.float32); squash = np.float32(squash)
    def body(p):
        d = (p / squash) @ way.T - deep; top = d.max(1); return (top + np.log(np.exp((d - top[:, None]) * round_).sum(1)) / round_) * squash.min()
    return body


def block(half, round_=0.03):
    half = np.float32(half) - round_
    def body(p): q = np.abs(p) - half; return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - round_
    return body


def egg(radii):
    radii = np.float32(radii)
    def body(p): q = np.linalg.norm(p / radii, axis=1); return (q - 1) * q / np.maximum(np.linalg.norm(p / radii ** 2, axis=1), 1e-3)
    return body


def moved(body, to, turn=None):
    to = np.float32(to); return (lambda p: body(p - to)) if turn is None else (lambda p: body((p - to) @ turn))


def joined(*bodies): return lambda p: np.min([one(p) for one in bodies], 0)


def rough(body, seed, size, deep, more=2): return lambda p: body(p) + deep * cloud(p, seed, size, more)



def tube(points, radii):
    """A thread through these points, as thick as said at each."""
    points, radii = np.float32(points), np.float32(radii)
    def body(p):
        out = np.full(len(p), 9, np.float32)
        for a, b, r, q in zip(points, points[1:], radii, radii[1:]): way = b - a; t = clip((p - a) @ way / (way @ way)); out = np.minimum(out, np.linalg.norm(p - a - t[:, None] * way, axis=1) - (r + (q - r) * t))
        return out
    return body



def brush(colour, reach, on):
    """Dabs that follow no grid: at every place the calmest of eight wedges around it speaks, more softly the closer they are."""
    side = int(np.ceil(reach * 2)) * 2 + 1; y, x = np.indices((side, side)).astype(np.float32) - side // 2; far, turn = np.hypot(x, y), np.arctan2(y, x); weight = on.astype(np.float32); full = colour * weight[..., None]; grey = colour @ np.float32((0.3, 0.59, 0.11)); total, sum_ = np.zeros(on.shape, np.float32) + 1e-9, np.zeros_like(full)
    for k in range(8):
        wedge = (np.exp(-(far / reach) ** 2) * np.maximum(np.cos(turn - k * np.pi / 4), 0) ** 3).astype(np.float32); wedge[side // 2, side // 2] = 0.4; wedge /= wedge.sum(); ask = lambda v: cv2.filter2D(v, -1, wedge, borderType=cv2.BORDER_REPLICATE)
        share = np.maximum(ask(weight), 1e-4); mean = ask(full) / share[..., None]; tone = ask(grey * weight) / share; spread = np.maximum(ask(grey * grey * weight) / share - tone ** 2, 0); trust = share / (1 + spread / 30) ** 3; total += trust; sum_ += mean * trust[..., None]
    return sum_ / total[..., None]


class Chart:
    """A picture (many x many, 0 to 1) that lies over the plane from -1 to 1, to be asked at points of it."""
    def __init__(self, picture): self.picture, self.many = picture.astype(np.float32), len(picture)
    def __call__(self, u, v): k = self.many / 2; return ndi.map_coordinates(self.picture, ((v + 1) * k - 0.5, (u + 1) * k - 0.5), order=1, mode='nearest')


def outline(points, many=512, soft_=0.0):
    """How far a place of the plane is from this closed line, below 0 inside. points: in a box of 100 x 100, y down."""
    k = 4; mask = np.zeros((many, many), np.uint8); cv2.fillPoly(mask, [np.round(np.float32(points) / 100 * many * 16).astype(np.int32)], 1, cv2.LINE_8, 4); far = cv2.distanceTransform(1 - mask, cv2.DIST_L2, 5) - cv2.distanceTransform(mask, cv2.DIST_L2, 5)
    near = Chart(cv2.GaussianBlur(far, (0, 0), max(soft_, 0.01) * many / 2 + 0.6) * 2 / many); return lambda u, v: near(u, v) + np.hypot(np.maximum(np.abs(u) - 1, 0), np.maximum(np.abs(v) - 1, 0))


def curve(points, many=12):
    """A smooth line through these points."""
    q = np.float32(points); q = np.vstack([2 * q[0] - q[1], q, 2 * q[-1] - q[-2]]); t = np.linspace(0, 1, many, endpoint=False)[:, None]
    parts = [0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(q, q[1:], q[2:], q[3:])]; return np.vstack([*parts, q[-2:-1]])


class View:
    """What is seen of a body in a picture of px x px, wide: how much of space it shows from its middle to its side."""
    def __init__(self, body, turn, px, wide=1.12, up=0.0, slow=0.8, steps=110):
        self.px, side = px, px * FINE; v, u = (np.indices((side, side)).astype(np.float32) + 0.5) / side * 2 - 1; at = np.stack([u.ravel() * wide, -v.ravel() * wide + up, np.full(side * side, 1.7, np.float32)], 1); way = np.float32((0, 0, -1)); go = np.arange(len(at)); far = np.zeros(len(at), np.float32); near = np.full(len(at), 9, np.float32)
        ask = lambda points: body(points @ turn)  # from what we see into the body's own space
        for _ in range(steps):
            d = ask(at[go] + way * far[go, None]); near[go] = np.minimum(near[go], d); far[go] += np.maximum(d, 0.0006) * slow; go = go[(d > 0.0011) & (far[go] < 3.4)]
            if not len(go): break
        hit = far < 3.4; self.shape = side, side; parts, _ = ndi.label(hit.reshape(side, side), np.ones((3, 3))); hit &= np.isin(parts, np.flatnonzero(np.bincount(parts.ravel()) > 60 * FINE ** 2)).ravel(); self.hit = hit.reshape(side, side); self.cover = clip(0.5 - (near - 0.0012) * side / wide / 2).reshape(side, side) * ndi.binary_dilation(self.hit, iterations=2); seen = at[hit] + way * far[hit, None]; e = 0.004
        slope = np.stack([ask(seen + np.float32(one) * e) - ask(seen - np.float32(one) * e) for one in np.eye(3)], 1); self.way = slope / np.maximum(np.linalg.norm(slope, axis=1, keepdims=True), 1e-6)
        self.seen, self.p, self.n = seen, seen @ turn, self.way @ turn; close = sum(clip((h - ask(seen + self.way * h)) / h) * w for h, w in ((0.03, 0.30), (0.09, 0.35), (0.22, 0.35))); self.open = 1 - close  # 0 in a cleft
        lit, t = np.ones(len(seen), np.float32), np.full(len(seen), 0.03, np.float32)
        for _ in range(16): d = ask(seen + self.way * 0.012 + KEY * t[:, None]); lit = np.minimum(lit, clip(0.5 + 7 * d / t)); t += np.maximum(d, 0.035)
        self.lit = lit  # 0 where the body itself stands in the light

    def paint(self, colour, line, steps=7, reach=2.2, sheen=0.0, glow=0.0, crease=0.5, thick=(1.2, 2.6), grain=(0, 1)):
        """-> the picture. colour: of every point of the skin, line: tone of the lines, sheen: how much light it throws back, glow: how much shines through it, grain: how strong and how large its sand is (it stays sharp under the brush)."""
        way, side = self.way, self.shape[0]; g = 0.30 + 0.62 * clip(way @ KEY) * (0.35 + 0.65 * self.lit) + 0.16 * clip(way[:, 1]) + 0.12 * clip(way @ np.float32((0.6, -0.7, 0.2))); g = g * (0.52 + 0.48 * self.open) + glow * (1 - g)
        g = 0.42 * g + 0.58 * (np.floor(g * steps) + soft((g * steps) % 1 - 0.5, 0.4)) / steps; half = KEY + np.float32((0, 0, 1)); half = half / np.linalg.norm(half); shine = clip(way @ half) ** 26 * self.lit * sheen
        c = colour * np.stack([np.interp(g, LIGHT[0], LIGHT[1][:, k]) for k in range(3)], 1); c = mixed(c, rgb('#fff8ea'), clip(shine))
        whole = lambda v: np.zeros((*self.shape, *v.shape[1:]), np.float32); full = whole(c); full[self.hit] = c; facing = whole(way); facing[self.hit] = way; deep = whole(self.seen[:, 2]); deep[self.hit] = self.seen[:, 2]; on = self.hit.astype(np.float32); full = brush(full, reach * FINE, on); full = full * (1 + grain[0] * whole(cloud(self.p, 9, grain[1], 2)))[..., None]
        calm = np.stack([cv2.GaussianBlur(facing[..., k], (0, 0), 0.8 * FINE) for k in range(3)], -1); bend = sum(np.linalg.norm(np.roll(calm, FINE, a) - np.roll(calm, -FINE, a), axis=-1) for a in (0, 1)); jump = sum(np.abs(np.roll(deep, 1, a) - np.roll(deep, -1, a)) for a in (0, 1)); inner = np.maximum(clip((bend - 0.75) / 0.7) * 0.75, clip((jump - 0.10) / 0.08)) * ndi.binary_erosion(self.hit, iterations=3 * FINE)
        full = mixed(full, line, cv2.GaussianBlur((inner * crease).astype(np.float32), (0, 0), 0.45 * FINE))
        inside = cv2.distanceTransform(self.hit.astype(np.uint8), cv2.DIST_L2, 5) / FINE; v, u = np.indices(self.shape) / side - 0.5; away = clip(0.5 + 0.5 * np.cos(np.arctan2(v, u) - 0.86)); wide = thick[0] + (thick[1] - thick[0]) * away; full = mixed(full, line, soft(wide - inside, 1.0) * on * (0.62 + 0.3 * away))
        near = ndi.distance_transform_edt(~self.hit, return_distances=False, return_indices=True); full = full[tuple(near)]; cover = np.maximum(self.cover, on)
        return Image.fromarray(np.dstack([full.clip(0, 255), cover * 255]).round().astype(np.uint8)).resize((self.px, self.px), Image.LANCZOS)
