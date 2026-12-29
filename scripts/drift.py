"""Drifts of meadow flowers for the garden: blossoms cut out of our own meadow painting, each on a stem of its own among blades of grass. Used by scripts/paint-garden.py."""
import cv2
import numpy as np
from PIL import Image

from joinery import ART
from tone import to_lab

PAINTING = 'deep/meadow-wide-behind'
# the blossoms in it: middle x, y and what lies round it, px
BLOSSOMS = {
    'pink': ((1163, 1164, 36), (1799, 1162, 36), (1784, 1257, 40), (1253, 1239, 31)),
    'mauve': ((1154, 1247, 40), (1286, 1115, 23), (1810, 1004, 23)),
    'yellow': ((1227, 1192, 34), (1745, 1184, 34), (1411, 1277, 28)),
    'orange': ((1707, 1239, 37),),
    'white': ((1612, 1207, 31), (1440, 1143, 25), (1539, 1201, 22), (1134, 978, 25), (1342, 1226, 20)),
}
GREEN = np.float32((.50, .60, .28))
LIGHT = np.float32((.3, .59, .11))
_cut = {}


def blossom(kind, n):
    """RGBA 0..1: what is no green round the middle, and a thin line round it, a dark one of its own tone."""
    x, y, r = at = BLOSSOMS[kind][n % len(BLOSSOMS[kind])]
    if at not in _cut:
        piece = np.asarray(Image.open(ART / f'{PAINTING}.webp').convert('RGB').crop((x - r, y - r, x + r, y + r))).astype(np.float32) / 255
        lab = to_lab(piece) * 100; down, across = np.mgrid[-r:r, -r:r]
        own = ((lab[..., 1] > -5) & (lab[..., 0] > 48) & (np.hypot(down, across) < r * .93)).astype(np.uint8)
        names = cv2.connectedComponents(own, connectivity=4)[1]; middle = names[r - 5:r + 5, r - 5:r + 5]
        shape = cv2.morphologyEx((names == np.bincount(middle[middle > 0]).argmax()).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        rim = cv2.dilate(shape, np.ones((3, 3), np.uint8)); piece[shape == 0] = piece[shape > 0].mean(0) * .42
        grey = (piece @ LIGHT)[..., None]
        _cut[at] = np.dstack([grey + (piece - grey) * .95, cv2.GaussianBlur(rim.astype(np.float32), (0, 0), .7)]).astype(np.float32)
    return _cut[at]


class Bed:
    """A canvas over box = [x, y, width, height] in units, `fine` px to a unit, painted at twice the size."""
    def __init__(self, box, fine, seed):
        self.box, self.fine, self.rng = box, fine * 2, np.random.default_rng(seed)
        self.pre = np.zeros((round(box[3] * self.fine), round(box[2] * self.fine), 4), np.float32)  # colour times cover

    def fill(self, shape, colour, strength=1.0):
        at = ((np.float32(shape) - np.float32(self.box[:2])) * self.fine * 16).round().astype(np.int32)
        x0, y0 = np.maximum(at.min(0) // 16 - 2, 0); x1, y1 = at.max(0) // 16 + 3; part = self.pre[y0:y1, x0:x1]
        if not part.size: return
        cover = np.zeros(part.shape[:2], np.uint8); cv2.fillPoly(cover, [at - np.int32((x0, y0)) * 16], 255, cv2.LINE_AA, 4)
        a = (cover / 255 * strength)[..., None].astype(np.float32); part[:] = np.concatenate([np.float32(colour) * a, a], 2) + part * (1 - a)

    def blade(self, x, y, lean, high, wide, tone):
        """A leaf from its foot that bends to `lean`, with a dark line round it and the light on its left. Gives back its tip."""
        t = np.linspace(0, 1, 9)[:, None]; aside = np.float32((wide / 2, 0)) * (1 - t ** 1.8) + (.04, 0)
        line = np.float32((x, y)) + t * np.float32((lean * .2, -high * .8)) + t ** 2 * np.float32((lean * .8, -high * .2))
        for left, right, colour, strength in ((1.5, 1.5, tone * .42, .75), (1, 1, tone, 1), (1, -.1, np.minimum(tone * 1.2, 1), .8)):
            self.fill(np.concatenate([line - aside * left, (line + aside * right)[::-1]]), colour, strength)
        return line[-1]

    def lay(self, picture, x, y, wide, turn, flat):
        """flat: how much of its height is seen, 1 from straight above"""
        high, across = picture.shape[:2]; k = wide / across * self.fine; a = np.radians(turn)
        turned = np.float32([[np.cos(a), -np.sin(a)], [np.sin(a) * flat, np.cos(a) * flat]]) * k
        at = (np.float32((x, y)) - np.float32(self.box[:2])) * self.fine - turned @ np.float32((across / 2, high / 2))
        pre = picture.copy(); pre[..., :3] *= pre[..., 3:]
        if k < .7: pre = cv2.GaussianBlur(pre, (0, 0), .35 / k)
        out = cv2.warpAffine(pre, np.hstack([turned, at[:, None]]).astype(np.float32), self.pre.shape[1::-1]); self.pre = out + self.pre * (1 - out[..., 3:])

    def flower(self, kind, x, y, high, wide, tone):
        rng = self.rng; top = self.blade(x, y, rng.normal(0, high * .13), high, .9, tone * .9)
        for side in (-1, 1): self.blade(x, y, side * rng.uniform(.25, .6) * high, high * rng.uniform(.35, .62), wide * .17, tone * rng.uniform(.86, 1.12))
        self.lay(blossom(kind, int(rng.integers(9))), *top, wide, rng.uniform(-40, 40), rng.uniform(.66, .95))

    def picture(self):
        small = cv2.resize(self.pre, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
        return np.dstack([small[..., :3] / np.maximum(small[..., 3:], 1e-3), small[..., 3]]).clip(0, 1)


def drift(box, fine, kinds, groups, seed=5):
    """RGBA 0..1. kinds: names of blossoms, the first ones oftener; groups: (x, foot, half its width, how many flowers); in the middle of a group they stand higher."""
    bed = Bed(box, fine, seed); rng = bed.rng; places = []
    for x, y, across, many in groups:
        for u, v in rng.uniform(-1, 1, (many, 2)): places.append((x + across * u * abs(u) ** .2, y + across * .26 * v * np.sqrt(1 - .8 * u * u), 1 - .45 * u * u))
    for x, y, tall in sorted(places, key=lambda one: one[1]):
        near = .86 + (y + 6) / 110; tone = GREEN * np.float32((1, 1, rng.uniform(.85, 1.15))) * rng.uniform(.78, 1.12)
        for _ in range(6): bed.blade(x + rng.normal(0, 6), y + rng.uniform(-2, 1), rng.normal(1, 4.5), rng.uniform(5, 17) * tall * near, rng.uniform(.8, 1.5), tone * rng.uniform(.8, 1.12))
        if rng.random() < .3: bed.flower(kinds[-1], x + rng.normal(0, 7), y - 1, rng.uniform(10, 18) * near, rng.uniform(5, 7.5), tone)  # a young one
        kind = kinds[min(len(kinds) - 1, int(rng.exponential(1.0)))]
        bed.flower(kind, x, y, rng.uniform(20, 34) * tall * near, rng.uniform(11, 16) * near * (.8 if kind == 'white' else 1), tone)
    return bed.picture()
