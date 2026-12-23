"""Cuts what some painted dragons wear (cap, flower, wreath, pebbles, big horns) out of all their pictures, so that others can wear it.

Reads public/art/dragons/<species>.webp and turns/<species>.webp, writes public/art/dragons/worn/<thing>.webp (its pictures
side by side, transparent) and src/data/dragonDressing.js (where each lies in the cell it came from).
Run by hand: python scripts/cut-dressing.py [thing ...]
"""
import json
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art/dragons'
VIEWS = ['front', 'halfBack', 'back']
WHITE = lambda l, a, b: (l > 86) & (np.hypot(a, b) < 14)  # spots and highlights
# seed: picks its colours out of (lightness, a, b); close: gaps up to twice so many px belong to it; lent: [left, top, right, bottom], shares; grows: takes on the colour of the wearer's own horns
THINGS = {
    'cap': {'from': 'pilzhuetchen', 'seed': lambda l, a, b: ((a > 30) & (b < 40)) | WHITE(l, a, b), 'close': 10},
    'flower': {'from': 'kaktuskralle', 'seed': lambda l, a, b: (np.hypot(a, b) > 56) & (l > 60) & (a > 12), 'close': 7, 'only': ['side'], 'lent': {'halfBack': [0.395, 0.115, 0.535, 0.262], 'back': [0.43, 0.115, 0.57, 0.262]}},
    'wreath': {'from': 'gipfelgucker', 'seed': lambda l, a, b: ((a < -9) & (b > 8)) | ((b < -24) & (l > 38)), 'close': 4},
    'pebbles': {'from': 'kieselkopf', 'seed': lambda l, a, b: ((np.hypot(a, b) > 17) & ((a < 0) | (b < -5))) | (np.hypot(a, b) > 40) | WHITE(l, a, b), 'close': 5},
    'bigHorns': {'from': 'echohorn', 'grows': True},
}
# where colours are not enough, outlines set by eye, percent of the cell. only: exactly these; without: not this; with: this too
BY_HAND = {
    ('flower', 'side'): {'only': [[(51.4, 20.7), (51.1, 19), (52, 17.3), (54, 16.3), (55.7, 16.3), (56.5, 17.1), (57.6, 16.2), (59.2, 16.1), (60.4, 17.3), (61.6, 17.7), (62.3, 19.2), (62.1, 20.5), (61.2, 21.6), (61.7, 23.5), (60.5, 25.6), (58.8, 26), (57.3, 25.4), (56.8, 27), (55.2, 27.8), (53.5, 27.3), (52.7, 25.7), (51, 25.6), (50.2, 23.6), (50.4, 22.1)]]},
    ('wreath', 'side'): {'without': [(65.2, 12), (76, 12), (76, 19), (72, 19.3), (71.3, 18.4), (70.2, 17), (68.8, 16.3), (67.3, 16.9), (66, 17.4), (65.2, 16.8)]},
    ('pebbles', 'halfBack'): {'with': [(46.4, 19), (49.5, 18.4), (52.4, 19.5), (52.6, 22), (51, 24), (47.5, 23.5)]},
    ('pebbles', 'back'): {'with': [(51.5, 25.5), (50.5, 27), (50.4, 29.5), (52, 31.7), (54, 32.2), (56, 31.6), (57.3, 29.5), (57.2, 27), (56.2, 25.5)]},
    ('bigHorns', 'side'): {'only': [[(44.2, 14), (45.5, 13.4), (48, 14), (54, 16), (60, 18.8), (64, 22), (66.2, 24.8), (66, 26.5), (64, 28.8), (61, 30.8), (57.5, 31.4), (55.5, 30.4), (52, 26), (48, 20)],
                                    [(60.3, 13.8), (61.5, 13.3), (66, 14.8), (70, 17), (74, 20.2), (76, 23.5), (76.8, 26.4), (74, 24.8), (70, 23.6), (66.8, 23.3), (64, 18.5)]]},
    ('bigHorns', 'front'): {'only': [[(34.6, 12.6), (36, 12.1), (38, 12.6), (42, 14.6), (45.8, 17.8), (43, 19.5), (40.5, 22), (39.3, 24.3), (37.5, 22), (35.8, 17)],
                                     [(54.3, 17.8), (56, 14.5), (58.5, 12.3), (60.5, 12.1), (62, 14), (63, 18), (62.3, 21.5), (61.3, 24), (59.5, 21.3), (57, 19.2)]]},
    ('bigHorns', 'halfBack'): {'only': [[(41, 12.2), (42.2, 13), (42.8, 17), (42.6, 21), (41.2, 23.6), (38.5, 24.6), (36, 23.6), (34.3, 20.8), (34.3, 18), (36.5, 15), (39, 12.8)],
                                        [(48.2, 12.2), (50.5, 12.9), (54, 15.2), (55.7, 18), (55.5, 21.5), (53.5, 24.1), (51.5, 24.3), (49.3, 23), (48, 20), (47.4, 15)]]},
    ('bigHorns', 'back'): {'only': [[(37, 12.3), (39, 13), (42.5, 16), (45.5, 18.6), (46.8, 21), (46.4, 25), (44.5, 27.7), (42, 27.3), (38, 24.5), (35.3, 20.5), (34.8, 17.5), (35.6, 14)],
                                    [(62.8, 12.3), (64.2, 14), (65.1, 17.5), (64.6, 20.5), (62, 24.8), (58, 27.4), (55, 27.7), (53.3, 25), (53, 21), (54.4, 18.6), (57.3, 16), (60.5, 13.2)]]},
}
HEAD = {'side': (0.36, 0.08, 0.86, 0.46), 'front': (0.2, 0.05, 0.8, 0.4), 'halfBack': (0.2, 0.05, 0.75, 0.42), 'back': (0.2, 0.05, 0.8, 0.42)}


def disk(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)).astype(bool)


def pictures(species):
    sheet = np.asarray(Image.open(ART / f'{species}.webp').convert('RGBA'))
    side = sheet.shape[1] // 3
    yield 'side', sheet[:side, :side]  # the standing dragon; the face points carry it into the other poses
    strip = np.asarray(Image.open(ART / f'turns/{species}.webp').convert('RGBA'))
    side = strip.shape[0]
    for i, name in enumerate(VIEWS): yield name, strip[:, i * side:(i + 1) * side]


def outline(points, side):
    mask = np.zeros((side, side), np.uint8)
    cv2.fillPoly(mask, [np.round(np.float32(points) * side / 100 * 16).astype(np.int32)], 1, shift=4)
    return mask.astype(bool)


def softened(mask, cell):
    return ndi.gaussian_filter(mask.astype(np.float32), 0.8) * cell[..., 3] / 255


def cut(cell, spec, region, by_hand):
    side = cell.shape[0]
    if 'only' in by_hand: return softened(np.any([outline(one, side) for one in by_hand['only']], axis=0), cell)
    lab = cv2.cvtColor(cell[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    inside = np.zeros((side, side), bool)
    x0, y0, x1, y1 = [round(v * side) for v in region]
    inside[y0:y1, x0:x1] = True
    seed = spec['seed'](l, a, b) & (cell[..., 3] > 200) & inside
    seed = ndi.binary_opening(seed, disk(1))
    if spec['close']: seed = ndi.binary_closing(np.pad(seed, 30), disk(round(spec['close'] * side / 448) or 1))[30:-30, 30:-30]
    label, count = ndi.label(seed)
    if not count: return None
    size = ndi.sum_labels(np.ones_like(label), label, np.arange(1, count + 1))
    keep = label == 1 + np.argmax(size)
    keep = ndi.binary_fill_holes(keep)
    reach = max(2, round(5 * side / 448))  # its own outline belongs to it
    ring = ndi.binary_dilation(keep, disk(reach)) & ~keep & (l < 32)
    keep = ndi.binary_fill_holes(ndi.binary_closing(np.pad(keep | ring, 9), disk(2))[9:-9, 9:-9])
    if 'without' in by_hand: keep &= ~outline(by_hand['without'], side)
    if 'with' in by_hand: keep |= outline(by_hand['with'], side)
    label, count = ndi.label(keep)
    keep = label == 1 + np.argmax(ndi.sum_labels(keep, label, np.arange(1, count + 1)))  # no loose slivers
    return softened(keep, cell)


def heads():
    """Where the head is in the turned views of every species: {species: {view: [middle, size]}}, middle: share of the cell, size: 1 is usual."""
    found = {}
    for path in sorted((ART / 'turns').glob('*.webp')):
        solid, found[path.stem] = np.asarray(Image.open(path).convert('RGBA'))[..., 3] > 128, {}
        side = solid.shape[0]
        for i, view in enumerate(VIEWS):
            runs = []
            for row in solid[side // 4:side // 3:2, i * side:(i + 1) * side]:  # between the horns and the wings
                label, _ = ndi.label(row)
                xs = np.flatnonzero(label == label[np.flatnonzero(row)[np.argmin(np.abs(np.flatnonzero(row) - side / 2))]])
                runs.append((xs[0], xs[-1]))
            found[path.stem][view] = [np.median([(a + b) / 2 for a, b in runs]) / side, np.percentile([b - a for a, b in runs], 25)]
    found['seerosenschweif']['halfBack'][0] = 0.33  # by eye: its lily is in the way
    for view in VIEWS:
        usual = np.median([views[view][1] for views in found.values()])
        for views in found.values(): views[view] = [round(float(views[view][0]), 3), round(float(np.clip(views[view][1] / usual, 0.84, 1.12)), 2)]
    found['seerosenschweif']['halfBack'][1] = 1
    return found


def bake(thing):
    spec, found, x = THINGS[thing], {}, 0
    pieces = []
    for name, cell in pictures(spec['from']):
        if name not in spec.get('only', HEAD): continue
        alpha = cut(cell, spec, HEAD[name], BY_HAND.get((thing, name), {}))
        if alpha is None or alpha.max() < 0.5: continue
        ys, xs = np.nonzero(alpha > 0.03)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        piece = np.dstack([cell[..., :3], (alpha * 255).round().astype(np.uint8)])[box[1]:box[3], box[0]:box[2]]
        pieces.append((x, piece))
        side = cell.shape[0]
        found[name] = {'from': [x, 0, piece.shape[1], piece.shape[0]], 'at': [round(v / side, 4) for v in box]}
        x += piece.shape[1] + 4
    sheet = np.zeros((max(p.shape[0] for _, p in pieces), x - 4, 4), np.uint8)
    for left, piece in pieces: sheet[:piece.shape[0], left:left + piece.shape[1]] = piece
    for name, at in spec.get('lent', {}).items():  # a view that takes the picture of another
        found[name] = {'from': found['side']['from'], 'at': at}
    (ART / 'worn').mkdir(exist_ok=True)
    Image.fromarray(sheet, 'RGBA').save(ART / f'worn/{thing}.webp', quality=88, alpha_quality=95, method=6)
    return {'of': spec['from'], **({'grows': True} if spec.get('grows') else {}), 'size': [sheet.shape[1], sheet.shape[0]], 'pictures': found}


if __name__ == '__main__':
    out = {thing: bake(thing) for thing in sys.argv[1:] or THINGS}
    target = ROOT / 'src/data/dragonDressing.js'
    drawn = [line.rstrip(',') for line in target.read_text('utf8').splitlines() if '"drawn": true' in line]  # by draw-dressing.py
    lines = ',\n'.join([f'    {thing}: {json.dumps(data)}' for thing, data in out.items()] + drawn)
    target.write_text('// What a dragon can wear, written by scripts/cut-dressing.py and draw-dressing.py. of: the species it was painted on; drawn: made for that one and worn by no other; grows: it takes on the colour the horns of its wearer have; pictures: from the side and per view,\n// from: [x, y, width, height] in public/art/dragons/worn/<thing>.webp, at: where it lay in the cell, shares [left, top, right, bottom].\nexport const DRESSING = {\n' + lines + ',\n};\n\n// The heads in the turned views: [middle, share of the cell; size, 1 is usual].\nexport const HEADS = {\n' + ',\n'.join(f'    {name}: {json.dumps(views)}' for name, views in heads().items()) + ',\n};\n', 'utf8')
