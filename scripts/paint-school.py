"""Things for the first start (public/art/school/): a school book for every subject, a wooden sign for a name, its hook with a cord, a wall of boards.

  python scripts/paint-school.py   -> book-math, book-german, book-english, book-italian (330 x 440); name-sign (600 x 120); name-hook (420 x 104);
                                      boards (800 x 1000) .webp
Books: the empty title field lies between 20 % and 84 % of the width and 15 % and 40 % of the height.
Sign and hook: the holes of the sign are at 15 % and 85 % of its width and 27 % of its height; the hook is 70 % as wide as the sign and the
ends of its cord, at its lower corners, lie in them.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'school'
patches = import_module('paint-stones').patches
FINE, INK = 2, np.array([58, 40, 28], np.float32)
BOOKS = {'math': (74, 104, 140), 'german': (158, 78, 60), 'english': (192, 146, 74), 'italian': (96, 128, 82)}  # quiet cloth: blue, brick red, ochre, green
CREAM, WOOD = (238, 226, 198), (178, 128, 82)


def mask(size, draw):
    """What draw(pen) paints white, 0 .. 1; its lengths are those of the finished picture."""
    big = Image.new('L', (size[0] * FINE, size[1] * FINE))
    draw(ImageDraw.Draw(big))
    return np.asarray(big, np.float32) / 255


def box(size, left, top, right, bottom, corner):
    return mask(size, lambda pen: pen.rounded_rectangle([v * FINE for v in (left, top, right, bottom)], corner * FINE, fill=255))


def lit(paint, height, strength=0.2):
    """Light from the upper left on a surface of this height."""
    down, right = np.gradient(ndimage.gaussian_filter(height, 1.2 * FINE / 2))
    light = np.clip((down * 1.2 + right) * strength, -1, 1)[..., None]
    return np.where(light < 0, paint * (1 + 0.6 * light), paint + (np.array([255, 246, 224]) - paint) * 0.55 * light)


class Picture:
    def __init__(self, wide, high):
        self.size, self.paint, self.alpha = (wide, high), np.zeros((high * FINE, wide * FINE, 3), np.float32), np.zeros((high * FINE, wide * FINE), np.float32)

    def lay(self, paint, share, line=1.7):
        """A part on top of the others, with an ink line around it."""
        if line:
            rim = np.clip(ndimage.gaussian_filter(share, 0.6), 0, 1)
            inner = ndimage.gaussian_filter(ndimage.minimum_filter(share, size=2 * round(line * FINE) + 1), 0.8)[..., None]
            paint, share = INK * (1 - inner) + paint * inner, rim
        self.paint = self.paint * (1 - share[..., None]) + paint * share[..., None]
        self.alpha = np.maximum(self.alpha, share)

    def save(self, name):
        whole = np.dstack([self.paint * self.alpha[..., None], self.alpha * 255]).clip(0, 255)  # colours of clear places do not bleed in
        small = np.stack([np.asarray(Image.fromarray(whole[..., c]).resize(self.size, Image.LANCZOS)) for c in range(4)], 2)
        small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
        Image.fromarray(small.clip(0, 255).astype(np.uint8)).save(OUT / f'{name}.webp', quality=86, method=6)
        print(name, self.size, round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')


def book(name, colour, seed):
    rng, size = np.random.default_rng(seed), (330, 440)
    full = (size[0] * FINE, size[1] * FINE)
    y, x = np.mgrid[0:full[1], 0:full[0]].astype(np.float32) / FINE
    one, cloth = Picture(*size), np.array(colour, np.float32)
    one.lay(np.broadcast_to(cloth * 0.72, (*y.shape, 3)), box(size, 12, 14, 325, 435, 13))  # the back cover
    leaves = np.array(CREAM, np.float32) * (0.9 + 0.07 * np.sin((x + y) * 2.1)[..., None])
    one.lay(leaves, box(size, 16, 12, 319, 429, 9), 1.2)
    cover = box(size, 4, 4, 313, 421, 13)
    weave = 0.5 * np.sin(x * 2.6) * np.sin(y * 2.6) + 0.5 * ndimage.gaussian_filter(rng.standard_normal(y.shape), 1.2) * 2
    paint = cloth * (1 + 0.03 * weave + 0.05 * patches(rng, full, 5) + 0.035 * patches(rng, full, 14))[..., None]
    height = 10 * np.clip(ndimage.distance_transform_edt(cover > 0.5) / (5 * FINE), 0, 1)
    height -= 7 * np.exp(-((x - 41) / 3.2) ** 2) + 3 * (x < 37)  # the joint beside the spine
    frame = np.maximum(box(size, 58, 24, 297, 401, 9) - box(size, 60.5, 26.5, 294.5, 398.5, 7), 0)
    height -= 4 * frame
    for at, corner in ((421, 1), (4, -1)):  # leather on the corners that get worn
        leather = cover * ((313 - x) + np.abs(at - y) < 50)
        paint = paint * (1 - leather[..., None]) + cloth * 0.62 * (1 + 0.06 * patches(rng, full, 40))[..., None] * leather[..., None]
        height += 3 * ndimage.gaussian_filter(leather, 1.5)
    paint = paint * (1 - 0.13 * (x < 37))[..., None]
    paint = lit(paint, height)
    edge = ndimage.distance_transform_edt(cover > 0.5) / FINE
    worn = np.clip(1 - edge / 7, 0, 1) * np.clip(patches(rng, full, 30) * 1.4, 0, 1)
    paint += (np.array(CREAM) - paint) * 0.4 * worn[..., None]
    one.lay(paint, cover, 2.4)
    field = box(size, 66, 66, 277, 176, 7)
    label = np.array(CREAM, np.float32) * (1 + 0.025 * patches(rng, full, 9) + 0.012 * rng.standard_normal(y.shape))[..., None]
    near = ndimage.distance_transform_edt(field > 0.5) / FINE
    label *= (1 - 0.13 * np.exp(-near / 7))[..., None]
    line = np.exp(-((near - 7) / 0.9) ** 2)[..., None] * 0.75
    one.lay(label * (1 - line) + cloth * 0.75 * line, field, 1.5)
    one.save(f'book-{name}')


def wood(rng, full, colour, cells=3):
    """Boards that run across: (paint, height)."""
    y, x = np.mgrid[0:full[1], 0:full[0]].astype(np.float32) / FINE
    bent = y + 5 * patches(rng, full, cells) + 1.2 * patches(rng, full, cells * 5)
    ring = np.sin(bent * 0.42 + 2.5 * patches(rng, full, 2)) * 0.5 + np.sin(bent * 1.15 + 4 * patches(rng, full, 4)) * 0.35
    fibre = ndimage.gaussian_filter(rng.standard_normal(y.shape), (0.7, 22)) * 5
    tone = 0.09 * np.round(ring * 3) / 3 + 0.035 * fibre + 0.04 * patches(rng, full, 6)
    return np.array(colour, np.float32) * (1 + tone)[..., None], ring * 1.4 + fibre * 0.7


def ragged(rng, size, box_of, deep):
    """A plank, its short ends uneven, its long sides nearly straight."""
    left, top, right, bottom = box_of
    points = [(left + rng.uniform(0, deep), v) for v in np.linspace(bottom - 3, top + 3, 7)] + [(v, top + rng.uniform(0, 2)) for v in np.linspace(left + 5, right - 5, 12)]
    points += [(right - rng.uniform(0, deep), v) for v in np.linspace(top + 3, bottom - 3, 7)] + [(v, bottom - rng.uniform(0, 2)) for v in np.linspace(right - 5, left + 5, 12)]
    return mask(size, lambda pen: pen.polygon([(a * FINE, b * FINE) for a, b in points], fill=255))


def sign():
    rng, size = np.random.default_rng(12), (600, 120)
    full = (size[0] * FINE, size[1] * FINE)
    one, face = Picture(*size), ragged(rng, size, (4, 4, 596, 108), 6)
    under = np.maximum(face, ndimage.shift(face, (8 * FINE, 0), order=0))
    paint, height = wood(rng, full, WOOD)
    one.lay(paint * 0.52, under, 2.2)
    paint, height = wood(rng, full, (204, 156, 104))
    height = height + 9 * np.clip(ndimage.distance_transform_edt(face > 0.5) / (5 * FINE), 0, 1)
    one.lay(lit(paint, height), face, 1.6)
    for at in (90, 510):
        one.lay(np.broadcast_to(INK * 0.8, one.paint.shape), mask(size, lambda pen: pen.ellipse([(at - 7) * FINE, 25 * FINE, (at + 7) * FINE, 39 * FINE], fill=255)), 0)
    one.save('name-sign')


def hook():
    size = (420, 104)
    one, (y, x) = Picture(*size), np.mgrid[0:size[1] * FINE, 0:size[0] * FINE].astype(np.float32) / FINE
    for ends in ((8, 98), (412, 98)):  # the cord, from the hook to the holes of the sign
        along = [(210 + (ends[0] - 210) * t, 33 + (ends[1] - 33) * t + 5 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 40)]
        rope = mask(size, lambda pen: (pen.line([(a * FINE, b * FINE) for a, b in along], fill=255, width=round(6.4 * FINE), joint='curve'), [pen.ellipse([(a - 3.2) * FINE, (b - 3.2) * FINE, (a + 3.2) * FINE, (b + 3.2) * FINE], fill=255) for a, b in (along[0], along[-1])]))
        turn = np.sin(x * 1.25 + (y if ends[0] < 210 else -y) * 1.6)[..., None]
        one.lay(np.array([196, 170, 124], np.float32) * (1 + 0.14 * turn), rope, 1.1)
    iron = np.array([96, 92, 92], np.float32)
    plate = box(size, 196, 2, 224, 30, 8)
    solid = lambda part, soft: lit(np.broadcast_to(iron, one.paint.shape), 9 * np.clip(ndimage.distance_transform_edt(part > 0.5) / (soft * FINE), 0, 1), 0.3)
    one.lay(solid(plate, 5), plate, 1.6)
    bend = [(210, 14), (210, 26), (209, 35), (203, 42), (195, 43), (188, 38), (187, 30)]
    arm = mask(size, lambda pen: (pen.line([(a * FINE, b * FINE) for a, b in bend], fill=255, width=9 * FINE, joint='curve'), [pen.ellipse([(a - r) * FINE, (b - r) * FINE, (a + r) * FINE, (b + r) * FINE], fill=255) for a, b, r in ((210, 14, 5.5), (187, 29, 6.5))]))
    one.lay(solid(arm, 4), arm, 1.6)
    one.save('name-hook')


def boards():
    """Planks one above the other, for the wall that the signs hang on; may be stretched."""
    rng, size = np.random.default_rng(5), (800, 1000)
    full, one = (size[0] * FINE, size[1] * FINE), Picture(*size)
    top = 3
    while top < 990:
        low = min(996, top + rng.uniform(112, 142))
        if 996 - low < 60: low = 996
        plank = ragged(rng, size, (4, top, 796, low + 1), 7)
        shade = rng.uniform(0.9, 1.04)
        paint, height = wood(rng, full, tuple(c * shade for c in (150, 112, 78)))
        height = height + 8 * np.clip(ndimage.distance_transform_edt(plank > 0.5) / (5 * FINE), 0, 1)
        one.lay(lit(paint, height, 0.16), plank, 1.8)
        for at in (30, 770):  # nails
            for down in (0.25, 0.75):
                spot = top + (low - top) * down
                nail = mask(size, lambda pen: pen.ellipse([(at - 5) * FINE, (spot - 5) * FINE, (at + 5) * FINE, (spot + 5) * FINE], fill=255))
                one.lay(np.broadcast_to(np.array([92, 84, 80], np.float32), one.paint.shape), nail, 1.2)
        top = low
    one.save('boards')


if __name__ == '__main__':
    import sys
    OUT.mkdir(exist_ok=True)
    jobs = [lambda n=n, c=c, i=i: book(n, c, 40 + i) for i, (n, c) in enumerate(BOOKS.items())] + [sign, hook, boards]
    for job in jobs if len(sys.argv) < 2 else [jobs[int(k)] for k in sys.argv[1:]]: job()
