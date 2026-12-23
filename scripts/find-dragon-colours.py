"""Finds the main colours of each painted dragon (body, its shade, belly, horns, wing) and writes src/data/dragonColours.js.

They are looked for where these parts lie: the wing is a part of its own, the horns stand above the face, the belly is
the lightest large patch in front, the body is what covers most, its shade the darker patch of a like hue at tail and legs. Colours are OKLab: lightness, green-red, blue-yellow.
Run it anew when a painting changes:  python scripts/find-dragon-colours.py
"""
import glob, json, os
import numpy as np
from PIL import Image

RIGS = 'public/art/dragons/rig/'
A = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
B = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
# two shades cover equally much of these; which one won changed with every cut
BY_HAND = {'frostling': {'horns': np.array([0.656, 0.084, -0.106])}}


def lab_of(rgb):
    c = rgb / 255
    linear = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return np.cbrt(linear @ A.T) @ B.T


def patches(lab, tight=0.045):
    """The colours that cover most, largest first: [(share, colour)]."""
    bins, where, count = np.unique(np.round(lab / tight).astype(int), axis=0, return_inverse=True, return_counts=True)
    left, found = np.ones(len(lab), bool), []
    for i in np.argsort(-count)[:40]:
        middle = lab[where.ravel() == i].mean(0)
        near = left & (np.linalg.norm((lab - middle) * [0.5, 1.6, 1.6], axis=1) < 0.06)
        if near.sum() < 0.01 * len(lab):
            continue
        found.append((near.mean(), np.median(lab[near], axis=0)))
        left &= ~near
    return sorted(found, key=lambda patch: -patch[0])


def apart(one, other):
    return float(np.linalg.norm((one - other) * [0.6, 1.6, 1.6]))


def colours(species):
    rig = json.load(open(f'{RIGS}{species}.json', encoding='utf-8'))
    sheet = np.asarray(Image.open(f'{RIGS}{species}.webp').convert('RGBA')).astype(float)

    def cut(name, box=(0, 0, 1, 1)):
        x, y, w, h = rig['parts'][name]['from']
        part = sheet[int(y + box[1] * h):int(y + box[3] * h), int(x + box[0] * w):int(x + box[2] * w)].reshape(-1, 4)
        lab = lab_of(part[part[:, 3] > 250][:, :3])
        return lab[lab[:, 0] > 0.3 if name != 'body' else lab[:, 0] > 0.22]  # without the outline

    body = patches(cut('body', (0, 0.3, 1, 1)))[0][1]
    def is_shade(colour):  # darker than the body, and turned no further from its hue than shadows are painted
        lean = np.dot(colour[1:], body[1:]) / (np.linalg.norm(colour[1:]) * np.linalg.norm(body[1:]) + 1e-9)
        return 0.6 * body[0] < colour[0] < 0.93 * body[0] and (lean > 0.75 or np.linalg.norm(body[1:]) < 0.04)

    shade = max((p for p in patches(cut('body', (0, 0.5, 0.55, 1)), 0.03) if is_shade(p[1])), key=lambda p: p[0] * (body[0] - p[1][0]), default=(0, body))[1]
    belly = max((p for p in patches(cut('body', (0.5, 0.52, 0.78, 0.9))) if apart(p[1], body) > 0.07), key=lambda p: p[0] * (0.2 + p[1][0]), default=(0, body))[1]
    horns = max((p for p in patches(cut('body', (0.42, 0, 0.9, 0.14))) if apart(p[1], body) > 0.07), key=lambda p: p[0], default=(0, body))[1]
    wing = max((p for p in patches(cut('wing')) if apart(p[1], body) > 0.07), key=lambda p: p[0] * p[1][0] ** 1.5, default=(0, body))[1]
    return {'body': body, 'shade': shade, 'belly': belly, 'horns': horns, 'wing': wing, **BY_HAND.get(species, {})}


if __name__ == '__main__':
    lines = []
    for path in sorted(glob.glob(RIGS + '*.json')):
        species = os.path.basename(path)[:-5]
        found = ', '.join(f'{part}: [{", ".join(f"{v:.3f}" for v in colour)}]' for part, colour in colours(species).items())
        lines.append(f'  {species}: {{ {found} }},')
    with open('src/data/dragonColours.js', 'w', encoding='utf-8', newline='\n') as out:
        out.write('// The main colours of each painted dragon, written by scripts/find-dragon-colours.py. OKLab: [lightness, green-red, blue-yellow].\n')
        out.write('export const COLOURS = {\n' + '\n'.join(lines) + '\n};\n')
