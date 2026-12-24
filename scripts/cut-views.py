"""What is seen of a cavern's world from outside, through its opening in the rock: python scripts/cut-views.py [world ...]   -> public/art/base/view-<world>.webp

A piece of the world's own painting (data/worlds.js), so the child sees where the way in leads. floor: the ground of the cavern with its boulders, cut from
public/art/base-cavern.webp; it lies in front of every view."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
OUT = ART / 'base'
SHAPE = 0.5   # height to width of a view
MIDDLE = 0.46 # so far down in it lies the horizon; base.css keeps this line in the middle of the opening
VIEWS = {'nests': ('world-nests', 0.52), 'pantry': ('start-dusk', 0.485), 'play': ('encounter-meadow', 0.45), 'nook': ('deep/library-behind', 0.45),
         'cave-fire': ('cave-fire', 0.5), 'cave-ice': ('cave-ice', 0.53), 'cave-water': ('cave-water', 0.53), 'cave-desert': ('encounter-desert', 0.5), 'cave-forest': ('encounter-forest', 0.566), 'cave-mountain': ('encounter-mountain', 0.573)}  # the painting, and its horizon (share of its height)
# the boulders of the cavern, shares of the picture; between them the ground ends at EDGE
EDGE = 0.80
LEFT = [(0, 0.72), (0.045, 0.70), (0.07, 0.59), (0.115, 0.57), (0.19, 0.60), (0.25, 0.68), (0.285, 0.78), (0.29, EDGE)]
RIGHT = [(0.735, EDGE), (0.74, 0.74), (0.80, 0.65), (0.87, 0.56), (0.93, 0.53), (0.955, 0.58), (0.96, 0.69), (1, 0.72)]


def view(name, source, horizon):
    picture = Image.open(ART / f'{source}.webp').convert('RGB')
    high = round(picture.width * SHAPE)
    start = round(picture.height * horizon - high * MIDDLE)
    picture.crop((0, start, picture.width, start + high)).save(OUT / f'view-{name}.webp', quality=80, method=6)
    print(name, picture.width, high, (OUT / f'view-{name}.webp').stat().st_size // 1024, 'KB')


def floor():
    picture = np.asarray(Image.open(ART / 'base-cavern.webp').convert('RGB'))
    h, w = picture.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    cv2.fillPoly(mask, [np.round(np.array([*LEFT, *RIGHT, (1, 1), (0, 1)]) * (w, h)).astype(np.int32)], 1)
    sure, never = cv2.erode(mask, np.ones((17, 17), np.uint8)), cv2.dilate(mask, np.ones((17, 17), np.uint8))
    marks = np.where(sure > 0, cv2.GC_FGD, np.where(never == 0, cv2.GC_BGD, np.where(mask > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD))).astype(np.uint8)
    cv2.grabCut(picture[..., ::-1].copy(), marks, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    found = np.isin(marks, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    found = cv2.morphologyEx(cv2.morphologyEx(found, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    alpha = np.clip(cv2.GaussianBlur(found.astype(np.float32), (0, 0), 1.2) * 1.4 - 0.3, 0, 1)
    top = np.flatnonzero(alpha.max(axis=1) > 0)[0]
    out = np.dstack([picture, np.round(alpha * 255).astype(np.uint8)])[top:]
    out[out[..., 3] == 0] = 0
    Image.fromarray(out).save(OUT / 'floor.webp', quality=84, method=6)
    print('floor', w, h - top, 'of', h, (OUT / 'floor.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for name in sys.argv[1:] or VIEWS: view(name, *VIEWS[name])
    if not sys.argv[1:]: floor()
