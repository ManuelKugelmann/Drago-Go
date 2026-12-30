"""Two rims in the cavern of the nests, the rock beside the great trunk and the boulder under the far left nest, were pulled out in jags when the camera went to
the nest in front of them: the step from the stone to what lies far behind it went through the painted stone. It lies one knot of the net farther out now, in the
plain light, where nothing painted is drawn long.

  python scripts/mend-nest-rims.py      -> public/art/deep/nests-wide.json

Once, after even-reliefs.py: a second time would push the steps out by one knot more."""
import base64
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import grey_dilation

FILE = Path(__file__).resolve().parent.parent / 'public/art/deep/nests-wide.json'
RIMS = [  # knots of the net: columns, rows; and from what step on, of 255
    (slice(44, 53), slice(11, 37), 25),
    (slice(46, 64), slice(33, 49), 12),
]

text = FILE.read_text(encoding='utf-8')
book = json.loads(text)
near = np.frombuffer(base64.b64decode(book['behind']), np.uint8).reshape(book['rows'] + 1, book['columns'] + 1)
nearest, new = grey_dilation(near, size=(3, 3)), near.copy()
for columns, rows, step in RIMS:
    here = np.zeros(near.shape, bool)
    here[rows, columns] = True
    new = np.where(here & (nearest.astype(int) - near > step), nearest, new)
FILE.write_text(text.replace(book['behind'], base64.b64encode(new.astype(np.uint8).tobytes()).decode()), encoding='utf-8', newline='')
print(int((new != near).sum()), 'knots')
