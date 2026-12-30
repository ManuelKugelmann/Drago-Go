"""The desert cavern in washed-out sandstone: today's painting keeps its room, its light and its lines, its rocks take on the colours of a second painting of the same room (its bright side,
its bands), calmer and as dark as the place is, with thin layers in between as water leaves them in a river's canyon. Sand, light, palms and water stay.

  python scripts/sandstone.py <second painting> [folder to write to]
Always from the pictures as they were before it. Afterwards: cut-views.py cave-desert, lay-floors.py cave-desert, find-surroundings.py --write.
"""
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

ROOT = Path(__file__).resolve().parent.parent
ART, NOTES = ROOT / 'public/art', ROOT / 'scripts/lighter.json'
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else None
BEFORE = '70d4c662a'  # the last pictures without it; after a new painting: the commit that brings it
WIDE, HIGH, LEFT = 2048, 1344, 640  # the wide painting; from there on the upright one is its middle
QUALITY = {'deep/cave-desert-wide-behind': 80, 'deep/cave-desert-wide-near': 82, 'cave-desert': 82}
MUCH = .78  # of the way to the colours of the second painting
CALM = .9  # of their strength
LIFT = .2  # of the way to its light in the large
DETAIL = .34  # of its light and dark
BANDS = 6.5, 7  # L: how much a layer is lighter or darker, and how much its thin lines
PALE = np.float32([0, 11, 20])  # a b of the lightest layers


def before(name):
    return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{BEFORE}:public/art/{name}.webp'], cwd=ROOT, capture_output=True, check=True).stdout))


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return np.float32(t * t * (3 - 2 * t))


def soft(value, wide):
    return cv2.GaussianBlur(np.float32(value), (0, 0), wide, borderType=cv2.BORDER_REPLICATE)


def lab_of(picture):
    return cv2.cvtColor(np.float32(picture) / 255, cv2.COLOR_RGB2LAB)


second = lab_of(cv2.resize(np.asarray(Image.open(sys.argv[1]).convert('RGB')), (WIDE, HIGH), interpolation=cv2.INTER_CUBIC))
second = np.dstack([second[..., 0], *(cv2.bilateralFilter(second[..., n], 9, 12, 6) for n in (1, 2))])
y, x = np.mgrid[0:HIGH, 0:WIDE].astype(np.float32)
cloud = np.random.default_rng(8).uniform(-1, 1, (64, 64)).astype(np.float32)
waves = lambda size, n: cv2.remap(cloud, np.float32(x / size + 7 * n) % 60, np.float32(y / size + 11 * n) % 60, cv2.INTER_CUBIC)


def heights(near_there):
    """-> how high what is painted lies over the floor, in heights of the eye, by the relief of the painting (src/scene3d/relief.js); and how many px such a height is there"""
    net = json.loads(subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/cave-desert-wide.json'], cwd=ROOT, capture_output=True, check=True).stdout)
    layer = {}
    for name in ('near', 'behind'):
        numbers = np.frombuffer(base64.b64decode(net[name]), np.uint8).astype(np.float32).reshape(net['rows'] + 1, net['columns'] + 1)
        there = np.float32(numbers > 0)
        big = lambda q: soft(cv2.resize(q, (WIDE, HIGH), interpolation=cv2.INTER_LINEAR), 9)
        layer[name] = big(numbers) / np.maximum(big(there), .02) / 255
    n = np.maximum(np.where(near_there > .5, layer['near'], layer['behind']), .05)
    return 1 - (y / HIGH - net['horizon']) * net['slope'] / n, HIGH * n / net['slope']


def layers(near_there):
    """-> -1 .. 1 across the layers of the stone, and 1 on the thin line under each. They lie nearly level in the cave, so on its side walls they run into its depth; each piece of rock
    has them a little higher or lower, and here and there they are washed away"""
    high, unit = heights(near_there)
    level = high + .10 * waves(330, 1) + .03 * waves(90, 2) + .05 * (x / WIDE - .5)
    edges = np.cumsum(np.random.default_rng(3).uniform(.035, .16, 90)) - .5
    values = np.random.default_rng(4).uniform(-1, 1, 91)
    n = np.clip(np.searchsorted(edges, level), 1, 89)
    over, under = (level - edges[n - 1]) * unit, (edges[n] - level) * unit  # px to the edges of the layer
    wide = over + under
    clear = step(8, 24, soft(wide, 6)) * (.35 + .65 * step(-.35, .45, waves(210, 5)))
    seam = np.exp(-(np.minimum(over, under) / 1.6) ** 2) * step(-.5, .5, waves(75, 3))
    ledge = np.exp(-under / np.maximum(.22 * wide, 2)) - .6 * np.exp(-over / np.maximum(.2 * wide, 2))  # its upper edge catches the light, below it lies a little shade
    return soft(.75 * values[n] + .55 * ledge, 1.3) * clear, seam * clear




def rock_of(lab):
    """1 where there is rock: not the sand of the floor, not what shines, not plants and water"""
    light = soft(lab[..., 0], 5)
    floor = step(0, 90, y - (905 + .00016 * (x - WIDE / 2) ** 2 * .6)) * step(40, 58, light)
    sky = step(700, 560, np.abs(x - 1070) * 1.9) * step(980, 860, y) * step(330, 420, y)
    shine = step(74, 86, light)
    green = step(0, 5, soft(-lab[..., 1], 2)) + step(4, -4, soft(lab[..., 2], 3)) * step(45, 60, light)
    return np.clip(1 - np.maximum.reduce([floor, sky * step(62, 76, light), shine, np.clip(green, 0, 1)]), 0, 1)


def laid(lab, crop=np.s_[:, :]):
    other, band, seam = second[crop], BAND[crop], SEAM[crop]
    light = lab[..., 0]
    rock = soft(rock_of_whole[crop], 2)
    dark = step(4, 46, light)  # in the dark there is little colour
    detail = np.clip(other[..., 0] - soft(other[..., 0], 34), -14, 10)
    new = light + rock * (LIFT * np.clip(soft(other[..., 0], 34) - soft(light, 34), 0, 40) + DETAIL * detail * (.35 + .65 * dark) + (BANDS[0] * band - BANDS[1] * seam) * (.25 + .75 * dark) * .8)
    colour = other[..., 1:] * CALM * (.42 + .58 * dark)[..., None]
    colour += (PALE[1:] * (.5 + .5 * dark)[..., None] - colour) * (.45 * np.clip(band, 0, 1))[..., None]
    out = lab.copy()
    out[..., 0] = new
    out[..., 1:] += (colour - out[..., 1:]) * (MUCH * rock)[..., None]
    return np.clip(cv2.cvtColor(out, cv2.COLOR_LAB2RGB), 0, 1) * 255


whole = np.asarray(before('deep/cave-desert-wide-behind').convert('RGB'))
near = np.asarray(before('deep/cave-desert-wide-near').convert('RGBA'))
seen = whole + (near[..., :3].astype(np.float32) - whole) * (near[..., 3:] / 255.)  # both together, as one sees them
rock_of_whole = rock_of(lab_of(seen))
BAND, SEAM = layers(near[..., 3] / 255.)
notes = json.loads(NOTES.read_text())
for name, quality in QUALITY.items():
    picture = before(name)
    values = np.asarray(picture.convert('RGBA' if name.endswith('near') else 'RGB'))
    crop = np.s_[:, LEFT:LEFT + values.shape[1]] if values.shape[1] < WIDE else np.s_[:, :]
    done = laid(lab_of(values[..., :3]), crop).round().astype(np.uint8)
    if values.shape[2] == 4: done = np.dstack([done, values[..., 3]])
    file = (OUT / f'{Path(name).name}.png') if OUT else ART / f'{name}.webp'
    Image.fromarray(done).save(file, **({} if OUT else dict(quality=quality, method=6)))
    if not OUT and name in notes: notes[name] = hashlib.sha1(file.read_bytes()).hexdigest()
    print(name, file.stat().st_size // 1024, 'KB')
if not OUT: NOTES.write_text(json.dumps(notes, indent=1) + '\n', newline='\n')
