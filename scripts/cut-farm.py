"""The plants of the farm cut out of paintings on a plain grey ground: python scripts/cut-farm.py <folder with the paintings> [names] -> public/art/farm/<name>.webp

The ground is found from the border inwards and through the gaps between the stalks. A plant stands with its stalks on the lower edge of its picture.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from leaf_green import greened

OUT = Path(__file__).resolve().parent.parent / 'public/art/farm'
CHOSEN = {  # which of the paintings: farm-<this>.png
    'sprout': 'sprout-11', 'weed': 'weed-12', 'can': 'can-23',
    'cress-leaves': 'cress-leaves-12', 'cress-ripe': 'cress-ripe-13',
    'flowers-leaves': 'flowers-leaves2-11', 'flowers-tall': 'flowers-tall-11', 'flowers-ripe': 'flowers-ripe-12',
    'currants-leaves': 'currants-leaves-12', 'currants-tall': 'currants-tall-12', 'currants-ripe': 'currants-ripe-13', 'currants': 'bunch-12',
    'chili-leaves': 'chili-leaves-11', 'chili-tall': 'chili-tall-13', 'chili-ripe': 'chili-ripe-12',
    'flax-leaves': 'flax-leaves-12', 'flax-tall': 'flax-tall-12', 'flax-ripe': 'flax-ripe-12',
    'hazel-leaves': 'hazel-leaves-63', 'hazel-tall': 'hazel-tall-63', 'hazel-ripe': 'hazel-ripe-63',
    'cactus-leaves': 'cactus-leaves-62', 'cactus-tall': 'cactus-tall-63', 'cactus-ripe': 'cactus-ripe-63',
    'hive': 'hive-42', 'compost': 'compost-42', 'glass': 'glass-32',
}
# three stages side by side in one painting, crop-<this>.png: which of them, from the left
ROWS = {f'{crop}-{stage}': (f'{crop}-{seed}', which) for crop, seed in (('carrot', 12), ('potato', 11), ('tomato', 12), ('wheat', 12), ('strawberry', 11), ('pumpkin', 11)) for which, stage in enumerate(('leaves', 'tall', 'ripe'))}
ROWS['wheat-leaves'] = ('wheat-11', 0)
STANDS = {'wheat-tall': ((-0.3, 0.84), (0.26, 0.92), (0, 1))}  # one stalk is no field: copies of it, how far aside (shares of its height) and how high, the last one in front
TALL, BUILT = 192, 264  # points of the longer side; of what is built, which stands nearest
SHORT = {'hazel-leaves': 0.7, 'hazel-tall': 0.82, 'hazel-ripe': 0.8, 'carrot-leaves': 0.76, 'carrot-tall': 0.655, 'carrot-ripe': 0.725, 'pumpkin-tall': 0.67}  # only down to here, share of the painting: the bare stalks are too long for a small bush, and of a carrot only the shoulders look out of the earth
LIGHTER, FRESH = 0.84, 0.94  # small in the picture their lines would make them dark; muted a little, as everything in the game is
PAINTED_DULL = {'cactus-leaves': (0.7, 1.2), 'cactus-tall': (0.68, 1.25), 'cactus-ripe': (0.62, 1.4), 'hazel-ripe': (0.72, 1.12)}  # the same two for paintings that are greyer than the others
GREEN = {'cactus-leaves': 0.3, 'cactus-tall': 0.3, 'cactus-ripe': 0.3, 'currants': 0.6}  # how much of the garden's green its leaves get; without a row 0.85, what is built none
HELD = {'can': [(0.27, 0.46)], 'hive': [], 'compost': [], 'glass': []}  # partly as grey as the ground: its lines hold it together, only here (shares of the painting) one looks through it
HELD_NEAR = 26  # so its shadow is ground, too
NEAR, SMALL, GAP = 9, 90, 14  # how near to the ground's colour (Lab) is ground; points of a speck that goes; of a gap that is kept

OUT.mkdir(parents=True, exist_ok=True)
for name in sys.argv[2:] or [*CHOSEN, *ROWS]:
    row = ROWS.get(name)
    paint = np.asarray(Image.open(Path(sys.argv[1]) / (f'crop-{row[0]}.png' if row else f'farm-{CHOSEN[name]}.png')).convert('RGB'))
    lab = cv2.cvtColor(paint.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    rows, columns = np.mgrid[0:lab.shape[0], 0:lab.shape[1]].astype(np.float32)
    # the ground is not quite even: a plane through the border's colours
    edge = np.zeros(lab.shape[:2], bool)
    edge[:14] = edge[-14:] = edge[:, :14] = edge[:, -14:] = True
    base = np.stack([rows[edge], columns[edge], np.ones(edge.sum())], 1)
    ground = np.stack([np.stack([rows, columns, np.ones_like(rows)], -1) @ np.linalg.lstsq(base, lab[..., k][edge], rcond=None)[0] for k in range(3)], -1)
    away = np.linalg.norm(lab - ground, axis=-1)
    bare = away < (HELD_NEAR if name in HELD else NEAR)
    parts, many = ndi.label(bare)
    sizes = ndi.sum(bare, parts, range(1, many + 1))
    if name in HELD:
        thing = ~np.isin(parts, [parts[0, 0], *(parts[int(y * bare.shape[0]), int(x * bare.shape[1])] for x, y in HELD[name])])
    else:
        thing = ~np.isin(parts, 1 + np.where(sizes > GAP)[0])
    parts, many = ndi.label(thing, np.ones((3, 3)))
    sizes = ndi.sum(thing, parts, range(1, many + 1))
    thing = np.isin(parts, 1 + np.where(sizes > SMALL)[0])
    if row:  # each stage has a third of the painting: a piece belongs to the one its middle lies in, for their leaves may touch
        parts, many = ndi.label(thing, np.ones((3, 3)))
        sizes, middles = ndi.sum(thing, parts, range(1, many + 1)), ndi.center_of_mass(thing, parts, range(1, many + 1))
        thing = np.isin(parts, [n + 1 for n in range(many) if sizes[n] > 4 * SMALL and int(3 * middles[n][1] / thing.shape[1]) == row[1]])
    # soft edge: how far a point is on its way from the ground to the thing
    solid = ndi.binary_erosion(thing, iterations=1)
    alpha = np.where(solid, 1, np.clip((away - NEAR * 0.6) / (NEAR * 1.6), 0, 1) * ndi.binary_dilation(thing, iterations=1))
    colour = paint.astype(np.float32)
    lit = cv2.cvtColor(ground.astype(np.float32), cv2.COLOR_LAB2RGB) * 255
    colour = np.where(alpha[..., None] > 0.05, (colour - lit * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 0.05), colour).clip(0, 255)
    lighter, fresh = PAINTED_DULL.get(name, (LIGHTER, FRESH))
    colour = colour.mean(-1, keepdims=True) + (colour - colour.mean(-1, keepdims=True)) * fresh
    colour = 255 * (colour.clip(0, 255) / 255) ** lighter
    if name not in HELD: colour = greened(np.dstack([colour, alpha * 255]), GREEN.get(name, 0.85))[..., :3].astype(np.float32)
    thing[round(SHORT.get(name, 1) * thing.shape[0]):] = False
    down, across = np.where(thing.any(1))[0], np.where(thing.any(0))[0]
    whole = np.dstack([colour * alpha[..., None], alpha * 255])[max(0, down[0] - 2):down[-1] + 1, max(0, across[0] - 2):across[-1] + 3]
    if name in STANDS:
        tall, broad = whole.shape[:2]
        aside = round(max(abs(x) for x, _ in STANDS[name]) * tall)
        stand = np.zeros((tall, broad + 2 * aside, 4))
        for x, share in STANDS[name]:
            one = np.stack([np.asarray(Image.fromarray(whole[..., k].astype(np.float32)).resize((round(broad * share), round(tall * share)), Image.LANCZOS)) for k in range(4)], -1)
            left = round(aside + x * tall + (broad - one.shape[1]) / 2)
            under = stand[tall - one.shape[0]:, left:left + one.shape[1]]
            under[:] = one + under * (1 - one[..., 3:].clip(0, 255) / 255)
        whole = stand
    high, wide = whole.shape[:2]
    size = tuple(round(side * min(1, (BUILT if name in ('hive', 'compost', 'glass') else TALL) / max(high, wide))) for side in (wide, high))
    small = np.stack([np.asarray(Image.fromarray(whole[..., k].astype(np.float32)).resize(size, Image.LANCZOS)) for k in range(4)], -1)
    small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
    Image.fromarray(small.clip(0, 255).astype(np.uint8)).save(OUT / f'{name}.webp', quality=84, method=6)
    print(name, size, (OUT / f'{name}.webp').stat().st_size)
