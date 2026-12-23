"""Three dragons were painted with an eye too many in their hungry picture: it is taken out of the sheet and out of the pieces
without horns (bare/), and the skin round it closes the gap. The wing of one of them, there in purple, gets the colour it has
in the other pictures. Ran once, on the paintings as they were:  python scripts/one-eye.py
"""
import json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ART = 'public/art/dragons/'
# outlines round what goes, px of the sheet (hungry: the cell from 448, 448)
GOES = json.load(open('scripts/one-eye.json', encoding='utf-8'))
LAPS = 4000
LINE = 30  # so far from the colour of the skin it is a line, and not run on
PURPLE = {'echohorn': [172, 138, 130]}  # the skin of its wing, at the brightness of the purple


def closed(image, outlines, at=(0, 0)):
    """The picture without what lies inside the outlines: the colours round them run smoothly across."""
    sheet = np.asarray(image.convert('RGBA')).astype(float)
    mask = Image.new('L', image.size)
    for outline in outlines:
        ImageDraw.Draw(mask).polygon([(x - at[0], y - at[1]) for x, y in outline], fill=255)
    mask = ndi.binary_dilation(np.asarray(mask) > 0)
    ys, xs = np.nonzero(mask)
    box = np.s_[ys.min() - 5:ys.max() + 6, xs.min() - 5:xs.max() + 6]
    skin, hole = sheet[box][..., :3].copy(), mask[box]
    plain = np.median(skin[~hole], 0)
    runs = hole | ndi.binary_dilation(np.abs(skin - plain).max(-1) > LINE)
    skin[runs] = plain
    for _ in range(LAPS):
        mean = (np.roll(skin, 1, 0) + np.roll(skin, -1, 0) + np.roll(skin, 1, 1) + np.roll(skin, -1, 1)) / 4
        skin[runs] = mean[runs]
    sheet[box][..., :3][hole] = skin[hole]
    return Image.fromarray(sheet.round().astype(np.uint8), 'RGBA')


def with_wing(image, wanted):
    sheet = np.asarray(image).astype(float)
    cell = sheet[448:, 448:896]
    red, green, blue = (cell[..., k] for k in range(3))
    share = np.clip((np.minimum(red, blue) - green - 8) / 22, 0, 1)[..., None] * (blue > 0.7 * red)[..., None]  # how purple a spot is
    bright = cell[..., :3].mean(-1, keepdims=True)
    cell[..., :3] = cell[..., :3] * (1 - share) + share * np.clip(bright * np.array(wanted) / np.mean(wanted) * 1.5, 0, 255)
    return Image.fromarray(sheet.round().astype(np.uint8), 'RGBA')


def pieces_of(species):
    line = next(line for line in open('src/data/dragonBare.js', encoding='utf-8') if line.strip().startswith(f'{species}: [['))
    return json.loads(line.split(': ', 1)[1].strip().rstrip(','))


if __name__ == '__main__':
    for species, outlines in GOES.items():
        path = f'{ART}{species}.webp'
        whole = closed(Image.open(path), outlines)
        (with_wing(whole, PURPLE[species]) if species in PURPLE else whole).save(path, quality=90, alpha_quality=95, method=6)
        for kind, x, y, start, wide, tall, *_ in (pieces_of(species) if species != 'echohorn' else []):
            if kind == 'cells' and y >= 448 and x >= 448:
                bare = Image.open(f'{ART}bare/{species}.webp')
                closed(bare, outlines, (x - start, y)).save(f'{ART}bare/{species}.webp', quality=92, method=6)
