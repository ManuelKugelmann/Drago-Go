"""The well, the full bucket that comes out of it and what grows in its yard, out of their paintings on a plain grey ground: public/art/farm/{well,bucket-full,sunflowers,beans}.webp (src/farm/well.js, well-picture.js).

  python scripts/cut-well.py <folder with prop-well-axle-2.png, farm-bucket-full-11.png, prop-sunflowers-1.png, prop-beans-2.png>

One looks through between the posts of the well: the ground that is shut in there goes, too. The numbers it says are places on the picture, shares of its width and height, for WELL in well-picture.js.
"""
import sys
from pathlib import Path
import numpy as np
from cut_grey import box_of, cut, save
from leaf_green import greened

FOLDER, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public' / 'art' / 'farm'
HIGH = 460                       # points; on the farm it is seen about so large on a sharp phone
BUCKET, PLANTS = 200, 320        # points of their longer side
MARKS = {'mouth': (516, 693), 'reach': (516 + 256, 693 + 104), 'drum': (516, 433), 'end': (734, 436)}  # on the painting: middle of the opening, its half axes; where the rope hangs on the axle; where the axle leaves the right post

points = cut(FOLDER / 'prop-well-axle-2.png', hue=5, inside=4000, whole=False)
ys, xs = np.where(points[..., 3] > 20)
left, top, wide, high = xs.min(), ys.min(), np.ptp(xs) + 1, np.ptp(ys) + 1
save(box_of(points), HIGH, OUT / 'well.webp')
print({name: (round((x - left) / wide, 3), round((y - top) / high, 3)) for name, (x, y) in MARKS.items()}, 'shape', round(wide / high, 3))
save(box_of(cut(FOLDER / 'farm-bucket-full-11.png')), BUCKET, OUT / 'bucket-full.webp')
for name, file in (('sunflowers', 'prop-sunflowers-1.png'), ('beans', 'prop-beans-2.png')):
    save(box_of(greened(cut(FOLDER / file, hue=5, inside=40, sure=0.7, whole=False))), PLANTS, OUT / f'{name}.webp')
