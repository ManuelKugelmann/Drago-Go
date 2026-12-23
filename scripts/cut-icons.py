# Cuts the painted things of the map screen: python scripts/cut-icons.py <icon-sheet raw picture>   -> scripts/icons/<name>.webp, from where
# scripts/cut-things.py takes them without their rim.
# Run by hand; the raw sheet comes from scripts/gen-art.mjs. 160 x 160, with a light rim, so an icon stands out from any map.
# The basket comes in two pieces: the berries lie between its back and its front.
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent / 'icons'
SIDE, ROOM, RIM = 160, 146, 3.2
GRID = ['home', 'garden', 'goals', 'adventure', 'basket']  # in reading order; the others are not used
OPEN = {'garden', 'basket'}  # one sees through these

def cut(cell, see_through):
    light, colour = cell.max(2), cell.max(2) - cell.min(2)
    pale = (light > 0.66) & (colour < 0.17)  # the white ground and the shadow on it
    label, count = ndi.label(pale)
    rim = np.unique(np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]]))
    out = np.isin(label, rim[rim > 0])
    if see_through:
        sizes = ndi.sum_labels(cell.min(2) > 0.95, label, np.arange(1, count + 1))
        out |= np.isin(label, 1 + np.flatnonzero(sizes > 120))
    label, count = ndi.label(~out)
    solid = label == 1 + np.argmax(ndi.sum_labels(~out, label, np.arange(1, count + 1)))
    ys, xs = np.where(solid)
    alpha = cv2.GaussianBlur(ndi.binary_erosion(solid, iterations=1).astype(np.float32), (0, 0), 0.8)[..., None]
    return np.dstack([cell * alpha, alpha])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def placed(figure):
    h, w = figure.shape[:2]
    scale = ROOM / max(h, w)
    move = np.float32([[scale, 0, (SIDE - w * scale) / 2], [0, scale, (SIDE + ROOM) / 2 - h * scale]])
    return cv2.warpAffine(cv2.GaussianBlur(figure, (0, 0), 0.35 / scale), move, (SIDE, SIDE), flags=cv2.INTER_LINEAR)

def rimmed(figure):
    far = ndi.distance_transform_edt(figure[..., 3] < 0.5)
    rim = np.clip(RIM - far + 0.5, 0, 1)[..., None] * 0.95
    return figure + np.dstack([rim * (1, 0.98, 0.92), rim]) * (1 - figure[..., 3:])

def save(name, flat):
    flat = flat.clip(0, 1)
    Image.fromarray((np.dstack([flat[..., :3] / np.maximum(flat[..., 3:], 1e-3), flat[..., 3:]]).clip(0, 1) * 255).round().astype(np.uint8)).save(OUT / f'{name}.webp', quality=88, method=6)

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    sheet = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
    third = sheet.shape[0] // 3
    for i, name in enumerate(GRID):
        y, x = i // 3 * third, i % 3 * third
        whole = rimmed(placed(cut(sheet[y:y + third, x:x + third], name in OPEN)))
        if name == 'basket':
            ys, xs = np.mgrid[0:SIDE, 0:SIDE]
            # the front begins at the lower half of the opening
            before = np.clip(ys - (78 + 13 * np.sqrt(np.clip(1 - ((xs - 80) / 54) ** 2, 0, 1))) + 0.5, 0, 1)[..., None]
            save('basket-front', whole * before)
        save(name, whole)
