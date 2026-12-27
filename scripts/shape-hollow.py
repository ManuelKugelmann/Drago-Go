"""Which way every spot of the painted main cavern faces, so that the light of its lanterns falls on the rock by its slope (src/base/hollow/lamps.js).

  <python with torch and transformers> -B -X utf8 scripts/shape-hollow.py <folder> [picture ...]

<folder> has the depth model in depth-anything-v2-small/, as for cut-places.py. It runs without a graphics card, too. To be run again whenever one of the paintings
home.webp, home-left.webp, home-right.webp or their relief home.json (build-hollow.py, build-wings.py) is another one.
The large forms come from the relief the painting hangs on, the small ones (stones, cracks, edges) from what the model sees in the painting.
Writes public/art/deep/<picture>-shape.webp, half as large: red = to the right, green = up, 128 = not at all.
"""
import base64, importlib.util, json, re, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

HERE = Path(__file__).parent
spec = importlib.util.spec_from_file_location('shape_places', HERE / 'shape-places.py')
shapes = importlib.util.module_from_spec(spec)
spec.loader.exec_module(shapes)
DEEP = shapes.DEEP
HOLLOW = json.loads(re.search(r'HOLLOW = (\{.*\});', (HERE.parent / 'src' / 'data' / 'hollow.js').read_text('utf8'), re.S).group(1))
TILE, STEP = 1200, 600  # px of the painting that the model sees at once, and from one to the next
SMALL = 26              # px: what is larger comes from the relief, smaller forms from the model
MUCH = 1.6              # so many times deeper than the model says the small forms are
CLIFFS = 200, 500       # units within one cell of the net: from where on it is a gap between two things that the painting is stretched over, and from where on wholly


def knots(numbers, first, last):
    """how far away the knots of the net are that lie under a painting over these columns"""
    start = numbers.get('from', 0); across = numbers.get('to', numbers['columns']) - start + 1
    return (np.frombuffer(base64.b64decode(numbers['far']), '<u2').astype(np.float32).reshape(-1, across) / numbers.get('scale', 1))[:, first - start:last - start + 1]


def relief(far, size):
    """1 / distance for every spot of a painting, 1 in the plane its size counts for"""
    w, h = size
    x, y = np.meshgrid((np.arange(w, dtype=np.float32) + .5) / w * (far.shape[1] - 1), (np.arange(h, dtype=np.float32) + .5) / h * (far.shape[0] - 1))
    return HOLLOW['away'] / cv2.GaussianBlur(cv2.remap(far, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), (0, 0), SMALL)  # without the cells of its net


def small_forms(model, picture, near):
    """what the model sees beyond the relief, tile by tile, each brought to the depth the relief has there"""
    w, h = picture.size; total, weight = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
    for y in range(0, max(1, h - TILE + STEP), STEP):
        for x in range(0, max(1, w - TILE + STEP), STEP):
            box = (x, y, min(w, x + TILE), min(h, y + TILE)); part = np.s_[box[1]:box[3], box[0]:box[2]]
            seen = shapes.places.nearness(model, picture.crop(box)); much = max(0, np.polyfit(seen.ravel()[::97], near[part].ravel()[::97], 1)[0])
            fine = (seen - cv2.GaussianBlur(seen, (0, 0), SMALL)) * much
            ramp = [np.minimum(np.arange(n) + 1, n - np.arange(n)) for n in fine.shape]; there = np.minimum(np.minimum.outer(ramp[0], ramp[1]), 200).astype(np.float32)
            total[part] += fine * there; weight[part] += there
    return total / weight


def without_gaps(faces, far, first, last, columns):
    """No lantern lights up the stretched cells between a near thing and a far one, which would show as a bright line of steps: they face away from the nearest."""
    h, w = faces.shape[:2]; corners = np.stack([far[:-1, :-1], far[1:, :-1], far[:-1, 1:], far[1:, 1:]])
    gap = np.clip((corners.max(0) - corners.min(0) - CLIFFS[0]) / (CLIFFS[1] - CLIFFS[0]), 0, 1)
    gap = cv2.GaussianBlur(cv2.dilate(cv2.resize(gap, (w, h), interpolation=cv2.INTER_NEAREST), np.ones((9, 9), np.uint8)), (0, 0), 4)[..., None]
    x, y = np.meshgrid(((np.arange(w, dtype=np.float32) + .5) / w * (last - first) + first) / columns - .5, .5 - (np.arange(h, dtype=np.float32) + .5) / h)
    ways = [np.dstack([x - lx / HOLLOW['unit'][0] * k, y - ly / HOLLOW['unit'][1] * k]) for lx, ly, lz in HOLLOW['lanterns'] for k in [HOLLOW['away'] / (HOLLOW['away'] - lz)]]
    lengths = np.stack([np.linalg.norm(way, axis=2) for way in ways]); nearest = lengths.argmin(0)
    away = sum(way * (nearest == i)[..., None] for i, way in enumerate(ways)) / np.maximum(lengths.min(0), 1e-6)[..., None]
    return np.dstack([faces[..., :2] * (1 - gap) + away * .99 * gap, faces[..., 2:]])


def shape(model, name, first, last, numbers):
    painting = Image.open(DEEP / f'{name}.webp').convert('RGB'); far = knots(numbers, first, last); near = relief(far, painting.size)
    shapes.WIDE_VIEW = HOLLOW['away'] / HOLLOW['unit'][1]; shapes.SOFT = 1.1; shapes.JUMP = 1.25
    aside = ((first + last) / 2 / numbers['columns'] - .5) * HOLLOW['unit'][0] / HOLLOW['unit'][1]
    faces = shapes.facing(near + MUCH * small_forms(model, painting, near), .5, aside)
    faces = without_gaps(faces, far, first, last, numbers['columns'])
    shapes.save(name, faces, np.zeros(near.shape, np.float32))
    print(name, painting.size, round((DEEP / f'{name}-shape.webp').stat().st_size / 1024), 'KB', 'mean', faces.mean((0, 1)).round(2), 'turned', np.abs(faces[..., :2]).mean((0, 1)).round(2))


if __name__ == '__main__':
    import torch
    model = shapes.places.AutoModelForDepthEstimation.from_pretrained(Path(sys.argv[1]) / 'depth-anything-v2-small', local_files_only=True).eval()
    if torch.cuda.is_available(): model = model.cuda()
    numbers = json.loads((DEEP / 'home.json').read_text()); columns = numbers['columns']
    for name, across in [(HOLLOW['picture'], [0, 1]), *[(wing['picture'], wing['across']) for wing in HOLLOW['wings']]]:
        if len(sys.argv) < 3 or name in sys.argv[2:]: shape(model, name, *[round(share * columns) for share in across], numbers)
