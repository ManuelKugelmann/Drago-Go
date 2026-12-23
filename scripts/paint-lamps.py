# Lights the windows of the town for the evening: finds the glass in public/art/encounter-town.webp and writes only the light,
# public/art/encounter/lamps-town.webp, black where nothing shines. It is laid over the painting and makes it brighter. Half its size.
# Run by hand: python scripts/paint-lamps.py
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public/art'
# windows where somebody is at home, px of the painting: left, top, right, bottom, how bright; the others stay dark
WINDOWS = [(90, 338, 126, 398, 1), (238, 390, 272, 436, 0.8), (238, 483, 272, 532, 1), (341, 509, 378, 551, 0.7), (477, 406, 505, 440, 0.9),
           (475, 482, 503, 526, 1), (633, 367, 657, 412, 0.75), (472, 597, 502, 642, 0.9), (231, 604, 256, 652, 0.8), (746, 292, 768, 352, 1), (77, 600, 104, 682, 0.7)]
TOP, FOOT, ROUND = np.array([205, 138, 34]), np.array([190, 104, 14]), np.array([150, 84, 22])  # the light in a window from top to foot, and around it

def lamps():
    paint = np.asarray(Image.open(ART / 'encounter-town.webp').convert('RGB')).astype(float)
    r, g, b = paint[..., 0], paint[..., 1], paint[..., 2]
    # glass is grey or blue, its frame brown, a leaf in front of it green
    glass = np.clip((26 - (r - b)) / 12, 0, 1) * (paint.mean(axis=2) < 225) * (g - np.maximum(r, b) < 9)
    lit, light = np.zeros(glass.shape), np.zeros(paint.shape)
    for left, top, right, bottom, bright in WINDOWS:
        here = np.zeros(glass.shape); here[top:bottom, left:right] = glass[top:bottom, left:right] * bright
        down = np.clip((np.arange(glass.shape[0]) - top) / (bottom - top), 0, 1)[:, None, None]
        light += here[..., None] * (TOP * (1 - down) + FOOT * down); lit += here
    soft = lambda px: np.asarray(Image.fromarray((lit * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px))).astype(float)[..., None] / 255
    return light + ROUND * (0.55 * soft(7) + 1.1 * soft(26))

if __name__ == '__main__':
    out, picture = ART / 'encounter/lamps-town.webp', Image.fromarray(lamps().clip(0, 255).round().astype(np.uint8))
    picture.resize((picture.width // 2, picture.height // 2), Image.LANCZOS).save(out, quality=86, method=6)
    print(out.name, out.stat().st_size)
