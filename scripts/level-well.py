"""The well at the back of the field, seen from its own height instead of from above: public/art/farm/well-far.webp (FIELD_PLANTS in src/data/farmland.js), out of the painting of farm/well.

  python scripts/level-well.py <folder with prop-well-axle-2.png> [folder]

There the eye looks at its rim almost along it (EYE in src/data/schoolway.js). So each column of the painting is laid anew: the round rim gets flat, what stands upright gets as high as it is, of the shaft only the
stones at its far side are seen, the posts go down behind the near rim, and the roof shows less of its tiles. farm/well stays for the yard and the kitchen, where one looks down into it.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from cut_grey import box_of, cut, save

OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / 'public' / 'art' / 'farm'
LONG = 400                                          # points of its longer side
FLAT, FLAT_FOOT, UPRIGHT = 0.075, 0.106, 1.13       # how round the rim and the foot are seen; how much higher things stand than seen from above
MIDDLE, RIM, SHAFT = 344, 341, 260                  # on the painting: x of its middle; half axes of the rim and of the opening
BACK = (598, 148); HOLE = (585, 115)                # y and lower half axis of the rim's upper edge and of the opening
COPING, FOOT = (640, 150), (785, 160)               # y at the sides and how far lower in the middle: the lower edge of the uppermost stones, the foot
EAVES, RIDGE = 190, (342, 28)                       # y under the roof; the tip of the boards at its gable
BOARDS, TILES, FEWER = (0.786, 0.94), 66, 0.5       # how steep those boards are, left and right; how far the tiles reach over them; how much of that is left
POSTS = ((139, 198), (504, 563))                    # x of the posts
INK, LINE, FINE = (38, 27, 22), 5, 4                # the line round stones; px; rows for one

art = box_of(cut(Path(sys.argv[1]) / 'prop-well-axle-2.png', hue=5, inside=4000, whole=False)).astype(np.float32)
art[..., :3] *= art[..., 3:] / 255                  # colours do not mix with what is cut away
high, wide = art.shape[:2]
x = np.arange(wide, dtype=np.float32)
bow = lambda half: np.sqrt(np.clip(1 - ((x - MIDDLE) / half) ** 2, 0, 1))
rim, shaft = bow(RIM), bow(SHAFT)
LEVEL = round((BACK[0] + 20) * UPRIGHT)             # y of the rim's plane in the new picture
rows = np.arange(0, (LEVEL + (FOOT[0] - BACK[0]) * UPRIGHT + RIM * FLAT_FOOT + 12) * FINE, dtype=np.float32) / FINE


def laid(pairs):
    """pairs: (y on the painting, y in the new picture), each for every column, from above. -> the painting laid so, FINE rows for one; nothing over the first and under the last"""
    old, new = (np.stack([np.broadcast_to(np.float32(pair[i]), (wide,)) for pair in pairs]) for i in (0, 1))
    at = np.stack([np.interp(rows, new[:, n], old[:, n], left=-9, right=high + 9) for n in range(wide)], 1).astype(np.float32)
    return cv2.remap(art, np.broadcast_to(x, at.shape).copy(), at, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)


def over(under, layer):
    return layer + under * (1 - layer[..., 3:] / 255)


def line(picture, y, inside, much=1.0):
    """An ink line along y, for the columns inside."""
    solid = np.clip(LINE / 2 * (0.85 + 0.3 * np.sin(x * 0.031 + 1)) * much - np.abs(rows[:, None] - y) + 0.5, 0, 1) * inside
    return over(picture, np.dstack([solid * tone for tone in INK] + [solid * 255]))


stands = lambda y: LEVEL - (BACK[0] - y) * UPRIGHT
inside = np.clip((SHAFT - np.abs(x - MIDDLE)) / 3, 0, 1)
far, near = LEVEL - RIM * FLAT * rim, LEVEL + RIM * FLAT * rim                     # the rim's upper edge behind and in front
hole = SHAFT * FLAT * shaft

# the far side: its rim, and of the shaft the stones right under it, in the shade
back = laid([(BACK[0] - BACK[1] * rim - 8, far - 2), (HOLE[0] - HOLE[1] * shaft, LEVEL - hole), (HOLE[0] - HOLE[1] * shaft + 50 * shaft + 1, LEVEL + hole + 1)])
back *= inside[None, :, None]
deep = np.clip((rows[:, None] - (LEVEL - hole)) / np.maximum(2 * hole, 1), 0, 1)
back[..., :3] *= (1 - (rows[:, None] > LEVEL - hole) * (0.34 + 0.5 * deep))[..., None]
back = line(back, far, inside, 0.8)

# roof, axle and posts
steep = np.where(x < RIDGE[0], BOARDS[0] * (RIDGE[0] - x), BOARDS[1] * (x - RIDGE[0])) + RIDGE[1]
frame = laid([(steep - TILES, stands(steep) - TILES * FEWER), (steep, stands(steep)), (np.maximum(EAVES, steep + 1), stands(np.maximum(EAVES, steep + 1))), (np.full(wide, 420.0), stands(420))])
legs = laid([(np.full(wide, 410.0), stands(410)), (np.full(wide, 545.0), LEVEL + 24)])
legs *= np.clip(sum(np.clip(np.minimum(x - left, right - x), 0, 1) for left, right in POSTS), 0, 1)[None, :, None]
legs[..., :3] *= (1 - 0.3 * np.clip((rows[:, None] - (LEVEL - 40)) / 40, 0, 1))[..., None]
picture = over(over(back, frame), legs)

# the near side, from the edge of the opening down to the foot
side = inside < 1
front = laid([(np.where(side, BACK[0] - BACK[1] * rim - 8, HOLE[0] + HOLE[1] * shaft), np.where(side, far - 2, LEVEL + hole)), (np.maximum(BACK[0] + BACK[1] * rim, BACK[0] - BACK[1] * rim - 7), np.maximum(near, far - 1)),
              (COPING[0] + COPING[1] * rim, LEVEL + (COPING[0] - BACK[0]) * UPRIGHT + RIM * FLAT * rim), (FOOT[0] + FOOT[1] * rim + 9, LEVEL + (FOOT[0] - BACK[0]) * UPRIGHT + RIM * FLAT_FOOT * rim + 9)])
picture = over(picture, front)
picture = line(picture, LEVEL + hole, inside)
picture = line(picture, far, 1 - inside, 0.8)
picture[(np.abs(x - MIDDLE) > RIM - 10) & (rows[:, None] > LEVEL + 22)] = 0  # what hangs down at both ends of the rim

small = cv2.resize(picture, (wide, len(rows) // FINE), interpolation=cv2.INTER_AREA)
small[..., :3] /= np.maximum(small[..., 3:] / 255, 1 / 255)
save(box_of(small.clip(0, 255).astype(np.uint8)), LONG, OUT / 'well-far.webp')
