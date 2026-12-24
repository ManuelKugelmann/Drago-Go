"""Draws what grows and lives in the adventure place above the clouds, public/art/adventure/: a tree with a crown of cloud (sky-tree.webp),
the star bush with and without its star berries (sky-bush.webp, sky-bush-empty.webp) and the hungry little star (creature-star[-happy].webp).
Shapes as SVG, painted by Chrome, then brushed over (cel.py); a picture is 100 x 100 units, the foot stands at the bottom centre.

Run by hand: python scripts/draw-cloudplace.py
"""
import importlib
import math
from pathlib import Path
from cel import INK, body, leaf, painted

ART = Path(__file__).resolve().parent.parent / 'public/art/adventure'
people = importlib.import_module('draw-creatures')  # the faces and paws of the others who live in the adventure
SOFT = '#7d83c2'  # outline of soft things: cloud


def puffs(key, balls, light, mid, dark, rim=1.5):
    """A bank of cloud out of balls (x, y, r): one outline round all of them, flat shades, lit from the upper left."""
    ring = lambda grow, colour, dx=0, dy=0, less=1: ''.join(f'<circle cx="{x + dx * r:.1f}" cy="{y + dy * r:.1f}" r="{r * less + grow:.1f}" fill="{colour}"/>' for x, y, r in balls)
    clip = f'<clipPath id="{key}">' + ring(0, '#000') + '</clipPath>'
    blur = f'<filter id="{key}-soft"><feGaussianBlur stdDeviation="1.3"/></filter>'
    return f'{clip}{blur}{ring(rim, SOFT)}{ring(0, dark)}<g clip-path="url(#{key})"><g filter="url(#{key}-soft)">{ring(0, mid, -0.1, -0.14, 0.9)}</g><g filter="url(#{key}-soft)">{ring(0, light, -0.2, -0.28, 0.7)}</g></g>'


def star(x, y, r, turn=0, fat=0.56, fill='#ffd75a', edge=INK, wide=1.6):
    """A star with round tips."""
    at = [(x + math.cos(a) * d, y + math.sin(a) * d) for a, d in ((math.radians(turn - 90 + 36 * k), r if k % 2 == 0 else r * fat) for k in range(10))]
    way = 'M' + 'L'.join(f'{px:.1f} {py:.1f}' for px, py in at) + 'Z'
    return f'<path d="{way}" fill="{fill}" stroke="{edge}" stroke-width="{wide + r * 0.34:.1f}" stroke-linejoin="round"/><path d="{way}" fill="{fill}" stroke="{fill}" stroke-width="{r * 0.34:.1f}" stroke-linejoin="round"/><circle cx="{x - r * 0.24:.1f}" cy="{y - r * 0.3:.1f}" r="{r * 0.2:.1f}" fill="#fff" opacity="0.85"/>'


def tree():
    trunk = 'M41 97Q46 91 45 80Q44 66 38 57L45 55Q48 62 49.5 66Q51 58 58 50L64 54Q56 64 56 80Q56 91 62 97Q51 100 41 97Z'
    bark = '<path d="M50 92Q51 80 50 72M46 88Q47 82 46.5 76" fill="none" stroke="#6d5a96" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>'
    crown = [(24, 50, 13), (76, 50, 13), (36, 56, 12), (64, 56, 12), (50, 54, 14), (17, 40, 11), (83, 40, 11), (30, 32, 15), (70, 32, 15), (50, 21, 17), (50, 40, 18)]
    hung = ''.join(star(x, y, 3.6, turn, wide=1) for x, y, turn in ((27, 45, -12), (72, 43, 10), (50, 47, 0), (40, 28, 16), (62, 24, -10)))
    return body('trunk', trunk, '#c9b3e0', '#9d86c4', '#64528c', bark).replace('stroke-width="2.3"', 'stroke-width="1.5"') + puffs('crown', crown, '#ffffff', '#fbe3ef', '#d9b9e2', 1.1) + hung


def bush(berries):
    stems = ''
    for x, y, bend in ((22, 47, -14), (36, 30, -8), (52, 22, 2), (67, 31, 8), (80, 48, 14)):
        way = f'M50 88Q{50 + bend * 1.8} {66 + abs(bend)} {x} {y}'
        stems += f'<path d="{way}" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="{way}" fill="none" stroke="#7fc9b8" stroke-width="2.4" stroke-linecap="round"/>'
    green = ''.join(leaf(x, y, long, 6, turn, colour) for x, y, long, turn, colour in ((41, 66, 19, -72, '#8fdcc4'), (59, 66, 19, 72, '#6fc7b4'), (36, 55, 17, -30, '#a9ead2'), (64, 55, 17, 30, '#8fdcc4'), (46, 48, 17, -28, '#8fdcc4'), (56, 46, 17, 30, '#a9ead2')))
    ends = ((22, 45), (36, 28), (52, 19), (67, 29), (80, 46))
    tips = ''.join(star(x, y, 8.4, (k * 23) % 30 - 12) for k, (x, y) in enumerate(ends)) if berries else ''.join(f'<circle cx="{x}" cy="{y}" r="3.2" fill="#c8f3e2" stroke="{INK}" stroke-width="1.7"/>' for x, y in ends)
    return stems + green + tips + puffs('ground', [(26, 86, 10), (40, 83, 12), (57, 82, 13), (74, 86, 10), (50, 89, 10)], '#ffffff', '#ecedfb', '#bcc4ec')


def little_star(happy):
    """A small star that fell onto a cloud."""
    at = [(50 + math.cos(a) * d, 57 + math.sin(a) * d * 0.95) for a, d in ((math.radians(-90 + 36 * k), 54 if k % 2 == 0 else 22) for k in range(10))]
    middle = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    start = middle(at[-1], at[0])
    way = f'M{start[0]:.1f} {start[1]:.1f}' + ''.join(f'Q{at[k][0]:.1f} {at[k][1]:.1f} {middle(at[k], at[(k + 1) % 10])[0]:.1f} {middle(at[k], at[(k + 1) % 10])[1]:.1f}' for k in range(10)) + 'Z'
    belly = '<ellipse cx="50" cy="78" rx="15" ry="9" fill="#fff6cf" opacity="0.8"/>'
    freckles = ''.join(f'<circle cx="{x}" cy="{y}" r="1.3" fill="#e0962e" opacity="0.6"/>' for x, y in ((46, 32), (53, 35), (50, 28)))
    return body('star', way, '#fff2a6', '#ffd24f', '#e8963a', belly + freckles) + people.face(50, 53, '#6a7fd8', happy, 9.6) + people.arms(25, 75, 64, happy, '#ffdf78') \
        + puffs('seat', [(26, 90, 7), (38, 88, 9), (52, 88, 10), (66, 89, 8.6), (76, 91, 6.4)], '#ffffff', '#ecedfb', '#bcc4ec')


if __name__ == '__main__':
    for px, drawings in ((384, [('sky-tree', tree())]), (192, [('sky-bush', bush(True)), ('sky-bush-empty', bush(False))]), (people.PX, [('creature-star', little_star(False)), ('creature-star-happy', little_star(True))])):
        for name, picture in painted(drawings, px, 0.05).items():
            picture.save(ART / f'{name}.webp', quality=88, method=6)
            print(name, picture.size)
