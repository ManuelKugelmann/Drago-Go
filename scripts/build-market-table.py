# The table before the stalls of the market (src/market/layout.js, TABLES), joined out of the boards of scripts/draw-table.py: seen by the same eye as the stall, once for
# upright windows and once for wide ones, where it stands beside the stall, right of the eye: its near end leans away from the stall, and it is longer than any window shows, so its far
# end is not in the picture. Prints where its top lies in each picture.
#   python scripts/build-market-table.py
import runpy
from pathlib import Path
import cv2
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d

ART = Path(__file__).parent.parent / 'public' / 'art' / 'market'
EYE, HIGH = 1.45, 0.8  # metres: the eye, and the top of the table
BOARDS = (147, 721)  # px of the drawn boards: four beside each other
SOFT = 2  # drawn so much larger
# near: px of the front edge, as if it were seen as a whole; runs: so many times wider it is than the far edge; drop: how far the far edge lies under the horizon, in widths of itself; front, apron: metres of the edge and of the board under it;
# lean, long: how far its end leans, and how much of the far edge is in the picture, both in depths of its top
KINDS = {
    'table-upright': dict(near=1240, runs=1.67, drop=0.74, front=0.034, apron=0.055, below=0.27, seed=4),
    'table-across': dict(near=1300, runs=2.0, drop=0.29, front=0.045, apron=0.085, below=0.3, seed=9, lean=0.5, long=6.5),
}
INK, SHADE = np.array([17, 24, 38], np.float32), np.array([26, 28, 44], np.float32)  # blue, green, red


DRAWN = np.asarray(runpy.run_path(str(Path(__file__).parent / 'draw-table.py'))['table']()).astype(np.float32)[..., ::-1]


def uneven(rng, count, size, soft):
    return gaussian_filter1d(rng.normal(0, 1, count), soft) * size * np.sqrt(soft) * 1.9


def filled(shape, points):
    mask = np.zeros(shape, np.uint8)
    cv2.fillPoly(mask, [np.round(np.array(points) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return mask.astype(np.float32) / 255


def warped(boards, corners, shape):
    h, w = boards.shape[:2]
    how = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(corners))
    return cv2.warpPerspective(boards, how, shape[::-1], flags=cv2.INTER_AREA if w > shape[1] else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def ragged(a, b, rng, size, steps=90):
    """A straight edge as a hand cuts it."""
    t = np.linspace(0, 1, steps)[:, None]
    line = np.array(a) * (1 - t) + np.array(b) * t
    along = (np.array(b) - np.array(a)) / np.hypot(*(np.array(b) - np.array(a)))
    line += np.array([-along[1], along[0]]) * uneven(rng, steps, size, 5)[:, None] * np.minimum(1, 12 * np.minimum(t, 1 - t))
    return line


ROWS, JOINTS = (0, 131, 290, 426, 574), (913, 513, 327, 740)  # px in BOARDS: the seams between the boards, and where in every row one ends and the next begins
# the boards for a table twice as long, row by row: of which row, from where to where
LONGER = (((0, 0, 913), (2, 345, 1120), (3, 0, 700)), ((1, 0, 513), (0, 0, 890), (2, 345, 1120), (3, 0, 700)), ((2, 0, 327), (3, 0, 700), (0, 0, 890), (1, 540, 1120)), ((3, 0, 740), (1, 540, 1120), (2, 345, 1120), (0, 0, 890)))


def twice(boards):
    """The boards as long again: every row goes on with boards of the others, joined as the painted ones are, nails and all."""
    def part(row, left, right, tall):
        return cv2.resize(boards[ROWS[row]:ROWS[row + 1], left:right], (right - left, tall), interpolation=cv2.INTER_AREA)
    rows, width = [], boards.shape[1] * 2
    for i, parts in enumerate(LONGER):
        tall = ROWS[i + 1] - ROWS[i]
        row, at = np.concatenate([part(*one, tall) for one in parts], 1), 0
        for k, (_, left, right) in enumerate(parts[:-1]):
            at += right - left
            half = 58 if k % 2 else 46
            joint, fade = part((i + 2 * k) % 4, JOINTS[(i + 2 * k) % 4] - half, JOINTS[(i + 2 * k) % 4] + half, tall), np.clip((half - np.abs(np.arange(2 * half) - half)) / 14, 0, 1)[None, :, None]
            row[:, at - half:at + half] = row[:, at - half:at + half] * (1 - fade) + joint * fade
        assert row.shape[1] >= width, row.shape
        rows.append(row[:, :width])
    return np.concatenate(rows)


def table(near, runs, drop, front, apron, below, seed, lean=None, long=None):
    rng = np.random.default_rng(seed)
    near *= SOFT
    far = near / runs
    under = far * drop  # px from the horizon to the far edge
    metre_far = under / (EYE - HIGH)
    metre = metre_far * runs
    side, head = round(near * 0.02), round(near * 0.02)
    top, foot = head, head + (runs - 1) * under
    deep = foot - top
    wide = near + 2 * side if lean is None else round(side + (lean + long) * deep)
    many = 1 if lean is None else 2
    near_left, far_left = side, side + (near - far) / 2 if lean is None else side + lean * deep
    near_right, far_right = near_left + near * many, far_left + far * many
    high = round(foot + (front + apron) * metre + near * below)
    shape, middle, ends = (high, wide), wide / 2, (-1, 1) if lean is None else (-1,)
    boards = DRAWN[BOARDS[0]:BOARDS[1], 180:1300]
    if many > 1:
        boards = twice(boards)
    colour, much = np.zeros((*shape, 3), np.float32), np.zeros(shape, np.float32)

    def lay(paint, mask):
        nonlocal colour, much
        colour = colour * (1 - mask[..., None]) + paint * mask[..., None]
        much = much + mask * (1 - much)

    def ink(points, px, dark=0.85, closed=False):
        line = np.zeros(shape, np.uint8)
        cv2.polylines(line, [np.round(np.array(points) * 16).astype(np.int32)], closed, 255, round(px * SOFT), cv2.LINE_AA, 4)
        mask = line.astype(np.float32) / 255 * dark * (0.8 + 0.2 * np.clip(gaussian_filter(rng.normal(0, 1, shape), 40) * 60, -1, 1))
        lay(np.broadcast_to(INK, colour.shape), mask)

    # what lies in the shade under it, darkest at the middle
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    edge = foot + (front + apron) * metre
    shade = np.clip(1.1 - (np.abs(x - middle) if lean is None else np.maximum(0, middle - x)) / (wide * 0.5), 0, 1) ** 0.6 * np.clip((high - y) / (high - edge), 0, 1) ** 0.8 * (y > foot) * 0.72
    lay(np.broadcast_to(SHADE, colour.shape), gaussian_filter(shade, 10 * SOFT) * np.clip((np.minimum(x, wide - x) if lean is None else x) / (0.09 * near), 0, 1))

    def leg(centre, metre_here, ends, dim):
        half = 0.035 * metre_here
        plank = np.rot90(boards[:140, :700])
        corners = [[centre - half, edge - 4], [centre + half, edge - 4], [centre + half * 0.86, ends], [centre - half * 0.86, ends]]
        mask = filled(shape, corners)
        paint = warped(plank.copy(), corners, shape) * dim * (1 - 0.35 * np.clip((x - centre) / half, -1, 1)[..., None]) * (0.55 + 0.45 * np.clip((y - edge) / (0.25 * metre_here), 0, 1))[..., None]
        lay(paint, mask)
        ink(corners, 1.6, 0.7, closed=True)

    for way in ends:
        leg((far_left if way < 0 else far_right) - way * 0.05 * metre_far, metre_far, high + 20, 0.5)
    for way in ends:
        leg((near_left if way < 0 else near_right) - way * 0.06 * metre, metre, high + 20, 0.78)

    # the board under the front edge, a little back in the shade of it
    inset = 0.03 * metre
    lower = np.concatenate([[[near_left + inset, foot]], [[near_right - inset, foot]], ragged([near_right - inset, edge], [near_left + inset, edge], rng, 1.2 * SOFT)])
    strip = boards[ROWS[1]:ROWS[2] - 2]
    paint = warped(strip.copy(), [[near_left, foot + front * metre], [near_right, foot + front * metre], [near_right, edge], [near_left, edge]], shape)
    paint = paint * (0.74 - 0.34 * np.exp(-np.clip(y - foot - front * metre, 0, None) / (0.022 * metre)))[..., None]
    lay(paint, filled(shape, lower))
    ink(ragged([near_left + inset, edge], [near_right - inset, edge], rng, 1.2 * SOFT), 2.2)

    # the front edge: the end of the last board
    front_line = ragged([near_left, foot + front * metre], [near_right, foot + front * metre], rng, 1.3 * SOFT)
    top_line = ragged([near_left, foot], [near_right, foot], rng, 1.1 * SOFT)
    paint = warped(boards[440:560].copy(), [[near_left, foot], [near_right, foot], [near_right, foot + front * metre], [near_left, foot + front * metre]], shape) * 0.86
    lay(paint, filled(shape, np.concatenate([top_line, front_line[::-1]])))
    ink(front_line, 2.4)

    # its top
    corners = [[far_left, top], [far_right, top], [near_right, foot], [near_left, foot]]
    outline = np.concatenate([ragged(corners[0], corners[1], rng, 1.0 * SOFT), ragged(corners[1], corners[2], rng, 1.2 * SOFT), top_line[::-1], ragged(corners[3], corners[0], rng, 1.2 * SOFT)])
    down = np.clip((y - top) / deep, 0, 1)
    light = 1.06 + 0.1 * np.exp(-(((x - middle) / (0.34 * wide)) ** 2 + ((down - 0.35) / 0.5) ** 2)) - 0.12 * down
    lay(np.clip(warped(boards.copy(), corners, shape) * light[..., None], 0, 255), filled(shape, outline))
    ink(np.concatenate([outline, outline[:1]]), 2.4)
    shine = np.array(top_line) + [0, 2.6 * SOFT]  # the worn edge takes the light
    line = np.zeros(shape, np.uint8)
    cv2.polylines(line, [np.round(shine * 16).astype(np.int32)], False, 255, round(1.8 * SOFT), cv2.LINE_AA, 4)
    lay(np.broadcast_to(np.array([146, 184, 214], np.float32), colour.shape), line.astype(np.float32) / 255 * 0.42 * much)

    size = (wide // SOFT, high // SOFT)
    small = cv2.resize(np.dstack([colour * much[..., None], much * 255]), size, interpolation=cv2.INTER_AREA)
    alpha = small[..., 3:] / 255
    picture = np.dstack([np.where(alpha > 0.004, small[..., :3] / np.maximum(alpha, 0.004), INK), small[..., 3:]])
    return np.clip(picture, 0, 255).astype(np.uint8), dict(wide=size[0], high=size[1], back=round(top / SOFT), near=round(foot / SOFT), edge=round(edge / SOFT), far=[round(far_left / SOFT), round(far_right / SOFT)], front=[round(near_left / SOFT), round(near_right / SOFT)])


for name, how in KINDS.items():
    picture, where = table(**how)
    cv2.imwrite(str(ART / f'{name}.webp'), picture, [cv2.IMWRITE_WEBP_QUALITY, 86])
    print(name, where, 'runs', how['runs'], (ART / f'{name}.webp').stat().st_size // 1000, 'kB')
