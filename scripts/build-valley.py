"""The far landscape inside the hollow world, public/art/backdrops/valley-far.webp: a valley over which the magic sun hangs, wide enough for every window, by code out of three paintings of ours.
In the middle the valley itself; where it ends to the left and right its ridges fall away in slopes of a second painting, and behind those lie hills and lakes of a third one. Nothing is
mirrored and nothing is seen twice. The middle of it is what one sees through the great gate of the dragons' home into the hollow world, public/art/base/view-world.webp; after that one: lay-floors.py world.
The same valley stands behind other paintings, which are made anew after it: under-valley.py (the ways to the market), build-gorge.py far (Buchstaben-Brücke).

  python scripts/build-valley.py <folder with the paintings> [file to write instead]
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageEnhance

from by_example import cut
from joinery import ART, noise

FROM = Path(sys.argv[1])
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ART / 'backdrops/valley-far.webp'
WIDE, HIGH, LEFT = 2944, 896, 688  # px; where the valley begins, the same is left over to its right
VALLEY, HILLS, SLOPES = 'sphere-text-22', 'sphere-text-23', 'sphere-guided-32'
RINGS = ((678, 330, 208, 108, .84), (673, 330, 152, 72, .86))  # round the sun of HILLS: middle, halves, and from which share of them on their light lies
# The ends of the valley. crowns: along the tips of its nearest firs, then down beside the last of them; foot: the ground under those, from the edge on: there the slope begins
LEFT_END = dict(crowns=((24, 184), (48, 202), (68, 213), (94, 244), (118, 267), (138, 289), (156, 298), (179, 310), (199, 320), (218, 336), (250, 342), (250, 420), (60, 356), (26, 344), (22, 326), (3, 310), (6, 292), (2, 272), (9, 254), (7, 240), (15, 224), (17, 206)),
                foot=((0, 312), (30, 338), (78, 366), (110, 392), (250, 470)))
RIGHT_END = dict(crowns=((1316, 194), (1290, 215), (1270, 239), (1243, 274), (1221, 291), (1199, 307), (1184, 329), (1167, 342), (1141, 372), (1141, 440), (1250, 414), (1344, 376), (1340, 352), (1343, 338), (1336, 318), (1339, 300), (1330, 284), (1335, 270), (1326, 250), (1329, 236), (1321, 220), (1322, 208)),
                 foot=((1344, 374), (1250, 412), (1090, 470)))
FADES = 250  # px over which its far hills go over into the haze
# a slope: what is seen of it (its upper edge, then round by its lower one), trees: from there down to the edge only what is dark is a tree; where its corner lies, how many times as large it is, over: px in which it and the valley may meet
FALLS = dict(edge=((0, 304), (30, 318), (55, 338), (95, 385), (130, 430), (180, 478), (225, 518), (268, 546), (282, 520), (296, 508), (345, 512), (400, 528), (470, 540), (545, 566), (600, 592), (650, 622), (672, 640), (640, 720), (0, 720)),
             trees=((270, 540), (278, 466), (345, 478), (400, 500), (470, 512), (545, 536), (600, 558), (650, 588), (680, 620), (680, 660), (400, 560)), at=(2256 - 110, -56), size=1.36, over=110)
RISES = dict(edge=((1344, 428), (1300, 446), (1262, 462), (1200, 506), (1150, 536), (1145, 520), (1060, 530), (1000, 545), (940, 580), (850, 616), (700, 652), (700, 720), (1344, 720)),
             trees=((1152, 540), (1150, 490), (1060, 498), (1000, 530), (930, 556), (848, 596), (846, 632), (1100, 580)), at=(LEFT + 60 - 1344 * 1.36, -232), size=1.36, over=60)
# the hills behind a slope: the part of the painting, and where it lies; what of the cave they are seen from is painted out
BEHIND = dict(right=((706, 58, 1152, 485), 2944 - 446 * 2.1, 2.1), left=((198, 58, 644, 485), 0, 2.1))
CAVE = ((0, 0), (380, 0), (346, 40), (318, 68), (284, 100), (250, 130), (226, 154), (196, 178), (0, 178)), ((1036, 0), (1344, 0), (1344, 152), (1160, 152), (1136, 122), (1110, 100), (1082, 86), (1046, 40))
# one fir of the valley, whole, for those that stand alone on the slopes, so that no wood ends like a wall: its outline; where a foot stands, how large it is, turned round or not
FIR = ((70, 260), (64, 274), (60, 288), (55, 302), (59, 309), (53, 322), (52, 334), (60, 344), (70, 347), (70, 365), (79, 365), (80, 347), (92, 350), (99, 342), (93, 330), (90, 314), (87, 300), (82, 286), (76, 272))
ALONE = ((683, 402, 1.66, True), (660, 417, 1.36, False), (640, 432, 1.1, False), (588, 462, .86, True), (520, 494, .7, False), (2256, 462, 1.7, False), (2276, 487, 1.36, True), (2292, 512, 1.08, True), (2334, 562, .84, False), (2394, 622, .7, True))
SKY = np.float32([94, -1, 13])  # Lab, over the hills
SUN = 1481, 412, 760, 430  # where it hangs, px, and how far its warm light reaches to the side and down
WARM, COOL, MUCH = np.float32([95, -2, 19]), np.float32([91, -6, 7]), .24  # Lab: the air near it and far from it, and how much of the air lies over all
MIST = np.float32([88, -4, 12]), (640, 742), (LEFT + 20, LEFT + 238)  # Lab: at the feet of the firs in the lower left, where the slope's painting ends: from where to where it thickens, px down, and thins out again, px to the right: before GATE
DARK = np.float32([4, -7, -5])  # what the dark woods get: cooler and greener, not brown
QUALITY = 80
GATE = (930, 0, 2032, 896), 800  # the piece seen through the gate, px: left, top, right, bottom; how wide it is there

rise = lambda low, high, t: (lambda s: s * s * (3 - 2 * s))(np.clip((t - low) / (high - low), 0, 1))
soft = lambda q, wide: cv2.GaussianBlur(np.float32(q), (0, 0), wide, borderType=cv2.BORDER_REPLICATE)


def painting(name):
    return cv2.cvtColor(np.asarray(Image.open(FROM / f'{name}.png').convert('RGB')).astype(np.float32) / 255, cv2.COLOR_RGB2LAB)


def laid(lab, at, size, shape=None):
    """-> the painting on the canvas with its corner at `at`, and how much of it is there, 0 .. 1"""
    way = np.float32([[size, 0, at[0]], [0, size, at[1]]])
    there = np.ones(lab.shape[:2], np.float32) if shape is None else np.float32(shape)
    return (cv2.warpAffine(lab, way, (WIDE, HIGH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE),
            cv2.warpAffine(there, way, (WIDE, HIGH), flags=cv2.INTER_LINEAR))


def within(points, high, wide, less=1.):
    field = np.zeros((high * 4, wide * 4), np.uint8)
    cv2.fillPoly(field, [np.int32([(x * 4, y * 4) for x, y in points])], 255)
    return cv2.GaussianBlur(cv2.resize(field, (wide, high), interpolation=cv2.INTER_AREA), (0, 0), less).astype(np.float32) / 255


def slope(lab, plan):
    high, wide = lab.shape[:2]
    crowns = within(plan['trees'], high, wide, .6) * rise(66, 54, soft(lab[..., 0], .7))
    return laid(lab, plan['at'], plan['size'], np.maximum(within(plan['edge'], high, wide), crowns))


def fir(lab):
    (left, top), (right, foot) = np.min(FIR, 0) - 3, np.max(FIR, 0) + 3
    piece = lab[top:foot, left:right]
    return piece, within([(px - left, py - top) for px, py in FIR], *piece.shape[:2], .6)


def like(lab, there, other):
    """in the tones of the other piece, by what is seen of it"""
    a, b = lab[there], other.reshape(-1, 3)
    return (lab - a.mean(0)) * np.clip(b.std(0) / a.std(0), .7, 1.2) + b.mean(0)


def alone(lab):
    """the hills without the rings round their sun and the cave they are seen from"""
    high, wide = lab.shape[:2]
    y, x = np.mgrid[0:high, 0:wide]
    light = lab[..., 0]
    shines = light - cv2.medianBlur(np.uint8(np.clip(light * 2.5, 0, 255)), 41) / 2.5 > 2.5
    ring = np.zeros((high, wide), np.uint8)
    for cx, cy, a, b, begins in RINGS:
        out = np.hypot((x - cx) / a, (y - cy) / b)
        ring[(out > begins) & (out < 1.02) & shines & (lab[..., 2] > 9)] = 1
    ring = cv2.dilate(ring, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    rgb = (np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1) * 255).astype(np.uint8)
    lab = cv2.cvtColor(cv2.inpaint(rgb, ring, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    cave = np.zeros((high, wide), np.uint8)
    for points in CAVE: cv2.fillPoly(cave, [np.int32(points)], 1)
    off = cv2.distanceTransform(cave, cv2.DIST_L2, 5)
    small = cv2.resize(cv2.inpaint((np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1) * 255).astype(np.uint8)[::4, ::4], cv2.dilate(cave, np.ones((9, 9), np.uint8))[::4, ::4], 4, cv2.INPAINT_TELEA), (wide, high), interpolation=cv2.INTER_CUBIC)
    air = soft(cv2.cvtColor(small.astype(np.float32) / 255, cv2.COLOR_RGB2LAB), 7)
    air += (SKY - air) * rise(0, 90, off)[..., None]
    return lab + (air - lab) * soft(cv2.dilate(cave, np.ones((5, 5), np.uint8)), 1.5)[..., None]


def steps(field, many):
    rows = [field]
    for _ in range(many): rows.append(cv2.pyrDown(rows[-1]))
    return rows


def joined(old, new, seen, many=4):
    """new where it is seen, else old: fine lines change over at once, broad tones slowly"""
    pad = lambda q: cv2.copyMakeBorder(q, 0, -HIGH % 64, 0, -WIDE % 64, cv2.BORDER_REPLICATE)
    a, b, m = (steps(pad(np.float32(q)), many) for q in (old, new, seen))
    out = None
    for i in range(many, -1, -1):
        fine = [q[i] if i == many else q[i] - cv2.pyrUp(q[i + 1], dstsize=q[i].shape[1::-1]) for q in (a, b)]
        both = fine[0] + (fine[1] - fine[0]) * m[i][..., None]
        out = both if out is None else cv2.pyrUp(out, dstsize=both.shape[1::-1]) + both
    return out[:HIGH, :WIDE]


def ended(lab, end):
    """how much of the valley is seen at one of its ends, by its nearest firs and the ground under them"""
    high, wide = lab.shape[:2]
    firs = within(end['crowns'], high, wide, .7)
    inner = within([(px, py + 26) for px, py in end['crowns'][:-8]] + list(end['crowns'][-8:]), high, wide, 3)
    ground = within([*end['foot'], (end['foot'][-1][0], high), (end['foot'][0][0], high)], high, wide, 1)
    return np.maximum(firs * np.maximum(rise(62, 50, soft(lab[..., 0], .7)), inner), ground)


y, x = np.mgrid[0:HIGH, 0:WIDE].astype(np.float32)
valley, hills, slopes = painting(VALLEY), alone(painting(HILLS)), painting(SLOPES)
size, clouds = HIGH / valley.shape[0], noise(np.random.default_rng(5), HIGH, WIDE, 90, 90)
right = LEFT + round(valley.shape[1] * size)
middle, _ = laid(valley, (LEFT, 0), size)
whole = np.zeros_like(middle)
for side, plan, end in (('left', RISES, LEFT_END), ('right', FALLS, RIGHT_END)):
    half = x < WIDE / 2 if side == 'left' else x >= WIDE / 2
    inside = x - LEFT if side == 'left' else right - x  # px from the edge of the valley
    (x0, y0, x1, y1), at, k = BEHIND[side]
    far, _ = laid(hills[y0:y1, x0:x1], (at, 0), k)
    sharp = laid(valley, (LEFT, 0), size, ended(valley, end))[1]
    seen = np.maximum(rise(0, FADES, inside + 30 * clouds * np.clip(inside / 90, 0, 1)) * (inside > 0), sharp)[..., None]
    piece = far + (middle - far) * seen
    near, there = slope(slopes, plan)
    foot = laid(valley, (LEFT, 0), size, within([*end['foot'], (end['foot'][-1][0], 768), (end['foot'][0][0], 768)], *valley.shape[:2]))[1]
    near = like(near, (there > .9) & (np.abs(inside) < 500), middle[330:760, LEFT:LEFT + 600] if side == 'left' else middle[330:760, right - 600:right])
    there = there * np.where(inside > 0, foot, 1)
    # where both have ground, the slope and the valley meet along the line where they differ least
    over = plan['over']
    band = np.s_[:, LEFT:LEFT + over] if side == 'left' else np.s_[:, right - over:right]
    ours, its = inside[band] > over - 4, inside[band] < 4
    line = cv2.resize(np.float32(cut(piece[band][::2, ::2], near[band][::2, ::2], ours[::2, ::2], its[::2, ::2])), (over, HIGH), interpolation=cv2.INTER_NEAREST)
    mine = np.float32(inside <= 0)
    mine[band] = line
    piece = joined(piece, near, there * mine, 3)
    whole = np.where(half[..., None], piece, whole)
piece, shape = fir(valley)
for foot_x, foot_y, k, turned in ALONE:
    tree, there = laid(piece[:, ::-1] if turned else piece, (foot_x - piece.shape[1] / 2 * k, foot_y - piece.shape[0] * k), k, shape[:, ::-1] if turned else shape)
    whole += (tree + (3, 0, 1) - whole) * there[..., None]
whole += DARK * rise(72, 38, soft(whole[..., 0], 1.5))[..., None]
whole += (MIST[0] - whole) * (rise(*MIST[1], y + 26 * clouds) * rise(*MIST[2][::-1], x))[..., None]
warm = np.exp(-np.hypot((x - SUN[0]) / SUN[2], (y - SUN[1]) / SUN[3]) ** 2)[..., None]
whole += (COOL + (WARM - COOL) * warm - whole) * MUCH
picture = (np.clip(cv2.cvtColor(np.float32(whole), cv2.COLOR_LAB2RGB), 0, 1) * 255).round().astype(np.uint8)
Image.fromarray(picture).save(OUT, **(dict(quality=QUALITY, method=6) if OUT.suffix == '.webp' else {}))
print(OUT.name, OUT.stat().st_size // 1024, 'KB')
if OUT.suffix == '.webp':
    gate, wide = Image.fromarray(picture).crop(GATE[0]), GATE[1]
    gate = ImageEnhance.Color(gate.resize((wide, round(wide * gate.height / gate.width)), Image.LANCZOS)).enhance(1.25)  # the shade in the opening dulls it
    gate.save(ART / 'base/view-world.webp', quality=QUALITY, method=6)
