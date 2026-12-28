"""Evens out the relief of the wide caverns, so nothing at the sides is torn or pulled long when the camera goes near to a dragon.

  <python with cv2> -X utf8 scripts/even-reliefs.py <place> ...      (cave-fire-wide, …)

Works on public/art/deep/<place>.json as cut-places.py or widen-caves.py wrote it: run it once after them, not twice, each time makes it flatter.
The ground stays as it is, dragons and things stand on it. The places of cut-places.py that are one body have the same as `drawn` there.
For the sand cavern scripts/mend-sand-nest.py follows after it: its right nest is made one stone there, in the layers and in the relief.
"""
import base64, json, sys
from pathlib import Path
import cv2, numpy as np

DEEP = Path(__file__).parent.parent / 'public' / 'art' / 'deep'
KNOT = 16       # px of the painting from knot to knot of its net
AROUND = 60 / KNOT  # so far around a spot is looked for what it is evened out with
MUCH = 0.8      # so much of the way
END = 0.085     # farther away than this nothing is told apart
APART = 0.02    # so much nearer than what is behind it stays what stands near
# where great roots or rocks stand at both sides: they come no nearer than this, or than the ground there; share: what is left of the rest
NO_NEARER = {'cave-fire-wide': dict(limit=0.44, share=0.2)}


def read(book, key): return np.frombuffer(base64.b64decode(book[key]), np.uint8).reshape(book['rows'] + 1, book['columns'] + 1).astype(np.float32) / 255
def packed(near, there): return base64.b64encode((np.round(np.clip(near, 1 / 255, 1) * 255) * there).astype(np.uint8).tobytes()).decode()
def blurred(values, wide): return cv2.GaussianBlur(values.astype(np.float32), (0, 0), wide)


def evened(near, floor, there):
    """What stands takes on the distance of what is around it; the ground does not."""
    around = blurred(near * there, AROUND) / np.maximum(blurred(there, AROUND), 1e-3)
    stands = np.where(floor > END, np.clip((np.abs(near - floor) - 0.03) / 0.1, 0, 1), 1) * there
    return near + (around - near) * MUCH * blurred(stands, 0.9) * (stands > 0)


def main(place):
    path = DEEP / f'{place}.json'
    book = json.loads(path.read_text(encoding='utf-8'))
    behind, all_there = read(book, 'behind'), np.ones((book['rows'] + 1, book['columns'] + 1), np.float32)
    floor = book['slope'] * (np.arange(book['rows'] + 1)[:, None] / book['rows'] - book['horizon'])

    def no_nearer(near):
        if place not in NO_NEARER: return near
        most, share = np.maximum(floor, NO_NEARER[place]['limit']), NO_NEARER[place]['share']
        return np.where(near > most, most + (near - most) * share, near)

    new = no_nearer(evened(np.maximum(behind, END), floor, all_there))
    if book['near']:
        near = read(book, 'near')
        there = (near > 0).astype(np.float32)
        if place in NO_NEARER: near = no_nearer(evened(near, floor, there))
        new = np.where(there > 0, np.minimum(new, np.maximum(behind, near - APART)), new)
        book['near'] = packed(near, there)
    book['behind'] = packed(new, all_there)
    path.write_text(json.dumps(book), encoding='utf-8', newline='')
    print(place, 'largest step', *(round(float(np.abs(np.diff(one, axis=1)).max()), 3) for one in (behind, new)))


for name in sys.argv[1:]: main(name)
