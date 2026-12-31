"""The wall of the garden as it stands behind the endless land, public/art/land/garden-wall.webp: a straight strip of it with the lawn before it, that goes on without an end.
The wall is laid like the one in the garden (dry_stone.py), in the haze of what is farther away; the lawn is the garden's own (public/art/garden/lawn.webp), brought to one light.

  python scripts/lay-land-wall.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from carry_by_seam import seam
from dry_stone import blurred, noise, painted, tuft

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
LONG, ABOVE, TALL, LAWN = 1900, 18, 104, 212  # px of the strip: how long, room over the wall, the wall, the lawn before it (`edge` and `tall` in src/data/land.js go by them)
LARGE = 2  # the stones are laid so much larger, as those of the garden
FROM, OVER = 470, 260  # px of the lawn's painting: a row under the foot of its wall; how far its two ends may meet
LAST = 70  # px at the lower edge in which the lawn becomes one colour: that one goes on below it
HAZE, FAR = np.float32((172, 178, 160)), 0.2  # what lies between it and the child
GREENS = np.float32([(70, 98, 58), (112, 142, 74), (168, 188, 104)])
FINE = 3
rng = np.random.default_rng(17)


def lawn():
    """A strip of the garden's lawn: the light even from end to end, its ends joined where it shows least."""
    grass = np.asarray(Image.open(ART / 'garden/lawn.webp').convert('RGB')).astype(np.float32)[FROM:FROM + LAWN, :LONG + OVER]
    tone = cv2.GaussianBlur(grass, (0, 0), sigmaX=12, sigmaY=8, borderType=cv2.BORDER_REPLICATE)  # its patches of light would be a little hill at every turn: they grow faint, the strokes stay
    grass += (tone.mean(1, keepdims=True) - tone) * 0.85
    start, end = grass[:, :OVER], grass[:, LONG:LONG + OVER]
    line = np.asarray(seam(np.abs(start - end).sum(-1) + 1e-3)[0])[:, None]
    cover = np.clip((np.arange(OVER)[None] - line) / 24 + 0.5, 0, 1)[..., None]  # 1: the start of the strip, 0: what comes after its end
    grass = np.concatenate([end * (1 - cover) + start * cover, grass[:, OVER:LONG]], 1)
    ends = np.clip((np.arange(LAWN) - LAWN + LAST) / (LAST - 2), 0, 1)[:, None, None]
    return grass + (grass[-LAST:].mean((0, 1)) - grass) * ends * ends * (3 - 2 * ends)


def green(light, _):
    light = float(np.clip(light, 0, 1)) * 2
    return GREENS[int(light)] + (GREENS[min(2, int(light) + 1)] - GREENS[int(light)]) * (light % 1)


long, high = LONG * LARGE, (ABOVE + TALL) * LARGE
crown = np.clip(TALL * LARGE + 9 * noise(rng, (1, long), 190)[0] + 7 * noise(rng, (1, long), 46)[0], TALL * LARGE - 30, high - 8)
stones = painted(long, high, crown, seed=41, small=1.6, damp=44)
stones = cv2.resize(np.dstack([stones[..., :3] * stones[..., 3:] / 255, stones[..., 3]]), (LONG, ABOVE + TALL), interpolation=cv2.INTER_AREA)
there = stones[..., 3:] / 255
stones[..., :3] += (HAZE * there - stones[..., :3]) * FAR

strip = np.zeros((ABOVE + TALL + LAWN, LONG, 4), np.float32)
strip[ABOVE + TALL:] = np.dstack([lawn(), np.full((LAWN, LONG), 255)])
shade = np.exp(-np.arange(LAWN) / 9)[:, None] * (0.34 + 0.05 * blurred(rng.standard_normal((1, LONG)), 30) * 10)
strip[ABOVE + TALL:, :, :3] *= 1 - shade[..., None]
strip[:ABOVE + TALL] = np.dstack([stones[..., :3] / np.maximum(there, 1e-3), stones[..., 3:]])
big = cv2.resize(strip, None, fx=FINE, fy=FINE, interpolation=cv2.INTER_LINEAR)
x = 20
while x < LONG - 24:
    tuft(big, x, lambda _: ABOVE + TALL, rng.uniform(0.35, 0.95), green, rng, FINE)
    x += rng.choice((14, 26, 70, 150))
strip = cv2.resize(big, (LONG, len(strip)), interpolation=cv2.INTER_AREA)
file = ART / 'land/garden-wall.webp'
Image.fromarray(strip.clip(0, 255).round().astype(np.uint8), 'RGBA').save(file, quality=80, method=6)
print(LONG, len(strip), file.stat().st_size)
