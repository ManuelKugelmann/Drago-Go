"""A sleeping dragon's head lies on its paws: it throws a soft shade on them and on its shoulder, so that snout and paw stay apart in a small picture too.
python scripts/lying-shade.py <folder for a preview> | python scripts/lying-shade.py --write   (once only: a second time would darken the shade)"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ni

ART, CELL = Path('public/art/dragons'), 448
LEFT, TOP = 0, CELL  # where the lying picture is in its sheet
NEAR, FAR, MUCH = 5, 30, 0.38  # px of full shade, px to its end, how much darker


def points():
    code = "import('./src/data/dragonPoints.js').then(({ POINTS }) => console.log(JSON.stringify(POINTS)))"
    return json.loads(subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout)


def head_of(cell, at):
    """The head up to its drawn edge: grown from its middle against the rest of the body, until both meet on the darkest line between them."""
    solid = cell[..., 3] > 0.5
    light = ni.gaussian_filter(cell[..., :3].max(-1), 0.7)
    ink = np.clip(ni.maximum_filter(light, 9) - light, 0, 1)  # how much darker than what is beside it
    marks = np.zeros(solid.shape, np.int16)
    at = {'chin': at['snout'], 'nape': at['eye'], **at}  # not every kind has all of them
    spot = lambda name: np.array(at[name]) * CELL
    eye, snout, chin, hand, nape, back = (spot(n) for n in ('eye', 'snout', 'chin', 'hand', 'nape', 'haunch'))
    inside = [eye, eye + (snout - eye) * 0.45, eye + (chin - eye) * 0.45, eye + (nape - eye) * 0.35] + [chin + (snout - chin) * k - [0, 9] for k in (0.1, 0.35, 0.6)]
    outside = [hand, back, hand + (back - hand) * 0.3, hand + (back - hand) * 0.6]
    for which, some in ((1, inside), (2, outside)):
        for x, y in some:
            marks[max(0, int(y) - 3):int(y) + 4, max(0, int(x) - 3):int(x) + 4] = which
    marks[~solid] = 3
    return ni.watershed_ift((ink / max(ink.max(), 0.01) * 255).astype(np.uint8), marks) == 1, solid


def shaded(cell, at, pearls):
    head, solid = head_of(cell, at)
    head = ni.binary_opening(head, iterations=3) | (pearls & solid & (cell[..., :3].min(-1) > 0.72))
    rest, many = ni.label(solid & ~ni.binary_dilation(head, iterations=2))
    for i in range(1, many + 1):  # crumbs of its chin, cut off by the line of its mouth
        if (rest == i).sum() < 160:
            head |= ni.binary_dilation(rest == i, iterations=2) & solid
    away = ni.distance_transform_edt(~head)
    low = np.array(at['eye'])[1] * CELL  # above the eye the shade ends: light comes from there
    y = np.arange(CELL)[:, None]
    much = MUCH * np.clip((FAR - away) / (FAR - NEAR), 0, 1) ** 1.3 * np.clip((y - low + 40) / 60, 0, 1) * (solid & ~head)
    much = ni.gaussian_filter(much, 1.2) * ~head
    out = cell.copy()
    dark = cell[..., :3] * (1 - much[..., None] * np.array([0.88, 1.08, 0.78]))  # towards violet, as the painted shades are
    grey = dark.mean(-1, keepdims=True)
    out[..., :3] = np.clip(grey + (dark - grey) * (1 + 0.9 * much[..., None]), 0, 1)  # deeper in the skin's own colour, not greyer
    return out, head


def pearls_of(kind):
    """Where a necklace lies: it shines, no shade falls on it."""
    where = np.zeros((CELL, CELL), bool)
    if kind == 'perlenauge':
        where[310:380, 258:292] = True
    return where


def main():
    write, all_points, seen = sys.argv[1] == '--write', points(), []
    for file in sorted(ART.glob('*.webp')):
        at = all_points.get(file.stem, {}).get('sleep')
        if not at:
            print('no points:', file.stem)
            continue
        sheet = np.asarray(Image.open(file).convert('RGBA'), np.float64) / 255
        cell = sheet[TOP:TOP + CELL, LEFT:LEFT + CELL]
        after, head = shaded(cell, at, pearls_of(file.stem))
        if write:
            sheet = sheet.copy()
            sheet[TOP:TOP + CELL, LEFT:LEFT + CELL] = after
            Image.fromarray((sheet * 255).round().astype(np.uint8)).save(file, quality=92, method=6)
        else:
            tinted = cell.copy()
            tinted[head, :3] = tinted[head, :3] * 0.5 + np.array([1, 0.2, 0.2]) * 0.5
            ground = np.array([0.81, 0.85, 0.77])
            seen.append(np.concatenate([(one[..., :3] * one[..., 3:] + ground * (1 - one[..., 3:]))[220:430] for one in (tinted, after)], 1))
    if not write:
        rows = [np.concatenate(seen[i:i + 3] + [np.ones_like(seen[0])] * (3 - len(seen[i:i + 3])), 1) for i in range(0, len(seen), 3)]
        Image.fromarray((np.concatenate(rows) * 255).astype(np.uint8)).save(Path(sys.argv[1]) / 'lying-shade.jpg', quality=90)


main()
