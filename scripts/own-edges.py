"""Solid things keep no pale fringe from the ground they were painted on: where the edge of a picture is half see-through and lighter than the thing, it takes the colour of the solid part
beside it. How much of it is seen stays, so no thing changes its shape. Not for what is light, water or glass.

  python scripts/own-edges.py [name ...]     public/art/<name>.webp; without names all of SOLID
Run again after one of them has been made anew; one that is done already stays as it is.
"""
import hashlib, json, sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = Path(__file__).resolve().parent
ART, GROUND = HERE.parent / 'public' / 'art', HERE / 'ground-colours.json'
SOLID = ('things/basket', 'things/basket-front', 'things/scales-post', 'things/scales-bowl', 'things/scoop-sack-1', 'things/gate', 'farm/hive', 'farm/compost', 'farm/currants')
FULL, CLEAR = 235, 8  # cover, of 255: from here on it is solid; below that there is nothing
LIGHTER = 6           # so much lighter than the thing, of 255, is a fringe
TONE = np.float32((0.3, 0.59, 0.11))


def own(a):
    """a: high x wide x 4, 0 .. 255. -> the same with edges in the thing's own colour"""
    colour, cover = a[..., :3], a[..., 3]
    solid = cover >= FULL
    y, x = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    beside = ndi.gaussian_filter(np.where(solid[..., None], colour, 0), (0.8, 0.8, 0)) / np.maximum(ndi.gaussian_filter(solid.astype(np.float32), 0.8), 1e-3)[..., None]
    beside = beside[y, x]
    fringe = ~solid & (cover > CLEAR) & (colour @ TONE > beside @ TONE + LIGHTER)
    return np.dstack([np.where(fringe[..., None], beside, colour), cover]), fringe


if __name__ == '__main__':
    ground = json.loads(GROUND.read_text(encoding='utf-8'))
    for name in sys.argv[1:] or SOLID:
        file = ART / f'{name}.webp'
        was = np.asarray(Image.open(file).convert('RGBA')).astype(np.float32)
        now, fringe = own(was)
        share = fringe.sum() / max(1, ((was[..., 3] > CLEAR) & (was[..., 3] < FULL)).sum())
        if share < 0.06: print(name, 'has none'); continue
        before = file.stat().st_size
        Image.fromarray((now.clip(0, 255) + 0.5).astype(np.uint8), 'RGBA').save(file, quality=86, method=6, alpha_quality=90)
        if name in ground: ground[name] = hashlib.sha1(file.read_bytes()).hexdigest()
        print(f'{name}: {share:.0%} of its edge, {before} -> {file.stat().st_size} bytes')
    GROUND.write_text(json.dumps(ground, indent=1) + '\n', encoding='utf-8')
