"""The den of "Drachen-Paare" with its floor free for the field of stones, upright and for wide windows, out of our own painting of it (light_den.py):
its boards are laid anew side by side, its cushions, nests, lanterns and toys stand around them.

  python scripts/build-den.py [folder]      writes public/art/game-pairs.webp and game-pairs-wide.webp and notes them for one-tone.py, or only into the folder
"""
import hashlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from light_den import ART, HERE, den
from tone import to_lab, to_rgb

# what is cut out of the painting: outline in px. found: its edge is looked for near the outline; loose: (middle, half axes) of a nest: outside of them only straws, no floor
FOUND = {
    'pink': [(226, 118), (244, 122), (300, 247), (345, 296), (340, 306), (262, 340), (232, 362), (160, 452), (146, 455), (116, 386), (34, 302), (30, 284), (118, 208)],
    'grey': [(40, 328), (56, 340), (112, 420), (139, 456), (128, 474), (74, 608), (60, 612), (0, 548), (0, 390)],
    'green': [(290, 46), (400, 48), (538, 74), (528, 110), (508, 160), (478, 200), (458, 214), (450, 254), (420, 246), (300, 250), (288, 230), (298, 160)],
    'pale': [(64, 920), (80, 930), (106, 978), (166, 1036), (192, 1062), (230, 1092), (222, 1110), (186, 1112), (140, 1150), (106, 1232), (90, 1234), (0, 1140), (0, 992)],
}
DRAWN = {
    'lantern': [(700, 364), (712, 357), (726, 355), (740, 357), (751, 363), (759, 376), (760, 394), (756, 412), (757, 440), (752, 460), (745, 478), (738, 481), (724, 481), (723, 493), (714, 506), (700, 514), (682, 517), (664, 514), (650, 505), (641, 490), (638, 472), (641, 452), (650, 438), (662, 432), (660, 426), (650, 418), (651, 411), (664, 394), (684, 372)],
    'lamp': [(30, 708), (40, 709), (50, 703), (60, 700), (65, 706), (72, 722), (78, 728), (90, 733), (102, 745), (110, 760), (112, 778), (108, 796), (98, 809), (84, 818), (64, 821), (44, 817), (30, 808), (22, 795), (20, 778), (14, 766), (6, 756), (7, 748), (13, 742), (12, 732), (16, 718)],
    'teddy': [(511, 1168), (509, 1155), (515, 1149), (525, 1149), (534, 1155), (536, 1168), (541, 1180), (547, 1192), (548, 1199), (556, 1203), (561, 1211), (557, 1219), (548, 1220), (543, 1215), (536, 1225), (527, 1231), (535, 1240), (538, 1252), (533, 1262), (522, 1266), (512, 1258), (507, 1242), (505, 1231), (494, 1222), (487, 1212), (478, 1216), (466, 1216), (458, 1209), (455, 1199), (459, 1188), (469, 1184), (480, 1187), (487, 1194), (491, 1182), (500, 1172)],
    'roof': [(0, 0), (768, 0), (768, 259), (728, 210), (665, 140), (609, 56), (532, 77), (427, 49), (287, 46), (175, 78), (168, 70), (84, 175), (42, 231), (0, 280)],
    'hem': [(0, 1200), (60, 1225), (108, 1236), (152, 1180), (161, 1176), (231, 1190), (301, 1232), (371, 1302), (392, 1298), (420, 1323), (546, 1292), (651, 1253), (768, 1190), (768, 1344), (0, 1344)],
}
LOOSE = {
    'nest': ([(538, 84), (556, 92), (640, 130), (672, 170), (738, 234), (728, 280), (706, 318), (690, 346), (668, 384), (614, 402), (552, 402), (496, 380), (458, 316), (458, 262), (476, 200), (508, 180), (526, 150)], (604, 268), (113, 104)),
    'straw': ([(610, 936), (672, 930), (768, 975), (768, 1240), (640, 1246), (576, 1214), (530, 1130), (524, 1030), (570, 980)], (688, 1102), (112, 118)),
}
# the boards of the painted floor: x of the line at the left of each at two heights, how wide it is, between which heights nothing lies on it
BOARDS = [((143, 490), (133, 966), 86, (520, 890)), ((228, 406), (224, 1190), 84, (340, 1050)), ((308, 420), (310, 1225), 168, (330, 1180)), ((467, 336), (498, 1288), 168, (440, 960))]


def polygon(shape, outline, soft=1.0):
    k = 4; mask = np.zeros((shape[0] * k, shape[1] * k), np.uint8)
    cv2.fillPoly(mask, [np.array(outline) * k + k // 2], 255, cv2.LINE_AA)
    mask = cv2.GaussianBlur(np.pad(mask, 40, mode='edge').astype(np.float32) / 255, (0, 0), 2.2 * k)[40:-40, 40:-40]  # round corners
    return cv2.resize(np.clip((mask - 0.5) * 6 / soft + 0.5, 0, 1), shape[1::-1], interpolation=cv2.INTER_AREA)


def found(painting, outline):
    near = (polygon(painting.shape, outline) > 0.5).astype(np.uint8)
    grown, inside = cv2.dilate(near, np.ones((13, 13))), cv2.erode(np.pad(near, 9, mode='edge'), np.ones((15, 15)))[9:-9, 9:-9]
    mask = np.where(inside > 0, cv2.GC_FGD, np.where(near > 0, cv2.GC_PR_FGD, np.where(grown > 0, cv2.GC_PR_BGD, cv2.GC_BGD))).astype(np.uint8)
    x, y, w, h = cv2.boundingRect(grown); part = np.s_[max(0, y - 30):y + h + 30, max(0, x - 30):x + w + 30]
    small = mask[part].copy()
    cv2.grabCut(np.ascontiguousarray(painting[part]), small, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    solid = np.zeros_like(near); solid[part] = np.isin(small, (cv2.GC_FGD, cv2.GC_PR_FGD))
    solid = cv2.morphologyEx(cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5))), cv2.MORPH_CLOSE, np.ones((7, 7)))
    _, parts, stats, _ = cv2.connectedComponentsWithStats(solid)
    solid = (parts == 1 + stats[1:, cv2.CC_STAT_AREA].argmax()).astype(np.float32)
    return np.clip((cv2.GaussianBlur(np.pad(solid, 9, mode='edge'), (0, 0), 1.6)[9:-9, 9:-9] - 0.5) * 3 + 0.5, 0, 1)


def loose(lab, outline, middle, half):
    down, across = np.mgrid[:lab.shape[0], :lab.shape[1]]
    out = np.hypot((across - middle[0]) / half[0], (down - middle[1]) / half[1])
    straw = np.clip((lab[..., 0] - 0.535) / 0.05, 0, 1) * np.clip((lab[..., 2] - 0.035) / 0.02, 0, 1)
    return polygon(lab.shape, outline) * np.maximum(np.clip((1.03 - out) / 0.05, 0, 1), straw)


def things(painting):
    """-> { name: RGBA, cut close }"""
    small = (np.clip(painting, 0, 1) * 255).astype(np.uint8); lab = to_lab(painting)
    clear = {name: found(small, outline) for name, outline in FOUND.items()} | {name: polygon(small.shape, outline) for name, outline in DRAWN.items()} | {name: loose(lab, *shape) for name, shape in LOOSE.items()}
    beige = polygon(small.shape, [(538, 86), (556, 94), (640, 130), (672, 170), (734, 234), (690, 284), (654, 280), (560, 250), (526, 186)])
    clear['nest'] = np.maximum(clear['nest'], beige)
    out = {}
    for name, mask in clear.items():
        x, y, w, h = cv2.boundingRect((mask > 0.02).astype(np.uint8))
        out[name] = np.dstack([painting, mask])[y:y + h, x:x + w].astype(np.float32)
    return out


def boards(lab, wide, high, order, start):
    """The grain and the lines of the floor for this size, one board beside the other. order: which of BOARDS. -> how much lighter or darker than its light each point is."""
    out = np.zeros((high, wide), np.float32); at = start; luck = np.random.default_rng(4)
    plain = cv2.bilateralFilter(lab[..., 0].astype(np.float32), 5, 0.05, 3)
    for number in order:
        (x0, y0), (x1, y1), width, (top, bottom) = BOARDS[number]
        rows = np.arange(top, bottom, dtype=np.float32); left = x0 + (rows - y0) * (x1 - x0) / (y1 - y0) - 5
        across = np.arange(-24, width + 24, dtype=np.float32)
        strip = cv2.remap(plain, left[:, None] + across[None], np.repeat(rows[:, None], len(across), 1), cv2.INTER_LINEAR)
        strip = strip - cv2.GaussianBlur(strip, (0, 0), 26)
        strip = cv2.GaussianBlur(strip, (1, 0), sigmaX=0.01, sigmaY=7)[:, 24:-24]  # wood runs along the board: this takes the packing of the file out of it
        length, lap = len(strip), 90; column = np.zeros((high, width), np.float32); weight = np.zeros((high, 1), np.float32); y = -int(luck.integers(0, length - 2 * lap))
        while y < high:  # one length after the other, each fading into the next
            fade = np.minimum(np.minimum(np.arange(length) + 1, length - np.arange(length)) / lap, 1).astype(np.float32)[:, None]
            a, b = max(0, y), min(high, y + length)
            if b > a: column[a:b] += strip[a - y:b - y] * fade[a - y:b - y]; weight[a:b] += fade[a - y:b - y]
            y += length - lap
        column = column / np.maximum(weight, 1e-3) + luck.uniform(-0.014, 0.014)
        a, b = max(0, at), min(wide, at + width)
        if b > a: out[:, a:b] = column[:, a - at:b - at]
        at += width
        if at >= wide: break
    return out


def floor(lab, wide, high, order, start, lamps):
    down, across = np.mgrid[:high, :wide].astype(np.float32)
    light = sum(np.exp(-(np.hypot(across - x, down - y) / reach) ** 2 * 2.2) for x, y, reach in lamps).clip(0, 1)
    lit = 0.475 + 0.17 * light + boards(lab, wide, high, order, start) * (0.9 + 0.7 * light)
    warm = np.clip(0.42 + light * 0.75 + (lit - 0.5) * 0.5, 0, 1)[..., None]
    return to_rgb(np.dstack([lit, [0.010, 0.010] + warm * [0.020, 0.052]])).clip(0, 1).astype(np.float32)


ROOM = 420  # px around the picture into which a thing may reach


def put(picture, thing, x, y, turn=0, shadow=1.0, bright=1.0):
    """Lays a thing down, its left upper corner at x, y; turn: quarter turns. Its shadow lies close at its edge and soft beyond."""
    thing = np.rot90(thing, turn); high, wide = picture.shape[:2]; h, w = thing.shape[:2]
    mask = np.zeros((high + 2 * ROOM, wide + 2 * ROOM), np.float32); colour = np.zeros((*mask.shape, 3), np.float32); there = np.s_[y + ROOM:y + ROOM + h, x + ROOM:x + ROOM + w]
    mask[there] = thing[..., 3]; colour[there] = thing[..., :3]
    inner = np.s_[ROOM:-ROOM, ROOM:-ROOM]
    close, soft = (cv2.GaussianBlur(np.roll(mask, (dy, dx), (0, 1)), (0, 0), s)[inner] for dx, dy, s in ((3, 4, 4), (9, 12, 16)))
    dark = (1 - 0.34 * shadow * close) * (1 - 0.30 * shadow * soft); a = mask[inner][..., None]
    picture[:] = picture * (dark[..., None] ** np.array([1, 0.97, 0.90], np.float32)) * (1 - a) + colour[inner] * bright * a


def upright(painting, cuts):
    lab = to_lab(painting)
    picture = floor(lab, 768, 1344, [3, 0, 1, 2, 3, 1, 2], -30, [(704, 440, 480), (60, 470, 470), (400, 1420, 420)])
    for name, x, y in (('roof', 0, 0), ('grey', -34, 236), ('green', 262, -46), ('pink', -46, 40), ('nest', 512, 10), ('lantern', 650, 352), ('lamp', 2, 424),
                       ('pale', 6, 1206), ('straw', 520, 1226), ('teddy', 430, 1262), ('hem', 0, 1246)):
        put(picture, cuts[name], x, y)
    return picture


def across(painting, cuts):
    lab = to_lab(painting)
    picture = floor(lab, 1800, 960, [2, 0, 3, 1, 2, 3, 0, 1, 3, 2, 1, 0, 3, 2], -60, [(1720, 160, 560), (80, 870, 560), (900, -80, 620), (1000, 1060, 520)])
    roof, hem = cuts['roof'], cuts['hem']
    for x in (380, 700, 1010): put(picture, roof[:80, 180:600], x, -20)
    put(picture, roof[:, :330], 0, -40); put(picture, roof[:, 470:], 1800 - (768 - 470), -40)
    for name, x, y, turn in (('pale', 860, -74, 3), ('straw', 1330, -96, 1), ('green', 1100, -70, 2), ('grey', 0, -72, 0), ('green', 385, -62, 0), ('pink', 96, -132, 0), ('nest', 612, -112, 0), ('lantern', 1662, 58, 0),
                             ('pale', 214, 838, 0), ('straw', 1540, 868, 0), ('teddy', 1420, 890, 0)):
        put(picture, cuts[name], x, y, turn)
    put(picture, hem[:, :392], -30, 896); put(picture, hem[:, 392:], 1800 - (768 - 392), 896); put(picture, cuts['lamp'], 24, 806)
    return picture


if __name__ == '__main__':
    painting = np.clip(den(), 0, 1).astype(np.float32); cuts = things(painting)
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    for name, make in (('game-pairs', upright), ('game-pairs-wide', across)):
        target = folder / f'{name}.webp'
        Image.fromarray((np.clip(make(painting, cuts), 0, 1) * 255 + 0.5).astype(np.uint8)).save(target, quality=88, method=6)
        print(name, target.stat().st_size // 1024, 'KB')
        if len(sys.argv) == 1:
            notes = HERE / 'one-tone.json'; known = json.loads(notes.read_text()); known[name] = hashlib.sha1(target.read_bytes()).hexdigest()
            notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
