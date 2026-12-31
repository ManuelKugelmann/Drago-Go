"""The pond when the water lilies are over: open water and pads out of the same painting, as pictures that lie over the blossoms from autumn on, as after-bloom.py does it for the meadows.
python scripts/after-lilies.py [--look folder]   ->  public/art/deep/water-near-bare.webp, water-wide-near-bare.webp, water-wide-behind-bare.webp
In the near layers a blossom is taken out in a circle (src/data/meetings.js: PICKED, printed here) and what is left there of stems and pads is put back, so their pictures are clear outside the circles."""
import sys
import cv2
import numpy as np
from PIL import Image

ART = 'public/art/deep/'
PADS = {'broad': (247, 1018, 348, 1050), 'round': (504, 1102, 580, 1134), 'small': (660, 1029, 713, 1049)}  # whole pads that lie free in water-near
# pale: in the circles all that is pale goes, too: between the reeds of the wide painting there are bits of petals. out: ovals [x, y, half as wide, half as high] with a blossom, its stalk or its shadow. keep: a stem in front of them, through these points, half as wide as .. px.
# pads: [which, x, y of its middle, how wide], the farthest first. circles: what is changed in a near layer
PONDS = {
    'water-near': {
        'out': [(66, 1086, 66, 42), (92, 1122, 36, 14), (34, 1130, 40, 30), (163, 996, 56, 38), (150, 1034, 46, 30), (130, 1062, 38, 22), (200, 1024, 18, 7), (57, 872, 16, 15), (6, 1002, 16, 17), (218, 914, 28, 21), (591, 936, 36, 24), (593, 958, 7, 8), (535, 991, 31, 20), (535, 1010, 5, 8), (640, 1088, 43, 26), (641, 1120, 9, 14)],
        'keep': [([(241, 860), (231, 890), (222, 940), (216, 1000), (208, 1052)], 5), ([(281, 875), (245, 935), (228, 985), (212, 1052)], 5), ([(-2, 1080), (12, 1150)], 6)],
        'pads': [('round', 54, 1072, 92), ('broad', 74, 1104, 112), ('broad', 160, 986, 104), ('small', 128, 1010, 62), ('broad', 600, 955, 82), ('round', 529, 1019, 56), ('round', 684, 1120, 76), ('broad', 633, 1103, 96)],
        'circles': [(60, 1096, 74), (163, 1006, 64), (130, 1064, 24), (57, 872, 18), (6, 1002, 20), (218, 914, 30), (594, 944, 46), (532, 1000, 36), (650, 1098, 78)],
    },
    'water-wide-near': {
        'out': [(1149, 1086, 62, 41), (1249, 996, 50, 38), (798, 980, 23, 19), (976, 1002, 15, 13), (1034, 1001, 18, 15), (1141, 872, 16, 13), (1086, 1008, 9, 11), (2606, 1065, 22, 24)],
        'keep': [([(1086, 1020), (1096, 1122)], 7)],
        'pads': [('broad', 1246, 1014, 98), ('round', 1152, 1102, 112)],
        'pale': True,
        'circles': [(1149, 1088, 66), (1248, 998, 54), (798, 980, 24), (976, 1002, 16), (1034, 1001, 19), (1141, 872, 17), (1086, 1008, 12), (2606, 1065, 26)],
    },
    'water-wide-behind': {
        'out': [(803, 990, 42, 32), (981, 1010, 30, 26), (1036, 1012, 36, 30), (1093, 1013, 42, 30), (2618, 1073, 44, 30), (1303, 912, 34, 23), (1680, 938, 40, 28), (1625, 990, 34, 23), (1727, 1088, 45, 28), (1728, 1120, 9, 16)],
        'pads': [('broad', 1303, 936, 84), ('broad', 1690, 955, 84), ('round', 1617, 1017, 58), ('round', 1771, 1121, 78), ('broad', 1722, 1102, 98)],
        'tone': (1.18, 1.12, 1.0),
    },
}
SOFT, SHADE, CRUMB = 1.1, 0.3, 90  # px: how softly the open water goes over into the painting; how dark a pad's shadow on it is; what is smaller, in points, is no stem


def ovals(size, spots, grow=0):
    there = np.zeros(size, np.uint8)
    for x, y, wide, high in spots: cv2.ellipse(there, (x, y), (wide + grow, high + grow), 0, 0, 360, 1, -1)
    return there


def pad(near, which, width):
    """-> points and how solid they are, 0..1"""
    left, top, right, low = PADS[which]
    piece, high = near[top:low, left:right], round((low - top) * width / (right - left))
    solid = piece[..., 3:].astype(np.float32) / 255
    across, down = np.meshgrid(np.linspace(-1, 1, right - left), np.linspace(-1, 1, low - top))
    solid *= np.clip((1.04 - np.hypot(across, down)) * 12, 0, 1)[..., None]  # nothing of its neighbours
    small = cv2.resize(np.dstack([piece[..., :3] * solid, solid]), (width, high), interpolation=cv2.INTER_AREA if width < right - left else cv2.INTER_CUBIC)
    solid = np.clip(small[..., 3:], 0, 1)
    return np.clip(small[..., :3] / np.maximum(solid, .02), 0, 255), solid


def laid(paint, solid, near, place):
    """Lays the pads down: over the painting, and with a soft shadow where that is water."""
    water = 'tone' in place
    for which, x, y, width in place['pads']:
        points, there = pad(near, which, width)
        top, left = y - there.shape[0] // 2, x - width // 2
        whole = np.zeros((*solid.shape, 1), np.float32)
        colours = np.zeros_like(paint)
        whole[top:top + len(there), left:left + width], colours[top:top + len(there), left:left + width] = there, points * place.get('tone', 1)
        if water:
            shadow = cv2.GaussianBlur(np.roll(whole[..., 0], (6, 3), (0, 1)), (0, 0), 4)[..., None] * SHADE
            paint, solid = paint * (1 - shadow), np.maximum(solid, np.minimum(1, shadow[..., 0] * 3))
        paint, solid = paint * (1 - whole) + colours * whole, np.maximum(solid, whole[..., 0])
    return np.clip(paint, 0, 255), solid


def open_water(paint, hole):
    """Closes it from both sides, row by row, as the strokes of the water run, and a little from above and below."""
    closed = cv2.inpaint(paint, cv2.dilate(hole, np.ones((5, 5), np.uint8)), 5, cv2.INPAINT_TELEA).astype(np.float32)
    along = closed.copy()
    for y in np.flatnonzero(hole.any(axis=1)):
        gaps = np.flatnonzero(np.diff(np.pad(hole[y], 1).astype(int)))
        for left, right in zip(gaps[::2], gaps[1::2]):
            a, b = (paint[y, max(0, at - 8):at + 8].astype(np.float32)[half].mean(axis=0) for at, half in ((left - 6, slice(0, 8)), (right + 6, slice(-8, None))))
            along[y, left:right] = a + (b - a) * np.linspace(0, 1, right - left)[:, None]
    return cv2.GaussianBlur(closed * .35 + along * .65, (0, 0), 2)


def after(name, near):
    place, painting = PONDS[name], np.asarray(Image.open(f'{ART}{name}.webp').convert('RGBA'))
    paint, hole = painting[..., :3], ovals(painting.shape[:2], place['out'])
    if 'circles' not in place:
        over = np.maximum(cv2.GaussianBlur(cv2.dilate(hole, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), SOFT), hole)
        now, over = laid(np.where(hole[..., None] > 0, open_water(paint, hole), paint).astype(np.float32), over, near, place)
        over[over < .02] = 0
    else:
        stems = np.zeros_like(hole)
        for line, half in place['keep']: cv2.polylines(stems, [np.array(line)], False, 1, 2 * half)
        circles = np.zeros_like(hole)
        for x, y, far in place['circles']: cv2.circle(circles, (x, y), far + 2, 1, -1)
        pale = cv2.dilate(((paint.min(axis=2) > 118) & (paint.max(axis=2) > 168)).astype(np.uint8), np.ones((5, 5), np.uint8)) * circles
        left = (painting[..., 3] / 255 * (1 - (np.maximum(hole, pale) if 'pale' in place else hole) * (1 - stems * (paint.max(axis=2) < 150)))).astype(np.float32)
        _, of, about, _ = cv2.connectedComponentsWithStats((left > .1).astype(np.uint8))
        left[(about[of, cv2.CC_STAT_AREA] < CRUMB) & (circles > 0)] = 0
        now, over = laid(paint.astype(np.float32), left, near, place)
        over = over * circles
    now[over == 0] = 0
    return np.dstack([now, over * 255]).round().astype(np.uint8)


if __name__ == '__main__':
    words = sys.argv[1:]
    look = words[words.index('--look') + 1] if '--look' in words else None
    near = np.asarray(Image.open(f'{ART}water-near.webp').convert('RGBA'))
    for name, place in PONDS.items():
        cover, file = Image.fromarray(after(name, near)), f'{ART}{name}-bare.webp'
        cover.save(file, quality=80, alpha_quality=80, method=6)
        print(name, [list(circle) for circle in place.get('circles', [])])
        if look:
            seen = np.asarray(Image.open(f'{ART}{name}.webp').convert('RGBA')).copy()
            for x, y, far in place.get('circles', []): cv2.circle(seen, (x, y), far, (0, 0, 0, 0), -1)
            seen = Image.fromarray(seen); seen.alpha_composite(Image.open(file).convert('RGBA')); seen.save(f'{look}/bare-{name}.png')
