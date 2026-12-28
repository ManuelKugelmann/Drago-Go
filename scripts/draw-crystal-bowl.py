"""The glitter crystal of the adventure places in its stone bowl, public/art/adventure/secret-crystal.webp and, for the snow and the desert, the bowl with and
without it: {snow,desert}-secret-{crystal,bed}.webp. The bowl is our own painting, secret-bed.webp; the crystal is drawn by code, and where no moss grows
its cushions of moss are snow or blown sand.

Usage: python scripts/draw-crystal-bowl.py [folder]
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from carving import FINE, Canvas, body, crystal_faces
from joinery import ART, noise

SIDE, ROOT = 192, (96, 113)  # px of the picture; where the crystal grows out of the bowl's floor
CLEAR = dict(dark=(104, 140, 178), mid=(160, 204, 220), light=(240, 250, 250), wash=(160, 176, 214), line=(70, 74, 112))
SHIMMER = np.array(((150, 222, 222), (176, 196, 240), (226, 178, 214), (240, 206, 190)), np.float32)  # from the tips down to the root
SHARDS = [(-27, 4, 9.5, 46, -0.62), (27, 4, 9, 42, 0.66), (-13, 2, 11, 66, -0.27), (15, 3, 10.5, 60, 0.32), (0, 5, 14.5, 96, 0.02), (-16, 9, 7, 26, -0.36), (14, 9, 6.5, 24, 0.40)]  # beside the root, half width, length, turn
CUSHIONS = {'snow': ((150, 176, 204), (222, 233, 243), (252, 253, 255)), 'desert': ((150, 116, 74), (206, 172, 116), (238, 210, 156))}  # in the shade, by day, in the light


def bowl(place):
    """The bowl with what lies on its rim and on its floor in the colours of the place."""
    rgba = np.asarray(Image.open(ART / 'adventure/secret-bed.webp').convert('RGBA')).astype(np.float32); rgb, alpha = rgba[..., :3], rgba[..., 3]
    if place not in CUSHIONS: return rgb, alpha
    lab = cv2.cvtColor((rgb / 255).astype(np.float32), cv2.COLOR_RGB2LAB); green = cv2.GaussianBlur(np.clip((lab[..., 2] - 9) / 9, 0, 1), (0, 0), 0.7)
    tone = np.clip((lab[..., 0] - 14) / 52, 0, 1); shade, day, sun = (np.array(c, np.float32) for c in CUSHIONS[place]); calm = 0.45 * tone + 0.55 * cv2.GaussianBlur(tone, (0, 0), 2.2); g = calm[..., None]
    new = np.where(g < 0.5, shade + (day - shade) * g * 2, day + (sun - day) * (g * 2 - 1)); return rgb + (new - rgb) * green[..., None], alpha


def crystal(rgb, alpha):
    """The crystal in the bowl: its own light falls on the floor round it, and what lies there comes up a little at its foot."""
    up = cv2.resize(rgb, None, fx=FINE, fy=FINE, interpolation=cv2.INTER_CUBIC).clip(0, 255); canvas = Canvas(SIDE, SIDE); canvas.rgb[...] = up; canvas.alpha[...] = cv2.resize(alpha / 255, None, fx=FINE, fy=FINE, interpolation=cv2.INTER_LINEAR)
    (x, y), rng = ROOT, np.random.default_rng(8); near = np.exp(-(((canvas.x - x) / 44) ** 2 + ((canvas.y - y - 2) / 15) ** 2))[..., None]; canvas.rgb += (np.array((214, 230, 240)) - canvas.rgb) * 0.30 * near * canvas.alpha[..., None]; ground = canvas.rgb.copy(); shards = Canvas(SIDE, SIDE)
    for dx, dy, half, long, turn in SHARDS: body(shards, crystal_faces(half, long, rng.uniform(0.86, 1)), x + dx * 0.5, y + dy, rng, CLEAR, turn, soft=0.4, line=0.8, wash=0.5, clear=True, rough=0.2, contact=0.3)
    at = np.clip((canvas.y - 22) / 92 + 0.22 * np.sin(canvas.x / 7.5), 0, 0.999) * 3; low = at.astype(int); part = (at - low)[..., None]; hue = SHIMMER[low] * (1 - part) + SHIMMER[np.minimum(low + 1, 3)] * part
    light = shards.rgb.mean(-1, keepdims=True) / 210; shards.rgb += (hue * light - shards.rgb) * 0.42; core = np.exp(-(((canvas.x - x) / 26) ** 2 + ((canvas.y - y + 26) / 34) ** 2))[..., None]; shards.rgb += (np.array((250, 252, 255)) - shards.rgb) * 0.34 * core
    canvas.over(shards.rgb.clip(0, 255), shards.alpha, 0.3)
    foot = y + 7 + 1.6 * noise(rng, *canvas.alpha.shape, 3 * FINE, 3 * FINE); there = np.clip((canvas.y - foot) / 2.5 + 0.5, 0, 1)[..., None] * shards.alpha[..., None]; canvas.rgb += (ground - canvas.rgb) * there
    return canvas.done()


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'adventure'
    for place in ('', *CUSHIONS):
        rgb, alpha = bowl(place); name = f'{place}-secret' if place else 'secret'; crystal(rgb, alpha).save(out / f'{name}-crystal.webp', quality=88, method=6)
        if place: Image.fromarray(np.dstack([rgb.clip(0, 255), alpha]).round().astype(np.uint8)).save(out / f'{name}-bed.webp', quality=88, method=6)
