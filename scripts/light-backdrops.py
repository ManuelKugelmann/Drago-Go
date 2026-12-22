# Turns dark painted backdrops into a bright evening: cool blue-green shade, warm light, the drawing stays. Where the games write,
# in the middle of the picture, the light has a ceiling, so that even the small grey words (--muted) keep a contrast of 4.5.
# Run by hand, once per picture (a second run would only blur it): python scripts/light-backdrops.py <picture.webp> ...
import sys
from multiprocessing import Pool
import cv2
import numpy as np
from PIL import Image

MIDDLE = 0.36  # mean light before the ceiling, 0..1
KNEE, CEILING = 0.2, 0.285  # behind the writing: from the knee on the light rises more and more slowly up to the ceiling
LIGHT = np.array((.3, .59, .11))

def calm(colour):
    # the blotches that the packing left in even places go, lines and leaves stay
    smooth = colour.astype(np.float32)
    for _ in range(2): smooth = cv2.bilateralFilter(smooth, 11, 0.035, 7)
    wide = cv2.bilateralFilter(smooth, 25, 0.028, 14)
    light = (smooth @ LIGHT).astype(np.float32)
    detail = cv2.GaussianBlur(np.abs(light - cv2.GaussianBlur(light, (0, 0), 4)), (0, 0), 6)
    even = np.clip(1 - detail / 0.012, 0, 1)[..., None]
    return smooth * (1 - even) + wide * even

def writing(high, wide):
    # 1 where the games write, 0 at the sides and near the ground
    x, y = np.abs(np.linspace(-1, 1, wide))[None], np.linspace(0, 1, high)[:, None]
    ramp = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    return ramp((0.98 - x) / 0.3) * ramp((0.86 - y) / 0.16)

def lit(colour):
    light = colour @ LIGHT
    low, high = np.percentile(light, (1, 99.5))
    share, bend = np.clip((light - low) / (high - low), 0, 1), 1.0
    for _ in range(40): bend *= 0.95 if (0.06 + 0.86 * share ** bend).mean() < MIDDLE else 1.02
    new = 0.06 + 0.86 * share ** bend
    held = np.where(new > KNEE, KNEE + (CEILING - KNEE) * (1 - np.exp(-(new - KNEE) / (CEILING - KNEE))), new)
    new += (held - new) * writing(*new.shape)
    out = colour * (new / np.maximum(light, 0.02))[..., None]
    shade, sun = np.clip(1 - new / 0.45, 0, 1)[..., None], np.clip((new - 0.4) / 0.4, 0, 1)[..., None]
    return out * (1 + shade * np.array((-.12, .03, .08)) + sun * np.array((.08, .02, -.10)))

def work(path):
    out = lit(calm(np.asarray(Image.open(path).convert('RGB')) / 255))
    out += np.random.default_rng(1).normal(0, 0.004, out.shape[:2])[..., None]  # fine grain instead of steps in the sky
    Image.fromarray((out.clip(0, 1) * 255).round().astype(np.uint8)).save(path, quality=86, method=6)

if __name__ == '__main__':
    with Pool(6) as pool: pool.map(work, sys.argv[1:])
