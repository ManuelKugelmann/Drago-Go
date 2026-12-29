"""The field stones of the farm, out of the six painted stones the game has (public/art/things/stone-<n>.webp): python scripts/join-field-stones.py -> public/art/farm/{wall,edging}.webp

wall: stones stacked as in a dry stone wall, no two rows and no two neighbours alike; edging: one row of them, as it borders a bed. What leaves a strip on one side comes in again on the
other, so it can be repeated; its sizes are powers of two for that. Where the stones stand in the ground: src/farm/ground.js, src/farm/bed.js.
"""
import random
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
STONES = [np.asarray(Image.open(ART / f'things/stone-{n}.webp').convert('RGBA')).astype(np.float32) / 255 for n in range(1, 7)]
FLAT = [3, 5, 4]  # those that lie well on top of a wall
GREY = 0.42  # so much of their own warm brown they lose beside the rocks of the farm
GAP = np.array([0.27, 0.25, 0.26])  # the dark between them
MIDDLE, KEPT, WASH = np.array([0.585, 0.57, 0.555]), 0.66, 5  # as calm as the wall of the garden: so much of what differs from this tone is kept, and the strokes run into one another so far, px
# rows from the top one down: [y of their feet, how high they are, narrowest, widest], shares of the height of the strip
WALL = {'size': (2048, 256), 'seed': 11, 'rows': [(0.34, 0.31, 0.36, 0.66), (0.52, 0.2, 0.16, 0.34), (0.82, 0.22, 0.18, 0.36), (0.63, 0.40, 0.34, 0.6), (0.98, 0.46, 0.42, 0.8)], 'back': (0.2, 1), 'overlap': 0.2}  # the small ones wedge the large ones
EDGE = {'size': (1024, 128), 'seed': 4, 'rows': [(0.97, 0.84, 0.72, 1.28)], 'back': None, 'overlap': 0.17}


def quiet(stone, light):
    grey = stone[..., :3] @ np.array([0.33, 0.5, 0.17])
    return np.dstack([(stone[..., :3] * (1 - GREY) + grey[..., None] * np.array([1.0, 0.985, 0.95]) * GREY) * light, stone[..., 3]])


def lay(strip, stone, x, y):
    """Over what is there, premultiplied; round the end of the strip."""
    high, wide = stone.shape[:2]
    rows = slice(max(0, y), min(strip.shape[0], y + high))
    part = stone[rows.start - y:rows.stop - y]
    columns = np.arange(x, x + wide) % strip.shape[1]
    alpha = part[..., 3:]
    strip[rows, columns] = np.dstack([part[..., :3] * alpha, alpha]) + strip[rows, columns] * (1 - alpha)


def row_of(rng, wide, high, narrowest, widest, overlap):
    """Widths that fill the strip just once."""
    widths = []
    while sum(widths) < wide:
        widths.append(rng.uniform(narrowest, widest) * high)
    return [one * wide / sum(widths) for one in widths]


def calm(colours):
    """Painted with a wide brush: fewer tones, no glare and no black."""
    washed = cv2.edgePreservingFilter((colours.clip(0, 1) * 255).astype(np.uint8), flags=1, sigma_s=WASH * 3, sigma_r=0.3)
    washed = cv2.bilateralFilter(washed, 0, 22, WASH).astype(np.float32) / 255
    return MIDDLE + (washed - MIDDLE) * KEPT


for name, plan in {'wall': WALL, 'edging': EDGE}.items():
    (wide, high), rng = plan['size'], random.Random(plan['seed'])
    strip = np.zeros((high, wide, 4), np.float32)
    if plan['back']:  # the earth behind the stones, not seen over their tops
        top, bottom = (round(one * high) for one in plan['back'])
        strip[top:bottom] = [*GAP, 1]
    for number, (feet, tall, narrowest, widest) in enumerate(plan['rows']):
        x, last = rng.uniform(0, wide), None
        widths = row_of(rng, wide, high, narrowest, widest, plan['overlap'])
        for i, across in enumerate(widths):
            kinds = [k for k in (FLAT if number == 0 and plan['back'] else range(6)) if k != last]
            last = rng.choice(kinds)
            up = tall * high * rng.uniform(0.86, 1.12)
            size = (round(across * (1 + plan['overlap'])), round(up))
            stone = cv2.resize(STONES[last], size, interpolation=cv2.INTER_AREA)
            stone = stone[:, ::-1] if rng.random() < 0.3 else stone
            lay(strip, quiet(stone, rng.uniform(0.9, 1.08)), round(x - size[0] * plan['overlap'] / 2), round(feet * high - size[1] + rng.uniform(-0.02, 0.02) * high))
            x += across
    alpha = strip[..., 3:]
    Image.fromarray((np.dstack([calm(strip[..., :3] / np.maximum(alpha, 1e-3)), alpha]).clip(0, 1) * 255).round().astype(np.uint8), 'RGBA').save(ART / f'farm/{name}.webp', quality=86, method=6)
    print(name, wide, high, (ART / f'farm/{name}.webp').stat().st_size)
