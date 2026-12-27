"""The two rows of trees behind the garden, public/art/garden/trees.webp and trees-far.webp, by code out of the painted trees there are: every
tree has a growth of its own (how broad, how high its crown sits, which way it leans, where its boughs bulge) and its own green, so that no two
in the row are alike. Afterwards: python scripts/snow-garden.py lays the snow on them.

  python scripts/plant-grove.py [folder]      writes into public/art/garden/, or only into the folder
"""
import hashlib
import json
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

from joinery import ART
from tone import to_lab, to_rgb

HIGH, WIDE = 520, 2600  # px of the near row; it is repeated, its right end goes on at its left one
HAZE = np.array((168, 203, 200), np.float32)
# kind, x of the foot, height, how broad beside its height, lower edge of the crown and of the painted one (from the top), lean, mirrored, seed, green (L, a, b), how far away 0..1
OAK, POPLAR, FIR, SPRUCE = 'garden/things/tree-green', 'sprites/tree-poplar', 'sprites/tree-fir', 'sprites/tree-spruce'
EDGE = {OAK: 0.7, POPLAR: 0.68, FIR: 0.84, SPRUCE: 0.84}
NEAR = [  # the farther ones first
    (POPLAR, 520, 500, 1.0, 0.7, 0.0, False, 3, (4, 2, -2), 0.42), (SPRUCE, 1090, 455, 0.9, 0.86, 0.01, False, 5, (4, 0, 0), 0.5), (FIR, 1275, 380, 1.12, 0.88, 0.0, True, 8, (6, 2, 2), 0.42),
    (POPLAR, 1975, 440, 1.22, 0.74, 0.02, True, 11, (8, 1, 3), 0.36), (FIR, 2465, 430, 0.84, 0.86, -0.01, False, 13, (5, 0, -3), 0.46),
    (OAK, 235, 455, 1.12, 0.64, 0.02, False, 17, (9, 1, 7), 0.12), (OAK, 795, 500, 0.86, 0.6, -0.03, True, 23, (5, -1, 0), 0.2), (OAK, 1590, 420, 1.3, 0.72, 0.03, True, 31, (11, 4, 10), 0.1),
    (OAK, 2215, 480, 0.94, 0.56, 0.04, False, 41, (7, 0, 3), 0.18),
]
FAR = [(OAK, 60, 150, 1.2, 0.72), (POPLAR, 172, 196, 1.0, 0.72), (OAK, 285, 182, 0.96, 0.66), (SPRUCE, 392, 172, 0.95, 0.88), (FIR, 452, 138, 1.05, 0.88), (OAK, 585, 158, 1.32, 0.74), (POPLAR, 712, 160, 1.15, 0.74),
       (POPLAR, 752, 190, 0.92, 0.72), (OAK, 868, 192, 0.9, 0.62), (FIR, 985, 180, 0.95, 0.88), (OAK, 1090, 150, 1.16, 0.72), (SPRUCE, 1190, 160, 1.0, 0.88)]
FAR_SIZE = (1250, 274)


def bulges(seed, high, wide, px):
    rough = np.random.default_rng(seed).normal(size=(max(3, high // px + 3), max(3, wide // px + 3))).astype(np.float32)
    return cv2.resize(rough, (wide, high), interpolation=cv2.INTER_CUBIC)


def grown(kind, high, broad, edge, lean, mirrored, seed):
    """The painted tree with another growth. -> rgb multiplied with its alpha, alpha; its foot in the middle of the lower edge"""
    im = np.asarray(Image.open(ART / f'{kind}.webp').convert('RGBA')).astype(np.float32)
    rows, columns = np.nonzero(im[..., 3] > 40)
    im = im[rows.min():rows.max() + 1, columns.min():columns.max() + 1]
    if mirrored: im = im[:, ::-1]
    h, w = im.shape[:2]
    alpha = im[..., 3:] / 255
    im = np.dstack([im[..., :3] * alpha, alpha])
    foot = np.nonzero(im[round(h * 0.9), :, 3] > 0.5)[0].mean() / w
    scale, wide = high / h, round(high * w / h * broad * 1.3)
    down, across = np.mgrid[0:high, 0:wide].astype(np.float32)
    v, u = down / high, (across - wide / 2) / (wide / 1.3)
    from_top = np.where(v < edge, v / edge * EDGE[kind], EDGE[kind] + (v - edge) / (1 - edge) * (1 - EDGE[kind]))
    crown = np.clip((edge + 0.06 - v) / 0.2, 0, 1)  # the trunk stays as it is, and does not grow broader with the crown
    slim = 1 + (broad - 1) * (1 - crown) * 0.8
    crown = crown * (0.45 if kind in (FIR, SPRUCE) else 1)  # a fir stays pointed
    x = u * slim - lean * np.clip(1 - v, 0, 1) * 1.4 + foot + crown * (0.034 * bulges(seed, high, wide, high // 3) + 0.006 * bulges(seed + 1, high, wide, high // 8))
    y = from_top + crown * (0.024 * bulges(seed + 2, high, wide, high // 3) + 0.005 * bulges(seed + 3, high, wide, high // 8)) * np.clip(v * 8, 0, 1)
    return cv2.remap(cv2.GaussianBlur(im, (0, 0), max(0.01, 0.42 / scale)) if scale < 0.8 else im, (x * w).astype(np.float32), (y * h).astype(np.float32), cv2.INTER_LINEAR if scale < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 255)


def row(size, trees):
    wide, high = size
    out = np.zeros((high, wide * 3, 4), np.float32)
    for kind, x, tall, broad, edge, lean, mirrored, seed, green, away in trees:
        tree = grown(kind, tall, broad, edge, lean, mirrored, seed)
        alpha = tree[..., 3:].clip(0, 1)
        rgb = np.divide(tree[..., :3], np.maximum(alpha, 1e-3)).clip(0, 255)
        lab = to_lab(rgb / 255).astype(np.float32) * 100
        leaves = np.clip((lab[..., 2] - 0.9 * lab[..., 1] - 1) / 3, 0, 1)[..., None]
        lab += np.array(green, np.float32) * np.array((1, 0.35, 0.35), np.float32) * leaves
        rgb = to_rgb(lab / 100).clip(0, 1) * 255
        rgb = rgb + (HAZE - rgb) * (0.2 + 0.55 * away)
        h, w = alpha.shape[:2]
        for turn in range(3):
            left = turn * wide + x - w // 2
            a, b = max(0, left), min(wide * 3, left + w)
            if a >= b: continue
            under, part = out[high - h:, a:b], slice(a - left, b - left)
            out[high - h:, a:b] = np.dstack([rgb[:, part] * alpha[:, part], alpha[:, part]]) + under * (1 - alpha[:, part])
    out = out[:, wide:2 * wide]
    return np.dstack([np.divide(out[..., :3], np.maximum(out[..., 3:], 1e-3)), out[..., 3] * 255]).clip(0, 255)


def far():
    """Small, in the haze and without lines."""
    greens = [(8, 0, 4), (9, 2, 0), (6, -1, -2), (10, 3, 6)]
    seen = row(FAR_SIZE, [(kind, x, round(tall * 1.36), broad, edge, 0.0, i % 2 == 1, 60 + i * 7, greens[i % 4], 0.86) for i, (kind, x, tall, broad, edge) in enumerate(FAR)])
    lent = np.dstack([seen, seen])[:, :, :4]
    alpha = cv2.GaussianBlur(lent[..., 3], (0, 0), 1.2)
    rgb = cv2.GaussianBlur(cv2.medianBlur(lent[..., :3].astype(np.uint8), 5).astype(np.float32), (0, 0), 1)
    whole = cv2.GaussianBlur((lent[..., 3:] > 128).astype(np.float32), (0, 0), 3)[..., None]
    filled = cv2.GaussianBlur(lent[..., :3] * (lent[..., 3:] > 128), (0, 0), 3) / np.maximum(whole, 1e-3)  # no dark rim where nothing is painted
    return np.dstack([np.where(lent[..., 3:] > 200, rgb, np.where(whole > 0.02, filled, HAZE)), alpha])


folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'garden'
for name, picture in (('trees', row((WIDE, HIGH), NEAR)), ('trees-far', far())):
    file = folder / f'{name}.webp'
    Image.fromarray(picture.round().astype(np.uint8), 'RGBA').save(file, quality=82, method=6)
    print(file.name, picture.shape[1::-1], file.stat().st_size)
    if len(sys.argv) == 1:  # in the tone of the garden already: one-tone.py leaves them alone
        notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text()); known[f'garden/{name}'] = hashlib.sha1(file.read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
