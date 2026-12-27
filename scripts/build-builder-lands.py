"""The parts of the painted lands of Brückenbauer for src/games/builder/landscape.js, public/art/builder/: back-<land>.webp (sky, mountains, hills and the river without its banks) and pairs of
banks with what stands on them, cut out: bank-<land>-<bend>-<left|right>.webp. bend: r, the river goes off to the right behind the bridge, l, to the left. All parts share one eye, one line of the
road and one water line, so any left bank goes with any right one and any back, at any width of the gap.

  python scripts/build-builder-lands.py back <land> <painting.png>
  python scripts/build-builder-lands.py banks <land> <r|l> <painting.png> <banks.npy> [x,y ...: px in an even patch of colour that is taken for paper, too]
                                                                                      [0:x0,y0,x1,y1 ...: what is painted there goes; 1:, 2: it belongs to the left, to the right bank; 3: pale spots there are paper, not ground]

The paintings were made over a rough model of the land seen by the game's eye (local image model, see CREDITS.md): one without banks, one for each bend, and of that a copy with nothing but
plain blue paper behind the banks, which is cut here: so every tree keeps its whole crown. The model also says which spots belong to the left (1) and to the right bank (2), and to trees on
them (3, 4). 56 px a cell of the building grid, 36 cells wide, the road 19.2 cells under the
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
RIM = {'fire': 0.4}             # how far from the paper's colour a spot is painted all over: dark twigs on pale paper have wide rims of both
CALM = {'fire': 0.7}; ELSE = 0.88  # how much of its colour stays: the land lies behind boards and numbers
WRAP = 2                       # cells in which the right end goes over into the left one: a wider window sees it again without a seam
END = 0.8                      # cells at the lower edge in which the back goes over into the water of the game
WHITE = ('ice',)               # shadows on snow are as blue as the paper: what is enclosed there is none
MIRRORED = 1.3                 # cells of water before a bank that belong to it: it mirrors itself there
TOP = 340                      # px of a bank's picture that are left out above: nothing reaches so high


ROUND = lambda px: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (px, px))
def step(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def wrapped(a): lap = WRAP * CELL; share = step(np.linspace(0, 1, lap)).reshape((1, lap) + (1,) * (a.ndim - 2)); a = a.copy(); a[:, :lap] = a[:, :lap] * share + a[:, -lap:] * (1 - share); return a[:, :-lap]
def calmed(a, land): grey = a @ np.float32([0.299, 0.587, 0.114]); return grey[..., None] + (a - grey[..., None]) * CALM.get(land, ELSE)
def painting(file): return np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255


def fitted(mask, guide, radius=11, least=6e-4):
    """The mask drawn to the outlines of the painting (a guided filter)."""
    mean = lambda a: cv2.blur(a, (2 * radius + 1,) * 2); grey = guide @ np.float32([0.299, 0.587, 0.114]); mg, mm = mean(grey), mean(mask)
    slope = (mean(grey * mask) - mg * mm) / (mean(grey * grey) - mg * mg + least); return np.clip((mean(slope) * grey + mean(mm - slope * mg) - 0.5) * 1.7 + 0.5, 0, 1)


def keyed(a, drops, boxes=(), rim=0.12):
    """What stands before the plain paper: how much of every spot is no paper, and the painting without the paper's colour in its rims. drops: [x, y] in px, the even patch of colour round it is paper, too."""
    high, wide = a.shape[:2]; y, x = np.mgrid[0:high, 0:wide].astype(np.float32); terms = np.stack([np.ones_like(x), x / wide, y / high, (x / wide) ** 2, (y / high) ** 2, x * y / wide / high], -1)
    plain = np.median(a[:high // 8].reshape(-1, 3), 0); far = lambda paper: np.sqrt(((a - paper) ** 2).sum(-1))
    paper = plain
    for near in (0.09, 0.05):  # the paper is not quite even: its colour as a gentle surface
        is_paper = (far(paper) < near) & (y < 19 * CELL); some = np.flatnonzero(is_paper)[::97]; paper = terms @ np.linalg.lstsq(terms.reshape(-1, 6)[some], a.reshape(-1, 3)[some], rcond=None)[0].astype(np.float32)
    off = cv2.GaussianBlur(far(paper), (0, 0), 0.6)
    gone = np.zeros((high, wide), np.uint8)
    for x, y in drops:
        spot = np.zeros((high + 2, wide + 2), np.uint8); cv2.floodFill((a * 255).astype(np.uint8), spot, (x, y), 0, (9, 9, 9), (9, 9, 9), 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY); gone |= cv2.dilate(spot[1:-1, 1:-1], ROUND(7))
    off[gone > 0] = 0; thick = cv2.morphologyEx((off > 0.1).astype(np.uint8), cv2.MORPH_OPEN, ROUND(25)); off[(cv2.dilate(gone, ROUND(81)) > 0) & (cv2.dilate(thick, ROUND(7)) == 0)] = 0  # wisps at its edge
    for who, x0, y0, x1, y1 in boxes:
        if who == 0: gone[y0:y1, x0:x1] = 1; off[y0:y1, x0:x1] = 0
    cover = step((off - 0.045) / rim); parts, many = ndi.label(cover > 0.3); sizes = np.bincount(parts.ravel()); cover *= np.isin(parts, np.flatnonzero(sizes < 400), invert=True) | (parts == 0) & (cv2.dilate((np.isin(parts, np.flatnonzero(sizes >= 400)) & (parts > 0)).astype(np.uint8), ROUND(5)) > 0)
    return gone, cover, np.where((cover > 0.02)[..., None], paper + (a - paper) / np.maximum(cover, 0.25)[..., None], a).clip(0, 1)


def banks(a, side, drops, white=False, boxes=(), rim=0.12):
    """-> for both banks how much of every spot belongs to it, and the painting without paper. Over the road the paper says it, under it the model."""
    high, wide = a.shape[:2]; whole = cv2.resize(side, (wide, high), interpolation=cv2.INTER_NEAREST); trees = whole > 2; whole = np.where(trees, whole - 2, whole)
    for who, x0, y0, x1, y1 in boxes:
        if who < 3: whole[y0:y1, x0:x1] = who
        trees[y0:y1, x0:x1] = True
    rows = np.arange(high)[:, None] / CELL; over = 1 - step((rows - 18.5) / 0.5); gone, key, clean = keyed(a, drops, boxes, rim)
    if white: whole_snow = ndi.binary_fill_holes(key > 0.5); clean = np.where((whole_snow & (key < 0.95))[..., None], a, clean); key = np.maximum(key, cv2.GaussianBlur(cv2.erode(whole_snow.astype(np.uint8), ROUND(5)).astype(np.float32), (0, 0), 1.5))
    nearest = ndi.distance_transform_edt(whole == 0, return_distances=False, return_indices=True); owner = whole[nearest[0], nearest[1]]; filled = ndi.binary_fill_holes(key > 0.5); covers = []
    for one in (1, 2):
        there = fitted((whole == one).astype(np.float32), a); core = cv2.erode((there > 0.5).astype(np.uint8), ROUND(9)); there = there * cv2.GaussianBlur(cv2.dilate(core, ROUND(23)).astype(np.float32), (0, 0), 2)  # no thin lines along the other bank
        ground = cv2.erode(((whole == one) & ~trees & filled).astype(np.uint8), ROUND(15)).astype(np.float32); ground = cv2.GaussianBlur(ground, (0, 0), 3)  # pale spots in the ground are no paper
        covers.append(over * np.maximum(key * (owner == one), ground) + (1 - over) * there * np.maximum(key, step((rows - 19.4) / 0.4)))
    solid = np.maximum(*covers) > 0.93; near = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True); rim = np.maximum(*covers); a = np.where((over > 0.5)[..., None], clean, np.where(((rim > 0.02) & ~solid)[..., None], a[near[0], near[1]] * 0.75 + a * 0.25, a))
    low = step((rows - 19.2 - 1.4) / 0.8); paper = cv2.GaussianBlur(cv2.dilate(gone, ROUND(9)).astype(np.float32), (0, 0), 2)  # over the river, too
    for k, one in enumerate((1, 2)):
        down = ndi.distance_transform_edt((whole != one) | trees); mirror = step(1 - down / (MIRRORED * CELL * (0.35 + 0.65 * low))) * low * cv2.GaussianBlur((whole != 3 - one).astype(np.float32), (0, 0), 3); covers[k] = (1 - (1 - covers[k]) * (1 - mirror)) * (1 - paper)
    return covers, a


def save(a, name, quality): a = (a.clip(0, 1) * 255 + 0.5).astype(np.uint8); Image.fromarray(a, 'RGBA').save(OUT / name, quality=quality, method=6, alpha_quality=75); return (OUT / name).stat().st_size // 1024


LOW = lambda high: 1 - step((np.arange(high) / CELL - (high / CELL - END)) / END)


# plants that the painter put before the river: [x0, x1, y0, px to the right where there is plain water], px of the finished back, which goes round
PLANTS = {'water': [(1640, 2354, 1160, 650)], 'desert': [(1830, 2520, 1108, 700), (1590, 1904, 1180, -500)]}


def cleared(a, land):
    """The river without what grows in front of it: water from beside it, softly at the edges."""
    high, wide = a.shape[:2]; out = a.copy()
    for x0, x1, y0, aside in PLANTS.get(land, []):
        x, y = np.arange(x0, x1), np.arange(y0, high); across = step((x - x0) / 60) * step((x1 - 1 - x) / 60); share = (step((y - y0) / 26)[:, None] * across)[..., None]
        out[np.ix_(y, x % wide)] = a[np.ix_(y, (x + aside) % wide)] * share + out[np.ix_(y, x % wide)] * (1 - share)
    return out


def back(land, file):
    a = calmed(painting(file), land); high, wide = a.shape[:2]; river = a[-round(1.5 * CELL):-round(0.9 * CELL)].reshape(-1, 3).mean(0)
    print(land, 'back', save(cleared(wrapped(np.dstack([a, np.broadcast_to(LOW(high)[:, None], (high, wide))])), land), f'back-{land}.webp', 80), 'KB, river', '#%02x%02x%02x' % tuple(int(v * 255) for v in river))


def pair(land, bend, file, side, *drops):
    a = painting(file); high, wide = a.shape[:2]; (left, right), a = banks(a, np.load(side), [tuple(map(int, one.split(','))) for one in drops if ':' not in one], land in WHITE, [tuple(map(int, one.replace(':', ',').split(','))) for one in drops if ':' in one], RIM.get(land, 0.12)); a = calmed(a, land); lap = WRAP * CELL; low = LOW(high)[TOP:, None]
    high_up = np.argwhere(np.maximum(left, right)[:TOP] > 0.5)
    if len(high_up): print(f'  {len(high_up)} px reach above TOP, up to row {high_up[:, 0].min()}, columns {high_up[:, 1].min()} to {high_up[:, 1].max()}', file=sys.stderr)
    # the outer ends of both banks go over into each other: beyond the one the other goes on
    share = step(np.linspace(0, 1, lap))[None]; seam = lambda one: one[:, :lap] * (share if one.ndim == 2 else share[..., None]) + one[:, -lap:] * (1 - share if one.ndim == 2 else 1 - share[..., None])
    a[:, :lap], left[:, :lap] = seam(a), seam(np.maximum(left, right)); a, left, right = a[TOP:, :-lap], left[TOP:, :-lap] * low, right[TOP:, :-lap] * low
    reach, begins = np.flatnonzero((left > 0.02).any(0)).max() + 1, np.flatnonzero((right[:, lap:] > 0.02).any(0)).min() + lap
    for name, one, x0, x1 in (('left', left, 0, reach), ('right', right, begins, wide - lap)): print(land, bend, name, save(np.dstack([a, one])[:, x0:x1], f'bank-{land}-{bend}-{name}.webp', 82), 'KB,', x1 - x0, 'px wide')


if __name__ == '__main__': {'back': back, 'banks': pair}[sys.argv[1]](*sys.argv[2:])
