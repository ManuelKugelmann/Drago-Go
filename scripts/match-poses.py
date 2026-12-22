# Finds the points that match in the painted poses of every dragon and writes src/data/dragonPoints.js: python scripts/match-poses.py
# Run by hand after scripts/cut-dragons.py; needs Pillow, numpy and OpenCV. The poses of all species are painted alike, so the
# points set by hand for one of them are carried over by the box of the figure. Head and wing sit differently in every
# picture: their patch of the standing dragon is searched for in the sitting pictures of the same dragon.
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np

ROOT, CELL = Path(__file__).resolve().parent.parent, 448
CELLS = {'stand': (0, 0), 'sit': (2, 0), 'sleep': (0, 1), 'hungry': (1, 1)}
MODEL = 'seerosenschweif'
POINTS = {
    'stand': dict(horn=(229, 65), eye=(316, 140), snout=(385, 160), chin=(318, 198), nape=(252, 222), chest=(322, 262), hand=(337, 303), wingTop=(205, 170), wingTip=(134, 214), haunch=(210, 320), foot=(232, 405)),
    'sit': dict(horn=(205, 139), eye=(293, 202), snout=(354, 215), chin=(281, 250), nape=(224, 272), chest=(285, 315), hand=(325, 388), wingTop=(170, 228), wingTip=(104, 287), haunch=(175, 355), foot=(215, 395), belly=(215, 380)),
    'sleep': dict(horn=(275, 262), eye=(340, 360), snout=(414, 380), chin=(370, 412), nape=(258, 312), hand=(320, 400), haunch=(130, 340), belly=(180, 380)),
    'hungry': dict(horn=(253, 128), eye=(328, 194), snout=(386, 215), chin=(320, 247), nape=(258, 277), chest=(333, 305), wingTop=(212, 241), wingTip=(168, 300), haunch=(235, 350), foot=(300, 410)),
}
HEAD, WING = ('horn', 'eye', 'snout', 'chin'), ('wingTop', 'wingTip')
LEFT_OUT = {('schneeflitz', 'sleep'): ('chin',)} # hidden in its fur: the picture would fold there
SCALES = np.arange(0.7, 1.13, 0.03)

def cells(species):
    sheet = cv2.imread(str(ROOT / f'public/art/dragons/{species}.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
    sheet[..., :3] = sheet[..., :3] * sheet[..., 3:] / 255 + 150 * (1 - sheet[..., 3:] / 255)
    return {name: sheet[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL] for name, (c, r) in CELLS.items()}

def box(cell):
    solid = cell[..., 3] > 60
    ys, xs = np.where(solid.any(1))[0], np.where(solid.any(0))[0]
    return np.array([xs[0], ys[0], xs[-1], ys[-1]], float)

def carried(cell, model, points):
    a, b = box(model), box(cell)
    return {name: (np.array(p) - a[:2]) / (a[2:] - a[:2]) * (b[2:] - b[:2]) + b[:2] for name, p in points.items()}

def search(stand, other, area, near):
    # the patch `area` of the standing dragon in another picture -> how alike, the map from one to the other
    left, top, right, bottom = [int(v) for v in area]
    patch, solid = stand[top:bottom, left:right, :3], stand[top:bottom, left:right, 3]
    best = (-1, None)
    x0, y0 = max(0, int(near[0]) - 150), max(0, int(near[1]) - 130)
    other = other[y0:int(near[1]) + 130, x0:int(near[0]) + 150]
    near = (near[0] - x0, near[1] - y0)
    for scale in SCALES:
        size = (round(patch.shape[1] * scale), round(patch.shape[0] * scale))
        if size[0] >= other.shape[1] or size[1] >= other.shape[0]: continue
        small, mask = cv2.resize(patch, size, interpolation=cv2.INTER_AREA), (cv2.resize(solid, size, interpolation=cv2.INTER_AREA) > 128).astype(np.float32)
        found = cv2.matchTemplate(other[..., :3], small, cv2.TM_CCOEFF_NORMED, mask=mask)
        found[~np.isfinite(found)] = -1
        ys, xs = np.mgrid[0:found.shape[0], 0:found.shape[1]]
        middle = np.hypot(xs + size[0] / 2 - near[0], ys + size[1] / 2 - near[1])
        found[middle > 75] = -1
        _, value, _, (x, y) = cv2.minMaxLoc(found)
        if value > best[0]: best = (value, lambda p, s=scale, x=x, y=y: (np.array(p) - (left, top)) * s + (x + x0, y + y0))
    return best

def raised_tail(cell):
    # the tip of a tail that stands up at the left side; None where it lies on the ground
    left, top, right, bottom = box(cell).astype(int)
    ys, xs = np.where(cell[top:bottom, left:left + (right - left) // 4, 3] > 60)
    first = ys.argmin()
    return np.array([left + xs[first], top + ys[first]], float) if ys[first] < 0.3 * (bottom - top) else None

def match(species, model):
    pictures = cells(species)
    points = {name: carried(pictures[name], model[name], POINTS[name]) for name in CELLS}
    stand = points['stand']
    for name in ('stand', 'sit', 'hungry'):
        tip = raised_tail(pictures[name])
        if tip is not None: points[name]['tail'] = tip
    likeness = []
    ex, ey = stand['eye']
    head = (max(0, ex - 75), max(0, ey - 45), min(CELL, ex + 75), ey + 55)
    (tx, ty), (px, py) = stand['wingTop'], stand['wingTip']
    wing = (max(0, px - 5), ty - 8, tx + 25, py + 35)
    for name in ('sit', 'hungry'):
        for area, names, middle in ((head, HEAD, 'eye'), (wing, WING, None)):
            near = points[name][middle] if middle else (points[name]['wingTop'] + points[name]['wingTip']) / 2
            value, to = search(pictures['stand'], pictures[name], area, near)
            likeness.append(round(float(value), 2))
            if value > (0.3 if middle else 0.45): points[name].update({key: to(stand[key]) for key in names})
    for (one, name), hidden in LEFT_OUT.items():
        if one == species: points[name] = {key: p for key, p in points[name].items() if key not in hidden}
    return species, points, likeness

if __name__ == '__main__':
    model = cells(MODEL)
    species = sorted(re.findall(r'"(\w+)": \{"stand"', (ROOT / 'src/data/dragonArt.js').read_text(encoding='utf8')))
    text = '''// Points that match in the painted poses of each species, as shares of a cell of its sheet. With them one pose turns smoothly
// into the next (src/dragons/painted/morph.js); a species without them ducks and changes. Written by scripts/match-poses.py.
export const POINTS = {
'''
    with ThreadPoolExecutor(6) as pool:
        for name, points, likeness in pool.map(lambda one: match(one, model), species):
            print(name, likeness)
            text += f'    {name}: {{\n' + ''.join(f"        {cell}: {{ " + ', '.join(f'{key}: [{x / CELL:.3f}, {y / CELL:.3f}]' for key, (x, y) in found.items()) + ' },\n' for cell, found in points.items()) + '    },\n'
    (ROOT / 'src/data/dragonPoints.js').write_text(text + '};\n', encoding='utf8', newline='\n')
