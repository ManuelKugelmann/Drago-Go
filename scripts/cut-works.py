"""What is built in the valleys, cut out of paintings on a plain grey ground: python scripts/cut-works.py <folder with the paintings> [valleys] -> public/art/works/<valley>-<1 | 2 | 3>.webp

Every one is painted three times, as it is after its first, second and last step (src/data/works.js), the earlier ones out of the last. All three are cut at the same place and size, so that they lie on each other.
What the painter got wrong in the earlier ones is set right in work_stages.py.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from work_stages import bare_arms, cold_hearth, lab, lanterns, lighthouse, sundial, without_sail

OUT = Path(__file__).resolve().parent.parent / 'public/art/works'
WHICH = {'lake': 42, 'ice': 41, 'mountain': 41, 'desert': 41, 'sky': 42, 'fire': 41, 'water': 42}
WIDE, SHARE = 520, 0.86 / 0.9  # points across; at least so wide for its height, as it stands in its square on the map
COLOURED, DARKER, LIGHTER = 7, 46, 5  # how far the ground, with the shadow on it, may be from the colour of the border (Lab)
GAP = {'sky': 30}  # a gap has at least so many points
CLOSE = {'fire': (4, 5, 5)}  # the same for a thing that is itself as grey as that shadow
AIRY = {'ice': (0, 0, 1024, 1024), 'sky': (0, 0, 1024, 1024), 'fire': (482, 470, 762, 700), 'water': (0, 0, 1024, 1024)}  # where the ground is seen through gaps in them: left, top, right, foot; the rest are walls, in places as grey as the ground
FIRST = {'mountain': 'mountain-open-61', 'desert': 'desert-bare-61'}  # painted once more, for the first try left too much standing
MENDED = {'ice': lanterns, 'sky': bare_arms, 'fire': cold_hearth, 'water': without_sail}
LOOSE = 0.004  # pieces smaller than this share of the largest one are crumbs of the ground


def read(name): return np.asarray(Image.open(Path(sys.argv[1]) / f'{name}.png').convert('RGB')).astype(np.float32)


def cut(paint, valley):
    """What is no ground, as a mask."""
    coloured, darker, lighter = CLOSE.get(valley, (COLOURED, DARKER, LIGHTER))
    seen = lab(paint)
    border = np.median(np.concatenate([seen[:12].reshape(-1, 3), seen[-12:].reshape(-1, 3), seen[:, :12].reshape(-1, 3), seen[:, -12:].reshape(-1, 3)]), 0)
    away = seen - border
    grey = ndi.binary_opening((np.hypot(away[..., 1], away[..., 2]) < coloured) & (away[..., 0] > -darker) & (away[..., 0] < lighter), iterations=1)
    seeds = np.zeros_like(grey)
    seeds[[0, -1]] = seeds[:, [0, -1]] = True
    thing = ~ndi.binary_propagation(seeds & grey, mask=grey)
    if valley in AIRY:
        left, top, right, foot = AIRY[valley]
        room = np.zeros_like(thing)
        room[top:foot, left:right] = True
        holes, count = ndi.label(thing & grey & room & (np.abs(away).sum(-1) < 7))
        sizes = ndi.sum(thing, holes, range(1, count + 1))
        thing &= ~np.isin(holes, 1 + np.where(sizes > GAP.get(valley, 220))[0])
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


for valley, seed in WHICH.items():
    if valley not in (sys.argv[2:] or [valley]): continue
    last = read(f'work-{valley}-{seed}')
    mask, early = cut(last, valley), lambda step: read(f"work-{FIRST[valley] if step == 1 and valley in FIRST else f'{valley}-{seed}-{step}'}")
    print(valley)
    masks = None
    if valley == 'lake': states, masks = lighthouse(last, mask)
    elif valley == 'desert': states = sundial(laid_on(early(1), last, mask), read(f'work-{valley}-{seed}-1'), last)
    else: states = [laid_on(early(step), last, mask) for step in (1, 2)] + [last]
    if valley in MENDED: states = MENDED[valley](states)
    masks = masks or [cut(state, valley) for state in states]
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
