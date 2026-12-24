"""The berry bush after a child has picked it: every berry is covered with leaves of the same painting, those that fit best to what is round it.

  python scripts/pick-berries.py      writes public/art/sprites/berry-bush-empty.webp for the map's bush, and out of the quieter painting of the
                                      meeting place (encounter/berry-bush.webp) the pair for the levels, adventure/berry-bush.webp and -empty
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
LEVEL = 256  # px
ROUND = 5  # px round a berry that the leaves have to fit to
PIECE = 13  # px: as large as a berry
FAR = 60  # px: leaves are taken from no farther away, so they have the light of the place

WOOD = (37, 84, 146)  # so far above the lower edge, between these columns, brown is the trunk


def berries_of(values, scale=1):
    """Which spots are berries, their dark rims and shines with them."""
    red, green, _ = np.moveaxis(values[..., :3], 2, 0)
    down, across = np.mgrid[:values.shape[0], :values.shape[1]]
    trunk = (down > values.shape[0] - WOOD[0] * scale) & (across > WOOD[1] * scale) & (across < WOOD[2] * scale) & (red < green * 2.2)
    core = (red > green * 1.15) & (red > 0.25) & (values[..., 3] > 0.4) & ~trunk
    spots = ndi.binary_fill_holes(ndi.binary_dilation(core, iterations=round(2 * scale)))
    return spots


def picked(values):
    scale = values.shape[1] / 192
    berry, piece_px, around, far = berries_of(values, scale), PIECE * scale, round(ROUND * scale), round(FAR * scale)
    seen, out = values[..., 3], values.copy()
    down, across = np.mgrid[:berry.shape[0], :berry.shape[1]]
    spots = np.zeros(berry.shape, int)  # berries that hang together are covered piece by piece
    for cluster, box in enumerate(ndi.find_objects(ndi.label(berry)[0]), 1):
        here = ndi.label(berry)[0] == cluster
        rows, columns = [max(1, round((side.stop - side.start) / piece_px)) for side in box]
        piece = (down - box[0].start) * rows // (box[0].stop - box[0].start) * columns + (across - box[1].start) * columns // (box[1].stop - box[1].start)
        for one in np.unique(piece[here]): spots[here & (piece == one)] = spots.max() + 1
    specks = ndi.binary_dilation(values[..., :3].min(2) > 0.55, iterations=2)  # light that shows through between leaves
    clean = ~berry & ~specks & (seen > 0.95)  # leaves may be taken from here
    for n, box in enumerate(ndi.find_objects(spots), 1):
        top, left = [max(0, side.start - around) for side in box]
        low, right = [min(size, side.stop + around) for side, size in zip(box, berry.shape)]
        hole = spots[top:low, left:right] == n
        fit = ~berry[top:low, left:right] & (seen[top:low, left:right] > 0.95)
        needs = ndi.binary_dilation(hole, iterations=2) & (seen[top:low, left:right] > 0.02)
        best = None
        for y in range(max(0, top - far), min(berry.shape[0] - (low - top), top + far) + 1, max(1, round(scale))):
            for x in range(max(0, left - far), min(berry.shape[1] - (right - left), left + far) + 1, max(1, round(scale))):
                free = clean[y:y + low - top, x:x + right - left]
                if not free[needs].all(): continue
                both = fit & free
                if both.sum() < max(1, fit.sum() * 0.6): continue
                away = ((values[y:y + low - top, x:x + right - left, :3] - values[top:low, left:right, :3])[both] ** 2).mean() + 1e-6 * np.hypot(y - top, x - left)
                if best is None or away < best[0]: best = away, y, x
        if best is None: raise SystemExit(f'nothing fits over the berry at {left}, {top}')
        _, y, x = best
        soft = np.clip(ndi.gaussian_filter(ndi.binary_dilation(hole, iterations=1).astype(float), 0.7) * 1.3, 0, 1)[..., None] * needs[..., None]
        part = out[top:low, left:right, :3]
        part += (values[y:y + low - top, x:x + right - left, :3] - part) * soft
    return out


def read(name): return np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA'), float) / 255
def picture_of(values): return Image.fromarray((values * 255 + 0.5).astype(np.uint8))


if __name__ == '__main__':
    picture_of(picked(read('sprites/berry-bush'))).save(ART / 'sprites' / 'berry-bush-empty.webp', quality=90, method=6)
    bush = read('encounter/berry-bush')
    for name, values in (('berry-bush', bush), ('berry-bush-empty', picked(bush))):  # for the levels: in a square, standing at its lower edge
        picture, sheet = picture_of(values), Image.new('RGBA', (LEVEL, LEVEL))
        picture = picture.resize((LEVEL, round(LEVEL * picture.height / picture.width)), Image.LANCZOS)
        sheet.paste(picture, (0, LEVEL - picture.height))
        sheet.save(ART / 'adventure' / f'{name}.webp', quality=90, method=6)
