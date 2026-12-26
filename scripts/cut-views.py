"""What is seen of a cavern's world from outside, through its opening in the rock: python scripts/cut-views.py [world ...]   -> public/art/base/view-<world>.webp

A piece of the world's own painting (data/worlds.js), so the child sees where the way in leads; or a painting made for the opening: <world>=<picture>.
The caverns of the kinds have large openings: they are cut finer, and out of the painting that goes on to both sides (scripts/widen-caves.py), with their nests."""
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ART = Path(__file__).resolve().parent.parent / 'public/art'
OUT = ART / 'base'
WIDE = 480   # px of a view
LARGE = 960  # px where the opening is large; through it about the middle half is seen, more when the child looks at it from the side
LIGHTER = {'nests': 1.2, 'cave-forest': 1.16, 'cave-mountain': 1.16, 'nook': 1.25}  # what is dim in its painting, so that it invites one to go in
VIEWS = {'nests': ('world-nests', 0, .54, .50, .77), 'play': ('cave-play', .08, .36, .92, .62), 'pantry': ('cave-pantry', .06, .42, .94, .72), 'nook': ('deep/library-behind', .02, .22, .98, .58),
         **{f'cave-{kind}': (f'cave-{kind}-wide', .04, .22, .96, .96) for kind in ('fire', 'ice', 'water', 'desert', 'forest', 'mountain')}, 'sea': ('deep/island', .04, .08, .98, .98)}  # the painting, and the piece of it that shows best what is special there (left, top, right, bottom), never the sky: the caverns lie deep below the ground

# The garden has no painting of its own: its meadow, trees and things, put together as they stand there. Things: picture, middle, foot, height (shares of the view)
GARDEN = (720, 430)
BEYOND = [('garden/things/house-red', .68, .57, .36)]  # beyond the wall
PLANTED = [('garden/things/bush-white', .15, .60, .20), ('garden/things/tree-blossom', .34, .66, .60), ('garden/things/flowers-yellow', .74, .66, .10), ('garden/things/bush-pink', .90, .70, .26),
           ('garden/things/flowers-red', .30, .76, .11), ('garden/things/fountain-stone', .57, .84, .34), ('garden/things/flowers-purple', .38, .96, .14), ('garden/things/flowers-yellow', .80, .97, .13)]


def garden():
    wide, high = GARDEN
    made = Image.new('RGB', GARDEN, '#dfe8cf')
    def lay(name, middle, foot, tall, pale=0):
        one = Image.open(ART / f'{name}.webp').convert('RGBA')
        one = one.resize((round(one.width * tall * high / one.height), round(tall * high)), Image.LANCZOS)
        if pale: one = Image.composite(Image.blend(one, Image.new('RGBA', one.size, '#e9efd6'), pale), one, one.split()[3]); one.putalpha(Image.open(ART / f'{name}.webp').convert('RGBA').resize(one.size, Image.LANCZOS).split()[3])
        made.paste(one, (round(middle * wide - one.width / 2), round(foot * high - one.height)), one)
    lay('garden/trees-far', .30, .54, .50, .45)
    lay('garden/trees-far', .86, .54, .50, .45)
    lay('garden/trees', .5, .55, .54, .22)
    for thing in BEYOND: lay(*thing, .12)
    lawn = Image.open(ART / 'garden/lawn.webp').convert('RGBA')
    lawn = lawn.crop((400, lawn.getbbox()[1], 1760, lawn.height)).resize((wide, round(high * .56)), Image.LANCZOS)
    made.paste(lawn, (0, round(high * .44)), lawn)
    for thing in PLANTED: lay(*thing)
    return made


def painting(source):
    if not source.endswith('-wide'): return Image.open(source if Path(source).suffix else ART / f'{source}.webp').convert('RGB')
    whole = Image.open(ART / f'deep/{source}-behind.webp').convert('RGBA')
    whole.alpha_composite(Image.open(ART / f'deep/{source}-near.webp').convert('RGBA'))
    return whole.convert('RGB')


def view(name, source, left, top, right, bottom):
    picture = garden() if name == 'garden' else painting(source)
    wide = LARGE if source.endswith('-wide') else WIDE
    piece = picture.crop([round(share * side) for share, side in zip((left, top, right, bottom), picture.size * 2)])
    piece = piece.resize((wide, round(piece.height * wide / piece.width)), Image.LANCZOS)
    piece = ImageEnhance.Brightness(piece).enhance(LIGHTER.get(name, 1))
    piece.save(OUT / f'view-{name}.webp', quality=80, method=6)
    print(name, *piece.size, (OUT / f'view-{name}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for said in sys.argv[1:] or [*VIEWS, 'garden']:
        name, _, own = said.partition('=')
        view(name, *([own, 0, 0, 1, 1] if own or name == 'garden' else VIEWS[name]))
