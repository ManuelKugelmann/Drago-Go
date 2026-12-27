"""The parts of the painted lands of Brückenbauer for src/games/builder/landscape.js, public/art/builder/: back-<land>.webp (sky, mountains, hills and the river without its banks) and pairs of
banks with what stands on them, cut out: bank-<land>-<bend>-<left|right>.webp. bend: r, the river goes off to the right behind the bridge, l, to the left. All parts share one eye, one line of the
road and one water line, so any left bank goes with any right one and any back, at any width of the gap.

  python scripts/build-builder-lands.py back <land> <painting.png>
  python scripts/build-builder-lands.py banks <land> <r|l> <painting.png> <banks.npy> <distance.npy>

The paintings were made over a rough model of the land seen by the game's eye (local image model, see CREDITS.md): one without banks, one for each bend. The model also says how far away
every spot is and which spots belong to the left (1) and to the right bank (2), and to trees on them (3, 4). 56 px a cell of the building grid, 36 cells wide, the road 19.2 cells under the
upper edge; 13.5 cells of bank, a gap of 9 cells, 13.5 cells of bank.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'builder'
CELL, SIDE, GAP = 56, 13.5, 9
CALM = {'fire': 0.7}; ELSE = 0.88  # how much of its colour stays: the land lies behind boards and numbers
WRAP = 2                       # cells in which the right end goes over into the left one: a wider window sees it again without a seam
END = 0.8                      # cells at the lower edge in which the back goes over into the water of the game
FADES = (10.5, 14.8)           # cells behind the bridge in which the ground of a bank goes over into the land behind it
MIRRORED = 1.3                 # cells of water before a bank that belong to it: it mirrors itself there
TOP = 400                      # px of a bank's picture that are left out above: nothing reaches so high


ROUND = lambda px: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (px, px))
def step(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def wrapped(a): lap = WRAP * CELL; share = step(np.linspace(0, 1, lap)).reshape((1, lap) + (1,) * (a.ndim - 2)); a = a.copy(); a[:, :lap] = a[:, :lap] * share + a[:, -lap:] * (1 - share); return a[:, :-lap]
def calmed(a, land): grey = a @ np.float32([0.299, 0.587, 0.114]); return grey[..., None] + (a - grey[..., None]) * CALM.get(land, ELSE)
def painting(file): return np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255


def fitted(mask, guide, radius=11, least=6e-4):
    """The mask drawn to the outlines of the painting (a guided filter)."""
    mean = lambda a: cv2.blur(a, (2 * radius + 1,) * 2); grey = guide @ np.float32([0.299, 0.587, 0.114]); mg, mm = mean(grey), mean(mask)
    slope = (mean(grey * mask) - mg * mm) / (mean(grey * grey) - mg * mg + least); return np.clip((mean(slope) * grey + mean(mm - slope * mg) - 0.5) * 1.7 + 0.5, 0, 1)


def banks(a, side, far):
    """-> for both banks how much of every spot belongs to it, and the painting with their rims in the colour of what lies inside."""
    high, wide = a.shape[:2]; size = (wide, high); whole = cv2.resize(side, size, interpolation=cv2.INTER_NEAREST); depth = cv2.resize(far, size, interpolation=cv2.INTER_NEAREST); covers = []
    trees = whole > 2; whole = np.where(trees, whole - 2, whole)
    for one in (1, 2):
        there = fitted((whole == one).astype(np.float32), a); core = cv2.erode((there > 0.5).astype(np.uint8), ROUND(9)); there = there * cv2.GaussianBlur(cv2.dilate(core, ROUND(23)).astype(np.float32), (0, 0), 2)  # no thin lines along the other bank
        # its ground goes over into the land behind; the trees on it stay whole
        ground = np.where((whole == one) & ~trees, 1 - step((depth - FADES[0]) / (FADES[1] - FADES[0])), 1); covers.append(there * cv2.GaussianBlur(ground.astype(np.float32), (0, 0), 3))
    solid = np.maximum(*covers) > 0.93; near = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True); rim = np.maximum(*covers); a = np.where(((rim > 0.02) & ~solid)[..., None], a[near[0], near[1]] * 0.75 + a * 0.25, a)
    low = step((np.arange(high) / CELL - 19.2 - 1.4) / 0.8)[:, None]
    for k, one in enumerate((1, 2)):
        down = ndi.distance_transform_edt((whole != one) | trees | (depth > FADES[0])); mirror = step(1 - down / (MIRRORED * CELL * (0.35 + 0.65 * low))) * low * cv2.GaussianBlur((whole != 3 - one).astype(np.float32), (0, 0), 3); covers[k] = 1 - (1 - covers[k]) * (1 - mirror)
    return covers, a


def save(a, name, quality): a = (a.clip(0, 1) * 255 + 0.5).astype(np.uint8); Image.fromarray(a, 'RGBA').save(OUT / name, quality=quality, method=6, alpha_quality=75); return (OUT / name).stat().st_size // 1024


LOW = lambda high: 1 - step((np.arange(high) / CELL - (high / CELL - END)) / END)


def back(land, file):
    a = calmed(painting(file), land); high, wide = a.shape[:2]; river = a[-round(1.5 * CELL):-round(0.9 * CELL)].reshape(-1, 3).mean(0)
    print(land, 'back', save(wrapped(np.dstack([a, np.broadcast_to(LOW(high)[:, None], (high, wide))])), f'back-{land}.webp', 80), 'KB, river', '#%02x%02x%02x' % tuple(int(v * 255) for v in river))


def pair(land, bend, file, side, far):
    a = painting(file); high, wide = a.shape[:2]; (left, right), a = banks(a, np.load(side), np.load(far)); a = calmed(a, land); lap = WRAP * CELL; low = LOW(high)[TOP:, None]
    if (np.maximum(left, right)[:TOP] > 0.02).any(): print('  something reaches above TOP', file=sys.stderr)
    # the outer ends of both banks go over into each other: beyond the one the other goes on
    share = step(np.linspace(0, 1, lap))[None]; seam = lambda one: one[:, :lap] * (share if one.ndim == 2 else share[..., None]) + one[:, -lap:] * (1 - share if one.ndim == 2 else 1 - share[..., None])
    a[:, :lap], left[:, :lap] = seam(a), seam(np.maximum(left, right)); a, left, right = a[TOP:, :-lap], left[TOP:, :-lap] * low, right[TOP:, :-lap] * low
    reach, begins = np.flatnonzero((left > 0.02).any(0)).max() + 1, np.flatnonzero((right[:, lap:] > 0.02).any(0)).min() + lap
    for name, one, x0, x1 in (('left', left, 0, reach), ('right', right, begins, wide - lap)): print(land, bend, name, save(np.dstack([a, one])[:, x0:x1], f'bank-{land}-{bend}-{name}.webp', 82), 'KB,', x1 - x0, 'px wide')


if __name__ == '__main__': {'back': back, 'banks': pair}[sys.argv[1]](*sys.argv[2:])
