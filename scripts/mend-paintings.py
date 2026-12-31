"""Mends flaws in finished paintings of the meeting places, each at its place only:
  mountain-wide  a second, faint outline over the highest peak: cloud from around it stands there
  ice-wide       its lines had stairs: they are smoothed along their own way, what glitters stays; loose ends of lines in the openings are gone, and so is
                 what looked like the name of a painter; no pale band across the feet of the pillars, where the front layer ends on the ground
  desert-wide    where the sides are joined on: one horizon without a step, lines of dunes run out instead of stopping, no wedge of another tone; no clouds of mere
                 lines, no shadow without a thing, no pale rim over the cactus
  town-wide      beside both joins the pavement of the middle walks on, instead of ending at a kerb that lies higher; one edge of shade, one straight wall; the roof
                 at the left join ends at a board instead of a torn edge, and the wall behind it goes on
  fire-wide      no ink lines across the clouds, their edges soft; moon, stars and mountains as they were
  desert         the cactus stands on its dune again, with its foot and its shadow (encounter-desert.webp); its distance (desert.json) is that of the dune
  fire           the boulders stand on the ground again: shadows and small stones at their feet, out of the painting in one piece (encounter-fire.webp)
  field-wide     no smear in the wood, no end of a way beside the bush on the left
  place-snow     the short waterfall beside the way to the crystal has a foot instead of a blurred bar of snow across its pool; the bank and the edge of the way beside it whole again
  cave-walls     the walls of cave and desert (adventure/ground-*-wall.webp) without three scribbles of the painter; then paint-underground.py vein
  place-forest   (after light-place.py) water instead of grass under the lower waterfall, where a dragon lays stepping stones; the foot of the rock beside it whole again

  python scripts/mend-paintings.py [folder] [place …] [--whole=<folder>]     writes public/art/deep/<place>-*.webp and their sums in one-tone.json, or only pictures to look at into the folder;
                                                                             --whole: where the paintings lie that the places were cut from (for ice-wide)
The paintings are taken from the commit BEFORE, so it can be run again. After carry_by_seam.py or one-tone.py made one of them anew, BEFORE is that commit.
"""
import base64, hashlib, io, json, subprocess, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from carry_by_seam import seam

NOTES = Path(__file__).resolve().parent / 'one-tone.json'
ART = NOTES.parent.parent / 'public/art'
BEFORE = 'eb4557b24'
PEAK = dict(  # px of the painting
    ridge=((664, 422), (673, 418), (681, 402.5), (701, 394), (712.5, 380.5), (722.5, 375), (726.5, 375), (731, 360.5), (738.5, 349.5), (753.5, 337), (771, 330.5), (774, 331.2), (779, 344)),
    ghost=((664, 422), (664, 396), (682, 380), (702, 372), (716, 356), (728, 354), (730, 340), (742, 326), (756, 318), (768, 311), (779, 311), (782, 344)),
)
STEP = dict(begins=330, at=572, down=6.5, row=611, full=30, fades=110)  # the horizon left of the join comes down to the right one: columns, px, its row, px above and below that go along, and in which that fades
RUNS_OUT = (((534, 782), (636, 783)), ((524, 826), (578, 848)), ((2180, 743), (2235, 729), (2293, 715)))  # lines of dunes, from where they grow fainter to their end
STAINS = (  # the wedge of another tone, and what is left of the step beside the horizon
    (((2212, 640), (2247, 634), (2285, 627), (2330, 617), (2360, 640), (2345, 692), (2212, 692)), (2130, 641, 2430, 760)),
    (((562, 596), (582, 596), (582, 610), (562, 610)), (536, 585, 606, 610)), (((562, 619), (580, 619), (580, 629), (562, 629)), (536, 619, 606, 645)),
    # two clouds that were only lines, the pale rim over the cactus, a shadow that nothing throws, and a line that belongs to no dune
    (((1233, 524), (1239, 520), (1250, 512), (1266, 510), (1272, 508), (1277, 498), (1290, 493), (1305, 495), (1315, 505), (1321, 515), (1332, 519), (1345, 526), (1358, 527), (1376, 536), (1374, 540), (1340, 539), (1300, 536), (1272, 530), (1242, 531)), (1240, 470, 1400, 545)),
    (((1842, 547), (1870, 539), (1885, 537), (1898, 536), (1905, 528), (1913, 527), (1922, 533), (1926, 536), (1934, 537), (1932, 542), (1900, 543), (1880, 545), (1848, 554)), (1830, 500, 1934, 575)),
    (((1319, 563), (1322, 552), (1327, 545), (1336, 544), (1342, 548), (1345, 556), (1342.5, 555), (1339, 550.5), (1334, 549.2), (1330, 549.6), (1326, 551.3), (1322.8, 555), (1320.5, 560)), (1300, 520, 1370, 546)),
    (((1028, 785), (1042, 783), (1130, 828), (1132, 839), (1118, 840), (1045, 814), (1030, 802)), (1005, 765, 1155, 846)),
    (((1016, 1097), (1086, 1054), (1090, 1058), (1020, 1103)), (1000, 1035, 1105, 1115)),
)
VANISHING = (1465, 698)  # where the kerbs of the town meet
PAVING = (  # beside both joins the pavement of the middle walks on: above: how steeply its upper edge falls away from the middle; nearer: so many times as large; band: columns in which the seam may lie; shade: polygon in the tone of (from a box, to a box)
    dict(side=-1, above=0.668, nearer=1.35, band=(704, 790), shade=None),
    dict(side=1, above=0.628, nearer=1.3, band=(2190, 2284), shade=((2100, 1110, 2200, 1170), (2320, 1200, 2420, 1250))),
)
JOINT = (0.3, 0.38, 0.36)  # how much darker the line between two pavings is: red, green, blue
SHADE = (((694, 1150), (640, 1152), (585, 1172), (548, 1215), (500, 1290), (470, 1344), (694, 1344)), (560, 1200, 660, 1300), (700, 1170, 760, 1260))  # the shadow of the house goes on beyond the left join
CORNER = dict(  # where the roof on the left meets the wall of the next house it was torn off: the wall and its beams go on up to one straight edge with a board on it; px
    wall=((676, 203), (680, 207), (703, 231), (704, 262), (699, 283), (693, 279), (665, 256)), eave=((677, 204), (722, 250)), shade=((0.655, 0.482, 0.435), (0.698, 0.561, 0.49)), cream=((666, 283), (677, 308), (677, 322), (663, 322), (663, 300)),
    beam=((667, 257), (694, 280), (700, 285), (700, 306), (685, 295), (666, 281)), slant=((667, 282), (685, 296), (690.5, 316), (677.6, 316)), tones=dict(cream=(668, 330, 676, 360), beam=(696, 292, 706, 300), slant=(686, 328, 692, 336)),
    lines=(((667, 256.9), (694.3, 279.9), (701, 285.6)), ((667, 281.6), (685.7, 295.7), (693, 301.3)), ((669, 286), (675.2, 308), (677.6, 316.5)), ((685.3, 296.5), (690.8, 316.5)), ((663.5, 308), (663.5, 322))), edge=((677.5, 204), (662, 322), (656.8, 373)), ink=(0.2, 0.08, 0.03))
WALL = dict(at=691, rows=(728, 1096), own=704, wide=16)  # its edge there: column, rows, from which column on it is whole, px
RIDGE = ((0, 604), (105, 564), (298, 616), (390, 584), (477, 620), (564, 601), (632, 610), (676, 602), (793, 645), (824, 630), (874, 626), (905, 645), (992, 579), (1096, 579), (1214, 657), (1307, 626), (1381, 647), (1592, 625), (1649, 625), (1697, 608), (1829, 641), (1926, 660), (2048, 635))  # the mountains of the fire land against the sky
SKY = dict(clear=9, line=13, dark=0.13, wide=2, calm=7, crisp=0.6, star=0.05)  # px above the ridge that stay; px: thinner than this is a line, from this share darker than beside it; px around it; px: an edge is smoothed over so much; how much crisper it is made then; a star is so much lighter than beside it
MOON, SPRAY = (773, 207, 62), ((735, 262, 812, 330), (0, 0, 640, 330))  # middle and radius; where dots beside a cloud are no stars
SMEAR = (((152, 625), (206, 625), (206, 632.6), (152, 632.6)), (112, 616, 246, 632)),  # of the meadow, in the wood behind the field
SCRIBBLES = (((302, 339), (314, 339), (314, 365), (302, 365)), (286, 326, 313, 380)), (((433, 455), (453, 455), (451, 475), (433, 477)), (400, 438, 438, 472)), (((128, 387), (134.6, 387), (134.6, 413), (128, 413)), (110, 380, 134, 420))  # of both walls: where, and the box its stone is taken from
STUMP, MEADOW = ((274, 651), (290, 640), (304, 632.6), (322, 632.6), (329, 638), (332, 646), (331, 651), (332.5, 660), (332, 664), (274, 664)), 64  # the end of a way that leads nowhere, up to the edge of the bush; so many px to the left there is grass
SIDES = ((-20, 935), (236, 935), (240, 1040), (228, 1130), (205, 1200), (216, 1364), (-20, 1364)), ((512, 1010), (560, 1000), (788, 935), (788, 1364), (724, 1364), (674, 1284), (612, 1268), (585, 1210), (512, 1200))  # of the upright fire land: the ground beside the middle, where the dragon stands
TRUNK = ((250.8, 798), (254.2, 819), (258.2, 853.6), (274.6, 853.2), (290, 852), (292.6, 850.6), (293.6, 825), (292.2, 798))  # the foot of the cactus in the upright desert, from where it is whole
NOT_CACTUS = ((220, 584), (234.6, 588), (236.6, 615), (239.6, 640), (240, 646), (218, 646)), ((238, 720), (246.4, 720), (248.8, 737), (251.2, 751), (249, 751), (243, 741), (240, 730)), ((285.6, 734), (294, 734), (291, 743), (286.4, 745))  # rock and sand that were cut out together with it
ON_SAND = (((236, 838), (304, 838), (304, 866), (276, 884), (214, 884)), 11), (((464, 650), (514, 650), (514, 762), (464, 762)), 5)  # where its shadow begins (all of it would come out from under the dune that stands there in a meeting, at night too); a small one far away; and how softly
DUNE = dict(was=62, now=69, row=54, columns=slice(15, 20), foot=73)  # its distance in the net of the place, and one row of the net more
SPLASH = {'at': ((1351, 955), (1776, 1284)), 'wide': 1.045, 'is': ((1777, 1282), (1800, 1283), (1840, 1285), (1870, 1291), (1885, 1297), (1892, 1308), (1899, 1319), (1894, 1327), (1876, 1331), (1862, 1332.5), (1850, 1335), (1836, 1338), (1815, 1341), (1784, 1340), (1777, 1318), (1774, 1302))}  # the foot of the waterfall further up: from where to where, how much larger, and where it lies in the snow land
BANK = {'of': (1762, 1240, 1773, 1262), 'is': (((1758, 1268), (1777, 1268), (1778, 1290), (1774, 1303), (1766, 1292)), ((1762, 1230), (1767, 1230), (1767, 1270), (1753, 1273), (1745, 1262), (1746, 1257), (1753, 1246))),
        'edges': (((1777.5, 1270), (1777.5, 1288), (1774, 1302)), ((1754, 1276), (1761, 1286), (1769, 1297), (1773.5, 1307), (1776, 1322)), ((1763, 1228), (1753.5, 1245), (1745.5, 1257), (1744.5, 1262), (1754, 1276)))}  # the rock beside it: its tone, where it was hidden, its outlines
WAY = {'gap': ((1696, 1219), (1709, 1219), (1709, 1209), (1728, 1209), (1730, 1219), (1766, 1219), (1766, 1242), (1696, 1242)), 'is': ((1698, 1220), (1709, 1220), (1709, 1209), (1728, 1209), (1734, 1220), (1740, 1231), (1751, 1241), (1751, 1246), (1698, 1246)), 'edges': (((1733, 1218), (1740, 1231), (1751, 1242)), ((1684, 1269), (1700, 1267), (1722, 1270), (1747, 1273))), 'ink': (0.5, 0.49, 0.56)}  # the way to the bridge beside it
LOOSE_STONE = (110, 1240)  # a piece of a stone in its front layer; the whole stone lies on the ground now
FOOT = ((1209, 1579), (1197, 1598), (1186, 1613), (1173, 1631), (1163, 1642))  # the rock beside the ford: its outline against the water, continued
CRACK = ((1205, 1580), (1185.5, 1588), (1181.5, 1600), (1176, 1611), (1170, 1622), (1164, 1641))  # beside the crack inside it: so far its dark side reaches
STONE, POOL = (1190, 1568, 1202, 1578), (1242, 1398, 1346, 1470)  # where the dark side is whole; calm water between the two waterfalls
FORD = ((1207, 1583), (1222, 1583), (1236, 1584), (1250, 1587), (1262, 1587), (1278, 1591), (1292, 1594), (1303, 1599), (1318, 1607), (1321, 1622), (1312, 1634), (1297, 1643), (1278, 1650), (1254, 1649), (1244, 1643), (1222, 1642), (1208, 1643), (1198, 1640), (1195, 1634), (1188, 1636), (1163, 1639))
BESIDE = (1190, 1646, 1290, 1654)  # water beside the ford: its tone
QUALITY = {'field-wide-behind': 80, 'desert-near-shape': 90}  # every ear of the corn is drawn: 40 KB for nothing one sees; all others 84
WATER, PATCH = 26, 50  # px: so deep into a layer remains of water are looked for; px in all: a patch between stems is water from this size on
REACH, SOFT = 6, 2.4  # px along a line that are taken together; px over which its way is measured
# remains of a cave wall that looked out past the front layer: their outline, and the box the sky or the slope is taken from
LOOSE = (
    (((120, 545), (222, 545), (230, 655), (212, 700), (205, 745), (188, 772), (232, 800), (285, 848), (120, 870)), (188, 530, 440, 850)),
    (((474, 545), (474, 690), (452, 740), (440, 765), (425, 800), (540, 840), (540, 545)), (300, 530, 474, 840)),
    (((2090, 545), (2148, 545), (2146, 700), (2150, 735), (2166, 765), (2185, 810), (2090, 830)), (2146, 530, 2318, 840)),
    (((2318, 545), (2320, 660), (2338, 700), (2345, 745), (2330, 780), (2290, 790), (2285, 818), (2398, 850), (2398, 545)), (2200, 530, 2345, 840)),
    (((620, 596), (702, 632), (708, 646), (703, 660), (703, 742), (714, 764), (697, 764), (676, 750), (655, 743), (620, 738)), (703, 560, 860, 764)),
    (((2720, 566), (2630, 597), (2627, 608), (2634, 624), (2630, 640), (2630, 727), (2614, 760), (2628, 766), (2655, 744), (2720, 727)), (2470, 560, 2630, 760)),
    (((838, 720), (850, 720), (910, 756), (910, 784), (866, 756), (838, 734)), (780, 700, 864, 790)),
    (((2436, 712), (2422, 712), (2396, 736), (2396, 764), (2414, 752), (2438, 730)), (2418, 690, 2500, 790)),
)

NAMES = (  # what looks like letters on a stone behind the pillars: snow lies there; the box it is taken from
    (((766.5, 967.5), (774, 963.5), (784, 961), (791, 962), (808, 963.5), (822, 971), (836.5, 972.5), (829.3, 989.5), (825.8, 996.5), (807.5, 987.7), (793, 983.5), (783.5, 980.5), (771.5, 970.5)), (771, 955, 836, 961)),
    (((2451, 1053), (2456, 1051), (2480, 1049), (2484, 1041), (2489, 1040.5), (2496, 1043), (2511, 1038), (2518, 1036.5), (2528, 1039.5), (2541, 1046.5), (2539, 1049.5), (2524, 1060), (2516.5, 1064.5), (2506.5, 1068), (2490, 1072.5), (2479, 1076.5), (2463, 1082.5), (2459.5, 1075)), (2475, 1028, 2535, 1036)),
)
RIM = dict(top=800, tone=40, beside=22, behind=(-22, -15, 18, 44), near=(-22, -21, 4, 10))  # from which row on it lies on the ground; px beside it where the tone is measured; px round SNOW; px from it inwards between which each layer is painted anew: from, all, all, to
SNOW = (  # ground between the pillars that was in the front layer and stood before the rock where the dragon hides: along the outlines of the pillars
    (1286, 806), (1304.5, 866), (1320.5, 903), (1337.5, 934), (1349, 945.5), (1349, 975), (1500, 1000), (1684, 986), (1692.5, 973), (1703.5, 945), (1719.5, 915), (1732.5, 880), (1740.5, 850), (1744, 833), (1740.5, 806))
WHOLE = next((Path(one[8:]) for one in sys.argv if one.startswith('--whole=')), None)


def before(file): return subprocess.run(['git', 'show', f'{BEFORE}:public/art/{file}'], cwd=ART, capture_output=True, check=True).stdout


def painting(name, folder='deep/'): return np.asarray(Image.open(io.BytesIO(before(f'{folder}{name}.webp')))).astype(np.float32) / 255


def soft(field, px): return cv2.GaussianBlur(field, (0, 0), px)


def area(like, points): return cv2.fillPoly(np.zeros(like.shape[:2], np.uint8), [np.round(np.float32(points) * 16).astype(np.int32)], 1, cv2.LINE_8, 4)


def wider(mask, px): return cv2.dilate(mask, np.ones((2 * px + 1, 2 * px + 1), np.uint8))


def filled(colour, gap, around, keep=None):
    """What is around a gap goes on in it, softly; keep: where nothing changes."""
    left, top, wide, high = cv2.boundingRect(np.uint8(gap)); there = np.s_[max(0, top - 125):top + high + 125, max(0, left - 125):left + wide + 125]; done = colour.copy()
    done[there] = filled_here(colour[there], gap[there], around[there], 0 if keep is None else keep[there])
    return done


def filled_here(colour, gap, around, keep):
    around = np.float32(around); fill = np.zeros_like(colour); share = np.zeros(colour.shape[:2], np.float32)
    for px in (5, 9, 16, 30):  # from near by where there is something near by
        weight = soft(around, px); more = np.clip(weight * 6, 0, 1) * (1 - share); fill += soft(colour * around[..., None], px) / np.maximum(weight, 1e-4)[..., None] * more[..., None]; share += more
    much = np.maximum(soft(np.float32(gap), 1.6), gap) * (1 - keep) * np.clip(share * 20, 0, 1)
    return colour + (fill / np.maximum(share, 1e-4)[..., None] - colour) * much[..., None]


def without_ghost(colour):
    mountain = wider(area(colour, [*PEAK['ridge'], (840, 700), (560, 700)]), 1); ghost = wider(area(colour, PEAK['ghost']), 2) * (1 - mountain)
    return filled(colour, ghost, (ghost == 0) & (wider(mountain, 4) == 0), mountain)


def without(colour, spots):
    for points, (left, top, right, bottom) in spots:
        gap = area(colour, points); around = np.zeros(gap.shape, bool); around[top:bottom, left:right] = True; colour = filled(colour, gap, around & (gap == 0))
    return colour


def one_horizon(colour):
    ys, xs = np.mgrid[0:colour.shape[0], 0:colour.shape[1]].astype(np.float32); ease = lambda t: (lambda u: u * u * (3 - 2 * u))(np.clip(t, 0, 1))
    down = STEP['down'] * ease((xs - STEP['begins']) / (STEP['at'] - STEP['begins'])) * (xs < STEP['at']) * ease(1 - (np.abs(ys - STEP['row']) - STEP['full']) / STEP['fades'])
    return cv2.remap(colour, xs, ys - down, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def run_out(colour, line):
    line = np.float32(line); thick = np.zeros(colour.shape[:2], np.uint8); cv2.polylines(thick, [np.round(line * 16).astype(np.int32)], False, 1, 9, cv2.LINE_8, 4)
    ys, xs = np.mgrid[0:colour.shape[0], 0:colour.shape[1]].astype(np.float32); way = line[-1] - line[0]; gone = np.clip(((xs - line[0][0]) * way[0] + (ys - line[0][1]) * way[1]) / (way @ way), 0, 1)
    near = wider(thick, 14) > 0
    return colour + (filled(colour, thick, near & (wider(thick, 2) == 0)) - colour) * gone[..., None]


def smoothed(layer, seen):
    """layer: colours times how much is there, and that; seen: the whole picture, in which the lines are measured."""
    grey = cv2.cvtColor(seen, cv2.COLOR_RGB2GRAY); gx, gy = cv2.Sobel(grey, cv2.CV_32F, 1, 0), cv2.Sobel(grey, cv2.CV_32F, 0, 1)
    xx, yy, xy = soft(gx * gx, SOFT), soft(gy * gy, SOFT), soft(gx * gy, SOFT)
    way = 0.5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2; sure = np.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy + 1e-6); strong = np.sqrt(xx + yy)
    tx, ty = np.float32(np.cos(way)), np.float32(np.sin(way)); ys, xs = np.mgrid[0:grey.shape[0], 0:grey.shape[1]].astype(np.float32)
    out, all_ = np.zeros_like(layer), 0
    for t in range(-REACH, REACH + 1):
        k = float(np.exp(-t * t / (0.5 * REACH * REACH))); out += k * cv2.remap(layer, xs + t * tx, ys + t * ty, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); all_ += k
    much = np.clip((sure - 0.55) / 0.3, 0, 1) * np.clip((strong - 0.06) / 0.12, 0, 1)
    return layer + (out / all_ - layer) * soft(np.float32(much), 1)[..., None]


def mountains(): yield 'mountain-wide-behind', without_ghost(painting('mountain-wide-behind'))


def desert():
    colour = one_horizon(painting('desert-wide-behind'))
    for line in RUNS_OUT: colour = run_out(colour, line)
    yield 'desert-wide-behind', without(colour, STAINS)


def without_water(near):
    """Round the reeds stood a rim of the lighter water they were painted on: what is pale and between green and blue goes, as far as it hangs together with the edge, and so do whole patches of it between stems. Petals are far less green."""
    light, a, b = cv2.split(cv2.cvtColor(near[..., :3], cv2.COLOR_RGB2LAB)); pale = np.uint8((light > 47) & (a < -10) & (b < 9) & (b > -16)); outside = np.uint8(near[..., 3] < 0.6); rim = outside.copy()
    for _ in range(WATER): rim = cv2.dilate(rim, cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))) & (pale | outside)
    count, which, sizes, _ = cv2.connectedComponentsWithStats(np.uint8(pale & (light > 58))); patches = [one for one in range(1, count) if sizes[one][4] > PATCH]
    rim |= wider(np.uint8(np.isin(which, patches)), 2) & (pale | outside)
    return np.dstack([near[..., :3], near[..., 3] * (1 - np.clip(soft(np.float32(rim), 0.7) * 1.6 - 0.2, 0, 1))])


def walks_on(colour, side, above, nearer, band, shade):
    """Enlarged from the vanishing point, a pavement lies on itself again: the kerb stays where it is, and what was farther along the way comes to stand beside the join."""
    rows, columns = colour.shape[:2]; ys, xs = np.mgrid[0:rows, 0:columns].astype(np.float32); x, y = VANISHING
    moved = cv2.remap(colour, x + (xs - x) / nearer, y + (ys - y) / nearer, cv2.INTER_CUBIC)
    if shade: moved = moved * tone(colour, *shade)
    edge = y + above * np.abs(xs - x); below = np.clip(ys - edge, 0, 1); left, right = band; top = int(y + above * (min(abs(left - x), abs(right - x))))
    way, _ = seam(np.square(cv2.GaussianBlur(moved - colour, (0, 0), 1.5)[top:, left:right]).sum(2)); at = np.full(rows, left + way[0], np.float32); at[top:] = left + way
    beside = soft(np.float32((xs - at[:, None]) * side > 0), 1.2) * below
    done = colour * (1 - beside[..., None]) + moved * beside[..., None]
    joint = np.exp(-np.square((ys - edge - 1.2 * np.sin(xs / 17)) / 1.5)) * ((xs - (band[0] if side < 0 else band[1])) * side > 0)
    return done * (1 - joint[..., None] * np.float32(JOINT))


def tone(colour, lit, dark):
    mean = lambda box: np.median(colour[box[1]:box[3], box[0]:box[2]].reshape(-1, 3), 0); return mean(dark) / mean(lit)


def shaded(colour, points, lit, dark):
    mask = np.zeros(colour.shape[:2], np.uint8); cv2.fillPoly(mask, [np.int32(points)], 1); change = tone(colour, lit, dark)
    bright = cv2.GaussianBlur(colour.mean(2), (0, 0), 3); x0, y0, x1, y1 = lit; most = np.median(colour[y0:y1, x0:x1].mean(1)); in_light = np.clip((bright / most - change.mean()) / (0.85 - change.mean()), 0, 1)  # what lies in the shade already stays as it is
    return colour * (1 - (soft(np.float32(mask), 2.2) * in_light)[..., None] * (1 - change))


def straight_wall(colour, at, rows, own, wide):
    done = colour.copy(); strip = np.s_[rows[0]:rows[1], at:at + wide]; share = np.clip((np.arange(wide) - (own - at)) / 3 + 1, 0, 1)[None, :, None]
    done[strip] = colour[strip] * share + colour[rows[0]:rows[1], own:own + 1] * (1 - share); begins = np.clip(np.arange(rows[1] - rows[0]) / 60, 0, 1)[:, None, None]
    done[strip] = colour[strip] * (1 - begins) + done[strip] * begins; done[rows[0]:rows[1], at:at + 2] *= 1 - 0.42 * begins
    return done


def town():
    colour = shaded(painting('town-wide-behind'), *SHADE)
    for one in PAVING: colour = walks_on(colour, **one)
    yield 'town-wide-behind', corner(straight_wall(colour, **WALL), **CORNER)


def corner(colour, wall, eave, shade, cream, beam, slant, tones, lines, edge, ink):
    (x, y), (right, low) = eave; ys, xs = np.mgrid[0:colour.shape[0], 0:colour.shape[1]]; away = ((ys - y) * (right - x) - (xs - x) * (low - y)) / np.hypot(right - x, low - y)
    much = np.clip((away - 4) / 30, 0, 1)[..., None]; dark, light = np.float32(shade); done = laid(colour, wall, np.float32(dark * (1 - much) + light * much), 0.8); toned = lambda name: np.full_like(colour, median(colour, tones[name]))
    for points, name in ((cream, 'cream'), (slant, 'slant'), (beam, 'beam')): done = laid(done, points, toned(name), 0.6)
    for line in lines: done = drawn(done, line, 1, ink, 1)
    beside = lambda px: [(x + px, y) for x, y in edge]; (first, top), = edge[:1]; board = [*edge, *beside(5)[:0:-1], (first + 4.6, top + 4.7)]; done = drawn(laid(done, board, toned('beam'), 0.5), [*board, board[0]], 1, ink, 1)
    right = soft(np.float32(xs > np.interp(ys, [y for _, y in edge], [x for x, _ in edge]) - 1), 0.5)[..., None]; return colour * (1 - right) + done * right


def clear_sky(colour):
    rows, columns = colour.shape[:2]; picture = np.uint8(colour * 255 + 0.5); ys, xs = np.mgrid[0:rows, 0:columns]; disc = lambda size: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size))
    sky = ys < np.interp(np.arange(columns), *zip(*RIDGE)) - SKY['clear']; light = colour.mean(2).astype(np.float32); beside = cv2.morphologyEx(light, cv2.MORPH_CLOSE, disc(SKY['line']))
    lines = np.uint8(sky & (1 - light / np.maximum(beside, 0.02) > SKY['dark'])); without = cv2.inpaint(picture, wider(lines, SKY['wide']) & np.uint8(sky), 5, cv2.INPAINT_TELEA)
    calm = np.float32(cv2.medianBlur(without, SKY['calm'])) / 255; calm = (calm + SKY['crisp'] * (calm - cv2.GaussianBlur(calm, (0, 0), 2.5))).clip(0, 1)
    stars = np.uint8(light - cv2.morphologyEx(light, cv2.MORPH_OPEN, disc(9)) > SKY['star']); stars[330:] = 0
    for left, top, right, bottom in SPRAY: stars[top:bottom, left:right] = 0
    count, which, sizes, _ = cv2.connectedComponentsWithStats(stars); stars = np.uint8(np.isin(which, [one for one in range(1, count) if max(sizes[one][2:4]) <= 9]))
    keep = (wider(stars, 4) > 0) & (cv2.dilate(np.float32(calm.mean(2)), disc(25)) < 0.3) | (np.hypot(xs - MOON[0], ys - MOON[1]) < MOON[2]); mask = soft(np.float32(sky & ~keep), 1.5)[..., None]
    return colour * (1 - mask) + calm * mask


def median(colour, box): return np.median(colour[box[1]:box[3], box[0]:box[2]].reshape(-1, 3), 0)


def laid(colour, points, over, blur):
    there = soft(np.float32(area(colour, points)), blur)[..., None]; return colour * (1 - there) + over * there


def drawn(colour, line, wide=2, ink=(0, 0, 0), firm=0.9):
    mark = cv2.polylines(np.zeros((*colour.shape[:2], 1), np.uint8), [np.round(np.float32(line) * 16).astype(np.int32)], False, 255, wide, cv2.LINE_AA, 4); there = soft(np.float32(mark[..., 0]) / 255, 0.5)[..., None] * firm
    return colour * (1 - there) + np.float32(ink) * there


def field():
    colour = without(painting('field-wide-behind'), SMEAR); there = soft(np.float32(area(colour, STUMP)), 0.6)[..., None]
    yield 'field-wide-behind', colour * (1 - there) + np.roll(colour, MEADOW, 1) * there


def ford():
    colour = painting('place-forest')
    (x0, y0, x1, y1), (left, top, wide, high) = POOL, cv2.boundingRect(np.float32(FORD)); left, top, wide, high = left - 6, top - 6, wide + 12, high + 12; water = np.zeros_like(colour)
    water[top:top + high, left:left + wide] = cv2.resize(colour[y0:y1, x0:x1], (wide, high), interpolation=cv2.INTER_CUBIC) + median(colour, BESIDE) - median(colour, POOL)
    stone = median(colour, STONE); yield 'place-forest', drawn(laid(laid(colour, FORD + FOOT[::-1], water, 1.2), FOOT + CRACK[::-1], np.full_like(colour, stone), 0.7), FOOT)


def pool():
    colour = painting('place-snow'); bank = np.full_like(colour, median(colour, BANK['of'])); wide, (x, y), (to_x, to_y) = SPLASH['wide'], *SPLASH['at']
    foot = cv2.warpAffine(colour, np.float32([[wide, 0, to_x - x * wide], [0, wide, to_y - y * wide]]), colour.shape[1::-1], flags=cv2.INTER_CUBIC)
    way = np.float32(cv2.inpaint(np.uint8(colour * 255 + 0.5), area(colour, WAY['gap']), 7, cv2.INPAINT_TELEA)) / 255; done = laid(colour, WAY['is'], way, 0.8)
    for points in BANK['is']: done = laid(done, points, bank, 0.7)
    done = laid(done, SPLASH['is'], foot, 1.1)
    for line in WAY['edges']: done = drawn(done, line, 1, WAY['ink'], 0.8)
    for line in BANK['edges']: done = drawn(done, line, 2, (0.03, 0.08, 0.12))
    yield 'place-snow', done


def cactus():
    behind, near, form, whole = painting('desert-behind'), painting('desert-near'), painting('desert-near-shape'), painting('encounter-desert', folder=''); book = json.loads(before('deep/desert.json'))
    for points, blur in ON_SAND: there = soft(np.float32(area(behind, points)), blur)[..., None]; behind = behind * (1 - there) + whole * there
    for points in NOT_CACTUS: near[..., 3] *= 1 - soft(np.float32(area(behind, points)), 0.6)
    foot = soft(np.float32(area(behind, TRUNK)), 0.6); near[foot > 0.02, :3] = whole[foot > 0.02]; near[..., 3] = np.maximum(near[..., 3], foot)
    half = [round(one / 2) for one in (TRUNK[0][1], TRUNK[2][1])]; form[half[0]:half[1] + 6, 122:150] = form[half[0], 122:150]  # half as large as the painting
    net = np.frombuffer(base64.b64decode(book['near']), np.uint8).reshape(book['rows'] + 1, -1).copy(); net[net == DUNE['was']] = DUNE['now']; net[DUNE['row'], DUNE['columns']] = DUNE['foot']; book['near'] = base64.b64encode(net.tobytes()).decode()
    yield from {'desert-behind': behind, 'desert-near': near, 'desert-near-shape': form, 'desert.json': json.dumps(book)}.items()


def grounded():
    behind, near, whole = painting('fire-behind'), painting('fire-near'), painting('encounter-fire', folder=''); there = np.uint8(near[..., 3] > 0.5)
    _, pieces = cv2.connectedComponents(np.uint8(near[..., 3] > 0.02)); loose = pieces == pieces[LOOSE_STONE[1], LOOSE_STONE[0]]; near[loose, 3] = 0; there[loose] = 0
    sides = np.maximum.reduce([soft(np.float32(area(behind, one)), 7) for one in SIDES]) * (1 - soft(np.float32(cv2.erode(there, np.ones((17, 17), np.uint8))), 2))
    yield 'fire-behind', behind * (1 - sides[..., None]) + whole * sides[..., None]
    yield 'fire-near', near


def walls():
    for land in ('cave', 'desert'): yield f'adventure/ground-{land}-wall', without(painting(f'ground-{land}-wall', folder='adventure/'), SCRIBBLES)


def layers(place, spots=(), cut=lambda near: near):
    behind, near = without(painting(f'{place}-behind'), spots), cut(painting(f'{place}-near')); there = near[..., 3:]
    laid = np.dstack([near[..., :3] * there, there]); seen = behind * (1 - there) + laid[..., :3]
    yield f'{place}-behind', smoothed(behind, behind)
    done = smoothed(laid, seen); yield f'{place}-near', np.dstack([done[..., :3] / np.maximum(done[..., 3:], 1 / 255), done[..., 3:]])



def ice():
    if not WHOLE: sys.exit('ice-wide needs the painting it was cut from: --whole=<folder with ice-wide.png>')
    whole = np.asarray(Image.open(WHOLE / 'ice-wide.png').convert('RGB')).astype(np.float32) / 255; whole = smoothed(whole, whole); behind, near = dict(layers('ice-wide', LOOSE)).values()
    near[..., :3] = without(near[..., :3], NAMES); behind, near = shut(behind, near, whole, left=(near.shape[1] - whole.shape[1]) // 2)
    yield 'ice-wide-behind', behind
    yield 'ice-wide-near', near


def shut(behind, near, whole, left):
    """Where the front layer ends on the ground its edge is half there, and what was filled in under it and beside it showed as a pale band. There both have what was
    painted there before it was cut into layers (whole: that painting; left: the column it begins at), in the tone of what lies around. SNOW goes over to the ground."""
    snow = np.float32(area(near, SNOW)); there = near[..., 3] * (1 - soft(snow, 0.8)); _, parts = cv2.connectedComponents(np.uint8(there < 0.5)); ground = np.uint8(parts == parts[-4, parts.shape[1] // 2])
    inward = cv2.distanceTransform(1 - ground, cv2.DIST_L2, 5) - cv2.distanceTransform(ground, cv2.DIST_L2, 5)  # px from the rim, less than 0 on the open ground
    painted = np.zeros_like(behind); painted[:, left:left + whole.shape[1]] = whole; has = np.zeros(there.shape, np.float32); has[RIM['top']:, left + 30:left + whole.shape[1] - 30] = 1
    seen = near[..., :3] * near[..., 3:] + behind * (1 - near[..., 3:]); beside = has * (np.abs(inward) > RIM['tone']) * (1 - wider(snow, RIM['beside'])); toned, share = painted.copy(), np.zeros(there.shape, np.float32)
    for px in (20, 45, 90):  # from near by where there is something near by
        weight = soft(beside, px); more = np.clip(weight * 6, 0, 1) * (1 - share); toned += soft((seen - painted) * beside[..., None], px) / np.maximum(weight, 1e-4)[..., None] * more[..., None]; share += more
    has = soft(has, 6); rim = lambda *stops: np.interp(inward, stops, (0, 1, 1, 0))
    under = np.maximum(rim(*RIM['behind']), soft(wider(snow, RIM['beside']), 3) * (inward < 0)) * has
    return behind + (toned - behind) * under[..., None], np.dstack([near[..., :3] + (toned - near[..., :3]) * (rim(*RIM['near']) * has)[..., None], there])


PLACES = {'cave-walls': walls, 'desert': cactus, 'fire': grounded, 'mountain-wide': mountains, 'desert-wide': desert, 'town-wide': town, 'fire-wide': lambda: [('fire-wide-behind', clear_sky(painting('fire-wide-behind')))], 'field-wide': field, 'place-forest': ford, 'place-snow': pool, 'ice-wide': ice, 'water-wide': lambda: layers('water-wide', cut=without_water)}


def write(places, asked):
    folder = next((Path(one) for one in asked if Path(one).is_dir()), None); only = [one for one in asked if not Path(one).is_dir()]; sums = json.loads(NOTES.read_text())
    for place in only or places:
        for name, values in places[place]():
            if isinstance(values, str):
                if not folder: (ART / f'deep/{name}').write_text(values, newline='\n')
                continue
            picture = Image.fromarray((values.clip(0, 1) * 255).round().astype(np.uint8))
            if folder: picture.save(folder / f'{Path(name).name}.png', compress_level=1); continue
            key = name if '/' in name else f'deep/{name}'; file = ART / f'{key}.webp'; picture.save(file, quality=QUALITY.get(name, 84), method=6); sums.update({one: hashlib.sha1(file.read_bytes()).hexdigest() for one in (key,) if one in sums}); print(name, file.stat().st_size)
    if not folder: NOTES.write_text(json.dumps(sums, indent=1) + '\n', newline='\n')


if __name__ == '__main__': write(PLACES, [one for one in sys.argv[1:] if not one.startswith('--')])
