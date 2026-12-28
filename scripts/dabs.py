"""As laid on with a brush: small unevenness becomes dabs of one tone with an edge. For draw-fruit.py, draw-table.py and draw-goods.py."""
import cv2
import numpy as np

GREY = np.float32((0.3, 0.59, 0.11))


def dabbed(colour, reach, on=None, soft=0.7):
    """Every spot takes the calmest of the four patches it lies at the corner of (Kuwahara). colour: high x wide x 3, reach: px, on: how far each spot is covered, 0 to 1, soft: px of blur at the end."""
    n = max(1, round(reach)); on = np.ones(colour.shape[:2], np.float32) if on is None else on; weight = (on > 0.02).astype(np.float32); filled = (colour * weight[..., None]).astype(np.float32); grey = filled @ GREY; best = out = None
    for anchor in ((0, 0), (n, 0), (0, n), (n, n)):
        box = lambda v: cv2.boxFilter(v, -1, (n + 1, n + 1), anchor=anchor, normalize=False, borderType=cv2.BORDER_CONSTANT)
        many = box(weight); share = np.maximum(many, 1e-3); mean = box(grey) / share; spread = box(grey * grey) / share - mean * mean + 1e4 * (many < 0.5); patch = box(filled) / share[..., None]
        if best is None: best, out = spread, patch
        else: less = spread < best; best = np.where(less, spread, best); out = np.where(less[..., None], patch, out)
    return cv2.GaussianBlur(out, (0, 0), soft)


def toned(colour, steps, much=0.55, edge=0.45):
    """Light and shade in tones with painted edges instead of a smooth run. colour: 0 to 255."""
    grey = np.maximum(colour @ GREY, 1) / 255; t = grey * steps; stepped = (np.floor(t) + np.clip((t % 1 - 0.5) / edge + 0.5, 0, 1)) / steps
    return colour * (1 + much * (stepped / grey - 1))[..., None]
