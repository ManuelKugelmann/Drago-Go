"""The trees of the meadow by the same hand as those of the map: their flat crowns are hung with the map's own cards of leaves (sprites/tree-leaves, tree-card), in the
light and colours of the painting. No painting run.

  python scripts/leaf_crowns.py      writes the upright meadow's trees, public/art/deep/meadow-near.webp and encounter-meadow.webp
The wide meadow gets its leaves in carry_on.py (longer); field and river are made out of both: afterwards carry_on.py, build-field.py, build-river-bank.py.
A crown is built of masses, each lighter on top and darker below; the strong boughs are those of the painting and run into the leaves.
"""
import hashlib, io, json, subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
BEFORE = '9f1f60cf9'  # the commit with the upright trees as they were painted
CARDS = ('tree-leaves-1', 'tree-leaves-2', 'tree-card-1', 'tree-card-2', 'tree-card-3')
SHADE = (-21.5, 20)  # a and b of the dark green in the shadow of the large oak

# edge: outline of a flat crown, px of the painting. size: of a card. pale: what stands in front is the oak with its pale leaves. boughs: along the strong ones, from the trunk to the tip; thick: px there. front: what stands before it.
WIDE = (
    dict(size=122, edge=((552, 380), (590, 330), (640, 316), (690, 310), (725, 343), (772, 378), (797, 430), (812, 478), (838, 505), (832, 562), (800, 592), (765, 602), (720, 604), (650, 604), (606, 608), (590, 560), (560, 520)),
         boughs=(((687, 600), (671, 555), (643, 519), (606, 494)), ((695, 600), (709, 543), (713, 490)), ((703, 604), (739, 567), (770, 536))), thick=15, front=((470, 500), (529, 530), (553, 563), (577, 595), (592, 640), (590, 700), (470, 700))),
    dict(size=70, edge=((1098, 408), (1150, 380), (1190, 384), (1250, 408), (1268, 460), (1304, 480), (1302, 520), (1308, 560), (1272, 590), (1225, 594), (1180, 580), (1130, 590), (1080, 590), (1043, 550), (1026, 500), (1050, 466), (1085, 472), (1073, 445), (1098, 430)),
         boughs=(((1168, 600), (1157, 579), (1117, 555)), ((1171, 595), (1171, 547)), ((1172, 600), (1185, 583), (1205, 567), (1240, 556))), thick=11),
    dict(size=74, edge=((1735, 368), (1775, 350), (1830, 358), (1890, 373), (1927, 420), (1947, 455), (1972, 470), (1970, 530), (1945, 562), (1900, 580), (1840, 572), (1790, 572), (1740, 592), (1690, 582), (1652, 565), (1650, 520), (1698, 480), (1686, 440), (1698, 408)),
         boughs=(((1813, 592), (1801, 579), (1770, 563), (1722, 551)), ((1813, 592), (1809, 543), (1790, 510)), ((1815, 592), (1825, 575), (1850, 530))), thick=13),
    dict(size=126, edge=((2133, 490), (2150, 430), (2165, 400), (2185, 348), (2240, 318), (2290, 298), (2340, 283), (2385, 284), (2430, 292), (2462, 304), (2440, 340), (2420, 384), (2400, 440), (2425, 500), (2410, 545), (2368, 604), (2300, 610), (2240, 622), (2200, 602), (2170, 572), (2148, 530)),
         boughs=(((2357, 625), (2352, 540), (2378, 474)), ((2345, 620), (2304, 551), (2254, 521)), ((2351, 560), (2327, 463), (2276, 430))), thick=16, pale=True,
         front=((2520, 270), (2479, 296), (2459, 312), (2435, 328), (2435, 344), (2415, 384), (2399, 404), (2387, 427), (2407, 447), (2403, 475), (2415, 495), (2435, 499), (2435, 511), (2415, 535), (2403, 555), (2375, 583), (2371, 611), (2359, 631), (2359, 700), (2700, 700), (2700, 270))),
)
UPRIGHT = (
    dict(size=58, edge=((-60, 440), (12, 430), (14, 408), (45, 402), (68, 382), (98, 380), (120, 402), (155, 402), (168, 425), (184, 445), (180, 468), (205, 470), (219, 497), (205, 520), (220, 535), (222, 555), (205, 572), (150, 574), (128, 590), (100, 574), (40, 572), (-60, 572)),
         boughs=(((80, 598), (62, 575), (52, 545)), ((84, 598), (84, 545)), ((90, 598), (108, 570), (140, 554))), thick=12),
    dict(size=58, edge=((600, 408), (640, 404), (650, 396), (645, 366), (670, 352), (690, 346), (735, 352), (770, 366), (830, 370), (830, 572), (770, 572), (700, 580), (665, 594), (640, 584), (625, 594), (600, 582), (575, 568), (567, 548), (580, 535), (563, 520), (585, 495), (606, 474), (625, 462), (612, 452), (595, 436)),
         boughs=(((715, 600), (690, 565), (645, 553)), ((718, 600), (712, 545), (694, 508)), ((725, 600), (745, 565), (767, 545))), thick=16),
)


# the last of them, where no oak stands in front of it (build-fork.py)
WHOLE = ((2133, 490), (2150, 430), (2180, 346), (2255, 286), (2361, 271), (2451, 279), (2530, 300), (2530, 602), (2406, 602), (2315, 617), (2225, 610), (2165, 557))


def moved(tree, right, down):
    """The same tree in a painting that begins so many px further to the left and higher."""
    there = lambda points: [(x + right, y + down) for x, y in points]
    return {**tree, 'edge': there(tree['edge']), 'boughs': [there(line) for line in tree['boughs']], **({'front': there(tree['front'])} if 'front' in tree else {})}


def lab(rgb): return cv2.cvtColor(np.float32(rgb) / 255, cv2.COLOR_RGB2LAB)


def rgb(values): return np.clip(cv2.cvtColor(np.float32(values), cv2.COLOR_LAB2RGB), 0, 1) * 255


def leaves(names=CARDS):
    return [np.asarray(Image.open(ART / f'sprites/{name}.webp').convert('RGBA')).astype(np.float32) / 255 for name in names]


def apart(rng, places, least):
    """Of these places so many that each keeps its distance."""
    kept = []
    for p in places[rng.permutation(len(places))]:
        if all(np.hypot(*(p - q)) > least for q in kept): kept.append(p)
    return kept


def crown(part, tree, cards, rng):
    """One flat crown hung with leaves. part: the painting round it, rgb or rgba (a piece that stands in front). -> the same with leaves"""
    h, w = part.shape[:2]; size, own, solid = tree['size'], part[..., :3], part[..., 3] / 255 if part.shape[2] == 4 else None; L, a, b = np.moveaxis(lab(own), 2, 0)
    area = lambda points: cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(points)], 1)
    inside = area(tree['edge']); before = area(tree['front']) if 'front' in tree else np.zeros_like(inside)
    if tree.get('pale'):  # the edge of the oak in front leaf by leaf: its pale leaves are less yellow than this crown
        core, about = cv2.erode(before, np.ones((21, 21), np.uint8), borderValue=1), cv2.dilate(before, np.ones((17, 17), np.uint8)); before = np.maximum(core, about * cv2.morphologyEx(((L > 56) & (b < 37)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))
    round_it = cv2.dilate(inside, np.ones((29, 29), np.uint8)) * (1 - before)
    pen = (cv2.morphologyEx(L, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 7) & (round_it > 0)
    wood = np.clip((a + 8) / 5, 0, 1) * (L < 56); bare = cv2.inpaint(own.clip(0, 255).astype(np.uint8), cv2.dilate(pen.astype(np.uint8), np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA).astype(np.float32)
    # the light on the crown as it was painted, without lines and boughs; what is dark there has the green of the oak's shadow
    m = ((inside > 0) & (cv2.dilate(wood, np.ones((5, 5), np.uint8)) < .5) & ~pen & (a < -9)).astype(np.float32); m = m if solid is None else m * (solid > .9)
    wide = size * .13; tone = cv2.GaussianBlur(np.dstack([L, a, b]) * m[..., None], (0, 0), wide) / np.maximum(cv2.GaussianBlur(m, (0, 0), wide), .01)[..., None]; tone[..., 0] = np.maximum(tone[..., 0], 40)
    dark = np.clip((64 - tone[..., 0]) / 14, 0, 1); tone[..., 1] += (SHADE[0] - tone[..., 1]) * dark; tone[..., 2] += (SHADE[1] + .7 * (tone[..., 0] - 40) - tone[..., 2]) * dark
    ground = cv2.erode(inside, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(size * .6) | 1,) * 2), borderValue=1); ys, xs = np.nonzero(ground); places = np.stack([xs, ys], 1)
    masses = [(p, tone[p[1], p[0]], rng.normal(0, 4)) for p in apart(rng, places, size * .62)]; spots = []
    for x, y in apart(rng, places, size * .26):
        middle, light, more = min(masses, key=lambda one: np.hypot(*(one[0] - (x, y)))); up = float(np.clip((middle[1] - y) / (size * .34), -1.2, 1)); at = light * .72 + tone[y, x] * .28
        spots.append((at[0] + more + 8 * up, x, y, at))
    boughs = np.zeros((h, w), np.float32)
    for line in tree['boughs']:
        steps = np.concatenate([np.linspace(p, q, 24) for p, q in zip(line, line[1:])]); reach = np.linspace(tree['thick'], tree['thick'] * .42, len(steps)); tube = np.zeros((h, w), np.float32)
        for (x, y), r, fade in zip(steps, reach, np.clip(np.linspace(5, 0, len(steps)), 0, 1)): cv2.circle(tube, (round(x), round(y)), round(r), float(fade), -1) if tube[int(np.clip(y, 0, h - 1)), int(np.clip(x, 0, w - 1))] < fade else None
        boughs = np.maximum(boughs, tube)
    boughs = (cv2.GaussianBlur(boughs, (0, 0), 1) * cv2.GaussianBlur(wood.astype(np.float32), (0, 0), .6))[..., None]
    out, shown = bare, None if solid is None else np.where((round_it > 0) & (cv2.dilate(wood, np.ones((5, 5), np.uint8)) < .4), cv2.erode(solid, np.ones((7, 7), np.uint8)), solid).astype(np.float32); spots.sort(key=lambda one: one[0] + rng.normal(0, 2))
    drawn = False
    for light, x, y, at in spots:
        if light > 54 and not drawn: out = out * (1 - boughs) + own * boughs; drawn = True
        if not drawn or cv2.GaussianBlur(boughs[max(0, y - 9):y + 10, max(0, x - 9):x + 10], (0, 0), 4).max() < .2 or light > 66:
            wide = int(size * rng.uniform(.78, 1.15)); card = cards[rng.choice(len(cards), p=(.23, .23, .18, .18, .18))]; card = cv2.resize(card[:, ::-1] if rng.random() < .5 else card, (wide, wide), interpolation=cv2.INTER_AREA); card = cv2.warpAffine(card, cv2.getRotationMatrix2D((wide / 2, wide / 2), rng.uniform(-28, 28), 1), (wide, wide))
            x0, y0 = x - wide // 2, y - wide // 2; l, t, r, u = max(0, x0), max(0, y0), min(w, x0 + wide), min(h, y0 + wide); card = card[t - y0:u - y0, l - x0:r - x0]; cut = np.s_[t:u, l:r]
            alpha = card[..., 3] * (1 - before[cut]); grey = card[..., 0] - np.mean(card[..., 0][card[..., 3] > .5]) if (card[..., 3] > .5).any() else card[..., 0]
            leaf = rgb(np.dstack([np.clip(light - 2 + np.where(grey > 0, 27, 42) * grey, 20, 83), at[1] - 3 * grey, at[2] - 1 + 12 * grey])); out[cut] = out[cut] * (1 - alpha[..., None]) + leaf * alpha[..., None]
            if shown is not None: shown[cut] = np.maximum(shown[cut], alpha)
    if not drawn: out = out * (1 - boughs) + own * boughs
    return out if shown is None else np.dstack([out, shown * 255])


def hung(painting, trees=WIDE, seed=5):
    """A painting (rgb or rgba, 0 to 255) with leaves on the flat crowns of those trees."""
    out = np.float32(painting).copy(); H, W = out.shape[:2]; cards = leaves(); rng = np.random.default_rng(seed)
    for tree in trees:
        xs, ys = np.array(tree['edge']).T; l, t, r, u = max(0, xs.min() - 90), max(0, ys.min() - 90), min(W, xs.max() + 90), min(H, ys.max() + 90)
        out[t:u, l:r] = crown(out[t:u, l:r], moved(tree, -l, -t), cards, rng)
    return out


def main():
    notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text())
    for name, quality in (('deep/meadow-near', 84), ('encounter-meadow', 90)):
        was = Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{BEFORE}:public/art/{name}.webp'], cwd=ART, capture_output=True, check=True).stdout)); file = ART / f'{name}.webp'
        Image.fromarray(hung(np.asarray(was.convert('RGBA' if 'near' in name else 'RGB')), UPRIGHT).clip(0, 255).round().astype(np.uint8)).save(file, quality=quality, method=6); known[name] = hashlib.sha1(file.read_bytes()).hexdigest()
    notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')


if __name__ == '__main__': main()
