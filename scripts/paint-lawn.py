"""The lawn of the garden, painted over, in summer and in snow: the wash that was there keeps its wall and its large light and shade; on it come the strokes of our own meadow, trodden earth where dragons
stand about, tufts and flowers in groups. What lies far back is small, pale and quiet. On the snow the wind has left its strokes, and a few dry blades
look out. -> public/art/garden/lawn.webp, garden/snow/lawn.webp

  python scripts/paint-lawn.py <folder with lawn-wash.webp and lawn-wash-snow.webp, which scripts/snow-garden.py makes>
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART
from tone import to_lab, to_rgb

SCENE = 1800 / 2160                                                                              # units of data/garden.js to a px
FOOT = ((0, 457), (276, 427), (471, 404), (643, 391), (804, 380), (1080, 376), (1356, 379), (1528, 388), (1700, 402), (1884, 420), (2034, 441), (2160, 457))  # px: where the wall meets it, as in snow-garden.py
BARE = ((90, 630, 80, 15), (732, 638, 74, 13), (1730, 630, 84, 15), (212, 512, 128, 26), (100, 556, 60, 11))    # trodden: x, y, half its width and depth, in units: at the signposts and round the nest
KEPT = ((600, 520, 230, 74), (960, 585, 190, 34), (1620, 545, 175, 50), (210, 495, 135, 52))      # what is built there stays free of tufts: the pond, the way, the beds, the nest
FLOWERS = ((1180, 590), (395, 585), (1455, 520), (835, 495), (1290, 612), (1000, 440), (330, 452), (1535, 455), (700, 442), (1395, 436))  # where a group of them grows, in units
BLOSSOMS = (((246, 242, 228), (226, 178, 74)), ((172, 150, 206), (232, 214, 150)), ((236, 206, 104), (190, 138, 54)), ((222, 156, 160), (240, 220, 160)))  # colour and heart: daisies, bellflowers, buttercups, clover
FINE = 2                                                                                         # blades are drawn so much larger
rng = np.random.default_rng(12)

step = lambda low, high, value: (lambda t: t * t * (3 - 2 * t))(np.clip((value - low) / (high - low), 0, 1))
soft = lambda field, across, down=None: cv2.GaussianBlur(field.astype(np.float32), (0, 0), across, sigmaY=down or across)
over = lambda under, colour, share: under * (1 - share[..., None]) + colour * share[..., None]
picture = lambda name: np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32)

wash, wash_snow = [np.asarray(Image.open(Path(sys.argv[1]) / f'lawn-wash{end}.webp').convert('RGBA')).astype(np.float32) for end in ('', '-snow')]
H, W = wash.shape[:2]
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
foot = soft(np.interp(np.arange(W), *zip(*FOOT))[None], 30)[0]
NEAR = 0.34 + 0.66 * np.clip((np.arange(H) - 376) / (H - 376), 0, 1)                             # how large a thing is there; 1 at the lower edge
ground = step(-1, 5, Y - foot)                                                                   # below the wall
fades = step(10, 170, Y - foot)                                                                  # quiet far back


def drift(across, down):
    field = soft(rng.standard_normal((H, W)), across, down)
    return field / (field.std() * 2)


def laid(texture, across):
    """A picture that goes on over its edges, laid on the ground as it is seen from where we stand. across: px it is wide at the lower edge"""
    high, wide = texture.shape[:2]
    down = np.cumsum(1 / (NEAR * 0.52))                                                          # the ground is seen at a slant
    u, v = (X - W / 2) / NEAR[:, None] / across * wide, np.broadcast_to((down / across * wide)[:, None], (H, W))
    small = cv2.GaussianBlur(np.tile(texture, (3, 3, 1)[:texture.ndim]), (0, 0), 0.8)[high:2 * high, wide:2 * wide]
    return cv2.remap(small, (u % wide).astype(np.float32), (v % high).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)


def strokes(name, large=22):
    """Light and dark of the brush in a picture of ground, without its large patches."""
    light = to_lab(picture(name)[..., :3] / 255)[..., 0].astype(np.float32) * 100
    tiled = np.tile(light, (3, 3))
    return (light - soft(tiled, large)[len(light):2 * len(light), len(light):2 * len(light)])


def grass():
    colours = to_lab(wash[..., :3] / 255).astype(np.float32) * 100
    light = np.where(ground > 0, soft(colours[..., 0], 1), colours[..., 0])
    broad = drift(120, 30) * 1.7 + drift(38, 9) * 1.1
    much = laid(strokes('race/forest-ground'), 560)
    # the wash is nearly white in its light: grass in the sun is not
    calm = light - np.maximum(light - 74, 0) * 0.52 - 3.5
    a = colours[..., 1] - 1.6 * step(70, 90, light) - 0.7 * broad * 0.4
    b = colours[..., 2] * 1.06 + broad * 0.8
    lawn = np.dstack([calm + broad + much * (0.4 + 0.62 * fades), a + much * -0.05, b + much * 0.12])
    return over(wash[..., :3], to_rgb(lawn / 100).clip(0, 1) * 255, ground)


def spot(x, y, half, deep):
    return np.hypot((X * SCENE - x) / half, (Y * SCENE - y) / deep)


def trodden(under):
    """Earth looks out where the grass is worn: ragged, with single stones, and never one clean edge."""
    worn = np.max([1.25 - spot(*one) for one in BARE], 0) + 0.34 * drift(30, 7) + 0.2 * drift(9, 3)
    earth = laid(picture('farm/soil-hard')[..., :3], 620)
    earth = earth * (1.16, 1.24, 1.22) + (14, 20, 16)
    thin = step(0.1, 0.62, worn)
    out = over(under, under * (1.03, 0.94, 0.8), step(-0.25, 0.4, worn) * 0.6)                    # dry grass round it
    return over(out, earth, thin * 0.86 * ground)


def blade(canvas, x, y, lean, long, wide, tones):
    """One blade from its foot at x, y (px) that bends over to `lean`: a dark one, and its upper half once more in the light."""
    t = np.linspace(0, 1, 7)[:, None]
    line = np.float32((x, y)) + t * np.float32((lean * 0.25, -long * 0.75)) + t ** 2 * np.float32((lean * 0.75, -long * 0.25))
    aside = np.float32((wide / 2, 0)) * (1 - t ** 1.6)
    for from_, tone in enumerate(tones):
        shape = np.concatenate([(line - aside)[2 * from_:], (line + aside)[2 * from_:][::-1]]) * FINE * 16
        cv2.fillPoly(canvas, [shape.round().astype(np.int32)], [float(c) for c in tone], cv2.LINE_AA, 4)


def tuft(canvas, x, y, size, tone):
    """tone: of the grass it stands in"""
    for lean in np.sort(rng.normal(0, 0.42, rng.integers(8, 15)))[::-1]:
        long = size * rng.uniform(0.6, 1.1) * (1 - 0.3 * min(1, abs(lean)))
        lit = 1.09 - 0.16 * lean + rng.normal(0, 0.04)                                            # what leans to the left lies in the light
        blade(canvas, x + rng.normal(0, size * 0.16), y + rng.normal(0, size * 0.03), lean * size * 0.8, long, max(0.9, size * 0.075), [tone * (1, 1.02, 0.92) * (0.76 + (lit - 0.76) * part) for part in (0, 0.55, 1)])


def blossom(canvas, x, y, size, colour, heart, tone):
    blade(canvas, x + rng.normal(0, size * 0.4), y, 0, size * 2.6, max(1, size * 0.2), (tone * 0.7, tone * 0.84))
    top, at = y - size * 2.6, lambda a, b: [round(a * FINE * 16), round(b * FINE * 16)]
    oval = lambda a, b, w, h, c: cv2.ellipse(canvas, at(a, b), at(w, h), rng.uniform(-14, 14), 0, 360, [float(v) for v in c], -1, cv2.LINE_AA, 4)
    oval(x, top, size * 0.62, size * 0.42, np.float32(colour) * 0.76)
    oval(x - size * 0.08, top - size * 0.08, size * 0.5, size * 0.3, np.float32(colour))
    oval(x, top - size * 0.02, size * 0.17, size * 0.11, np.float32(heart))


def grown(lawn):
    """Tufts in groups, few between them, and flowers in groups: each in the light of the grass it stands in."""
    canvas = cv2.resize(lawn.astype(np.float32), (W * FINE, H * FINE), interpolation=cv2.INTER_CUBIC).clip(0, 255).copy()
    tones, thick = np.dstack([soft(lawn[..., c], 9) for c in range(3)]), drift(64, 20)
    free = lambda x, y: all(((x * SCENE - a) / c) ** 2 + ((y * SCENE - b) / d) ** 2 > 1 for a, b, c, d in KEPT)
    low, grows = lambda x: foot[min(W - 1, max(0, int(x)))], []
    for x, y in zip(rng.uniform(0, W, 5200), 380 + (H + 20 - 380) * rng.uniform(0, 1, 5200) ** 0.85):
        if y > low(x) + 7 and free(x, y) and rng.random() < step(0.15, 1.1, thick[min(H - 1, int(y)), int(x)]) * 0.62 + 0.012: grows.append((y, x, None))
    for x_, y_, half, deep in BARE:                                                               # it grows more thickly round what is worn
        for angle in rng.uniform(0, 2 * np.pi, 15): grows.append(((y_ + np.sin(angle) * deep * rng.uniform(0.9, 1.3)) / SCENE, (x_ + np.cos(angle) * half * rng.uniform(0.9, 1.25)) / SCENE, None))
    for i, (cx, cy) in enumerate(FLOWERS):
        for _ in range(rng.integers(16, 30)):
            x, y = (cx + rng.normal(0, 36)) / SCENE, (cy + rng.normal(0, 8)) / SCENE
            if y > low(x) + 10 and free(x, y): grows += [(y, x, BLOSSOMS[(i + (rng.random() < 0.16)) % len(BLOSSOMS)]), (y - 0.5, x + rng.normal(0, 9), None)]
    for y, x, flower in sorted(grows, key=lambda one: one[0]):
        size, tone = NEAR[min(H - 1, int(y))], tones[min(H - 1, max(0, int(y))), min(W - 1, max(0, int(x)))]
        if flower is None: tuft(canvas, x, y, size * rng.uniform(17, 38), tone)
        else: blossom(canvas, x, y, size * rng.uniform(6.5, 9.5), np.float32(flower[0]) * np.clip(tone.mean() / 150, 0.72, 1.04), flower[1], tone)
    return cv2.resize(canvas, (W, H), interpolation=cv2.INTER_AREA)


def white():
    """Snow as the wind has left it, and dry blades that look out in a few places."""
    colours = to_lab(wash_snow[..., :3] / 255).astype(np.float32) * 100
    much = laid(strokes('adventure/ground-snow-floor', 40), 900) * 0.9 + drift(90, 16) * 1.3 + drift(26, 5) * 0.5
    snow = to_rgb(np.dstack([np.minimum(colours[..., 0] + much * (0.35 + 0.65 * fades), 98.5), colours[..., 1] - 0.01 * much, colours[..., 2] + 0.16 * np.clip(much, -4, 3)]) / 100).clip(0, 1) * 255
    canvas = cv2.resize(snow.astype(np.float32), (W * FINE, H * FINE), interpolation=cv2.INTER_CUBIC).clip(0, 255).copy()
    for x, y in sorted(((x + rng.normal(0, 22)) / SCENE, (y + rng.normal(0, 5)) / SCENE) for x, y in FLOWERS + tuple(one[:2] for one in BARE) for _ in range(4)):
        tuft(canvas, x, y, NEAR[min(H - 1, int(y))] * rng.uniform(14, 28), np.float32((190, 166, 122)))
    return cv2.resize(canvas, (W, H), interpolation=cv2.INTER_AREA)


if __name__ == '__main__':
    lawn = over(grown(trodden(grass())), np.float32((198, 208, 168)), step(130, 0, Y - foot) * ground * 0.2)      # air lies on what is far
    for name, under, painted in (('garden/lawn', wash, lawn), ('garden/snow/lawn', wash_snow, white())):
        out = np.dstack([over(under[..., :3], painted, ground), under[..., 3]]).clip(0, 255).round().astype(np.uint8)
        Image.fromarray(out, 'RGBA').save(ART / f'{name}.webp', quality=76, method=6)
        print(name, (ART / f'{name}.webp').stat().st_size // 1000, 'KB')
