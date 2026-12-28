"""The right nest in the sand cavern for wide windows as one stone: python -X utf8 scripts/mend-sand-nest.py <folder>
-> public/art/deep/cave-desert-wide-{near,behind}.webp, cave-desert-wide.json (<folder>: as for widen-caves.py, with out/cave-desert-wide-joined.png)

widen-caves.py lets the near layer end where the old painting ended, and that is in the middle of the stone: its last piece hung farther back and broke
off when the camera went near. Here the near layer reaches to the stone's own contour, the ground beside it stays in the layer behind, and the stone has
the relief of a stone: a front that stands on the ground at its foot, and a top that goes back from there. The rock and reeds at both sides come no nearer than
in the fire cavern (even-reliefs.py): they lay right before the lens and were seen as a zigzag at the window's edge. Run it once after widen-caves.py and even-reliefs.py."""
import base64
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
DEEP = HERE.parent / 'public/art/deep'
PLACE = 'cave-desert-wide'
FROM = 1300  # px: right of this the outline below holds, left of it the layer stays as it was cut
TOP = 900    # above it stands the foot of the pillar, which ends as it did
# the stone's right side, px of the painting, from the back of its rim down to the front: outside of its dark contour
STONE = [(1300, 897), (1334, 899), (1356, 908), (1370, 921), (1380, 938), (1388, 956), (1397, 974), (1405, 990), (1411, 1004), (1416, 1024), (1419, 1046), (1419, 1064), (1417, 1080), (1411, 1093), (1402, 1103), (1388, 1111), (1368, 1117), (1340, 1121), (1300, 1123)]

PIECE = [(1350, 1012), (1382, 996), (1404, 984), (1424, 990), (1424, 1112), (1372, 1126), (1350, 1126)]  # what the layer behind holds of the same stone
KNOT = 16
BACK, EDGE, FOOT = 900, 1004, 1112  # px from the top of the painting: the back of the stone's top, its front edge, where its front stands
LEFT = 1090  # px: the stone begins here
LIMIT, SHARE = 0.44, 0.2  # as NO_NEARER in even-reliefs.py
RISE = 30  # so much nearer than the ground there (of 255) the back of the top lies

near = np.asarray(Image.open(DEEP / f'{PLACE}-near.webp').convert('RGBA')).astype(np.float32)
painted = np.asarray(Image.open(Path(sys.argv[1]) / 'out/cave-desert-wide-joined.png').convert('RGB')).astype(np.float32)
h, w = near.shape[:2]
y, x = np.mgrid[:h, :w].astype(np.float32)

big = np.zeros((h * 4, w * 4), np.uint8)
cv2.fillPoly(big, [np.int32(STONE + [(1200, 1123), (1200, 897)]) * 4], 255, cv2.LINE_AA)
stone = cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
# the contour is sharp; the flat top of the stone has none and passes softly into the ground behind it
soft, bare = cv2.GaussianBlur(stone, (0, 0), 5), np.clip((996 - y) / 14, 0, 1)
stone = cv2.GaussianBlur(stone, (0, 0), .8) * (1 - bare) + soft * bare

here = np.clip((x - FROM) / 24, 0, 1) * np.clip((y - TOP) / 10, 0, 1)
alpha = near[..., 3] * (1 - here) + stone * 255 * here
new = (stone > 0) & (here > 0)
colour = np.where(new[..., None], painted, near[..., :3])
out = np.dstack([colour, alpha]); out[alpha < 1] = 0
Image.fromarray(out.clip(0, 255).round().astype(np.uint8)).save(DEEP / f'{PLACE}-near.webp', quality=88, method=6)

behind = np.asarray(Image.open(DEEP / f'{PLACE}-behind.webp').convert('RGB'))
double = cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(PIECE)], 255)
filled = cv2.GaussianBlur(cv2.inpaint(behind, double, 6, cv2.INPAINT_TELEA), (0, 0), 3).astype(np.float32)
share = cv2.GaussianBlur(double.astype(np.float32) / 255, (0, 0), 1.2)[..., None]
Image.fromarray((behind * (1 - share) + filled * share).round().astype(np.uint8)).save(DEEP / f'{PLACE}-behind.webp', quality=88, method=6)

book = json.loads((DEEP / f'{PLACE}.json').read_text(encoding='utf-8'))
relief = np.frombuffer(base64.b64decode(book['near']), np.uint8).reshape(book['rows'] + 1, -1).copy()
ground = lambda px: 255 * book['slope'] * (px / h - book['horizon'])
for row in range(BACK // KNOT, 1150 // KNOT + 1):
    back = np.clip((EDGE - row * KNOT) / (EDGE - BACK), 0, 1)
    for column in range(LEFT // KNOT, relief.shape[1]):
        if relief[row, column]: relief[row, column] = round(ground(FOOT) + (ground(912) + RISE - ground(FOOT)) * back)
book['near'] = base64.b64encode(relief.tobytes()).decode()
sides = np.frombuffer(base64.b64decode(book['behind']), np.uint8).reshape(book['rows'] + 1, -1).astype(np.float32) / 255
most = np.maximum(book['slope'] * (np.arange(book['rows'] + 1)[:, None] / book['rows'] - book['horizon']), LIMIT)
sides = np.where(sides > most, most + (sides - most) * SHARE, sides)
# behind the stone and beside it lies nothing but ground: a fold there cut the stone's shadow off in a straight line
rows, columns = np.arange(sides.shape[0])[:, None] * KNOT, np.arange(sides.shape[1])[None] * KNOT
flat = np.clip((rows - 960) / 80, 0, 1) * np.clip((columns - LEFT) / 64, 0, 1) * np.clip((1600 - columns) / 96, 0, 1)
sides = sides + (ground(rows) / 255 - sides) * flat
book['behind'] = base64.b64encode(np.round(np.clip(sides, 1 / 255, 1) * 255).astype(np.uint8).tobytes()).decode()
(DEEP / f'{PLACE}.json').write_text(json.dumps(book), encoding='utf-8', newline='')

notes = HERE / 'one-tone.json'
known = json.loads(notes.read_text())
known.update({f'deep/{PLACE}-{layer}': hashlib.sha1((DEEP / f'{PLACE}-{layer}.webp').read_bytes()).hexdigest() for layer in ('near', 'behind')})
notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
print(*(f'{layer} {round((DEEP / f"{PLACE}-{layer}.webp").stat().st_size / 1024)} KB' for layer in ('near', 'behind')))
