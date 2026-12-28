"""One log out of the two of our own painting public/art/things/material-wood.webp: public/art/things/log.webp, for the fire in the kitchen (src/errand/cook.js).

  python scripts/cut-log.py
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

THINGS = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'things'
# the outline of the lower log, points of the picture (128 x 128)
OUTLINE = [(12, 84), (15, 76), (20, 71), (26, 69), (38, 69), (52, 66), (64, 64), (84, 63), (98, 61), (107, 60), (115, 63), (120, 72), (123, 84), (121, 98), (117, 107), (104, 111), (86, 112), (62, 117), (40, 121), (27, 123), (20, 118), (14, 104)]
SCALE, LARGER = 4, 1.25

both = Image.open(THINGS / 'material-wood.webp').convert('RGBA')
mask = np.zeros((both.height * SCALE, both.width * SCALE), np.uint8)
cv2.fillPoly(mask, [np.array(OUTLINE, np.int32) * SCALE], 255)
mask = cv2.resize(cv2.GaussianBlur(mask, (0, 0), SCALE * 0.4), both.size, interpolation=cv2.INTER_AREA)
points = np.array(both)
points[..., 3] = (points[..., 3].astype(np.float32) * mask / 255).astype(np.uint8)
one = Image.fromarray(points, 'RGBA')
one = one.crop(one.getbbox())
one = one.resize((round(one.width * LARGER), round(one.height * LARGER)), Image.LANCZOS)
one.save(THINGS / 'log.webp', quality=86, method=6)
print(one.size, (THINGS / 'log.webp').stat().st_size, 'bytes')
