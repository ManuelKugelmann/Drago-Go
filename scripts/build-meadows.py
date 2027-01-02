"""Meadows for the meetings put together by code, each another one: the land near by is a form of numbers (land.py), its grass is laid in the strokes of our own meadow (by_example.py), its way is
trodden into it, and behind its edge lies the far land and the sky of one of our own paintings. What stands on it is no part of the painting: those are things of data/meetings.js.

  python -X utf8 scripts/build-meadows.py <folder of paintings> <meadow-bare.png> [name ...] [--to=<folder>] [--quick]

<folder of paintings>: the originals of the lands of Brückenbauer before they were cut (open-<land>-41.png, 2016 x 1408), <meadow-bare.png>: our meadow without its trees; neither lies in the
repository. Writes public/art/deep/meadow-<name>-wide-behind.webp, its -bare (what lies over it from autumn on), its -shape, its numbers and public/art/encounter/sky-meadow-<name>-wide.webp; one painting for every window (`alone` in
src/data/scenes.js). --to: into another folder, for a look, with the painting as a png; --quick: without the strokes of grass. About a minute for each.
  python -X utf8 scripts/build-meadows.py --numbers    only how far away everything is, out of the finished pictures
"""
import base64
import importlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from bare_crowns import leafless
from by_example import painted
from land import HIGH, HORIZON, LENS, SLOPE, WIDE, Land, nearness, step
from snow_faces import LEVEL, grain
from tone import to_lab, to_rgb
from trodden import EARTH, FINE, PALE, blade, curve

bloom = importlib.import_module('after-bloom')
ART = Path(__file__).parent.parent / 'public' / 'art'
SUN = np.float32((-0.45, 0.6, 0.66)) / np.linalg.norm((-0.45, 0.6, 0.66))     # PAINTED_SUN of data/meetings.js
TONES = np.float32([(40, 78, 58), (96, 136, 70), (166, 190, 96), (212, 216, 124)])  # grass from deep shade to full sun, as in the paintings that lie behind
MIST = np.float32((216, 229, 214))
SHADED = np.float32(((0.89, 1.12, 0.64), (1.0, 1.07, 0.62)))  # grass in deep shade and in a pale one, to be as light as what lay there: green enough to go over into straw in winter (src/scene3d/season.js)
KNOTS = (184, 84)            # of the relief: pieces across and down
FAINT = (WIDE * 3 // 8, HIGH * 3 // 8)  # px of the picture that says which way everything faces
YONDER, BEYOND = 90, 23      # how far away sky and blue hills lie, farther than the scene in depth goes, and how far the trees and slopes right behind the meadow: in fog those stay as pale shapes

# behind: the painting, how much larger it lies here, the px of it that lies at the left edge, its row that lies at the row `at` here; lower: above this row of it all is this much lower, so that mountains stay in the picture;
# skyline: where its land ends before the sky, px of it.
# shade: where the shade that trees throw on far grass is painted as blue as water: left, top, right, low, px of the picture it becomes.
# edge: how far away the near land ends, [x, far]; knolls: x, far, how high, how wide, how deep; way: [x, far]; tracks: how far beside it each rut lies; sunny: where the sun falls through the clouds, x, far, how wide, how deep, how much
MEADOWS = {
    'valley': dict(seed=3,
        behind=dict(painting='open-forest-41', size=1.5, left=60, row=893, at=742, skyline=((0, 548), (40, 548), (80, 570), (105, 582), (130, 560), (160, 545), (200, 525), (240, 520), (270, 512), (300, 525), (320, 515), (350, 530), (380, 545), (410, 548), (440, 565), (470, 590), (500, 603), (530, 622), (570, 640), (620, 648), (660, 645), (690, 650), (730, 665), (780, 680), (830, 695), (870, 715), (920, 716), (980, 722), (1040, 738), (1080, 752), (1104, 760), (1150, 750), (1200, 738), (1240, 715), (1280, 695), (1320, 692), (1370, 694), (1410, 700), (1440, 685), (1470, 670), (1500, 655), (1540, 635), (1580, 610), (1620, 590), (1660, 560), (1700, 550), (1740, 548), (1790, 550), (1815, 530), (1850, 500), (1890, 485), (1940, 480), (1980, 470), (2016, 475))),
        edge=((-22, 24), (-9, 22), (-3.6, 20), (-0.8, 16.8), (1.2, 17.5), (4, 21), (9, 23), (22, 26)),
        knolls=((3.9, 19.5, 0.62, 2.3, 4), (10.5, 20, 1.15, 5, 5), (-3.4, 18.5, 0.34, 1.6, 3), (-14, 19, 0.7, 6, 5)),
        way=((-1.55, 3.0), (-1.05, 5.2), (-0.55, 7.6), (-0.05, 10), (0.12, 12.4), (0.0, 14.6), (0.55, 17), (1.9, 19.5), (3.4, 22)),
        sunny=((3.5, 14, 7, 3.2, 1.0), (-7, 16, 5, 2.4, 0.8), (-2.2, 9.4, 2.6, 1.3, 0.55), (9, 9.5, 4, 1.6, 0.6))),
    'peaks': dict(seed=8,
        behind=dict(painting='open-mountain-41', size=1.47, left=6, row=968, at=742, lower=(730, 0.72), skyline=((0, 280), (40, 245), (115, 238), (150, 255), (230, 345), (290, 328), (385, 400), (450, 350), (540, 430), (590, 430), (680, 412), (760, 490), (880, 605), (960, 690), (990, 685), (1040, 715), (1180, 592), (1235, 595), (1265, 545), (1300, 520), (1335, 530), (1372, 575), (1410, 532), (1460, 570), (1515, 545), (1580, 575), (1615, 555), (1655, 580), (1720, 527), (1780, 560), (1810, 540), (1920, 470), (2016, 480))),
        edge=((-22, 27), (-10, 24), (-4.5, 21), (-1, 18.6), (2, 16.8), (5, 16.2), (9, 18), (22, 23)),
        knolls=((-6.2, 18.5, 1.25, 3.6, 4.5), (-13, 20, 1.5, 5, 5), (5.2, 15.5, 0.34, 2.0, 3), (13, 18, 0.5, 5, 5)),
        way=((2.3, 3.0), (1.6, 5.2), (0.75, 7.6), (0.1, 10), (-0.25, 12.4), (-0.75, 14.6), (-1.9, 17), (-3.9, 19.5), (-6.4, 22)),
        sunny=((-5, 15, 6, 3, 1.0), (6, 14.5, 5, 2.2, 0.8), (2.4, 9.6, 2.8, 1.3, 0.5), (-10, 9.5, 4, 1.6, 0.6))),
    'trees': dict(seed=21,
        behind=dict(painting='open-forest-11', size=1.47, left=8, row=1046, at=752, lower=(800, 0.66), skyline=((0, 560), (30, 545), (70, 575), (125, 590), (160, 540), (210, 515), (270, 515), (330, 520), (400, 560), (470, 590), (540, 640), (610, 690), (660, 715), (740, 720), (830, 752), (885, 742), (960, 760), (1045, 790), (1110, 768), (1170, 757), (1275, 795), (1340, 740), (1450, 690), (1560, 625), (1640, 590), (1690, 540), (1730, 535), (1790, 560), (1850, 595), (1905, 590), (1960, 540), (2016, 545))),
        shade=((0, 692, 600, 730), (600, 712, 860, 765), (880, 640, 1000, 720), (990, 572, 1240, 720), (1426, 636, 1620, 702), (1636, 616, 1762, 650)),
        edge=((-22, 21), (-13, 19), (-9, 16.6), (-4, 17.6), (-1, 18.2), (2, 20.5), (5, 23), (10, 25), (22, 27)),
        knolls=((7.0, 19.5, 1.35, 4.2, 4.5), (14, 20, 1.3, 5, 6), (-2.9, 15.6, 0.3, 1.8, 2.5), (-12, 15, 0.4, 5, 4)),
        way=((-2.6, 3.0), (-1.7, 4.4), (-0.8, 6.0), (-0.1, 7.8), (0.26, 9.8), (0.2, 12), (-0.35, 14.2), (-1.5, 16.4), (-3.2, 18.6)), tracks=(0,),
        sunny=((5, 15, 6, 3.2, 1.0), (-6, 13.5, 4.5, 2.0, 0.75), (2.0, 9.0, 2.4, 1.2, 0.5), (11, 9.5, 4, 1.8, 0.7), (-9, 8.5, 3, 1.2, 0.5))),
}


def soft(field, across, down=None):
    return cv2.GaussianBlur(np.float32(field), (0, 0), across, sigmaY=down or across)


class Chance:
    """All chance of one meadow comes from its number."""

    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)

    def drift(self, across, down):
        field = soft(self.rng.standard_normal((HIGH, WIDE)), across, down)
        return field / field.std()


def land_of(meadow, chance):
    """Level where the dragon stands and hides, and all about it; at its edge it falls away."""
    (at, fars), waves = np.float64(meadow['edge']).T, [(chance.rng.uniform(0, 6.3), chance.rng.uniform(0, 6.3)) for _ in range(4)]

    def height(x, far):
        x, far = np.broadcast_arrays(np.float64(x), np.float64(far))
        level = step(3.0, 6.5, np.hypot(np.maximum(0, np.abs(x) - 2), np.maximum(0, far - 13) * 1.1))
        high = sum(up * np.exp(-0.9 * (((x - kx) / wide) ** 2 + ((far - kz) / deep) ** 2)) for kx, kz, up, wide, deep in meadow['knolls']) * level
        for n, (a, b) in enumerate(waves):
            high = high + level * 0.16 * 0.6 ** n * np.sin(x * 0.45 * 1.8 ** n + a) * np.sin(far * 0.4 * 1.8 ** n + b)
        past = np.maximum(0, far - np.interp(x, at, fars) - 0.5 * np.sin(x * 0.7 + waves[0][0]))
        return high - 0.045 * past ** 2
    return Land(height, 46)


def light_on(land, meadow, chance):
    """0 deep shade .. 1 full sun: clouds go over the land, and the sun comes through in places."""
    patch, fine = chance.drift(150, 26), chance.drift(34, 8)
    light = 0.43 + 1.5 * ((land.faces * SUN).sum(2) - SUN[1]) + 0.07 * patch + 0.035 * fine
    for x, far, wide, deep, much in meadow['sunny']:
        away = np.hypot((land.x - x) / wide, (land.far - far) / deep) + 0.16 * patch + 0.07 * fine
        light += 0.50 * much * step(1.25, 0.55, away)
    light += 0.20 * step(15, 19, land.far + 0.6 * fine)                                         # the edge lies in the light
    return light - 0.34 * step(6.3, 4.0, land.far + 0.35 * patch)


def tones_of(light):
    lab = (to_lab(TONES[None] / 255) * 100)[0]
    place = np.clip(light, 0, 1) * (len(lab) - 1)
    low = np.clip(place.astype(int), 0, len(lab) - 2)
    share = (place - low)[..., None]
    return (lab[low] * (1 - share) + lab[low + 1] * share).astype(np.float32)


def grass(land, plan, bare, seed):
    """plan: Lab x 100. Near by every stroke is seen, towards the edge they are smaller, and in between both go over into each other."""
    lab = (to_lab(np.asarray(Image.open(bare).convert('RGB')).astype(np.float32) / 255) * 100).astype(np.float32)
    sand = np.uint8((lab[..., 1] > -1.2) & (lab[..., 2] < 8.5) & (lab[..., 0] > 62))
    sand[:640] = 0
    sand = cv2.dilate(cv2.morphologyEx(sand, cv2.MORPH_OPEN, np.ones((9, 9))), np.ones((25, 25)))
    for left, top, right, foot in ((250, 880, 400, 960), (230, 700, 470, 770), (585, 1085, 630, 1165), (440, 1030, 500, 1090)): sand[top:foot, left:right] = 1

    def strokes(size, first):
        piece, free = lab[664:1330], np.float32(sand[664:1330] == 0)
        return cv2.resize(piece, None, fx=size, fy=size, interpolation=cv2.INTER_AREA), cv2.resize(free, None, fx=size, fy=size, interpolation=cv2.INTER_NEAREST) > 0.5, first
    top, low = 800, 930
    near = painted(plan[top:], [strokes(1, 0), strokes(0.82, 0)], seed=seed, reach=40, mends=24)
    first = int(np.argmax(land.ground.any(1)))
    far = painted(plan[first:low + 40], [strokes(0.5, 0), strokes(0.42, 0)], seed=seed + 50, piece=(84, 120), step=(46, 66), reach=26, mends=12, rows=900)
    out = plan.copy()
    out[first:low + 40] = far
    share = (step(13, 9.5, land.far[top:] + 0.5 * np.sin(land.x[top:] * 1.3)) * step(top + 4, top + 60, np.arange(top, HIGH))[:, None])[..., None]
    out[top:] = out[top:] * (1 - share) + near * share
    return out


def tread(land, rgb, light, way, tracks, chance):
    """Two ruts with grass between them, or one trodden path: pale earth with flat brown streaks, a dark seam under the grass beyond them."""
    line = curve(np.float32(way), 0.05)
    line = line[np.argsort(line[:, 1])]
    course = np.interp(land.far, line[:, 1], line[:, 0])
    px = LENS / land.far
    wobble = 0.03 * chance.drift(44, 15) * np.clip(land.far / 7, 0.7, 2)
    off = land.x - course + wobble
    half = (0.15 if len(tracks) > 1 else 0.19) * (1 + 0.16 * np.sin(land.far * 1.7) + 0.12 * chance.drift(60, 12))
    inside = (half - np.min([np.abs(off - track) for track in tracks], 0)) * px
    inside = np.minimum(inside, (1.05 - chance.drift(40, 9) - 0.25 * chance.drift(12, 4)) * 0.22 * px)     # here and there it has grown over
    shown = land.ground & (land.far < way[-1][1])
    on = np.clip((inside + 2.5 * chance.drift(5, 3)) / 4 + 0.5, 0, 1) * shown
    grain = chance.drift(26, 3.4) * 0.5 + chance.drift(9, 2.0) * 0.5
    rim = np.clip(1 - inside / (0.45 * half * px), 0, 1) ** 1.5
    brown = np.clip(0.24 * step(0.3, 1.0, grain) + 0.45 * rim + 0.16, 0, 1)[..., None]
    bright = np.clip(0.50 + 0.60 * np.clip(light, 0, 0.85), 0.5, 1)[..., None]
    earth = (PALE * (1 - brown) + EARTH * brown) * bright ** np.float32((0.95, 1.05, 1.15))
    seam = np.clip(1 + inside / (0.30 * half * px + 1), 0, 1) * (inside < 0.5) * shown * np.clip(0.55 + 0.5 * chance.drift(14, 8), 0, 1)
    rgb = rgb * (1 - seam[..., None] * (1 - np.float32((0.66, 0.74, 0.62))) * 0.8)
    worn = (step(0.95, 0.5, np.abs(off)) * shown * 0.16)[..., None]                               # the grass between and beside them is shorter and paler
    rgb = rgb * (1 - worn) + (rgb * 0.6 + np.float32((206, 204, 132)) * 0.4 * bright) * worn
    return rgb * (1 - on[..., None]) + earth * on[..., None], inside, on


def blades(rgb, spots, chance):
    """spots: [(px across, px down, how long, which way it leans, half its width, tone)], the farthest first."""
    leaf = np.zeros((HIGH * FINE, WIDE * FINE, 4), np.uint8)
    for across, down, long, lean, half, tone in spots: blade(leaf, across, down, long, lean, half, (*map(float, np.clip(tone, 0, 255)), 255.0))
    rows = []
    for top in range(0, HIGH, 96):                                                                 # in pieces: the whole would be large
        piece = leaf[top * FINE:(top + 96) * FINE].astype(np.float32)
        piece[..., :3] *= piece[..., 3:] / 255
        rows.append(cv2.resize(piece, (WIDE, piece.shape[0] // FINE), interpolation=cv2.INTER_AREA))
    leaf = np.concatenate(rows)
    return rgb * (1 - leaf[..., 3:] / 255) + leaf[..., :3], leaf[..., 3] / 255


def grown(land, rgb, plan, inside, on, chance):
    """Grass stands up over both edges of the ruts and over the edge of the land."""
    rng, calm, spots = chance.rng, np.dstack([soft(plan[..., c], 6) for c in range(3)]), []
    tufts = chance.drift(26, 26)
    for down, across in np.argwhere((np.abs(inside) < 0.9) & (on > 0.05) & (land.far < 19)).tolist():
        if rng.random() > (0.24 if tufts[down, across] > 0 else 0.05): continue
        unit, beyond = LENS / land.far[down, across], inside[max(0, down - 3), across] < inside[min(HIGH - 1, down + 3), across]
        down -= 3 * beyond                                                                         # beyond the earth its foot stands in the grass, on this side it stands before the earth
        tone = to_rgb(calm[down, across] * np.float32((rng.choice((0.78, 0.86, 0.94, 1.04)), 1, 0.95)) / 100) * 255
        spots.append((across + rng.uniform(-1, 1), down + rng.uniform(0, 0.03) * unit, rng.uniform(0.04, 0.12) * unit * (1.4 if tufts[down, across] > 0.7 else 1), np.clip(rng.normal(0, 0.45), -0.9, 0.9), max(0.55, unit * 0.007), tone))
    top = np.argmax(land.ground, 0)
    for across in np.sort(rng.uniform(2, WIDE - 2, int(WIDE * 1.5))):
        column = int(across)
        down = int(top[column]) + rng.integers(0, 10)
        unit = LENS / land.far[min(HIGH - 1, top[column] + 3), column]
        thick = step(-0.3, 1.5, tufts[min(HIGH - 1, down), column])
        if rng.random() > 0.35 + thick: continue
        long = rng.uniform(0.04, 0.12) * unit * (1 + 1.9 * thick)
        tone = to_rgb((calm[min(HIGH - 1, down + 6), column] * np.float32((rng.choice((0.80, 0.90, 0.98, 1.05)), 1, 1)) + np.float32((0, -1.2, 0))) / 100) * 255
        spots.append((across, down + 2, long, np.clip(rng.normal(0.15, 0.35), -0.9, 0.9), max(0.6, unit * 0.010), tone))
    return blades(rgb, sorted(spots, key=lambda spot: spot[1]), chance)


def far_land(behind, folder):
    """-> the painting behind as it lies here, and how much of each px of it is sky"""
    picture = cv2.imread(str(Path(folder) / f'{behind["painting"]}.png'))[..., ::-1]
    size, high, wide = behind['size'], *picture.shape[:2]
    line = np.int32(np.round(behind['skyline']))
    known = np.full((high, wide), cv2.GC_BGD, np.uint8)
    cv2.fillPoly(known, [np.concatenate([line, [[wide, high], [0, high]]])], cv2.GC_FGD)
    cv2.polylines(known, [line], False, cv2.GC_PR_FGD, 34)
    known[(known == cv2.GC_PR_FGD) & (np.arange(high)[:, None] < np.interp(np.arange(wide), line[:, 0], line[:, 1])[None])] = cv2.GC_PR_BGD
    cv2.grabCut(cv2.cvtColor(picture, cv2.COLOR_RGB2BGR), known, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    hills = cv2.morphologyEx(np.uint8(np.isin(known, (1, 3))), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    from_row, share = behind.get('lower', (0, 1))
    across, down = np.arange(WIDE) / size + behind['left'], (np.arange(HIGH) - behind['at']) / size + behind['row']
    above = np.maximum(0, from_row - down)
    down += above - above / (1 - (1 - share) * step(0, 90, above))                                  # goes over into the lower part without a bend
    lay = lambda what, how: cv2.remap(what, *(np.float32(one) for one in np.meshgrid(across, down)), how, borderMode=cv2.BORDER_REPLICATE)
    laid = lay(picture.astype(np.float32), cv2.INTER_CUBIC)
    laid += 0.55 * (laid - np.dstack([soft(laid[..., c], 1.6) for c in range(3)]))                 # it lies larger than it was painted
    return laid.clip(0, 255), 1 - lay(np.float32(hills), cv2.INTER_LINEAR)


def grass_in_shade(picture, boxes):
    """Blue-green on the ground becomes the green of grass, as light as it was; wood, stone and what is green already stay. Without it a shadow looks like a pond as soon as the grass is straw."""
    inside = np.zeros((HIGH, WIDE), np.float32)
    for left, top, right, low in boxes:
        inside[top:low, left:right] = 1
    red, green, blue = np.moveaxis(picture, -1, 0) / np.maximum(picture[..., 1:2], 1).transpose(2, 0, 1)
    blueish = step(0.04, 0.11, green - red) * step(0.01, 0.06, green - blue) * (1 - step(0.3, 0.42, green - blue))
    much = (soft(inside, 3) * soft(blueish, 0.7))[..., None]
    light = (picture @ np.float32((0.3, 0.59, 0.11)))[..., None]
    return picture * (1 - much) + light * (SHADED[0] + (SHADED[1] - SHADED[0]) * step(110, 180, light)) * much


def meadow_of(name, folder, bare, quick):
    meadow, chance = MEADOWS[name], Chance(MEADOWS[name]['seed'])
    land = land_of(meadow, chance)
    light = light_on(land, meadow, chance)
    plan = tones_of(light)
    plan = np.dstack([soft(plan[..., c], 1.5) for c in range(3)])
    rgb = to_rgb((plan if quick else grass(land, plan, bare, meadow['seed'])) / 100) * 255
    rgb, inside, on = tread(land, rgb, light, meadow['way'], meadow.get('tracks', (-0.40, 0.40)), chance)
    behind, sky = far_land(meadow['behind'], folder)
    top = np.argmax(land.ground, 0)
    over = np.clip(soft(np.float32(top)[None], 40)[0] - np.arange(HIGH)[:, None], 0, None)          # px over the edge of the land
    mist = (0.42 * np.exp(-over / 55) * (1 - sky))[..., None]
    behind = grass_in_shade(behind * (1 - mist) + MIST * mist, meadow.get('shade', ()))
    seen = soft(np.float32(land.ground), 0.7)[..., None]
    rgb = behind * (1 - seen) + rgb * seen
    rgb, leaves = grown(land, rgb, plan, inside, on, chance)
    near = np.maximum(seen[..., 0], leaves)                                                        # the land and the grass on its edge
    return rgb.clip(0, 255), land, near, sky * (1 - near), on


def faces_of(rgb, land, near, sky):
    """Red to the right, green up, 128 not at all: where snow lies (src/scene3d/shine.js). On the far hills it lies where the light falls, as on the woods of the other places."""
    small = lambda field: cv2.resize(np.float32(field), FAINT, interpolation=cv2.INTER_AREA)
    light, lively = small(to_lab(rgb / 255)[..., 0]), grain(np.uint8(rgb), FAINT)
    near, free, flat = small(near), small(sky), land.ground[..., None] * land.faces + ~land.ground[..., None] * np.float32((0, 1, 0))
    up = (near * small(flat[..., 1]) + (1 - near) * 0.95 * step(0.50, 0.84, light)) * (LEVEL - 128) + np.clip(lively, -40, 40) * 0.5
    right = near * small(flat[..., 0]) * 90 + cv2.Sobel(lively, cv2.CV_32F, 1, 0, ksize=3) * 0.10
    picture = 128 + np.dstack([right, up]) * (1 - free[..., None])
    return Image.fromarray(np.uint8(np.dstack([picture, np.zeros_like(up)]).clip(0, 255).round()))


def yonder_of(rgb, ground, sky):
    """How far away what lies behind the meadow is: air makes far things blue and light, so what is warm or dark is near, and what lies lower in the picture is no farther than what is over it."""
    lab = to_lab(np.float32(rgb) / 255) * 100
    near = np.clip(np.maximum((lab[..., 2] - 1) / 6, (50 - lab[..., 0]) / 8), 0, 1) * (1 - sky) * ~ground
    free = np.float32(~ground)
    near = np.maximum.accumulate(soft(near, 14) / np.maximum(soft(free, 14), 0.05), 0)
    high = np.clip((np.argmax(ground, 0)[None] - np.arange(HIGH)[:, None]) / 600, 0, 1)
    near = np.clip(soft(near * (1 - 0.5 * high), 30), 0, 1) * (1 - sky)
    return 1 / ((1 - near) / YONDER + near / BEYOND)


def numbers_of(land, yonder):
    columns, rows = KNOTS
    at = lambda count, px: np.clip(np.round(np.arange(count + 1) / count * px), 0, px - 1).astype(int)
    spots = np.ix_(at(rows, HIGH), at(columns, WIDE))
    near = np.float32(255 * nearness(np.where(land.ground, land.far, yonder)))
    below = np.roll(near, -12, 0)
    lifted = np.where(land.ground, near, np.maximum(near, below))                                   # the grass on the edge belongs to the land
    beside = np.arange(HIGH)[:, None] - np.argmax(land.ground, 0)[None]                              # px under the edge of the land
    edge = np.exp(-(beside / 44.0) ** 2)
    near = near + (soft(lifted, 15) - near) * edge                                                   # over a breadth of the net the one goes over into the other: a jump would be steps in fog
    near = np.round(near[spots]).clip(1, 255).astype(np.uint8)
    return dict(horizon=HORIZON, slope=SLOPE, columns=columns, rows=rows, near=None, behind=base64.b64encode(near.tobytes()).decode())


def faded(rgb, land, trodden):
    """What lies over the meadow from autumn on (src/encounter/blossoms.js): grass where a flower was."""
    paint, seen = np.uint8(np.round(rgb)), cv2.erode(np.uint8(land.ground), np.ones((9, 9))) > 0
    def small(paint, base):
        light, rest = paint.max(2), base.max(2)
        pale = (light > rest + 20) & ((paint[..., 2] > paint[..., 1] * 0.76) & (light > 150) | (paint[..., 0] > paint[..., 1] + 1) & (light > 158))
        return (np.abs(paint - base).max(2) > 34) & (pale | (paint[..., 2] > paint[..., 1] + 8) & (light > 105)) & seen & (soft(trodden, 3) < 0.04)
    now, over = bloom.bare(paint, {'spot': small, 'top': 0, 'ways': [], 'least': 6, 'large': 900, 'grow': 3, 'reach': (160, 46)})
    now[over == 0] = 0
    return Image.fromarray(np.dstack([now, over]))


def write_numbers(name, rgb, land, sky):
    path = ART / 'deep' / f'meadow-{name}-wide.json'
    path.write_text(json.dumps(numbers_of(land, yonder_of(rgb, land.ground, sky)), separators=(',', ':')), encoding='utf-8', newline='\n')
    return path


def numbers_again(name):
    """Out of the finished pictures."""
    rgb, over = (np.asarray(Image.open(ART / path)) for path in (f'deep/meadow-{name}-wide-behind.webp', f'encounter/sky-meadow-{name}-wide.webp'))
    sky = np.zeros((HIGH, WIDE), np.float32)
    sky[:len(over)] = over[..., 3] / 255
    print(write_numbers(name, rgb[..., :3], land_of(MEADOWS[name], Chance(MEADOWS[name]['seed'])), sky).name)


def save(name, rgb, land, near, sky, trodden):
    deep, kept = ART / 'deep', []
    def keep(picture, path, **how):
        picture.save(path, 'WEBP', method=6, **how)
        kept.append(path)
    keep(Image.fromarray(np.uint8(np.round(rgb))), deep / f'meadow-{name}-wide-behind.webp', quality=74)
    keep(faded(rgb, land, trodden), deep / f'meadow-{name}-wide-behind-bare.webp', quality=60, alpha_quality=40)
    bare = leafless(rgb, name)
    if bare:                                                                                       # in snow the trees are always bare: it lies as on them
        winter, over, (left, top, wide, high) = bare
        piece = np.s_[top:top + high, left:left + wide]
        keep(Image.fromarray(np.uint8(np.dstack([np.where(over[piece][..., None] > 0, winter[piece], 0), over[piece] * 255]).round())), deep / f'meadow-{name}-wide-behind-boughs.webp', quality=70, alpha_quality=40)
        print('BOUGHS', (left, top), 'of', (wide, high))
    keep(faces_of(bare[0] if bare else rgb, land, near, sky), deep / f'meadow-{name}-wide-behind-shape.webp', quality=70)
    down = int(np.flatnonzero((sky > 0.02).any(1)).max() + 9) // 8 * 8
    keep(Image.fromarray(np.dstack([np.zeros((down, WIDE, 3), np.uint8), np.uint8(sky[:down] * 255)])), ART / 'encounter' / f'sky-meadow-{name}-wide.webp', quality=60, alpha_quality=70)
    numbers = write_numbers(name, rgb, land, sky)
    print(name, 'sky down to', down, 'px,', ', '.join(f'{path.name} {path.stat().st_size / 1024:.0f} KB' for path in [*kept, numbers]))


if __name__ == '__main__':
    given = [one for one in sys.argv[1:] if not one.startswith('--')]
    to = next((Path(one[5:]) for one in sys.argv if one.startswith('--to=')), None)
    for name in MEADOWS if '--numbers' in sys.argv else ():
        numbers_again(name)
    for name in () if '--numbers' in sys.argv else given[2:] or MEADOWS:
        rgb, land, near, sky, trodden = meadow_of(name, given[0], given[1], '--quick' in sys.argv)
        picture = Image.fromarray(np.uint8(np.round(rgb)))
        if to:
            picture.save(to / f'meadow-{name}.png')
            Image.fromarray(np.uint8(sky * 255)).save(to / f'meadow-{name}-sky.png')
            np.savez_compressed(to / f'meadow-{name}.npz', far=land.far[::8, ::8], ground=land.ground[::8, ::8])
        else: save(name, rgb, land, near, sky, trodden)
