"""The train that is driven by embers, for Brückenbauer: public/art/things/train-*.webp. Joined like the wagon (join-wagon.py), out of dark wood, brass and iron.

Usage: python scripts/join-train.py [part ...]     parts: engine tender goods benches wheel wheel-small rod rail bed
Seen exactly from the side, driving to the right, light from the upper left; wheels are lit evenly because they turn. Everything is drawn at CELL px to a cell of the
game. PLACES says where in its picture a thing meets the others, in px: the top of the rail, the middles of the wheels, the two couplings. What glows is a picture
of its own over the same place (train-engine-glow, train-tender-glow), so that it can breathe; without it the embers are dull red. floor: where a load stands; seats: the middle of each seat; driver: where the feet of whoever drives are, and how tall they may be so that
the horns stay clear of the roof (drawn before the engine: its boards hide the legs).
"""
import sys

import cv2
import numpy as np
from scipy.spatial import cKDTree

from joinery import ART, FINE, Picture, noise, wood

CELL = 240 / 1.4  # as in the picture of the wagon
WALNUT, TEAK, TAR, INSIDE = (112, 78, 54), (134, 95, 64), (82, 60, 46), (48, 36, 30)
BRASS, AGED, COPPER, STEEL, PLATE = (166, 130, 78), (140, 114, 78), (150, 100, 72), (104, 102, 102), (76, 74, 76)  # AGED: brass where the heat and the weather get at it
INK = (46, 32, 26)
PLACES = {
    'engine': {'size': (640, 420), 'rail': 410, 'wheels': [(232, 350), (384, 350)], 'small': [(96, 368), (512, 368)], 'couplings': [(8, 305), (612, 305)], 'glow': 'train-engine-glow',
               'driver': (111, 292, 176)},
    'tender': {'size': (470, 300), 'rail': 290, 'small': [(112, 248), (358, 248)], 'couplings': [(12, 185), (458, 185)], 'glow': 'train-tender-glow'},
    'goods': {'size': (470, 300), 'rail': 290, 'small': [(112, 248), (358, 248)], 'couplings': [(12, 185), (458, 185)], 'floor': 166},
    'benches': {'size': (470, 300), 'rail': 290, 'small': [(112, 248), (358, 248)], 'couplings': [(12, 185), (458, 185)], 'floor': 166, 'seats': [(150, 112), (300, 112)]},
    'wheel': {'radius': 60, 'pin': 27}, 'small wheel': {'radius': 42}, 'rod': {'long': 152},
}


class Bench(Picture):
    """A picture that is only worked on where a part lies: a train has some hundred rivets."""

    def __init__(self, wide, high, whole=None, at=(0, 0)):
        self.size, self.at = (wide, high), at
        if whole is None:
            super().__init__(wide, high)
        else:
            rows, columns = slice(at[1] * FINE, (at[1] + high) * FINE), slice(at[0] * FINE, (at[0] + wide) * FINE)
            self.rgb, self.alpha = whole.rgb[rows, columns], whole.alpha[rows, columns]

    def part(self, x0, y0, x1, y1):
        """The piece of it round these points, with room for a shadow."""
        if self.at != (0, 0): return self  # already a piece
        x0, y0 = max(self.at[0], int(x0) - 6), max(self.at[1], int(y0) - 6)
        x1, y1 = min(self.at[0] + self.size[0], int(x1) + 12), min(self.at[1] + self.size[1], int(y1) + 13)
        return Bench(max(1, x1 - x0), max(1, y1 - y0), self, (x0, y0))

    def grid(self):
        x, y = super().grid()
        return x + self.at[0], y + self.at[1]

    def over(self, rgb, alpha, shade=0.0, off=(2.2, 3.2)):
        whole = self.rgb, self.alpha
        super().over(rgb, alpha, shade, off)
        whole[0][...], whole[1][...] = self.rgb, self.alpha
        self.rgb, self.alpha = whole

    def lay(self, tone, a, b, high, seed, shade=0.35, **look):
        here = self.part(min(a[0], b[0]) - high / 2, min(a[1], b[1]) - high / 2, max(a[0], b[0]) + high / 2, max(a[1], b[1]) + high / 2)
        Picture.lay(here, tone, *((x - here.at[0], y - here.at[1]) for x, y in (a, b)), high, seed, shade, **look)
        return self


# ---------- shapes, as distances from their edge inwards in px of the finished picture

def box(p, x0, y0, x1, y1, r=3.0):
    gx, gy = p.grid()
    dx, dy = np.abs(gx - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(gy - (y0 + y1) / 2) - (y1 - y0) / 2 + r
    return r - np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - np.minimum(np.maximum(dx, dy), 0)


def disc(p, x, y, r):
    gx, gy = p.grid()
    return r - np.hypot(gx - x, gy - y)


def outline(p, points):
    mask = np.zeros(p.alpha.shape, np.uint8)
    cv2.fillPoly(mask, [np.round((np.array(points, float) - p.at) * FINE).astype(np.int32)], 1)
    return (cv2.distanceTransform(mask, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - mask, cv2.DIST_L2, 5)) / FINE


def along(p, points, half):
    gx, gy = p.grid()
    near = np.full(gx.shape, 1e6, np.float32)
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        t = np.clip(((gx - ax) * (bx - ax) + (gy - ay) * (by - ay)) / max(1e-6, (bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        near = np.minimum(near, np.hypot(gx - ax - t * (bx - ax), gy - ay - t * (by - ay)))
    return half - near


def bent(*points, steps=14):
    """A smooth line through points."""
    q, out = [points[0], *points, points[-1]], []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
        for t in np.linspace(0, 1, steps, endpoint=False):
            out.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out + [points[-1]]


def worn(p, tone, seed, much=0.07):
    """Metal that has been outside for years: cloudy, darker in patches, never blank."""
    rng, shape = np.random.default_rng(seed), p.alpha.shape
    cloud = noise(rng, *shape, 13 * FINE, 17 * FINE) * much + noise(rng, *shape, 3 * FINE, 4 * FINE) * much * 0.5
    return np.array(tone, np.float32) * (1 + np.clip(cloud, -0.2, 0.2))[..., None]


def metal(p, inside, tone, seed=1, shade=0.3, line=0.8, round_=4.0, strength=0.3):
    rows, columns = np.where((inside > 0).any(1))[0], np.where((inside > 0).any(0))[0]
    x, y = p.at
    here = p.part(columns[0] / FINE + x, rows[0] / FINE + y, columns[-1] / FINE + x, rows[-1] / FINE + y)
    top, left = (here.at[1] - y) * FINE, (here.at[0] - x) * FINE
    inside = inside[top:top + here.alpha.shape[0], left:left + here.alpha.shape[1]]
    here.shape(inside * FINE, worn(here, tone, seed), shade, line=line, round_=round_, strength=strength, tone=INK)
    return p


def barrel(p, x0, x1, y, r, tone, seed, staves=0):
    """A lying cylinder: lit from above, dark below, a little light from the ground at its lower edge. staves: boards round it, so many on the side that is seen."""
    p = p.part(x0, y - r, x1, y + r)
    gx, gy = p.grid()
    turn = np.arcsin(np.clip((gy - y) / r, -1, 1))  # -90° at the top
    lit = 0.5 + 0.62 * np.clip(np.cos(turn + 0.95), 0, 1) ** 1.3 + 0.1 * np.clip((turn - 1.0) / 0.57, 0, 1)
    rng, colour = np.random.default_rng(seed), worn(p, tone, seed)
    if staves:
        part = (turn / np.pi + 0.5) * staves
        number, joint = np.floor(part).astype(int), np.abs(part - np.round(part)) * r * np.pi * np.maximum(np.cos(turn), 0.12) / staves
        grain = np.vstack([cv2.resize(wood, (gx.shape[1], 182), interpolation=cv2.INTER_CUBIC)] * 3)
        rows = np.clip(((part * 26 + number * 37) % 540), 0, 545).astype(int)
        colour = np.array(tone, np.float32) * (1 + (grain[rows, np.arange(gx.shape[1])[None, :]] - 1) * 1.1) * (1 + 0.07 * rng.standard_normal(staves + 2)[np.clip(number, 0, staves + 1)])[..., None]
        colour = colour * (1 - 0.55 * np.clip(1.3 - joint, 0, 1))[..., None]
    inside = np.minimum(np.minimum(gx - x0, x1 - gx), r - np.abs(gy - y))
    return p.shape(inside * FINE, colour * lit[..., None], 0.35, line=0.8, round_=2, strength=0, tone=INK)


def hoop(p, x, y, r, half, tone=BRASS):
    """A band round the boiler."""
    barrel(p, x - half, x + half, y, r, tone, int(x))
    rivets(p, [(x, y + np.sin(turn) * r) for turn in (-0.75, 0.0, 0.75)], 1.9, np.array(tone) * 1.12)


def rivets(p, places, r=2.1, tone=STEEL):
    for x, y in places:
        here = p.part(x - r, y - r, x + r, y + r)
        here.shape(disc(here, x, y, r) * FINE, tone, 0.25, line=0.35, round_=r, tone=INK)


def spread(a, b, n):
    return [(a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)) for i in range(n)]


def embers(p, inside, seed, size=17.0, within=True):
    """Embers heaped up within a shape, piece by piece from the back to the front: dark crusts, glowing where they touch. Lays them dull; returns how hot every point is, 0 to 1.
    within: nothing looks out of the shape (behind a window)."""
    base = inside if within else inside - size * 0.55  # a heap has the outline of its pieces
    rng, heat = np.random.default_rng(seed), np.clip(base, 0, 1) * 0.8
    p.shape(base * FINE, (126, 52, 34), 0, line=0.6, round_=3, strength=0.1, tone=INK)
    down, side = size * 0.46, size * 0.8
    for row in range(int(p.size[1] / down)):
        for column in range(int(p.size[0] / side) + 1):
            x, y = (column + 0.5 * (row % 2)) * side + rng.uniform(-3, 3), row * down + rng.uniform(-2, 2)
            if not (0 <= x < p.size[0] and 0 <= y < p.size[1]) or inside[int(y * FINE), int(x * FINE)] < (1 if within else 3): continue
            half, turns = size * rng.uniform(0.4, 0.62), np.sort(rng.uniform(-0.3, 0.3, 9) + np.linspace(0, 2 * np.pi, 9, endpoint=False))
            here = p.part(x - size, y - size, x + size, y + size)
            lump = outline(here, [(x + np.cos(a) * half * rng.uniform(0.82, 1.1), y + np.sin(a) * half * rng.uniform(0.68, 0.95)) for a in turns])
            (gx, gy), box_ = here.grid(), (slice(here.at[1] * FINE, None), slice(here.at[0] * FINE, None))
            window = tuple(slice(one.start, one.start + long) for one, long in zip(box_, lump.shape))
            if within: lump = np.minimum(lump, inside[window])
            own, low = rng.uniform(0.15, 1) ** 1.6, np.clip(0.5 + (gy - y) / size, 0, 1)
            vein = np.clip(1 - np.abs(noise(rng, *lump.shape, 4 * FINE, 5 * FINE)) / 0.26, 0, 1) * own
            hot = np.clip(np.clip(1 - lump / (size * 0.17), 0, 1) ** 1.3 * (0.2 + 0.8 * low) * (0.5 + 0.5 * own) + vein, 0, 1)
            crust = np.array((80, 62, 56), np.float32) * (rng.uniform(0.82, 1.12) + 0.3 * np.clip((-(gx - x) * 0.6 - (gy - y) * 0.8) / size, -1, 1))[..., None]
            here.shape(lump * FINE, crust * (1 - hot[..., None] * 0.8) + np.array((164, 66, 38), np.float32) * hot[..., None] * 0.8, 0, line=0.45, round_=3, strength=0.12, tone=INK)
            cover = np.clip(lump + 0.5, 0, 1)
            heat[window] = heat[window] * (1 - cover) + hot * cover
    return heat


def slit(inside):
    """How bright a slit in the iron is: most in its middle."""
    return np.clip(inside, 0, 1) * (0.42 + 0.5 * np.clip(inside / 4, 0, 1))


def glow(size, heat, spread_=(3.0, 11.0)):
    """The light of the embers alone: laid over the thing, stronger and weaker."""
    p = Bench(*size)
    near, far = (cv2.GaussianBlur(heat, (0, 0), s * FINE) for s in spread_)
    much = np.clip(heat * 0.85 + near * 0.55 + far * 0.6, 0, 1)
    warm, bright = np.array((212, 88, 38), np.float32), np.array((250, 192, 108), np.float32)
    p.rgb = warm + (bright - warm) * (np.clip(heat * 1.1 - 0.25, 0, 1) ** 1.3)[..., None]
    p.alpha = np.where(much > 0.012, much, 0)
    return p.done()


# ---------- the parts

def coupling(p, back, front, y):
    metal(p, along(p, [(back + 26, y), (back + 9, y), (back + 5, y - 7), (back + 9, y - 12)], 3.0), STEEL, 3, line=0.6, round_=3)
    metal(p, along(p, [(front - 26, y), (front - 10, y)], 3.0), STEEL, 4, line=0.6, round_=3)
    p.shape((2.8 - np.abs(disc(p, front - 5, y, 0) + 7)) * FINE, STEEL, 0.3, line=0.6, round_=3, tone=INK)


def engine():
    at = PLACES['engine']; p = Bench(*at['size']); y, r = 208, 66
    coupling(p, *(x for x, _ in at['couplings']), at['couplings'][0][1])
    for x in (232, 384): metal(p, box(p, x - 21, 300, x + 21, 362, 4), PLATE, x, line=0.7)
    for x, _ in at['small']: metal(p, box(p, x - 17, 306, x + 17, 372, 4), PLATE, x, line=0.7)
    # what clears the way in front: slats down to just above the rail
    for i in range(5): p.lay(TAR, (562 + i * 6, 300), (566 + i * 13, 396), 9, 80 + i, shade=0.35)
    p.lay(TEAK, (558, 393), (626, 393), 10, 90, shade=0.4)
    metal(p, along(p, [(586, 306), (602, 388)], 2.6), STEEL, 91, line=0.6, round_=2.6)
    p.lay(WALNUT, (24, 299), (594, 299), 27, 5, shade=0.2)
    metal(p, box(p, 24, 306, 594, 313, 2), STEEL, 6, shade=0.15, line=0.6, round_=2)
    rivets(p, spread((40, 309.5), (580, 309.5), 19), 1.8)
    for x in (238, 470): metal(p, outline(p, [(x - 30, 287), (x - 20, 262), (x + 20, 262), (x + 30, 287)]), PLATE, x, line=0.7)
    # boiler: dark staves under brass hoops; its front an iron drum with a door
    barrel(p, 188, 512, y, r, TEAK, 11, staves=13)
    for x in (206, 268, 436, 498): hoop(p, x, y, r + 1.5, 4.5)
    barrel(p, 506, 556, y, r + 5, PLATE, 12)
    metal(p, outline(p, bent((555, y - 58), (566, y - 38), (571, y), (566, y + 38), (555, y + 58), steps=10)), PLATE, 13, line=0.8, round_=9)
    metal(p, box(p, 551, y - 66, 558, y + 66, 3), BRASS, 14, line=0.6, round_=3)
    rivets(p, [(514, y + np.sin(a) * 71) for a in np.linspace(-1.2, 1.2, 9)], 2.0)
    # the dome, the whistle, and where others have a chimney a brass cap with slits: only light and a spark come out
    metal(p, outline(p, [(249, 150), (252, 134), (292, 134), (295, 150)]), BRASS, 15, round_=5)
    metal(p, outline(p, bent((254, 136), (255, 114), (264, 101), (272, 98), (280, 101), (289, 114), (290, 136), steps=10)), AGED, 16, round_=13, strength=0.28)
    metal(p, box(p, 222, 122, 227, 148, 2), BRASS, 17, line=0.6); metal(p, box(p, 219, 108, 230, 125, 4), BRASS, 18, line=0.6, round_=4)
    metal(p, outline(p, [(447, 150), (452, 136), (452, 98), (488, 98), (488, 136), (493, 150)]), PLATE, 19, round_=9)
    metal(p, outline(p, [(441, 100), (436, 66), (442, 58), (498, 58), (504, 66), (499, 100)]), AGED, 20, round_=10, strength=0.26)
    slits = [box(p, x - 3.2, 68, x + 3.2, 92, 3) for x in (453, 470, 487)]
    for one in slits: p.shape(one * FINE, (96, 44, 32), 0, line=0.7, round_=2, strength=0, tone=INK)
    metal(p, outline(p, bent((434, 59), (446, 49), (470, 44), (494, 49), (506, 59), steps=10)), PLATE, 21, round_=7)
    metal(p, disc(p, 470, 42, 5), AGED, 22, line=0.6, round_=5)
    # copper pipe from the dome to the front, the hand rail on its posts
    metal(p, along(p, bent((284, 122), (308, 119), (392, 119), (412, 124), (418, 146)), 4.2), COPPER, 23, line=0.6, round_=4.2)
    metal(p, along(p, [(204, 172), (506, 172)], 2.0), BRASS, 24, line=0.5, round_=2)
    rivets(p, spread((206, 172), (498, 172), 5), 3.4, BRASS)
    # the window to the embers: brass frame, iron bars, a sill
    x, half, high = 352, 62, 35
    metal(p, box(p, x - half - 9, y + 5 - high - 9, x + half + 9, y + 5 + high + 9, 24), BRASS, 25, shade=0.45, round_=5)
    p.shape(box(p, x - half, y + 5 - high, x + half, y + 5 + high, 17) * FINE, (54, 28, 26), 0, line=0.8, round_=6, strength=-0.3, tone=INK)
    gx, _ = p.grid()
    heap = np.minimum(box(p, x - half + 1, y + 5 - high + 1, x + half - 1, y + 5 + high - 1, 16), p.grid()[1] - (y - 6 + 8 * np.sin(gx / 17.0 + 0.6) + 5 * np.sin(gx / 7.0)))
    heat = embers(p, heap, 31, 15)
    for k in range(-2, 3): metal(p, box(p, x + k * 24 - 2.2, y + 5 - high - 1, x + k * 24 + 2.2, y + 5 + high + 1, 2), PLATE, 40 + k, shade=0.3, line=0.55, round_=2.2)
    rivets(p, [(x + sx * (half + 4.5), y + 5 + sy) for sx in (-1, 1) for sy in (-14, 14)] + [(x + k, y + 5 + s * (high + 4.5)) for k in (-40, 0, 40) for s in (-1, 1)], 2.0, BRASS)
    # cab: open above, so that whoever drives is seen; boards below, a bent roof
    for post in (47, 175): p.lay(WALNUT, (post, 92), (post, 288), 13, 100 + post, shade=0.35, light=0.6)
    for i, tone in enumerate((TEAK, WALNUT, TEAK, WALNUT)): p.lay(tone, (40, 201 + i * 24), (182, 201 + i * 24), 24, 110 + i, shade=0.3)
    metal(p, box(p, 36, 184, 186, 191, 3), BRASS, 26, line=0.6, round_=3)
    for post in (47, 175): metal(p, box(p, post - 6, 193, post + 6, 286, 2), PLATE, post, line=0.6, round_=2); rivets(p, spread((post, 201), (post, 273), 4), 1.9)
    roof = [(18, 100), *bent((18, 92), (62, 76), (111, 70), (160, 76), (206, 92), steps=10), (206, 100), *bent((206, 100), (160, 87), (111, 82), (62, 87), (18, 100), steps=10)]
    p.shape(outline(p, roof) * FINE, worn(p, TAR, 27, 0.1), 0.45, line=0.9, round_=5, tone=INK)
    # lamp in front
    metal(p, box(p, 528, 118, 537, 142, 2), STEEL, 28, line=0.6)
    metal(p, box(p, 516, 90, 548, 122, 9), AGED, 29, round_=10, strength=0.26)
    metal(p, outline(p, [(526, 91), (529, 82), (539, 82), (542, 91)]), PLATE, 30, line=0.7)
    metal(p, outline(p, [(546, 94), (557, 86), (557, 126), (546, 118)]), AGED, 31, line=0.7)
    pane = box(p, 555, 88, 561, 124, 3)
    p.shape(pane * FINE, (214, 188, 138), 0, line=0.6, round_=2, tone=INK)
    lit = np.clip(np.maximum.reduce([heat, *[slit(one) for one in slits], np.clip(pane, 0, 1) * 0.8]), 0, 1)
    air = np.clip(box(p, x - half, y + 5 - high, x + half, y + 5 + high, 17) / 8, 0, 1) * 0.3
    bars = np.max([np.clip(box(p, x + k * 24 - 2.2, y - 34, x + k * 24 + 2.2, y + 44, 2) + 0.5, 0, 1) for k in range(-2, 3)], 0)
    return p.done(), glow(at['size'], np.maximum(lit, air) * (1 - 0.8 * bars))


def under(p, at):
    """What all wagons stand on: couplings, axle guards, the beam."""
    coupling(p, *(x for x, _ in at['couplings']), at['couplings'][0][1])
    for x, y in at['small']:
        metal(p, outline(p, [(x - 34, 196), (x + 34, 196), (x + 15, y + 8), (x - 15, y + 8)]), PLATE, x, line=0.7)
    p.lay(WALNUT, (30, 185), (440, 185), 25, 6, shade=0.2)
    metal(p, box(p, 30, 191, 440, 197, 2), STEEL, 7, shade=0.15, line=0.6, round_=2)
    rivets(p, spread((44, 194), (426, 194), 13), 1.8)


def tender():
    """Iron, for what lies in it glows: riveted plates in a wooden frame, slits in the wall."""
    at = PLACES['tender']; p = Bench(*at['size'])
    under(p, at)
    top = [(48, 90), *bent((60, 72), (112, 52), (170, 34), (236, 26), (300, 36), (356, 50), (404, 70), steps=8), (422, 90), (422, 104), (48, 104)]
    heat = embers(p, outline(p, top), 33, 22, within=False)
    metal(p, box(p, 40, 84, 430, 172, 4), PLATE, 34, shade=0.4, round_=5)
    slits = [box(p, x - 24, 118, x + 24, 128, 5) for x in (104, 192, 278, 366)]
    for one in slits: p.shape(one * FINE, (96, 44, 32), 0, line=0.8, round_=2, strength=0, tone=INK)
    metal(p, box(p, 34, 77, 436, 88, 4), BRASS, 35, round_=4)
    for x in (47, 148, 235, 322, 423):
        p.lay(TEAK, (x, 72 if x in (47, 423) else 86), (x, 176), 13, 200 + x, shade=0.4, light=0.6)
        rivets(p, [(x, 100), (x, 160)])
    for a, b in ((47, 148), (148, 235), (235, 322), (322, 423)): rivets(p, spread((a + 16, 162), (b - 16, 162), 5), 1.8)
    return p.done(), glow(at['size'], np.maximum.reduce([heat * (p.grid()[1] < 77), *[slit(one) for one in slits]]))


def goods():
    """Open, for sacks, planks and baskets: its wall 1.25 cells high, its posts 1.45."""
    at = PLACES['goods']; p = Bench(*at['size'])
    under(p, at)
    p.lay(INSIDE, (40, 122), (430, 122), 92, 5, shade=0, light=0.3)
    for i, tone in enumerate((TEAK, WALNUT, TEAK)): p.lay(np.array(tone) * (1 + 0.03 * i), (36, 90 + i * 31), (434, 90 + i * 31), 29, 120 + i, shade=0.4)
    for x in (47, 148, 235, 322, 423):
        p.lay(WALNUT, (x, 42 if x in (47, 423) else 70), (x, 176), 15, 220 + x, shade=0.45, light=0.7)
        rivets(p, [(x, y) for y in (90, 121, 152)], 2.4)
    for x in (47, 423): metal(p, box(p, x - 9, 38, x + 9, 47, 3), BRASS, x, line=0.7, round_=3)
    return p.done()


def benches():
    """Two benches to sit on, one behind the other, a low wall and a hand rail."""
    at = PLACES['benches']; p = Bench(*at['size'])
    under(p, at)
    for x, seat in at['seats']:
        for leg in (x - 34, x + 30): p.lay(TAR, (leg, seat + 4), (leg, 172), 11, 300 + leg, shade=0.3)
        p.lay(WALNUT, (x - 42, seat + 8), (x - 60, seat - 62), 12, 320 + x, shade=0.35, light=0.6)
        for k in (0, 1): p.lay(TEAK, (x - 51 - k * 7, seat - 16 - k * 28), (x - 56 - k * 7, seat - 36 - k * 28), 17, 330 + x + k, shade=0.35)
        p.lay(TEAK, (x - 48, seat), (x + 44, seat), 13, 340 + x, shade=0.4)
    p.lay(TEAK, (36, 160), (434, 160), 27, 130, shade=0.4)
    for x in (47, 423):
        p.lay(WALNUT, (x, 42), (x, 176), 15, 230 + x, shade=0.45, light=0.7)
        metal(p, box(p, x - 9, 38, x + 9, 47, 3), BRASS, x, line=0.7, round_=3); rivets(p, [(x, 153), (x, 167)], 2.2)
    metal(p, along(p, [(47, 118), (423, 118)], 2.4), BRASS, 36, line=0.5, round_=2.4)
    rivets(p, [(47, 118), (423, 118)], 4, BRASS)
    return p.done()


def wheel(radius, spokes, pin=0):
    """Iron tyre, slim spokes, brass hub. pin: how far from the middle the coupling rod sits, straight to the right; opposite lies the weight that balances it."""
    size = radius * 2 + 12; p = Bench(size, size); m = size / 2; gx, gy = p.grid(); far = np.hypot(gx - m, gy - m); even = {'strength': 0, 'tone': INK}
    p.shape((4.0 - np.abs(far - radius - 0.5)) * FINE, worn(p, STEEL, 51), 0, line=0.5, **even)  # the rim that keeps it on the rail
    for i in range(spokes):
        a = 2 * np.pi * (i + 0.5) / spokes
        p.shape(along(p, [(m, m), (m + np.cos(a) * (radius - 6), m + np.sin(a) * (radius - 6))], radius * 0.05) * FINE, worn(p, WALNUT, 52), 0.15, line=0.55, **even)
    if pin:
        turn = np.arctan2(gy - m, -(gx - m))
        p.shape(np.minimum(np.minimum(far - radius * 0.56, radius * 0.84 - far), (0.62 - np.abs(turn)) * far) * FINE, worn(p, PLATE, 53), 0.15, line=0.6, **even)
    p.shape((radius * 0.085 - np.abs(far - radius * 0.86)) * FINE, worn(p, PLATE, 54), 0.15, line=0.6, **even)
    p.shape((radius * 0.055 - np.abs(far - radius * 0.97)) * FINE, worn(p, STEEL, 55) * 1.08, 0, line=0.4, **even)
    p.shape((radius * 0.2 - far) * FINE, worn(p, BRASS, 56), 0.25, line=0.7, **even)
    p.shape((radius * 0.08 - far) * FINE, worn(p, PLATE, 57), 0.15, line=0.6, **even)
    if pin: p.shape(disc(p, m + pin, m, 7) * FINE, worn(p, STEEL, 58), 0.2, line=0.6, **even)
    return p.done()


def rod():
    """It joins the pins of the two large wheels: always level, it goes round with them."""
    long = PLACES['rod']['long']; p = Bench(long + 32, 32)
    metal(p, box(p, 16, 11.5, long + 16, 20.5, 3), STEEL, 61, round_=4)
    p.shape(box(p, 34, 14.6, long - 2, 17.4, 1.4) * FINE, np.array(PLATE) * 0.85, 0, line=0.3, round_=1, tone=INK)
    for x in (16, long + 16):
        metal(p, disc(p, x, 16, 11), BRASS, 62, round_=6); metal(p, disc(p, x, 16, 4.6), PLATE, 63, line=0.6)
    return p.done()


def rail(bed):
    """One cell of track that joins on to itself: an iron rail on two sleepers, seen from the side; bed: with the gravel it lies in on the ground."""
    wide = round(CELL); p = Bench(wide * 3, 44); rng = np.random.default_rng(71)
    if bed:
        p.shape(box(p, -30, 19, wide * 3 + 30, 39, 4) * FINE, (84, 74, 64), 0, line=0, round_=3, strength=0, tone=INK)
        stones = sorted(((x, y, r, t) for x, y, r, t in zip(rng.uniform(0, wide, 150), rng.uniform(17, 38, 150), rng.uniform(3.0, 5.4, 150), rng.random(150))), key=lambda one: one[1])
        for x, y, r, t in stones:
            for k in range(3):
                here = p.part(x + k * wide - r, y - r, x + k * wide + r, y + r); gx, gy = here.grid()
                here.shape((r - np.hypot(gx - x - k * wide, (gy - y) * 1.35)) * FINE, np.array((128, 118, 106)) * (0.82 + 0.34 * t), 0.2, line=0.4, round_=4, tone=INK)
    for k in range(6): p.lay(TAR if k % 2 else np.array(TAR) * 1.08, (wide * (0.25 + 0.5 * k) - 21, 24), (wide * (0.25 + 0.5 * k) + 21, 24), 14, 72 + k % 2, shade=0.3)
    for y0, y1, tone in ((13, 17.5, PLATE), (6, 14, PLATE), (1, 7, STEEL)):
        metal(p, box(p, -30, y0, wide * 3 + 30, y1, 1.5), tone, 74, shade=0.2, line=0.5, round_=2.5)
    for k in range(6): metal(p, box(p, wide * (0.25 + 0.5 * k) - 7, 12, wide * (0.25 + 0.5 * k) + 7, 19, 2), STEEL, 75, line=0.45, round_=2)
    return p.done().crop((wide, 0, wide * 2, 44 if bed else 33))


PARTS = {
    'engine': lambda: dict(zip(('train-engine', 'train-engine-glow'), engine())), 'tender': lambda: dict(zip(('train-tender', 'train-tender-glow'), tender())),
    'goods': lambda: {'train-goods': goods()}, 'benches': lambda: {'train-benches': benches()},
    'wheel': lambda: {'train-wheel': wheel(60, 11, PLACES['wheel']['pin'])}, 'wheel-small': lambda: {'train-wheel-small': wheel(42, 9)},
    'rod': lambda: {'train-rod': rod()}, 'rail': lambda: {'train-rail': rail(False)}, 'bed': lambda: {'train-bed': rail(True)},
}

if __name__ == '__main__':
    for part in sys.argv[1:] or PARTS:
        for name, picture in PARTS[part]().items(): picture.save(ART / 'things' / f'{name}.webp', quality=88, method=6)
