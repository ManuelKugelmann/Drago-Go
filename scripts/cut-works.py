"""What is built in the valleys, cut out of paintings on a plain grey ground: python scripts/cut-works.py <folder with the paintings> [valleys] -> public/art/works/<valley>-<1 | 2 | 3>.webp

Every one is painted three times, as it is after its first, second and last step (src/data/works.js), the earlier ones out of the last. All three are cut at the same place and size, so that they lie on each other.
The sundial needs a stone for each hour, no more and no less: its twelve stones and its pointer are taken out of the painting and set round the empty floor here.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent.parent / 'public/art/works'
WHICH = {'lake': 42, 'ice': 41, 'mountain': 41, 'desert': 41, 'sky': 42, 'fire': 41, 'water': 42}
WIDE, SHARE = 520, 0.86 / 0.9  # points across; at least so wide for its height, as it stands in its square on the map
COLOURED, DARKER, LIGHTER = 7, 46, 5  # how far the ground, with the shadow on it, may be from the colour of the border (Lab)
AIRY = {'ice', 'sky', 'fire', 'water'}  # the ground is seen through gaps in them; the others are walls, in places as grey as the ground
FIRST = {'mountain': 'mountain-open-61', 'desert': 'desert-bare-61'}  # painted once more, for the first try left too much standing
LOOSE = 0.004  # pieces smaller than this share of the largest one are crumbs of the ground
# the stones of the painted sundial, where their feet stand; the four with a crystal go to 12, 3, 6 and 9
CRYSTALS, PLAIN = [(680, 330), (855, 602), (497, 790), (255, 378)], [(797, 398), (861, 494), (609, 782), (393, 780), (266, 718), (187, 621), (175, 498), (524, 295)]
LANTERN, POSTS = (212, 276, 278, 354), [(381, 326), (499, 355), (762, 368)]  # of the ice slide: left, top, right, foot of the one that is painted, and the posts that carry one more each: the middle of their tops
RING, STONE = (517, 548, 345, 243), (52, 100, 22)  # its middle and half its width and height; a stone reaches so far to the sides, up and down from its foot


def read(name): return np.asarray(Image.open(Path(sys.argv[1]) / f'{name}.png').convert('RGB')).astype(np.float32)


def lab(paint): return cv2.cvtColor(paint / 255, cv2.COLOR_RGB2LAB)


def cut(paint, airy):
    """What is no ground, as a mask. airy: it has gaps through which the ground is seen."""
    seen = lab(paint)
    border = np.median(np.concatenate([seen[:12].reshape(-1, 3), seen[-12:].reshape(-1, 3), seen[:, :12].reshape(-1, 3), seen[:, -12:].reshape(-1, 3)]), 0)
    away = seen - border
    grey = ndi.binary_opening((np.hypot(away[..., 1], away[..., 2]) < COLOURED) & (away[..., 0] > -DARKER) & (away[..., 0] < LIGHTER), iterations=1)
    seeds = np.zeros_like(grey)
    seeds[[0, -1]] = seeds[:, [0, -1]] = True
    thing = ~ndi.binary_propagation(seeds & grey, mask=grey)
    if airy:
        holes, count = ndi.label(thing & grey & (np.abs(away).sum(-1) < 7))
        sizes = ndi.sum(thing, holes, range(1, count + 1))
        thing &= ~np.isin(holes, 1 + np.where(sizes > 220)[0])
    parts, count = ndi.label(thing)
    sizes = ndi.sum(thing, parts, range(1, count + 1))
    return np.isin(parts, 1 + np.where(sizes > LOOSE * sizes.max())[0])


def laid_on(paint, last, mask):
    """An earlier picture, moved by the few points its painter was off: its lowest third lies on that of the last one."""
    rows = np.where(mask.any(1))[0]
    columns = np.where(mask.any(0))[0]
    top, foot, left, right = rows[-1] - (rows[-1] - rows[0]) // 3, rows[-1], columns[0], columns[-1]
    piece = last[top:foot, left:right]
    reach = 16
    room = np.pad(paint, ((reach, reach), (reach, reach), (0, 0)), 'edge')[top:foot + 2 * reach, left:right + 2 * reach]
    _, best, _, (x, y) = cv2.minMaxLoc(cv2.matchTemplate(room, piece, cv2.TM_CCOEFF_NORMED))
    print('   off by', x - reach, y - reach, 'alike', round(best, 3))
    return np.roll(paint, (reach - y, reach - x), (0, 1))


def sundial(floor, last):
    """-> the floor with twelve stones, and the same with the pointer"""
    other = ndi.gaussian_filter(np.abs(lab(last) - lab(floor)).sum(-1), 1.2) > 9
    x0, y0, rx, ry = RING
    rows, columns = np.mgrid[:floor.shape[0], :floor.shape[1]]
    pieces = []
    for i, (x, y) in enumerate(CRYSTALS + PLAIN):
        side, up, down = STONE
        near = (abs(columns - x) < side) & (rows > y - up) & (rows < y + down)
        parts, _ = ndi.label(other & near)
        found = [parts[r, c] for r in range(y - 60, y - 10, 6) for c in range(x - 14, x + 15, 7) if parts[r, c]]
        pieces.append(((x, y), ndi.binary_fill_holes(parts == max(set(found), key=found.count))))
    hours = {0: 0, 3: 1, 6: 2, 9: 3}
    free = [h for h in range(12) if h not in hours]
    at = lambda h: (x0 + rx * np.sin(h * np.pi / 6), y0 - ry * np.cos(h * np.pi / 6))
    rest = set(range(4, 12))
    for h in free:  # each takes the stone that stood nearest, for light and size
        hours[h] = min(rest, key=lambda n: np.hypot(pieces[n][0][0] - at(h)[0], pieces[n][0][1] - at(h)[1]))
        rest.discard(hours[h])
    stones = floor.copy()
    for h in sorted(hours, key=lambda h: at(h)[1]):
        (x, y), mask = pieces[hours[h]]
        dx, dy = round(at(h)[0] - x), round(at(h)[1] - y)
        soft = np.roll(ndi.gaussian_filter(mask.astype(np.float32), 0.8), (dy, dx), (0, 1))[..., None]
        stones = stones * (1 - soft) + np.roll(last, (dy, dx), (0, 1)) * soft
    middle = np.hypot((columns - x0) / (rx * 0.82), (rows - y0) / (ry * 0.82)) < 1
    parts, _ = ndi.label(other)
    pointer = parts == parts[480, 520]
    pointer &= middle | (rows < y0)
    soft = ndi.gaussian_filter(ndi.binary_fill_holes(pointer).astype(np.float32), 0.8)[..., None]
    return stones, stones * (1 - soft) + last * soft


def lanterns(states):
    """The slide gets its lanterns last, and one on each post in front."""
    first, second, last = states
    left, top, right, foot = LANTERN
    first[top:foot, left:right] = second[top:foot, left:right]
    changed = ndi.gaussian_filter(np.abs(lab(last) - lab(second)).sum(-1), 0.8)[top:foot, left:right] > 8
    parts, count = ndi.label(changed)
    mask = ndi.binary_fill_holes(parts == 1 + np.argmax(ndi.sum(changed, parts, range(1, count + 1))))
    rows, columns = np.where(mask.any(1))[0], np.where(mask.any(0))[0]
    mask, one = mask[:rows[-1] + 1, columns[0]:columns[-1] + 1], last[top:foot, left:right][:rows[-1] + 1, columns[0]:columns[-1] + 1].copy()
    soft = ndi.gaussian_filter(mask.astype(np.float32), 0.7)[..., None]
    for x, y in POSTS:
        at = np.s_[y - one.shape[0] + 6:y + 6, x - one.shape[1] // 2:x - one.shape[1] // 2 + one.shape[1]]
        last[at] = last[at] * (1 - soft) + one * soft
    return states


for valley, seed in WHICH.items():
    if valley not in (sys.argv[2:] or [valley]): continue
    last = read(f'work-{valley}-{seed}')
    mask, early = cut(last, valley in AIRY), lambda step: read(f"work-{FIRST[valley] if step == 1 and valley in FIRST else f'{valley}-{seed}-{step}'}")
    print(valley)
    if valley == 'desert':
        floor = laid_on(early(1), last, mask)
        states = [floor, *sundial(floor, last)]
    else: states = [laid_on(early(step), last, mask) for step in (1, 2)] + [last]
    if valley == 'ice': states = lanterns(states)
    masks = [cut(state, valley in AIRY) for state in states]
    every = np.any(masks, 0)
    rows, columns = np.where(every.any(1))[0], np.where(every.any(0))[0]
    top, foot, middle = rows[0] - 4, rows[-1] + 3, (columns[0] + columns[-1]) / 2
    half = max(columns[-1] - columns[0] + 8, (foot - top) * SHARE) / 2
    left = round(middle - half)
    size = (WIDE, round(WIDE * (foot - top) / (2 * half)))
    for step, (paint, thing) in enumerate(zip(states, masks), 1):
        alpha = np.clip(ndi.gaussian_filter(ndi.binary_erosion(thing, iterations=1).astype(np.float32), 0.9), 0, 1)
        soft = paint.mean(-1, keepdims=True) + (paint - paint.mean(-1, keepdims=True)) * 0.94  # muted a little, as everything in the game is
        whole = np.pad(np.dstack([soft * alpha[..., None], alpha * 255]), ((0, 0), (600, 600), (0, 0)))[max(0, top):foot, left + 600:left + 600 + round(2 * half)]
        small = np.stack([np.asarray(Image.fromarray(whole[..., k]).resize(size, Image.LANCZOS)) for k in range(4)], -1)
        small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
        file = OUT / f'{valley}-{step}.webp'
        Image.fromarray(small.clip(0, 255).astype(np.uint8)).save(file, quality=80, method=6)
        print('  ', step, size, file.stat().st_size)
