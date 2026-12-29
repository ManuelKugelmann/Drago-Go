"""The straight line through the cliffs of a painted land taken away (for build-builder-lands.py). The rough model the lands were painted over had its rock in two pieces, and at the row where they met the
painter began anew, in another tone. Here both sides go over into each other in tone, and instead of a ruler's line there is an edge of the thing itself: facets where rock meets rock,
teeth where snow, sand or grass hangs over it.
"""
import cv2
import numpy as np

ROWS = (1033, 1041)            # the painter's own soft step lies between these rows
SEEN = 6                       # rows on each side whose tone counts
DRAWN = 0.18                   # so many rows of the painting are taken for one row of what is drawn out
FAR = 100                      # px over which what the tones differ by is taken away
OTHER = (0.13, 0.2)            # so far apart are two tones that are two things (snow and rock), not one rock in two tones
FACET = (13, 46)               # px wide
# what hangs over the rock: px from one tooth to the next, how wide and how long they are, how much the edge itself goes up and down
HANGS = {'ice': (15, (4, 11), 11, 4), 'desert': (30, (5, 16), 5, 5), 'forest': None}; GRASS = (7, (3, 9), 6, 4)  # None: grass hangs over it already
# columns in which the line is seen; elsewhere snow, grass and ferns hang over it already, or the far shore lies there. Water: nowhere
SEEN_AT = {'desert': [(0, 2016)], 'fire': [(0, 1055), (1175, 1525), (1680, 2016)], 'forest': [(0, 360), (660, 950)], 'ice': [(0, 1085), (1290, 2016)], 'mountain': [(270, 640)], 'sky': [(1190, 2016)]}


def step(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


def facets(wide, random):
    """How far down the upper rock reaches in every column, px (above the line: less than 0): one slanted piece beside the other."""
    out = np.zeros(wide, np.float32); x = 0
    while x < wide:
        n = int(random.integers(*FACET)); begin, slope = random.uniform(-15, 17), random.uniform(-0.8, 0.8); t = np.arange(min(n, wide - x)); out[x:x + len(t)] = begin + slope * (t - n / 2); x += n
    return cv2.GaussianBlur(out[None], (0, 0), 1.3)[0]


def teeth(wide, random, every, widths, long, sway):
    """The same for what hangs over the rock: an edge that goes up and down, and out of it, here and there, a pointed one."""
    out = cv2.GaussianBlur(random.normal(size=(1, wide)).astype(np.float32), (0, 0), 13)[0]; out *= sway / out.std(); at = np.arange(wide); base = out.copy(); x = 0.0
    while x < wide:
        half = random.uniform(*widths) / 2; tip = min(random.exponential(long), 34); out = np.maximum(out, base + tip * np.clip(1 - np.abs(at - x) / half, 0, 1) ** 0.8); x += random.exponential(every)
    return out + 2


def mended(a, land, seed=5):
    """a: the painting, 0..1. -> the same without the line"""
    high, wide = a.shape[:2]; top, foot = ROWS; random = np.random.default_rng(seed); out = a.copy()
    up, down = a[top - SEEN:top].mean(0), a[foot:foot + SEEN].mean(0); soft = lambda one, px: cv2.GaussianBlur(one[None], (0, 0), px)[0]
    apart = soft(down, 5) - soft(up, 5); far = np.sqrt((apart ** 2).sum(1)); two = soft(step((far - OTHER[0]) / (OTHER[1] - OTHER[0])).astype(np.float32), 4)
    own = np.zeros(wide, np.float32)
    for x0, x1 in SEEN_AT.get(land, []): own[x0:x1] = 1
    own = soft(own, 3)
    # one rock in two tones: each side takes half of what they differ by, most at the line
    share = apart * ((1 - two) * own)[:, None] / 2
    for rows, sign in ((np.arange(top - FAR, top), 1), (np.arange(foot, foot + FAR), -1)):
        near = np.abs(rows - (top if sign > 0 else foot)) / FAR; out[rows] = a[rows] + sign * share[None] * (1 - step(near))[:, None, None]
    # the edge: what lies above is drawn out downwards (or what lies below upwards), so nothing in it is seen twice
    hangs = HANGS.get(land, GRASS); over = teeth(wide, random, *hangs) if hangs else 0
    line = np.where(two > (0.5 if hangs else 0.02), over, facets(wide, random)) * step(far / 0.05) * own; middle = (top + foot) / 2
    y, x = np.mgrid[top - 40:foot + 44, 0:wide].astype(np.float32); edge = middle + line[None]; one = lambda rows: cv2.remap(out, x, rows.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    above = np.where(y < top - 1, y, top - 1 - (y - top + 1) * DRAWN); below = np.where(y > foot, y, foot + (foot - y) * DRAWN)
    under = step((y - edge) / 2.4 + 0.5)[..., None]; new = one(above) * (1 - under) + one(below) * under; keep = own[None, :, None]
    out[top - 40:foot + 44] = new * keep + out[top - 40:foot + 44] * (1 - keep)
    return out.clip(0, 1)
