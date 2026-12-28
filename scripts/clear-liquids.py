"""The juice in the kitchen's cups and the soup in its pot once more, alone and without colour: public/art/things/scoop-cup-{1..4}-liquid.webp, pot-soup.webp.

Usage: python scripts/clear-liquids.py   (after cut-scoops.py and cut-things.py)
Laid over the painted thing and multiplied with a colour, milk is white and broth is brown; light, waves and the marks on the glass stay. Each is as large as its thing.
"""
import cv2
import numpy as np
from PIL import Image

from cel import PAINTED

ART = PAINTED / 'things'
MIDDLE = 215  # how light the liquid is where it is neither in the light nor in the shade


def region(rgb, alpha, inside):
    """Where it is red: 0..1. inside: only there, shares of the picture (left, top, right, bottom)."""
    high, wide = alpha.shape; box = np.zeros((high, wide), bool); x0, y0, x1, y1 = inside; box[round(y0 * high):round(y1 * high), round(x0 * wide):round(x1 * wide)] = True
    red = (rgb[..., 0] - rgb[..., 1:].max(-1) > 22) & (alpha > 60) & box
    red = cv2.morphologyEx(red.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))  # marks and gleams belong to it
    round_ = max(7, round(0.13 * wide)) | 1 if high > wide * 0.6 and wide < 200 else 7
    red = cv2.morphologyEx(red, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (round_, round_)))  # the brown line round the glass is thin
    _, parts, sizes, _ = cv2.connectedComponentsWithStats(red); red = (parts == 1 + np.argmax(sizes[1:, 4])).astype(np.uint8)
    return cv2.GaussianBlur(red.astype(np.float32), (0, 0), 0.7)


def alone(name, out, inside=(0, 0, 1, 1), waves=1.0):
    picture = np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32); rgb, alpha = picture[..., :3], picture[..., 3]
    where = region(rgb, alpha, inside); light = rgb @ (0.45, 0.35, 0.2); middle = np.median(light[where > 0.9])  # red counts more: green and blue hardly differ in it
    grey = np.clip(MIDDLE * (1 + (light / middle - 1) * waves), 40, 255)
    edge = cv2.erode((where > 0.5).astype(np.uint8), np.ones((5, 5), np.uint8)) == 0  # there it is mixed with the glass: it goes on as it is farther in
    grey = cv2.inpaint(grey.round().astype(np.uint8), (edge & (where > 0)).astype(np.uint8), 3, cv2.INPAINT_TELEA) if waves < 1 else grey
    if waves < 1: grey = cv2.bilateralFilter(grey, 7, 14, 4)  # flecks of the saved picture
    Image.fromarray(np.dstack([grey, grey, grey, where.clip(0, 1) * alpha]).round().astype(np.uint8)).save(ART / f'{out}.webp', quality=88, method=6); print(out, f'{(where > 0.5).mean():.0%} of the picture', (ART / f'{out}.webp').stat().st_size, 'bytes')


if __name__ == '__main__':
    for size in (1, 2, 3, 4): alone(f'scoop-cup-{size}', f'scoop-cup-{size}-liquid', (0, 0, 1, 0.94), 0.5)
    alone('pot', 'pot-soup', (0.05, 0.02, 0.95, 0.4))
