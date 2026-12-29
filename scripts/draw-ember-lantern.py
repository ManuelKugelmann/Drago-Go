"""The ember lantern Funkel leaves behind, public/art/things/ember-lantern.webp: our own painted lantern (things/lantern.webp) in bronze, and in its glass, where the flame was, a piece
of the ember crystal (draw-ember-crystal.py) that glows. It also hangs in the home.  Usage: python scripts/draw-ember-lantern.py
"""
from importlib import import_module

import cv2
import numpy as np
from PIL import Image

from carving import FINE, Canvas
from joinery import ART

WIDE, HIGH, BIG = 170, 224, 1.14  # px of the picture; how much larger than its own painting the lantern is
GLASS = (0.5, 0.565, 0.31, 0.185)  # its middle, half as wide, half as high: shares of the lantern
BRONZE, GLOWING = ([np.array(c, np.float32) for c in tones] for tones in (((38, 24, 24), (118, 74, 44), (222, 172, 108)), ((132, 40, 22), (232, 122, 48), (255, 232, 168))))  # in the shade, by day, in the light


def ramp(tones, g): g = g[..., None]; dark, mid, light = tones; return np.where(g < 0.5, dark + (mid - dark) * g * 2, mid + (light - mid) * (g * 2 - 1))


def main():
    lamp = Image.open(ART / 'things/lantern.webp').convert('RGBA'); w, h = round(lamp.width * BIG * FINE), round(lamp.height * BIG * FINE); lamp = np.asarray(lamp.resize((w, h), Image.LANCZOS)).astype(np.float32); rgb, alpha = lamp[..., :3], lamp[..., 3] / 255
    y, x = np.indices((h, w)).astype(np.float32); cx, cy, a, b = GLASS[0] * w, GLASS[1] * h, GLASS[2] * w, GLASS[3] * h
    tone = rgb.mean(-1) / 255; lab = cv2.cvtColor(rgb / 255, cv2.COLOR_RGB2LAB); round_it = np.clip((1.06 - np.hypot((x - cx) / a, (y - cy) / b)) * 9, 0, 1)
    glass = cv2.GaussianBlur(np.clip((lab[..., 0] - 58) / 12, 0, 1) * round_it, (0, 0), 0.6 * FINE)  # what is bright inside the round is glass, what is dark there is its wire
    # the metal: bronze, lit as it was
    rgb = ramp(BRONZE, np.clip((tone - 0.09) * 1.75, 0, 1)) * 0.88 + rgb * 0.12
    # the crystal stands in the glass, behind the wire
    crystal, glow = import_module('draw-ember-crystal').ember(rocks=False); k = 2 * b * 0.80 / (150 * FINE)
    put = lambda sheet: cv2.warpAffine(sheet, np.float32([[k, 0, cx - 64 * FINE * k], [0, k, cy + b * 0.86 - 158 * FINE * k]]), (w, h), flags=cv2.INTER_AREA)
    body, there, shine = put(crystal.rgb).mean(-1) / 255, np.clip(put(crystal.alpha), 0, 1)[..., None], cv2.GaussianBlur(np.clip(put(glow.alpha), 0, 1), (0, 0), 2 * FINE)
    far = np.hypot((x - cx) / a, (y - cy - b * 0.2) / b); inside = ramp([np.array(c, np.float32) for c in ((104, 44, 30), (214, 122, 52), (252, 204, 120))], np.clip(1.02 - 0.78 * far, 0, 1))
    inside = inside + (ramp(GLOWING, np.clip(0.02 + body * 1.02 + 0.45 * shine, 0, 1)) - inside) * there
    glint = np.exp(-(((x - cx + a * 0.52) / (a * 0.10)) ** 2 + ((y - cy + b * 0.34) / (b * 0.30)) ** 2))[..., None]; inside = inside + (255 - inside) * 0.5 * glint
    rgb = rgb + (inside.clip(0, 255) - rgb) * glass[..., None]
    near = np.exp(-(np.hypot((x - cx) / (a * 1.5), (y - cy) / (b * 1.35))) ** 2)[..., None] * (1 - glass[..., None]); rgb = rgb + np.array((92, 40, 8)) * near  # its light on the metal round it
    out = Canvas(WIDE, HIGH); left, top = (WIDE * FINE - w) // 2, 2 * FINE; out.rgb[top:top + h, left:left + w] = rgb.clip(0, 255); out.alpha[top:top + h, left:left + w] = alpha
    out.done().save(ART / 'things/ember-lantern.webp', quality=90, method=6)


if __name__ == '__main__': main()
