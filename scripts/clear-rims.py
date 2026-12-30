"""Black left over at the rims of the openings in the main cavern becomes opening again: where a plant stood before one and the new painting (plant-hollow.py) has none there,
the painted black of the opening was still solid. Ink lines stay, they are thin.

  python scripts/clear-rims.py [--out]    without --out it only says how much there is and leaves a picture of it in devlog/review/rims/

Afterwards: light-heaps.py, glimpse.py, part-heaps.py.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).parent.parent
ART = ROOT / 'public' / 'art' / 'deep'
REVIEW = Path('C:/Projects/Drago-Go/devlog/review/rims')
# where it lies (left, top, right, bottom in px of the painting), up to which lightest channel it counts as black, half the width up to which it is an ink line
PLACES = {
    'home': [((480, 1490, 520, 1520), 60, 1), ((480, 1440, 620, 1590), 34, 2), ((245, 1490, 290, 1520), 60, 1), ((560, 390, 1000, 560), 34, 2), ((640, 1955, 720, 2045), 34, 2)],  # forest, ice, fire; the soot and the arch of the pantry are meant
}
MIXED = 36        # so much lighter black is mixed into the colour of what stands beside it
LEAST = 16        # px: smaller spots are no spots
OPEN = 160        # alpha below which one sees through
REACH = 9         # px: the rim between an opening and its left-over black
disk = lambda r: np.hypot(*np.ogrid[-r:r + 1, -r:r + 1]) <= r + .3


def spots(picture, black_up_to, line):
    """What is black, thicker than a line and lies at the rim of an opening."""
    light, alpha = picture[..., :3].max(-1), picture[..., 3]
    hole = alpha < OPEN; black = (light < black_up_to) & ~hole; far = nd.distance_transform_edt(~hole)
    thick = nd.binary_dilation(nd.binary_opening(black, disk(line)), disk(3)) & black
    parts, count = nd.label(thick, np.ones((3, 3))); sizes = np.bincount(parts.ravel())
    nearest = nd.minimum(far, parts, np.arange(count + 1))
    return thick & (parts > 0) & (sizes[parts] >= LEAST) & (np.asarray(nearest)[parts] <= REACH)


def cleared(picture, found, black_up_to):
    """The spots get the shade of the opening beside them; what is half black is half see-through, in the colour of what stands there."""
    light, alpha = picture[..., :3].max(-1).astype(np.float32), picture[..., 3]
    hole = alpha < OPEN; deep = nd.binary_erosion(hole, disk(2))
    between = nd.binary_closing(found | hole, disk(REACH)) & ~hole & ~found & (nd.distance_transform_edt(~found) <= REACH) & (nd.distance_transform_edt(~hole) <= REACH)
    # a stalk or leaf before the black stays: only the lighter rim of the old opening goes, which was half see-through
    between &= alpha < 252
    whole = found | between; near = nd.distance_transform_edt(~deep, return_distances=False, return_indices=True)
    shade = nd.gaussian_filter(picture[tuple(near)].astype(np.float32), (3, 3, 0))
    edge = nd.binary_dilation(whole, disk(3)) & ~hole & ~whole
    much = np.where(edge, np.clip((light - black_up_to) / MIXED, 0, 1), 1)
    solid = (alpha > 250) & ~whole & ~(edge & (much < 1))
    beside = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    result = picture.astype(np.float32); result[whole] = shade[whole]
    half = edge & (much < 1)
    result[half, :3] = picture[tuple(beside)][half, :3]
    result[half, 3] = shade[half, 3] * (1 - much[half]) + 255 * much[half]
    touched = nd.binary_dilation(whole, disk(2)); soft = nd.gaussian_filter(result, (.7, .7, 0))
    result = np.where(touched[..., None], soft, result)
    return result.round().clip(0, 255).astype(np.uint8)


if __name__ == '__main__':
    for name, places in PLACES.items():
        path = ART / f'{name}.webp'; picture = np.array(Image.open(path).convert('RGBA')); print(name, picture.shape)
        for (left, top, right, bottom), black, line in places:
            box = np.zeros(picture.shape[:2], bool); box[top:bottom, left:right] = True
            found = spots(picture, black, line) & box; print((left, top), int(found.sum()), 'px')
            if found.any(): picture = cleared(picture, found, black)
        if '--out' in sys.argv:
            Image.fromarray(picture).save(path, quality=86, alpha_quality=100, method=6); print(path.name, path.stat().st_size // 1024, 'KB')
        else:
            REVIEW.mkdir(parents=True, exist_ok=True); Image.fromarray(picture).save(REVIEW / f'{name}.png')
