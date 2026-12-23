"""Finds the end of the tail in the paintings (public/art/dragons/, turns/): what is farthest from the trunk, going through the figure. Writes src/data/dragonTailEnds.js,
for other tips that are laid over the painted ones (src/dragons/painted/tails/).
Run from the root of the project: python scripts/find-tail-ends.py [check.png]"""
import glob
import importlib
import os
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

sys.path.insert(0, os.path.dirname(__file__))
oklab = importlib.import_module('bare-heads').oklab

CELL, VIEW, SOLID = 448, 320, 90
ROOT = 42  # px of a cell from the end back to where another tip begins
WHERE = {'stand': (0, 0.45, 0, 0.8), 'sit': (0, 0.5, 0.1, 1), 'sleep': (0, 0.4, 0.3, 1), 'hungry': (0, 0.42, 0, 1), 'halfBack': (0.6, 1, 0, 1), 'back': (0.3, 0.7, 0.8, 1)}  # left, right, top, bottom
# its end is hidden, or touches something: only the end, or the root and the end; shares of the picture. A third one: it lies behind the figure
BY_HAND = {
    'kaktuskralle sit': [(0.25, 0.56), (0.3, 0.485), True], 'perlenauge sit': [(0.245, 0.405)], 'sonnenschuppe sit': [(0.205, 0.443)], 'zapfenzahn sit': [(0.263, 0.46)],
    'duenenhuepfer sit': [(0.19, 0.765)], 'kieselkopf sit': [(0.255, 0.795), (0.19, 0.765)], 'frostling sleep': [(0.067, 0.643)], 'plitschling sleep': [(0.053, 0.656)], 'felsenpurzel sleep': [(0.1, 0.81), (0.045, 0.79), True],
    'kohlebauch sleep': [(0.12, 0.862), (0.197, 0.868)], 'glutnase sleep': [(0.165, 0.868), (0.242, 0.868)], 'glutnase halfBack': [(0.813, 0.447)], 'glutnase back': [(0.488, 0.812), (0.442, 0.898)],
}
KEEP = ['blattwedel', 'farnfluegel', 'flackerschweif', 'moosruecken', 'schneeflitz', 'seerosenschweif']  # painted with a tip of their own


def ways(mask):
    number, rows, columns, lengths = -np.ones(mask.shape, int), [], [], []
    number[mask] = np.arange(mask.sum())
    for dy, dx, far in ((0, 1, 1), (1, 0, 1), (1, 1, 2 ** 0.5), (1, -1, 2 ** 0.5)):
        a, b = number[:mask.shape[0] - dy, max(0, -dx):mask.shape[1] - max(0, dx)], number[dy:, max(0, dx):mask.shape[1] + min(0, dx)]
        both = (a >= 0) & (b >= 0)
        rows.append(a[both]), columns.append(b[both]), lengths.append(np.full(both.sum(), far))
    graph = coo_matrix((np.concatenate(lengths), (np.concatenate(rows), np.concatenate(columns))), shape=(mask.sum(),) * 2).tocsr()

    def far_from(place):
        out = np.full(mask.shape, np.inf)
        out[mask] = dijkstra(graph, directed=False, indices=number[place])
        return out
    return far_from


def end_of(picture, name, hand):
    side, colour = picture.width, np.asarray(picture).astype(np.float32)
    label, _ = ndi.label(colour[..., 3] > SOLID)
    mask = label == np.bincount(label.ravel())[1:].argmax() + 1
    ys, xs = np.where(mask)
    near = lambda x, y: (lambda i: (ys[i], xs[i]))(np.hypot(xs - x * side, ys - y * side).argmin())
    far_from, unit = ways(mask), side / CELL
    if hand:
        end = near(*hand[-1 if len(hand) == 1 else 1])
    else:
        left, right, top, low = (round(v * side) for v in WHERE[name])
        far = far_from(near(0.62 if side == CELL else 0.5, 0.82 if name == 'sleep' else 0.6))
        part = np.zeros(mask.shape, bool)
        part[top:low, left:right] = True
        end = np.unravel_index(np.where(part & mask, far, -1).argmax(), mask.shape)
    back = far_from(end)
    band = np.abs(back - ROOT * unit) < 1.5 * unit
    lab = oklab(colour[..., :3])[(back > 0.7 * ROOT * unit) & (back < 1.2 * ROOT * unit)]
    lab = lab[lab[:, 0] > 0.28 if (lab[:, 0] > 0.45).mean() > 0.3 else lab[:, 0] > 0.2]
    root = hand[0] if hand and len(hand) > 1 else [v.mean() / side for v in np.where(band)[::-1]]
    return [*root, end[1] / side, end[0] / side], band.sum() / 3 / unit, lab, bool(hand and len(hand) > 2)


def main():
    lines, names = [], sorted(os.path.basename(path)[:-5] for path in glob.glob('public/art/dragons/*.webp'))
    check = Image.new('RGB', (12 * 240, 9 * 240), (125, 138, 128))
    for i, species in enumerate(name for name in names if name not in KEEP):
        cells, turns = (Image.open(f'public/art/dragons/{path}{species}.webp').convert('RGBA') for path in ('', 'turns/'))
        out = []
        for k, name in enumerate(WHERE):
            at = {'stand': 0, 'sit': 2, 'sleep': 3, 'hungry': 4, 'halfBack': 1, 'back': 2}[name]
            picture = cells.crop((at % 3 * CELL, at // 3 * CELL, (at % 3 + 1) * CELL, (at // 3 + 1) * CELL)) if k < 4 else turns.crop((at * VIEW, 0, (at + 1) * VIEW, VIEW))
            ends, wide, lab, behind = end_of(picture, name, BY_HAND.get(f'{species} {name}'))
            if name == 'stand':
                light = np.sort(lab[:, 0])
                tone = lambda low, high: np.median(lab[(lab[:, 0] >= light[int(low * (len(light) - 1))]) & (lab[:, 0] <= light[int(high * (len(light) - 1))])], axis=0)
                out += [f'wide: {wide:.1f}', *(f"{part}: [{', '.join(f'{v:.3f}' for v in tone(*share))}]" for part, share in (('skin', (0.45, 0.85)), ('shade', (0.05, 0.3))))]
            out.append(f"{name}: [{', '.join([*(f'{v:.3f}' for v in ends), *(['true'] if behind else [])])}]")
            small, left, top = picture.resize((240, 240)), (i % 2 * 6 + k) * 240, i // 2 * 240
            check.paste(small, (left, top), small)
            ImageDraw.Draw(check).line([(left + ends[0] * 240, top + ends[1] * 240), (left + ends[2] * 240, top + ends[3] * 240)], fill=(255, 0, 255), width=4)
        lines.append(f"    {species}: {{ {', '.join(out)} }},")
        print(species)
    with open('src/data/dragonTailEnds.js', 'w', encoding='utf-8', newline='\n') as file:
        file.write('\n'.join(['// Where the tail ends in every painting, for other tips (dragonTails.js knows where it hangs from behind). Written by scripts/find-tail-ends.py, not by hand.',
                              '// [x, y of a place shortly before its end, x, y of the end, true: it lies behind the figure], shares of the picture. wide: how thick it is there, px of a cell (448). skin, shade: its colours there, OKLab.',
                              '// A kind that is not in here was painted with a tip of its own and keeps it.', 'export const TAIL_ENDS = {', *lines, '};', '']))
    if len(sys.argv) > 1:
        check.save(sys.argv[1])


if __name__ == '__main__':
    main()
