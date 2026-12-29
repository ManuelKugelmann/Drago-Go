"""Things cut out of paintings on a plain grey ground: python scripts/cut-foods.py <folder with the paintings> [food | room] [names] -> public/art/things/<set>-*.webp

food: what dragons like best; room: what lies about in a child's room.

The ground and the shadow on it are found from the border inwards: they are as grey as it is and stop at the dark line round the thing.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent.parent / 'public/art/things'
SETS = {
    'food': {'nut': 'nut-8', 'fig': 'fig-8', 'chili': 'chili-8', 'icicle': 'icicle-3', 'cress': 'weed-8', 'salt': 'salt-3', 'comb': 'comb-3',
             'carrot': 'crop-foods-11/0', 'tomato': 'crop-foods-11/1', 'potato': 'crop-foods-11/2', 'strawberry': 'crop-foods-11/3', 'bread': 'crop-bread-11', 'pumpkin': 'crop-gourd-11'},
    'room': {'books': 'books-8', 'teddy': 'teddy-3', 'bricks': 'bricks-8', 'clothes': 'clothes-3', 'pens': 'pencils-3'},
}
ELSEWHERE = {'strawberry': 'farm/strawberry'}  # it is a berry, no food of its own: public/art/<this>.webp
IN_A_ROW = 4  # '<painting>/<n>': the n-th of so many side by side
CLOSED = {'clothes'}  # as grey as the ground in places, but without gaps
ONE = {'nut': [(0, 388), (362, 398)]}  # there are two in the painting, and they are counted: only what lies right of this column is taken, [from this row on, column]
WHICH = sys.argv[2] if len(sys.argv) > 2 else 'food'
TALL = 128  # points of the longer side
COLOURED, DARKER, LIGHTER = 7, 42, 5  # how far the ground may be from the colour of the border (Lab)

for name, source in SETS[WHICH].items():
    if name not in (sys.argv[3:] or [name]): continue
    source, _, turn = source.partition('/')
    paint = np.asarray(Image.open(Path(sys.argv[1]) / f'{source}.png').convert('RGB'))
    lab = cv2.cvtColor(paint.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    border = np.median(np.concatenate([lab[:12].reshape(-1, 3), lab[-12:].reshape(-1, 3), lab[:, :12].reshape(-1, 3), lab[:, -12:].reshape(-1, 3)]), 0)
    away = lab - border
    grey = (np.hypot(away[..., 1], away[..., 2]) < COLOURED) & (away[..., 0] > -DARKER) & (away[..., 0] < LIGHTER)
    grey = ndi.binary_opening(grey, iterations=1)
    seeds = np.zeros_like(grey)
    seeds[[0, -1]] = seeds[:, [0, -1]] = True
    thing = ~ndi.binary_propagation(seeds & grey, mask=grey)
    for row, column in ONE.get(name, []): thing[row:, :column] = False
    parts, many = ndi.label(thing)
    sizes = ndi.sum(thing, parts, range(1, many + 1))
    largest = np.argsort(-sizes)[:IN_A_ROW if turn else 1]
    thing = parts == 1 + sorted(largest, key=lambda n: ndi.center_of_mass(parts == n + 1)[1])[int(turn or 0)]
    # gaps in it through which the ground is seen
    holes, count = ndi.label(thing & grey & (np.abs(away).sum(-1) < 6))
    for n in range(1, count + 1):
        if name not in CLOSED and (holes == n).sum() > 150: thing &= holes != n
    alpha = np.clip(ndi.gaussian_filter(ndi.binary_erosion(thing, iterations=1).astype(np.float32), 0.9), 0, 1)
    rows, columns = np.where(thing.any(1))[0], np.where(thing.any(0))[0]
    box = (columns[0] - 2, rows[0] - 2, columns[-1] + 3, rows[-1] + 3)
    # muted a little, as everything in the game is
    soft = paint.astype(np.float32)
    soft = soft.mean(-1, keepdims=True) + (soft - soft.mean(-1, keepdims=True)) * 0.94
    whole = np.dstack([soft * alpha[..., None], alpha * 255])[box[1]:box[3], box[0]:box[2]]
    high, wide = whole.shape[:2]
    size = (round(wide * TALL / max(high, wide)), round(high * TALL / max(high, wide)))
    small = np.stack([np.asarray(Image.fromarray(whole[..., k]).resize(size, Image.LANCZOS)) for k in range(4)], -1)
    small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
    file = OUT.parent / f"{ELSEWHERE.get(name, f'things/{WHICH}-{name}')}.webp"
    Image.fromarray(small.clip(0, 255).astype(np.uint8)).save(file, quality=86, method=6)
    print(name, size, file.stat().st_size)
