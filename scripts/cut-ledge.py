"""What stands in front in the overview of the home stands on rock: python scripts/cut-ledge.py <folder with left.png, right.png, goals.png>
-> public/art/base/front-{left,right}.webp, public/art/things/goals.webp

Painted with FLUX.2 klein 4B (Apache 2.0) on our own computer, after the rock of the home itself (public/art/deep/home.webp) on plain magenta, and the notice board after its
older picture with a roof of old shingles on plain grey."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

ART = Path(__file__).resolve().parent.parent / 'public/art'
KEY = np.float32([1, .08, .95])
SCALE = .56  # px of the piece for one painted: twice of what a phone shows
CUT = {'left': (0, 84, 668, 424), 'right': (176, 72, 1152, 412)}  # the edge of the page is on the outer side; the lower side is below the window


def read(folder, name):
    return np.asarray(Image.open(Path(folder) / f'{name}.png').convert('RGB')).astype(np.float32) / 255


def as_in_the_cavern(picture):
    """Stone, moss and lines in the tones of the rock around the openings: darker, greyer, the shadows no longer violet, the moss olive, the lines dark brown."""
    lab = to_lab(picture); light, a, b = (lab[..., k] for k in range(3)); moss = cv2.GaussianBlur(np.clip((b - a - .06) / .06, 0, 1), (0, 0), 1.5)
    stone = np.dstack([.10 + light * .74, a * .5 + .003, b * .5 + .012]); green = np.dstack([.09 + light * .70, -.030 + .15 * (a + .05), .046 + .3 * (b - .09)])
    lab = stone + (green - stone) * moss[..., None]; lab[..., 0] = np.maximum(lab[..., 0], .25); return to_rgb(lab.astype(np.float32)).astype(np.float32)


def whole(colour, alpha, sure):
    """The colour of the rim is that of the painted thing next to it, so nothing of the ground is left in it."""
    near = ndi.distance_transform_edt(~sure, return_distances=False, return_indices=True)
    return Image.fromarray((np.dstack([np.where(sure[..., None], colour, colour[near[0], near[1]]), alpha]).clip(0, 1) * 255 + .5).astype(np.uint8))


folder = sys.argv[1]
for name, box in CUT.items():
    picture = read(folder, name)
    ground = np.median(picture[:40].reshape(-1, 3), 0)
    pink = np.minimum(picture[..., 0], picture[..., 2]) - picture[..., 1]  # how much of the magenta is in it: rock, moss and lines have next to none
    alpha = 1 - np.clip((pink - .12) / (np.minimum(ground[0], ground[2]) - ground[1] - .3), 0, 1)
    picture = as_in_the_cavern(picture)
    piece = whole(picture, alpha, ndi.binary_erosion(alpha > .97, iterations=1)).crop(box)
    piece = piece.resize((round(piece.width * SCALE), round(piece.height * SCALE)), Image.LANCZOS)
    piece.save(ART / f'base/front-{name}.webp', quality=86, method=6)
    print(name, piece.size, (ART / f'base/front-{name}.webp').stat().st_size)

if (Path(folder) / 'goals.png').exists():
    board = read(folder, 'goals')
    ground = np.median(np.concatenate([board[:30].reshape(-1, 3), board[-30:].reshape(-1, 3)]), 0)
    apart = np.abs(board - ground).max(-1)
    mask = np.full(apart.shape, cv2.GC_PR_BGD, np.uint8)
    mask[apart > .16] = cv2.GC_PR_FGD
    mask[apart > .4] = cv2.GC_FGD
    mask[:24], mask[-24:], mask[:, :24], mask[:, -24:] = [cv2.GC_BGD] * 4
    cv2.grabCut((board[..., ::-1] * 255).astype(np.uint8).copy(), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    solid = ndi.binary_fill_holes(np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)))
    names, _ = ndi.label(solid)
    solid = names == np.bincount(names[solid]).argmax()
    piece = whole(board, cv2.GaussianBlur(ndi.binary_erosion(solid).astype(np.float32), (0, 0), .9), ndi.binary_erosion(solid, iterations=3))
    piece = piece.crop(piece.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    piece = piece.resize((240, round(240 * piece.height / piece.width)), Image.LANCZOS)
    piece.save(ART / 'things/goals.webp', quality=88, method=6)
    print('goals', piece.size, (ART / 'things/goals.webp').stat().st_size)
