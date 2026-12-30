"""Closes small holes in the front layers of the places, in the middle of a rock, a trunk or a petal, where something was cut away that is not a gap:
python scripts/close-holes.py  -> public/art/deep/<place>-near.webp, one-tone.json (its sums)

The upright places have their colours there from the painting in one piece (public/art/encounter-<place>.webp), the wide ones from around the hole.
Each hole is named by a point in it. A point that already lies on something solid is left alone and a layer without a hole is not saved anew, so it can be
run again after a place was cut anew. The order for a cavern: widen-caves.py, even-reliefs.py, mend-sand-nest.py, mend-nest-rims.py, ground-reliefs.py, close-holes.py;
for meadow and river: leaf_crowns.py, build-river-bank.py, close-holes.py."""
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, label

NOTES = Path(__file__).resolve().parent / 'one-tone.json'
ART = NOTES.parent.parent / 'public/art'
SOLID, LARGEST, EDGE = 128, 1600, 7  # how much of a dot is there at least, the most dots of a hole, how far its soft edge reaches
HOLES = {
    'ice': [(176, 770)],
    'ice-wide': [(325, 878), (2255, 844), (1385, 905)],
    'fire': [(123, 846), (153, 888), (186, 953), (562, 899)],
    'meadow': [(61, 1232), (80, 1290)],
    'river': [(61, 1232), (80, 1290)],
    'cave-desert-wide': [(824, 934)],
    'cave-fire-wide': [(1226, 930), (1260, 1051), (796, 1060), (1385, 1178), (1334, 1268)],
    'cave-ice-wide': [(685, 122), (1301, 168), (1395, 249), (664, 471), (1392, 511), (667, 660), (828, 710), (687, 744)],
    'cave-mountain-wide': [(1200, 402)],
    'nests-wide': [(1174, 129), (1208, 245), (1378, 362), (700, 661), (727, 750), (1355, 855)],
}
PAINTED_AS = {'river': 'meadow'}  # its flowers are the meadow's (build-river-bank.py)


def closed(picture, at, whole):
    """whole: the painting before it was cut, or None. -> the picture without that hole, or None: there is none"""
    alpha = picture[..., 3]
    pieces, _ = label(alpha < SOLID)
    near = pieces[at[1] - 4:at[1] + 5, at[0] - 4:at[0] + 5]
    if not near.any():
        return None
    hole = pieces == np.bincount(near[near > 0]).argmax()
    if hole.sum() > LARGEST:
        return None  # a gap, or open to one side
    around = binary_dilation(hole, iterations=EDGE)
    done = picture.copy()
    if whole is not None:
        missing = (alpha < 235) & around
        done[missing] = np.dstack([whole, np.full(alpha.shape, 255, np.uint8)])[missing]
        return done
    left, top = max(0, at[0] - 90), max(0, at[1] - 90)
    part = (slice(top, at[1] + 90), slice(left, at[0] + 90))
    missing = ((alpha < 235) & around)[part]
    colour = picture[part][..., :3].copy()
    colour[(alpha[part] < 235) & ~missing] = np.median(colour[alpha[part] >= 235], 0)  # nothing of what lies under other gaps runs in
    filled = cv2.inpaint(cv2.cvtColor(colour, cv2.COLOR_RGB2BGR), missing.astype(np.uint8), 5, cv2.INPAINT_TELEA)
    done[part][..., :3][missing] = cv2.cvtColor(filled, cv2.COLOR_BGR2RGB)[missing]
    done[part][..., 3][missing] = 255
    return done


sums = json.loads(NOTES.read_text())
for place, points in HOLES.items():
    file, painting = ART / f'deep/{place}-near.webp', ART / f'encounter-{PAINTED_AS.get(place, place)}.webp'
    whole = np.asarray(Image.open(painting).convert('RGB')) if painting.exists() else None
    picture, many = np.asarray(Image.open(file).convert('RGBA')), 0
    for at in points:
        better = closed(picture, at, whole)
        if better is not None:
            picture, many = better, many + 1
    if many:
        Image.fromarray(picture).save(file, quality=82, method=6)
        sums[f'deep/{place}-near'] = hashlib.sha1(file.read_bytes()).hexdigest()
    print(f'{place}: {many} of {len(points)} closed')
NOTES.write_text(json.dumps(sums, indent=1, sort_keys=True) + '\n')
