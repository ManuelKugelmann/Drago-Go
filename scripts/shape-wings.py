"""Gives the wings of a painted place their depth: public/art/deep/<place>-<left|right>.webp lie over the edges of its painting and carry it on (scripts/widen-rooms.py).

  <python with torch and transformers> -B -X utf8 scripts/shape-wings.py <folder> [place ...]

<folder>: as for cut-places.py, which has made the middle. All of it is looked at in one go, by the measure of the middle, which stays as it is.
Writes `wings` into public/art/deep/<place>.json: { left, right: { from, to, columns, near } }, from and to as shares of the middle's width, near as in cut-places.py,
and which way every spot of a wing faces: <place>-<side>-shape.webp.
"""
import base64, importlib.util, json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

HERE = Path(__file__).parent
spec = importlib.util.spec_from_file_location('shape_places', HERE / 'shape-places.py')
shapes = importlib.util.module_from_spec(spec)
spec.loader.exec_module(shapes)
places, DEEP = shapes.places, shapes.DEEP
# how far the inner edge of a wing goes into the middle, px
PLACES = {'cave-pantry-wide': dict(over=240), 'library-wide': dict(over=240)}
BEFORE = 1.04  # so much nearer a wing is at least than what of the middle lies under it


def spread(near, high, wide):
    """The numbers of a net as a picture."""
    return cv2.resize(near.astype(np.float32), (wide, high), interpolation=cv2.INTER_LINEAR)


def wings(model, place):
    middle, numbers = Image.open(DEEP / f'{place}-behind.webp').convert('RGB'), json.loads((DEEP / f'{place}.json').read_text())
    sides = {side: Image.open(DEEP / f'{place}-{side}.webp').convert('RGBA') for side in ('left', 'right')}
    over, (wide, high) = PLACES[place]['over'], middle.size
    starts = {'left': over - sides['left'].width, 'right': wide - over}
    before = -starts['left']
    whole = Image.new('RGB', (before + wide - over + sides['right'].width, high))
    whole.paste(middle, (before, 0))
    for side, picture in sides.items(): whole.paste(picture, (before + starts[side], 0), picture)
    found, columns, rows = places.nearness(model, whole), numbers['columns'], numbers['rows']
    known = spread(np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(rows + 1, columns + 1) / 255, high, wide)
    clear = slice(over, wide - over)
    here, there = found[:, before:before + wide][:, clear].ravel()[::97].astype(np.float64), known[:, clear].ravel()[::97].astype(np.float64)
    use = np.ones(len(here), bool)
    for _ in range(4):  # what is told differently in both (a pillar evened out) does not count
        fit = np.polyfit(here[use], there[use], 1)
        off = np.abs(np.polyval(fit, here) - there)
        use = off < max(0.03, 1.5 * np.median(off))
    near = np.polyval(fit, found).astype(np.float32)
    about = places.of(place)
    near = places.flattened(near, numbers['horizon'], numbers['slope'], about.get('gentle', 0))
    if 'drawn' in about: near = places.drawn_in(near, numbers['horizon'], numbers['slope'], about['drawn'])
    print(place, 'fit', [round(float(value), 3) for value in fit], 'used', round(float(use.mean()), 2), 'nearest', round(float(near.max()), 2))
    numbers['wings'] = {}
    faces = shapes.facing(np.maximum(found / np.percentile(found, 99.8), 0.001), numbers['horizon'], ((starts['right'] - over + sides['right'].width) - before) / 2 / high)
    for side, picture in sides.items():
        from_, to = starts[side], starts[side] + picture.width
        one = near[:, before + from_:before + to].copy()
        shared = slice(max(0, -from_), min(picture.width, wide - from_))
        one[:, shared] = np.maximum(one[:, shared], known[:, max(0, from_):min(wide, to)] * BEFORE)
        net = round(rows * picture.width / high)
        smooth = cv2.GaussianBlur(one, (0, 0), 3)
        knots = smooth[np.ix_(np.round(np.linspace(0, high - 1, rows + 1)).astype(int), np.round(np.linspace(0, picture.width - 1, net + 1)).astype(int))]
        solid = np.asarray(picture)[..., 3]
        seen = cv2.dilate((solid > 5).astype(np.uint8), np.ones((2 * round(1.4 * high / rows) + 1,) * 2, np.uint8))
        seen = seen[np.ix_(np.round(np.linspace(0, high - 1, rows + 1)).astype(int), np.round(np.linspace(0, picture.width - 1, net + 1)).astype(int))]
        packed = base64.b64encode((np.round(np.clip(knots, 1 / 255, 1) * 255) * seen).astype(np.uint8).tobytes()).decode()
        numbers['wings'][side] = {'from': round(from_ / wide, 5), 'to': round(to / wide, 5), 'columns': net, 'near': packed}
        part = faces[:, before + from_:before + to]
        shapes.save(f'{place}-{side}', part, np.zeros(part.shape[:2], np.float32))
        print(side, net, 'columns', round((DEEP / f'{place}-{side}-shape.webp').stat().st_size / 1024), 'KB')
    (DEEP / f'{place}.json').write_text(json.dumps(numbers))
    return whole, near


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    model = places.AutoModelForDepthEstimation.from_pretrained(folder / 'depth-anything-v2-small', local_files_only=True).to(places.CARD).eval()
    for place in [one for one in sys.argv[2:] if not one.startswith('--')] or PLACES:
        whole, near = wings(model, place)
        if '--look' in sys.argv:
            grey = Image.fromarray((np.clip(near, 0, 1) ** 0.6 * 255).astype(np.uint8)).convert('RGB')
            both = Image.new('RGB', (whole.width, whole.height * 2)); both.paste(whole, (0, 0)); both.paste(grey, (0, whole.height))
            both.resize((1600, round(1600 * both.height / both.width))).save(folder / 'out' / f'wings-{place}.jpg', quality=85)
