"""The ways to the market lie inside the hollow world, as garden, field and market do: over their hills hangs no open sky but the valley with the magic sun (public/art/backdrops/valley-far.webp), far away in the haze.

  python scripts/under-valley.py <folder with ways.png and ways-wide.png, as painted> [folder to write into instead]

Writes public/art/deep/ways-behind.webp and ways-wide-behind.webp; their distances (scripts/cut-places.py) stay, for the hills do. After it: tread-way.py takes its way out of them."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART

FROM, OUT = Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else ART / 'deep'
HAZE = np.float32([252, 247, 229])
# crest: the line of the hills and of what stands on them, px; at: where the left upper corner of the valley lies, size: how many times as large it is there; pale: how far the haze lies over it, at the painting's upper edge and at the crest;
# warm: what red, green and blue of the land take on; lit: from the left edge on so many px nothing is seen in the light there; leaves: a tree with sky between its leaves, left, top, right, bottom
PLACES = {
    'ways': dict(at=(576 - 1481 * 1.6, 805 - 412 * 1.6), size=1.6, pale=(0.15, 0.6), warm=(1.035, 1.005, 0.93), lit=0, crest=(
        (0, 1008), (50, 1024), (100, 1020), (175, 1012), (205, 1016), (300, 1045), (345, 1058), (370, 1056), (398, 1059), (430, 1053), (440, 1043), (463, 1046), (480, 1018), (530, 1024), (558, 1027), (566, 1021), (579, 1020), (581, 1008), (590, 997), (598, 997), (604, 1008), (606, 1017),
        (668, 1005), (720, 1020), (765, 1034), (800, 1037), (850, 1054), (873, 1059), (925, 1050), (976, 1061), (1000, 1051), (1050, 1036), (1105, 1021), (1151, 1025))),
    'ways-wide': dict(at=(-6, -92), size=0.7, pale=(0.25, 0.62), warm=(1.01, 1, 0.97), lit=420, leaves=(0, 150, 222, 336), crest=(
        (0, 165), (30, 165), (62, 183), (95, 180), (120, 192), (128, 209), (150, 211), (155, 220), (170, 220), (180, 238), (186, 278), (195, 310), (212, 318), (216, 332), (300, 311), (350, 297), (400, 286), (450, 276), (480, 271), (510, 262), (540, 260), (560, 264), (590, 259), (610, 252),
        (635, 247), (655, 255), (672, 262), (700, 260), (740, 257), (800, 254), (850, 257), (880, 253), (910, 252), (950, 254), (1000, 259), (1050, 263), (1100, 268), (1150, 268), (1200, 271), (1250, 276), (1300, 278), (1400, 280), (1450, 283), (1500, 284), (1530, 280), (1560, 271), (1595, 261),
        (1645, 257), (1700, 262), (1750, 267), (1800, 274), (1850, 281), (1900, 289), (1950, 296), (2000, 302), (2047, 301))),
}
ENDS = 260  # px in which the valley comes out of the haze where it does not reach up to the painting's edge
NEAR, DARKER, RIM = 13, 7, 4  # px above the crest as it is written down where the search for its real edge begins; so much darker than the sky, of 255, what stands there is; so many px below its edge the old sky still shines in between


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def sky_of(paint, crest, leaves):
    """How much of each px is sky, 0..1: down every column to the first px that is darker than the sky over it, and what has the blue of that sky between the leaves under it."""
    high, wide = paint.shape[:2]
    light = paint.astype(np.float32) @ np.float32([0.3, 0.59, 0.11])
    line = np.interp(np.arange(wide), *np.float32(crest).T)
    edge, blue = np.empty(wide, np.float32), np.empty(wide, np.float32)
    for x in range(wide):
        first = int(line[x]) - NEAR
        column = light[first - 4:first + 2 * NEAR + 8, x]
        dark = np.flatnonzero(column[4:] < column[:5].mean() - DARKER)
        blue[x] = paint[max(first - 6, 0):first + 1, x, 2].mean()
        edge[x] = first + dark[0] - 0.5 if len(dark) else line[x]
    away = np.abs(edge - cv2.medianBlur(edge[None], 5)[0]) > 6  # one column that has found something else
    edge[away] = cv2.medianBlur(edge[None], 5)[0][away]
    under = np.arange(high)[:, None] - edge[None]
    between = step(blue - 34, blue - 8, paint[..., 2].astype(np.float32)) * (under < RIM)
    left, top, right, bottom = leaves
    between[top:bottom, left:right] = step(206, 232, paint[top:bottom, left:right, 2].astype(np.float32))
    return np.maximum(np.clip(-under, 0, 1), between)[..., None], line


def under(name, at, size, pale, warm, lit, crest, leaves=(0, 0, 0, 0)):
    paint = np.asarray(Image.open(FROM / f'{name}.png').convert('RGB'))
    high, wide = paint.shape[:2]
    sky, line = sky_of(paint, crest, leaves)
    valley = np.asarray(Image.open(ART / 'backdrops/valley-far.webp').convert('RGB'))
    valley = cv2.warpAffine(valley, np.float32([[size, 0, at[0]], [0, size, at[1]]]), (wide, high), flags=cv2.INTER_CUBIC if size > 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    down = np.arange(high)[:, None] / line[None]
    much = pale[0] + (pale[1] - pale[0]) * step(0.35, 1, down)
    if at[1] > 0: much = 1 - (1 - much) * step(at[1], at[1] + ENDS, np.arange(high))[:, None]
    if lit: much = 1 - (1 - much) * step(0, lit, np.arange(wide))[None]
    far = valley + (HAZE - valley) * much[..., None]
    done = np.clip(paint * np.float32(warm) * (1 - sky) + far * sky, 0, 255)
    file = OUT / f'{name}-behind.webp'
    Image.fromarray(done.round().astype(np.uint8)).save(file, quality=80, method=6)
    print(file.name, file.stat().st_size // 1000, 'KB')


if __name__ == '__main__':
    for name, how in PLACES.items(): under(name, **how)
