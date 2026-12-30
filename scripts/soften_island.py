"""The adventure's island recedes: the farther a part of it lies, the thinner and lighter its lines, the more air stands before it, and mist lies on the
water at the foot of the far cliffs; before that island_seasons.py lays the snow. Out of the painting and the form that scripts/build-island.py kept; form, path and places stay as they are.

  python -X utf8 scripts/soften_island.py [file to write]      without a file: public/art/deep/island.webp
Afterwards: cut-views.py sea, find-surroundings.py --write. What shows the island from near or as a drawing (join-seaside.py, draw-ember-map.py) takes the untouched painting.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from island_seasons import changed

ROOT = Path(__file__).resolve().parent.parent
KEPT = next(p for p in (ROOT / 'devlog/review/island', ROOT.parent.parent / 'devlog/review/island') if (p / 'form.npz').exists())  # in a worktree the devlog is the main tree's
BACK = 690, 960  # metres from the eye: from here on the island is far, and here it is farthest
CLIFF = 2000, 820, .62  # px: right of and under this stands the snow cliff, not far, but a wall with the hardest lines of all; so far it counts as far
LINE = 4  # px: a darker stroke not wider than twice this is a line
THIN = .14, .66  # of a line that is taken away: near, far
AIR = .06, .42  # of a colour that is the air's: near, far
FEET = (range(2360, 2950, 12), 1100, 1240), (range(540, 760, 12), 900, 1000)  # px: the columns in which a cliff stands in the sea, and between which rows it ends
MIST = .36


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return (t * t * (3 - 2 * t)).astype(np.float32)


def blur(value, wide):
    return cv2.GaussianBlur(value, (0, 0), wide)


def grey(picture):
    return cv2.cvtColor(picture, cv2.COLOR_RGB2GRAY)


def outline(painting, form):
    """1 where the painting shows the island, 0 where it shows sea or sky: the brush did not follow the form to the pixel, so the edge is looked for around it"""
    high, wide = form.shape
    land = form.astype(np.uint8)
    mark = np.where(land, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    mark[cv2.erode(land, np.ones((15, 15), np.uint8)) > 0] = cv2.GC_FGD
    mark[cv2.dilate(land, np.ones((23, 23), np.uint8)) == 0] = cv2.GC_BGD
    half = cv2.resize((painting * 255).astype(np.uint8), (wide // 2, high // 2), interpolation=cv2.INTER_AREA)
    mark = cv2.resize(mark, (wide // 2, high // 2), interpolation=cv2.INTER_NEAREST)
    cv2.setRNGSeed(3)
    cv2.grabCut(cv2.cvtColor(half, cv2.COLOR_RGB2BGR), mark, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    own = cv2.resize(np.isin(mark, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32), (wide, high), interpolation=cv2.INTER_LINEAR)
    light = grey(painting)
    down, across = np.mgrid[0:high, 0:wide]
    missed = ((across > 2160) & (across < 2350) & (down > 1060) & (down < 1190) & (light < .33)) | ((across > 2400) & (down < 800) & form)  # the dark of the sea cave, firs with snow
    return np.maximum(np.clip(own, 0, 1), blur(missed.astype(np.float32), 1.5))


def untouched():
    """-> the painting as it was made, 0..1; its form: where the island is, and how far away everything lies, metres"""
    kept = np.load(KEPT / 'form.npz')
    painting = np.asarray(Image.open(KEPT / 'painting.png').convert('RGB')).astype(np.float32) / 255
    return painting, kept['kind'] >= 2, kept['far']  # kind 0: sky, 1: sea, 2: land, more: what stands on it


def main(target):
    painting, form, depth = untouched()
    high, wide = form.shape
    down, across = np.mgrid[0:high, 0:wide]
    own = outline(painting, form)
    painting = changed(painting, np.load(KEPT / 'form.npz')['kind'], np.load(KEPT / 'form.npz')['far'])

    there, away = form.astype(np.float32), np.where(form, depth, 0).astype(np.float32)
    close = blur(there, 7)
    away = np.where(close > .02, blur(away, 7) / np.maximum(close, 1e-4), blur(away, 40) / np.maximum(blur(there, 40), 1e-4))
    right, under, much = CLIFF
    far = np.maximum(step(*BACK, away), much * blur(((across > right) & (down > under)).astype(np.float32), 60))

    around = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * LINE + 1, 2 * LINE + 1))
    plain = np.dstack([blur(cv2.morphologyEx(painting[..., c], cv2.MORPH_CLOSE, around), 1.2) for c in range(3)])  # the painting as it would be without its lines
    line = step(.05, .24, grey(plain) - grey(painting))
    out = painting + (plain - painting) * (line * (THIN[0] + (THIN[1] - THIN[0]) * far))[..., None]

    free = (own < .05).astype(np.float32)
    air = np.dstack([blur(painting[..., c] * free, 90) for c in range(3)]) / np.maximum(blur(free, 90), 1e-3)[..., None]  # the colour of sea and sky beside it
    air = .72 * air + .28 * np.array([.93, .94, .90], np.float32)
    share = (AIR[0] + (AIR[1] - AIR[0]) * far) * step(560, 760, away) * (.55 + .75 * (1 - grey(out)))  # what is dark goes first
    out += (air - out) * (share * own)[..., None]

    mist = np.zeros((high, wide), np.float32)
    for columns, top, bottom in FEET:
        for x in columns:
            rows = np.nonzero(own[top - 200:bottom, x] > .5)[0]
            if len(rows): cv2.circle(mist, (x, int(top - 200 + rows.max() - 18)), 26, 1., -1)
    loose = cv2.resize(np.random.default_rng(5).random((high // 60, wide // 150)).astype(np.float32), (wide, high), interpolation=cv2.INTER_CUBIC)
    out += (.8 * air + .2 - out) * (blur(mist, 30) * (.35 + .65 * step(.2, .8, loose)) * MIST)[..., None]

    picture = Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8))
    picture.save(target) if target.suffix == '.png' else picture.save(target, quality=80, method=6)
    print(target, target.stat().st_size // 1024, 'K')


if __name__ == '__main__':
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'public/art/deep/island.webp')
