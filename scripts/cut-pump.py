"""The pump of the farm and its buckets out of paintings on a plain grey ground: public/art/farm/{pump,pump-lever,bucket,bucket-full}.webp (src/farm/pump-picture.js).

  python scripts/cut-pump.py <folder with farm-pump-12.png, farm-bucket-11.png, farm-bucket-full-11.png>

The ground is all that has its colour and can be reached from the border, the shadow on it, too: the dark line around each thing holds it together. The lever is taken off the post at its bolt; both lie on the same square,
so that one is drawn over the other. PIVOT and SPOUT in pump-picture.js are places of that square: this script says them.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

FOLDER, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public' / 'art' / 'farm'
SQUARE, SIZE = (52, 75, 640), 420              # of the painting of the pump: left, top, side; points of the picture
BOLT, REACH, MOUTH = (455, 226), 23, (233, 307)   # the middle of the lever's bolt, its radius; where the water leaves the spout
BUCKET = 200                                   # points of its wider side
HUE, DARK = 7, 30                              # Lab: so far from the ground's colour is still ground; darker than this is a line
LIGHTER, FRESH = 0.9, 0.88                      # as scripts/cut-farm.py: the lines are thin in the game; and muted


def cut(name):
    paint = np.asarray(Image.open(FOLDER / f'{name}.png').convert('RGB'))
    lab = cv2.cvtColor(paint.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    edge = np.ones(lab.shape[:2], bool); edge[14:-14, 14:-14] = False
    ground = np.median(lab[edge], 0)
    plain = (np.linalg.norm(lab[..., 1:] - ground[1:], axis=-1) < HUE) & (lab[..., 0] > DARK) & (lab[..., 0] < ground[0] + 6)
    parts, _ = ndi.label(ndi.binary_opening(plain, iterations=1))
    out = parts == parts[2, 2]
    parts, many = ndi.label(ndi.binary_fill_holes(~out))
    thing = parts == 1 + np.argmax(ndi.sum(np.ones_like(parts), parts, range(1, many + 1)))
    alpha = cv2.GaussianBlur(ndi.binary_erosion(thing, iterations=1).astype(np.float32), (0, 0), 0.8)
    grey = paint.mean(-1, keepdims=True)
    colour = 255 * ((grey + (paint - grey) * FRESH) / 255).clip(0, 1) ** LIGHTER
    return np.dstack([colour, 255 * alpha]).clip(0, 255).astype(np.uint8)


def save(name, points, size):
    # colours do not mix with what is cut away
    whole = points.astype(np.float32); whole[..., :3] *= whole[..., 3:] / 255
    small = cv2.resize(whole, size, interpolation=cv2.INTER_AREA)
    small[..., :3] /= np.maximum(small[..., 3:] / 255, 1 / 255)
    Image.fromarray(small.clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / f'{name}.webp', quality=88, method=6, alpha_quality=92)
    print(name, size, (OUT / f'{name}.webp').stat().st_size, 'bytes')


left, top, side = SQUARE
pump = cut('farm-pump-12')
rows, columns = np.mgrid[0:pump.shape[0], 0:pump.shape[1]]
bolt = np.hypot(columns - BOLT[0], rows - BOLT[1]) <= REACH
arm = (columns > BOLT[0] - REACH) & (rows > BOLT[1]) & (rows < 520)
lever = pump.copy(); lever[~(bolt | arm)] = 0
body = pump.copy(); body[bolt | arm] = 0
at = (slice(top, top + side), slice(left, left + side))
save('pump', body[at], (SIZE, SIZE))
save('pump-lever', lever[at], (SIZE, SIZE))
print('PIVOT', [round((BOLT[0] - left) / side, 3), round((BOLT[1] - top) / side, 3)], 'SPOUT', [round((MOUTH[0] - left) / side, 3), round((MOUTH[1] - top) / side, 3)])
buckets = {name: cut(f'farm-{name}-11') for name in ('bucket', 'bucket-full')}
for name, points in buckets.items():
    ys, xs = np.where(points[..., 3] > 20)
    box = points[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    save(name, box, (BUCKET, round(BUCKET * box.shape[0] / box.shape[1])))
