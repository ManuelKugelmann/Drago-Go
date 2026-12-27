"""The banks of Brückenbauer (src/games/builder/backdrop.js) out of our own painted places (public/art/deep/place-*.webp): for every land one sheet,
public/art/builder/land-<land>.webp, with a left and a right bank, the ground on top of them, the far shore, the water and the near shore. By code, free.

A bank is a row of cliffs, no two of them alike. Each is cut out of a painting along its own edges, its upper rim and its foot are laid level (the wagon
rolls on it, the water ends at it), its rock is brought to the tone of the land, and the turf of the land with its hanging blades goes over all of them.

  python scripts/build-bridge-lands.py [land ...]
"""
import sys
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
CELL = 56                      # px of a cell of the building grid
LIP, DEEP = 0.3, 4.3           # cells: how far under the road the turf ends and the rock begins, and where the water lies
OVER, FOAM = 0.5, 0.4          # cells that are kept above the road (blades) and under the water line (foam)
WIDE = 26 * CELL
HIGH = round((OVER + DEEP + FOAM) * CELL)
ROAD, SHORE = round(OVER * CELL), round((OVER + DEEP) * CELL)
RIM = ROAD + round(LIP * CELL)
PAST = 14                      # px kept free past the edge at the gap, for blades and foam

# place, rim (where turf or snow ends and the rock begins), foot (the water line), left and right edge; all as points [x, y] in the painting
CLIFFS = {
    'stones-front': ('four-stones', [(1578, 1312), (1605, 1326), (1650, 1345), (1720, 1340), (1760, 1346), (1830, 1336), (1900, 1336), (1960, 1326), (2008, 1306)],
                     [(1578, 1505), (1600, 1540), (1625, 1555), (1700, 1552), (1870, 1551), (1950, 1546), (2008, 1534)], [(1582, 1300), (1578, 1500), (1590, 1560)], [(2006, 1280), (2009, 1540)]),
    'stones-right': ('four-stones', [(2262, 1348), (2340, 1348), (2400, 1370), (2460, 1374), (2500, 1385), (2560, 1380)],
                     [(2262, 1500), (2290, 1535), (2340, 1559), (2400, 1570), (2480, 1574), (2560, 1576)], [(2294, 1330), (2272, 1420), (2263, 1490), (2272, 1530)], None),
    'stones-left': ('four-stones', [(0, 1256), (60, 1262), (120, 1268), (170, 1256), (250, 1262), (270, 1266)], [(0, 1486), (60, 1482), (130, 1477), (200, 1487), (270, 1489)], None, [(268, 1240), (262, 1500)]),
    'snow-left': ('snow', [(0, 1138), (100, 1152), (200, 1158), (260, 1146), (320, 1152), (362, 1172)], [(0, 1384), (60, 1398), (140, 1401), (290, 1401)], None,
                  [(361, 1160), (344, 1200), (340, 1230), (312, 1262), (311, 1300), (290, 1330), (287, 1370), (273, 1404)]),
    'snow-right': ('snow', [(2150, 1424), (2245, 1430), (2330, 1432), (2400, 1434), (2450, 1420), (2500, 1415), (2560, 1420)], [(2150, 1568), (2190, 1589), (2260, 1606), (2350, 1608), (2450, 1603), (2560, 1586)],
                   [(2191, 1405), (2172, 1480), (2151, 1560), (2160, 1580)], None),
    'wood-left': ('forest', [(0, 1346), (60, 1351), (130, 1356), (300, 1361), (380, 1376), (412, 1390)], [(0, 1516), (100, 1518), (150, 1515), (410, 1520)], None, [(412, 1385), (404, 1430), (372, 1458), (352, 1488), (326, 1522)]),
    'wood-right': ('forest', [(2303, 1366), (2340, 1351), (2400, 1359), (2450, 1362), (2500, 1376), (2560, 1380)], [(2303, 1511), (2400, 1514), (2480, 1523), (2560, 1538)], [(2306, 1350), (2303, 1515)], None),
    'crystal-left': ('crystal', [(665, 1218), (700, 1232), (780, 1243), (850, 1248), (920, 1243), (980, 1228), (1062, 1200)], [(665, 1394), (960, 1408), (985, 1474), (1066, 1464)], [(668, 1210), (664, 1400)], [(1046, 1180), (1056, 1300), (1066, 1470)]),
    'cavern-right': ('cavern', [(2055, 1152), (2160, 1162), (2250, 1153), (2350, 1158), (2440, 1163)], [(2055, 1346), (2110, 1378), (2200, 1377), (2300, 1384), (2440, 1380)], [(2082, 1130), (2068, 1250), (2056, 1345), (2075, 1370)], [(2440, 1140), (2436, 1400)]),
}
# strips of turf: place, from, to, the window in which its lower edge is looked for
TURF = {
    'front': ('four-stones', 1590, 2000, 1290, 1420), 'left': ('four-stones', 0, 355, 1225, 1345), 'high': ('four-stones', 8, 440, 660, 775),
    'bank': ('four-stones', 470, 900, 1240, 1325), 'bank-2': ('four-stones', 905, 1320, 1240, 1330), 'right': ('four-stones', 2385, 2558, 1340, 1455),
}
# the ground on the banks, seen flat from the side: place, box; the far shore: place, water line, how much of the land over it; the near shore: painting, its upper edge, how much under it
TOP = {'forest': [('four-stones', (455, 1150, 1325, 1262)), ('four-stones', (1840, 1040, 2130, 1230)), ('four-stones', (600, 1400, 1240, 1500))]}
FAR = {'forest': ('four-stones', [(470, 1314), (600, 1318), (700, 1340), (820, 1345), (900, 1338), (1000, 1345), (1100, 1349), (1160, 1356), (1290, 1350), (1325, 1340)], 150)}
NEAR = {'forest': ('river-wide-behind', [(1120, 860), (1200, 850), (1300, 851), (1420, 863), (1560, 877), (1650, 880), (1800, 875), (1950, 870), (2100, 866), (2300, 856), (2500, 845), (2700, 836), (2940, 824)], 170)}
# strips of foam: place, the water line
SPRAY = {'front': ('four-stones', 'stones-front'), 'right': ('four-stones', 'stones-right'), 'snow-left': ('snow', 'snow-left'), 'snow-right': ('snow', 'snow-right')}
# banks: the cliffs from the gap outwards, each with how many px of it lie under the one before; rock: the cliff whose tone all take on; turf, spray: the strips from the gap outwards
LANDS = {
    'forest': dict(rock='stones-front',
                   left=[('stones-front', 0), ('snow-left', 84), ('wood-left', 112), ('stones-left', 14), ('crystal-left', 24)], right=[('stones-right', 0), ('wood-right', 14), ('snow-right', 50), ('cavern-right', 34)],
                   islet=('stones-front', 150), ledges=[(70, 150), (196, 172)], foam='front', column=('snow-right', 152), grass='front', turf=dict(left=['front', 'high', 'bank', 'left'], right=['right', 'left', 'bank-2', 'high', 'front']), spray=dict(left=['front', 'snow-left', 'right', 'snow-right'], right=['right', 'snow-right', 'front', 'snow-left'])),
}


@lru_cache(None)
def painting(place):
    file = ART / f'deep/place-{place}.webp'
    return to_lab(np.asarray(Image.open(file if file.exists() else ART / f'deep/{place}.webp').convert('RGB')).astype(np.float32) / 255).astype(np.float32)


def along(points, at): return np.interp(at, [p[0] for p in points], [p[1] for p in points])
def down(points, at): return np.interp(at, [p[1] for p in points], [p[0] for p in points])


def taken(lab, xs, ys): return np.stack([cv2.remap(lab[..., k], xs.astype(np.float32), ys.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT) for k in range(3)], -1)


def cliff(name, edge=0):
    """-> lab, cover: as high as a bank, its rim and its foot level; the edges as they are painted, but the one at the gap (edge: on which side) upright."""
    place, rim, foot, left, right = CLIFFS[name]; lab = painting(place); x0, x1 = rim[0][0], rim[-1][0]
    tall = np.median([along(foot, x) - along(rim, x) for x in np.linspace(x0, x1, 40)]); by = (SHORE - RIM) / tall
    wide = round((x1 - x0) * min(by, 1.22)); ys, xs = np.mgrid[0:HIGH, 0:wide].astype(np.float32); sx = x0 + (xs + 0.5) / wide * (x1 - x0)
    if edge < 0 and right: sx -= (x1 - down(right, (ys - RIM) / (SHORE - RIM) * (foot[-1][1] - rim[-1][1]) + rim[-1][1])) * np.clip(1 - (x1 - sx) / 170, 0, 1) * 0.94
    if edge > 0 and left: sx += (down(left, (ys - RIM) / (SHORE - RIM) * (foot[0][1] - rim[0][1]) + rim[0][1]) - x0) * np.clip(1 - (sx - x0) / 170, 0, 1) * 0.94
    top, low = along(rim, sx), along(foot, sx); share = (ys - RIM) / (SHORE - RIM); sy = np.where(share <= 1, top + share * (low - top), low + (ys - SHORE) / by)
    out = taken(lab, sx, sy); cover = np.ones((HIGH, wide), np.float32); soft = 1.2 * (x1 - x0) / wide
    if left: cover = np.minimum(cover, np.clip((sx - down(left, sy)) / soft + 0.5, 0, 1))
    if right: cover = np.minimum(cover, np.clip((down(right, sy) - sx) / soft + 0.5, 0, 1))
    return out, cover * np.clip((SHORE + 1.5 - ys) / 2, 0, 1)


def spray(name):
    """-> lab, cover: the foam along a water line, level: what is paler than the water there."""
    place, of = SPRAY[name]; lab = painting(place); foot = CLIFFS[of][2]; x0, x1 = foot[0][0], foot[-1][0]; ys, xs = np.mgrid[0:HIGH, 0:x1 - x0].astype(np.float32)
    out = taken(lab, xs + x0, along(foot, xs + x0) + ys - SHORE); near = np.clip((ys - SHORE + 9) / 4, 0, 1) * np.clip(1 - (ys - SHORE) / (FOAM * CELL), 0, 1)
    return out, np.clip((out[..., 0] - 0.66) / 0.14, 0, 1) * near


STEPS = np.linspace(0, 1, 33)


def rock_of(lab, cover):
    """The rock of a piece: how its light is spread, and the hue it has at every step of light."""
    here = lab[(cover > 0.95) & (np.mgrid[0:HIGH, 0:lab.shape[1]][0] > RIM + 46)]; order = np.argsort(here[:, 0]); parts = np.array_split(here[order], 24)
    return np.quantile(here[:, 0], STEPS), np.array([part.mean(0) for part in parts])


def like(lab, own, goal):
    """The rock in the tone of another: its light spread as there, and at every step of light the hue it has there; a little of its own stays."""
    (light, _), (goal_light, hues) = own, goal; now = np.interp(lab[..., 0], light, goal_light) * 0.8 + 0.2 * (lab[..., 0] - light[16] + goal_light[16])
    hue = lambda k: np.interp(now, hues[:, 0], hues[:, k]) + 0.25 * (lab[..., k] - np.median(lab[..., k]))
    return np.stack([now, hue(1), hue(2)], -1).astype(np.float32)


def turf(name):
    """-> lab, cover: a strip of turf, its lower edge level at RIM; between the hanging blades it is clear."""
    place, x0, x1, y0, y1 = TURF[name]; lab = painting(place)[y0 - 70:y1 + 20, x0:x1]
    green = np.clip((-lab[..., 1] - 0.012) / 0.03, 0, 1) * np.clip((lab[..., 2] - 0.02) / 0.03, 0, 1); green = np.maximum(green, ndi.grey_closing(green, 3) * 0.9)
    edge = 70 + green[70:].sum(0) * 0 + np.array([(green[70:, x] > 0.5).sum() for x in range(x1 - x0)])
    edge = ndi.gaussian_filter1d(ndi.median_filter(edge.astype(float), 61, mode='nearest'), 14, mode='nearest') - 10
    wide, by = x1 - x0, 1.0; ys, xs = np.mgrid[0:HIGH, 0:wide].astype(np.float32); sy = edge[None] + (ys - RIM) / by
    out = np.stack([cv2.remap(lab[..., k], xs, sy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) for k in range(3)], -1)
    cover = cv2.remap(green.astype(np.float32), xs, sy.astype(np.float32), cv2.INTER_LINEAR, borderValue=0); cover[sy >= lab.shape[0] - 1] = 0
    cover = np.where(ys < RIM - 8, 1, cover) * np.clip((RIM + 74 - ys) / 10, 0, 1)
    return out, cover


def jagged(wide, seed):
    """How far single blades stand up over the road, px, for every column."""
    rng = np.random.default_rng(seed); up = np.zeros(wide)
    for _ in range(wide // 5):
        at, high, half = rng.uniform(0, wide), rng.uniform(2, 9), rng.uniform(1.5, 3.2); up = np.maximum(up, high * np.clip(1 - np.abs(np.arange(wide) - at) / half, 0, 1))
    return up


def over(under, cover_under, lab, cover, at, side=0):
    """Lays a piece over the picture, its left edge at `at`, cut at the picture's edges. side: what lies behind it on that side is in its shade, with a dark crease along the edge."""
    a, b = max(0, at), min(under.shape[1], at + lab.shape[1])
    if a >= b: return
    if side:
        whole = np.zeros_like(cover_under); whole[:, a:b] = cover[:, a - at:b - at]; away = ndi.distance_transform_edt(whole < 0.5); wave = ndi.gaussian_filter1d(np.random.default_rng(at % 97).normal(0, 1, HIGH), 9)[:, None] * 9
        on = (cover_under > 0) & (away > 0); under[..., 0] *= 1 - on * (0.30 * np.exp(-away / (13 + wave)) + 0.45 * np.clip(1.6 - away + wave * 0.12, 0, 1))
    piece, c = lab[:, a - at:b - at], cover[:, a - at:b - at, None]; below = cover_under[:, a:b, None]; now = c + below * (1 - c)
    under[:, a:b] = (piece * c + under[:, a:b] * below * (1 - c)) / np.maximum(now, 1e-4); cover_under[:, a:b] = now[..., 0]


def bank(land, side):
    """side -1: the left bank, its edge at the gap on the right; 1: the right bank."""
    look = LANDS[land]; key = 'left' if side < 0 else 'right'; place, *_ = CLIFFS[look['rock']]
    goal = rock_of(*cliff(look['rock'])); lab, cover = np.zeros((HIGH, WIDE, 3), np.float32), np.zeros((HIGH, WIDE), np.float32)
    pieces, end = [], PAST
    for name, under in look[key]:
        cut = cliff(name, 0 if pieces else side); pieces.append((name, *cut, end - under)); end += cut[0].shape[1] - under
    for name, own, seen, at in reversed(pieces):  # the one at the gap lies over the next
        over(lab, cover, own if CLIFFS[name][0] == place else like(own, rock_of(own, seen), goal), seen, at if side > 0 else WIDE - at - own.shape[1], side)

    def strips(names, of):
        strip, sure, at = np.zeros_like(lab), np.zeros_like(cover), 0
        for name in names:
            own, seen = of(name); fade = np.clip(np.arange(own.shape[1]) / 22, 0, 1); fade = fade if side > 0 else fade[::-1]
            over(strip, sure, own, seen * (fade if at else 1), at if side > 0 else WIDE - at - own.shape[1]); at += own.shape[1] - 22
        return strip, sure, at
    def grown(name):
        (own, seen), (goal_grass, sure) = turf(name), turf(look['grass']); is_green = lambda lab: (-lab[..., 1] > 0.02) & (lab[..., 2] > 0.03); part = slice(ROAD - 8, RIM - 4)
        goal_tone = np.median(goal_grass[part][is_green(goal_grass[part])], axis=0); toned = own + goal_tone - np.median(own[part][is_green(own[part])], axis=0)
        toned[..., 0] = np.minimum(toned[..., 0], np.quantile(goal_grass[part][..., 0], 0.97)); toned[..., 2] = np.minimum(toned[..., 2], np.quantile(goal_grass[part][..., 2], 0.97))
        odd = ndi.gaussian_filter((~is_green(own)).astype(np.float32), 1.5) * np.clip((RIM + 8 - np.arange(HIGH)) / 6, 0, 1)[:, None]  # stones and shadows in the turf's upper edge
        clean = goal_grass[:, np.arange(own.shape[1]) % goal_grass.shape[1]]
        return toned + (clean - toned) * np.clip(odd * 2, 0, 1)[..., None], seen
    foam, white, _ = strips(look['spray'][key], spray); strip, sure, at = strips(look['turf'][key], grown); ys = np.mgrid[0:HIGH, 0:WIDE][0]; sure = sure * np.clip(ys - (ROAD - jagged(WIDE, 5 + side)[None]) + 0.5, 0, 1); cover[ys < ROAD + 4] = 0
    # turf and foam reach a little past the rock under them
    past = lambda row, more: np.minimum(1, ndi.maximum_filter1d(cover[row], 2 * more + 1))[None]
    over(lab, cover, foam, white * past(SHORE - 4, 11), 0); over(lab, cover, strip, sure * past(RIM + 4, 5), 0)
    print(land, key, f'rock ends after {end / CELL:.1f} cells, turf after {at / CELL:.1f}')
    return lab, cover


def ground(land):
    """The ground on top of a bank, as flat as the eye sees it; its far edge stands up in blades."""
    high = 34; lab, cover, at = np.zeros((high, WIDE, 3), np.float32), np.zeros((high, WIDE), np.float32), 0
    while at < WIDE:
        for place, (x0, y0, x1, y1) in TOP[land]:
            own = cv2.resize(painting(place)[y0:y1, x0:x1], (x1 - x0, high), interpolation=cv2.INTER_AREA); fade = np.clip(np.arange(x1 - x0) / 40, 0, 1) if at else np.ones(x1 - x0)
            over(lab, cover, own, np.repeat(fade[None], high, 0).astype(np.float32), at); at += x1 - x0 - 40
    return lab, np.clip(np.mgrid[0:high, 0:WIDE][0] - (9 - jagged(WIDE, 3)[None]) + 0.5, 0, 1)


def lined(lab, cover):
    """A thin dark line inside the outline, as the paintings have it."""
    lab[..., 0] *= 1 - 0.62 * np.clip(2.1 - ndi.distance_transform_edt(np.pad(cover > 0.5, 1))[1:-1, 1:-1], 0, 1); return lab, cover


def wobble(n, seed, much): return ndi.gaussian_filter1d(np.random.default_rng(seed).normal(0, 1, n + 60), 7)[30:-30] * much * 4


def cut_out(lab, cover, sides, seed, much=1.6):
    """sides: how far in the outline lies at the left and right, px, for every row."""
    high, wide = cover.shape; xs = np.arange(wide)[None]; left, right = (sides[k] + wobble(high, seed + k, much) for k in (0, 1))
    return lab, cover * np.clip(xs - left[:, None] + 0.5, 0, 1) * np.clip(wide - right[:, None] - xs + 0.5, 0, 1)


def with_grass(land, lab, cover, at, much, start):
    """Lays the land's turf over the upper edge of a piece, so much of its height; at: px where the piece's edge is."""
    own, seen = turf(LANDS[land]['grass']); wide = lab.shape[1]; rows = np.arange(lab.shape[0]); source = np.clip(ROAD + (rows - at) / much, 0, HIGH - 1).astype(np.float32)
    ys, xs = np.repeat(source[:, None], wide, 1), np.repeat((start + np.arange(wide) / much)[None].astype(np.float32), lab.shape[0], 0)
    piece = taken(own, xs, ys); sure = cv2.remap(seen.astype(np.float32), xs, ys, cv2.INTER_LINEAR) * np.clip(rows[:, None] - at + jagged(wide, start)[None] * 0.7 + 0.5, 0, 1)
    under = ndi.maximum_filter1d(cover[min(at + 8, len(rows) - 1)], 5); over(lab, cover, piece, (sure * under[None]).astype(np.float32), 0); return lab, cover


def islet(land):
    """The rock in the water that carries the bridge: the lower part of a cliff, standing free, its flat top under the turf of the land."""
    look = LANDS[land]; name, x0 = look['islet']; lab, cover = cliff(name); wide, high = 156, round(1.75 * CELL); lab, cover = lab[SHORE - high:, x0:x0 + wide].copy(), cover[SHORE - high:, x0:x0 + wide].copy()
    if name != look['rock']: lab = like(lab, rock_of(*cliff(name)), rock_of(*cliff(look['rock'])))
    share = np.clip(np.arange(len(cover)) / high, 0, 1); inwards = lambda top, power: 6 + top * (1 - share ** power)
    lab[..., 0] *= 1 - 0.28 * np.clip((np.arange(wide) / wide - 0.62) / 0.3, 0, 1)[None]  # light from the upper left
    lab, cover = np.pad(lab, ((8, 0), (0, 0), (0, 0)), mode='edge'), np.pad(cover, ((8, 0), (0, 0))); cover[:8] = 0
    lab[8:], cover[8:] = lined(*cut_out(lab[8:], cover[8:], (inwards(30, 0.8), inwards(38, 1.3)), 7))
    lab, cover = with_grass(land, lab, cover, 8, 0.6, 60); foam, white = spray(look['foam']); rows = slice(SHORE - high - 8, HIGH)
    ends = np.clip(np.minimum(np.arange(wide), wide - 1 - np.arange(wide)) / 14, 0, 1); over(lab, cover, foam[rows, 60:60 + wide], (white[rows, 60:60 + wide] * ends[None]).astype(np.float32), 0); return lab, cover


def standing(land):
    """The standing stone on a bank that holds a rope: one column of a cliff."""
    look = LANDS[land]; name, x0 = look['column']; own, seen = cliff(name); wide = 52
    own = own if name == look['rock'] else like(own, rock_of(own, seen), rock_of(*cliff(look['rock'])))
    lab, cover = own[RIM + 6:SHORE - 4, x0:x0 + wide].copy(), np.ones((SHORE - RIM - 10, wide), np.float32); high = len(lab); rows = np.arange(high)
    lab[..., 0] *= 1 - 0.3 * np.clip((np.arange(wide) / wide - 0.6) / 0.3, 0, 1)[None]
    head = 9 * np.clip(1 - rows / 12, 0, 1) ** 2; lab, cover = lined(*cut_out(lab, cover, (3 + head + 3 * (1 - rows / high), 3 + head * 1.4 + 4 * (1 - rows / high)), 21, 0.7))
    grass = np.maximum(jagged(wide, 4), np.maximum(jagged(wide, 5), jagged(wide, 6))) * 1.5 + 2; cover = cover * np.clip(high - grass[None] - rows[:, None] + 0.5, 0, 1).astype(np.float32); return lab, cover  # its foot stands in the grass


def ledge(land, side):
    """The ledge of a bank that carries a bolt under the road: a block of the same rock that stands out into the gap."""
    look = LANDS[land]; lab, cover = cliff(look['rock']); wide, high = 54, 44; x0, y0 = look['ledges'][0 if side < 0 else 1]; lab, cover = lab[y0:y0 + high, x0:x0 + wide].copy(), np.ones((high, wide), np.float32)
    rows, cols = np.mgrid[0:high, 0:wide].astype(np.float32); out = cols if side < 0 else wide - 1 - cols  # px from the bank outwards
    end = wide - 5 + wobble(high, 31 + side, 0.8)[:, None] - 0.030 * np.clip(rows - 12, 0, None) ** 2; cover *= np.clip(end - out + 0.5, 0, 1) * np.clip(rows - 1.5 - wobble(wide, 41 + side, 0.4)[None], 0, 1)
    lab[..., 0] = lab[..., 0] * (1 - 0.34 * np.clip((rows - 13) / 26, 0, 1)) + 0.05 * np.clip(1 - rows / 11, 0, 1); lab, cover = lined(lab, cover)
    return lab, cover * np.clip(out / 10, 0, 1)  # goes over into the cliff


def far_shore(land):
    """The low bank behind the water with the land over it, its water line level; upwards it goes over into the painting behind."""
    place, line, up = FAR[land]; x0, x1 = line[0][0], line[-1][0]; ys, xs = np.mgrid[0:up + 10, 0:x1 - x0].astype(np.float32); edge = along(line, xs + x0)
    lab = taken(painting(place), xs + x0, edge + ys - up); lab = lab * [0.86, 0.86, 0.86] + [0.12, 0, 0]  # in the air of the distance
    return lab, np.clip(ys / 60, 0, 1) * np.clip((up + 8 - ys) / 6, 0, 1)


def near_shore(land):
    """The shore before the water, its edge level but for a slow swing."""
    place, line, deep = NEAR[land]; x0, x1 = line[0][0], line[-1][0]; by = (x1 - x0) / WIDE; ys, xs = np.mgrid[0:deep, 0:WIDE].astype(np.float32); sx = x0 + xs * by
    swing = 10 + 5 * np.sin(xs / 210) + 2.5 * np.sin(xs / 77); lab = taken(painting(place), sx, along(line, sx) + (ys - swing) * by)
    return lab, np.clip(ys - swing + 1.5, 0, 1) * np.clip((deep - ys) / 50, 0, 1)


def water():
    """Painted strokes of water that go on over every edge, in grey: the land gives the colour. Shared by all lands."""
    lab = painting('four-stones')[1592:1900, 1770:2550]; light = lab[..., 0] - ndi.gaussian_filter(lab[..., 0], (30, 60)); high, wide = 256, 640
    big = cv2.resize(light, (780, 308)); tile = big[:high, :wide].copy()
    for n in range(780 - wide): tile[:, n] = big[:high, wide + n] * (1 - n / 140) + big[:high, n] * (n / 140)
    rows = np.zeros((high, wide), np.float32); rows[:] = tile
    for n in range(48): rows[n] = tile[n] * (n / 48) + np.roll(tile[(high - 48 + n)], 0) * (1 - n / 48)
    tile = rows[:high - 48]; grey = np.clip(0.5 + tile * 2.6, 0.12, 1)
    return Image.fromarray((grey * 255 + 0.5).astype(np.uint8), 'L').convert('RGB')


def picture(lab, cover): return Image.fromarray((np.clip(np.dstack([to_rgb(lab), cover]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    sea = water(); sea.save(ART / 'builder/water.webp', quality=72, method=6); print('water', sea.size, (ART / 'builder/water.webp').stat().st_size)
    for land in sys.argv[1:] or LANDS:
        rows, y = [[picture(*piece) for piece in row] for row in ([bank(land, -1)], [bank(land, 1)], [ground(land)], [far_shore(land), islet(land), standing(land), ledge(land, -1), ledge(land, 1)], [near_shore(land)])], 0
        sheet = Image.new('RGBA', (WIDE, sum(max(piece.size[1] for piece in row) + 4 for row in rows)))
        for row in rows:
            x = 0
            for piece in row: sheet.paste(piece, (x, y)); print(piece.size, 'at', (x, y)); x += piece.size[0] + 20
            y += max(piece.size[1] for piece in row) + 4
        out = ART / 'builder' / f'land-{land}.webp'; sheet.save(out, quality=66, alpha_quality=80, method=6); print(out.name, sheet.size, out.stat().st_size)
