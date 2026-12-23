"""What is measured with in "Drachenküche" and the balance for "Was ist mehr?": public/art/things/scoop-*, spoon, scales-*.

  python scripts/cut-scoops.py [<folder with the large pictures>]
The large pictures (FLUX.2 klein 4B, each thing on white) are kept small in scripts/scoops/; with a folder they are taken from there anew.
The white around a thing goes, also where it shows through a handle, a ring or between chains. No shadow is left.
"""
import sys
from pathlib import Path
import numpy as np
from importlib import import_module
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
HANDLE = 0.74  # so far to the right of a cup its handle begins
KEPT, OUT = HERE / 'scoops', HERE.parent / 'public' / 'art' / 'things'
calmer = import_module('ground-colours').calmer
LINEN = dict(limit=0.05, press=0.4, turn=12, light=0.97)
BRASS = dict(limit=0.085, press=0.4)
JUICE = dict(limit=0.12, press=0.4, turn=8, light=1.06)
WOOD = dict(light=1.12)
# name: the large picture, longest side in px, colours, which white places inside are see-through; 'shadow': its pale shadow goes with the white
THINGS = {
    'scoop-sack-1': ('thing-sack-21@0', 96, dict(scale=1.35, turn=-4, light=1.02), ''),
    'scoop-sack-2': ('one-sack-2-31', 122, LINEN, 'bow'),
    'scoop-sack-3': ('one-sack-3-31', 168, LINEN, ''),
    'scoop-sack-4': ('one-sack-4-31', 192, LINEN, ''),
    'scoop-weight-1': ('one-weight-1-31', 88, BRASS, ''),
    'scoop-weight-2': ('one-weight-2-42', 118, BRASS, ''),
    'scoop-weight-3': ('one-weight-3-31', 168, BRASS, ''),
    'scoop-weight-4': ('one-weight-4-31', 192, BRASS, 'all'),
    'scoop-cup-1': ('one-cup-1-32', 100, JUICE, ''),
    'scoop-cup-2': ('one-cup-2-31', 130, JUICE, 'handle'),
    'scoop-cup-3': ('one-cup-3-31', 160, JUICE, 'handle'),
    'scoop-cup-4': ('one-cup-4-32', 192, JUICE, 'handle and shadow'),
    'spoon': ('thing-spoon-21', 192, WOOD, ''),
    'scales-post': ('thing-post-21', 384, WOOD, 'shadow'),
    'scales-beam': ('thing-beam-21', 480, WOOD, 'all'),
    'scales-bowl': ('one-bowl-31', 288, BRASS, 'all'),
}


def source(name, folder):
    small = KEPT / f'{name}.webp'
    if folder:
        file, _, part = name.partition('@')
        picture = Image.open(Path(folder) / f'{file}.png').convert('RGB')
        if part: picture = picture.crop((int(part), 0, int(part) + 340, picture.height))  # the first of a row
        picture.thumbnail((1024, 1024), Image.LANCZOS)
        KEPT.mkdir(exist_ok=True)
        picture.save(small, quality=92, method=6)
    return Image.open(small).convert('RGB')


def cut(picture, holes):
    rgb = np.asarray(picture, np.float32)
    places, count = ndimage.label((rgb.min(2) > (145 if 'shadow' in holes else 212)) & (rgb.max(2) - rgb.min(2) < (36 if 'shadow' in holes else 26)))
    away = np.isin(places, np.setdiff1d(np.concatenate([places[0], places[-1], places[:, 0], places[:, -1]]), [0]))
    right = np.argwhere(~away)[:, 1].max()
    inside = [(box, places[box] == number) for number, box in enumerate(ndimage.find_objects(places), 1)] if holes not in ('', 'shadow') else []
    inside = [(box, spot) for box, spot in inside if spot.sum() > 60 and not away[box][spot].any()]
    if 'handle' in holes:  # one sees out through the largest white spot at the right; the others are glass
        inside = [max((each for each in inside if each[0][1].start > HANDLE * right), key=lambda each: each[1].sum())]
    if holes == 'bow':  # there it is as white as around the sack, linen is a little yellow
        inside = [(box, spot) for box, spot in inside if rgb[box][spot][:, 2].mean() > 248]
    for box, spot in inside: away[box] |= spot
    # the rim: from the inked line outwards white is mixed in; so much of it as is mixed in becomes clear
    near = ndimage.binary_dilation(away, np.ones((3, 3)), 2)
    alpha = np.where(near, np.clip((236 - rgb.min(2)) / 130, 0, 1), 1)
    alpha[away] = 0
    clean = (rgb - 255 * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 0.05)
    return Image.fromarray(np.dstack([np.clip(clean, 0, 255), alpha * 255]).astype(np.uint8))


def tapered(thing, top):
    """Narrower towards the top, where only the share `top` of the width is left."""
    wide, high = thing.size
    out = wide * (1 / top - 1) / 2
    return thing.convert('RGBa').transform(thing.size, Image.Transform.QUAD, (-out, 0, 0, high, wide, high, wide + out, 0), Image.Resampling.BICUBIC).convert('RGBA')


def centred(thing, turns_at):
    """With clear columns at one side, so that what it turns or hangs at lies exactly in the middle."""
    middle = turns_at(np.asarray(thing.getchannel('A')) > 128)
    half = int(np.ceil(max(middle, thing.width - middle)))
    wide = Image.new('RGBA', (2 * half, thing.height))
    wide.paste(thing, (round(half - middle), 0))
    return wide


# the disc of the beam: where it is highest; the ring of a bowl: the uppermost rows
MIDDLE = {'scales-beam': lambda full: np.argwhere(full.sum(0) > 0.75 * full.shape[0]).mean() + 0.5,
          'scales-bowl': lambda full: np.argwhere(full[:full.shape[0] // 25])[:, 1].mean() + 0.5}

if __name__ == '__main__':
    folder = sys.argv[1] if len(sys.argv) > 1 else None
    for name, (large, longest, colours, holes) in THINGS.items():
        thing = calmer(cut(source(large, folder), holes), **colours)
        thing = thing.crop(thing.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
        if name == 'scales-post': thing = thing.crop((0, round(thing.height * 0.16), *thing.size))  # the tips of the fork would look out behind the disc
        if name == 'scoop-weight-4': thing = tapered(thing, 0.62)  # the painted block is as wide at the top as at its foot, like a case
        if name in MIDDLE: thing = centred(thing, MIDDLE[name])
        share = longest / max(thing.size)
        thing.convert('RGBa').resize((round(thing.width * share), round(thing.height * share)), Image.LANCZOS).convert('RGBA').save(OUT / f'{name}.webp', quality=88, method=6)
        print(name, Image.open(OUT / f'{name}.webp').size, (OUT / f'{name}.webp').stat().st_size)
