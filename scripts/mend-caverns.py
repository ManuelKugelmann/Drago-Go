"""Mends flaws in the wide cavern paintings (public/art/deep/cave-*-wide), each at its place only; nets and shapes for the light stay as they are:
  mountain  four crystals ended in a straight cut before the rock: stones and moss lie around their feet now
  water     the large fall hung like a cloth with a round hem: it falls on, breaks on the rock and runs into the pool
  desert    a scribble on the right wall, a white splinter at the lower edge
  ice       a scribble in the snow; its lines had stairs, they are smoothed along their own way

  python scripts/mend-caverns.py [folder] [cavern …]     as mend-paintings.py, from the same commit
"""
import sys
from importlib import import_module

import cv2
import numpy as np

mend = import_module('mend-paintings'); area, drawn, painting, soft, without = mend.area, mend.drawn, mend.painting, mend.soft, mend.without

INK = (0.1, 0.11, 0.16)
FEET = (  # rocks around the foot of every crystal, from behind to in front: middle, half width, half height; light: from which side it comes
    dict(light=1, stones=((704, 418, 27, 26), (648, 424, 32, 27))),
    dict(light=1, stones=((722, 646, 20, 21), (690, 652, 27, 24))),
    dict(light=-1, stones=((1385, 611, 27, 28), (1322, 614, 25, 31), (1354, 619, 24, 25))),
    dict(light=-1, stones=((1448, 818, 33, 27), (1362, 836, 26, 25), (1405, 834, 33, 26))),
)
TUFT = (1294, 812, 1352, 862)  # the moss at the foot of the fifth crystal
MOSS = ((676, 408, 0.72, True), (706, 636, 0.62, False), (1338, 600, 0.86, True), (1428, 812, 0.84, False), (1372, 818, 0.5, True))  # where more of it grows: middle, size, turned round
FALL = dict(left=((60, 1150), (110, 1157), (200, 1171), (280, 1183), (400, 1200), (500, 1217), (600, 1232), (700, 1243), (800, 1250), (880, 1253)), right=((60, 1285), (300, 1330), (560, 1368), (880, 1400)))  # its edges: row, column
WATER = ((1168, 200), (1183, 280), (1200, 400), (1217, 500), (1232, 600), (1243, 700), (1250, 800), (1252, 868), (1268, 868), (1265, 760), (1270, 728), (1280, 700), (1288, 676), (1304, 658), (1316, 652), (1329, 650), (1328, 614), (1332, 598), (1343, 577), (1346, 562), (1359, 552), (1362, 521), (1360, 496), (1354, 478), (1341, 419), (1351, 362), (1343, 306), (1322, 240), (1318, 200))  # where it is seen: rock, moss and coral stand before it
DENSER = ((0, 0), (250, 0), (430, 0.35), (520, 0.8), (600, 0.93), (900, 0.93))  # row, and how much of what lies behind it is hidden there
HEM = ((1222, 530), (1228, 546), (1239, 566), (1262, 592), (1294, 622), (1330, 646)); THIN = (((1229, 566), (1241, 700), (1249, 800), (1251, 868)), ((1233, 572), (1248, 720), (1254, 800), (1255, 868)), ((1242, 580), (1251, 680), (1259, 800), (1260, 866)))  # the seam of the cloth, and the threads below it
BREAKS = (((1262, 700), (1276, 690), (1290, 668), (1306, 655), (1320, 650), (1331, 648)), 13), (((1240, 868), (1254, 872), (1270, 866)), 9)  # where it breaks on the rock, and where it meets the pool; how high the spray stands
BANK = ((1316, 653), (1304, 659), (1288, 677), (1280, 701), (1270, 729), (1265, 761), (1267, 800))  # outline of the rock in front of it
DEEP, LIGHT, FOAM = np.float32(((0.6, 0.72, 0.68), (0.9, 0.96, 0.91), (0.95, 0.98, 0.95)))
SCRATCHES = (((1789, 876), (1797, 876), (1819, 908), (1813, 915)), (1794, 860, 1836, 960)), (((1795, 884), (1803, 886), (1808, 941), (1799, 943)), (1794, 860, 1836, 960)), (((624, 1322), (658, 1322), (658, 1344), (624, 1344)), (590, 1290, 690, 1344))  # a scribble on the right wall, a white splinter at the lower edge
IN_SNOW = (((834, 1284), (980, 1290), (980, 1328), (834, 1324)), (800, 1262, 1010, 1344)),  # lines that mean nothing


def both(cavern, change):
    """change: of the whole picture; every layer takes over what it shows of it."""
    behind, near = painting(f'{cavern}-behind'), painting(f'{cavern}-near'); there = near[..., 3:]; seen = behind * (1 - there) + near[..., :3] * there; new = change(seen)
    moved = soft(np.float32(np.abs(new - seen).max(2) > 0.004), 1)[..., None]; same = np.clip(1.6 - soft(np.abs(behind - seen).mean(2), 3) * 30, 0, 1)[..., None]
    yield f'{cavern}-behind', behind + (new - seen) * same
    yield f'{cavern}-near', np.dstack([near[..., :3] + (new - near[..., :3]) * np.clip(moved * 2, 0, 1), there])


def stone(colour, x, y, wide, high, light, rng):
    """One stone that sits in the rock: broken corners, light from above and from the opening, below it runs out into the rock."""
    turn = np.arange(8) / 8 * 2 * np.pi + rng.uniform(0, 0.7) + rng.uniform(-0.26, 0.26, 8); far = rng.uniform(0.78, 1.12, 8); shape = np.stack([x + wide * far * np.cos(turn), y + high * far * np.sin(turn)], 1)
    shape = np.stack([shape * 0.9 + np.roll(shape, -1, 0) * 0.1, shape * 0.1 + np.roll(shape, -1, 0) * 0.9], 1).reshape(-1, 2); left, top, right, bottom = x - 2 * wide, y - 2 * high, x + 2 * wide, y + 3 * high
    here = np.s_[top:bottom, left:right]; ys, xs = np.mgrid[top:bottom, left:right].astype(np.float32); part = colour[here]; tone = np.median(colour[y + high:y + 3 * high, x - wide // 2:x + wide // 2].reshape(-1, 3), 0)
    there = soft(np.float32(area(part, shape - (left, top))), 0.6); down = np.clip((y + high * 0.75 - ys) / (high * 0.9), 0, 1); lit = light * (xs - x) / wide * 0.7 - (ys - y) / high + 0.25 * soft(rng.standard_normal(xs.shape).astype(np.float32), 3) * 6
    body = tone * (0.74 + 0.34 * np.clip(lit * 2.2 + 0.3, 0, 1) + 0.16 * np.clip(lit * 3 - 2.1, 0, 1))[..., None]; around = np.clip(soft(np.float32(area(part, shape - (left, top + 2))), 3.5) * 1.2 - there, 0, 1)
    part = part * (1 - 0.35 * around * down)[..., None]; part = part + (body - part) * (there * down)[..., None]; line = cv2.polylines(np.zeros(xs.shape, np.uint8), [np.round((shape - (left, top)) * 16).astype(np.int32)], True, 255, 1, cv2.LINE_AA, 4)
    ink = np.float32(line)[..., None] / 255 * (0.68 * down)[..., None]; colour[here] = part * (1 - ink) + np.float32(INK) * ink


def moss(colour, tuft, x, y, size, turned):
    tuft = tuft[:, ::-1] if turned else tuft; tuft = cv2.resize(tuft, None, fx=size, fy=size, interpolation=cv2.INTER_AREA); high, wide = tuft.shape[:2]
    into = np.s_[y - high // 2:y - high // 2 + high, x - wide // 2:x - wide // 2 + wide]; shade = np.clip(colour[into].mean() / 0.5, 0.5, 1); colour[into] = colour[into] * (1 - tuft[..., 3:]) + tuft[..., :3] * shade * tuft[..., 3:]


def cut_tuft(colour):
    x0, y0, x1, y1 = TUFT; cut = colour[y0:y1, x0:x1]; green = np.uint8((cut[..., 1] - cut[..., 2] > 0.13) & (cut[..., 1] > 0.4)); green = cv2.morphologyEx(green, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    blades = np.uint8(cut.mean(2) < 0.36) & cv2.dilate(green, np.ones((9, 9), np.uint8)); return np.dstack([cut, soft(np.float32(green | blades), 0.6)])


def crystals(colour):
    tuft, colour = cut_tuft(colour).copy(), colour.copy(); rng = np.random.default_rng(7)
    for foot in FEET:
        for one in foot['stones']: stone(colour, *one, foot['light'], rng)
    for one in MOSS: moss(colour, tuft, *one)
    return colour


def noise(rng, count, px): one = cv2.GaussianBlur(rng.standard_normal((1, count + 200)).astype(np.float32), (0, 0), px)[0, 100:-100]; return one / one.std()


def falls_on(colour):
    """The lower half of the large fall: straight threads that hide what is behind them, spray where they break."""
    high, wide = colour.shape[:2]; rows, rng = np.arange(high, dtype=np.float32)[:, None], np.random.default_rng(5); xs = np.arange(wide, dtype=np.float32)[None]
    left, right = (np.interp(rows, *zip(*FALL[side])).astype(np.float32) for side in ('left', 'right')); across = np.clip((xs - left) / (right - left), 0, 1)
    thread = 0.5 + 0.17 * noise(rng, 600, 26) + 0.13 * noise(rng, 600, 8) + 0.06 * noise(rng, 600, 3); thread = np.maximum(thread, 1.1 * np.exp(-(np.arange(600) / 13) ** 2)); body = cv2.remap(np.float32(thread)[None], across * 599, np.zeros_like(across), cv2.INTER_LINEAR)
    body += 0.1 * cv2.resize(rng.standard_normal((14, 90)).astype(np.float32), (wide, high), interpolation=cv2.INTER_CUBIC)  # it is not the same all the way down
    seam = np.zeros((high, wide), np.uint8); cv2.polylines(seam, [np.int32(HEM)], False, 1, 15); [cv2.polylines(seam, [np.int32(one)], False, 1, 6) for one in THIN]
    done = mend.filled(colour, seam, cv2.dilate(seam, np.ones((41, 41), np.uint8)) & (1 - cv2.dilate(seam, np.ones((5, 5), np.uint8))))
    much = soft(np.float32(area(colour, WATER)), 1) * np.interp(rows, *zip(*DENSER)) * np.clip(0.72 + 0.5 * body, 0, 1); done = done + (DEEP + (LIGHT - DEEP) * np.clip(body, 0, 1.1)[..., None] - done) * much[..., None]
    done = drawn(done, BANK, 1, (0.2, 0.19, 0.17), 0.8)
    for line, up in BREAKS:
        line = np.float32(line); ends = line[0][0], line[-1][0]; at = np.interp(xs[0], line[:, 0], line[:, 1]).astype(np.float32)[None]; within = np.clip(np.minimum(xs - ends[0], ends[1] - xs) / 10 + 0.4, 0, 1)
        lumps = soft(rng.standard_normal((high, wide)).astype(np.float32), up / 3); mist = np.clip(1 - np.abs(rows - at + up * 0.4) / up + 0.3 * lumps / lumps.std(), 0, 1) * within; done += (FOAM - done) * (0.85 * soft(np.float32(mist), 1.6))[..., None]
        drops = np.zeros((high, wide), np.uint8)
        for _ in range(16): x = rng.uniform(*ends); cv2.circle(drops, (int(x * 16), int((np.interp(x, line[:, 0], line[:, 1]) - rng.gamma(2.2, up / 2)) * 16)), int(rng.uniform(0.9, 1.7) * 16), 255, -1, cv2.LINE_AA, 4)
        done += (FOAM - done) * (soft(np.float32(drops) / 255, 0.6) * 0.8)[..., None]
    return done


CAVERNS = {'mountain': lambda: both('cave-mountain-wide', crystals), 'water': lambda: both('cave-water-wide', falls_on), 'desert': lambda: both('cave-desert-wide', lambda colour: without(colour, SCRATCHES)), 'ice': lambda: mend.layers('cave-ice-wide', IN_SNOW)}

if __name__ == '__main__': mend.write(CAVERNS, sys.argv[1:])
