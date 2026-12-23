# Paints the floor on top of the map's castles, public/art/map/ground/terrace.webp: large worn slabs in rows, calmer than the paving
# of the paths, brushed, with lighter edges and a little moss in some joints. Seamless, 512 x 512, as bright as the paving.
# Run by hand: python scripts/paint-terrace.py
from pathlib import Path
import numpy as np
from PIL import Image
from importlib import import_module

floors = import_module('paint-floors')
SIZE, ART = floors.SIZE, floors.ART
ROWS = [104, 84, 118, 92, 114]  # how high the rows are, px; together SIZE
JOINT = 2.2  # half as wide as a joint, px

def slabs(rnd):
    # -> how far every point is from the nearest joint, and the number of its slab
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(float)
    # no edge is quite straight
    x, y = x + 5 * (floors.waves(rnd, 70) - 0.5), y + 5 * (floors.waves(rnd, 70) - 0.5)
    y = y % SIZE
    far, number, top, count = np.full((SIZE, SIZE), 1e9), np.zeros((SIZE, SIZE), int), 0, 0
    for high in ROWS:
        row = (y >= top) & (y < top + high)
        parts = rnd.dirichlet(np.full(4, 26)) * SIZE
        along, left = (x - rnd.uniform(0, SIZE)) % SIZE, 0
        for wide in parts:
            here = row & (along >= left) & (along < left + wide)
            edge = np.minimum(np.minimum(along - left, left + wide - along), np.minimum(y - top, top + high - y))
            far[here], number[here] = edge[here], count
            left, count = left + wide, count + 1
        top += high
    return far, number, count

def terrace(seed=21):
    rnd = np.random.default_rng(seed)
    canvas = floors.patches(rnd, [[128, 121, 111], [134, 127, 117], [140, 133, 122], [146, 140, 129]], 70, 2.0)
    far, number, count = slabs(rnd)
    # each slab has its own shade, some warmer, some cooler
    shade, warm = 1 + rnd.normal(0, 0.035, count), rnd.normal(0, 0.025, count)
    canvas *= shade[number][..., None] * (1 + warm[number][..., None] * np.array([1, 0, -1.4]))
    rough = floors.waves(rnd, 7)
    worn = np.clip(1 - np.abs(far - 7) / 5, 0, 1) * np.clip(rough * 1.6 - 0.4, 0, 1)  # light on worn edges
    canvas *= 1 + 0.1 * worn[..., None]
    joint = np.clip(1.3 - far / (JOINT * (0.7 + 0.8 * rough)), 0, 1)[..., None]
    moss = np.clip(floors.waves(rnd, 90) * 3 - 1.9, 0, 1)[..., None]
    ink = np.array([92, 82, 74]) * (1 - moss) + np.array([98, 112, 70]) * moss
    canvas = canvas * (1 - 0.72 * joint) + ink * 0.72 * joint
    paving = np.asarray(Image.open(ART / 'map/ground/paving.webp').convert('L')).mean()
    return canvas * paving / (canvas @ [0.299, 0.587, 0.114]).mean()

if __name__ == '__main__':
    out = ART / 'map/ground/terrace.webp'
    Image.fromarray(terrace().clip(0, 255).round().astype(np.uint8)).save(out, quality=84, method=6)
    print(out.name, out.stat().st_size)
