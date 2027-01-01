"""The nests that are seen through an opening of the main cavern are those of the cavern behind it: python scripts/nests-in-views.py [folder for a trial]

Both pictures come out of one painting, but the nests of the caverns were painted anew (stone rings with pebbles in the mountain, moss in the forest). They are taken out of the cavern's own layers and laid into its view,
in the light of the view. Once for every view: whoever paints one anew (public/art/base/view-cave-*.webp) runs it again, and scripts/glimpse.py after it.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from leaf_crowns import lab

ART = Path(__file__).resolve().parent.parent / 'public/art'
# of each cavern the nests that were still of straw in its view, px there: the middle, half the width and height of what has to go
NESTS = {
    'mountain': [(357, 538, 75, 49), (621, 548, 73, 48)],
    'forest': [(642, 690, 99, 54)],
}
# the far one in the forest lies in mist in its cavern: it gets the nest on the other side of its own view, turned over. What has to go, as above; the outline of that nest and its moss, and its middle
TURNED = {'forest': ((390, 547, 48, 36), [(556, 537), (562, 530), (578, 524), (595, 522), (615, 523), (630, 528), (640, 539), (644, 550), (646, 562), (642, 569), (628, 574), (608, 576), (588, 576), (568, 574), (552, 572), (542, 566), (541, 560), (547, 555), (554, 546)], (592, 551))}
FURTHEST = 1.5
TURNS, STEPS = 360, 60  # the cut goes round where the two are most alike; it is looked for in so many directions and steps


def cavern(name):
    whole = None
    for layer in ('behind', 'near'):
        over = Image.open(ART / f'deep/cave-{name}-wide-{layer}.webp').convert('RGBA')
        whole = whole or Image.new('RGBA', over.size, (0, 0, 0, 255))
        whole.alpha_composite(over)
    return np.asarray(whole.convert('RGB'))


def lying_on(room, view):
    """Where the cavern's painting lies on its view, by what is alike in both. -> the painting, as large as the view"""
    finder = cv2.SIFT_create(6000, contrastThreshold=0.02)
    (spots, marks), (there, wanted) = (finder.detectAndCompute(cv2.cvtColor(one, cv2.COLOR_RGB2GRAY), None) for one in (room, view))
    pairs = [a for a, b in cv2.BFMatcher().knnMatch(marks, wanted, k=2) if a.distance < 0.75 * b.distance]
    way, alike = cv2.estimateAffinePartial2D(np.float32([spots[p.queryIdx].pt for p in pairs]), np.float32([there[p.trainIdx].pt for p in pairs]), ransacReprojThreshold=4)
    assert alike.sum() > 60, 'the two are not one painting'
    return cv2.warpAffine(room, way, view.shape[1::-1], flags=cv2.INTER_AREA)


def cut_round(unlike, x, y, wide, high):
    """-> how much of the new one is seen, 0 .. 1: all of it inside a closed line between the ellipse and FURTHEST times it, along which the two pictures differ least"""
    turn, out = np.linspace(0, 2 * np.pi, TURNS, endpoint=False), np.linspace(1, FURTHEST, STEPS)
    cost = cv2.remap(unlike, np.float32(x + np.cos(turn)[:, None] * out * wide), np.float32(y + np.sin(turn)[:, None] * out * high), cv2.INTER_LINEAR) + 1.5 * (out - 1)
    twice = np.concatenate([cost, cost])  # once round to find its way, and once more so that it ends where it began
    total, came = twice.copy(), np.zeros_like(twice, int)
    for i in range(1, len(twice)):
        around = np.stack([np.pad(total[i - 1], 2, constant_values=1e9)[2 + d:2 + d + STEPS] + 0.6 * abs(d) for d in (-2, -1, 0, 1, 2)])
        came[i] = np.arange(STEPS) + around.argmin(0) - 2
        total[i] += around.min(0)
    line = [int(total[-1].argmin())]
    for i in range(len(twice) - 1, TURNS, -1): line.append(came[i][line[-1]])
    far = out[np.array(line[::-1])]
    outline = np.stack([x + np.cos(turn) * far * wide, y + np.sin(turn) * far * high], -1)
    mask = np.zeros(unlike.shape, np.uint8)
    cv2.fillPoly(mask, [np.round(outline * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 1.3)[..., None]


def turned_over(view, gone, outline, middle):
    hole, mask = np.zeros(view.shape[:2], np.uint8), np.zeros(view.shape[:2], np.uint8)
    cv2.ellipse(hole, gone[:2], gone[2:], 0, 0, 360, 255, -1)
    cv2.fillPoly(mask, [np.int32(outline)], 255, cv2.LINE_AA)
    rock = cv2.inpaint(view, hole, 4, cv2.INPAINT_TELEA)
    over = lambda one: cv2.warpAffine(one, np.float32([[-1, 0, gone[0] + middle[0]], [0, 1, gone[1] - middle[1]]]), view.shape[1::-1])
    share = cv2.GaussianBlur(over(mask).astype(np.float32) / 255, (0, 0), 0.9)[..., None]
    return (rock * (1 - share) + over(view) * share).round().astype(np.uint8)


for name, nests in NESTS.items():
    file = ART / f'base/view-cave-{name}.webp'
    view = np.asarray(Image.open(file).convert('RGB'))
    room, new = lab(lying_on(cavern(name), view)), lab(view)
    rows, columns = np.mgrid[:view.shape[0], :view.shape[1]]
    for x, y, wide, high in nests:
        away = np.hypot((columns - x) / wide, (rows - y) / high)
        ring = (away > 1) & (away < FURTHEST)
        lit = (room - room[ring].mean(0)) * (new[ring].std(0) / room[ring].std(0)).clip(0.8, 1.3) + new[ring].mean(0)
        share = cut_round(cv2.GaussianBlur(np.abs(lit - new).sum(-1), (0, 0), 1.2), x, y, wide, high)
        new = new * (1 - share) + lit * share
    done = (cv2.cvtColor(new.astype(np.float32), cv2.COLOR_LAB2RGB) * 255).round().clip(0, 255).astype(np.uint8)
    if name in TURNED: done = turned_over(done, *TURNED[name])
    done = Image.fromarray(done)
    if len(sys.argv) > 1: done.save(Path(sys.argv[1]) / f'view-cave-{name}.png')
    else:
        done.save(file, quality=80, method=6)
        print(name, done.size, file.stat().st_size)
