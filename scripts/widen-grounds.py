"""Grounds seen from above, carried on for wide windows by code out of the painted ones: public/art/ground-temple-wide.webp and ground-beach-wide.webp.
A painting is parted along a line from top to bottom, its halves stand at both ends of the wide one, shortened where nothing breaks, and its open ground goes on between them.

  python scripts/widen-grounds.py [folder]      writes the pictures (then run moss-ground.py: the moss grows over the wide temple, too), or only into the folder
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from cut_and_lay import polygon, put, spread

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
WIDE, HIGH = 1800, 988
GROUNDS = {
    # part: the line (x at heights) along which the painting is parted. left, right: which rows are left out of each half. open: a piece of its ground with nothing on it (left, top, right, bottom).
    # bare: between which rows of the wide picture nothing but ground lies beside the line: its tone there goes on between the halves
    # lone: things put on the ground between: outline in the painting, where their left upper corner goes, quarter turns
    'ground-temple': dict(part=[(388, 0), (388, 700), (466, 1130), (466, 1344)], left=(465, 810), right=(365, 720), open=(170, 330, 600, 1010), bare=(230, 740),
                          lone=[([(165, -9), (352, -9), (350, 104), (340, 108), (166, 106)], (820, 0), 0), ([(268, 1344), (280, 1310), (322, 1240), (346, 1226), (372, 1238), (440, 1290), (470, 1344)], (1080, 880), 0)]),
    'ground-beach': dict(part=[(100, 0), (330, 230), (330, 1344)], left=(470, 826), right=(470, 826), open=(130, 400, 660, 930), bare=(400, 930), lone=[]),
}


def shorten(half, rows):
    """The half without these rows; where its ends meet they go over into each other."""
    first, last = rows; lap = 14; fade = ((np.arange(2 * lap) + 0.5) / (2 * lap))[:, None, None].astype(np.float32)
    seam = half[first - lap:first + lap] * (1 - fade) + half[last - lap:last + lap] * fade
    whole = np.concatenate([half[:first - lap], seam, half[last + lap:]])
    return cv2.resize(whole, (whole.shape[1], HIGH), interpolation=cv2.INTER_CUBIC) if abs(len(whole) - HIGH) < 14 else whole[:HIGH]


def widen(painting, part, left, right, open, bare, lone):
    high, across = painting.shape[:2]; rows = np.arange(high); line = np.interp(rows, [y for _, y in part], [x for x, _ in part]).astype(np.float32)
    x = np.arange(across, dtype=np.float32)[None]; soft = 46
    halves = []
    for side, cut_rows in ((-1, left), (1, right)):
        clear = np.clip((x - line[:, None]) * side / soft + 0.5, 0, 1); clear = clear * clear * (3 - 2 * clear)
        near = np.stack([np.median(painting[y, int(max(0, min(line[y] + side * 34 - 34, across - 68))):][:68], 0) for y in rows])  # the ground beside the line, row by row
        halves.append(shorten(np.dstack([painting, clear, np.repeat(near[:, None], across, 1)]).astype(np.float32), cut_rows))
    a, b, c, d = open; ground = spread(painting[b:d, a:c], 120, 6, HIGH, WIDE)
    kept = np.clip(np.arange(HIGH), *bare)
    tone = [cv2.GaussianBlur(half[kept][:, :1, 4:], (1, 0), sigmaX=0.01, sigmaY=44, borderType=cv2.BORDER_REPLICATE) for half in halves]
    share = np.clip((np.arange(WIDE, dtype=np.float32) - across * 0.5) / (WIDE - across), 0, 1)[None, :, None]; share = share * share * (3 - 2 * share)
    picture = ground - painting[b:d, a:c].mean((0, 1)) + tone[0] * (1 - share) + tone[1] * share
    for half, at in zip(halves, (0, WIDE - across)):
        there = np.s_[:, at:at + across]; picture[there] = picture[there] * (1 - half[..., 3:4]) + half[..., :3] * half[..., 3:4]
    picture = picture.astype(np.float32)
    for outline, (to_x, to_y), turn in lone:
        mask = polygon(painting.shape, outline); bx, by, w, h = cv2.boundingRect((mask > 0.02).astype(np.uint8))
        put(picture, np.dstack([painting, mask])[by:by + h, bx:bx + w].astype(np.float32), to_x, to_y, turn, shadow=0.9)
    return picture


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    for name, how in GROUNDS.items():
        painting = np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32) / 255
        target = folder / f'{name}-wide.webp'
        Image.fromarray((np.clip(widen(painting, **how), 0, 1) * 255 + 0.5).astype(np.uint8)).save(target, quality=80, method=6)
        print(target.name, target.stat().st_size // 1024, 'KB')
