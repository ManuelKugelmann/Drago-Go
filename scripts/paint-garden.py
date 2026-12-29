# The pictures of the things in the garden in every look: public/art/garden/things/<step>-<look>.webp, and where they lie: src/data/gardenArt.js.
# Run by hand: python scripts/paint-garden.py [step ...]   without a step all of them; then, for what grows, ground-colours.py and one-tone.py.
# What is built is put together from finished paintings (garden_things.py) and is ready with that; what grows is put together here from the
# painted plants in public/art/sprites/, in the colours of the look. What is built is then painted over with the brush (garden_brush.py).
import json, re, subprocess, sys
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from drift import drift
from garden_brush import painted
from garden_things import BUILT, built

ROOT = Path(__file__).resolve().parent.parent
OUT, SPRITES, PLACES = ROOT / 'public/art/garden/things', ROOT / 'public/art/sprites', ROOT / 'src/data/gardenArt.js'
BOX, SCALE = [-132, -240, 264, 300], 3  # a picture before it is cut, in the units of the shapes; px to a unit
cv2.setNumThreads(1)  # one process for each picture is quicker
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)

hue = lambda c: cv2.cvtColor(np.asarray(c, np.float32).reshape(1, 1, 3), cv2.COLOR_RGB2HSV)[0, 0]

def tinted(name, goal, which, strength=1.0):
    # a painted plant whose flowers or leaves take another colour; the light stays
    picture = np.asarray(Image.open(SPRITES / f'{name}.webp').convert('RGBA')).astype(np.float32) / 255
    if goal is None: return picture
    colour = picture[..., :3]
    h, s, v = np.moveaxis(cv2.cvtColor(colour, cv2.COLOR_RGB2HSV), 2, 0)
    leaf = (h > 58) & (h < 185)
    part = {'flower': ~leaf & (s > 0.10) & (v > 0.35) & ((h > 290) | (h < 20)), 'leaf': leaf & (s > 0.12)}[which]
    part = blur(part.astype(np.float32), 0.7)[..., None] * strength
    gh, gs, gv = hue(goal)
    # the strongest colour of the plant becomes the goal; shade stays shade
    top = max(np.percentile(v[part[..., 0] > 0.5], 85), 0.2) if (part > 0.5).any() else 1
    new_v = np.clip(v / top, 0, 1.12) * gv
    new_s = np.clip(gs * (1.18 - 0.3 * np.clip(v / top, 0, 1)), 0, 1) if gs > 0.08 else gs * np.ones_like(s)
    new = cv2.cvtColor(np.dstack([np.full_like(h, gh), new_s, new_v.clip(0, 1)]).astype(np.float32), cv2.COLOR_HSV2RGB)
    return np.dstack([colour * (1 - part) + new * part, picture[..., 3]])

def stand(cell, plant, x, foot, high, scale, box, mirrored=False):
    # puts a plant into a cell: its foot at (x, foot), `high` units tall
    ys, xs = np.where(plant[..., 3] > 0.1); plant = plant[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    if mirrored: plant = plant[:, ::-1]
    h = round(high * scale); w = round(plant.shape[1] * h / plant.shape[0])
    pre = plant.copy(); pre[..., :3] *= pre[..., 3:]
    pre = cv2.resize(pre, (w, h), interpolation=cv2.INTER_AREA if h < plant.shape[0] else cv2.INTER_CUBIC).clip(0, 1)
    left, top = round((x - box[0]) * scale - w / 2), round((foot - box[1]) * scale - h)
    l, t = max(0, left), max(0, top); r, b = min(cell.shape[1], left + w), min(cell.shape[0], top + h)
    pre = pre[t - top:b - top, l - left:r - left]; under = cell[t:b, l:r]
    a = pre[..., 3:] + under[..., 3:] * (1 - pre[..., 3:])
    cell[t:b, l:r] = np.dstack([(pre[..., :3] + under[..., :3] * under[..., 3:] * (1 - pre[..., 3:])) / np.maximum(a, 1e-3), a])

def rgb(text): return [int(text[i:i + 2], 16) / 255 for i in (1, 3, 5)]

DRIFTS = {'red': ('pink', 'pink', 'white', 'mauve'), 'yellow': ('yellow', 'orange', 'white'), 'purple': ('mauve', 'mauve', 'white', 'pink')}  # which blossoms
DRIFT = ((-66, 3, 40, 17), (4, -7, 46, 15), (30, 13, 44, 17), (80, 0, 24, 11), (-30, 15, 30, 8))  # where they stand (drift.py)
def grown(step, look, cell, scale, box):
    put = lambda plant, x, foot, high, mirrored=False: stand(cell, plant, x, foot, high, scale, box, mirrored)
    a = rgb(look['colors'][0])
    if step == 'tree':
        if look['id'] == 'blossom': put(tinted('tree-blossom', None, None), 0, 6, 236)
        else: put(tinted('tree-oak', rgb('#ff9a2e') if look['id'] == 'autumn' else None, 'leaf'), 0, 6, 236)
    if step == 'berrybush':
        plant = tinted('berry-bush', a, 'flower')
        for x, high, turn in ((-58, 58, False), (58, 60, True), (0, 64, False)): put(plant, x, 5, high, turn)
    if step == 'reeds':
        plant = tinted('reeds', None if look['id'] == 'green' else a, 'leaf')
        for x, high, turn in ((-20, 66, False), (22, 74, True), (2, 84, False)): put(plant, x, 5, high, turn)
    if step == 'flowers': cell[:] = drift(box, scale, DRIFTS[look['id']], DRIFT)

AS_IT_IS = ('pond', 'lilies', 'nest')  # paintings already, and water
STRAIGHT = {'swing': 0.4, 'fountain': 0.9, 'blanket': 0.9, 'basket': 0.8}  # what cannot waver as much as old wood: ropes that carry something, what is round
def work(job):
    step, look = job
    if step in BUILT:
        cell = built(step, look, BOX, SCALE)
        if step not in AS_IT_IS: cell = painted(cell, sum(map(ord, step)), waver=STRAIGHT.get(step, 1.5))
    else:
        cell = np.zeros((BOX[3] * SCALE, BOX[2] * SCALE, 4), np.float32); grown(step, look, cell, SCALE, BOX)
    return step, look['id'], (cell * 255).round().astype(np.uint8)

def steps_of_the_garden():
    asked = "import { STEPS } from './src/data/garden.js'; console.log(JSON.stringify(STEPS.map(({ id, looks }) => ({ id, looks }))))"
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', asked], cwd=ROOT, check=True, capture_output=True, encoding='utf8').stdout)

if __name__ == '__main__':
    steps = steps_of_the_garden(); wanted = [step for step in steps if step['id'] in sys.argv[1:] or len(sys.argv) < 2]
    with Pool(6) as pool: cells = pool.map(work, [(step['id'], look) for step in wanted for look in step['looks']])
    places = {step: json.loads(place) for step, place in re.findall(r'^ +(\w+): (\[.*?\])', PLACES.read_text(encoding='utf8'), re.M)}
    for step in wanted:
        mine = [(look, cell) for name, look, cell in cells if name == step['id']]
        ys, xs = np.where(np.any([cell[..., 3] > 8 for _, cell in mine], axis=0))
        top, bottom, left, right = ys.min() // SCALE, -(-(ys.max() + 1) // SCALE), xs.min() // SCALE, -(-(xs.max() + 1) // SCALE)
        places[step['id']] = [int(left + BOX[0]), int(top + BOX[1]), int(right - left), int(bottom - top)]
        for look, cell in mine: Image.fromarray(cell[top * SCALE:bottom * SCALE, left * SCALE:right * SCALE]).save(OUT / f"{step['id']}-{look}.webp", quality=84, method=6)
    lines = ',\n'.join(f"    {step['id']}: {places[step['id']]}" for step in steps)
    PLACES.write_text('// Where the painted things of the garden lie around the place of their step: [x, y, width, height] in the units of the shapes.\n'
        '// Made by scripts/paint-garden.py together with public/art/garden/things/<step>-<look>.webp.\nexport const GARDEN_ART = {\n' + lines + '\n};\n', encoding='utf8', newline='\n')
    print(len(cells), 'pictures,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'kB')
