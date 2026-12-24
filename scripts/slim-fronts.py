"""Faces seen from the front were painted as round as a ball: this gives them cheeks that go in below the eyes, a muzzle that stands out and a short chin.

  python scripts/slim-fronts.py [species ...]   changes in place: public/art/dragons/{heads,turns,bare}/<species>.webp and src/data/dragonFrontHeads.js

Run by hand after cut-turns.py, bare-heads.py and cut-heads.py, then puff-dragons.py. The eyes stay where they are, so what is measured about them stays right.
It notes in scripts/slim-fronts.json what it wrote, so a face is never made slimmer twice. Places are shares of the front cell of the turned views.
"""
import hashlib, json, re, sys
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT, NOTES = Path(__file__).resolve().parent.parent, Path(__file__).with_suffix('.json')
ART, HEADS = ROOT / 'public/art/dragons', ROOT / 'src/data/dragonFrontHeads.js'
CELL, FRONTS = 320, (0, 3)  # the strip of the turned views: px of a cell, those from the front (eyes open, shut)
# about the middle of the muzzle, lengths are shares of the way from eye to eye: where, how far it reaches, how much larger, how far it moves
SPOTS = [((-0.95, 0.55), 0.8, 0, (0.3, -0.02)), ((0.95, 0.55), 0.8, 0, (-0.3, -0.02)), ((0, 0.05), 0.55, 0.24, (0, 0)), ((0, 0.85), 0.5, 0, (0, -0.07))]
MUCH = {'farnfluegel': 0.55, 'glitzerfirn': 0.6, 'schneeflitz': 0.6, 'wellenwusel': 0.7, 'zapfenzahn': 0.8}  # these are slimmer by themselves
CALM = (1.12, 2.0)  # so many times the size of an eye nothing moves, and from there on all does


def data(path):
    """The rows `name: {...}` or `name: [[...]]` of the first table in a data file."""
    rows = {}
    for name, row in re.findall(r'^\s+"?(\w+)"?: (.*?),?$', path.read_text(encoding='utf-8'), re.M):
        try: rows.setdefault(name, json.loads(re.sub(r'(\w+): ', r'"\1": ', row)))
        except json.JSONDecodeError: pass
    return rows


def mover(head, eyes, much):
    """-> (x, y) => where that place goes"""
    (left, top, side), (from_, to, a, b, c, d, _) = head['piece'], head['mouth']
    (x1, y1), (x2, y2) = eyes[0][:2], eyes[1][:2]
    middle, unit = (left + side * (from_ + to) / 2, ((y1 + y2) / 2 + 2 * (top + side * (a + b / 2 + c / 4 + d / 8))) / 3), np.hypot(x2 - x1, y2 - y1)

    def goes(x, y):
        u, v = np.array(x, float), np.array(y, float)
        free = np.ones(np.broadcast(u, v).shape)
        for ex, ey, wide, high in eyes:
            far = np.hypot((u - ex) / wide, (v - ey) / high)
            free = free * np.clip((far - CALM[0]) / (CALM[1] - CALM[0]), 0, 1) ** 2 * (3 - 2 * np.clip((far - CALM[0]) / (CALM[1] - CALM[0]), 0, 1))
        p, q = u.copy(), v.copy()
        for (ox, oy), reach, grow, (right, down) in SPOTS:
            dx, dy = p - middle[0] - ox * unit, q - middle[1] - oy * unit
            near = np.exp(-(dx * dx + dy * dy) / (reach * unit) ** 2)
            p, q = p + (dx * grow + right * unit) * near, q + (dy * grow + down * unit) * near
        return u + (p - u) * free * much, v + (q - v) * free * much
    return goes


def drawn(picture, goes, left, top, side):
    """The picture of the square (left, top, side) of the cell with every spot where it goes."""
    size = picture.shape[0]
    x, y = np.meshgrid(left + (np.arange(size) + 0.5) / size * side, top + (np.arange(size) + 0.5) / size * side)
    u, v = x.copy(), y.copy()
    for _ in range(24):
        p, q = goes(u, v)
        u, v = u - (p - x), v - (q - y)
    at = [((one - start) / side * size - 0.5).astype(np.float32) for one, start in ((u, left), (v, top))]
    flat = np.dstack([picture[..., :3] * picture[..., 3:], picture[..., 3:]])
    flat = cv2.remap(flat, *at, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 1)
    return np.dstack([(flat[..., :3] / np.maximum(flat[..., 3:], 1e-3)).clip(0, 1), flat[..., 3:]])


read = lambda path: np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
def store(path, sheet): Image.fromarray((sheet.clip(0, 1) * 255).round().astype(np.uint8)).save(path, quality=90, method=6)


def job(args):
    species, head, eyes, pieces = args
    goes = mover(head, eyes, MUCH.get(species, 1))
    path = ART / f'heads/{species}.webp'
    sheet, side = read(path), head['piece'][2]
    size = sheet.shape[1]
    sheet[:size] = drawn(sheet[:size], goes, *head['piece'])
    half = size // 2
    sheet[size:size + half, :half] = drawn(sheet[size:size + half, :half], goes, *head['piece'])
    store(path, sheet)

    path = ART / f'turns/{species}.webp'
    strip = read(path)
    old = strip.copy()
    for i in FRONTS: strip[:, i * CELL:(i + 1) * CELL] = drawn(old[:, i * CELL:(i + 1) * CELL], goes, 0, 0, 1)
    store(path, strip)

    if pieces:  # what takes the place of its horns: laid in, drawn anew, taken out again
        path = ART / f'bare/{species}.webp'
        atlas = read(path)
        for kind, x, y, at, wide, high, *_ in pieces:
            cell = x // CELL
            if kind != 'turns' or cell not in FRONTS: continue
            whole = old[:, cell * CELL:(cell + 1) * CELL].copy()
            u = x - cell * CELL
            whole[y:y + high, u:u + wide] = atlas[:high, at:at + wide]
            atlas[:high, at:at + wide] = drawn(whole, goes, 0, 0, 1)[y:y + high, u:u + wide]
        store(path, atlas)

    (left, top, _), (from_, to, a, b, c, d, _), (cx, crown, chin, across) = head['piece'], head['mouth'], head['skull']
    t = np.linspace(0, 1, 24)  # along the mouth, from its left end to its right one
    x, y = goes(left + side * (from_ + (to - from_) * t), top + side * (a + b * t + c * t * t + d * t ** 3))
    x, y = (x - left) / side, (y - top) / side
    d, c, b, a = np.polyfit((x - x[0]) / (x[-1] - x[0]), y, 3)
    chin = float(goes(cx, chin)[1])
    cheek = (eyes[0][1] + chin) / 2
    across = float(goes(cx + across / 2, cheek)[0] - goes(cx - across / 2, cheek)[0])
    return species, {'piece': head['piece'], 'skull': [cx, crown, chin, across], 'mouth': [x[0], x[-1], a, b, c, d, (chin - top) / side - (a + b / 2 + c / 4 + d / 8)]}


if __name__ == '__main__':
    heads, eyes, bare = data(HEADS), data(ROOT / 'src/data/dragonEyes.js'), data(ROOT / 'src/data/dragonBare.js')
    notes = json.loads(NOTES.read_text()) if NOTES.exists() else {}
    mark = lambda species: hashlib.sha1((ART / f'heads/{species}.webp').read_bytes()).hexdigest()[:12]
    names = [species for species in sys.argv[1:] or sorted(heads) if notes.get(species) != mark(species)]
    with Pool(4) as pool: found = dict(pool.map(job, [(species, heads[species], eyes[species], bare.get(species)) for species in names]))
    lines = HEADS.read_text(encoding='utf-8').splitlines()
    for i, line in enumerate(lines):
        species = line.split(':')[0].strip()
        if species in found: lines[i] = f"    {species}: {{ {', '.join(f'{key}: [' + ', '.join(f'{v:.4f}' for v in values) + ']' for key, values in found[species].items())} }},"
    HEADS.write_text('\n'.join([*lines, '']), encoding='utf-8', newline='\n')
    NOTES.write_text(json.dumps({**notes, **{species: mark(species) for species in names}}, indent=1, sort_keys=True) + '\n', newline='\n')
    print(len(names), 'faces')
