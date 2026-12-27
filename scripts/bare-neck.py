"""Takes the pearl necklace off Perlenauge, in all its paintings: what lay behind the pearls becomes skin, throat, wing or nothing, mixed smoothly from what is
painted round it, and the outlines they hid are drawn on. By hand for every painting, in px of its sheet: pearls (x, y, radius), shade: how far below them their shadow
lies, glints: bright rests beside them, areas (the first that holds a spot says what it is; all else is skin), lines with how thick they are.

Once only, on paintings with pearls:  python scripts/bare-neck.py --write     | python scripts/bare-neck.py <folder for a preview>
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART, UP, INK = Path('public/art/dragons'), 4, (14, 6, 12)
STAND = dict(pearls=[(231, 219, 9), (230, 226, 8), (238, 233.5, 9), (250, 242.5, 9), (261, 250.5, 9.5), (277, 256.5, 10), (294, 259, 10), (307.5, 256, 9.5), (313, 250, 9), (313, 242, 8), (310.5, 235.5, 6.5)], glints=[(268, 243, 4), (276, 245, 5), (290, 247.5, 6), (302, 246, 4)], shade=6, thick=2.3, areas=[
    ('clear', [(305.8, 225), (306, 247), (307.5, 257), (310.5, 267), (313.5, 278), (335, 278), (335, 225)]), ('clear', [(219, 205), (234, 205), (237, 213), (237, 219), (235, 228), (229, 236), (221, 220)]),
    ('wing', [(205, 200), (221, 220), (229, 236), (222, 243), (205, 243)]), ('throat', [(275.5, 226), (270, 246), (266, 258), (262.5, 270), (261, 285), (316, 285), (306, 225)])],
    lines=[[(305.7, 227.5), (305.8, 237), (306, 247), (307.5, 257), (310.5, 267), (312.5, 274)], [(234, 206), (236.8, 212), (237, 219), (235, 228), (229, 236)], [(219.5, 216), (224, 227), (229, 236)], [(229, 236), (224, 240.5), (219.5, 242.5)]])
SHEET = {
    'stand': (0, 0, STAND), 'blink': (448, 0, STAND),
    'sit': (0, 0, dict(pearls=[(1126, 274, 10.5), (1128, 280, 8), (1135, 287, 8.5), (1147.5, 297, 9.5), (1162.5, 306.5, 9.5), (1179, 312, 9.5), (1189, 310.5, 9), (1194.5, 305, 8), (1193.5, 298, 7)], glints=[], shade=6, thick=2.3, areas=[
        ('clear', [(1191.8, 286), (1190, 296), (1188.3, 303), (1189, 310), (1195, 318.5), (1200, 329), (1220, 329), (1220, 286)]), ('clear', [(1106, 256), (1129, 256), (1133.3, 266), (1132, 276), (1128, 280), (1121.5, 282)]),
        ('wing', [(1095, 250), (1106, 256), (1121.5, 282), (1113, 287), (1095, 290)]), ('throat', [(1168.5, 284), (1164, 299), (1160, 310), (1158, 320), (1160, 337), (1195, 337), (1192, 320), (1189, 311), (1188, 303), (1192, 287)])],
        lines=[[(1191.8, 289), (1190, 296), (1188.3, 303), (1188.5, 311), (1191, 319), (1193, 328)], [(1189, 310), (1195, 318.5), (1198.5, 326)], [(1131.5, 261), (1133.3, 267), (1132, 276), (1128, 280), (1121.5, 282)], [(1114, 270.3), (1118, 276.6), (1121.5, 282)], [(1121.5, 282), (1114, 285)]])),
    'hungry': (0, 0, dict(pearls=[(693, 710, 9.5), (697.5, 718, 8.5), (708, 726.5, 9), (719.5, 735, 8.5), (730.5, 740, 8.5), (745, 745, 9), (760, 746.5, 9), (769, 742.5, 9), (770, 732, 9), (768.5, 724, 6.5)], glints=[(730, 731, 5), (739, 732, 5), (751, 734, 6), (760, 732.5, 4)], shade=6, thick=2.3, areas=[
        ('clear', [(766, 710), (766.2, 733), (767, 743.5), (773, 746.5), (779, 751), (800, 760), (800, 710)]), ('clear', [(672, 692), (693, 692), (698, 703), (698.2, 711), (696, 718), (690, 723.3)]),
        ('wing', [(660, 688), (672, 692), (690, 723.3), (684, 729), (660, 729)]), ('throat', [(740.5, 713), (737, 730), (734, 742), (731, 753), (729, 768), (773, 768), (769.5, 753), (767, 744), (766, 732), (766, 712)])],
        lines=[[(766, 712.5), (766, 722), (766.2, 733), (767.5, 744), (770, 754), (771.7, 762)], [(767, 743.5), (773, 746.5), (779, 751)], [(694.5, 696.5), (697.8, 703), (698.2, 711), (696, 718), (690, 723.3)], [(682.6, 708.8), (686.3, 716.6), (690, 723.3)], [(690, 723.3), (683.5, 728.5)]])),
    'sleep': (0, 0, dict(pearls=[(280, 775.5, 9), (272, 788, 9), (270, 803, 9), (275.5, 818, 9)], glints=[(243, 731.5, 2.5), (245.5, 735.5, 2), (260, 822.5, 2), (266, 823.5, 2.5), (283, 827.5, 2), (288, 829, 2)], shade=0, thick=2.2, areas=[
        ('clear', [(238, 722), (241, 731), (246, 738), (250, 738), (250, 722)]), ('horn', [(262, 757), (266, 765), (272, 771), (276.5, 774), (281, 774), (286, 769.5), (296, 757)]),
        ('paw', [(250, 818.6), (257, 818.8), (268, 820.7), (276, 822), (283, 823.7), (292.5, 827.4), (300, 831), (300, 845), (250, 845)])],
        lines=[[(265, 764.5), (271.5, 771), (276.5, 774), (281, 774), (286, 769.5), (291, 763)], [(257, 818.8), (268, 820.7), (276, 822), (283, 823.7), (292.5, 827.4)], [(238, 728), (242, 733.5), (246.5, 738)]])),
}
FRONT = dict(pearls=[(142, 149.5, 5.5), (142, 157, 6), (147, 163, 7), (155.5, 166.5, 8), (165.5, 166.5, 8), (174, 163.5, 7), (179, 157, 6.5), (180.5, 152, 5.5), (179.5, 147.5, 4.5)], glints=[(154, 157.5, 2.5), (161, 158.5, 2.5), (169, 157, 2.5)], shade=3, thick=1.5, areas=[
    ('wing', [(125, 135), (144, 141), (145, 148), (143.8, 152), (139, 155.3), (125, 163)]), ('wing', [(176.5, 141), (177, 149), (179.5, 151.8), (186, 154.3), (200, 161), (200, 135)]),
    ('throat', [(150.5, 145), (149, 158), (145, 168), (141.5, 176), (137, 190), (188, 190), (181.5, 173), (178, 166), (175, 158), (174.5, 145)])],
    lines=[[(144.7, 143.5), (145, 148), (143.8, 152), (139, 154.9), (134, 157.3)], [(176.5, 142.5), (177, 149), (179.5, 151.8), (187, 154.6)]])
TURNS = {
    'front': (0, 0, FRONT), 'frontShut': (960, 0, FRONT),
    'halfBack': (0, 0, dict(pearls=[(458, 122, 6), (465.5, 122.5, 6.5), (476, 122, 6.5), (495, 120, 6)], glints=[], shade=0, thick=1.5, areas=[
        ('clear', [(501.5, 104), (499, 109), (491.5, 118), (503, 123), (515, 123), (515, 104)]), ('wing', [(450, 115.8), (455, 117), (457, 120.5), (460, 125), (465, 127.8), (471, 128.7), (477, 127.5), (480.5, 123), (480.5, 118.5), (483, 116), (492, 118.5), (503, 123), (503, 135), (450, 135)])],
        lines=[[(450, 115.6), (455, 117), (457, 120.5), (460, 125), (465, 127.8), (471, 128.7), (477, 127.5), (480.5, 123), (480.8, 118.5), (483, 116.2), (487, 116.6), (496, 119.6), (503, 123)], [(500, 107), (497, 112), (492, 118)]])),
    'back': (0, 0, dict(pearls=[(775, 124.5, 6), (783, 124.5, 7), (793, 125.5, 7), (804, 125, 7), (815, 124.5, 7), (822, 124, 6.5), (828, 124.5, 5.5)], glints=[], shade=0, thick=1.5, areas=[
        ('wing', [(757, 118), (766, 124.3), (775, 128), (788, 130.6), (800, 131.3), (812, 130.4), (822, 128), (832, 124), (845, 116), (845, 140), (757, 140)]), ('clear', [(768, 100), (778, 117), (780.5, 122), (781.5, 130), (750, 130), (750, 100)]), ('clear', [(834, 100), (825.5, 117), (822.8, 122), (822, 129), (850, 129), (850, 100)])],
        lines=[[(765, 123.6), (775, 128), (788, 130.6), (800, 131.3), (812, 130.4), (822, 128), (832, 124), (838, 120.3)], [(777, 115), (780.3, 121), (781.5, 129)], [(827, 115.5), (823.5, 121), (822.2, 128)]])),
}
RIG = {'rig': (0, 0, dict(pearls=[(219, 214, 11), (221, 225, 10), (230.5, 240, 12.5), (246.5, 252, 12.5), (261, 263, 13), (283, 271.5, 13.5), (306, 275, 13.5), (324, 272.5, 13), (332, 264, 13), (332, 251, 11), (328, 242.5, 8.5)], glints=[(266, 251, 6), (276, 254, 5), (289, 258, 7), (297, 264, 4), (305, 260, 7), (317, 256, 5)], shade=7, thick=3.0, areas=[
    ('clear', [(323, 229), (323.5, 245), (324.3, 257), (325.6, 270), (329.3, 284), (333.5, 302), (360, 302), (360, 229)]), ('clear', [(200, 200), (225.5, 200), (229.5, 213), (229.3, 224), (225.5, 233.5), (216, 241), (200, 252)]),
    ('throat', [(279.5, 230), (274, 252), (270, 266), (265, 280), (259, 302), (336, 302), (331, 286), (325, 270), (324, 257), (323, 229)])],
    lines=[[(323, 231), (323.5, 245), (324.3, 257), (325.6, 270), (329.3, 284), (332, 295)], [(226.2, 204), (229.3, 213), (229.3, 224), (225.5, 233.5), (216, 241), (211, 245)]]))}
FILES = {'perlenauge.webp': SHEET, 'turns/perlenauge.webp': TURNS, 'rig/perlenauge.webp': RIG}


def filled(colour, known):
    """Every hole takes the soft mean of what lies round it: small steps first, wider ones where nothing was near."""
    out, sure = np.zeros_like(colour), np.zeros(known.shape, np.float32)
    for reach in (3, 6, 12, 24, 48):
        weight = cv2.GaussianBlur(known.astype(np.float32), (0, 0), reach)
        mean = cv2.GaussianBlur(colour * known[..., None], (0, 0), reach) / np.maximum(weight, 1e-5)[..., None]
        take = np.clip(weight * 6, 0, 1) * (1 - sure)
        out += mean * take[..., None]; sure += take
    return out / np.maximum(sure, 1e-5)[..., None]


def bent(points, steps=10):
    """A soft line through all of them."""
    p = np.array([points[0], *points, points[-1]], np.float32); t = np.linspace(0, 1, steps, endpoint=False)[:, None]
    parts = [0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:])]
    return np.concatenate([*parts, p[-1:]])


def bare(sheet, dx, dy, pearls, glints, shade, thick, areas, lines):
    spots = pearls + glints
    x0, y0, x1, y1 = (int(v) for v in (min(p[0] for p in spots) - 34, min(p[1] for p in spots) - 30, max(p[0] for p in spots) + 34, max(p[1] for p in spots) + 34))
    here = sheet[y0 + dy:y1 + dy, x0 + dx:x1 + dx]; high, wide = here.shape[:2]
    big = cv2.resize(here, (wide * UP, high * UP), interpolation=cv2.INTER_CUBIC); alpha = np.clip(big[..., 3], 0, 1); colour = np.clip(big[..., :3] / np.maximum(alpha, 1e-3)[..., None], 0, 1)
    at = lambda points: np.round((np.array(points, np.float32) - (x0, y0) + 0.5) * UP * 16).astype(np.int32)
    gone = np.zeros(alpha.shape, np.uint8)
    for x, y, r, lows in [*((*p, (0, shade / 2, shade)) for p in pearls), *((*p, (0,)) for p in glints)]:
        for low in lows: cv2.circle(gone, tuple(int(v) for v in at([(x, y + low)])[0]), int((r + 1.4) * UP * 16), 255, -1, cv2.LINE_AA, 4)
    kind, names = np.zeros(alpha.shape, np.uint8), ['skin']
    for name, points in reversed(areas):
        if name not in names: names.append(name)
        cv2.fillPoly(kind, [at(points)], names.index(name), cv2.LINE_8, 4)
    dark = cv2.dilate((colour.max(-1) < 0.3).astype(np.uint8), np.ones((3 * UP, 3 * UP), np.uint8)) > 0
    new, there = np.zeros_like(colour), np.zeros_like(alpha)
    for i, name in enumerate(names):
        inside = kind == i
        if name == 'clear' or not inside.any(): continue
        close = cv2.dilate((inside & (gone > 0)).astype(np.uint8), np.ones((25 * UP, 25 * UP), np.uint8)) > 0
        known = (cv2.erode(inside.astype(np.uint8), np.ones((3 * UP, 3 * UP), np.uint8)) > 0) & close & (gone < 8) & (alpha > 0.95) & ~dark
        if known.any(): new[inside] = filled(colour, known)[inside]
        there[inside] = 1
    ink = np.zeros(alpha.shape, np.uint8)
    for points in lines: cv2.polylines(ink, [at(bent(points))], False, 255, max(1, round(thick * UP)), cv2.LINE_AA, 4)
    ink = cv2.GaussianBlur(ink.astype(np.float32) / 255, (0, 0), 0.35 * UP); much = cv2.GaussianBlur(gone.astype(np.float32) / 255, (0, 0), 0.5 * UP)
    soft = cv2.GaussianBlur(np.dstack([new * there[..., None], there]), (0, 0), 0.45 * UP)
    old = np.dstack([colour * alpha[..., None], alpha])
    out = old * (1 - much[..., None]) + soft * much[..., None]
    drawn = ink * np.clip(cv2.GaussianBlur(much, (0, 0), 1.2 * UP) * 4, 0, 1)
    out = out * (1 - drawn[..., None]) + np.array([*(v / 255 for v in INK), 1], np.float32) * drawn[..., None]
    changed = cv2.resize(np.maximum(much, drawn), (wide, high), interpolation=cv2.INTER_AREA)[..., None] > 0.004
    here[...] = np.where(changed, cv2.resize(out, (wide, high), interpolation=cv2.INTER_AREA), here)


if __name__ == '__main__':
    write = sys.argv[1] == '--write'
    for file, cells in FILES.items():
        rgba = np.asarray(Image.open(ART / file).convert('RGBA'), np.float32) / 255
        sheet = np.dstack([rgba[..., :3] * rgba[..., 3:], rgba[..., 3]])
        for dx, dy, how in cells.values(): bare(sheet, dx, dy, **how)
        alpha = np.clip(sheet[..., 3:], 0, 1); done = Image.fromarray((np.dstack([np.clip(sheet[..., :3] / np.maximum(alpha, 1e-3), 0, 1), alpha]) * 255 + 0.5).astype(np.uint8))
        target = ART / file if write else Path(sys.argv[1]) / file.replace('/', '-')
        done.save(target, quality=92, method=6) if write else done.save(target.with_suffix('.png'))
