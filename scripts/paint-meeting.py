"""Cards for the lands where a dragon is met, made from our own painted pieces: sandstone, sand and a cactus for the
desert, dark rock with glowing cracks for the land of fire, a flat stone to stand on in the water, a berry bush in a wooden tub for the paving of the town.
Writes public/art/encounter/{rock-sand,sand,cactus,rock-fire,spikes-fire,spikes-fire-slim,stone-flat,berry-tub}.webp.

python scripts/paint-meeting.py
"""
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from brush import Canvas, oval

ART = Path(__file__).parent.parent / 'public/art'
OUT = ART / 'encounter'
SANDSTONE = ['#2a160d', '#7a3f1f', '#c4712f', '#eba552', '#ffd998']
SAND = ['#5a2c10', '#c9742a', '#ee9f42', '#fbbf62', '#ffe0a0']
BASALT = ['#0d0a10', '#231a22', '#3d2c33', '#614349', '#8d6460']
CACTUS = ['#16301f', '#2c5a30', '#4d8a3e', '#86b552', '#cfe07e']
WET = ['#10222b', '#2f4a52', '#5c7878', '#93aca4', '#d5e2d2']


def read(name, size=None):
    image = Image.open(ART / f'{name}.webp').convert('RGBA')
    if size: image = image.resize(size, Image.LANCZOS)
    return np.asarray(image).astype(np.float32) / 255


def save(name, rgb, alpha):
    ys, xs = np.nonzero(alpha > 0.03)
    whole = (np.dstack([rgb, alpha]).clip(0, 1) * 255).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(whole).save(OUT / f'{name}.webp', quality=86, method=4)
    print(name, whole.shape[1], whole.shape[0])


def light_of(art):
    """How light the painting is, 0 to 1, as if no moss grew on it."""
    r, g, b, _ = np.moveaxis(art, 2, 0)
    light = r * 0.3 + g * 0.59 + b * 0.11
    moss = cv2.GaussianBlur(((g - b) > 0.09).astype(np.float32), (0, 0), 1.2)
    return light * (1 + 0.45 * moss)


def ramp(light, colours):
    stops = np.array([[int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)] for c in colours])
    at = np.linspace(0, 1, len(stops))
    return np.dstack([np.interp(light, at, stops[:, i]) for i in range(3)]).astype(np.float32)


def stretched(light, alpha):
    low, high = np.percentile(light[alpha > 0.9], [2, 98])
    return ((light - low) / (high - low)).clip(0, 1)


def fiery(art, cracks):
    """Dark rock in the light of the lava: warm from below, and glowing where the painting has its cracks."""
    alpha = art[..., 3]
    light, height = light_of(art), alpha.shape[0]
    rgb = ramp(stretched(light, alpha) * 0.85, BASALT)
    warm = np.linspace(0, 1, height, dtype=np.float32)[:, None] ** 2
    rgb += warm[..., None] * stretched(light, alpha)[..., None] * np.array([0.5, 0.16, 0.02], np.float32)
    inside = cv2.erode(alpha, np.ones((3, 3), np.uint8), iterations=5) # the outline stays dark
    lines = cv2.morphologyEx(light, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    glow = ((lines - 0.10) * 7).clip(0, 1) * (inside > 0.95) * cracks
    halo = cv2.GaussianBlur(glow, (0, 0), 6) * 1.6
    rgb += halo[..., None] * np.array([0.8, 0.2, 0.03], np.float32)
    rgb = rgb * (1 - glow[..., None]) + glow[..., None] * np.array([1.0, 0.66, 0.22], np.float32)
    return rgb, alpha


def middle_spikes(rgb, alpha):
    """Only the two tall spikes in the middle, cut along the seams beside them: narrow enough to stand between the rocks of the painting."""
    ys, xs = np.nonzero(alpha > 0.03)
    rgb, alpha = rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), alpha[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    seams = [(91, 0), (91, 158), (84, 186), (70, 226), (46, 268), (40, 286), (300, 286), (286, 262), (272, 246), (258, 218), (249, 202), (249, 0)]
    big = np.zeros((alpha.shape[0] * 4, alpha.shape[1] * 4), np.uint8)
    cv2.fillPoly(big, [np.array(seams) * 4], 255)
    kept = np.minimum(alpha, cv2.resize(big, alpha.shape[::-1], interpolation=cv2.INTER_AREA).astype(np.float32) / 255)
    rim = 1 - cv2.erode(kept, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))  # the cut edges get the outline of the others
    dark = np.array([int(BASALT[0][i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
    return rgb * (1 - rim[..., None]) + dark * rim[..., None], kept


def cactus():
    """Three rounded limbs with ribs, light from the upper left, painted at four times the size."""
    big, high, wide = 4, 460, 260
    shape = (high * big, wide * big)
    rgb, whole = np.zeros((*shape, 3), np.float32), np.zeros(shape, np.float32)
    ys = np.arange(shape[0])
    wobble = np.random.default_rng(4)
    limbs = [([(135, 262), (226, 262), (226, 160)], 21), ([(120, 285), (46, 270), (40, 175)], 23), ([(130, 470), (124, 300), (132, 52)], 38)]
    for points, radius in limbs:
        # a smooth way through the points, drawn as discs; every disc knows how far to the side a pixel lies
        t = np.linspace(0, 1, 500)[:, None]
        a, b, c = (np.array(p, np.float32) * big for p in points)
        way = (a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t ** 2).astype(np.float32)
        gone = np.gradient(way, axis=0)
        gone /= np.linalg.norm(gone, axis=1, keepdims=True)
        path = np.ones(shape, np.uint8)
        cv2.polylines(path, [way.round().astype(np.int32)], False, 0, 1)
        far, near = cv2.distanceTransformWithLabels(path, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        py, px = np.nonzero(path == 0)
        lookup = np.zeros((near.max() + 1, 2), np.float32)
        lookup[near[py, px]] = np.stack([px, py], 1)
        foot = lookup[near]
        here = np.stack(np.meshgrid(np.arange(shape[1]), ys), 2).astype(np.float32)
        order = np.abs(way[None, ::10, 1] - foot[py, px][:, None, 1]).argmin(1) * 10
        along = np.zeros((near.max() + 1, 2), np.float32)
        along[near[py, px]] = gone[order]
        side = here - foot
        across = -(side[..., 0] * along[near][..., 1] - side[..., 1] * along[near][..., 0]) / (radius * big) # -1 left .. 1 right, going up
        mask = (radius * big - far).clip(-1, 1) * 0.5 + 0.5
        light = 0.74 - 0.34 * across - 0.30 * across ** 2 + 0.05 * cv2.GaussianBlur(wobble.normal(size=shape).astype(np.float32), (0, 0), 22) * 40
        rib = np.abs(((np.arcsin(across.clip(-1, 1)) / np.pi + 0.5) * 6) % 1 - 0.5)
        light = np.floor(light.clip(0, 0.99) * 5) / 5 * 0.5 + light * 0.5 - 0.30 * (rib < 0.09) + 0.07 * (rib > 0.40)
        paint = ramp(light.clip(0, 1), CACTUS)
        rim = far > (radius - 2.6) * big
        paint[rim] = [0.09, 0.13, 0.09]
        rgb = rgb * (1 - mask[..., None]) + paint * mask[..., None]
        whole = np.maximum(whole, mask)
    for angle in np.linspace(-2.7, -0.45, 7): # a flower on top
        at = (int((132 + 13 * np.cos(angle)) * big), int((18 + 11 * np.sin(angle)) * big))
        for size, tone in ((1.0, [0.35, 0.08, 0.16]), (0.78, [0.97, 0.45, 0.56])):
            for sheet, colour in ((rgb, tone), (whole, 1.0)):
                cv2.ellipse(sheet, at, (int(12 * big * size), int(6.5 * big * size)), float(np.degrees(angle)), 0, 360, colour, -1, cv2.LINE_AA)
    cv2.circle(rgb, (132 * big, 17 * big), 5 * big, [1.0, 0.86, 0.42], -1, cv2.LINE_AA)
    small = lambda sheet: cv2.resize(sheet, (wide, high), interpolation=cv2.INTER_AREA)
    alpha = small(whole)
    return small(rgb * whole[..., None]) / np.maximum(alpha, 0.01)[..., None], alpha


def flat_stone():
    """A low stone seen from above its front: the rock pressed flat, its light top drawn wide."""
    art = read('encounter/rock', (420, 150))
    alpha = art[..., 3]
    light = stretched(light_of(art), alpha)
    top = np.zeros_like(alpha)
    cv2.ellipse(top, (210, 58), (182, 46), 0, 0, 360, 1, -1, cv2.LINE_AA)
    top = cv2.GaussianBlur(top, (0, 0), 3)
    light = light * (0.55 + 0.25 * top) + 0.3 * top
    return ramp(light.clip(0, 1), WET), alpha


def berry_tub():
    """The berry bush in a tub of staves with two hoops: on paving a bush needs its own earth."""
    bush = Image.open(OUT / 'berry-bush.webp').convert('RGBA')
    wide, foot, middle = bush.width, 350, bush.width / 2
    canvas = Canvas(wide, foot + 4, 5)
    top, half, low = 226, 104, 84  # the rim, half its width, and that of the foot
    at = lambda angle, down: (middle + math.cos(angle) * (half + (low - half) * down), top + (foot - 14 - top) * down + math.sin(angle) * 17)
    canvas.solid(oval(middle, top, half, 17), (74, 54, 40), 0.3, 0.1, 3)
    edges = np.linspace(0, math.pi, 10)
    for i, (a, b) in enumerate(zip(edges, edges[1:])):  # staves from the right to the left
        light = 0.62 + 0.42 * (a + b) / 2 / math.pi
        colour = tuple(round(c * light * canvas.rng.uniform(0.94, 1.05)) for c in (166, 122, 80))
        canvas.solid([at(a, 0), at(b, 0), at(b, 1), at(a, 1)], colour, 0.25, 0.12, 2.6)
        for share in canvas.rng.uniform(0.25, 0.75, 2):
            canvas.line([at(a + (b - a) * share, 0.06), at(a + (b - a) * share, canvas.rng.uniform(0.5, 0.95))], 1.1, tuple(round(c * 0.72) for c in colour), 0.6)
    for down in (0.24, 0.8):
        canvas.bar([at(a, down) for a in np.linspace(0.12, math.pi - 0.12, 30)], 8, (92, 90, 92))
    leaves = Image.new('RGBA', canvas.picture.size)
    leaves.alpha_composite(bush)
    canvas.picture.alpha_composite(leaves)
    art = np.asarray(canvas.picture).astype(np.float32) / 255
    save('berry-tub', art[..., :3], art[..., 3])


if __name__ == '__main__':
    rock = read('encounter/rock')
    save('rock-sand', ramp(stretched(light_of(rock), rock[..., 3]), SANDSTONE), rock[..., 3])
    heap = read('adventure/spot-sand-heap', (384, 384))
    save('sand', ramp(stretched(light_of(heap), heap[..., 3]), SAND), heap[..., 3])
    save('cactus', *cactus())
    save('rock-fire', *fiery(rock, 1.0))
    spikes = fiery(read('adventure/cave-stalagmite'), 0.55)
    save('spikes-fire', *spikes)
    save('spikes-fire-slim', *middle_spikes(*spikes))
    save('stone-flat', *flat_stone())
    berry_tub()
