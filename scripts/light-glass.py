"""Our painted greenhouse with a lamp inside, from dusk on: finds the panes in public/art/farm/glass.webp and writes them alone, warm, with a soft glow around them and a
patch of light on the grass, public/art/farm/glass-light.webp. It is laid over the greenhouse as it is (src/farm/lit.js); wood, stone and the plants at the panes stay dark.

  python scripts/light-glass.py [folder]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public/art'
ROOM = 96, 56, 96, 72  # px around the greenhouse for its glow: left, top, right, bottom (LIT in src/farm/lit.js says the same)
WALL, DOOR = 0.765, (0.385, 0.575, 0.92)  # the low wall of stone begins here, as a share of the height; the panes of the door go lower: from, to, down to
HIGH, LOW, ROUND = np.array([232, 188, 118]), np.array([255, 214, 128]), np.array([255, 186, 92])  # a pane at the roof and by the plants, and the light around it


def soft(field, by): return np.asarray(Image.fromarray((np.clip(field, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(by))).astype(float) / 255


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    left, top, right, bottom = ROOM; paint = np.asarray(Image.open(ART / 'farm/glass.webp').convert('RGBA')).astype(float); high, wide = paint.shape[:2]; whole = np.zeros((high + top + bottom, wide + left + right, 4)); whole[top:top + high, left:left + wide] = paint
    r, g, b, a = np.moveaxis(whole, 2, 0); y, x = np.mgrid[0:whole.shape[0], 0:whole.shape[1]]; down, across = (y - top) / high, (x - left) / wide; bright = 0.3 * r + 0.59 * g + 0.11 * b
    where = (down < WALL) | ((across > DOOR[0]) & (across < DOOR[1]) & (down < DOOR[2]))
    glass = np.clip((14 - (r - b)) / 12, 0, 1) * np.clip((22 - (g - b)) / 12, 0, 1) * np.clip((bright - 92) / 40, 0, 1) * (a > 200) * where  # wood and stone are browner, leaves greener, lines darker
    pane = soft(glass, 0.6); fold = np.clip(0.86 + (bright - 196) / 260, 0.62, 1.04)[..., None]; warm = (HIGH + (LOW - HIGH) * np.clip(down / 0.8, 0, 1)[..., None]) * fold  # what is painted behind the glass is still seen
    foot = top + high * 0.99; pool = np.exp(-((x - left - wide * 0.5) / (wide * 0.46)) ** 2 - ((y - foot) / (bottom * 0.34)) ** 2) * np.where(a > 128, 0, 1)
    glow = np.clip(soft(glass, 24) * 0.62 * np.where(a > 128, 0.55, 1) + soft(pool, 4) * 0.34, 0, 0.5)
    edge = np.minimum.reduce([x, y, whole.shape[1] - 1 - x, whole.shape[0] - 1 - y]); glow *= np.clip(edge / 28, 0, 1)
    cover = pane + glow * (1 - pane); colour = (warm * pane[..., None] + ROUND * (glow * (1 - pane))[..., None]) / np.maximum(cover, 1e-3)[..., None]
    (folder / 'farm').mkdir(parents=True, exist_ok=True); done = folder / 'farm/glass-light.webp'; Image.fromarray(np.dstack([np.clip(colour, 0, 255), cover * 255]).round().astype(np.uint8)).save(done, quality=84, method=6); print(done, whole.shape[1::-1], done.stat().st_size)
