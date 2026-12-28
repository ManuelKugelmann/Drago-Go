"""Caverns from inside for wide windows: joins what was painted at both sides (public/art/deep/<place>-wide*) to the painting that is there, which stays as it is.

  <python with torch and transformers> -B -X utf8 scripts/widen-caves.py <folder> <place=seed ...>

<folder> as for cut-places.py; out/<place>-wide-<seed>.png there is the painting carried on to both sides by FLUX.2 klein 4B on our own computer, 2048 x 1344,
the upright one in its middle. What is new lies in the layer behind, at the distances the depth model sees; at the joint both layers go on into it.
Afterwards: scripts/shape-places.py <folder> <place>-wide
Then run scripts/even-reliefs.py for the same places, once.
"""
import base64, hashlib, importlib.util, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
spec = importlib.util.spec_from_file_location('cut_places', HERE / 'cut-places.py')
places = importlib.util.module_from_spec(spec)
spec.loader.exec_module(places)
DEEP = places.ART / 'deep'
CELL, WIDE = 16, 2048  # px of the painting to a cell of its depths; how wide the new one is
JOINT = 96      # px inside the old painting in which the joining line may run: where it shows least
SOFT = 2.5      # px: how soft that line is
LIGHT = 260     # px: over so much the light of the old painting at the joint goes over into the new one's own
EVEN = 40       # px: up and down, over which that light is taken
REACH = 220     # px: the same for the distances
UNDER = 3       # cells: so far the near things go on under and past the joint in both layers, or a gap would open when the eye moves
LEAST = 1 / 255
DEEP_IN = 12    # percent of a picture that count as its darkest parts


def opened(place, layer):
    file = DEEP / f'{place}-{layer}.webp'
    return np.asarray(Image.open(file).convert('RGBA'), np.float32) if file.exists() else None


def distances(numbers, layer, shape):
    """The knots of a layer as nearness for every pixel; 0: nothing there."""
    if numbers[layer] is None: return None
    knots = np.frombuffer(base64.b64decode(numbers[layer]), np.uint8).reshape(numbers['rows'] + 1, numbers['columns'] + 1).astype(np.float32) / 255
    h, w = shape
    across, down = np.meshgrid(np.arange(w, dtype=np.float32) / CELL, np.arange(h, dtype=np.float32) / CELL)
    return cv2.remap(knots, across, down, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def line_through(cost):
    """The cheapest way from top to bottom. -> its column in every row"""
    total = cost.copy()
    for y in range(1, len(total)):
        before = np.pad(total[y - 1], 1, constant_values=np.inf)
        total[y] += np.minimum.reduce([before[:-2], before[1:-1], before[2:]])
    way = [int(np.argmin(total[-1]))]
    for y in range(len(total) - 2, -1, -1):
        low = max(0, way[-1] - 1)
        way.append(low + int(np.argmin(total[y, low:way[-1] + 2])))
    return np.array(way[::-1])


def beside(new, old, edge):
    """The new painting at the left of the old one (for the right: both turned round), in the light of the old one at the joint, and how far it covers it: along the line where it
    shows least. edge: the first column of the old painting"""
    step = cv2.GaussianBlur((old - new)[:, edge:edge + JOINT // 2].mean(1), (1, 6 * EVEN + 1), EVEN)
    far = np.clip((edge - np.arange(new.shape[1])) / LIGHT, 0, 1)
    much = 1 - far * far * (3 - 2 * far)
    lit = new + step[:, None] * much[None, :, None]
    part = np.abs(lit - old)[:, edge:edge + JOINT].sum(2) / 255
    way = edge + line_through(cv2.GaussianBlur(part, (0, 0), 1.5) + 0.01) + 0.5
    mask = np.clip((way[:, None] - np.arange(new.shape[1])[None]) / SOFT + 0.5, 0, 1)
    return lit, mask


def readable(new, now):
    """The darkest parts of what is new are no darker than those of the old painting: a wide window is no picture with black corners."""
    light = lambda picture: picture.mean(2)
    deepest = lambda picture: picture[light(picture) <= np.percentile(light(picture), DEEP_IN)].mean(0)
    lack = np.maximum(deepest(now) - deepest(new), 0)
    return new + lack * np.clip(1 - light(new) / np.percentile(light(now), 60), 0, 1)[..., None]


def widen(model, folder, place, seed):
    numbers = json.loads((DEEP / f'{place}.json').read_text())
    behind, near = opened(place, 'behind'), opened(place, 'near')
    h, w = behind.shape[:2]
    side = (WIDE - w) // 2
    solid = near[..., 3:] / 255 if near is not None else np.zeros((h, w, 1), np.float32)
    now = behind[..., :3] if near is None else near[..., :3] * solid + behind[..., :3] * (1 - solid)
    painted = places.matched(Image.open(folder / 'out' / f'{place}-wide-{seed}.png').convert('RGB'), Image.fromarray(now.astype(np.uint8)))
    new = readable(np.asarray(painted, np.float32), now)
    old = np.pad(now, ((0, 0), (side, side), (0, 0)), mode='edge')
    left = beside(new, old, side)
    right = [one[:, ::-1] for one in beside(new[:, ::-1], old[:, ::-1], side)]
    x = np.arange(WIDE)
    whole = np.where((x < WIDE / 2)[None, :, None], left[0] * left[1][..., None] + old * (1 - left[1][..., None]), right[0] * right[1][..., None] + old * (1 - right[1][..., None])).clip(0, 255)

    # how near everything is: as the model sees the whole picture, by the measure of the old numbers, which stay in the middle
    seen = places.nearness(model, Image.fromarray(whole.astype(np.uint8)))
    seen = seen / np.percentile(seen, 99.8)
    far, close = distances(numbers, 'behind', (h, w)), distances(numbers, 'near', (h, w))
    known = far if close is None else np.where((solid[..., 0] > 0.5) & (close > 0), close, far)
    middle = seen[:, side:side + w]
    seen = np.polyval(np.polyfit(middle.ravel()[::7].astype(np.float64), known.ravel()[::7].astype(np.float64), 1), seen).astype(np.float32)
    seen = places.flattened(seen, numbers['horizon'], numbers['slope']).astype(np.float32)
    for edge, columns, away in ((side, x[:side], lambda c: side - c), (side + w - 1, x[side + w:], lambda c: c - side - w + 1)):
        step = cv2.GaussianBlur((known[:, edge - side] - seen[:, edge])[:, None].astype(np.float32), (1, 61), 10)
        much = np.clip(1 - away(columns) / REACH, 0, 1)
        seen[:, columns] += step * (much * much * (3 - 2 * much))[None]
    seen = np.maximum(seen, LEAST)

    # the layers: the old ones in the middle; at the joint, under the near things, both are the painting as it is seen
    plate, deep = np.pad(behind[..., :3], ((0, 0), (side, side), (0, 0)), mode='edge'), np.pad(far, ((0, 0), (side, side)), mode='edge')
    front, front_deep = np.zeros((h, WIDE, 4), np.float32), np.zeros((h, WIDE), np.float32)
    inside = np.minimum(x - side, side + w - 1 - x)  # px inside the old painting, below 0: new
    under = UNDER * CELL
    if near is not None:
        front[:, side:side + w] = near
        front_deep[:, side:side + w] = close
        for edge, there in ((side, (x < side) & (inside > -under)), (side + w - 1, (x >= side + w) & (inside > -under))):
            fades = np.clip(1 + inside[there] / (under / 2), 0, 1)[None]
            front[:, there, :3], front[:, there, 3] = whole[:, there], cv2.GaussianBlur(near[:, edge - side, 3:], (1, 5), 1) * fades
            front_deep[:, there] = np.where(cv2.dilate((near[:, edge - side, 3:] > 5).astype(np.uint8), np.ones((2 * CELL + 1, 1), np.uint8)) > 0, seen[:, there], 0)
        covered = np.pad(solid[..., 0], ((0, 0), (side, side)), mode='edge') * np.clip(1.5 - inside / (under / 2), 0, 1)[None]
    else: covered = np.zeros((h, WIDE), np.float32)
    joined = np.where((x < WIDE / 2)[None], left[1], right[1])  # where the new painting reaches into the old one
    new_there = np.maximum(np.where(inside[None] < 0, 1, joined), covered)[..., None]
    plate = plate * (1 - new_there) + whole * new_there
    if near is not None:
        reach = (inside >= 0)[None] & (joined > 0)
        front[..., :3] = np.where(reach[..., None], whole, front[..., :3])
    both = np.pad(known, ((0, 0), (side, side)), mode='edge')
    deep = np.where(inside[None] < 0, seen, deep * (1 - covered) + both * covered)

    out = f'{place}-wide'
    front[front[..., 3] == 0] = 0
    if near is not None: Image.fromarray(front.clip(0, 255).round().astype(np.uint8)).save(DEEP / f'{out}-near.webp', quality=80, method=6)
    Image.fromarray(plate.clip(0, 255).round().astype(np.uint8)).save(DEEP / f'{out}-behind.webp', quality=80, method=6)
    columns = WIDE // CELL
    at = np.ix_(np.minimum(np.arange(numbers['rows'] + 1) * CELL, h - 1), np.minimum(np.arange(columns + 1) * CELL, WIDE - 1))
    first, last = side // CELL, side // CELL + numbers['columns']
    def packed(values, layer):
        knots = np.round(np.clip(values[at], 0, 1) * 255)
        if layer == 'behind': knots = np.maximum(knots, 1)
        else: knots[:, first + 1:last] = np.frombuffer(base64.b64decode(numbers[layer]), np.uint8).reshape(numbers['rows'] + 1, -1)[:, 1:-1]
        return base64.b64encode(knots.astype(np.uint8).tobytes()).decode()
    (DEEP / f'{out}.json').write_text(json.dumps({**numbers, 'columns': columns, 'near': None if near is None else packed(front_deep, 'near'), 'behind': packed(deep, 'behind')}))
    Image.fromarray(whole.astype(np.uint8)).save(folder / 'out' / f'{out}-joined.png')
    # it has the tone of the old painting already: one-tone.py leaves it alone
    notes = HERE / 'one-tone.json'
    known = json.loads(notes.read_text())
    known.update({f'deep/{file.stem}': hashlib.sha1(file.read_bytes()).hexdigest() for file in (DEEP / f'{out}-{layer}.webp' for layer in ('near', 'behind')) if file.exists()})
    notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
    print(out, [round((DEEP / f'{out}-{layer}.webp').stat().st_size / 1024) for layer in ('near', 'behind') if (DEEP / f'{out}-{layer}.webp').exists()], 'KB')


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    model = places.AutoModelForDepthEstimation.from_pretrained(folder / 'depth-anything-v2-small', local_files_only=True).cuda().eval()
    for one in sys.argv[2:]: widen(model, folder, *one.split('='))
