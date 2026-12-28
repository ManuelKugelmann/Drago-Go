"""What grows and stands in the valleys of the hollow world (src/data/valleyPlants.js) for the sheet of plants on the map: cuts single paintings on a plain background into
public/art/sprites/valley-<name>.webp. The background may be of any colour but one that is in the thing itself; it is taken out of the soft rim, too.
The paintings: FLUX.2 klein 4B on the owner's PC, after our own trees (garden/things/tree-green, sprites/tree-spruce, sprites/tree-linden, encounter/bush).

  python scripts/cut-valley-plants.py <folder of the paintings> <name>=<painting.png> …      e.g. palm=wild2-palm-1.png
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

SIDE = 256  # px: the longer side; a cell of the sheet is as large
TO = Path('public/art/sprites')
AIRY = {'palm', 'fan-palm', 'pine', 'willow', 'thorn', 'pear'}  # one sees through between their leaves and stems
PALE = {'basalt': 135}  # so light is the painter's shadow on white, or the gravel around it, at least


def cut(path, holes, pale):
    """holes: the ground is seen through between its leaves; else what is as pale as it within the thing belongs to the thing"""
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    rim = np.concatenate([im[:12].reshape(-1, 3), im[-12:].reshape(-1, 3), im[:, :12].reshape(-1, 3), im[:, -12:].reshape(-1, 3)])
    ground = np.median(rim, axis=0)
    off, high, low = np.linalg.norm(im - ground, axis=2), im.max(axis=2), im.min(axis=2)
    shadow = (low > pale) & (high - low < 26) & (ground.min() > 235)  # on white the painter lays a pale one beside the foot
    plain = ((off < 26) | shadow).astype(np.uint8)
    count, marks, stats, _ = cv2.connectedComponentsWithStats(plain, connectivity=4)
    x, y, w, h, size = stats.T
    outer = (x == 0) | (y == 0) | (x + w == im.shape[1]) | (y + h == im.shape[0])
    keep = outer | (holes & (size > 40))
    keep[0] = False
    air = keep[marks]
    near = cv2.dilate(air.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    alpha = np.where(near, np.clip((off - 16) / 60, 0, 1), 1.0)
    alpha[air] = 0
    # the thing itself: its largest piece and what is not far smaller
    count, marks, stats, _ = cv2.connectedComponentsWithStats((alpha > .5).astype(np.uint8), connectivity=8)
    alpha *= np.isin(marks, [0] + [k for k in range(1, count) if stats[k, 4] > .004 * stats[1:, 4].max()])
    a = alpha[..., None]
    colour = np.where(a > .02, (im - ground * (1 - a)) / np.maximum(a, .02), im)
    return np.dstack([np.clip(colour, 0, 255), alpha * 255]).astype(np.uint8)


def main(folder, *pairs):
    for name, file in (one.split('=') for one in pairs):
        rgba = Image.fromarray(cut(Path(folder) / file, name in AIRY, PALE.get(name, 196)), 'RGBA')
        box = rgba.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
        rgba = rgba.crop(box)
        scale = SIDE / max(rgba.size)
        small = np.asarray(rgba).astype(np.float32)
        small[..., :3] *= small[..., 3:] / 255  # or the background comes back into the rim
        size = (max(1, round(rgba.width * scale)), max(1, round(rgba.height * scale)))
        small = cv2.resize(small, size, interpolation=cv2.INTER_AREA)
        small[..., :3] = np.where(small[..., 3:] > 2, small[..., :3] / np.maximum(small[..., 3:] / 255, .01), 0)
        out = Image.fromarray(np.clip(small, 0, 255).astype(np.uint8), 'RGBA')
        out.save(TO / f'valley-{name}.webp', quality=90, method=6)
        print(name, out.size)


main(*sys.argv[1:])
