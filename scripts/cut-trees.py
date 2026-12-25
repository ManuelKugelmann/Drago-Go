# Takes painted trees apart for the 3D map: python scripts/cut-trees.py <sheet1-raw.png>
# Run by hand; the raw sheet comes from scripts/gen-art.mjs. Writes to public/art/sprites/:
#   fir-tier-1..4.webp   the painted spruce in the green of the fir, 256 wide, tier 1 is the lowest and widest, the trunk is in the middle
# and prints where each tier sits in the whole tree (shares of its height, from the ground).
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent.parent / 'public/art/sprites'
WIDE = 256
# places in the sheet as shares: left, top, right, bottom; edges: the lower edge of each tier in the middle, shares of the tree's height from its top
SPRUCE, EDGES = (0.39, 0.355, 0.595, 0.62), (0.77, 0.56, 0.42, 0.20)
FIR_GREEN = [(0.07, 0.10, 0.06), (0.25, 0.33, 0.13), (0.50, 0.55, 0.26), (0.68, 0.70, 0.40)]  # the painted fir's colours, dark to light; its own tiers hang askew

def cut(sheet, box):
    # -> premultiplied figure without the white ground
    h, w = sheet.shape[:2]
    rgb = sheet[int(box[1] * h):int(box[3] * h), int(box[0] * w):int(box[2] * w)]
    label, _ = ndi.label(rgb.min(2) > 0.93)
    rim = np.unique(np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]]))
    solid = ~np.isin(label, rim[rim > 0])
    label, count = ndi.label(solid)
    solid = label == 1 + np.argmax(ndi.sum_labels(solid, label, np.arange(1, count + 1)))
    ys, xs = np.where(solid)
    alpha = cv2.GaussianBlur(ndi.binary_erosion(solid).astype(np.float32), (0, 0), 0.7)[..., None]
    return np.dstack([rgb * alpha, alpha])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def edge(tree, middle):
    # the darkest way from the left to the right near a tier's lower edge -> y per column
    h, w = tree.shape[:2]
    solid = tree[..., 3] > 0.5
    light = np.where(solid, tree[..., :3].mean(2), 0.12)
    ys, xs = np.mgrid[0:h, 0:w]
    away = np.abs(ys / h - middle - 0.03 * (np.abs(xs / w - 0.5) * 2))
    cost = light + 6 * np.maximum(away - 0.045, 0) + 0.05
    total, back = cost.copy(), np.zeros((h, w), int)
    for x in range(1, w):
        choices = np.stack([np.roll(total[:, x - 1], s) + 0.04 * abs(s) for s in range(-3, 4)])
        back[:, x] = choices.argmin(0)
        total[:, x] += choices.min(0)
    way = [int(total[3:-3, -1].argmin()) + 3]
    for x in range(w - 1, 0, -1): way.append(int(np.clip(way[-1] - (back[way[-1], x] - 3), 0, h - 1)))
    return np.array(way[::-1])

def save(name, flat):
    flat = flat.clip(0, 1)
    Image.fromarray((np.dstack([flat[..., :3] / np.maximum(flat[..., 3:], 1e-3), flat[..., 3:]]).clip(0, 1) * 255).round().astype(np.uint8)).save(OUT / f'{name}.webp', quality=88, method=6)

def in_green(tree):
    light = tree[..., :3].mean(2) / np.maximum(tree[..., 3], 1e-3)
    return np.dstack([np.interp(light, (0.08, 0.36, 0.60, 0.80), channel) * tree[..., 3] for channel in zip(*FIR_GREEN)] + [tree[..., 3]]).astype(np.float32)

def tiers(name, tree, middles):
    h, w = tree.shape[:2]
    trunk = np.median(np.where(tree[int(0.93 * h), :, 3] > 0.5)[0])
    ways = [edge(tree, middle) for middle in middles] + [np.zeros(w, int)]
    ys = np.mgrid[0:h, 0:w][0]
    for k, low in enumerate(ways[:-1]):
        high = ways[k + 1] - 0.05 * h if k < 3 else ways[-1] - 1  # reaches under the tier above
        piece = tree * np.clip(low - ys + 1, 0, 1)[..., None] * np.clip((ys - high) / 3 + (k == 3), 0, 1)[..., None]
        piece[..., :3] *= (1 - 0.32 * np.clip(1 - (low - ys) / (0.035 * h), 0, 1))[..., None]  # the shaded underside
        solid = ndi.binary_opening(piece[..., 3] > 0.3, iterations=3)  # without threads of the outline of the tier below
        label, count = ndi.label(solid)
        solid = ndi.binary_dilation(label == 1 + np.argmax(ndi.sum_labels(solid, label, np.arange(1, count + 1))), iterations=2)
        piece = piece * solid[..., None]
        rows, cols = np.where(piece[..., 3] > 0.3)
        half = max(trunk - cols.min(), cols.max() - trunk) + 2
        top, bottom = rows.min(), rows.max() + 1
        scale = WIDE / (2 * half)
        save(f'{name}-tier-{k + 1}', cv2.warpAffine(piece, np.float32([[scale, 0, WIDE / 2 - trunk * scale], [0, scale, -top * scale]]), (WIDE, round((bottom - top) * scale)), flags=cv2.INTER_AREA))
        print(f'{name}-tier-{k + 1}: from {1 - bottom / h:.3f} to {1 - top / h:.3f}, width {2 * half / h:.3f}')

if __name__ == '__main__':
    sheet = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
    tiers('fir', in_green(cut(sheet, SPRUCE)), EDGES)
