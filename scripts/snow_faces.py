"""Which way the ground and the trees of the meeting places face, so that snow lies on them as one cover and no thing has a rim (red: to the right, green: up, 128: not at all).

  python scripts/snow_faces.py      mountain and forest: closes the small holes flowers, ferns and roots left in public/art/deep/<place>-behind-shape.webp and -wide-;
                                    on the leaves at the lake snow lies as a painter would lay it (laden), on the rocks there along their upper edges (capped), on those of the mountain in streaks (streaked);
                                    in the town it gets an edge (edged);
                                    the upright meadow: writes meadow-behind-shape.webp and meadow-near-shape.webp out of its painting
The wide meadow's is written by carry_on.py (faces); field and river bank take theirs from the meadow. No painting run. Runs after leaf_crowns.py.
"""
import io, subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from leaf_crowns import ART, UPRIGHT, lab

BEFORE = 'a5e9817a8'  # the commit with the shapes of mountain and forest as shape-places.py made them
BEFORE_LAKE = 'cddb101ef'  # the same for the lake
BEFORE_TOWN = '341b403ed'  # and for the town
ROCKS, SHORE = {'mountain-wide': 0.565}, {'water-wide': 0.525, 'water': 0.525}  # the row down to which rocks stand bare, and leaves hang, as a share of the height; the upright mountain has enough snow without
MOSS = {'water-wide': ((1532, 504, 46, 58), (1540, 74, 32, 54)), 'water': ((464, 502, 30, 62), (452, 64, 36, 74))}  # green spots on bare rock, no leaves: left, top, width, height, px of the painting
HOLES = {'mountain-wide': (0.50, 61), 'mountain': (0.50, 45), 'forest-wide': (0.55, 61), 'forest': (0.55, 45)}  # from which row on, as a share of the height; so large a hole is closed, px
# where the snow of the forest ends towards the pale trees far behind: the row; where the path comes through and how broad it is, how far it lies lower there; from which row down nothing lies on the trees; shares
BANK = {'forest-wide': (0.574, 0.545, 0.075, 0.03, 0.33), 'forest': (0.563, 0.73, 0.17, 0.045, 0.36)}
# trunks down to where they stand in the snow, px of the painting (2944 x 1344): what lies on them says stuck
TRUNKS = {'forest-wide': (
    ((0, 0), (185, 0), (160, 400), (150, 800), (170, 950), (205, 1090), (225, 1150), (110, 1175), (0, 1185)),
    ((425, 0), (660, 0), (690, 500), (695, 800), (715, 950), (780, 1080), (850, 1165), (760, 1175), (640, 1160), (520, 1185), (440, 1130), (385, 1040), (362, 1010), (385, 950), (400, 800), (425, 400)),
    ((930, 0), (1040, 300), (1005, 600), (1010, 850), (1060, 940), (1095, 1005), (1060, 1030), (980, 975), (850, 990), (805, 990), (860, 900), (890, 750), (905, 500)),
    ((1130, 0), (1310, 0), (1300, 700), (1330, 830), (1385, 915), (1330, 920), (1240, 855), (1055, 840), (1090, 800), (1125, 700), (1150, 500)),
    ((1830, 0), (1950, 300), (1975, 500), (2010, 700), (2012, 850), (2000, 900), (1960, 945), (1880, 985), (1800, 935), (1745, 925), (1800, 880), (1830, 800), (1842, 650), (1835, 500)),
    ((2015, 0), (2120, 300), (2125, 600), (2140, 800), (2168, 945), (2100, 960), (2060, 995), (1935, 1095), (1905, 1095), (1985, 1000), (2005, 900), (2015, 700)),
    ((2285, 0), (2295, 300), (2320, 500), (2325, 750), (2310, 870), (2290, 950), (2247, 1010), (2247, 1075), (2300, 1080), (2400, 1000), (2550, 1052), (2500, 1000), (2440, 900), (2410, 700), (2380, 400), (2345, 0)),
    ((2670, 0), (2670, 400), (2660, 700), (2640, 900), (2620, 1050), (2580, 1155), (2650, 1180), (2750, 1165), (2850, 1190), (2944, 1175), (2944, 0)))}
LEVEL, HILL = 213, 197  # green of the ground, and of the hills behind it: snow lies thinner there


def grain(painting, size):
    """The painting's own light and dark, fine: what makes the ground lively."""
    grey = cv2.cvtColor(cv2.resize(painting, size, interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY).astype(np.float32); return grey - cv2.GaussianBlur(grey, (0, 0), 6)


def crowned(up, side, trees, share, L):
    """Leaves hold snow where the light falls on them, a tree more on its upper half. share: of a pixel of the painting, across and down."""
    h, w = up.shape; rows = np.arange(h)[:, None]
    for tree in trees:
        edge = np.float32(tree['edge']) * share; m = cv2.GaussianBlur(cv2.erode(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(edge)], 1), np.ones((5, 5), np.uint8), borderValue=1).astype(np.float32), (0, 0), 1.5); (left, top), (right, foot) = edge.min(0), edge.max(0)
        across, down = (np.arange(w)[None] - (left + right) / 2) / (right - left) * 2, (rows - top) / (foot - top); lit = np.clip((L - 52) / 22, 0, 1)
        up = up * (1 - m) + m * (lit * np.clip(88 - 62 * down, 0, 88) + 8); side = side * (1 - m) + m * np.clip(across, -1, 1) * 62
    return up, side


def before(piece, size, trees):
    """The shape of what stands in front, a piece cut out (rgba): trees, a fence, flowers. Snow lies on what is light in it."""
    H, W = piece.shape[:2]; w, h = size; alpha = piece[..., 3:].astype(np.float32) / 255; own = piece[..., :3] * alpha + np.array((150, 170, 110), np.float32) * (1 - alpha); own = own.astype(np.uint8)
    L = lab(cv2.resize(own, size, interpolation=cv2.INTER_AREA))[..., 0]; up, side = crowned(np.clip((L - 45) / 40, 0, 1) * 70, np.zeros((h, w), np.float32), trees, (w / W, h / H), L)
    light = grain(own, size); return np.dstack([128 + side + cv2.Sobel(light, cv2.CV_32F, 1, 0, ksize=3) * 0.10, 128 + up + np.clip(light, -40, 40) * 0.5, np.zeros((h, w), np.float32)]).clip(0, 255).round().astype(np.uint8)


def faces(painting, size, trees=(), ground=0.475):
    """The shape of a meadow. painting: rgb, 0 to 255; size: of the shape (width, height); trees: its flat crowns (leaf_crowns.py); ground: the row the near ground begins in, as a share."""
    H, W = painting.shape[:2]; w, h = size; small = cv2.resize(painting, size, interpolation=cv2.INTER_AREA); L, a, b = np.moveaxis(lab(small), 2, 0); light = grain(painting, size); rows = np.arange(h)[:, None] / h
    land = ((a < -8) & (b > -6)).astype(np.uint8); land = cv2.morphologyEx(cv2.morphologyEx(land, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); land[int(ground * h):] = 1
    _, marks = cv2.connectedComponents(land); land = cv2.GaussianBlur((marks == marks[-1, w // 2]).astype(np.float32), (0, 0), 1)
    near = np.clip((rows - ground) / 0.03, 0, 1); up = (HILL + (LEVEL - HILL) * near - 128) * land; side = np.full((h, w), -9, np.float32) * land
    up, side = crowned(up, side, trees, (w / W, h / H), L)
    dark = np.clip((44 - L) / 12, 0, 1) * near  # fence, stems and blades in the foreground stand up: they stay to be seen
    green = 128 + up - 46 * dark * land + np.clip(light, -40, 40) * 0.5 * land; red = 128 + side + cv2.Sobel(light, cv2.CV_32F, 1, 0, ksize=3) * 0.10 * land
    return np.dstack([red, green, np.zeros((h, w), np.float32)]).clip(0, 255).round().astype(np.uint8)


def closed(shape, top, hole):
    """A shape whose small holes in the ground are closed: flowers, ferns, roots."""
    green = shape[..., 1].astype(np.float32); up = cv2.morphologyEx(green, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (hole, hole))); up = cv2.GaussianBlur(up, (0, 0), 3) + (green - cv2.GaussianBlur(green, (0, 0), 4)).clip(-10, 10)
    m = np.clip((np.arange(len(shape))[:, None] / len(shape) - top) / 0.05, 0, 1); out = shape.astype(np.float32); out[..., 1] = green * (1 - m) + np.maximum(green, up) * m; return out.clip(0, 255).round().astype(np.uint8)


def cloud(size, across, along, seed):
    """Soft spots, so large across and along, px; spread 1."""
    spots = cv2.GaussianBlur(np.random.default_rng(seed).standard_normal(size[::-1]).astype(np.float32), (0, 0), sigmaX=across, sigmaY=along); return spots / spots.std()


def laden(shape, painting, what, most, spots):
    """Snow on leaves, in patches with an edge: on what lies uppermost in each of them, and where the painting has it light. what: 1 where they are; most: how much of them it may cover, 0 to 1;
    spots: how large the patches are across and along, px of a shape 672 high."""
    h, w = what.shape; k = h / 672; m = cv2.GaussianBlur(what.astype(np.float32), (0, 0), 1.2 * k); wide = cv2.copyMakeBorder(what, 60, 60, 60, 60, cv2.BORDER_REPLICATE).astype(np.float32)
    top = sum(np.clip(cv2.Sobel(cv2.GaussianBlur(wide, (0, 0), s * k), cv2.CV_32F, 0, 1, ksize=3)[60:-60, 60:-60] * s * k * 0.30, 0, 1) for s in (6, 16)) / 2
    grey = lab(cv2.resize(painting, (w, h), interpolation=cv2.INTER_AREA))[..., 0]; mean = lambda q, s: cv2.GaussianBlur(q * m, (0, 0), s) / (cv2.GaussianBlur(m, (0, 0), s) + 1e-3)
    lit = mean(grey, 1.6 * k) - mean(grey, 22 * k); lit = np.clip(lit / (lit[what > 0].std() + 1e-3), -2, 2)
    score = 1.5 * top + 0.42 * lit + 0.25 * cloud((w, h), spots[0] * k, spots[1] * k, 6); lies = np.clip((score - np.quantile(score[what > 0], 1 - most)) / 0.16 + 0.5, 0, 1) * m
    out = shape.astype(np.float32); out[..., 1] = out[..., 1] * (1 - m) + (np.minimum(out[..., 1], 150) * (1 - lies) + 222 * lies) * m; return out.clip(0, 255).round().astype(np.uint8)


def streaked(shape, painting, what, most, reach=26):
    """Snow on a mountain: thick at the top, and thinner towards its foot, in streaks that run down along the folds drawn in the rock. what: 1 where rock is; most: how much of it is covered, 0 to 1; reach: how long the streaks are, px of a shape 672 high."""
    h, w = what.shape; k = h / 672; m = what.astype(np.float32); L = lab(cv2.resize(painting, (w, h), interpolation=cv2.INTER_AREA))[..., 0].astype(np.float32); blur = lambda q, s: cv2.GaussianBlur(q, (0, 0), s * k)
    right, down = (cv2.Sobel(blur(L, 1.2), cv2.CV_32F, *way) * m for way in ((1, 0), (0, 1))); turn = 0.5 * np.arctan2(2 * blur(right * down, 11), blur(right * right, 11) - blur(down * down, 11)) + np.pi / 2
    falls = np.where(np.sin(turn) < 0, -1, 1); across, along = np.float32(np.cos(turn) * falls), np.float32(np.sin(turn) * falls); at = lambda q, x, y: cv2.remap(q, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    grains = blur(np.random.default_rng(7).standard_normal((h, w)).astype(np.float32), 1.5); streak = grains.copy()
    for way in (2, -2):  # every spot is the mean of what lies along the fold, up and down
        x, y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
        for _ in range(int(reach * k / 2)):
            dx, dy = at(across, x, y), at(along, x, y); long = np.hypot(dx, dy) + 1e-6; x += way * dx / long; y += way * dy / long; streak += at(grains, x, y)
    crest, foot = np.where(what.any(0), what.argmax(0), h), np.where(what.any(0), h - 1 - what[::-1].argmax(0), h); high = 1 - np.clip((np.arange(h)[:, None] - crest) / np.maximum(foot - crest, 40 * k), 0, 1)
    lit = blur(L, 2) - blur(L, 14); score = blur(np.float32(2.3 * high + 0.62 * streak / streak[what > 0].std() + 0.42 * np.clip(lit / (lit[what > 0].std() + 1e-3), -2, 2)), 0.9); edge = np.quantile(score[what > 0], 1 - most)
    for sign in (1, -1):  # no crumbs, neither of snow nor of rock
        _, parts, stats, _ = cv2.connectedComponentsWithStats(np.uint8(sign * (score - edge) > 0) * what); score[np.isin(parts, 1 + np.flatnonzero(stats[1:, 4] < 60 * k * k))] = edge - sign * 0.3
    lies = np.clip((score - edge) / 0.24 + 0.5, 0, 1) * blur(m, 0.8); m = blur(m, 1.2)
    out = shape.astype(np.float32); out[..., 1] = out[..., 1] * (1 - m) + (np.minimum(out[..., 1], 146) * (1 - lies) + 222 * lies) * m; return out.clip(0, 255).round().astype(np.uint8)


def edged(shape, painting):
    """The same snow, but with an edge: where it lay like mist it follows the leaves and tiles that are drawn there."""
    h, w = shape.shape[:2]; k = h / 672; up = shape[..., 1].astype(np.float32); lies = np.clip((up / 127.5 - 1.3) / 0.45, 0, 1); own = cv2.GaussianBlur(grain(painting, (w, h)), (0, 0), 0.8 * k); own /= own.std() + 1e-3
    lies = np.clip((cv2.GaussianBlur(lies, (0, 0), 1.2 * k) + 0.07 * np.clip(own, -2, 2) - 0.46) / 0.13 + 0.5, 0, 1)
    _, parts, stats, _ = cv2.connectedComponentsWithStats(np.uint8(lies > 0.5)); lies[np.isin(parts, 1 + np.flatnonzero(stats[1:, 4] < 40 * k * k))] = 0
    out = shape.astype(np.float32); out[..., 1] = np.minimum(up, 146) * (1 - lies) + np.maximum(up, 222) * lies; return out.clip(0, 255).round().astype(np.uint8)


def rocks(painting, shape, ground):
    """1 where bare rock stands against the sky, which has no shape. ground: the row under which stones lie in the grass and have their cover already, as a share."""
    size = shape.shape[1::-1]; L, a, b = np.moveaxis(lab(cv2.resize(painting, size, interpolation=cv2.INTER_AREA)), 2, 0); solid = np.abs(shape[..., :2].astype(np.float32) - 128).sum(2) > 12
    rock = np.uint8(solid & (a > -12) & (b < 25) & (L < 87) & ~((a < -5) & (b > 3))); rock[np.arange(size[1])[:, None] / size[1] > ground + 0.014 * cloud(size, 26, 9, 8)] = 0  # the snow drifts up at their feet
    rock = cv2.morphologyEx(cv2.morphologyEx(rock, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); rock = cv2.morphologyEx(rock, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
    many, parts, stats, _ = cv2.connectedComponentsWithStats(rock); return np.uint8(np.isin(parts, 1 + np.flatnonzero((stats[1:, 4] > 900) & (stats[1:, 1] < 0.42 * size[1]))))


def leaves(painting, size, shore, moss=()):
    """1 where leaves hang over the rocks above the water; the rocks are greenish too, but pale. moss: of MOSS."""
    L, a, b = np.moveaxis(lab(cv2.resize(painting, size, interpolation=cv2.INTER_AREA)), 2, 0); leaf = np.uint8((a < -5) & (b > 6) & (L < 80) & (np.hypot(a, b) > 19)); leaf[int(shore * size[1]):] = 0; k = size[1] / painting.shape[0]
    for left, top, wide, high in moss: leaf[int(top * k):int((top + high) * k) + 1, int(left * k):int((left + wide) * k) + 1] = 0
    return cv2.morphologyEx(cv2.morphologyEx(leaf, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))


def ledges(painting, size, shore):
    """The lines a rock ends at towards the top: they lie more or less level, and it is lighter under them than over them. -> the parts, numbered, and those that count: (number, left, top, width, height)"""
    w, h = size; k = h / 672; L = lab(painting)[..., 0].astype(np.float32); plain = cv2.morphologyEx(L, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)); small = lambda q: cv2.resize(q, size, interpolation=cv2.INTER_AREA)
    ink = small(cv2.dilate(np.clip((plain - L - 9) / 9, 0, 1), np.ones((3, 3), np.uint8))); right, down = (cv2.Sobel(cv2.GaussianBlur(ink, (0, 0), 1.2 * k), cv2.CV_32F, *way) for way in ((1, 0), (0, 1)))
    wide = lambda q: cv2.GaussianBlur(q, (0, 0), 5 * k); level = wide(down * down) - wide(right * right); level = level / (np.hypot(level, 2 * wide(right * down)) + 1e-6)
    n = int(9 * k); over = np.zeros((2 * n + 1, 1), np.float32); over[:n] = 1 / n; brighter = cv2.filter2D(small(plain), -1, over[::-1]) - cv2.filter2D(small(plain), -1, over)
    edge = np.uint8(ink * np.clip((level - 0.05) / 0.5, 0, 1) * np.clip((brighter - 1.5) / 4, 0, 1) > 0.3); edge[int(shore * h - 8 * k):] = 0
    _, parts, stats, _ = cv2.connectedComponentsWithStats(edge, connectivity=8); return parts, [(i, *stats[i, :4]) for i in range(1, len(stats)) if stats[i, 2] >= 22 * k]


def capped(shape, painting, leaf, shore, deep=19):
    """Snow on the rocks above the water: a layer under each upper edge, thickest in its middle, nothing on their walls. leaf: 1 where leaves hang, that stays as it is; deep: px of a shape 672 high."""
    h, w = leaf.shape; k = h / 672; parts, those = ledges(painting, (w, h), shore); wave = np.clip(1 + 0.28 * cloud((w, h), 9 * k, 9 * k, 5), 0.4, 2); lies, rows = np.zeros((h, w), np.float32), np.arange(h)
    for i, left, top, wide, high in those:
        own = parts[top:top + high, left:left + wide] == i
        for x in np.flatnonzero(own.any(0)):
            y = top + np.argmax(own[:, x]); thick = deep * k * np.clip(wide / (80 * k), 0.45, 1) * np.sqrt(min(1, min(x + 1, wide - x) / (18 * k))) * wave[y, left + x]
            lies[:, left + x] = np.maximum(lies[:, left + x], np.clip(y + thick - rows + 0.5, 0, 1) * (rows >= y - 1.5 * k))
    lies = np.clip((cv2.GaussianBlur(lies, (0, 0), k) - 0.3) / 0.4, 0, 1); L, a, b = np.moveaxis(lab(cv2.resize(painting, (w, h), interpolation=cv2.INTER_AREA)), 2, 0)
    falls = cv2.GaussianBlur(cv2.morphologyEx(np.uint8((a < -8) & (L > 74) & (b < 14)), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), k)
    rock = 1 - cv2.GaussianBlur(cv2.dilate(leaf, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), k); rock[int(shore * h - 4 * k):] = 0; lies = lies * (1 - np.clip(2 * falls, 0, 1))
    out = shape.astype(np.float32); out[..., 1] = out[..., 1] * (1 - rock) + (np.minimum(out[..., 1], 146) * (1 - lies) + 222 * lies) * rock; return out.clip(0, 255).round().astype(np.uint8)


def stuck(m, painting):
    """The snow at the trunks (m: 1 where they are), 0 to 1: it lies on their roots and sticks to the side the wind came from, a band from the edge inwards, broader and narrower with the bark, with gaps."""
    h, w = m.shape; rows = np.arange(h)[:, None] / h; wide = np.pad(m, ((40, 40), (40, 40)), mode='edge'); trim = lambda q: q[40:-40, 40:-40]  # past the edge of the painting a trunk goes on
    far = trim(cv2.distanceTransform(wide, cv2.DIST_L2, 5)); soft = cv2.GaussianBlur(wide.astype(np.float32), (0, 0), 9); right, down = (trim(cv2.Sobel(soft, cv2.CV_32F, *way, ksize=3)) for way in ((1, 0), (0, 1))); steep = np.hypot(right, down) + 1e-4
    cloud = lambda across, along, seed: (lambda q: q / q.std())(cv2.GaussianBlur(np.random.default_rng(seed).standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=across, sigmaY=along))
    bark = grain(painting, (w, h)); bark /= bark[m > 0].std() + 1e-3; rim = cv2.dilate(m, np.ones((9, 9), np.uint8))
    roots = np.clip((np.clip((down / steep - 0.22) / 0.3, 0, 1) * 0.026 * h * (1 + 0.35 * cloud(7, 4, 9)) - far) / 2.5, 0, 1) * rim * np.clip((rows - 0.5) / 0.08, 0, 1)
    broad = 0.0062 * w * np.clip(cloud(3, 24, 3) * 0.75 + cloud(2, 5, 13) * 0.3 + bark * 0.22 + 0.1 + 0.7 * np.clip((rows - 0.35) / 0.35, 0, 1) - 0.3 * np.clip((0.2 - rows) / 0.2, 0, 1), 0, 1.9)
    return np.maximum(roots, np.clip((right / steep - 0.45) / 0.3, 0, 1) * np.clip((broad - far) / 1.6 + 0.5, 0, 1) * (broad > 1.2) * rim)


def banked(shape, row, path, broad, lower, bare):
    """The snow between the trees ends in a bank, behind which the pale trees stand: numbers of BANK."""
    h, w = shape.shape[:2]; rows = np.arange(h)[:, None] / h; k = h / 672; wave = lambda along, seed: cloud((w, 1), along * k, 1, seed)[0]
    bank = row + 0.006 * wave(38, 11) + 0.0022 * wave(9, 12) + lower * np.exp(-((np.arange(w) / w - path) / broad) ** 2); past = np.clip((rows - bank) / 0.004 + 0.5, 0, 1)
    out = shape.astype(np.float32); out[..., 1] = np.maximum(np.where(rows < bare, out[..., 1], np.minimum(out[..., 1], 142 + 113 * past)), 226 * past); return out.round().astype(np.uint8)


def bare(shape, trunks, painted, painting):
    """Little snow on the trunks (stuck); where they stand in it their edge is uneven. painted: the size the trunks are measured in."""
    if not trunks: return shape
    h, w = shape.shape[:2]; m = np.zeros((h, w), np.uint8)
    for trunk in trunks: cv2.fillPoly(m, [np.int32(np.float32(trunk) * (w / painted[0], h / painted[1]))], 1)
    lies = stuck(m, painting)
    rough = cv2.GaussianBlur(np.random.default_rng(4).standard_normal((h, w)).astype(np.float32), (0, 0), 5); rough /= rough.std(); edge = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3.4); m = np.clip((edge - 0.46 + rough * 0.10 * np.clip(edge * (1 - edge) * 5, 0, 1)) * 3.2 + 0.5, 0, 1)
    out = shape.astype(np.float32); out[..., 1] = np.maximum(out[..., 1] * (1 - m) + np.minimum(out[..., 1], 142) * m, 128 + 88 * lies); return out.round().astype(np.uint8)


def main():
    for name, (top, hole) in HOLES.items():
        was = subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/{name}-behind-shape.webp'], cwd=ART, capture_output=True, check=True).stdout
        own = np.asarray(Image.open(io.BytesIO(was)).convert('RGB')); shape = closed(own, top, hole); painting = np.asarray(Image.open(ART / f'deep/{name}-behind.webp').convert('RGB'))
        if name in ROCKS: shape = streaked(shape, painting, rocks(painting, own, ROCKS[name]), 0.5)
        if name in BANK: shape = banked(shape, *BANK[name])
        Image.fromarray(bare(shape, TRUNKS.get(name, ()), (2944, 1344), painting)).save(ART / f'deep/{name}-behind-shape.webp', quality=80, method=6)
    for name, shore in SHORE.items():
        was = subprocess.run(['git', 'show', f'{BEFORE_LAKE}:public/art/deep/{name}-behind-shape.webp'], cwd=ART, capture_output=True, check=True).stdout; shape = np.asarray(Image.open(io.BytesIO(was)).convert('RGB'))
        painting = np.asarray(Image.open(ART / f'deep/{name}-behind.webp').convert('RGB')); leaf = leaves(painting, shape.shape[1::-1], shore, MOSS[name])
        Image.fromarray(laden(capped(shape, painting, leaf, shore), painting, leaf, 0.62, (7, 4))).save(ART / f'deep/{name}-behind-shape.webp', quality=80, method=6)
    for name in ('town-wide', 'town'):
        was = subprocess.run(['git', 'show', f'{BEFORE_TOWN}:public/art/deep/{name}-behind-shape.webp'], cwd=ART, capture_output=True, check=True).stdout
        Image.fromarray(edged(np.asarray(Image.open(io.BytesIO(was)).convert('RGB')), np.asarray(Image.open(ART / f'deep/{name}-behind.webp').convert('RGB')))).save(ART / f'deep/{name}-behind-shape.webp', quality=80, method=6)
    behind, near = (np.asarray(Image.open(ART / f'deep/meadow-{part}.webp').convert(mode)) for part, mode in (('behind', 'RGB'), ('near', 'RGBA')))
    for part, shape in (('behind', faces(behind, (384, 672), ground=0.49)), ('near', before(near, (384, 672), UPRIGHT))): Image.fromarray(shape).save(ART / f'deep/meadow-{part}-shape.webp', quality=80, method=6)


if __name__ == '__main__': main()
