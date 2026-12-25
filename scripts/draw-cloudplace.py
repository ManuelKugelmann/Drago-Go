"""Draws the hungry little star that lives above the clouds, public/art/adventure/creature-star[-happy].webp.
Shapes as SVG, painted by Chrome, then brushed over (cel.py); a picture is 100 x 100 units, the foot stands at the bottom centre.

Run by hand: python scripts/draw-cloudplace.py
"""
import importlib
import math
from pathlib import Path
from cel import body, painted, painting, surface

ART = Path(__file__).resolve().parent.parent / 'public/art/adventure'
people = importlib.import_module('draw-creatures')  # the faces and paws of the others who live in the adventure


def little_star(happy):
    """A small star that fell onto a cloud."""
    at = [(50 + math.cos(a) * d, 57 + math.sin(a) * d * 0.95) for a, d in ((math.radians(-90 + 36 * k), 54 if k % 2 == 0 else 22) for k in range(10))]
    middle = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    start = middle(at[-1], at[0])
    way = f'M{start[0]:.1f} {start[1]:.1f}' + ''.join(f'Q{at[k][0]:.1f} {at[k][1]:.1f} {middle(at[k], at[(k + 1) % 10])[0]:.1f} {middle(at[k], at[(k + 1) % 10])[1]:.1f}' for k in range(10)) + 'Z'
    belly = '<ellipse cx="50" cy="78" rx="15" ry="9" fill="#fff2cc" opacity="0.55"/>'
    freckles = ''.join(f'<circle cx="{x}" cy="{y}" r="1.3" fill="#e0962e" opacity="0.6"/>' for x, y in ((46, 32), (53, 35), (50, 28)))
    return body('star', way, '#fff0b0', '#f0c65a', '#b87c3c', surface('grain', 0.09, 0.09, '#8a5420', 0.32, 4) + surface('dust', 0.5, 0.5, '#fff6d8', 0.3, 9) + belly + freckles) + people.face(50, 53, '#6a7fd8', happy, 9.6) + people.arms(25, 75, 64, happy, '#e6c46c') \
        + painting('encounter/cloud-wide', 12, 68, 76, 32)


if __name__ == '__main__':
    for name, picture in painted([('creature-star', little_star(False)), ('creature-star-happy', little_star(True))], people.PX, 0.05).items():
        picture.save(ART / f'{name}.webp', quality=88, method=6)
        print(name, picture.size)
