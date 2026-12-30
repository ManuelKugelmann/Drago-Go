"""Below the horizon nothing in a painting lies farther away than the ground there: python scripts/ground-reliefs.py  -> public/art/deep/<place>.json

The relief of some caverns had their floor too deep in places. A dragon slid on it when the view moved, and in the ice cavern the light of the lamp
ended in a straight line where the floor was right again; the back wall had the same step above it. It can be run again.
The order for a cavern that is made anew: widen-caves.py, even-reliefs.py, mend-sand-nest.py, mend-nest-rims.py, ground-reliefs.py, close-holes.py.
Not for places with water, which does lie lower than the ground."""
import base64
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d

DEEP = Path(__file__).resolve().parent.parent / 'public/art/deep'
PLACES = ('cave-ice-wide', 'cave-forest-wide', 'cave-desert-wide')
STEP = {'cave-ice-wide': (slice(38, 56), slice(50, 82))}  # rows and columns of its net where the wall comes nearer all at once
FAR_STEP, SOFT = 0.07, 3  # so much from one column to the next is a step; it is spread over about so many columns to each side
APART = 0.02  # as in even-reliefs.py: so much nearer than what is behind it stays what stands near

for place in PLACES:
    file = DEEP / f'{place}.json'
    book = json.loads(file.read_text(encoding='utf-8'))
    behind, near = (np.frombuffer(base64.b64decode(book[key]), np.uint8).reshape(book['rows'] + 1, -1) / 255 for key in ('behind', 'near'))
    ground = np.clip(book['slope'] * (np.arange(book['rows'] + 1)[:, None] / book['rows'] - book['horizon']), 0, 1)
    new = np.maximum(behind, ground)
    if place in STEP and np.abs(np.diff(new[STEP[place]], axis=1)).max() > FAR_STEP:
        rows, columns = STEP[place]
        there = np.zeros_like(new)
        there[rows, columns] = 1
        much = gaussian_filter1d(gaussian_filter1d(there, 2, axis=0), 2, axis=1)
        new = np.maximum(ground, new + (gaussian_filter1d(new, SOFT, axis=1) - new) * much)
    new = np.where(near > 0, np.minimum(new, np.maximum(behind, near - APART)), new)
    book['behind'] = base64.b64encode(np.round(new * 255).astype(np.uint8).tobytes()).decode()
    file.write_text(json.dumps(book), encoding='utf-8', newline='')
    print(place, 'most', round(float(np.abs(new - behind).max()), 2), 'cells', int((np.abs(new - behind) > 0.004).sum()), 'largest step', round(float(np.abs(np.diff(new, axis=1)).max()), 2))
