"""The hill of the start screen, uneven as in nature and low enough that one sees the village behind it: its way of stones winds, its right side falls lower than its left one, and what stands in the valley behind it no longer hangs on it.

  python scripts/bend-hill.py   -> public/art/deep/start[-<season>][-<hour>]-near.webp and the relief `near` in start[-<hour>].json

Its sources are the straight hills, read out of the history (STRAIGHT), so it can be run again. If the hill is painted anew: cut-places.py, dress-hill.py, then this one with STRAIGHT = None once,
and after it glimpse.py. Nothing is painted: all of it is moved by code. Needs numpy, opencv, scipy, Pillow."""
import base64
import io
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator

ROOT = Path(__file__).resolve().parent.parent
STRAIGHT = '538d056bd'  # the commit with the hills as they were painted
HOURS, SEASONS = ('', '-dusk', '-night'), ('', '-winter', '-spring', '-autumn')
CREST = [(0, 1455), (100, 1372), (200, 1290), (300, 1232), (400, 1172), (500, 1135), (600, 1118), (700, 1117), (800, 1132), (900, 1168), (1000, 1225), (1100, 1282), (1200, 1350), (1280, 1408), (1344, 1455)]
ROOFS = [(560, 640), (705, 800), (812, 902), (955, 1032)]  # px across: there dark lines over the crest belong to houses and trees, not to its grass
TOP = .585     # share of the height: where the way begins, on the crest
WAY = [(0, 0), (.07, -.018), (.17, -.004), (.38, .085), (.58, .14), (.78, .125), (1, .06)]  # from there to the lower edge: so far aside its stones lie, shares of the width
FALLS, RISES = .085, .03  # at the edges: how much lower the right side is, how much higher the left one, shares of the height
LOWER, FLANKS = 6 / 84, .03  # all of it lies so much lower than it was painted (whole rows of the relief), its flanks as much again: `top` in src/data/hills.js is where it is highest then


def read(path):
    if STRAIGHT is None: return (ROOT / path).read_bytes()
    return subprocess.run(['git', 'show', f'{STRAIGHT}:{path}'], cwd=ROOT, capture_output=True, check=True).stdout


def crest(hill):
    """-> px from above for every column: where the lit grass begins"""
    high, wide = hill.shape[:2]; lit = ndi.gaussian_filter(hill[..., 0] * .6 + hill[..., 1] * .6 - hill[..., 2] * .5, (2, 5)); lit[hill[..., 3] < 200] = lit.min()
    edge = ndi.gaussian_filter1d(lit, 2, axis=0, order=1); line = []
    for x, at in enumerate(PchipInterpolator(*zip(*CREST))(np.arange(wide)).astype(int)):
        rows = np.arange(at - 18, min(high, at + 18)); line.append(rows[(edge[rows, x] - np.abs(rows - at) * .12).argmax()])
    return ndi.gaussian_filter1d(ndi.median_filter(np.float32(line), 61), 14)


def loose(hill, line):
    """The hill without what stands behind it: over its crest only the blades of its grass stay."""
    high, wide = hill.shape[:2]; y = np.mgrid[:high, :wide][0]; over = y < line[None] - 1
    tone = hill[..., :3].mean(2); more = tone - cv2.medianBlur(tone.astype(np.uint8), 17)
    dark = np.ones(wide, bool)
    for left, right in ROOFS: dark[left:right] = False
    thin = ((more > 15) | ((more < -15) & dark[None])) & (hill[..., 3] > 120); parts, _ = ndi.label(thin | ~over, structure=np.ones((3, 3)))
    blades = ndi.gaussian_filter(((parts == parts[high - 1, wide // 2]) & over).astype(np.float32), .7) * 1.25; rim = np.clip((y - line[None] + 2) / 3, 0, 1)
    return np.dstack([hill[..., :3], hill[..., 3] * np.maximum(rim, blades.clip(0, 1))]).astype(np.float32)


def bent(picture, last=0):
    """last: 1 for a net of knots, whose last one lies on the edge"""
    high, wide = [side - last for side in picture.shape[:2]]; y, x = np.mgrid[:high + last, :wide + last].astype(np.float32); side = (x / wide - .5) * 2
    along = lambda v: np.clip((v - TOP) / (1 - TOP), 0, 1)
    down = np.where(side > 0, FALLS, -RISES) * np.abs(side) ** 1.35 * (1 - along(y / high - LOWER)) ** .8 + LOWER + FLANKS * np.abs(side) ** 1.5
    aside = PchipInterpolator(*zip(*WAY))(along(y / high - down)) * np.cos(side * np.pi / 2).clip(0, 1) ** 1.15
    return cv2.remap(picture, (x - aside * wide).astype(np.float32), (y - down * high).astype(np.float32), cv2.INTER_LINEAR if last else cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)


line = crest(np.asarray(Image.open(io.BytesIO(read('public/art/deep/start-near.webp'))).convert('RGBA')).astype(np.float32))
for season in SEASONS:
    for hour in HOURS:
        path = f'public/art/deep/start{season}{hour}-near.webp'; hill = loose(np.asarray(Image.open(io.BytesIO(read(path))).convert('RGBA')).astype(np.float32), line)
        hill[..., :3] *= hill[..., 3:] / 255; hill = bent(hill).clip(0, 255); hill[..., :3] /= np.maximum(hill[..., 3:] / 255, 1e-3)
        Image.fromarray(hill.clip(0, 255).round().astype(np.uint8)).save(ROOT / path, quality=80, alpha_quality=90, method=6); print(path, (ROOT / path).stat().st_size // 1024, 'KB')
for hour in HOURS:
    path = f'public/art/deep/start{hour}.json'; whole = json.loads(read(path)); columns, rows = whole['columns'], whole['rows']
    net = np.frombuffer(base64.b64decode(whole['near']), np.uint8).reshape(rows + 1, columns + 1).astype(np.float32)
    for column in net.T: column[:np.argmax(column > 0)] = column[np.argmax(column > 0)]  # 0: nothing near is there; between that and the hill there is no middle
    there = np.asarray(Image.open(ROOT / f'public/art/deep/start{hour}-near.webp'))[..., 3]; high, wide = there.shape; around = ndi.maximum_filter(there, (2 * high // rows + 1, 2 * wide // columns + 1))
    there = around[np.minimum(high - 1, np.arange(rows + 1) * high // rows)][:, np.minimum(wide - 1, np.arange(columns + 1) * wide // columns)] > 8
    whole['near'] = base64.b64encode((bent(net, 1).clip(1, 255).round() * there).astype(np.uint8).tobytes()).decode(); (ROOT / path).write_text(json.dumps(whole), encoding='utf-8', newline='\n')
