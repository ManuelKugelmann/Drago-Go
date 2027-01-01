"""Trees that are painted into the far land of a meadow, without their leaves: for winter, as a piece of picture that lies over the painting (src/encounter/blossoms.js). Where a crown was goes on
what lies round it, every side of a ridge for itself; on the painted trunk grow boughs by numbers as on our bare oak (bare-oak.py), and its finest twigs are a haze. For build-meadows.py."""
import importlib
import random

import cv2
import numpy as np

oak = importlib.import_module('bare-oak')
TWIGS, AIR = np.float32((122, 104, 96)), np.float32((150, 170, 178))    # a crown of twigs from far away, and the air before it
FINER = 3           # boughs grow in a picture so many times as large
WIDER = 5           # px: so much more than a crown is covered, for the light round its leaves
HAZE = 0.46         # how much of what lies behind the finest twigs hide

# by meadow: px of its picture. crown: left, top, right, low; foot: where the painted trunk comes out of the crown, ground: how far down it goes, half: half as thick as it is; air: how much of the air lies before it
TREES = {
    'trees': (
        dict(crown=(792, 463, 907, 546), foot=(850, 540), ground=572, half=4.5, air=0.34),
        dict(crown=(967, 435, 1115, 561), foot=(1041, 552), ground=569, half=7.5, air=0.28),
        dict(crown=(845, 517, 986, 614), foot=(915, 606), ground=655, half=7, air=0.25),
        dict(crown=(1290, 523, 1391, 598), foot=(1343, 590), ground=597, half=4, air=0.40),
        dict(crown=(1442, 529, 1524, 640), foot=(1450, 626), ground=655, half=4.5, air=0.40),
        dict(crown=(1362, 520, 1473, 640), foot=(1402, 618), ground=636, half=5.5, air=0.38),
        dict(crown=(1553, 494, 1701, 620), foot=(1626, 608), ground=622, half=7, air=0.42),
    ),
}
# lines behind the crowns over which nothing goes, for on their two sides lies other land: crests of hills, the edge of a wood, of a rock
RIDGES = {
    'trees': (((700, 255), (897, 398), (987, 462), (1003, 466), (1018, 480), (1036, 484), (1052, 498), (1071, 503), (1088, 517), (1114, 527), (1160, 525), (1210, 534), (1290, 560), (1340, 594)),
              ((760, 571), (845, 571), (880, 567), (915, 569), (950, 566), (1000, 568), (1039, 569), (1041, 546), (1058, 551), (1075, 547), (1092, 553), (1115, 549), (1130, 551)),
              ((1285, 602), (1335, 594), (1377, 616), (1410, 624), (1470, 617), (1525, 613), (1560, 616), (1605, 621), (1640, 624), (1660, 619), (1677, 606), (1690, 590), (1707, 575), (1760, 564))),
}


def leaves_of(rgb, crown):
    """Which px are the leaves of this tree: its crown is known roughly, as an oval box; what reaches out of it is found by its colours."""
    left, top, right, low = crown
    aside = 24
    x0, y0, x1, y1 = max(0, left - aside), max(0, top - aside), right + aside, low + aside
    piece = np.uint8(rgb[y0:y1, x0:x1])
    down, across = np.mgrid[y0:y1, x0:x1]
    away = (np.abs((across - (left + right) / 2) / ((right - left) / 2)) ** 3 + np.abs((down - (top + low) / 2) / ((low - top) / 2)) ** 3) ** (1 / 3)
    known = np.where(away < 0.75, cv2.GC_FGD, np.where(away < 1.0, cv2.GC_PR_FGD, np.where(away < 1.15, cv2.GC_PR_BGD, cv2.GC_BGD))).astype(np.uint8)
    cv2.setRNGSeed(5)
    cv2.grabCut(piece[..., ::-1].copy(), known, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    mask = np.zeros(rgb.shape[:2], np.uint8)
    mask[y0:y1, x0:x1] = np.isin(known, (cv2.GC_FGD, cv2.GC_PR_FGD)) | (away < 1)
    return cv2.dilate(cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * WIDER + 1,) * 2))


def sides(shape, ridges):
    """Every piece of land between those lines has a number of its own. A line goes no farther than it is told."""
    down, across, land = np.arange(shape[0])[:, None], np.arange(shape[1]), np.zeros(shape, np.uint8)
    for n, ridge in enumerate(ridges):
        x, y = np.float64(ridge).T
        land += np.uint8(2 ** n * ((down >= np.interp(across, x, y)[None]) & (across >= x[0]) & (across <= x[-1])))
    return land


def evened(piece, hole, mine):
    """Every px of the hole becomes the middle of its four neighbours, until it is so everywhere: first in a smaller picture, for that is how it gets across."""
    free, around = np.float32(mine & (hole == 0)), np.float32(((0, 1, 0), (1, 0, 1), (0, 1, 0)))
    high, wide = hole.shape
    now = None
    for smaller, rounds in ((8, 160), (4, 120), (2, 80), (1, 30)):
        size = (-(-wide // smaller), -(-high // smaller))
        known = cv2.resize(free, size, interpolation=cv2.INTER_AREA)
        there = cv2.resize(piece * free[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(known, 1e-6)[..., None]
        inside = np.float32(cv2.resize(np.float32(mine), size, interpolation=cv2.INTER_AREA) > 0.3)
        fixed, count = (known > 0.3)[..., None], np.maximum(cv2.filter2D(inside, -1, around, borderType=cv2.BORDER_REPLICATE), 1)[..., None]
        now = np.full_like(there, there[fixed[..., 0]].mean(0)) if now is None else cv2.resize(now, size, interpolation=cv2.INTER_LINEAR)
        for _ in range(rounds):
            now = np.where(fixed, there, now)
            now = cv2.filter2D(now * inside[..., None], -1, around, borderType=cv2.BORDER_REPLICATE) / count
            now = np.where(inside[..., None] > 0, now, there)
    return now


def filled(piece, hole, side, chance):
    """What lies round a hole goes over from each of its edges to the others, and keeps to its own side; with the grain of the land round it."""
    piece = piece.astype(np.float32)
    now, free = piece.copy(), hole == 0
    for one in np.unique(side):
        mine = side == one
        if (mine & ~free).any() and (mine & free).sum() > 64: now = np.where((mine & ~free)[..., None], evened(piece, hole, mine), now)
    now = np.where(free[..., None], now, cv2.GaussianBlur(now, (0, 0), 0.9))
    grain = (piece - cv2.GaussianBlur(piece, (0, 0), 5))[free].std(0).mean()
    strokes = cv2.GaussianBlur(chance.standard_normal(hole.shape).astype(np.float32), (0, 0), 9, sigmaY=2.2)
    return now + (strokes / strokes.std() * min(grain, 5) * 0.6)[..., None] * hole[..., None]


def stems_of(crown, foot, half):
    """Which boughs leave the trunk, in px of the larger picture whose corner is that of the crown: so far as the crown reached."""
    left, top, right, low = crown
    x, y, thick = (foot[0] - left) * FINER, (foot[1] - top) * FINER, half * FINER
    high, wide, lean = y, (right - left) * FINER / 2, ((left + right) / 2 - foot[0]) / (low - top)
    return [((x, y + thick * 0.8), lean * 0.6, high * 0.96, thick * 0.88),
            ((x - thick * 0.3, y - high * 0.06), lean - 0.80, wide * 1.12, thick * 0.44), ((x + thick * 0.3, y - high * 0.10), lean + 0.78, wide * 1.12, thick * 0.44),
            ((x, y - high * 0.20), lean - 1.22, wide * 0.90, thick * 0.26), ((x, y - high * 0.25), lean + 1.18, wide * 0.90, thick * 0.26),
            ((x, y - high * 0.36), lean - 0.42, high * 0.62, thick * 0.30), ((x, y - high * 0.42), lean + 0.40, high * 0.58, thick * 0.30)]


def grown_on(now, tree, chance):
    """Boughs and the haze of their twigs on the land that goes on behind them."""
    left, top, right, low = tree['crown']
    aside = 26
    under = max(low, tree['ground']) + 4
    box = np.s_[max(0, top - aside):under, left - aside:right + aside]
    size = ((right - left + 2 * aside) * FINER, (under - max(0, top - aside)) * FINER)
    stems = [((x + aside * FINER, y + (top - max(0, top - aside)) * FINER), *rest) for (x, y), *rest in stems_of(tree['crown'], tree['foot'], tree['half'])]
    (x, y), thick = stems[0][0], tree['half'] * FINER
    trunk = (0, [(x - thick * 0.1, y + (tree['ground'] - tree['foot'][1]) * FINER), (x, y), (x, y - thick * 1.6)], [thick * 1.12, thick * 0.96, thick * 0.86])
    drawn = oak.painted(size, [*oak.grown(chance, stems), trunk]).resize((size[0] // FINER, size[1] // FINER), oak.Image.LANCZOS)
    boughs = np.asarray(drawn).astype(np.float32)
    down, across = np.mgrid[box[0].start:box[0].stop, box[1].start:box[1].stop]
    oval = np.hypot((across - (left + right) / 2) / ((right - left) / 2), (down - (top + low) / 2) / ((low - top) / 2))
    haze = cv2.GaussianBlur(boughs[..., 3] / 255, (0, 0), 7) * 1.5 + 0.25
    haze = (HAZE * np.clip(haze, 0, 1) * np.clip((1.06 - oval) / 0.4, 0, 1))[..., None]
    piece = now[box] * (1 - haze) + (TWIGS * (1 - tree['air']) + AIR * tree['air']) * haze
    air = (tree['air'] * np.clip((tree['foot'][1] - down) / (0.35 * (low - top)), 0.25, 1))[..., None]  # at its foot it has the colour of the painted trunk
    much, tone = boughs[..., 3:] / 255, boughs[..., :3] * (1 - air) + AIR * air
    much = much * np.clip((tree['ground'] + 2 - down) / 5, 0, 1)[..., None]                        # its foot runs out into the grass
    now[box] = piece * (1 - much) + tone * much


def leafless(rgb, name, seed=7):
    """-> the meadow with bare trees, how much of each px of it is another one (0 .. 1), and the box it all lies in: left, top, width, height; None for a meadow without such trees"""
    if name not in TREES: return None
    now, hole = np.float32(rgb).copy(), np.zeros(rgb.shape[:2], np.uint8)
    masks = [leaves_of(rgb, tree['crown']) for tree in TREES[name]]
    for tree, mask in zip(TREES[name], masks):
        (x, y), half = tree['foot'], tree['half'] * 1.9 + 1
        mask[y - 6:tree['ground'] - 3, round(x - half):round(x + half) + 1] = 1                    # its trunk goes, too, but for the root: it is drawn anew in one piece with its boughs
        hole |= mask
    land = sides(hole.shape, RIDGES.get(name, ()))
    for tree, mask in zip(TREES[name], masks):
        left, top, right, low = tree['crown']
        box = np.s_[max(0, top - 70):low + 70, max(0, left - 70):right + 70]
        new = filled(now[box], hole[box], land[box], np.random.default_rng(seed + left))
        soft = np.maximum(cv2.GaussianBlur(np.float32(mask[box]), (0, 0), 1.5), mask[box])[..., None]
        now[box] = now[box] * (1 - soft) + new * soft
        hole[mask > 0] = 0
    for n, tree in enumerate(TREES[name]): grown_on(now, tree, random.Random(seed + n))
    over = np.float32(np.abs(now - rgb).max(2) > 1.5)
    over = np.maximum(cv2.GaussianBlur(cv2.morphologyEx(over, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)), (0, 0), 1.2), over)
    over[over < 0.02] = 0
    down, across = np.flatnonzero(over.any(1)), np.flatnonzero(over.any(0))
    left, top = int(across[0]) // 8 * 8, int(down[0]) // 8 * 8
    return now.clip(0, 255), over, (left, top, (int(across[-1]) - left) // 8 * 8 + 8, (int(down[-1]) - top) // 8 * 8 + 8)
