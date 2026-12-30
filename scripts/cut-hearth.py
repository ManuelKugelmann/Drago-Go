"""The magic hearth of the kitchen, out of our own painting of it: public/art/things/hearth.webp, a foot of stone with a bowl in which embers glow, and
public/art/things/copper-pot.webp, the pot that floats over it. The rings of light that carry the pot are drawn by the game (src/base/hearth.js).

  python scripts/cut-hearth.py <painting of the kitchen with the hearth> [folder to write to]
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / 'public/art/things'
F = 4  # it is worked at so many times the size of the painting
MID = 787  # px of the painting: the middle of the hearth
painting = np.asarray(Image.open(sys.argv[1]).convert('RGB'))
LEFT, TOP, RIGHT, LOW = 600, 415, 975, 975
part = cv2.resize(painting[TOP:LOW, LEFT:RIGHT], None, fx=F, fy=F, interpolation=cv2.INTER_CUBIC).astype(np.float32)
y, x = np.mgrid[0:part.shape[0], 0:part.shape[1]].astype(np.float32) / F
x, y = x + LEFT, y + TOP
at = lambda points: np.int32((np.float32(points) - (LEFT, TOP)) * F * 8)
soft = lambda value, wide: cv2.GaussianBlur(np.float32(value), (0, 0), wide * F)


def filled(points):
    mask = np.zeros(part.shape[:2], np.uint8)
    cv2.fillPoly(mask, [at(points)], 255, cv2.LINE_AA, 3)
    return mask / 255.


def round_through(points, many=12):
    """a closed line without corners through the points"""
    p = np.float32(points)
    t = np.linspace(0, 1, many, endpoint=False)[:, None]
    a, b, c, d = np.roll(p, 1, 0), p, np.roll(p, -1, 0), np.roll(p, -2, 0)
    return np.concatenate([.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t ** 2 + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in range(len(p))])


def outline(rough, reach):
    """the rough outline laid on the painted one, which lies no farther from it than reach px"""
    base = filled(rough) > .5
    kernel = lambda px: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(px * 2) + 1,) * 2)
    small = cv2.resize(part, None, fx=2 / F, fy=2 / F, interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8)
    inside = cv2.resize(np.uint8(base), small.shape[1::-1], interpolation=cv2.INTER_NEAREST)
    mark = np.where(inside, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    mark[cv2.erode(inside, kernel(reach)) > 0] = cv2.GC_FGD
    mark[cv2.dilate(inside, kernel(reach)) == 0] = cv2.GC_BGD
    cv2.setRNGSeed(3)
    cv2.grabCut(small[..., ::-1].copy(), mark, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    own = cv2.morphologyEx(np.uint8(np.isin(mark, (1, 3))), cv2.MORPH_OPEN, kernel(1.5))
    own = cv2.morphologyEx(own, cv2.MORPH_CLOSE, kernel(2))
    return np.clip((soft(cv2.resize(np.float32(own), part.shape[1::-1], interpolation=cv2.INTER_LINEAR), .9) - .5) * 3 + .5, 0, 1)


def save(name, colour, alpha, wide):
    rows, columns = np.nonzero(alpha.max(1) > .02)[0], np.nonzero(alpha.max(0) > .02)[0]
    cut = np.s_[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1]
    image = np.dstack([colour, alpha[..., None] * 255])[cut]
    image[..., :3] *= image[..., 3:] / 255
    high = round(wide * image.shape[0] / image.shape[1])
    image = cv2.resize(image, (wide, high), interpolation=cv2.INTER_AREA)
    image[..., :3] /= np.maximum(image[..., 3:] / 255, 1e-3)
    file = OUT / f'{name}.webp'
    Image.fromarray(image.clip(0, 255).round().astype(np.uint8)).save(file, quality=86, alpha_quality=92, method=6)
    print(name, wide, high, file.stat().st_size // 1024, 'KB')


# ---- the stone and the bowl: the stone is painted in the dark of the cavern; the game lays the light of the hour on its things itself
STONE = [(615, 896), (631, 868), (640, 836), (642, 800), (629, 770), (627, 744), (655, 728), (700, 719), (735, 716), (840, 716), (880, 719), (920, 728), (947, 744), (948, 768), (937, 798), (927, 836), (940, 866), (955, 894),
         (946, 918), (905, 937), (850, 946), (787, 949), (720, 946), (665, 936), (624, 916)]
BOWL = [(670, 660), (680, 650), (715, 643), (787, 640), (860, 643), (895, 650), (905, 660), (900, 670), (880, 684), (866, 706), (842, 722), (838, 732), (854, 752), (840, 762), (787, 766), (735, 762), (721, 752), (737, 732), (734, 722),
        (710, 706), (694, 684), (674, 672)]
stone, bowl = outline(round_through(STONE), 4), outline(round_through(BOWL), 1.6)
hearth = np.maximum(stone, bowl)
warm = np.exp(-((x - MID) / 120) ** 2 - ((y - 700) / 70) ** 2)
grey = part @ np.float32([.3, .59, .11])
lit = part + (grey[..., None] * np.float32([1.03, 1, .93]) - part) * (.34 * (1 - warm))[..., None]
lit = 255 * (lit / 255) ** .66 * (1 + .06 * warm[..., None]) * np.float32([1.04, 1, .95])
metal = 255 * (part.clip(0, 255) / 255) ** .84 * np.float32([1.08, .98, .9])
colour = lit + (metal - lit) * bowl[..., None]
colour *= 1 - .3 * np.clip((y - 905) / 40, 0, 1)[..., None] * (1 - bowl[..., None])  # its foot stands in its own shade

# ---- instead of the flame: a heap of embers. Light comes out of the gaps between them, the air has made a dark crust on what lies outside
opening = ((x - MID) / 104) ** 2 + ((y - 657.5) / 13.5) ** 2 < 1
gold = np.float32([188, 98, 34]) * (1 - .3 * np.abs(x - MID)[..., None] / 104)
flame = np.clip(np.exp(-((x - MID) / 46) ** 4 - ((y - 640) / 34) ** 4) * 1.6, 0, 1)
colour += (gold - colour) * np.maximum(soft(opening, .5), flame * bowl)[..., None]
random = np.random.default_rng(12)
heap = np.zeros(part.shape[:2], np.float32)
grain = np.clip(.72 + 1.6 * soft(random.normal(0, 1, part.shape[:2]), .7) * F, .2, 1)  # ash and cracks
warmth = np.clip(1.15 - np.hypot((x - MID) / 84, (y - 656) / 30), 0, 1)
gaps = np.float32([236, 92, 30]) + (np.float32([255, 236, 150]) - np.float32([236, 92, 30])) * np.clip(1.5 * warmth, 0, 1)[..., None]
for level, reach, many in ((646, 34, 3), (650, 56, 5), (655, 72, 7), (661, 80, 8)):
    for n in range(many):
        aside = 2 * (n + .5) / many - 1
        px, py, size = MID + reach * aside + random.uniform(-3, 3), level + 5 * aside ** 2 + random.uniform(-1.5, 1.5), random.choice((8.5, 11, 15)) * random.uniform(.9, 1.1)
        corners, turn = 6, random.uniform(0, 6.3)
        rounds = random.uniform(.68, 1.12, corners)
        ring = lambda much, up=0: round_through([(px + much * size * r * np.cos(turn + 6.283 * k / corners), py - up + much * size * .7 * r * np.sin(turn + 6.283 * k / corners)) for k, r in enumerate(rounds)])
        hot = np.clip(1.1 - np.hypot((px - MID) / 78, (py - 655) / 40) + random.uniform(-.25, .1), 0, 1)
        around, body = soft(filled(ring(1.16)), 1.3), soft(filled(ring(.96)), .5)
        colour += (gaps - colour) * around[..., None]
        coal = np.float32([112, 38, 26]) * (1 - hot) + np.float32([226, 92, 32]) * hot
        colour += (coal - colour) * body[..., None]
        below = body * np.clip((y - py) / (size * .5) + .1, 0, 1)
        colour += (gaps - colour) * (below * (.35 + .6 * hot))[..., None]
        crust = soft(filled(ring(.62, .2 * size)), .9) * grain * (1.05 - .5 * hot)
        colour += (np.float32([60, 36, 36]) - colour) * crust[..., None]
        heap = np.maximum(heap, around)
shine = soft(heap * warmth, 5)
colour = 255 - (255 - colour) * (1 - np.float32([1, .62, .22]) * (.5 * shine)[..., None])
front = np.clip((y - (657.5 + 11.5 * np.sqrt(np.clip(1 - ((x - MID) / 103) ** 2, 0, 1)))) / .8 + .5, 0, 1) * bowl  # the rim nearest to the eye lies before them
rim = lit + (metal * 1.04 - lit) * bowl[..., None]
colour += (rim - colour) * (front * (np.abs(x - MID) < 110))[..., None]
alpha = np.maximum(hearth, heap * (y < 662))
save('hearth', colour, alpha, 330)

# ---- the pot, with its handles, through which one sees
POT = [(672, 440), (684, 433), (735, 430), (840, 430), (890, 433), (896, 440), (892, 449), (881, 453), (879, 510), (874, 545), (858, 564), (820, 573), (787, 575), (750, 573), (712, 564), (697, 545), (690, 510), (687, 453), (677, 449)]
GRIP = [[(684, 455), (668, 448), (640, 447), (633, 452), (639, 459), (660, 461), (676, 468), (680, 486), (690, 490), (692, 470)], [(883, 455), (898, 448), (924, 446), (931, 452), (926, 459), (906, 461), (892, 469), (886, 490), (877, 490), (877, 470)]]
pot = outline(round_through(POT), 3)
for grip in GRIP: pot = np.maximum(pot, outline(round_through(grip), 4))
save('copper-pot', 255 * (part.clip(0, 255) / 255) ** .68 * np.float32([1.1, .94, .84]), pot, 280)
