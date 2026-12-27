"""The fine cards of the trees near the child, and their stem, public/art/sprites/tree-leaves-<n>.webp, tree-needles.webp, tree-trunk.webp: small clear leaves, the crisp tips of
boughs and a gnarled stem on its roots, cut out of our own painted single trees and bushes. The leaves are laid over each other from the dark ones behind to the light ones in the sun.
Leaves and needles are without colour, as the cards of scripts/cut-tree-cards.py: the map lights both the same way and shows these near by only (src/map/view/solid/plant-materials.js).

  python scripts/cut-fine-cards.py [folder]      writes into public/art/sprites/, or only into the folder
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path('public/art')
SIDE, FINE = 256, 3  # px of a pad; it is laid out so many times larger
OAK, BUSH = 'garden/things/tree-green', 'encounter/bush'
# the masses: picture, how light its leaves are at least, a point in it, and round it (x, y in px of the picture)
MASSES = {
    'top': (OAK, .5, (330, 60), [(232, 0), (452, 0), (458, 78), (420, 112), (330, 116), (262, 134), (232, 120)]),
    'left': (OAK, .5, (200, 140), [(140, 70), (258, 70), (256, 128), (268, 160), (262, 206), (180, 236), (140, 200)]),
    'flame': (OAK, .5, (330, 180), [(252, 176), (290, 136), (352, 128), (392, 118), (410, 150), (412, 210), (360, 272), (300, 268), (250, 236)]),
    'wing': (OAK, .5, (450, 172), [(405, 130), (510, 130), (510, 215), (412, 215)]),
    'hand': (OAK, .5, (210, 270), [(150, 262), (196, 222), (272, 222), (276, 300), (232, 324), (158, 312)]),
    'palm': (OAK, .5, (420, 260), [(350, 220), (508, 220), (508, 322), (350, 322)]),
    'fist': (OAK, .46, (310, 350), [(262, 318), (368, 318), (368, 400), (262, 400)]),
    'soft': (BUSH, .48, (170, 80), [(60, 0), (262, 0), (262, 172), (60, 172)]),
    'sprig': (BUSH, .38, (95, 170), [(56, 140), (134, 140), (134, 208), (56, 208)]),
}
COATS = [.17, .33, .52, .72, .87]  # how light each coat is, from behind to the front
# mass, middle x, y and width in shares of the pad, turned by degrees, mirrored
PADS = [
    [
        [('soft', .27, .55, .42, -20, 0), ('top', .66, .60, .50, 14, 1), ('soft', .50, .36, .44, 160, 0), ('left', .45, .73, .34, 100, 0), ('flame', .78, .45, .36, 30, 0), ('hand', .15, .47, .24, -30, 1), ('palm', .85, .64, .24, 60, 0), ('hand', .62, .26, .24, 200, 0)],
        [('top', .33, .52, .52, -8, 0), ('flame', .66, .62, .50, -14, 0), ('soft', .60, .40, .46, 35, 1), ('hand', .40, .71, .32, 20, 0), ('palm', .85, .50, .24, -20, 1)],
        [('top', .36, .44, .48, -4, 0), ('palm', .66, .62, .38, -6, 0), ('left', .66, .38, .30, 78, 1), ('fist', .43, .67, .25, 8, 1), ('hand', .18, .55, .20, 30, 1)],
        [('flame', .37, .38, .44, 0, 0), ('hand', .66, .50, .30, 6, 1), ('fist', .29, .58, .21, 0, 0), ('fist', .59, .28, .18, 10, 1)],
        [('hand', .30, .33, .22, -10, 0), ('fist', .61, .46, .15, 0, 0)],
    ],
    [  # many boughs one above the other, higher than broad
        [('top', .46, .72, .50, 8, 0), ('soft', .60, .46, .46, 110, 0), ('left', .32, .52, .32, -10, 0), ('flame', .50, .28, .42, 6, 0), ('palm', .22, .70, .24, 10, 1), ('hand', .80, .66, .28, -20, 0), ('fist', .78, .30, .22, 20, 0), ('hand', .74, .46, .34, 60, 1), ('fist', .20, .40, .2, -40, 0)],
        [('flame', .40, .66, .48, 10, 1), ('top', .56, .42, .46, 0, 0), ('hand', .74, .62, .28, 8, 1), ('left', .27, .46, .25, 10, 0), ('palm', .52, .80, .26, -4, 0)],
        [('palm', .40, .60, .36, 0, 1), ('hand', .70, .49, .30, -4, 0), ('top', .46, .34, .36, 6, 1), ('fist', .56, .74, .21, 0, 0), ('sprig', .21, .58, .15, 0, 0)],
        [('palm', .44, .32, .30, -8, 0), ('fist', .33, .52, .22, 0, 1), ('hand', .67, .44, .21, 10, 0), ('sprig', .52, .60, .13, 10, 1)],
        [('fist', .39, .27, .17, 0, 0), ('sprig', .30, .47, .12, 0, 0), ('sprig', .64, .38, .11, 0, 1)],
    ],
]
SPREAD = (5, 25, 50, 75, 95), (.18, .36, .52, .67, .86)  # so light are the leaves of a card: this share of them (%) is darker than that, about as on the painted cards
LOOSE = [(26, 0, .058), (22, 1, .056), (16, 2, .054), (12, 3, .050), (8, 4, .046)]  # single leaves at the edge of the masses of a coat: how many, how light, how long


def light(im): return (im[..., 0] * .35 + im[..., 1] * .6 + im[..., 2] * .05) / 255


def cut(name):
    """-> its light around its middle one, 0; how much of a pixel it covers"""
    picture, least, (x, y), around = MASSES[name]
    im = np.asarray(Image.open(ART / f'{picture}.webp').convert('RGBA')).astype(np.float32)
    tone, inside = light(im), np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(inside, [np.array(around)], 1)
    leaves = ((cv2.GaussianBlur(tone, (0, 0), .8) > least) & (im[..., 3] > 120) & (inside > 0)).astype(np.uint8)
    leaves = cv2.morphologyEx(np.pad(leaves, 20), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))[20:-20, 20:-20]
    _, parts = cv2.connectedComponents(leaves, connectivity=4)
    mass = (parts == parts[y, x]).astype(np.uint8)
    outline, _ = cv2.findContours(mass, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(mass, outline, -1, 1, cv2.FILLED)  # no holes
    # the dark line at its edge and the cracks in it are no light: there the leaves beside them go on
    sound = ((cv2.erode(mass, np.ones((5, 5))) > 0) & (tone > least)).astype(np.float32)
    spread = cv2.GaussianBlur(tone * sound, (0, 0), 3) / np.maximum(cv2.GaussianBlur(sound, (0, 0), 3), 1e-3)
    tone = np.where(sound > 0, tone, spread)
    rows, columns = np.nonzero(mass)
    box = np.s_[rows.min():rows.max() + 1, columns.min():columns.max() + 1]
    tone, mass = np.pad(tone[box], 6, mode='edge'), np.pad(mass[box].astype(np.float32), 6)
    return tone - np.median(tone[mass > 0]), mass


def lay(pad, shape, own, mass, coat, x, y, wide, turn, mirrored):
    px = SIDE * FINE
    if mirrored: own, mass = own[:, ::-1], mass[:, ::-1]
    h, w = mass.shape
    way = cv2.getRotationMatrix2D((w / 2, h / 2), turn, wide * px / w)
    way[:, 2] += np.array([x * px - w / 2, y * px - h / 2])
    own, mass = (cv2.warpAffine(one.copy(), way, (px, px), flags=cv2.INTER_CUBIC) for one in (own, mass))
    mass = np.clip((cv2.GaussianBlur(mass, (0, 0), .5 * FINE) - .5) * 3 + .5, 0, 1)  # as if set with a brush: no corners from the small picture
    # lighter to the upper left, darker to the lower right, and a soft shade on what lies behind it
    down, across = np.mgrid[0:px, 0:px].astype(np.float32) / px
    slant = -((across - x) * .7 + (down - y)) / wide
    tone = np.clip(COATS[coat] + own * [.5, .8, 1.1, 1.2, 1.1][coat] + slant * [.03, .06, .09, .10, .08][coat], .08, .95)
    cast = cv2.GaussianBlur(np.roll(mass, (int(.02 * px), int(.012 * px)), (0, 1)), (0, 0), .018 * px)
    pad *= 1 - .30 * cast * (1 - mass)
    pad += (tone - pad) * mass
    np.maximum(shape, mass, out=shape)


def leaf(px, x, y, turn, long):
    """One pointed leaf from its foot at x, y -> how much of a pixel it covers"""
    along = np.linspace(0, 1, 9)
    bow = np.sin(np.pi * along ** .8) * .19
    out = [(x + long * (np.cos(turn) * a - np.sin(turn) * b), y + long * (np.sin(turn) * a + np.cos(turn) * b)) for a, b in [*zip(along, bow), *zip(along[::-1], -bow[::-1])]]
    mask = np.zeros((px, px), np.uint8)
    cv2.fillPoly(mask, [np.round(np.array(out) * px * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return mask.astype(np.float32) / 255


def loosen(pad, shape, coat, laid, rng):
    """Leaves that stand out of the masses of a coat, outwards, more to the light than away from it"""
    px = SIDE * FINE
    many, _, long = LOOSE[coat]
    outline = max(cv2.findContours((laid > .5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0]
    soft = cv2.GaussianBlur(laid, (0, 0), .02 * px)
    dy, dx = np.gradient(soft)
    for at in rng.permutation(len(outline))[:many]:
        x, y = outline[at]
        turn = np.arctan2(-dy[y, x], -dx[y, x]) + rng.normal() * .55
        size = long * rng.uniform(.75, 1.25)
        mask = leaf(px, x / px - np.cos(turn) * size * .3, y / px - np.sin(turn) * size * .3, turn, size)
        pad += (np.clip(COATS[coat] + rng.normal() * .05 + .03, .1, .95) - pad) * mask
        np.maximum(shape, mask, out=shape)


def pad_of(coats, seed):
    """-> a card, as large as it can be in its cell"""
    px, rng = SIDE * FINE, np.random.default_rng(seed)
    pad, shape = np.full((px, px), COATS[0], np.float32), np.zeros((px, px), np.float32)
    for coat, masses in enumerate(coats):
        laid = np.zeros((px, px), np.float32)
        for name, *where in masses: lay(pad, laid, *cut(name), coat, *where)
        np.maximum(shape, laid, out=shape)
        loosen(pad, shape, coat, laid, rng)
    rows, columns = np.nonzero(shape > .3)
    half, middle = max(np.ptp(rows), np.ptp(columns)) / 2 + 2 * FINE, [(at.min() + at.max()) / 2 for at in (columns, rows)]
    scale = SIDE / 2 / half
    way = np.float32([[scale, 0, SIDE / 2 - middle[0] * scale], [0, scale, SIDE / 2 - middle[1] * scale]])
    tone, alpha = (cv2.warpAffine(cv2.GaussianBlur(one, (0, 0), .42 / scale), way, (SIDE, SIDE), flags=cv2.INTER_LINEAR, borderMode=edge) for one, edge in ((pad, cv2.BORDER_REPLICATE), (shape, cv2.BORDER_CONSTANT)))
    share, aim = SPREAD
    return np.interp(tone, [0, *np.percentile(tone[alpha > .5], share), 1], [0, *aim, 1]), alpha


# the hem of a painted spruce and of a painted fir, one above the other on their card: from left to right, its foot, and its outline: under the tier above it, and without the stem
HEMS = [
    ('sprites/tree-spruce', (56, 328), 309, [(50, 215), (112, 222), (125, 227), (150, 223), (165, 227), (182, 231), (200, 227), (215, 223), (235, 232), (258, 225), (272, 227), (334, 227), (334, 312), (213, 312), (211, 299), (200, 301), (193, 300), (184, 306), (178, 301), (170, 299), (166, 312), (50, 312)]),
    ('sprites/tree-fir', (54, 330), 318, [(50, 210), (118, 208), (140, 212), (160, 216), (175, 212), (190, 222), (200, 233), (212, 224), (240, 237), (255, 244), (262, 225), (300, 222), (334, 225), (334, 320), (216, 320), (213, 304), (206, 311), (200, 305), (196, 299), (187, 311), (178, 303), (170, 299), (166, 320), (50, 320)]),
]


def needles():
    card, shape = np.full((SIDE, SIDE), .5, np.float32), np.zeros((SIDE, SIDE), np.float32)
    for n, (picture, (left, right), foot, around) in enumerate(HEMS):
        wide = right - left
        box, px = (left, foot - wide // 2, right, foot), (SIDE * FINE, SIDE * FINE // 2)
        im = np.asarray(Image.open(ART / f'{picture}.webp').convert('RGBA').crop(box).resize(px, Image.LANCZOS)).astype(np.float32)
        inside = np.zeros(px[::-1], np.uint8)
        cv2.fillPoly(inside, [np.round((np.array(around) - box[:2]) * px[0] / wide * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        own = cv2.morphologyEx(np.minimum(inside, im[..., 3].round().astype(np.uint8)), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
        own = cv2.erode(own, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) / np.float32(255)
        # the dark line at its edge is no light: there the needles beside it go on
        tone, sound = light(im), cv2.erode((own > .5).astype(np.float32), np.ones((9, 9)))
        even = lambda one, much, on: cv2.GaussianBlur(one * on, (0, 0), much) / np.maximum(cv2.GaussianBlur(on, (0, 0), much), 1e-3)
        tone = tone * sound + even(tone, 5, sound) * (1 - sound)
        whole = (own > .5).astype(np.float32)
        tone = tone - .8 * even(tone, .10 * px[0], whole)
        tone, own = (cv2.resize(one, (SIDE, SIDE // 2), interpolation=cv2.INTER_AREA) for one in (tone, own))
        share, aim = SPREAD
        at = np.s_[n * SIDE // 2:(n + 1) * SIDE // 2]
        card[at], shape[at] = np.interp(tone, np.percentile(tone[own > .5], share), aim), own
    return card, shape


# the stem of the garden's tree: from this point of the picture on so many px to the right and up; its edges without the dark line around them, from the head down
TRUNK, FROM, REACH = 'garden/things/tree-green', (238, 698), 250
EDGES = [(343, 440), (341, 455), (334, 484), (330, 505), (330, 545), (328, 572), (323, 600), (315, 622), (303, 642), (288, 656), (270, 666), (250, 678), (238, 690), (238, 706)], [
    (390, 440), (391, 455), (396, 484), (398, 505), (399, 545), (401, 580), (407, 606), (416, 630), (430, 650), (446, 663), (464, 670), (478, 680), (486, 692), (486, 706)]
WOOD, CRACK = np.array([.47, .365, .285]), .42  # its colour, and how dark its cracks are at most


def trunk():
    """-> the stem, evenly lit: what is left is how ridges and roots stand out from each other"""
    left, foot = FROM
    box = left, foot - REACH, left + REACH, foot
    im = np.asarray(Image.open(ART / f'{TRUNK}.webp').convert('RGBA').crop(box).resize((SIDE * FINE,) * 2, Image.LANCZOS)).astype(np.float32)
    inside = np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(inside, [np.round((np.array(EDGES[0] + EDGES[1][::-1]) - box[:2]) * SIDE * FINE / REACH * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    shape = np.minimum(inside / 255., np.clip((im[..., 3] / 255 - .5) * 3 + .5, 0, 1)).astype(np.float32)
    tone, whole = light(im), (shape > .5).astype(np.float32)
    even = lambda one, wide: cv2.GaussianBlur(one * whole, (0, 0), wide) / np.maximum(cv2.GaussianBlur(whole, (0, 0), wide), 1e-3)
    tone = tone / even(tone, .11 * SIDE * FINE) ** .85
    tone, shape = (cv2.resize(one, (SIDE, SIDE), interpolation=cv2.INTER_AREA) for one in (tone / np.median(tone[whole > 0]), shape))
    return np.clip(WOOD * np.clip(tone, CRACK, 1.5)[..., None], 0, 1), shape


def save(out, name, tone, alpha):
    Image.fromarray((np.dstack([tone if tone.ndim == 3 else np.dstack([tone] * 3), alpha]) * 255).round().astype(np.uint8), 'RGBA').save(out / f'{name}.webp', quality=88, method=6)
    print(name, 'covers %.3f' % (alpha > .5).mean())


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'sprites'
    for n, coats in enumerate(PADS, 1): save(out, f'tree-leaves-{n}', *pad_of(coats, n))
    save(out, 'tree-needles', *needles())
    save(out, 'tree-trunk', *trunk())
