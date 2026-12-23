"""Gives the evening backdrops of the mini-games a painted sky where they have only an empty dark one: the stars and the clouds
of our own night picture (public/art/start-night.webp), in the colours of each backdrop. What is painted there stays: only the
smooth area above is taken for sky. Free, nothing leaves the computer.

python scripts/paint-skies.py [out folder]    (default: the pictures in public/art are replaced; run it once on a picture)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
# mirrored, which part of the night sky (left, top, right, bottom), how far down it reaches (share of the height), how strong,
# where there is sky for certain (share of the height, in the middle). No two games have the same stars at the same place.
SKIES = {
    'game-pyramid': (False, (0, 0.14, 1, 1), 0.62, 0.9, 0.03), 'game-compare': (True, (0.22, 0.3, 1, 1), 0.6, 0.9, 0.03),
    'game-articles': (False, (0.3, 0, 0.95, 0.8), 0.72, 0.8, 0.03), 'game-bridge': (True, (0.1, 0.05, 0.75, 0.7), 0.6, 0.7, 0.03),
    'game-sentence': (True, (0, 0.24, 0.72, 0.95), 0.66, 0.9, 0.03), 'game-ride': (False, (0.12, 0.34, 1, 1), 0.58, 1.0, 0.03),
    'game-clock': (True, (0.2, 0, 0.8, 0.75), 0.8, 0.9, 0.3),
}
CORNER = (0.8, 0.24)  # a cloud is cut off there in the night picture, up on the right: it fades away
STARS = 1.7  # no star is lighter than so many times its sky: words stand on them
HILLS = 0.46  # from here down the night picture has hills
MOON = (0.5, 0.31, 0.62, 0.39)  # it would stand behind the words: left, top, right, bottom


def night():
    """How much lighter or darker than the plain sky each spot of the night picture is, three factors."""
    picture = np.asarray(Image.open(ART / 'start-night.webp').convert('RGB'), dtype=float)
    tall, wide = picture.shape[:2]
    sky = picture[:int(HILLS * tall)].copy()
    l, t, r, b = (int(share * size) for share, size in zip(MOON, (wide, tall, wide, tall)))
    left, right = sky[t:b, l - 6:l].mean(axis=1), sky[t:b, r:r + 6].mean(axis=1)
    way = np.linspace(0, 1, r - l)[None, :, None]
    sky[t:b, l:r] = left[:, None] * (1 - way) + right[:, None] * way
    plain = np.median(sky[:, int(0.35 * wide):int(0.62 * wide)], axis=1, keepdims=True)
    plain = ndimage.gaussian_filter1d(plain, 30, axis=0, mode='nearest')
    detail = (sky + 12) / (plain + 12)
    down, across = np.mgrid[0:detail.shape[0], 0:wide]
    away = np.clip(np.maximum((CORNER[0] - across / wide) / 0.12, (down / detail.shape[0] - CORNER[1]) / 0.1), 0, 1)[..., None]
    return 1 + (detail - 1) * away


def sky_of(picture, down, sure):
    """0..1 per spot: the smooth area round the place that is sky for certain."""
    tall, wide = picture.shape[:2]
    grey = picture.mean(axis=-1)
    edges = ndimage.gaussian_gradient_magnitude(grey, 1.2)
    smooth = ndimage.binary_opening(edges < 2.2, iterations=2)
    named, _ = ndimage.label(smooth)
    area = named == named[int(sure * tall), wide // 2]
    # wood and leaves are smooth in places, too, and may hang together with the sky by a gap in a line: they have another tint
    tint = picture / (grey[..., None] + 1)
    beside = np.median(tint[:, int(0.4 * wide):int(0.6 * wide)], axis=1, keepdims=True)
    area &= ndimage.gaussian_filter(np.abs(tint - beside).max(axis=-1), 2) < 0.13
    area = ndimage.binary_erosion(ndimage.binary_closing(area, iterations=6), iterations=2, border_value=1)
    rows = np.clip((down - np.arange(tall) / tall) / 0.22, 0, 1)[:, None]
    return ndimage.gaussian_filter(area.astype(float), 2.5) * rows * rows * (3 - 2 * rows)


def painted(name, detail):
    mirrored, (left, top, right, bottom), down, strong, sure = SKIES[name]
    picture = np.asarray(Image.open(ART / f'{name}.webp').convert('RGB'), dtype=float)
    tall, wide = picture.shape[:2]
    high = int(down * tall)
    part = detail[int(top * detail.shape[0]):int(bottom * detail.shape[0]), int(left * detail.shape[1]):int(right * detail.shape[1])]
    own = np.stack([np.asarray(Image.fromarray(part[..., k].astype(np.float32)).resize((wide, high), Image.LANCZOS)) for k in range(3)], axis=-1)
    if mirrored:
        own = own[:, ::-1]
    grown = np.ones_like(picture)
    grown[:high] = own
    where = sky_of(picture, down, sure)[..., None] * strong
    return np.clip(picture * (1 + (np.clip(grown, 0.6, STARS) - 1) * where), 0, 255).astype(np.uint8), where


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    detail = night()
    for name in SKIES:
        made, where = painted(name, detail)
        Image.fromarray(made).save(out / f'{name}.webp', quality=88, method=6)
        print(name, f'sky {100 * (where > 0.3).mean():.0f} %')
