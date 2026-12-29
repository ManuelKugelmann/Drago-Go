"""A thing painted on a plain grey ground, cut out of it: used by cut-hike.py and cut-well.py.

The ground is all that has its colour and can be reached from the border, the shadow on it, too: the dark line around each thing holds it together. A picture is made a little lighter and duller, as its lines are thin in the game.
"""
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

LIGHTER, FRESH = 0.9, 0.88


def cut(path, hue=7, dark=30, whole=True, inside=0, sure=0.9):
    """hue, dark (Lab): so far from the ground's colour is still ground; darker than this is a line. whole: holes in it are filled; inside: a patch of ground of so many points that is shut in by the thing goes, too, if this share of it (sure) is as light as the ground. -> RGBA"""
    paint = np.asarray(Image.open(path).convert('RGB'))
    lab = cv2.cvtColor(paint.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    edge = np.ones(lab.shape[:2], bool); edge[14:-14, 14:-14] = False
    ground = np.median(lab[edge], 0)
    plain = (np.linalg.norm(lab[..., 1:] - ground[1:], axis=-1) < hue) & (lab[..., 0] > dark) & (lab[..., 0] < ground[0] + 6)
    parts, many = ndi.label(ndi.binary_opening(plain, iterations=1))
    out = parts == parts[2, 2]
    if inside:
        near = np.abs(lab[..., 0] - ground[0]) < 7
        for n, size in enumerate(ndi.sum(np.ones_like(parts), parts, range(1, many + 1)), 1):
            if size >= inside and near[parts == n].mean() > sure: out |= parts == n
    thing = ~out
    if whole:
        parts, many = ndi.label(ndi.binary_fill_holes(thing))
        thing = parts == 1 + np.argmax(ndi.sum(np.ones_like(parts), parts, range(1, many + 1)))
    alpha = cv2.GaussianBlur(ndi.binary_erosion(thing, iterations=1).astype(np.float32), (0, 0), 0.8)
    grey = paint.mean(-1, keepdims=True)
    colour = 255 * ((grey + (paint - grey) * FRESH) / 255).clip(0, 1) ** LIGHTER
    return np.dstack([colour, 255 * alpha]).clip(0, 255).astype(np.uint8)


def box_of(points, least=20):
    ys, xs = np.where(points[..., 3] > least)
    return points[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def save(points, size, path, quality=88):
    """size: (width, height) or how long the longer side is. Colours do not mix with what is cut away."""
    if not isinstance(size, tuple):
        high, wide = points.shape[:2]
        size = (max(1, round(size * wide / max(high, wide))), max(1, round(size * high / max(high, wide))))
    whole = points.astype(np.float32); whole[..., :3] *= whole[..., 3:] / 255
    small = cv2.resize(whole, size, interpolation=cv2.INTER_AREA)
    small[..., :3] /= np.maximum(small[..., 3:] / 255, 1 / 255)
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(small.clip(0, 255).astype(np.uint8), 'RGBA').save(path, quality=quality, method=6, alpha_quality=92)
    print(path.stem, size, path.stat().st_size, 'bytes')
