"""What is seen of a cavern's world from outside, through its opening in the rock: python scripts/cut-views.py [world ...]   -> public/art/base/view-<world>.webp

A piece of the world's own painting (data/worlds.js), so the child sees where the way in leads; or a painting made for the opening: <world>=<picture>."""
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ART = Path(__file__).resolve().parent.parent / 'public/art'
OUT = ART / 'base'
WIDE = 480   # px of a view
LIGHTER = {'nests': 1.2, 'cave-forest': 1.16, 'cave-mountain': 1.16, 'nook': 1.25}  # what is dim in its painting, so that it invites one to go in
VIEWS = {'nests': ('world-nests', 0, .54, .50, .77), 'play': ('cave-play', .08, .36, .92, .62), 'pantry': ('cave-pantry', .06, .42, .94, .72), 'nook': ('deep/library-behind', .02, .22, .98, .58),
         'cave-fire': ('cave-fire', .12, .30, .90, .60), 'cave-ice': ('cave-ice', .06, .30, .90, .62), 'cave-water': ('cave-water', .24, .30, .94, .60), 'cave-desert': ('cave-desert', .10, .32, .92, .62),
         'cave-forest': ('cave-forest', .40, .31, 1, .58), 'cave-mountain': ('cave-mountain', .22, .30, 1, .62)}  # the painting, and the piece of it that shows best what is special there (left, top, right, bottom), never the sky: the caverns lie deep below the ground

def view(name, source, left, top, right, bottom):
    picture = Image.open(source if Path(source).suffix else ART / f'{source}.webp').convert('RGB')
    piece = picture.crop([round(share * side) for share, side in zip((left, top, right, bottom), picture.size * 2)])
    piece = piece.resize((WIDE, round(piece.height * WIDE / piece.width)), Image.LANCZOS)
    piece = ImageEnhance.Brightness(piece).enhance(LIGHTER.get(name, 1))
    piece.save(OUT / f'view-{name}.webp', quality=80, method=6)
    print(name, *piece.size, (OUT / f'view-{name}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for said in sys.argv[1:] or VIEWS:
        name, _, own = said.partition('=')
        view(name, *([own, 0, 0, 1, 1] if own else VIEWS[name]))
