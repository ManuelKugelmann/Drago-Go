"""The field stones of the farm: python scripts/paint-farm-wall.py -> public/art/farm/{wall,edging,fallen-1,fallen-2}.webp

wall: what holds a step of the hill, laid like an old wall without mortar (dry_stone.py), with places where its upper stones are gone; long enough that no stone is seen twice in a window.
edging: the low row that borders a bed. What leaves a strip on one side comes in again on the other; its sizes are powers of two, so it can be repeated.
fallen: a few that lie at its foot.
How they stand in the ground: src/farm/ground.js, src/farm/bed.js.
"""
from pathlib import Path

import numpy as np
from PIL import Image

from dry_stone import noise, painted, smooth

ART = Path(__file__).resolve().parent.parent / 'public/art'
GAPS = ((620, 250, 46), (1890, 170, 34), (3010, 330, 52))  # px: middle, width, how deep


def crown_of(rng, wide, usual, sways, gaps=()):
    """How high the stones lie at every px across; sways: how much, over how many px."""
    crown = usual + sum(much * noise(rng, (1, wide), across)[0] for much, across in sways)
    x = np.arange(wide)
    for middle, across, deep in gaps:
        crown -= deep * smooth((1 - np.abs(x - middle) / across * 2) * 2.2)
    return crown


for name, wide, high, look in (
    ('wall', 4096, 256, {'usual': 226, 'sways': ((7, 210), (7, 46)), 'gaps': GAPS, 'small': 1.75, 'damp': 70, 'seed': 23}),
    ('edging', 1024, 128, {'usual': 92, 'sways': ((9, 90),), 'small': 2.3, 'damp': 50, 'seed': 12}),
):
    crown = np.minimum(crown_of(np.random.default_rng(look['seed']), wide, look['usual'], look['sways'], look.get('gaps', ())), high - 12)
    file = ART / f'farm/{name}.webp'
    Image.fromarray(painted(wide, high, crown, look['seed'], look['small'], look['damp']).round().astype(np.uint8), 'RGBA').save(file, quality=78, method=6)
    print(name, wide, high, file.stat().st_size)

for n, seed in enumerate((31, 33), 1):
    heap = Image.fromarray(painted(200, 120, np.full(200, 100), seed, small=1.5, damp=22, green=0.7, loose=True).round().astype(np.uint8), 'RGBA')
    file = ART / f'farm/fallen-{n}.webp'
    heap = heap.crop(heap.getchannel('A').point(lambda a: 255 * (a > 20)).getbbox())
    heap.save(file, quality=84, method=6)
    print(file.stem, *heap.size, file.stat().st_size)
