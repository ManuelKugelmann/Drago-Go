# Paints the things of the garden in every look: public/art/garden/things/<step>-<look>.webp, and where they lie: src/data/gardenArt.js.
# Run by hand: python scripts/paint-garden.py, then python scripts/ground-colours.py (calmer colours, thinner lines)
# What is built is drawn by the game's own code (scripts/draw-garden.mjs) and gets ink, light from the upper left, cool shade and brush
# marks here; what grows is put together from the painted plants in public/art/sprites/, in the colours of the look.
import json, subprocess, sys, tempfile
from multiprocessing import Pool
from multiprocessing.pool import ThreadPool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT, SPRITES = ROOT / 'public/art/garden/things', ROOT / 'public/art/sprites'
cv2.setNumThreads(1)  # one process for each picture is quicker
INK = np.array((58, 36, 28)) / 255
LIGHT = np.array((.3, .59, .11))
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)

def noise(rnd, shape, x, y):
    n = cv2.GaussianBlur(rnd.normal(size=shape).astype(np.float32), (0, 0), sigmaX=x, sigmaY=y)
    return n / n.std()

def paint(flat, seed):
    # flat: RGBA 0..1 of an underdrawing -> the same thing painted
    rnd, (high, wide) = np.random.default_rng(seed), flat.shape[:2]
    # an unsteady hand
    ys, xs = np.mgrid[:high, :wide].astype(np.float32)
    bend = lambda: 1.5 * noise(rnd, (high, wide), 16, 16) + 0.5 * noise(rnd, (high, wide), 4, 4)
    pre = flat.astype(np.float32).copy(); pre[..., :3] *= pre[..., 3:]
    pre = cv2.remap(pre, xs + bend().astype(np.float32), ys + bend().astype(np.float32), cv2.INTER_LINEAR)
    alpha = pre[..., 3]
    colour = pre[..., :3] / np.maximum(alpha, 1e-3)[..., None]
    solid = (alpha > 0.5).astype(np.uint8)
    # pieces: where the colour jumps there is a line
    grid = (colour * 24).round() * solid[..., None]
    jump = np.zeros((high, wide), np.uint8)
    for axis in (0, 1): jump |= (np.abs(np.diff(grid, axis=axis, append=0)).sum(2) > 2).astype(np.uint8)
    inner = cv2.morphologyEx(jump, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) & cv2.erode(solid, np.ones((3, 3), np.uint8))
    # every piece is round: light where it turns to the upper left, shade where it turns away
    deep = cv2.distanceTransform(((solid > 0) & (inner == 0)).astype(np.uint8), cv2.DIST_L2, 5)
    hill = blur(np.sqrt(np.minimum(deep, 26) * 26), 2.6)
    dx, dy = cv2.Sobel(hill, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(hill, cv2.CV_32F, 0, 1, ksize=3) / 8
    lit = (dx * 0.55 + dy * 0.83) / np.sqrt(1 + dx ** 2 + dy ** 2)
    whole = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
    big = blur(np.sqrt(np.minimum(whole, 70) * 70), 8)
    lit += 0.8 * (cv2.Sobel(big, cv2.CV_32F, 1, 0, ksize=3) * 0.55 + cv2.Sobel(big, cv2.CV_32F, 0, 1, ksize=3) * 0.83) / 8
    lit += 0.07 * noise(rnd, (high, wide), 7, 2.5)
    step = lambda edge, soft: np.clip((lit - edge) / soft + 0.5, 0, 1)[..., None]
    shade, deepest, sun = 1 - step(-0.16, 0.10), 1 - step(-0.46, 0.12), step(0.40, 0.14)
    out = colour * (1 - shade * (1 - np.array((.74, .77, .88)))) * (1 - deepest * (1 - np.array((.78, .80, .90))))
    out = out + sun * (np.array((1, .97, .84)) - out) * 0.42
    out *= 1 + (0.035 * noise(rnd, (high, wide), 11, 2) + 0.025 * noise(rnd, (high, wide), 3, 1))[..., None]
    # ink: thin inside, strong around
    thin = np.clip(blur(cv2.dilate(inner, np.ones((2, 2), np.uint8)).astype(np.float32), 0.8) * 1.5, 0, 1)[..., None] * 0.72
    out = out * (1 - thin) + (0.35 * out + 0.65 * INK * 0.9) * thin
    around = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    body = blur(solid, 0.9)[..., None]
    cover = np.maximum(blur(around, 0.9), alpha)[..., None]
    out = INK * (1 - body) + out * body
    glass = ((alpha > 0.06) & (alpha <= 0.5) & (around == 0))[..., None]  # glows and drops stay as light as they are
    cover = np.where(glass, alpha[..., None], cover); out = np.where(glass, colour, out)
    return np.dstack([out.clip(0, 1), cover[..., 0].clip(0, 1)])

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

WHITE = '#ffffff'
def grown(step, look, cell, scale, box):
    put = lambda plant, x, foot, high, mirrored=False: stand(cell, plant, x, foot, high, scale, box, mirrored)
    a = rgb(look['colors'][0])
    if step == 'tree':
        if look['id'] == 'blossom': put(tinted('tree-blossom', None, None), 0, 6, 236)
        else: put(tinted('tree-oak', rgb('#ff9a2e') if look['id'] == 'autumn' else None, 'leaf'), 0, 6, 236)
    if step == 'bush': put(tinted('bush-flower', None if look['id'] == 'pink' else a, 'flower'), 0, 6, 84)
    if step == 'berrybush':
        plant = tinted('berry-bush', a, 'flower')
        for x, high, turn in ((-58, 58, False), (58, 60, True), (0, 64, False)): put(plant, x, 5, high, turn)
    if step == 'reeds':
        plant = tinted('reeds', None if look['id'] == 'green' else a, 'leaf')
        for x, high, turn in ((-20, 66, False), (22, 74, True), (2, 84, False)): put(plant, x, 5, high, turn)
    if step == 'flowers':
        plant, white = tinted('flowers-poppy', a, 'flower'), tinted('flowers-poppy', rgb(WHITE), 'flower')
        for i, (x, foot) in enumerate(((-88, -6), (-44, -12), (4, -7), (50, -13), (92, -5), (-66, 12), (-20, 9), (28, 14), (72, 11))): put(white if i % 4 == 3 else plant, x, foot, 34 + i % 3 * 4, i % 2 == 1)

def store(job):
    cell, path = job
    Image.fromarray(cell).save(path, quality=82, method=4)

GROWN = {'tree', 'bush', 'berrybush', 'reeds', 'flowers'}

def work(job):
    sheet, step, look, index, info, seed = job
    box, scale = info['box'], info['scale']
    wide, high = box[2] * scale, box[3] * scale
    if step in GROWN:
        cell = np.zeros((high, wide, 4), np.float32); grown(step, look, cell, scale, box)
    else:
        x, y = index % info['columns'] * wide, index // info['columns'] * high
        cell = paint(np.asarray(Image.open(sheet).convert('RGBA').crop((x, y, x + wide, y + high))) / 255, seed)
    return step, look['id'], (cell * 255).round().astype(np.uint8)

if __name__ == '__main__':
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        folder = sys.argv[1] if len(sys.argv) > 1 else folder  # a folder with sheets that are already drawn
        if len(sys.argv) < 2: subprocess.run(['node', str(ROOT / 'scripts/draw-garden.mjs'), folder], check=True)
        info = json.loads((Path(folder) / 'steps.json').read_text())
        jobs = [(str(Path(folder) / f'look-{k}.png'), step['id'], look, i, info, 100 + i) for i, step in enumerate(info['steps']) for k, look in enumerate(step['looks'])]
        with Pool(6) as pool: cells = pool.map(work, jobs)
    OUT.mkdir(parents=True, exist_ok=True)
    places, scale, box, files = {}, info['scale'], info['box'], []
    for step in [one['id'] for one in info['steps']]:
        mine = [(look, cell) for name, look, cell in cells if name == step]
        some = np.any([cell[..., 3] > 8 for _, cell in mine], axis=0)
        ys, xs = np.where(some); top, bottom, left, right = ys.min() // scale, -(-(ys.max() + 1) // scale), xs.min() // scale, -(-(xs.max() + 1) // scale)
        places[step] = [int(left + box[0]), int(top + box[1]), int(right - left), int(bottom - top)]
        files += [(cell[top * scale:bottom * scale, left * scale:right * scale], OUT / f'{step}-{look}.webp') for look, cell in mine]
    with ThreadPool(8) as threads: threads.map(store, files)
    lines = ''.join(f"    {step}: [{', '.join(map(str, place))}],\n" for step, place in places.items())
    (ROOT / 'src/data/gardenArt.js').write_text('// Where the painted things of the garden lie around the place of their step: [x, y, width, height] in the units of the shapes.\n'
        '// Made by scripts/paint-garden.py together with public/art/garden/things/<step>-<look>.webp.\nexport const GARDEN_ART = {\n' + lines.rstrip(',\n') + '\n};\n', encoding='utf8', newline='\n')
    print(len(cells), 'pictures,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'kB')
