# Takes painted trees apart for the 3D map: python scripts/cut-trees.py <sheet1-raw.png>
# Run by hand; the raw sheet comes from scripts/gen-art.mjs. Writes to public/art/sprites/:
#   spruce-tier-1..4.webp and, in another green, fir-tier-1..4.webp   256 wide, tier 1 is the lowest and widest, the trunk is in the middle
#   tree-top-fir, -spruce, -round, -blossom.webp   128 x 128, the crown seen from above
# and prints where each tier sits in the whole tree (shares of its height, from the ground).
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = Path(__file__).resolve().parent.parent / 'public/art/sprites'
WIDE, TOP, FINE = 256, 128, 4
# places in the sheet as shares: left, top, right, bottom; edges: the lower edge of each tier in the middle, shares of the tree's height from its top
SPRUCE, EDGES = (0.39, 0.355, 0.595, 0.62), (0.77, 0.56, 0.42, 0.20)
FIR_GREEN = [(0.07, 0.10, 0.06), (0.25, 0.33, 0.13), (0.50, 0.55, 0.26), (0.68, 0.70, 0.40)]  # the painted fir's colours, dark to light; its own tiers hang askew
CROWNS = {'round': (0.675, 0.04, 0.945, 0.33), 'blossom': (0.67, 0.34, 0.96, 0.63)}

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
    ys, pieces = np.mgrid[0:h, 0:w][0], []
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
        pieces.append((piece, top, bottom, half))
        save(f'{name}-tier-{k + 1}', cv2.warpAffine(piece, np.float32([[scale, 0, WIDE / 2 - trunk * scale], [0, scale, -top * scale]]), (WIDE, round((bottom - top) * scale)), flags=cv2.INTER_AREA))
        print(f'{name}-tier-{k + 1}: from {1 - bottom / h:.3f} to {1 - top / h:.3f}, width {2 * half / h:.3f}')
    return pieces, trunk, h

def from_above(pieces, trunk, h):
    # each tier laid around the trunk: across the tier is around the tree, down is outwards
    size = TOP * FINE
    ys, xs = (np.mgrid[0:size, 0:size] + 0.5) / size * 2 - 1
    around, far = np.arctan2(ys, xs), np.hypot(xs, ys)
    out, widest = np.zeros((size, size, 4), np.float32), pieces[0][3]
    for k, (piece, top, bottom, half) in enumerate(pieces):
        reach, turns = 0.94 * half / widest, 3 - (k == 3)
        turn = (around / (2 * np.pi) + 0.13 * k) % 1 * turns * 2
        across = np.where(turn % 2 < 1, turn % 1, 1 - turn % 1) - 0.5  # there and back, so that it closes
        broad = ndi.minimum_filter1d(np.minimum(*[(np.cumsum(np.cumprod(side > 0.9, axis=1), axis=1)[:, -1]) for side in (piece[:, int(trunk):, 3], piece[:, int(trunk)::-1, 3])]), 5)
        inner = pieces[k + 1][3] / widest * 0.5 if k < 3 else 0
        down = top + (bottom - top) * np.clip((far - inner) / (reach - inner), 0.08, 1.2)
        beside = np.maximum(broad[np.clip(down, 0, h - 1).astype(int)], broad[int(top + 0.75 * (bottom - top))] * (down > top + 0.75 * (bottom - top)))
        ring = cv2.remap(piece.astype(np.float32), (trunk + across * 1.8 * beside).astype(np.float32), down.astype(np.float32), cv2.INTER_LINEAR)
        ring[..., :3] *= (0.80 + 0.10 * k) * (1.06 - 0.16 * (ys + xs))[..., None]
        shade = np.clip(1 - np.abs(far - reach) / 0.12, 0, 1)[..., None] * 0.35 * (k > 0)
        out[..., :3] *= 1 - shade
        out = ring + out * (1 - ring[..., 3:])
    return cv2.resize(out, (TOP, TOP), interpolation=cv2.INTER_AREA)

def crown_from_above(tree, rnd):
    # tufts of the crown, the outer ones first and darker
    size, (h, w) = TOP * FINE, tree.shape[:2]
    out = np.zeros((size, size, 4), np.float32)
    side = int(0.36 * w)
    for ring, (count, far, light) in enumerate([(11, 0.66, 0.74), (8, 0.44, 0.92), (5, 0.21, 1.08), (1, 0, 1.18)]):
        for i in range(count):
            angle = 2 * np.pi * (i + rnd.uniform(-0.2, 0.2) + ring / 2) / count
            x0, y0 = int(rnd.uniform(0.22, 0.42) * w), int(rnd.uniform(0.08, 0.2) * h)
            tuft = tree[y0:y0 + side, x0:x0 + side]
            ys, xs = np.mgrid[0:tuft.shape[0], 0:tuft.shape[1]] / side * 2 - 1
            wave = 0.86 + 0.07 * np.sin(np.arctan2(ys, xs) * 9 + angle) + 0.04 * np.sin(np.arctan2(ys, xs) * 17)
            gap = np.hypot(xs, ys) - wave
            tuft = tuft * np.clip(-gap * side / 4, 0, 1)[..., None]
            place = np.array([0.5 + far / 2 * np.cos(angle), 0.5 + far / 2 * np.sin(angle)]) * size
            tuft[..., :3] *= (light * (1.05 - 0.12 * (np.cos(angle) + np.sin(angle)) * (far > 0)) * (1 - 0.42 * np.clip(1 + gap / 0.16, 0, 1)))[..., None]
            scale = 0.38 * size / side
            move = np.float32([[scale, 0, place[0] - side / 2 * scale], [0, scale, place[1] - side / 2 * scale]])
            laid = cv2.warpAffine(tuft.astype(np.float32), move, (size, size))
            out = laid + out * (1 - laid[..., 3:])
    return cv2.resize(out, (TOP, TOP), interpolation=cv2.INTER_AREA)

if __name__ == '__main__':
    sheet = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
    spruce = cut(sheet, SPRUCE)
    for name, tree in [('spruce', spruce), ('fir', in_green(spruce))]: save(f'tree-top-{name}', from_above(*tiers(name, tree, EDGES)))
    for name, box in CROWNS.items(): save(f'tree-top-{name}', crown_from_above(cut(sheet, box), np.random.default_rng(3)))
