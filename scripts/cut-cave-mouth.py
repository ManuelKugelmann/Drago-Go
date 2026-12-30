"""The two sides of the cave from which the far valley is seen, public/art/backdrops/valley-left.webp and valley-right.webp: rock, moss and ferns, cut out of a painting of ours.

  python scripts/cut-cave-mouth.py <folder with the painting> [folder to write to]
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART

PAINTING = Path(sys.argv[1]) / 'sphere-text-23.png'
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ART / 'backdrops'
HIGH = 706  # px, all of the painting's height
AIR, MUCH = np.float32([91, -6, 9]), .14  # Lab: they stand behind the trees of the garden, so a little of the air lies over them
# the rock by its painted outline, and where leaves stand out over it: there the picture itself says what is leaf
SIDES = dict(
    left=dict(rock=((-9, -9), (372, -9), (366, 0), (352, 18), (340, 28), (312, 36), (296, 54), (283, 68), (268, 88), (250, 118), (226, 133), (212, 146), (206, 160), (200, 178), (190, 196), (181, 216), (176, 240), (175, 258), (179, 290), (175, 316), (166, 344),
                    (172, 362), (182, 385), (188, 408), (193, 440), (206, 472), (240, 486), (262, 530), (300, 533), (330, 543), (352, 558), (355, 580), (359, 605), (360, 640), (366, 680), (354, 710), (366, 740), (367, 777), (-9, 777)),
              leaves=(((190, 450), (194, 420), (215, 412), (222, 424), (250, 420), (254, 430), (240, 446), (264, 454), (266, 464), (246, 468), (250, 470), (262, 498), (286, 482), (312, 472), (310, 490), (294, 512), (312, 512), (332, 526), (318, 534), (264, 540), (230, 500)),)),
    right=dict(rock=((1353, -9), (1056, -9), (1062, 0), (1092, 14), (1112, 34), (1124, 47), (1140, 62), (1152, 78), (1164, 104), (1173, 126), (1188, 140), (1202, 150), (1212, 172), (1222, 190), (1228, 220), (1230, 262), (1234, 280), (1244, 300), (1249, 320), (1240, 338),
                     (1234, 360), (1233, 400), (1224, 424), (1216, 446), (1204, 462), (1188, 482), (1172, 502), (1150, 518), (1120, 542), (1100, 553), (1080, 570), (1062, 583), (1053, 594), (1054, 610), (1053, 650), (1050, 680), (1064, 706), (1064, 777), (1353, 777)),
               leaves=(((1050, 0), (1064, 18), (1078, 30), (1082, 48), (1096, 48), (1102, 64), (1114, 72), (1116, 90), (1122, 88), (1128, 56), (1120, 30), (1080, -2)), ((1186, 484), (1180, 476), (1160, 470), (1152, 488), (1132, 484), (1106, 484), (1100, 516), (1116, 524), (1116, 546), (1160, 520))))
)


def filled(points, like):
    field = np.zeros(like.shape[:2], np.uint8)
    cv2.fillPoly(field, [np.int32(points)], 1)
    return field


painting = np.asarray(Image.open(PAINTING).convert('RGB'))
lab = cv2.cvtColor(painting.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
lab += (AIR - lab) * MUCH
toned = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2RGB), 0, 1)
size = HIGH / painting.shape[0]
for side, plan in SIDES.items():
    rock = filled(plan['rock'], painting)
    leaves = np.max([filled(points, painting) for points in plan['leaves']], 0)
    ball = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    guess = np.full(rock.shape, cv2.GC_BGD, np.uint8)
    guess[cv2.dilate(rock, ball(11)) > 0] = cv2.GC_PR_BGD
    guess[leaves > 0] = cv2.GC_PR_BGD
    guess[(leaves > 0) & (lab[..., 0] < 66)] = cv2.GC_PR_FGD
    guess[rock > 0] = cv2.GC_PR_FGD
    guess[cv2.erode(rock, ball(9)) > 0] = cv2.GC_FGD
    columns = np.s_[:, :470] if side == 'left' else np.s_[:, 1344 - 390:]
    part = guess[columns].copy()
    cv2.setRNGSeed(1)
    cv2.grabCut(painting[columns][..., ::-1].copy(), part, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    seen = np.uint8((part == cv2.GC_FGD) | (part == cv2.GC_PR_FGD))
    many, of, sizes, _ = cv2.connectedComponentsWithStats(seen, connectivity=8)
    seen = np.uint8(of == 1 + np.argmax(sizes[1:, cv2.CC_STAT_AREA]))
    colour = toned[columns]
    # no light of the valley in the rim: outside the outline the colours go on from inside
    inside = cv2.erode(seen, ball(3))
    near = cv2.distanceTransformWithLabels(1 - inside, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)[1]
    of_label = np.zeros((near.max() + 1, 3), np.float32)
    of_label[near[inside > 0]] = colour[inside > 0]
    colour = np.where(inside[..., None] > 0, colour, of_label[near])
    alpha = cv2.GaussianBlur(seen.astype(np.float32), (0, 0), .8)
    across = np.where(alpha.max(0) > .02)[0]
    part = np.s_[:, :across.max() + 3] if side == 'left' else np.s_[:, max(0, across.min() - 3):]
    picture = np.dstack([colour, alpha])[part]
    picture = cv2.resize(picture, (round(picture.shape[1] * size), HIGH), interpolation=cv2.INTER_AREA)
    file = OUT / f'valley-{side}.webp'
    Image.fromarray((picture.clip(0, 1) * 255).round().astype(np.uint8)).save(file, quality=82, method=6)
    print(file.name, picture.shape[1::-1], file.stat().st_size // 1024, 'KB')
