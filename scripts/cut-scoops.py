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
# name: the large picture, longest side in px, colours, which white places inside are see-through, 'one': only the largest, the others are a gleam; 'shadow': its pale shadow goes with the white
THINGS = {
    'scoop-sack-1': ('thing-sack-21@0', 96, dict(scale=1.35, turn=-4, light=1.02), ''),
    'scoop-sack-2': ('one-sack-2-31', 122, LINEN, 'bow'),
    'scoop-sack-3': ('one-sack-3-31', 168, LINEN, ''),
    'scoop-sack-4': ('one-sack-4-31', 192, LINEN, ''),
    'scoop-weight-1': ('one-weight-1-31', 88, BRASS, ''),
    'scoop-weight-2': ('one-weight-2-42', 118, BRASS, ''),
    'scoop-weight-3': ('one-weight-3-31', 168, BRASS, ''),
    'scoop-weight-4': ('one-weight-4-31', 192, BRASS, 'one'),
    'scoop-weight-5': (('scoop-weight-3', 'scoop-weight-4'), 200, BRASS, ''),  # joined of these two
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
    if holes == 'one': inside = [max(inside, key=lambda each: each[1].sum())]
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


def barrel(knob, block):
    """The heaviest: the round weight, wider and without its knob, with the handle of the block. Joined of the two at their full size."""
    a, (cx, cy), (rx, ry), side = np.asarray(knob, np.float32), (174, 218), (171, 56), 48; high, wide = a.shape[:2]; y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    top = lambda column: cy - ry * np.sqrt(np.clip(1 - ((column - cx) / rx) ** 2, 0, 1))  # the back edge of its lid
    at = lambda row, column: np.dstack([ndimage.map_coordinates(a[..., k], (row, column), order=1, mode='nearest') for k in range(4)])
    share = np.clip((x - cx + side) / (2 * side), 0, 1)[..., None]; back = at(y + top(cx - side) - top(x), np.full_like(x, cx - side)) * (1 - share) + at(y + top(cx + side) - top(x), np.full_like(x, cx + side)) * share
    far = np.hypot((x - cx) / rx, (y - cy) / ry); out = np.maximum(0.34, far) / np.maximum(far, 1e-3); front = at(cy + (y - cy) * out, cx + (x - cx) * out)
    ahead = np.clip((y - cy + 14) / 16, 0, 1)[..., None]; lid = back * (1 - ahead) + front * ahead; gone = (np.abs(x - cx) < side) & (y < cy + 18)
    a = np.where(gone[..., None], lid, a); a[:150] = 0; body = Image.fromarray(a.clip(0, 255).astype(np.uint8)).crop((0, 150, wide, high)); body = body.resize((round(wide * 1.26), high - 150), Image.LANCZOS)
    b = np.asarray(block, np.float32).copy(); y, x = np.mgrid[0:b.shape[0], 0:b.shape[1]]; feet = (np.abs(x - 118) < np.where(y < 163, 26, 36)) | (np.abs(x - 329) < np.where(y < 163, 27, 37)); b[(y > 174) | ((y > 152) & ~feet)] = 0; b = b[:176, 78:370]
    metal = lambda one: one[one[..., 3] > 250][:, :3].mean(0); b[..., :3] *= metal(np.asarray(body, np.float32)) / metal(b) * 1.04
    grip = Image.fromarray(b.clip(0, 255).astype(np.uint8)).resize((248, 150), Image.LANCZOS); done = Image.new('RGBA', (body.width, body.height + 90)); done.paste(body, (0, 90)); mid = round(cx * 1.26)
    dark = np.asarray(done, np.float32).copy(); y, x = np.mgrid[0:done.height, 0:done.width]; ground = 90 + cy - 150 + 6
    for foot in (mid - 90, mid + 90): dark[..., :3] *= (1 - 0.42 * np.exp(-(((x - foot - 8) / 36) ** 2 + ((y - ground - 2) / 10) ** 2) ** 2))[..., None]
    done = Image.fromarray(dark.clip(0, 255).astype(np.uint8)); done.alpha_composite(grip, (mid - 124, ground - 149)); return done


# the disc of the beam: where it is highest; the ring of a bowl: the uppermost rows
MIDDLE = {'scales-beam': lambda full: np.argwhere(full.sum(0) > 0.75 * full.shape[0]).mean() + 0.5,
          'scales-bowl': lambda full: np.argwhere(full[:full.shape[0] // 25])[:, 1].mean() + 0.5}

if __name__ == '__main__':
    folder, large_ones = sys.argv[1] if len(sys.argv) > 1 else None, {}
    for name, (large, longest, colours, holes) in THINGS.items():
        thing = barrel(*(large_ones[part] for part in large)) if name == 'scoop-weight-5' else calmer(cut(source(large, folder), holes), **colours)
        thing = thing.crop(thing.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
        large_ones[name] = thing
        if name == 'scales-post': thing = thing.crop((0, round(thing.height * 0.16), *thing.size))  # the tips of the fork would look out behind the disc
        if name == 'scoop-weight-4': thing = tapered(thing, 0.62)  # the painted block is as wide at the top as at its foot, like a case
        if name in MIDDLE: thing = centred(thing, MIDDLE[name])
        share = longest / max(thing.size)
        thing.convert('RGBa').resize((round(thing.width * share), round(thing.height * share)), Image.LANCZOS).convert('RGBA').save(OUT / f'{name}.webp', quality=88, method=6)
        print(name, Image.open(OUT / f'{name}.webp').size, (OUT / f'{name}.webp').stat().st_size)
