"""Tools for things joined out of boards and metal (join-train.py, join-marketplace.py), on top of joinery.py: a picture that is only worked on where a part lies,
shapes as distances from their edge inwards, brass, iron and rivets."""
import cv2
import numpy as np

from joinery import FINE, Picture, noise, rope

WALNUT, TEAK, TAR, INSIDE = (112, 78, 54), (134, 95, 64), (82, 60, 46), (48, 36, 30)
BRASS, AGED, COPPER, STEEL, PLATE = (166, 130, 78), (140, 114, 78), (150, 100, 72), (104, 102, 102), (76, 74, 76)  # AGED: brass where the heat and the weather get at it
INK = (46, 32, 26)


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
        x0, y0 = (min(max(0, int(v) - 6), side - 1) for v, side in zip((x0, y0), self.size))
        x1, y1 = min(self.size[0], int(x1) + 12), min(self.size[1], int(y1) + 13)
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

    def paste(self, name, x, foot, wide, turn=0, tone=1, shade=0.4, box=None):
        here = self.part(x - wide, foot - wide * 2.2, x + wide, foot + wide * 0.3)
        Picture.paste(here, name, x - here.at[0], foot - here.at[1], wide, turn, tone, shade, box)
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


def rivets(p, places, r=2.1, tone=STEEL):
    for x, y in places:
        here = p.part(x - r, y - r, x + r, y + r)
        here.shape(disc(here, x, y, r) * FINE, tone, 0.25, line=0.35, round_=r, tone=INK)


def spread(a, b, n):
    return [(a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1)) for i in range(n)]


def coil(p, x, y, wide, high, turns, seed, thick=6.5):
    """Rope wound up; it hangs on a peg."""
    for i in range(turns):
        k = i / max(1, turns - 1)
        a = np.linspace(0, 2 * np.pi, 34)
        ring = [(x + np.cos(t) * (wide / 2 - k * wide * 0.13) + np.sin(t * 2 + i) * 1.2, y + np.sin(t) * (high / 2 - k * high * 0.1)) for t in a]
        here = p.part(x - wide / 2 - 8, y - high / 2 - turns * thick - 8, x + wide / 2 + 8, y + high / 2 + 8)
        rope(here, ring, thick, seed + i, 0.3)
