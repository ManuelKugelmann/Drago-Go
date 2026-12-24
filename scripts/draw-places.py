"""Draws what the adventure's island shows at a place: public/art/adventure/place-flag.webp, the flag of a finished one (180 x 195, its foot in
the middle of the lower edge), and place-sparkle.webp, the glitter of its crystal (128 x 128).

Shapes as SVG, painted by Chrome, then brushed over (cel.py). They are shown small: few large shapes, thin lines in their own tone.
Run by hand: python scripts/draw-places.py
"""
import math
from pathlib import Path
from PIL import Image
from cel import body, painted, surface

ART = Path(__file__).resolve().parent.parent / 'public/art/adventure'


def flag():
    """Red cloth on a wooden pole."""
    cloth = 'M50 10C58 3 67 4 75 11C82 17 89 16 95 11C91 21 91 32 95 43C88 48 81 48 74 43C66 37 58 38 50 43Z'
    folds = '<path d="M67 4Q76 22 71 45L80 48Q84 26 78 11Z" fill="#6e1f2a" opacity="0.38" filter="url(#soft)"/><path d="M54 7Q61 19 57 41L63 39Q67 19 61 5Z" fill="#ffd9b0" opacity="0.4" filter="url(#soft)"/>'
    pole = 'M46.6 7H53.4L54 100H46Z'
    knob = 'M44.6 6A5.4 5.4 0 1 1 55.4 6A5.4 5.4 0 1 1 44.6 6Z'
    return ('<filter id="soft" x="-60%" y="-30%" width="220%" height="160%"><feGaussianBlur stdDeviation="1.8"/></filter>'
            + body('cloth', cloth, '#f09a72', '#d8553c', '#a2333a', folds + surface('cloth', 0.4, 0.4, '#5a1c20', 0.15))
            + body('pole', pole, '#d8ac74', '#a87a4a', '#6c4730', surface('pole', 0.5, 0.03, strength=0.45))
            + body('knob', knob, '#f8e2a0', '#d6a340', '#9a6a32'))


def sparkle():
    """A star of four long soft tips in its own light, and four small ones between them."""
    def star(far, near, turn=0.0):
        points = [(50 + (near if k % 2 else far) * math.cos(turn + k * math.pi / 4), 50 + (near if k % 2 else far) * math.sin(turn + k * math.pi / 4)) for k in range(8)]
        return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in points) + 'Z'
    light = lambda key, tone, strong: f'<radialGradient id="{key}"><stop offset="0" stop-color="{tone}" stop-opacity="{strong}"/><stop offset="0.45" stop-color="{tone}" stop-opacity="{strong * 0.35:.2f}"/><stop offset="1" stop-color="{tone}" stop-opacity="0"/></radialGradient><circle cx="50" cy="50" r="48" fill="url(#{key})"/>'
    soft = lambda key, by: f'<filter id="{key}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="{by}"/></filter>'
    shape = lambda path, tone, blur, strong=1: f'<path d="{path}" fill="{tone}" filter="url(#{blur})" opacity="{strong}"/>'
    return (soft('wide', 2.2) + soft('fine', 0.7) + light('glow', '#8fd0ea', 0.85)
            + shape(star(46, 9), '#5fa9d4', 'wide', 0.8) + shape(star(22, 7, math.pi / 4), '#a9def0', 'fine', 0.85)
            + shape(star(45, 6.5), '#eafaff', 'fine') + shape(star(26, 6), '#ffffff', 'fine'))


if __name__ == '__main__':
    flag_, sparkle_ = painted([('flag', flag())], 195)['flag'], painted([('sparkle', sparkle())], 128, 0.03)['sparkle']
    for name, picture in (('flag', flag_.crop((7, 0, 187, 195))), ('sparkle', sparkle_)):
        file = ART / f'place-{name}.webp'
        picture.save(file, quality=88, method=6)
        print(file.name, picture.size, file.stat().st_size)
