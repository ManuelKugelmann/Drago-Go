"""Cuts the heads that look at the child out of the paintings from the front, larger than the strip of the turned views has them:
python scripts/cut-heads.py <folder of the raw pictures>   -> public/art/dragons/heads/<species>.webp, src/data/dragonFrontHeads.js
Run by hand; the raw pictures are those of cut-turns.py. A picture shows a piece of the front cell of that strip (piece in the data file), so the places of
eyes, horns and what is worn stay the same. All below the line of the jaw is taken away.
"""
import json
import re
import sys
from importlib.machinery import SourceFileLoader
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
turns = SourceFileLoader('cut_turns', str(ROOT / 'scripts/cut-turns.py')).load_module()
SIDE = 448    # px of a head, a square; below it the same without eyes, half as large
DARK = 96     # a painted line is darker than this
APART = 2     # px: gaps in the painted line that are closed
SPECIAL = {'kohlebauch': (44, 2), 'farnfluegel': (62, 2), 'kieselkopf': (96, 5), 'perlenauge': (96, 9)}  # dark skin; a jaw line that is open at its ends
EARS = 0.3    # what is less high than this share of the face is an ear of the same skin
RIM = 6       # px of the painting: the line of the jaw belongs to the head
MARGIN = 0.012  # room round the head, share of the cell


def face_of(figure, eyes, share, dark, apart):
    """The skin of the face, within its painted line."""
    skin = (figure[..., 3] > 128) & (figure[..., :3].max(2) > dark)
    label, _ = ndi.label(ndi.binary_erosion(skin, iterations=apart))
    x, y = share((eyes[0][0] + eyes[1][0]) / 2, (eyes[0][1] + eyes[1][1]) / 2)
    around = label[int(y) - 8:int(y) + 40, int(x) - 10:int(x) + 11]
    return ndi.binary_dilation(label == np.bincount(around[around > 0]).argmax(), iterations=apart)




def without_eyes(done, eyes, reach=1.2, corners=0):
    """The head with skin where its eyes are, for the lids: half as large. eyes: [x, y, half width, half height] in the finished picture, shares. reach: how far round an eye the skin goes, times its size.
    corners: px of the line round a pointed corner of an eye that lies outside; it goes, too."""
    small = cv2.resize(done, (SIDE // 2, SIDE // 2), interpolation=cv2.INTER_AREA)
    colour = small[..., :3] / np.maximum(small[..., 3:], 1e-3)
    ys, xs = (np.mgrid[0:SIDE // 2, 0:SIDE // 2] + 0.5) / (SIDE // 2)
    for x, y, wide, high in eyes:
        far = np.hypot((xs - x) / wide, (ys - y) / high)
        ring = colour[(far > 1.3) & (far < 1.7) & (small[..., 3] > 0.95)]
        near = (np.abs(colour - np.median(ring, axis=0)).max(2) < 0.13) & (far > 1.18) & (small[..., 3] > 0.95)
        gone = far < reach
        if corners:
            white = (colour.min(2) > max(0.8, np.median(ring, axis=0).min() + 0.08)) & (far < 1.6) & (ys > y - 0.2 * high)
            label, _ = ndi.label(white | (far < 1))
            gone |= ndi.binary_dilation((label == label[int(y * SIDE / 2), int(x * SIDE / 2)]) & (far >= 1), iterations=corners)
            near &= ~ndi.binary_dilation(gone, iterations=2)
        spread = 0.45 * wide * SIDE / 2
        skin = ndi.gaussian_filter(colour * near[..., None], (spread, spread, 0)) / (ndi.gaussian_filter(near.astype(np.float32), spread)[..., None] + 1e-5)
        cover = ndi.gaussian_filter(gone.astype(np.float32), 1.2)[..., None]
        colour = colour * (1 - cover) + skin * cover
    return np.dstack([colour, small[..., 3:]])


def mouth_of(done, skull, eyes):
    """Follows the painted mouth in the finished picture. skull, eyes: places in it, shares. -> [left, right, a, b, c, d, deep]: the line y = a + b t + c t^2 + d t^3 just
    under the painted one (t: 0 at its left end, 1 at its right one), and how far it is from there to the chin"""
    middle, _, chin, wide = skull
    bright = ndi.gaussian_filter(done[..., :3].max(2), 1.0) + (1 - done[..., 3])
    top, low, left, right = (int(v * SIDE) for v in (eyes[0][1] + 0.3 * (chin - eyes[0][1]), chin - 0.06, middle - 0.36 * wide, middle + 0.36 * wide))
    part = bright[top:low, left:right]
    label, found = ndi.label(part < 0.62 * ndi.median_filter(part, 41), np.ones((3, 3)))
    # the widest dark thing is the mouth; the nose above it is narrower or thicker
    centred = [i for i in range(1, found + 1) if abs(left + np.where(label == i)[1].mean() - middle * SIDE) < 0.12 * wide * SIDE]
    best = max(centred, key=lambda i: np.ptp(np.where(label == i)[1]) - 1.5 * max(0, np.ptp(np.where(label == i)[0]) - 40) + 0.35 * np.where(label == i)[0].mean())
    ys, xs = np.where(label == best)
    ends, room = (xs.min(), xs.max()), max(0, 0.24 * wide * SIDE - np.ptp(xs)) / 2  # a tiny mouth opens wider than it is painted
    ends = int(ends[0] - room), int(ends[1] + room)
    columns = np.arange(ends[0], ends[1] + 1)
    lowest = np.array([ys[xs == x].max() if (xs == x).any() else np.nan for x in columns])
    held = ~np.isnan(lowest)
    t = (columns - ends[0]) / (ends[1] - ends[0])
    line = np.polyfit(t[held], lowest[held], 3) if room == 0 else np.array([0, 0, 0, np.median(lowest[held])])
    line[3] += max(0, np.percentile(lowest[held] - np.polyval(line, t[held]), 92)) + 1  # all of the painted line stays above
    d, c, b, a = line / SIDE
    a += top / SIDE
    return [(left + ends[0]) / SIDE, (left + ends[1]) / SIDE, a, b, c, d, chin - (a + b / 2 + c / 4 + d / 8)]


def job(args):
    folder, species, eyes = args
    figure = turns.quarter(Image.open(folder / f'{species}-poses.png').convert('RGB'), right=True, low=True)
    floor, middle = turns.feet(figure, True), turns.body_middle(figure)
    unit = floor / turns.TALL  # px of the painting in one side of the cell
    share = lambda u, v: (middle + (u - 0.5) * unit, floor - (turns.FLOOR - v) * unit)
    back = lambda x, y: (0.5 + (x - middle) / unit, turns.FLOOR - (floor - y) / unit)
    face = face_of(figure, eyes, share, *SPECIAL.get(species, (DARK, APART)))
    whole = ndi.distance_transform_edt(~face) <= RIM  # with its painted line
    columns = np.where(whole.sum(0) > EARS * whole.sum(0).max())[0]
    jaw = ndi.median_filter(np.array([np.where(whole[:, x])[0].max() if whole[:, x].any() else 0 for x in range(figure.shape[1])]), 7)
    chin = jaw[int(share(0.5 * (eyes[0][0] + eyes[1][0]), 0)[0])]
    ys = np.arange(figure.shape[0])[:, None]
    under = (ys > jaw) & (np.arange(figure.shape[1]) >= columns.min()) & (np.arange(figure.shape[1]) <= columns.max()) & (ys > chin - 0.45 * (columns.max() - columns.min()))
    label, _ = ndi.label((figure[..., 3] > 60) & ~under)
    head = ndi.binary_dilation(label == np.bincount(label[face & ~under]).argmax(), iterations=1) & ~under
    alpha = figure[..., 3] / 255 * ndi.gaussian_filter(head.astype(np.float32), 0.7)
    top, bottom = np.where(head.any(1))[0][[0, -1]]
    left, right = np.where(head.any(0))[0][[0, -1]]
    (u0, v0), (u1, v1) = back(left, top), back(right, bottom)
    size = max(u1 - u0, v1 - v0) + 2 * MARGIN
    piece = [(u0 + u1 - size) / 2, v0 - MARGIN, size]
    scale = SIDE / (size * unit)
    x, y = share(piece[0], piece[1])
    flat = np.dstack([figure[..., :3] / 255 * alpha[..., None], alpha]).astype(np.float32)
    done = cv2.warpAffine(flat, np.float32([[scale, 0, -x * scale], [0, scale, -y * scale]]), (SIDE, SIDE), flags=cv2.INTER_CUBIC if scale > 1 else cv2.INTER_AREA).clip(0, 1)
    colour = done[..., :3] / np.maximum(done[..., 3:], 1e-3)
    out = ROOT / 'public/art/dragons/heads'
    out.mkdir(exist_ok=True)
    inside = lambda u, v: ((u - piece[0]) / size, (v - piece[1]) / size)
    sheet = np.zeros((SIDE + SIDE // 2, SIDE, 4), np.float32)
    sheet[:SIDE] = np.dstack([colour, done[..., 3:]])
    sheet[SIDE:, :SIDE // 2] = without_eyes(done, [[*inside(*eye[:2]), eye[2] / size, eye[3] / size] for eye in eyes])
    Image.fromarray((sheet.clip(0, 1) * 255).round().astype(np.uint8)).save(out / f'{species}.webp', quality=86, method=6)
    crown = np.where(face.any(1))[0][0]
    (cx, cv), (_, tv), (lu, _), (ru, _) = back((columns.min() + columns.max()) / 2, chin), back(0, crown - RIM), back(columns.min(), 0), back(columns.max(), 0)
    mouth = mouth_of(done, [*inside(cx, tv), inside(cx, cv)[1], (ru - lu) / size], [inside(*eye[:2]) for eye in eyes])
    return species, {'piece': piece, 'skull': [cx, tv, cv, ru - lu], 'mouth': mouth}


if __name__ == '__main__':
    eyes = {name: json.loads(boxes) for name, boxes in re.findall(r'(\w+): (\[\[.*\]\]),', (ROOT / 'src/data/dragonEyes.js').read_text(encoding='utf-8'))}
    names = sorted(eyes)
    with Pool(6) as pool: found = pool.map(job, [(Path(sys.argv[1]), name, eyes[name]) for name in names])
    lines = [f"    {name}: {{ {', '.join(f'{key}: [' + ', '.join(f'{v:.4f}' for v in values) + ']' for key, values in one.items())} }}," for name, one in found]
    (ROOT / 'src/data/dragonFrontHeads.js').write_text('\n'.join([
        '// The heads that look at the child (public/art/dragons/heads/). Written by scripts/cut-heads.py, not by hand. Shares of the front cell of the turned views.',
        '// piece: left, top and side of the square the picture shows. skull: its middle, crown and chin, and how wide it is.',
        '// mouth, in shares of the piece: its left and right end, the line y = a + b t + c t^2 + d t^3 between them, just under the painted one, and how deep the chin lies below its middle.',
        'export const FRONT_HEADS = {', *lines, '};', '']), encoding='utf-8', newline='\n')
