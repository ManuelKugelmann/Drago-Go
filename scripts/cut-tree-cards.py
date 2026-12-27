"""The cards the trees of the map are hung with, public/art/sprites/tree-card-<n>.webp: masses of leaves out of our own painted landscapes, laid over each other from the
ones behind to the ones in front, so that a crown on the map is of the same hand as a painted one. Without colour and without the light of the painting: every dab of leaves
has a height of its own, and the map lights them (leavesOf() in src/map/three/foliage.js), so the edge between sun and shade runs along the dabs as if painted.
And tree-boughs-<n>.webp, the tiers of the conifers, out of painted firs in the same way; tree-bark.webp: bark, unrolled; tree-petals.webp: blossoms, in their colours.

  python scripts/cut-tree-cards.py <folder with the paintings land-<name>.png> [folder]      writes into public/art/sprites/, or only into the folder
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from painted_firs import fir

SIDE, FINE = 256, 3  # px of a card; it is laid out so many times larger
FINER = 4  # so many times larger a mass is cut out: its edge is found between the points of the painting
# the masses: painting, how light its leaves are at least, how much greener than blue, a point in it, and round it (x, y in px of the painting)
MASSES = {
    'long': ('water', .50, 14, (225, 790), [(156, 800), (196, 768), (250, 735), (300, 728), (307, 765), (290, 785), (262, 800), (240, 812), (225, 824), (200, 837), (163, 850)]),
    'crest': ('water', .57, 14, (190, 715), [(130, 725), (160, 698), (185, 683), (218, 674), (285, 676), (292, 712), (250, 722), (215, 737), (205, 762), (175, 777), (130, 767)]),
    'wing': ('water', .47, 14, (145, 790), [(104, 772), (150, 758), (186, 778), (182, 803), (150, 827), (122, 834), (104, 818)]),
    'low': ('water', .47, 14, (150, 875), [(114, 850), (150, 842), (190, 848), (194, 878), (166, 905), (150, 915), (108, 908)]),
    'heart': ('forest', .50, 40, (255, 765), [(208, 772), (240, 742), (262, 733), (300, 735), (302, 768), (262, 792), (212, 815)]),
    'foot': ('forest', .55, 40, (165, 865), [(108, 850), (165, 833), (214, 860), (207, 887), (150, 908), (108, 917)]),
    'lap': ('forest', .50, 40, (255, 875), [(204, 892), (235, 850), (290, 845), (302, 875), (268, 928), (204, 912)]),
    'calm': ('fire', .40, 45, (1580, 625), [(1530, 655), (1560, 590), (1600, 584), (1648, 625), (1610, 662), (1560, 692), (1530, 680)]),
    'dome': ('fire', .40, 45, (1690, 565), [(1624, 580), (1650, 544), (1700, 515), (1747, 536), (1742, 580), (1700, 602), (1650, 627)]),
    'broad': ('fire', .40, 45, (1840, 545), [(1798, 530), (1860, 505), (1890, 555), (1850, 592), (1802, 585)]),
    'plain': ('fire', .42, 45, (1920, 670), [(1876, 665), (1920, 633), (1965, 645), (1960, 670), (1920, 705), (1885, 700)]),
    # single dabs of leaves
    'dab': ('water', .42, 14, (321, 776), [(311, 764), (330, 764), (330, 787), (311, 787)]),
    'fleck': ('water', .42, 14, (329, 724), [(320, 713), (338, 713), (338, 733), (320, 733)]),
    'spray': ('water', .47, 14, (296, 838), [(270, 815), (318, 815), (318, 848), (284, 857), (270, 845)]),
    'touch': ('water', .42, 14, (205, 882), [(198, 873), (213, 873), (213, 891), (198, 891)]),
    'tuft': ('forest', .47, 40, (328, 724), [(319, 713), (338, 713), (338, 733), (319, 733)]),
}
def light(im): return (im[..., 0] * .35 + im[..., 1] * .6 + im[..., 2] * .05) / 255


def cut(folder, name):
    """-> its light around its middle one, 0; how much of a pixel it covers"""
    painting, least, green, (x, y), around = MASSES[name]
    around = np.array(around)
    (left, top), (right, foot) = around.min(0) - 4, around.max(0) + 4
    im = np.asarray(Image.open(folder / f'land-{painting}.png').convert('RGB').crop((left, top, right, foot))).astype(np.float32)
    im = cv2.resize(im, None, fx=FINER, fy=FINER, interpolation=cv2.INTER_CUBIC)
    tone, inside = light(im), np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(inside, [(around - (left, top)) * FINER], 1)
    leaves = ((cv2.GaussianBlur(tone, (0, 0), 2.4) > least) & (cv2.GaussianBlur(im[..., 1] - im[..., 2], (0, 0), 2) > green) & (inside > 0)).astype(np.uint8)
    mass = cv2.morphologyEx(np.pad(leaves, 20), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))[20:-20, 20:-20]
    _, parts = cv2.connectedComponents(mass, connectivity=4)
    mass = (parts == parts[(y - top) * FINER, (x - left) * FINER]).astype(np.uint8)
    outline, _ = cv2.findContours(mass, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(mass, outline, -1, 1, cv2.FILLED)  # no holes
    if mass.sum() > 20000: mass = cv2.morphologyEx(mass, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))  # and no twigs
    # branches before it and the edge of what lies behind it are no light: there the leaves beside them go on
    sound = (cv2.erode(np.minimum(leaves, mass), np.ones((9, 9))) > 0).astype(np.float32)
    spread = cv2.GaussianBlur(tone * sound, (0, 0), 9) / np.maximum(cv2.GaussianBlur(sound, (0, 0), 9), 1e-3)
    sound = np.clip(cv2.GaussianBlur(sound, (0, 0), 3) * 2 - 1, 0, 1)
    tone = tone * sound + spread * (1 - sound)
    # the light of the painting goes from one side of a mass to the other: only what differs from dab to dab is left
    whole = mass.astype(np.float32)
    wide = .22 * max(mass.shape)
    tone = tone - cv2.GaussianBlur(tone * whole, (0, 0), wide) / np.maximum(cv2.GaussianBlur(whole, (0, 0), wide), 1e-3)
    rows, columns = np.nonzero(mass)
    box = np.s_[rows.min():rows.max() + 1, columns.min():columns.max() + 1]
    tone, whole = np.pad(tone[box], 16, mode='edge'), np.pad(whole[box], 16)
    tone = np.clip(tone / tone[whole > 0].std(), -2, 2).astype(np.float32)
    tone = cv2.bilateralFilter(tone, 0, .8, 4, borderType=cv2.BORDER_REPLICATE)  # calm dabs, each of one tone
    return tone, whole


COATS = [.22, .38, .53, .67, .80]  # how light each coat is, from behind to the front
# mass, middle x, y and width in shares of the card, turned by degrees, mirrored
CARDS = [
    [  # a broad one, the calm middle of a crown
        [('calm', .28, .55, .46, 10, 0), ('dome', .70, .52, .50, -20, 1), ('dome', .48, .66, .48, 160, 0), ('broad', .50, .36, .46, 20, 0)],
        [('foot', .34, .44, .46, 0, 0), ('low', .68, .58, .40, 0, 1), ('heart', .42, .68, .40, 14, 1)],
        [('crest', .47, .33, .54, 14, 0), ('lap', .72, .42, .34, 6, 1), ('wing', .27, .58, .30, 0, 0)],
        [('heart', .50, .48, .36, 10, 0), ('foot', .30, .37, .26, -6, 1)],
        [('lap', .57, .33, .22, 8, 0)],
    ],
    [  # another one, open to the right
        [('dome', .32, .50, .50, 20, 0), ('calm', .62, .62, .48, 200, 1), ('calm', .66, .40, .42, 0, 1), ('plain', .38, .70, .38, 40, 0)],
        [('low', .36, .60, .42, 0, 0), ('long', .56, .40, .58, 26, 0), ('foot', .74, .56, .34, -10, 1)],
        [('foot', .42, .38, .44, 4, 1), ('heart', .64, .62, .36, 16, 0), ('lap', .24, .54, .26, 0, 1)],
        [('wing', .38, .30, .28, -4, 1), ('lap', .66, .38, .30, 4, 0)],
        [('wing', .52, .46, .20, 0, 0)],
    ],
    [  # round and high
        [('plain', .48, .64, .48, 60, 0), ('calm', .56, .36, .48, 60, 0), ('dome', .36, .48, .42, 90, 0), ('broad', .66, .58, .38, 0, 1)],
        [('low', .56, .54, .44, 6, 1), ('foot', .40, .34, .42, 10, 0), ('lap', .38, .68, .36, 0, 0)],
        [('heart', .58, .36, .42, 24, 1), ('wing', .34, .53, .32, 0, 0), ('foot', .60, .68, .30, 0, 1)],
        [('lap', .46, .28, .30, 0, 0), ('low', .62, .50, .24, 0, 0)],
        [('foot', .40, .42, .20, 0, 1)],
    ],
    [  # flat and wide, for the foot of a crown and its sides
        [('crest', .40, .56, .62, 30, 0), ('dome', .70, .50, .44, -30, 0), ('calm', .26, .50, .38, -20, 1)],
        [('long', .52, .46, .66, 32, 0), ('foot', .28, .54, .34, 6, 1), ('wing', .78, .54, .30, 0, 1)],
        [('heart', .38, .42, .38, 20, 0), ('foot', .64, .46, .34, -4, 0)],
        [('lap', .50, .37, .28, 10, 1)],
    ],
    [  # flat, lighter to the left
        [('long', .56, .56, .62, 40, 1), ('broad', .28, .52, .36, 0, 0), ('dome', .66, .44, .40, 0, 1)],
        [('crest', .46, .46, .62, 20, 1), ('lap', .72, .58, .32, 0, 0)],
        [('foot', .32, .44, .36, 0, 0), ('low', .62, .44, .28, 10, 1)],
        [('wing', .42, .36, .26, 0, 0), ('heart', .70, .38, .20, 10, 1)],
    ],
    [  # small and close
        [('calm', .42, .54, .52, 30, 1), ('dome', .60, .50, .48, -20, 0)],
        [('foot', .46, .42, .50, 0, 0), ('heart', .58, .62, .42, 20, 1)],
        [('low', .40, .52, .34, 0, 0), ('lap', .62, .40, .34, 0, 1)],
        [('wing', .48, .34, .28, 6, 0)],
    ],
    [  # loose, for the rim
        [('plain', .40, .56, .40, 0, 0), ('dome', .62, .46, .40, 30, 0)],
        [('wing', .32, .48, .34, -10, 0), ('low', .60, .58, .32, 0, 1), ('heart', .60, .34, .32, 10, 0)],
        [('lap', .46, .44, .34, 0, 1)],
        [('foot', .58, .40, .18, 0, 0)],
    ],
    [  # loose, hanging down
        [('dome', .46, .40, .46, 40, 0), ('plain', .50, .64, .32, 90, 0)],
        [('foot', .42, .36, .40, 0, 1), ('wing', .60, .56, .32, -30, 1)],
        [('heart', .54, .40, .32, 10, 1), ('lap', .42, .58, .22, 40, 0)],
        [('wing', .44, .30, .22, 0, 0)],
    ],
]
SPREAD = (5, 25, 50, 75, 95), (.20, .37, .52, .66, .84)  # so light are the leaves of a card: this share of them (%) is darker than that. All cards are alike in it


def evened(tone, alpha):
    share, aim = SPREAD
    return np.interp(tone, [0, *np.percentile(tone[alpha > .5], share), 1], [0, *aim, 1])


def lay(card, shape, tone, mass, light_of, x, y, wide, turn, mirrored):
    """One mass onto the card: lighter at its head, where the sky is, darker at its foot, and a soft shade on what lies behind it"""
    px = SIDE * FINE
    if mirrored: tone, mass = tone[:, ::-1], mass[:, ::-1]
    h, w = mass.shape
    way = cv2.getRotationMatrix2D((w / 2, h / 2), turn, wide * px / w)
    way[:, 2] += np.array([x * px - w / 2, y * px - h / 2])
    tone, mass = (cv2.warpAffine(one.copy(), way, (px, px), flags=cv2.INTER_AREA if wide * px < w else cv2.INTER_CUBIC, borderMode=edge) for one, edge in ((tone, cv2.BORDER_REPLICATE), (mass, cv2.BORDER_CONSTANT)))
    mass = np.clip((cv2.GaussianBlur(mass, (0, 0), .6 * FINE) - .5) * 2.2 + .5, 0, 1)
    down = np.mgrid[0:px, 0:px][0].astype(np.float32) / px
    tone = np.clip(light_of + tone * .055 - (down - y) / wide * .20, .06, .97)
    cast = cv2.GaussianBlur(np.roll(mass, int(.022 * px), 0), (0, 0), .016 * px)
    card *= 1 - .26 * cast * (1 - mass)
    card += (tone - card) * mass
    np.maximum(shape, mass, out=shape)


DABS = ['dab', 'fleck', 'spray', 'touch', 'tuft']
LOOSE = [(16, .10), (15, .095), (13, .09), (9, .08), (6, .07)]  # single dabs at the edge of the masses of a coat, the way painted crowns end: how many, how wide


def loosen(card, shape, laid, light_of, many, wide, dabs, rng):
    px = SIDE * FINE
    outline = max(cv2.findContours((laid > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0]
    dy, dx = np.gradient(cv2.GaussianBlur(laid, (0, 0), .02 * px))
    for at in rng.permutation(len(outline))[:many]:
        x, y = outline[at]
        away = np.array([-dx[y, x], -dy[y, x]]) / max(1e-6, np.hypot(dx[y, x], dy[y, x]))
        size, name = wide * rng.uniform(.6, 1.3), dabs[rng.integers(len(dabs))]
        lay(card, shape, *name, light_of + rng.uniform(-.02, .07), x / px + away[0] * size * rng.uniform(-.2, .45), y / px + away[1] * size * rng.uniform(-.2, .45), size, rng.uniform(0, 360), rng.random() < .5)


def card_of(folder, coats, seed):
    px, rng, dabs = SIDE * FINE, np.random.default_rng(seed), [cut(folder, name) for name in DABS]
    card, shape = np.full((px, px), COATS[0], np.float32), np.zeros((px, px), np.float32)
    for light_of, masses, (many, wide) in zip(COATS, coats, LOOSE):
        laid = np.zeros((px, px), np.float32)
        for name, *where in masses: lay(card, laid, *cut(folder, name), light_of, *where)
        np.maximum(shape, laid, out=shape)
        loosen(card, shape, laid, light_of, many, wide, dabs, rng)
    rows, columns = np.nonzero(shape > .3)
    half, middle = max(np.ptp(rows), np.ptp(columns)) / 2 + 2 * FINE, [(at.min() + at.max()) / 2 for at in (columns, rows)]
    scale = SIDE / 2 / half
    way = np.float32([[scale, 0, SIDE / 2 - middle[0] * scale], [0, scale, SIDE / 2 - middle[1] * scale]])  # as large as it can be in its cell
    tone, alpha = (cv2.warpAffine(cv2.GaussianBlur(one, (0, 0), .42 / scale), way, (SIDE, SIDE), flags=cv2.INTER_LINEAR, borderMode=edge) for one, edge in ((card, cv2.BORDER_REPLICATE), (shape, cv2.BORDER_CONSTANT)))
    return evened(tone, alpha), alpha


# the tiers of the conifers: painted fir (scripts/painted_firs.py), from where to where of its height, from the tip down, and its outline there, in shares of its height: a narrow head under
# the next tier, a hem along the tips of the boughs, and the stem left out
TIERS = [
    ('fir', .61, .955, [(.43, .61), (.57, .61), (.65, .68), (.80, .74), (.80, .97), (.535, .97), (.535, .925), (.515, .945), (.50, .92), (.482, .945), (.47, .92), (.455, .94), (.44, .97), (.20, .97), (.20, .74), (.35, .68)]),
    ('spruce', .52, .935, [(.43, .52), (.57, .52), (.66, .60), (.82, .67), (.82, .97), (.55, .97), (.545, .915), (.527, .925), (.51, .90), (.49, .925), (.47, .905), (.455, .97), (.18, .97), (.18, .67), (.34, .60)]),
    ('fir', .03, .47, [(.30, .0), (.70, .0), (.70, .35), (.66, .46), (.60, .452), (.565, .425), (.545, .435), (.525, .41), (.51, .425), (.49, .415), (.47, .425), (.45, .41), (.43, .44), (.40, .425), (.34, .41), (.30, .35)]),
]


def tier_of(folder, name, top, foot, around):
    """-> a tier of painted boughs, evenly lit from one side to the other: what is left is how a bough stands out from those around it"""
    px = SIDE * FINE
    picture, shape = fir(folder, name, px)
    inside = np.zeros((px * 4, px * 4), np.uint8)
    cv2.fillPoly(inside, [np.round(np.array(around) * px * 4).astype(np.int32)], 255)
    tone, whole = light(picture * 255).astype(np.float32), shape.astype(np.float32)
    even = lambda one, wide, on=whole: cv2.GaussianBlur(one * on, (0, 0), wide) / np.maximum(cv2.GaussianBlur(on, (0, 0), wide), 1e-3)
    sound = cv2.erode(whole, np.ones((9, 9)))
    tone = tone * sound + even(tone, 5, sound) * (1 - sound)  # at the rim the boughs beside it go on
    tone = tone - even(tone, .05 * px)
    tone = tone / (even(np.abs(tone), .075 * px) + .012)
    tone = cv2.bilateralFilter(np.interp(tone, np.percentile(tone[whole > .5], (1, 99)), (0, 1)).astype(np.float32), 0, .12, 4)
    shape = np.minimum(shape, cv2.resize(inside, (px, px), interpolation=cv2.INTER_AREA) / 255.)[round(top * px):round(foot * px)]
    columns = np.nonzero((shape > .5).any(0))[0]
    middle, half = (columns.min() + columns.max()) / 2, np.ptp(columns) / 2 + 2 * FINE
    piece = np.s_[:, round(middle - half):round(middle + half)]
    tone, shape = tone[round(top * px):round(foot * px)][piece], shape[piece]
    scale = SIDE / max(shape.shape)
    tone, shape = (cv2.resize(one.astype(np.float32), None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA) for one in (tone, shape))
    print(name, 'width : height %.2f : %.2f' % (shape.shape[1] / SIDE, shape.shape[0] / SIDE))  # cut of TIERS in src/map/three/conifers.js
    return evened(tone, shape), shape


# the stem of a painted tree: x and y of its left edge from the head down, and of its right one. Rolled off it covers half of the way round, the other half is the same mirrored
STEM = 'forest', [(343, 962), (341, 975), (341, 990), (340, 1004), (339, 1016)], [(363, 962), (364, 975), (365, 990), (366, 1004), (367, 1016)]


def bark_of(folder):
    """-> bark, evenly lit: once round from left to right, without a seam to the sides and up"""
    painting, left, right = STEM
    im = np.asarray(Image.open(folder / f'land-{painting}.png').convert('RGB')).astype(np.float32) / 255
    high, half = SIDE, SIDE // 2
    ys = np.linspace(left[0][1], left[-1][1], high)
    edges = [np.interp(ys, [y for _, y in edge], [x for x, _ in edge]) for edge in (left, right)]
    turn = -np.cos(np.linspace(.16, .84, half) * np.pi) * .5 + .5  # rolled off a round stem
    xs = edges[0][:, None] + (edges[1] - edges[0])[:, None] * turn[None]
    piece = cv2.remap(im, xs.astype(np.float32), np.repeat(ys[:, None], half, 1).astype(np.float32), cv2.INTER_CUBIC)
    piece = np.hstack([piece, piece[:, ::-1]])
    piece = piece + (piece.mean((0, 1)) - np.stack([cv2.GaussianBlur(np.tile(piece[..., i], (3, 3)), (0, 0), 40)[SIDE:-SIDE, SIDE:-SIDE] for i in range(3)], -1)) * .85
    blend = np.clip(np.linspace(-1, 1, high) * 4 - 3, 0, 1)[:, None, None] * .5  # the foot goes over into the head of the next piece
    piece = piece * (1 - blend - blend[::-1]) + piece[::-1] * (blend + blend[::-1])
    tone = light(piece * 255)[..., None]
    return np.clip(np.array([.42, .335, .285]) * (1 + (tone / tone.mean() - 1) * .75), 0, 1), np.ones((high, SIDE), np.float32)


# bunches of blossoms: x, y, width and height in the painting
BUNCHES = 'sky', [(178, 640, 72, 56), (236, 640, 76, 60), (98, 716, 72, 58), (106, 842, 72, 56), (120, 770, 72, 56), (366, 700, 80, 60)]
PLACES = [(.30, .27, .36), (.68, .26, .38), (.17, .54, .34), (.47, .50, .36), (.80, .55, .34), (.34, .76, .32), (.64, .77, .32)]  # on a card: middle, width


def petals_of(folder):
    """-> bunches of blossoms, to be laid on a card of leaves"""
    px = SIDE * FINE
    im = np.asarray(Image.open(folder / f'land-{BUNCHES[0]}.png').convert('RGB')).astype(np.float32) / 255
    laid, shape = np.zeros((px, px), np.float32), np.zeros((px, px), np.float32)
    for k, (x, y, wide) in enumerate(PLACES):
        left, top, w, h = BUNCHES[1][k % len(BUNCHES[1])]
        piece = cv2.resize(im[top:top + h, left:left + w], None, fx=FINER, fy=FINER, interpolation=cv2.INTER_CUBIC)
        # white or pale mauve they are; what lies behind them is greener than blue. Towards the rim only the lightest petals are left
        down, across = np.mgrid[-1:1:piece.shape[0] * 1j, -1:1:piece.shape[1] * 1j]
        far = np.hypot(down, across)
        bright = light(piece * 255)
        petal = np.clip((cv2.GaussianBlur(bright, (0, 0), 1.5) - .80 - .17 * far ** 1.5) / .05, 0, 1) * np.clip((.09 - (piece[..., 1] - piece[..., 2])) / .05, 0, 1) * (far < 1.05)
        tone = np.clip((bright - .78) / .20, 0, 1)
        lay_flat(laid, shape, tone.astype(np.float32), petal.astype(np.float32), x, y, wide, (k * 47) % 60 - 30, k % 2 == 1)
    tone, alpha = (cv2.resize(one, (SIDE, SIDE), interpolation=cv2.INTER_AREA) for one in (laid, shape))
    shade, sun = np.array([.80, .66, .66]), np.array([1., .96, .86])
    return shade + (sun - shade) * tone[..., None], alpha


def lay_flat(card, shape, tone, mass, x, y, wide, turn, mirrored):
    px = SIDE * FINE
    if mirrored: tone, mass = tone[:, ::-1], mass[:, ::-1]
    h, w = mass.shape
    way = cv2.getRotationMatrix2D((w / 2, h / 2), turn, wide * px / w)
    way[:, 2] += np.array([x * px - w / 2, y * px - h / 2])
    tone, mass = (cv2.warpAffine(one.copy(), way, (px, px), flags=cv2.INTER_CUBIC, borderMode=edge) for one, edge in ((tone, cv2.BORDER_REPLICATE), (mass, cv2.BORDER_CONSTANT)))
    mass = np.clip((cv2.GaussianBlur(mass, (0, 0), .5 * FINE) - .5) * 3 + .5, 0, 1)
    card += (tone - card) * mass
    np.maximum(shape, mass, out=shape)


def save(out, name, tone, alpha):
    grey = tone if tone.ndim == 3 else np.dstack([tone] * 3)
    Image.fromarray((np.dstack([grey, alpha]).clip(0, 1) * 255).round().astype(np.uint8), 'RGBA').save(out / f'{name}.webp', quality=88, method=6)
    print(name, 'covers %.3f' % (alpha > .5).mean())


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('public/art/sprites')
    for n, coats in enumerate(CARDS, 1): save(out, f'tree-card-{n}', *card_of(folder, coats, n))
    for n, tier in enumerate(TIERS, 1): save(out, f'tree-boughs-{n}', *tier_of(folder, *tier))
    save(out, 'tree-bark', *bark_of(folder))
    save(out, 'tree-petals', *petals_of(folder))
