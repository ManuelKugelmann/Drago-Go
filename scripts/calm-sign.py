"""The painted signs (public/art/kit/sign*.webp) are stretched to the width of the words on it (`--frame-label` in src/style.css): a crack that runs far into the
wood becomes a line through every word. The cracks end near the two ends of the board, where they are not stretched; between them only a trace of the grain is left.

    python scripts/calm-sign.py [names]     (once, for newly painted ones)
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

KIT = Path(__file__).resolve().parent.parent / 'public/art/kit'
LEFT, RIGHT, TOP, FOOT = 60, 288, 34, 112  # px: what is stretched (the slices of --frame-label), and the rows words lie on
RUNS_OUT = 16  # px in which a crack ends
DARKER = 5  # than the wood around it: a line
TRACE = 0.1  # of a line that stays


def calmed(picture):
    """RGBA -> the same with a calm middle"""
    colour = picture[..., :3].astype(np.uint8)
    grey = cv2.cvtColor(colour, cv2.COLOR_RGB2GRAY)
    lines = cv2.morphologyEx(grey, cv2.MORPH_CLOSE, np.ones((13, 1), np.uint8)).astype(int) - grey > DARKER
    lines[:TOP] = lines[FOOT:] = False
    lines[:, :LEFT - RUNS_OUT] = lines[:, RIGHT + RUNS_OUT:] = False
    lines = cv2.dilate(lines.astype(np.uint8), np.ones((5, 5), np.uint8))
    wood = cv2.inpaint(colour, lines, 5, cv2.INPAINT_TELEA).astype(float)
    x = np.arange(picture.shape[1], dtype=float)
    much = (1 - TRACE) * np.clip(np.minimum(x - (LEFT - RUNS_OUT), RIGHT + RUNS_OUT - x) / RUNS_OUT, 0, 1)[None, :, None] * cv2.GaussianBlur(lines.astype(float), (0, 0), 1.2)[..., None] ** 0.5
    out = picture.copy()
    out[..., :3] = np.clip(colour * (1 - much) + wood * much, 0, 255).round()
    return out


if __name__ == '__main__':
    for name in sys.argv[1:] or ('sign', 'sign-good', 'sign-dim'):
        path = KIT / f'{name}.webp'
        sign = np.array(Image.open(path).convert('RGBA'))
        Image.fromarray(calmed(sign)).save(path, quality=92, method=6)
        print(name, path.stat().st_size, 'bytes')
