"""The pillar beside the arch of the kitchen, in its wide painting and in the store that is made out of it: its outer edge was a ruled line, now it is broken
stone. The pillar grows a little over the dark room behind it, with corners where the cracks of its rock meet the edge; form and depth of the
kitchen go along.

  python scripts/rough-pier.py [target folder]      once, after both pictures have been made anew (without a folder: in public/art, and noted for one-tone.py)
"""
import base64, hashlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
EDGE, REACH = 573, 84  # px: where the painted line begins, and so far into the pillar its stone is drawn out
ROWS = (120, 200, 262, 318, 372, 452, 520, 592, 645, 716, 790, 850, 900, 962, 1024, 1060, 1072)  # px from the top, the last one is the pillar's foot
GROWS = (0, 5, 15, 9, 24, 19, 7, 11, 3, 14, 27, 21, 32, 23, 27, 34, 30)  # px to the left
PICTURES = ('deep/cave-pantry-wide-behind', 'game-tidy-wide')


def grown(rows):
    line = np.interp(np.arange(ROWS[-1] + 1), ROWS, GROWS).astype(np.float32)
    line = cv2.GaussianBlur(line[:, None], (1, 9), 0)[:, 0] + 0.8 * np.sin(np.arange(len(line)) * 0.31) * np.sin(np.arange(len(line)) * 0.083)
    return np.interp(rows, np.arange(len(line)), np.maximum(line, 0), right=0)


def broken(picture, size=1.0):
    """picture: float, any number of channels; size: against the painting."""
    high, wide = picture.shape[:2]
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    far = grown(y / size) * size
    into = x - (EDGE * size - far)  # px from the new edge into the pillar
    source = np.where((into >= 0) & (into < REACH * size + far), EDGE * size + into * REACH * size / (REACH * size + far), x).astype(np.float32)
    drawn = cv2.remap(picture, source, y, cv2.INTER_CUBIC)
    covers = np.clip(into + 0.5, 0, 1) * (far > 0.01)
    return picture + (drawn - picture) * covers.reshape(covers.shape + (1,) * (picture.ndim - 2))


def deeper(numbers):
    columns, rows = numbers['columns'], numbers['rows']
    near = np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(rows + 1, columns + 1).copy()
    x = np.arange(columns + 1) * WIDE / columns
    for row, far in enumerate(grown(np.arange(rows + 1) * HIGH / rows)):
        stands = (x >= EDGE - far) & (x < EDGE)
        near[row, stands] = near[row, np.argmax(x >= EDGE)]
    return {**numbers, 'behind': base64.b64encode(near.tobytes()).decode()}


out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
(out / 'deep').mkdir(parents=True, exist_ok=True)
for name in PICTURES:
    picture = np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32)
    HIGH, WIDE = picture.shape[:2]
    Image.fromarray(broken(picture).clip(0, 255).round().astype(np.uint8)).save(out / f'{name}.webp', quality=86, method=6)
form = Image.open(ART / 'deep/cave-pantry-wide-behind-shape.webp').convert('RGB')
Image.fromarray(broken(np.asarray(form).astype(np.float32), form.width / WIDE).clip(0, 255).round().astype(np.uint8)).save(out / 'deep/cave-pantry-wide-behind-shape.webp', quality=86, method=6)
(out / 'deep/cave-pantry-wide.json').write_text(json.dumps(deeper(json.loads((ART / 'deep/cave-pantry-wide.json').read_text()))))
if out == ART:
    notes = HERE / 'one-tone.json'
    known = json.loads(notes.read_text())
    known.update({name: hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest() for name in PICTURES})
    notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
