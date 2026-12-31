"""The desert cavern, uneven as in nature: its way winds, its light and its water lie aside, and one palm stands at the water, not two alike.

  python scripts/bend-canyon.py [folder to write to instead]
Its sources are the straight pictures out of the history (STRAIGHT), so it can be run again. After sandstone.py; after it: lay-floors.py cave-desert, find-surroundings.py --write.
The view through its opening in the main cavern (public/art/base/view-cave-desert.webp) is bent with it: it was painted finer, so it is not cut anew by cut-views.py.
Everything is moved sideways only: so the floor stays level and every row as far away as it was. It prints where the nests of data/worlds.js lie now. Nothing is painted."""
import base64
import hashlib
import io
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else None
STRAIGHT = '538d056bd'  # the last commit with the pictures as they were before it
LEFT, UPRIGHT = 640, 768  # there the upright painting lies in the wide one, and so wide it is
# share of the height, and so far aside, shares of the width: the far basins end at .625, the near ones begin at .655
WAY = [(0, .05), (.4, .05), (.6, .043), (.635, .03), (.69, 0), (.8, -.015), (.9, -.04), (1, -.045)]
# The palm that goes, in px of each picture. rock: the upper edge of the far right basin; palm, reeds: from, to, and from which row down to that edge; haze: from where to the left and above it is seen; wall, fronds: right of
# this column rock stands behind the palm, from that row down, and goes on as in so many rows over it; water: from where to where it lies behind the reeds
INSIDE = dict(rock=[(1103, 774), (1104, 743), (1110, 708), (1126, 682), (1169, 656), (1215, 636), (1250, 626)], palm=(1074, 1238, 522), reeds=(1050, 1118, 640), haze=(1040, 440), wall=1199, fronds=543, rows=16, water=(706, 780))
VIEW = dict(rock=[(529, 302), (532, 292), (538, 282), (550, 271), (555, 267), (559, 262), (572, 256), (592, 249), (604, 246), (626, 238)], palm=(515, 613, 182), reeds=(496, 541, 250), haze=(496, 140), wall=591, fronds=186, rows=6, water=(292, 304))
SEEN = (.12525, .1795, .87475, .82)  # the piece of the painting the view shows: scaled() in cut-views.py
NESTS = [(.225, .711), (.802, .728), (.717, .561), (.325, .567)]


def read(path): return subprocess.run(['git', 'show', f'{STRAIGHT}:public/art/{path}'], cwd=ROOT, capture_output=True, check=True).stdout
def picture(path, mode='RGB'): return np.asarray(Image.open(io.BytesIO(read(path))).convert(mode)).astype(np.float32)


def aside(x, y):
    """x, y: shares of the width and the height -> how far what is seen there comes from the left, a share of the width; nothing moves at the outer edges"""
    return PchipInterpolator(*zip(*WAY))(y) * np.cos((x - .5) * np.pi).clip(0, 1) ** 1.1


def bent(layer, last=0, seen=(0, 0, 1, 1)):
    """last: 1 for a net of knots, whose last one lies on the edge; seen: the piece of the painting the layer shows"""
    high, wide = [side - last for side in layer.shape[:2]]; y, x = np.mgrid[:high + last, :wide + last].astype(np.float32); left, top, right, bottom = seen
    move = aside(left + x / wide * (right - left), top + y / high * (bottom - top)) * wide / (right - left); move = np.clip(move, (x - wide) * .6, x * .6)  # what lies past an edge is not known
    return cv2.remap(layer, (x - move).astype(np.float32), y, cv2.INTER_LINEAR if last else cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)


def plain(colour, box, but):
    """The haze in a box as an even surface, out of what of it is seen."""
    left, top, right, bottom = box; y, x = np.mgrid[top:bottom, left:right].astype(np.float32); u, v = (x - left) / (right - left), (y - top) / (bottom - top)
    terms = np.stack([np.ones_like(u), u, v, u * v, u * u, v * v], -1); seen = ~but[top:bottom, left:right]; part = colour[top:bottom, left:right]
    return np.minimum(terms @ np.linalg.lstsq(terms[seen], part[seen], rcond=None)[0], np.percentile(part[seen], 90, axis=0))


def one_palm(colour, *, rock, palm, reeds, haze, wall, fronds, rows, water):
    """Without the right one of the two palms and the reeds under it: haze, rock and water go on where they were."""
    high, wide = colour.shape[:2]; y, x = np.mgrid[:high, :wide]; over = y < np.interp(x, *zip(*rock)) - 2; gone = np.zeros((high, wide), bool)
    for left, right, top in (palm, reeds): gone |= (x >= left) & (x < right) & (y >= top) & over
    out = colour.copy(); box = (*haze, wall, water[0]); out[box[1]:box[3], box[0]:box[2]] = plain(colour, box, gone | ~over)
    out[fronds:, wall:palm[1]] = colour[fronds - rows:fronds, wall:palm[1]].mean(0); gone[:fronds, wall:] = False
    out[water[0]:water[1], reeds[0]:reeds[1]] = colour[water[0]:water[1], reeds[0] - 14:reeds[0] - 2].mean(1, keepdims=True)
    grain = np.random.default_rng(5).normal(0, .8, (high, wide, 1)).astype(np.float32); soft = cv2.GaussianBlur(cv2.erode(gone.astype(np.float32), np.ones((3, 3))), (0, 0), 1.6)[..., None]
    return colour + (out + grain - colour) * soft * over[..., None]


def write(path, layer, quality):
    file = (OUT / Path(path).name) if OUT else ROOT / 'public/art' / path; Image.fromarray(layer.clip(0, 255).round().astype(np.uint8)).save(file, quality=quality, alpha_quality=90, method=6)
    print(path, file.stat().st_size // 1024, 'KB, before', len(read(path)) // 1024)


name = 'deep/cave-desert-wide'
behind, near = bent(one_palm(picture(f'{name}-behind.webp'), **INSIDE)), picture(f'{name}-near.webp', 'RGBA')
near[..., :3] *= near[..., 3:] / 255; near = bent(near).clip(0, 255); near[..., :3] /= np.maximum(near[..., 3:] / 255, 1e-3); near[near[..., 3] < 1] = 0
write(f'{name}-behind.webp', behind, 80); write(f'{name}-near.webp', near, 82)
for layer in ('behind', 'near'): write(f'{name}-{layer}-shape.webp', bent(picture(f'{name}-{layer}-shape.webp')), 80)
much = near[..., 3:] / 255; write('cave-desert.webp', (behind * (1 - much) + near[..., :3] * much)[:, LEFT:LEFT + UPRIGHT], 82)
write('base/view-cave-desert.webp', bent(one_palm(picture('base/view-cave-desert.webp'), **VIEW), seen=SEEN), 82)
net = json.loads(read(f'{name}.json'))
for layer in ('behind', 'near'):
    numbers = np.frombuffer(base64.b64decode(net[layer]), np.uint8).reshape(net['rows'] + 1, net['columns'] + 1).astype(np.float32); there = (numbers > 0).astype(np.float32)
    moved, some = bent(numbers, 1), bent(there, 1); net[layer] = base64.b64encode((np.where(some > .5, (moved / np.maximum(some, .01)).clip(1, 255), 0)).round().astype(np.uint8).tobytes()).decode()
((OUT / 'cave-desert-wide.json') if OUT else ROOT / f'public/art/{name}.json').write_text(json.dumps(net), encoding='utf-8', newline='\n')
if not OUT:  # what is finished is not saved lighter once more (save-lighter.py)
    notes = json.loads((ROOT / 'scripts/lighter.json').read_text())
    for one in ('cave-desert', f'{name}-behind'): notes[one] = hashlib.sha1((ROOT / f'public/art/{one}.webp').read_bytes()).hexdigest()
    (ROOT / 'scripts/lighter.json').write_text(json.dumps(notes, indent=1) + '\n', newline='\n')
for x, y in NESTS: at = (LEFT + x * UPRIGHT) / 2048; print('nest', x, y, '->', round((x * UPRIGHT + float(aside(np.float32(at), y)) * 2048) / UPRIGHT, 3))
