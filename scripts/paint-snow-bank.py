"""The bank of snow under the field of Schneeball-Doppel in wide windows (public/art/boards/snow-bank.webp), so that the field lies on a ground that
rises behind it: drifts one before the other, in the tones of the field itself (boards/snow-field.webp) and of the ice cave's shade.

  python scripts/paint-snow-bank.py
Measured in widths of the field at its near edge: the picture is 2.4 wide and 0.72 high; the field's near edge runs from 0.7 to 1.7 across, 0.06 above the
picture's foot, its far edge from 0.76 to 1.64, 0.6 above it.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
FIELD, W, H = 640, 1536, 461
x, y = np.meshgrid(np.arange(W, dtype=np.float32) / FIELD - 0.7, (H - np.arange(H, dtype=np.float32)) / FIELD - 0.06)  # 0 … 1 is the field; y: up from its near edge
ease = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
LIT, SNOW, SHADE, DEEP, INK = (np.array(c, np.float32) for c in ((252, 248, 236), (214, 227, 239), (152, 183, 220), (104, 142, 196), (38, 66, 112)))


def noise(seed, down, across):
    n = cv2.GaussianBlur(np.random.default_rng(seed).standard_normal((H + 200, W + 400)).astype(np.float32), (0, 0), sigmaX=across, sigmaY=down)[100:-100, 200:-200]; return n / n.std()


strokes = noise(3, 5, 60) * 0.5 + noise(4, 16, 110) * 0.7 + noise(5, 1.2, 9) * 0.16
far = lambda line, left, right, long, bend=1.35: np.exp(-(np.maximum(np.maximum(left - line, line - right), 0) / long) ** bend)  # 1 between left and right, running out beside them


def drift(out, clear, top, seed, rim, foot):
    """A drift below the line `top`; rim: how far down its light reaches; foot: how dark it ends; its crest is a contour, thick and thin. -> the picture with it, and where it covers"""
    top = top + (noise(seed, 1, 60)[0] * 0.008 + noise(seed + 9, 1, 20)[0] * 0.003) * ease(top / 0.1); under = (top[None] - y) * FIELD
    lying = cv2.remap(strokes.astype(np.float32), np.broadcast_to(np.arange(W, dtype=np.float32), (H, W)).copy(), np.clip(under * 0.8 + 20, 0, H - 1).astype(np.float32), cv2.INTER_LINEAR)  # strokes run along the slope
    share = np.clip(under / (0.5 * FIELD) + lying * 0.05, 0, 1); steps = share * 0.5 + 0.5 * (ease((share - 0.16) / 0.025) * 0.35 + ease((share - 0.42) / 0.03) * 0.35 + ease((share - 0.7) / 0.03) * 0.3); steps = steps[..., None]
    colour = SNOW * (1 - steps) + (SHADE * (1 - foot) + DEEP * foot) * steps; light = (ease((1.1 - (under + lying * 5) / rim) * 3) * ease(top / 0.08)[None])[..., None] * 0.9; colour = colour * (1 - light) + LIT * light
    cover = (np.clip(under / 1.8 + 0.5, 0, 1) * ease(top / 0.05 + strokes * 0.2 - 0.1))[..., None]
    thick = 1.5 + 0.9 * noise(seed + 5, 1, 45)[0]; line = (ease((thick[None] - np.abs(under - 1.4)) / 1.1 + 0.4) * ease((top / 0.1 - 0.35) * 2)[None] * np.clip(0.72 + 0.12 * thick, 0, 0.95)[None])[..., None]; colour = colour * (1 - line) + INK * line
    fall = (np.exp(-np.clip(-under, 0, None) / 22) * (under < 0) * 0.28 * ease(top / 0.1)[None])[..., None]  # its shade on the drift behind it
    out = out * (1 - fall) + DEEP * fall; return out * (1 - cover) + colour * cover, np.maximum(clear, cover[..., 0])


def bank():
    line = x[0]; out, clear = np.broadcast_to(SHADE, (H, W, 3)).copy(), np.zeros((H, W), np.float32)
    drifts = ((0.61 * far(line, 0.06, 0.92, 0.38, 1.6), 21, 26, 0.35), (0.36 * far(line, -0.1, 0.02, 0.34, 1.6), 22, 20, 0.5), (0.3 * far(line, 1.02, 1.12, 0.34, 1.6), 23, 20, 0.5), (0.17 * far(line, -0.42, -0.25, 0.4, 1.5), 24, 15, 0.7), (0.13 * far(line, 1.3, 1.4, 0.3, 1.6), 25, 15, 0.7), (0.05 * far(line, 0, 1, 0.5), 26, 10, 0.8))
    flat = ease((line + 0.68) / 0.5) * ease((1.68 - line) / 0.5)  # it lies down into the floor at both sides
    for top, *how in drifts: out, clear = drift(out, clear, top * flat, *how)
    side, low = ease(np.minimum(x + 0.7, 1.7 - x) / 0.05), ease((y + 0.052 + strokes * 0.006) / 0.03); return np.dstack([out, clear * side * low * 255])


if __name__ == '__main__':
    picture = Image.fromarray(bank().clip(0, 255).round().astype(np.uint8), 'RGBA'); picture.save(ART / 'boards/snow-bank.webp', quality=84, method=6); print(picture.size)
