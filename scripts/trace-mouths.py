"""Follows the painted line of the mouth and writes src/data/dragonMouths.js: python scripts/trace-mouths.py
Run by hand after cut-dragons.py, cut-rig.py and match-poses.py. The line runs from the near corner (src/data/dragonFaces.js) to the
front lip; along it the mouth opens (src/dragons/painted/rig/tool.js).
"""
import json
import re
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art/dragons'
CELL = 448
FINE = 3  # the pictures are looked at so much larger


def larger(picture, times):
    size = (round(picture.width * times), round(picture.height * times))
    a = np.asarray(picture.resize(size, Image.BICUBIC)).astype(np.float32)
    return a[..., :3].mean(2) + (255 - a[..., 3]) * 0.6, a[..., 3]


def follow(dark, alpha, corner, unit):
    """corner: px in the picture; unit: px of it per px of the painting. -> places on the line, px of it"""
    x, y = corner[0] + 7 * unit, corner[1] + 3 * unit
    reach = 9 * unit
    line, slope = [], 0.45
    while len(line) < 230:
        rows = np.arange(int(y - reach), int(y + reach) + 1)
        column = dark[rows, int(round(x))]
        weight = np.clip(column.min() + 45 - column, 0, None) * np.exp(-((rows - y) / (0.6 * reach)) ** 2)
        y = float((rows * weight).sum() / max(weight.sum(), 1e-6))
        line.append((x, y))
        below = alpha[int(y + 9 * unit), int(round(x))]
        if below < 128 and len(line) > 25: break  # the jaw ends here
        if len(line) > 6: slope = 0.7 * slope + 0.3 * (line[-1][1] - line[-7][1]) / (6 * unit)
        x += unit
        y += float(np.clip(slope, -0.6, 0.8)) * unit
        reach = 5 * unit
    return line


def described(line, eye, unit):
    """-> [x of the corner, x of the front, a, b, c, d]: y = a + b t + c t^2 + d t^3, t: 0..1 from corner to front; px of the painting from the eye"""
    at = (np.array(line) - eye) / unit
    t = (at[:, 0] - at[0, 0]) / (at[-1, 0] - at[0, 0])
    fit = np.polyfit(t, at[:, 1], 3)
    off = np.abs(np.polyval(fit, t) - at[:, 1]).max()
    return [round(float(v), 1) for v in (at[0, 0], at[-1, 0], *fit[::-1])], off


def fit(a, b):
    """The turn, size and shift that take the places a best to b."""
    a, b = (np.array(v) @ [1, 1j] for v in (a, b))
    turn = ((b - b.mean()) * np.conj(a - a.mean())).sum() / (np.abs(a - a.mean()) ** 2).sum()
    return lambda at: (lambda z: np.array([z.real, z.imag]))(b.mean() + turn * (at[0] + 1j * at[1] - a.mean())), abs(turn)


def cell_points(text, species, cell):
    entry = re.search(rf'\n    {species}: \{{(.*?)\n    \}}', text, re.S).group(1)
    return {n: (float(x), float(y)) for n, x, y in re.findall(r'(\w+): \[([\d.]+), ([\d.]+)\]', re.search(rf'{cell}: \{{(.*?)\}}', entry).group(1))}


def seated(species, rig, corner, points, box):
    """The line in the sitting picture: px of the sheet, seen from the eye there. -> eye (shares of the cell), line, how far off"""
    stand, sit = (cell_points(points, species, name) for name in ('stand', 'sit'))
    left, top, right, bottom = rig['box']
    size = (bottom - top) / (box[3] - box[1])
    known = [n for n in ('horn', 'eye', 'snout', 'chin') if n in stand and n in sit]
    to_seat, turn = fit([stand[n] for n in known], [sit[n] for n in known])
    dark, alpha = larger(Image.open(ART / f'{species}.webp').convert('RGBA').crop((2 * CELL, 0, 3 * CELL, CELL)), FINE)
    fine, unit = FINE * CELL, FINE * CELL * turn / size
    guess = to_seat((box[0] + (rig['eye']['at'][0] + corner[0] - left) / size, box[3] + (rig['eye']['at'][1] + corner[1] - bottom) / size)) * fine
    # the corner is the left end of the dark line nearest to the guess
    ys, xs = np.mgrid[-26:27, -26:27] * unit * 0.75
    best, place = 1e9, guess
    for dy, dx in zip(ys.ravel(), xs.ravel()):
        line = follow(dark, alpha, guess + (dx, dy), unit)
        if len(line) < 60: continue
        inked = [dark[int(round(y)), int(round(x))] for x, y in line[::3]]
        cost = np.mean(inked) + 0.12 * np.hypot(dx, dy) / unit + 0.10 * abs(len(line) - 125)
        if cost < best: best, place = cost, guess + (dx, dy)
    eye = np.array(sit['eye']) * fine
    line, off = described(follow(dark, alpha, place, unit), eye, FINE)
    return [round(v, 3) for v in sit['eye']], line, off, best


if __name__ == '__main__':
    faces = {a: (int(b), int(c)) for a, b, c in re.findall(r'(\w+): \[(-?\d+), (-?\d+)\]', (ROOT / 'src/data/dragonFaces.js').read_text('utf8'))}
    points = (ROOT / 'src/data/dragonPoints.js').read_text('utf8').replace('\r\n', '\n')
    boxes = json.loads(re.search(r'BOXES = (\{.*\});', (ROOT / 'src/data/dragonArt.js').read_text('utf8'), re.S).group(1))
    out = {}
    for species, corner in sorted(faces.items()):
        rig = json.loads((ART / f'rig/{species}.json').read_text('utf8'))
        body, (left, top, wide, tall) = rig['parts']['body'], rig['parts']['body']['from']
        dark, alpha = larger(Image.open(ART / f'rig/{species}.webp').convert('RGBA').crop((left, top, left + wide, top + tall)), FINE)
        unit = FINE * wide / body['size'][0]
        eye = (np.array(rig['eye']['at']) - body['at']) * unit
        mouth, off = described(follow(dark, alpha, eye + np.array(corner) * unit, unit), eye, unit)
        out[species] = {'stand': mouth}
        eye, line, far, ink = seated(species, rig, corner, points, boxes[species]['stand'])
        out[species]['sit'] = [eye, line]
        print(f'{species:16s} stand {mouth} off {off:.1f}  sit {eye} {line} off {far:.1f} ink {ink:.0f}')
    (ROOT / 'src/data/dragonMouths.js').write_text('// The line of the mouth in the painted parts, written by scripts/trace-mouths.py: [x of the corner, x of the front lip, a, b, c, d],\n// y = a + b t + c t^2 + d t^3 with t = 0..1 from the corner to the front; px of the painting, seen from the eye.\nexport const MOUTH_LINES = {\n' + ',\n'.join(f'    {name}: {json.dumps(one["stand"])}' for name, one in out.items()) + ',\n};\n\n// The same in the sitting picture: [the eye, shares of the cell; the line, px of the sheet].\nexport const SEATED = {\n' + ',\n'.join(f'    {name}: {json.dumps(one["sit"])}' for name, one in out.items()) + ',\n};\n', 'utf8')
