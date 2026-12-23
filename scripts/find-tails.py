"""Finds where the tail hangs between the legs in the paintings from behind (public/art/dragons/turns/), so that it can
trail on its own when the dragon flies away (src/dragons/painted/level.js). Writes src/data/dragonTails.js.
Run from the root of the project: python scripts/find-tails.py"""
import glob
import os
from PIL import Image

FLOOR, TALL, SOLID = 0.88, 0.76, 90  # of views.js; from this alpha on something is painted
ROWS = [0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02]  # heights at which legs and tail hang side by side
CLOSE, STEEPEST = 0.006, 0.4  # so near to the tail it is cut; so far it may lean per height
BY_HAND = {'glutnase': [-0.088, 0.03, 0.15], 'gipfelgucker': [-0.081, 0.034, 0.1], 'duenenhuepfer': [-0.088, 0.025, 0.12]}  # touches a leg, or bends at its root
HATS = {'pilzhuetchen': [0.64, 0.3]}  # lower edge and reach to the side of what is wider than a head


def gaps(alpha, side, y):
    row = int((FLOOR - y * TALL) * side)
    out, start = [], None
    for x in range(int(0.3 * side), int(0.7 * side)):
        clear = alpha.getpixel((x, row)) < SOLID
        if clear and start is None: start = x
        if not clear and start is not None:
            out.append(tuple((at / side - 0.5) / TALL for at in (start, x)))
            start = None
    return out


def median(values):
    return sorted(values)[len(values) // 2]


def lean_of(points):  # [(y, x)] -> how far the edge moves to the right per height
    slopes = [(b[1] - a[1]) / (b[0] - a[0]) for i, a in enumerate(points) for b in points[:i] if abs(b[0] - a[0]) > 0.025]
    return median(slopes) if slopes else 0


def tail_in(alpha, side):
    found = [(y, gap) for y in ROWS for gap in gaps(alpha, side, y)]
    left = [(y, max(sum(g) / 2, g[1] - CLOSE)) for y, g in found if -0.11 < sum(g) / 2 < -0.04]
    right = [(y, min(sum(g) / 2, g[0] + CLOSE)) for y, g in found if 0.01 < sum(g) / 2 < 0.09]
    lean = max(-STEEPEST, min(STEEPEST, (lean_of(left) + lean_of(right)) / 2))
    return [median([x - lean * y for y, x in edge]) for edge in (left, right)] + [lean]


lines = []
for path in sorted(glob.glob('public/art/dragons/turns/*.webp')):
    species, strip = os.path.basename(path)[:-5], Image.open(path).convert('RGBA')
    side = strip.height
    tail = BY_HAND.get(species) or tail_in(strip.crop((2 * side, 0, 3 * side, side)).getchannel('A'), side)
    lines.append(f"    {species}: [{', '.join(str(round(value, 3)) for value in tail)}],")
hats = ', '.join(f'{species}: {hat}' for species, hat in HATS.items())
with open('src/data/dragonTails.js', 'w', encoding='utf-8', newline='\n') as out:
    out.write('// The paintings from behind, x from the middle, y up from the feet, shares of the height. Made by scripts/find-tails.py.\n'
              '// Between which places the tail hangs at the feet, and how far it moves to the right per height.\nexport const TAILS = {\n' + '\n'.join(lines) +
              '\n};\n// The lower edge of a hat that is wider than a head, and how far it reaches to the side.\nexport const HATS = { ' + hats + ' };\n')
