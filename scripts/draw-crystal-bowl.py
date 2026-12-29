"""The ember crystal of the adventure places (draw-ember-crystal.py) in its stone bowl, public/art/adventure/secret-crystal.webp and, for the snow and the desert, the bowl with and
without it: {snow,desert}-secret-{crystal,bed}.webp. The bowl is our own painting, secret-bed.webp; where no moss grows
its cushions of moss are snow or blown sand.

Usage: python scripts/draw-crystal-bowl.py [folder]
"""
import sys
from importlib import import_module
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from carving import FINE, Canvas
from joinery import ART

SIDE, ROOT = 192, (96, 121)  # px of the picture; where the crystal stands on the bowl's floor
LARGE, FOOT = 0.72, 168  # its size beside its own picture; how far down its foot is there, px
CUSHIONS = {'snow': ((150, 176, 204), (222, 233, 243), (252, 253, 255)), 'desert': ((150, 116, 74), (206, 172, 116), (238, 210, 156))}  # in the shade, by day, in the light


def bowl(place):
    """The bowl with what lies on its rim and on its floor in the colours of the place."""
    rgba = np.asarray(Image.open(ART / 'adventure/secret-bed.webp').convert('RGBA')).astype(np.float32); rgb, alpha = rgba[..., :3], rgba[..., 3]
    if place not in CUSHIONS: return rgb, alpha
    lab = cv2.cvtColor((rgb / 255).astype(np.float32), cv2.COLOR_RGB2LAB); green = cv2.GaussianBlur(np.clip((lab[..., 2] - 9) / 9, 0, 1), (0, 0), 0.7)
    tone = np.clip((lab[..., 0] - 14) / 52, 0, 1); shade, day, sun = (np.array(c, np.float32) for c in CUSHIONS[place]); calm = 0.45 * tone + 0.55 * cv2.GaussianBlur(tone, (0, 0), 2.2); g = calm[..., None]
    new = np.where(g < 0.5, shade + (day - shade) * g * 2, day + (sun - day) * (g * 2 - 1)); return rgb + (new - rgb) * green[..., None], alpha


def crystal(rgb, alpha):
    """The ember crystal in the bowl, as it is carried away: it lies there with the pieces of rock at its foot, and its light falls on the floor round it."""
    up = lambda sheet, how: cv2.resize(sheet, None, fx=FINE, fy=FINE, interpolation=how); canvas = Canvas(SIDE, SIDE); canvas.rgb[...] = up(rgb, cv2.INTER_CUBIC).clip(0, 255); canvas.alpha[...] = up(alpha / 255, cv2.INTER_LINEAR)
    one, light = import_module('draw-ember-crystal').ember(); (x, y), k = ROOT, LARGE
    put = lambda sheet: cv2.warpAffine(sheet, np.float32([[k, 0, (x - 65 * k) * FINE], [0, k, (y - FOOT * k) * FINE]]), canvas.alpha.shape[::-1], flags=cv2.INTER_AREA)
    near = np.exp(-(((canvas.x - x) / 46) ** 2 + ((canvas.y - y + 2) / 17) ** 2))[..., None]; canvas.rgb += (np.array((236, 140, 66)) - canvas.rgb) * 0.42 * near
    canvas.over(put(one.rgb), np.clip(put(one.alpha), 0, 1), 0.35); shine = np.clip(put(light.alpha), 0, 1)[..., None]; canvas.rgb += (np.array((255, 206, 128)) - canvas.rgb) * 0.55 * shine
    return canvas.done()


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'adventure'
    for place in ('', *CUSHIONS):
        rgb, alpha = bowl(place); name = f'{place}-secret' if place else 'secret'; crystal(rgb, alpha).save(out / f'{name}-crystal.webp', quality=88, method=6)
        if place: Image.fromarray(np.dstack([rgb.clip(0, 255), alpha]).round().astype(np.uint8)).save(out / f'{name}-bed.webp', quality=88, method=6)
