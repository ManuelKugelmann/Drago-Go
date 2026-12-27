"""Two dragons wore their wings like a cape: from behind the skin of both wings ran across the back as one piece. Here the back comes between them again, mixed from what is painted
above and below it, and each wing gets an edge of its own where it grows out of the back. In px of a cell: left and right edge from top to bottom, and where the skin is taken from.

Once only:  python scripts/bare-back.py --write     | python scripts/bare-back.py <folder for a preview>
"""
import sys
from importlib import import_module
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

neck = import_module('bare-neck'); ART, UP, INK, filled, bent = neck.ART, neck.UP, neck.INK, neck.filled, neck.bent
CELL = 320
BACKS = {  # dragon: { cell: left edge, right edge, above: skin up to this height, below: skin from this height on }
    'perlenauge': {2: dict(left=[(141, 129), (145, 140), (147.5, 153), (147, 165), (144, 173)], right=[(182, 129), (178, 140), (175.5, 153), (176, 165), (179, 173)], above=127, below=184),
                   1: dict(left=[(139, 126), (144, 138), (148.5, 151), (151, 162), (152, 171)], right=[(161.5, 124), (166, 136), (169.5, 149), (171, 160), (171, 168)], above=121, below=180)},
    'pilzhuetchen': {2: dict(left=[(139, 143), (144, 153), (146.5, 164), (146.5, 174), (144, 181)], right=[(177, 143), (173, 153), (170.5, 164), (170.5, 174), (173, 181)], above=137, below=197)},
}


def between(sheet, cell, left, right, above, below):
    """Paints the back between the wings into sheet (colours times cover, cover), one cell of it."""
    here = sheet[:, cell * CELL:(cell + 1) * CELL]; big = cv2.resize(here, (CELL * UP, CELL * UP), interpolation=cv2.INTER_CUBIC); k = UP
    alpha = np.clip(big[..., 3], 0, 1); colour = np.clip(big[..., :3] / np.maximum(alpha, 1e-3)[..., None], 0, 1); y, x = np.indices(alpha.shape).astype(np.float32) / k
    l, r = (bent(edge) for edge in (left, right)); top, foot = min(left[0][1], right[0][1]), max(left[-1][1], right[-1][1])
    low = np.vstack([l[-1:], [(l[-1][0] + 3, below - 1)], [(r[-1][0] - 3, below - 1)], r[-1:]]); ring = np.vstack([[(left[0][0] + 1, above)], l, low[1:3], r[::-1], [(right[0][0] - 1, above)]])
    gone = np.zeros(alpha.shape, np.uint8); cv2.fillPoly(gone, [np.round(ring * k * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    at_left, at_right = (np.interp(y, e[:, 1], e[:, 0]).astype(np.float32) for e in (l, r)); inner = (x > at_left + 3) & (x < at_right - 3)
    dark = cv2.dilate((colour.max(-1) < 0.36).astype(np.uint8), np.ones((3 * k, 3 * k), np.uint8)) > 0
    known = inner & (((y < above) & (y > above - 12)) | ((y > below) & (y < below + 10))) & (alpha > 0.95) & ~dark
    # from above and from below, each by how near it is; then soft
    share = np.clip((y - above) / (below - above), 0, 1)[..., None]; share = share * share * (3 - 2 * share); up, down = (np.median(colour[known & part], axis=0) for part in (y < above, y > below))
    new = 0.5 * filled(colour, known) + 0.5 * (up * (1 - share) + down * share)
    # the wings lie a little higher than the back: soft shade beside them, a quiet light down the spine
    beside = np.minimum(x - at_left, at_right - x); new = new * (1 - 0.17 * np.exp(-np.clip(beside, 0, None) / 3.2) * np.clip((y - top) / 10, 0, 1) * np.clip((foot + 8 - y) / 8, 0, 1))[..., None]
    middle = (at_left + at_right) / 2; new = new + 0.035 * (np.exp(-((x - middle + 2) / 3.5) ** 2) * np.clip((y - top - 6) / 12, 0, 1))[..., None]
    much = (cv2.GaussianBlur(gone.astype(np.float32) / 255, (0, 0), 0.5 * k) * (np.where(y > foot, np.clip((below - y) / 5, 0, 1), 1)))[..., None]
    out = big * (1 - much) + np.dstack([new.clip(0, 1), np.ones_like(alpha)]) * much
    ink = np.zeros(alpha.shape, np.float32)
    for edge in (l, r):
        for i, (a, b) in enumerate(zip(edge, edge[1:])):  # thin where it leaves the shoulder
            stroke = np.zeros(alpha.shape, np.uint8); cv2.line(stroke, *(tuple(int(v) for v in np.round(p * k * 16)) for p in (a, b)), 255, max(1, round(min(1.6, 0.7 + 2.2 * i / len(edge)) * k)), cv2.LINE_AA, 4); ink = np.maximum(ink, stroke / 255)
    ink = cv2.GaussianBlur(ink, (0, 0), 0.35 * k)[..., None]; out = out * (1 - ink) + np.array([*(v / 255 for v in INK), 1], np.float32) * ink; much = np.maximum(much, ink)
    changed = cv2.resize(much, (CELL, CELL), interpolation=cv2.INTER_AREA)[..., None] > 0.004
    here[...] = np.where(changed, cv2.resize(out.astype(np.float32), (CELL, CELL), interpolation=cv2.INTER_AREA), here)


if __name__ == '__main__':
    write = sys.argv[1] == '--write'
    for name, cells in BACKS.items():
        file = f'turns/{name}.webp'; rgba = np.asarray(Image.open(ART / file).convert('RGBA'), np.float32) / 255; sheet = np.dstack([rgba[..., :3] * rgba[..., 3:], rgba[..., 3]])
        for cell, how in cells.items(): between(sheet, cell, **how)
        alpha = np.clip(sheet[..., 3:], 0, 1); done = Image.fromarray((np.dstack([np.clip(sheet[..., :3] / np.maximum(alpha, 1e-3), 0, 1), alpha]) * 255 + 0.5).astype(np.uint8))
        if write: done.save(ART / file, quality=92, method=6)
        else: done.save(Path(sys.argv[1]) / f'{name}.png')
