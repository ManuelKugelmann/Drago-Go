"""The lake before the station as it goes on towards the child: public/art/station/water-near.webp, by code out of the painting behind it (builder/back-forest), which ends too far up.

Usage: python scripts/paint-near-lake.py [picture to look at: the painting with its lake below]
Water mirrors what stands over the horizon, so far below it as that is above; waves, seen by the same eye, larger the nearer they are, bend the picture, and near by one sees into the water.
The strip has the painting's scale and its middle. It begins BEGINS px (of the painting) under the horizon and is transparent there, so it lies over the end of the painting; where it ends it goes over into plain water (src/station/station.css).
"""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from joinery import ART

HORIZON, BEGINS, ENDS = 1019, 250, 2200   # px of the painting: where its horizon is; from here to there under it the strip goes
SMALLER = 0.6                             # of the painting's scale: it is soft, and nothing in it is small
WIDE, AT, SEES, GROWS = 84, 389, 1700, 0.72     # px: a wave is so wide so far under the horizon; how strong the eye's lens is; how fast waves get larger towards us
DEEP, PALE, DARK = (84, 134, 146), (206, 226, 226), (72, 112, 124)

painting = np.asarray(Image.open(ART / 'builder/back-forest.webp').convert('RGB'), np.float32); H, W = painting.shape[:2]
k, x = np.mgrid[BEGINS:ENDS:1 / SMALLER, 0:W:1 / SMALLER].astype(np.float32)
share = np.clip((k - AT) / 1311, 0, 1)   # 0 where the painting ends, 1 nearest the child
px = WIDE * (k / AT) ** GROWS                   # so wide is a wave here
far = SEES / WIDE / GROWS * (AT / k) ** GROWS; aside = (x - W / 2) / px


def waves(seed, long=1.0, turn=0.0, flat=0.62):
    """Unevenness of the water, -1 to 1 for the most part; long: size of a wave, turn: how far their backs lie aslant, flat: how long and thin they are, the less the longer."""
    grid = np.random.default_rng(seed).standard_normal((256, 256)).astype(np.float32)
    at = np.stack([(far + turn * aside) / long * 1.15 + 40, aside / long * flat + 90])
    return ndi.map_coordinates(grid, at, order=3, mode='grid-wrap') * 1.1


soft = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
mixed = lambda a, b, much: a + (np.asarray(b, np.float32) - a) * much[..., None]


def glints(long):
    """Thin strokes of light that end in points and lie together on the backs of the long waves."""
    stroke = 0.62 * waves(5, 0.72, 0.10, 0.34) + 0.36 * waves(6, 0.30, -0.06, 0.42) + 0.10 * waves(7, 0.12, 0, 0.5)
    return soft(stroke + 0.34 * long, 0.74, 0.82) * (0.7 + 0.3 * soft(waves(8, 0.5), -0.5, 0.5))


def lake():
    long, short, fine = waves(1, 2.6, 0.12), waves(2, 1.0, -0.08), waves(3, 0.45, 0.05); swell = 0.6 * long + 0.5 * short + 0.22 * fine
    sky = cv2.GaussianBlur(painting[:HORIZON], (0, 0), 5); high = cv2.GaussianBlur(sky, (0, 0), 40)
    up = np.clip(HORIZON - k * 0.94 - swell * px * 0.42, 60, HORIZON - 1); over = np.clip(x + (0.5 * waves(4, 1.6) + 0.3 * fine) * px * 0.35, 0, W - 1)
    seen = cv2.remap(sky, over, up, cv2.INTER_LINEAR); calm = cv2.remap(high, over, up, cv2.INTER_LINEAR); seen = mixed(seen, calm, soft(share, 0.05, 0.5) * 0.7)
    rgb = mixed(seen, DEEP, 0.44 + 0.34 * soft(share, 0, 0.8))
    rgb = mixed(rgb, DARK, soft(-swell, 0.35, 0.62) * 0.42)                                  # the side of a wave that is turned to us lets us look in
    rgb = mixed(rgb, PALE, glints(long) * (0.62 - 0.22 * share))                           # and some backs hold the sky
    rows = slice(int((AT - 90 - BEGINS) * SMALLER), int((AT - 8 - BEGINS) * SMALLER)); ours = cv2.resize(painting[HORIZON + AT - 90:HORIZON + AT - 8], (rgb.shape[1], rows.stop - rows.start), interpolation=cv2.INTER_AREA)
    off = ndi.gaussian_filter1d((ours - rgb[rows]).mean(0), 70, axis=0, mode='nearest')      # where they meet they have one tone
    return rgb + off * (1 - 0.75 * soft(share, 0, 0.7))[..., None]


if __name__ == '__main__':
    shows = soft(k, BEGINS, AT - 30) * (1 - soft(k, ENDS - 260, ENDS - 4)); rgb = lake().clip(0, 255); to = ART / 'station/water-near.webp'
    Image.fromarray(np.dstack([rgb, shows * 255]).round().astype(np.uint8)).save(to, quality=80, method=6); print(rgb.shape, to.stat().st_size, rgb[-60:].mean((0, 1)).round())
    if len(sys.argv) > 1:
        whole = np.zeros((HORIZON + ENDS, W, 3), np.float32); whole[:H] = painting; at = slice(HORIZON + BEGINS, HORIZON + ENDS)
        mine = np.asarray(Image.open(to).convert('RGBA').resize((W, ENDS - BEGINS)), np.float32); much = mine[..., 3:] / 255; whole[at] = whole[at] * (1 - much) + mine[..., :3] * much
        Image.fromarray(whole.astype(np.uint8)).save(sys.argv[1], quality=90)
