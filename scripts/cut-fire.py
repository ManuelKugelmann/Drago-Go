"""The fire of learning (src/quests/flame-view.js) out of its painted pictures: python scripts/cut-fire.py <folder with bowl.png, flame.png, ice.png>
-> public/art/things/{fire-bowl,fire-bowl-bare,flame,ice}.webp

Painted with FLUX.2 klein 4B (Apache 2.0) on our own computer: the bowl on plain pale grey, flame and ice on black. What shines or is clear is cut by how bright it is, so it is
see-through where it is dark; the bowl by its own outline, once with the turf it stands on (the evening hill) and once without (a cavern's floor)."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent.parent / 'public/art/things'
# the lower edge of the bowl, along its ink line, as [x, y] of the original
EDGE = [[97, 340], [102, 380], [115, 418], [135, 454], [162, 506], [192, 534], [231, 554], [254, 559], [270, 557], [296, 568], [340, 575], [384, 577.5], [428, 577], [466, 571], [486, 561], [500, 559.5], [527, 556], [566, 542], [602, 512], [628, 485], [654, 447], [671, 404], [678, 345]]
CALM = .86  # of the colour of the flame: warm, not a sweet


def fitted(picture, wide):
    picture = picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 6 else 0).getbbox())
    return picture.resize((wide, round(wide * picture.height / picture.width)), Image.LANCZOS)


def save(name, colour, alpha, wide):
    rgba = Image.fromarray((np.dstack([colour, alpha]).clip(0, 1) * 255 + .5).astype(np.uint8))
    done = fitted(rgba, wide)
    done.save(OUT / f'{name}.webp', quality=86, method=6)
    print(name, done.size, (OUT / f'{name}.webp').stat().st_size)


def above(edge, shape):
    """What lies above that line, with a soft end; the line itself still belongs to it."""
    fine = 8
    body = np.zeros((shape[0] * fine, shape[1] * fine), np.uint8)
    cv2.fillPoly(body, [np.round(np.float32([[edge[0][0], 0], *edge, [edge[-1][0], 0]]) * fine).astype(np.int32)], 255)
    return cv2.GaussianBlur(cv2.resize(body, shape[::-1], interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), .8)


def read(folder, name):
    return np.asarray(Image.open(Path(folder) / f'{name}.png').convert('RGB')).astype(np.float32) / 255


folder = sys.argv[1]

bowl = read(folder, 'bowl')
ground = np.median(np.concatenate([bowl[:40].reshape(-1, 3), bowl[-40:].reshape(-1, 3)]), 0)
mask = np.full(bowl.shape[:2], cv2.GC_PR_BGD, np.uint8)
apart = np.abs(bowl - ground).max(-1)
mask[apart > .22] = cv2.GC_PR_FGD
mask[apart > .45] = cv2.GC_FGD
mask[:30], mask[-30:], mask[:, :30], mask[:, -30:] = [cv2.GC_BGD] * 4
cv2.grabCut((bowl[..., ::-1] * 255).astype(np.uint8).copy(), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
solid = ndi.binary_fill_holes(np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)))
names, _ = ndi.label(solid)
solid = names == np.bincount(names[solid]).argmax()
alpha = cv2.GaussianBlur(ndi.binary_erosion(solid, iterations=1).astype(np.float32), (0, 0), .9)
near = ndi.distance_transform_edt(~ndi.binary_erosion(solid, iterations=3), return_distances=False, return_indices=True)
save('fire-bowl', bowl[near[0], near[1]], alpha, 260)
save('fire-bowl-bare', bowl[near[0], near[1]], np.minimum(alpha, above(EDGE, alpha.shape)), 260)

flame = read(folder, 'flame')
bright = flame.max(-1)
body = ndi.binary_fill_holes(bright > .35)
alpha = np.where(ndi.binary_erosion(body, iterations=6), 1, np.clip(bright / .85, 0, 1) * cv2.GaussianBlur(body.astype(np.float32), (0, 0), 2))
colour = flame / np.maximum(np.where(alpha > .02, np.minimum(alpha, 1), 1)[..., None], .3)
grey = colour @ np.float32([.299, .587, .114])
save('flame', grey[..., None] + (colour - grey[..., None]) * CALM, alpha, 170)

ice = read(folder, 'ice')
bright = ice.max(-1)
body = cv2.GaussianBlur(ndi.binary_erosion(ndi.binary_fill_holes(bright > .2), iterations=1).astype(np.float32), (0, 0), 1)
alpha = np.clip(.22 + bright * .85, 0, 1) * body  # the block itself is a little there, even where it is clear
save('ice', np.clip(ice / np.maximum(bright, .35)[..., None] * np.clip(bright + .25, 0, 1)[..., None], 0, 1), alpha, 132)
