"""The lawn of the garden in snow, public/art/garden/snow/lawn.webp, painted over: the wash that was there keeps its wall and its large light and shade; the wind has left its strokes on it, and a few
dry blades look out. The lawn without snow is made by paint-lawn.py.

  python scripts/paint-lawn-snow.py <folder with lawn-wash-snow.webp, which scripts/snow-garden.py makes>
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
BARE = ((90, 630, 80, 15), (732, 638, 74, 13), (1730, 630, 84, 15), (212, 512, 128, 26), (100, 556, 60, 11))    # and round the signposts and the nest: x, y, half its width and depth
FLOWERS = ((1180, 590), (395, 585), (1455, 520), (835, 495), (1290, 612), (1000, 440), (330, 452), (1535, 455), (700, 442), (1395, 436))  # where blades look out, in units
FINE = 2                                                                                         # blades are drawn so much larger
rng = np.random.default_rng(12)

step = lambda low, high, value: (lambda t: t * t * (3 - 2 * t))(np.clip((value - low) / (high - low), 0, 1))
soft = lambda field, across, down=None: cv2.GaussianBlur(field.astype(np.float32), (0, 0), across, sigmaY=down or across)
over = lambda under, colour, share: under * (1 - share[..., None]) + colour * share[..., None]
picture = lambda name: np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32)

wash = np.asarray(Image.open(Path(sys.argv[1]) / 'lawn-wash-snow.webp').convert('RGBA')).astype(np.float32)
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


def white():
    """Snow as the wind has left it, and dry blades that look out in a few places."""
    colours = to_lab(wash[..., :3] / 255).astype(np.float32) * 100
    much = laid(strokes('adventure/ground-snow-floor', 40), 900) * 0.9 + drift(90, 16) * 1.3 + drift(26, 5) * 0.5
    snow = to_rgb(np.dstack([np.minimum(colours[..., 0] + much * (0.35 + 0.65 * fades), 98.5), colours[..., 1] - 0.01 * much, colours[..., 2] + 0.16 * np.clip(much, -4, 3)]) / 100).clip(0, 1) * 255
    canvas = cv2.resize(snow.astype(np.float32), (W * FINE, H * FINE), interpolation=cv2.INTER_CUBIC).clip(0, 255).copy()
    for x, y in sorted(((x + rng.normal(0, 22)) / SCENE, (y + rng.normal(0, 5)) / SCENE) for x, y in FLOWERS + tuple(one[:2] for one in BARE) for _ in range(4)):
        tuft(canvas, x, y, NEAR[min(H - 1, int(y))] * rng.uniform(14, 28), np.float32((190, 166, 122)))
    return cv2.resize(canvas, (W, H), interpolation=cv2.INTER_AREA)


if __name__ == '__main__':
    out = np.dstack([over(wash[..., :3], white(), ground), wash[..., 3]]).clip(0, 255).round().astype(np.uint8)
    file = ART / 'garden/snow/lawn.webp'
    Image.fromarray(out, 'RGBA').save(file, quality=76, method=6)
    print(file.name, file.stat().st_size // 1000, 'KB')
