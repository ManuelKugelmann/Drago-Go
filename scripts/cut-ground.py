# Makes seamless ground for the 3D map out of painted pictures: python scripts/cut-ground.py <folder with ground-*.webp>
# Run by hand; the raw pictures come from scripts/gen-art.mjs. Writes public/art/map/ground/<name>.webp, 512 x 512, edges meet.
# Middle grey (128) leaves the colour of the map as it is: the picture's own mean colour and its large light and dark areas are taken out.
# Meadow, wood and gravel are quilted: many small pieces, each cut to its neighbours along the line where both look most alike.
import sys
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/art/map/ground'
SIZE = 512
PIECE, LAP = 104, 26
SMALL = {'meadow': 330, 'wood': 300, 'gravel': 360}  # so wide the whole raw picture is laid
RICH = {'meadow': 0.45, 'wood': 0.6, 'gravel': 0}  # so many pieces come from the rim of the picture, where more grows than in its middle
STRENGTH = {'meadow': 0.8, 'wood': 0.62, 'gravel': 0.85, 'rock': 0.95, 'paving': 0.9}  # how much of its light and dark stays

def way(cost):
    # the cheapest way from the top to the bottom -> x per row
    total = cost.copy()
    for y in range(1, len(cost)):
        before = np.pad(total[y - 1], 1, constant_values=1e9)
        total[y] += np.minimum(np.minimum(before[:-2], before[1:-1]), before[2:])
    x = int(total[-1].argmin())
    places = [x]
    for y in range(len(cost) - 2, -1, -1):
        low = max(0, x - 1)
        x = low + int(total[y, low:x + 2].argmin())
        places.append(x)
    return np.array(places[::-1])

def beside(old, new):
    # how much of the new one shows where two lie over each other, left to right: 0..1
    places = way(((old - new) ** 2).sum(2))
    return np.clip((np.arange(old.shape[1])[None] - places[:, None]) / 2 + 0.5, 0, 1)[..., None]

def quilt(source, size, rich, rnd):
    step, count = PIECE - LAP, int(np.ceil((size - LAP) / (PIECE - LAP)))
    out = np.zeros((count * step + LAP, count * step + LAP, 3), np.float32)
    h, w = source.shape[:2]
    for row in range(count):
        for column in range(count):
            y, x, best = row * step, column * step, None
            there = out[y:y + PIECE, x:x + PIECE]
            rim = rnd.random() < rich
            for _ in range(40):
                sy, sx = rnd.integers(0, h - PIECE), rnd.integers(0, w - PIECE)
                if rim: sy, sx = [(sy, rnd.choice([0, w - PIECE])), (rnd.choice([0, h - PIECE]), sx)][rnd.integers(2)]
                piece = source[sy:sy + PIECE, sx:sx + PIECE]
                off = (((piece - there)[:, :LAP] ** 2).mean() if column else 0) + (((piece - there)[:LAP] ** 2).mean() if row else 0)
                if best is None or off < best[0]: best = off, piece
            piece, show = best[1], np.ones((PIECE, PIECE, 1), np.float32)
            if column: show[:, :LAP] *= beside(there[:, :LAP], piece[:, :LAP])
            if row: show[:LAP] *= beside(there[:LAP].transpose(1, 0, 2), piece[:LAP].transpose(1, 0, 2)).transpose(1, 0, 2)
            out[y:y + PIECE, x:x + PIECE] = there * (1 - show) + piece * show
    return out[:size, :size]

def closed(picture, lap):
    # its right end is laid over its left one, its lower end over its upper one
    for _ in range(2):
        left, right = picture[:, :lap], picture[:, -lap:]
        show = beside(right, left)
        picture = np.concatenate([right * (1 - show) + left * show, picture[:, lap:-lap]], axis=1).transpose(1, 0, 2)
    return picture

def cobbles(raw, rnd):
    # rows of stones, each cut at a joint at both ends, so that it goes on; laid twice, the second time moved along
    joint = raw[..., :3].sum(2) - 1.5 * np.abs(raw[..., 1] - raw[..., 2])  # joints are dark or green
    flat = cv2.GaussianBlur(joint.mean(1).reshape(-1, 1), (1, 9), 0).ravel()
    cuts = [y for y in range(12, len(flat) - 12) if flat[y] == flat[max(0, y - 22):y + 23].min()]
    rows = []
    for top, low in zip(cuts, cuts[1:]):
        across = cv2.GaussianBlur(joint[top + 12:low - 12].mean(0).reshape(1, -1), (7, 1), 0).ravel()
        l, r = int(across[:130].argmin()), len(across) - 130 + int(across[-130:].argmin())
        rows.append(cv2.resize(raw[top:low, l:r], (SIZE, low - top), interpolation=cv2.INTER_AREA))
    half = [np.roll(np.concatenate([cv2.resize(row, (SIZE // 2, len(row)), interpolation=cv2.INTER_AREA)] * 2, axis=1), int(rnd.integers(0, SIZE)), axis=1) for row in rows]
    order = rows and half + [np.roll(half[i], int(rnd.integers(0, SIZE)), axis=1) for i in rnd.permutation(len(half))]
    return cv2.resize(np.concatenate(order), (SIZE, SIZE), interpolation=cv2.INTER_AREA)

def even(picture, strength):
    around = np.tile(picture, (3, 3, 1))
    wide = cv2.GaussianBlur(around, (0, 0), 45)[SIZE:2 * SIZE, SIZE:2 * SIZE]
    share = picture / (0.75 * wide + 0.25 * picture.mean((0, 1)))
    share = 1 + (share - 1) * strength
    share /= share.mean((0, 1))
    return np.where(share > 1.25, 1.25 + (share - 1.25) * 0.45, share)  # nothing glares

def job(args):
    folder, name = args
    raw, rnd = np.asarray(Image.open(folder / f'ground-{name}.webp').convert('RGB')).astype(np.float32) / 255, np.random.default_rng(5)
    if name == 'paving': tile = cobbles(raw, rnd)
    elif name == 'rock': tile = cv2.resize(closed(raw, 220), (SIZE, SIZE), interpolation=cv2.INTER_AREA)
    else:
        side = SMALL[name]
        tile = closed(quilt(cv2.resize(raw, (side, side), interpolation=cv2.INTER_AREA), SIZE + 40, RICH[name], rnd), 40)
    OUT.mkdir(exist_ok=True)
    Image.fromarray((even(tile, STRENGTH[name]) * 128).clip(0, 255).round().astype(np.uint8)).save(OUT / f'{name}.webp', quality=84, method=6)
    return name

if __name__ == '__main__':
    with Pool(5) as pool: print(*pool.map(job, [(Path(sys.argv[1]), name) for name in STRENGTH]))
