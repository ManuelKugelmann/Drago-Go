# The ground of the number nests seen from straight above, as their board is: public/art/ground-moss.webp. The old temple's ground
# (public/art/ground-temple.webp) turned round, its bare earth overgrown with moss out of the forest's painted meadow. The same for wide windows (ground-moss-wide.webp out of ground-temple-wide.webp, see widen-grounds.py).
# Run by hand: python scripts/moss-ground.py
import cv2
import numpy as np
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
load = lambda name: np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32) / 255
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)


def overgrow(temple):
    high, wide = temple.shape[:2]
    h, s, v = np.moveaxis(cv2.cvtColor(temple, cv2.COLOR_RGB2HSV), 2, 0)

    # the earth: brown, one large piece in the middle; leaves and twigs on it stay as they are painted
    earth = ((h > 12) & (h < 50) & (s > .12) & (s < .42) & (v > .2) & (v < .62)).astype(np.uint8)
    earth = cv2.morphologyEx(earth, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); _, parts, sizes, _ = cv2.connectedComponentsWithStats(earth)
    earth = blur((parts == 1 + sizes[1:, 4].argmax()).astype(np.float32), 2.2)[..., None]

    grass = load('adventure/ground-forest-floor'); grass = np.tile(cv2.resize(grass, (384, 384), interpolation=cv2.INTER_AREA), (high // 384 + 1, wide // 384 + 1, 1))[:high, :wide]
    tone = np.array((.40, .43, .27), np.float32); grain = grass @ np.float32((.3, .59, .11)); grain = grain / blur(grain, 60)
    moss = tone * grain[..., None] ** .8
    light = blur(v, 14)[..., None]; moss = moss * (light / np.median(light[earth > .9])) ** 1.1  # the light of the painting stays
    noise = np.random.default_rng(3).normal(size=(high, wide)); bare = blur(noise, 46); bare = np.clip((bare / bare.std() - .35) / .5, 0, 1)[..., None]  # some earth shows through
    return temple * (1 - earth * (1 - .75 * bare)) + moss * earth * (1 - .75 * bare)


for name, quality in (('', 80), ('-wide', 80)):
    target = ART / f'ground-moss{name}.webp'
    Image.fromarray((overgrow(load(f'ground-temple{name}')[:, ::-1]).clip(0, 1) * 255).round().astype(np.uint8)).save(target, quality=quality, method=6)
    print(target.name, target.stat().st_size // 1024, 'KB')
