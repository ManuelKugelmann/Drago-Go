"""The outer ends of the wide cavern paintings lay nearly in the dark; now that a cavern is moved with a finger, they are looked at. Light from the middle is thrown
back by the walls there: dark surfaces get lighter and a little of the cavern's own colour, lines and the darkest cracks stay. What lay in the dark had been
saved coarsely, so the ends are taken from the originals wherever a layer shows the same.

  python scripts/light-ends.py <folder with the originals> [target folder]      once, after the paintings have been made anew (without a target: in public/art, and noted for one-tone.py)
"""
import hashlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from tone import to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
# much: how much lighter a dark surface gets at the very end (OKLab); tint: a and b of the light the walls throw back
CAVERNS = {'cave-forest-wide': {'much': 0.13, 'tint': (-0.008, 0.012)}, 'cave-mountain-wide': {'much': 0.10, 'tint': (0.003, -0.012)}, 'cave-fire-wide': {'much': 0.07, 'tint': (0.010, 0.010)}}
FROM = 0.34  # share of the width from the end where the light sets in
SAME = (0.012, 0.03)  # so far apart, 0 to 1, layer and original may be to count as the same, and not at all any more
LINES, SURFACES, BRIGHT = 0.10, 0.26, 0.62  # how light: below the first nothing changes, from the second on all of it, above the third nothing again

rise = lambda low, high, field: (lambda t: t * t * (3 - 2 * t))(np.clip((field - low) / (high - low), 0, 1))


def lighter(picture, original, much, tint):
    x = np.linspace(0, 1, picture.shape[1])[None, :]
    share = rise(1 - FROM, 1, np.maximum(x, 1 - x)) ** 0.7
    apart = cv2.GaussianBlur(np.abs(picture - original).mean(2), (0, 0), 6)
    same = (1 - rise(*SAME, apart)) * rise(0, 0.1, share)
    lab = to_lab(picture + (original - picture) * same[..., None])
    share = share * rise(LINES, SURFACES, lab[..., 0]) * (1 - rise(SURFACES + 0.08, BRIGHT, lab[..., 0]))
    lab[..., 0] += much * share
    lab[..., 1:] += np.array(tint, np.float32) * share[..., None]
    return to_rgb(lab)


ORIGINALS, out = Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else ART
(out / 'deep').mkdir(parents=True, exist_ok=True)
notes = HERE / 'one-tone.json'
known = json.loads(notes.read_text())
for cavern, light in CAVERNS.items():
    original = np.asarray(Image.open(ORIGINALS / f'{cavern}-joined.png').convert('RGB')).astype(np.float32) / 255
    for layer in ('near', 'behind'):
        name = f'deep/{cavern}-{layer}'
        picture = Image.open(ART / f'{name}.webp')
        values = np.asarray(picture.convert('RGBA')).astype(np.float32) / 255
        values[..., :3] = lighter(values[..., :3], original, **light)
        Image.fromarray((values.clip(0, 1) * 255 + 0.5).astype(np.uint8)).convert(picture.mode).save(out / f'{name}.webp', quality=82, method=6)
        known[name] = hashlib.sha1((out / f'{name}.webp').read_bytes()).hexdigest()
if out == ART:
    notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
