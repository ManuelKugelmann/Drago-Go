"""Cuts the tree in blossom out of its white ground: green leaves with single blossoms between them.

  python scripts/cut-blossom-tree.py   scripts/plants/tree-blossom.webp -> public/art/sprites/tree-blossom.webp, garden/things/tree-blossom.webp

Painted on the own computer with FLUX.2 klein 4B over our tree-linden (seed 21): "The same tree, same trunk, same outline, plain white background.
The crown stays green leaves. Add many single small blossoms scattered all over the green crown, each with five rounded white and pale pink petals
and a tiny yellow middle, in loose groups of two or three, green leaves clearly visible between them."
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
ART, SIDE = ROOT / 'public/art', 384

sheet = np.asarray(Image.open(ROOT / 'scripts/plants/tree-blossom.webp').convert('RGB'), np.float32) / 255
label, _ = ndi.label(sheet.min(2) > 0.93)
rim = np.unique(np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]]))
solid = ~np.isin(label, rim[rim > 0])
parts, count = ndi.label(solid)
solid = parts == 1 + np.argmax(ndi.sum_labels(solid, parts, np.arange(1, count + 1)))
alpha = ndi.gaussian_filter(ndi.binary_erosion(solid, iterations=2).astype(np.float32), 0.8)
ys, xs = np.where(solid)
tree = Image.fromarray((np.dstack([sheet, alpha])[ys.min():ys.max() + 1, xs.min():xs.max() + 1] * 255).round().astype(np.uint8), 'RGBA')


def small(picture, wide, high):  # colours count as much as they are seen
    flat = np.asarray(picture, np.float32) / 255
    flat = np.dstack([flat[..., :3] * flat[..., 3:], flat[..., 3]])
    bands = [np.asarray(Image.fromarray(flat[..., i]).resize((wide, high), Image.LANCZOS)) for i in range(4)]
    done = np.dstack(bands).clip(0, 1)
    return Image.fromarray((np.dstack([(done[..., :3] / np.maximum(done[..., 3:], 1e-3)).clip(0, 1), done[..., 3]]) * 255).round().astype(np.uint8), 'RGBA')


def standing(size, box):  # box: left, top, right, bottom of the room it stands in, on its lower edge
    scale = min((box[2] - box[0]) / tree.width, (box[3] - box[1]) / tree.height)
    wide, high = round(tree.width * scale), round(tree.height * scale)
    out = Image.new('RGBA', size)
    out.paste(small(tree, wide, high), ((box[0] + box[2] - wide) // 2, box[3] - high))
    return out


standing((SIDE, SIDE), (0, 0, SIDE, SIDE)).save(ART / 'sprites/tree-blossom.webp', quality=88, method=6)
green = Image.open(ART / 'garden/things/tree-green.webp').convert('RGBA')  # the same tree without blossoms: this one stands in its place
standing(green.size, green.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()).save(ART / 'garden/things/tree-blossom.webp', quality=88, method=6)
