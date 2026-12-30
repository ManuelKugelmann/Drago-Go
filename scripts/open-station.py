"""Opens the painted dark cave at the foot of the left wing of the main cavern (public/art/deep/home-left.webp), so that the station is seen through it, and hangs its board on the ledge before it.

    python scripts/open-station.py   -> public/art/deep/home-left.webp, public/art/deep/things/station.webp, the rows `station` of src/data/hollow.js and src/data/hollowThings.js

Run once after scripts/build-wings.py; where the cave is open already only the board and the rows are made. Nothing is painted anew: the board is the one of the way out (things/sky.webp),
turned round and leant as the ledge is. What is seen through the opening: scripts/cut-views.py station. Needs numpy, scipy, Pillow."""
import base64
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art'
FROM, TO = -.5, .02273            # shares of the main painting: where the wing begins and ends
INSIDE = (960, 1850)              # px of the wing: a point in the dark
DARK, RIM = 44, 26                # how bright the dark is at most; px: so far in the shade of the rim goes
STANDS = (.862, 640, 1000)        # share of the painting: where one stands on the ledge before it; px of the wing: from there to there it is level
MIDDLE, LEANS = (788, 2236), -.25  # px of the wing: the middle of the board; how much it goes up to the right
UNIT, AWAY = 1560, 1150


def opened(wing):
    """-> the wing with the cave cut out, and the box of the opening, px"""
    paint = np.asarray(wing).astype(np.float32); light = ndi.gaussian_filter(paint[..., :3].max(-1), 1.2)
    places, _ = ndi.label((light < DARK) | (paint[..., 3] < 250)); hole = places == places[INSIDE[1], INSIDE[0]]
    hole = ndi.binary_fill_holes(ndi.binary_closing(ndi.binary_opening(hole, iterations=3), iterations=26)); inner = ndi.distance_transform_edt(hole); ys, xs = np.where(hole)
    if paint[INSIDE[1], INSIDE[0], 3] > 128:
        rim = np.clip((inner - 1) / RIM, 0, 1); paint[..., 3] = np.where(hole, paint[..., 3] * (1 - rim) ** 1.6, paint[..., 3])
    return Image.fromarray(paint.round().astype(np.uint8)), (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)


def board(corners):
    """corners: of the wood on the piece it is made of, shares of that. -> the piece, the corners on it, px"""
    piece = Image.open(ART / 'deep/things/sky.webp').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT); wide, high = piece.size; lift = round(abs(LEANS) * wide / 2)
    corners = [((1 - u) * wide, v * high) for u, v in (corners[1], corners[0], corners[3], corners[2])]
    tall = high + 2 * lift; pre = np.asarray(piece).astype(np.float32)
    # only its wood and its ropes: the rock round about is another one here
    ys, xs = np.mgrid[:high, :wide]; shape = np.zeros((high, wide), np.float32); left, right = min(x for x, _ in corners), max(x for x, _ in corners); head, foot = min(y for _, y in corners), max(y for _, y in corners)
    warm = (pre[..., 0] - pre[..., 2] > 26) & (pre[..., 3] > 150); near = (xs > left - 6) & (xs < right + 6) & (ys < foot + 5) & (ys > 6); shape[ndi.binary_fill_holes(ndi.binary_closing(warm & near, iterations=3))] = 1
    parts, count = ndi.label(shape); shape[~np.isin(parts, [1 + int(np.argmax(ndi.sum(shape, parts, range(1, count + 1))))])] = 0
    pre[..., 3] *= ndi.gaussian_filter(ndi.binary_erosion(shape > 0).astype(np.float32), .8); pre[..., :3] *= pre[..., 3:] / 255; laid = np.zeros((tall, wide, 4), np.float32); laid[lift:lift + high] = pre
    ys, xs = np.mgrid[:tall, :wide].astype(np.float32); leant = np.stack([ndi.map_coordinates(laid[..., c], [ys - LEANS * (xs - wide / 2), xs], order=1) for c in range(4)], -1)
    shade = np.roll(ndi.gaussian_filter(leant[..., 3], 5), (9, 5), (0, 1)) * .55; leant[..., 3] += shade * (1 - leant[..., 3] / 255)  # its shadow on the rock
    leant[..., :3] /= np.maximum(leant[..., 3:] / 255, 1e-3)
    return Image.fromarray(leant.clip(0, 255).round().astype(np.uint8)), [(x, y + lift + LEANS * (x - wide / 2)) for x, y in corners]


def far_at(u, v):
    """How far away the painting is at a place of it (public/art/deep/home.json)."""
    net = json.loads((ART / 'deep/home.json').read_text()); first, last = net.get('from', 0), net.get('to', net['columns'])
    far = np.frombuffer(base64.b64decode(net['far']), '<u2').reshape(net['rows'] + 1, last - first + 1).astype(np.float32) / net.get('scale', 1)
    return float(ndi.map_coordinates(far, [[v * net['rows']], [u * net['columns'] - first]], order=1)[0])


def put(path, row, after):
    """the row of the station into a file of data, instead of the one that is there"""
    text = path.read_text(encoding='utf-8'); text = re.sub(r'(?m)^ *"?station"?: ?\{.*\n', '', text); at = text.index(after); path.write_text(text[:at] + row + '\n' + text[at:], encoding='utf-8', newline='\n')


wing, (left, top, right, foot) = opened(Image.open(ART / 'deep/home-left.webp').convert('RGBA')); wide, high = wing.size
u = lambda x: FROM + (TO - FROM) * x / wide
wing.save(ART / 'deep/home-left.webp', quality=80, alpha_quality=100, method=6)
v, a, b = STANDS; middle = u((max(left, a) + min(right, b)) / 2); far = far_at(middle, v)
at = [round((middle - .5) * UNIT * far / AWAY), round((.5 - v) * UNIT * far / AWAY), round(AWAY - far)]; near = far / AWAY
half, up = round((u(right) - u(left)) / 2 * UNIT * near), round((v - top / high) * UNIT * near)
put(ROOT / 'src/data/hollow.js', f'"station":{{"box":[{u(left):.4f},{top / high:.4f},{u(right):.4f},{foot / high:.4f}],"at":{json.dumps(at, separators=(",", ":"))},"half":{half},"high":{up}}},', '"sky":')

things = (ROOT / 'src/data/hollowThings.js').read_text(encoding='utf-8'); box, wood = (json.loads(part) for part in re.search(r'sky: \{ box: (\[.*?\]), board: (\[\[.*?\]\])', things).groups())
piece, corners = board([((x - box[0]) / (box[2] - box[0]), (y - box[1]) / (box[3] - box[1])) for x, y in wood])
x0, y0 = MIDDLE[0] - piece.width // 2, MIDDLE[1] - piece.height // 2; x1, y1 = x0 + piece.width, y0 + piece.height
piece.save(ART / 'deep/things/station.webp', quality=88, method=6)
spots = ', '.join(f'[{u(x0 + x):.4f}, {(y0 + y) / high:.5f}]' for x, y in corners)
put(ROOT / 'src/data/hollowThings.js', f'    station: {{ box: [{u(x0):.5f}, {y0 / high:.5f}, {u(x1):.5f}, {y1 / high:.5f}], board: [{spots}] }},', '    sky: {')
print('opening', left, top, right, foot, 'far', round(far), (ART / 'deep/home-left.webp').stat().st_size // 1024, 'KB')
