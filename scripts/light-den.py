"""The den of "Drachen-Paare" by lantern light: the first, dark painting of it made light enough, its violet shadows brown, its lamps warm.

  python scripts/light-den.py [target]      writes public/art/game-pairs.webp and notes it for one-tone.py, or only the target
"""
import hashlib, io, json, subprocess, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

from tone import to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
FIRST = '044bbaa0c'  # the commit with the painting as it was made
LAMPS = [(0.915, 0.325, 0.62), (0.065, 0.565, 0.66), (0.62, 1.02, 0.42)]  # where light comes from and how far it reaches, shares of the width (the height for the second)

CLOTH = [  # the cushions: outline in px, what its colour adds in OKLab
    ([(226, 118), (244, 122), (300, 247), (345, 296), (340, 306), (262, 340), (232, 362), (160, 452), (146, 455), (116, 386), (34, 302), (32, 284), (118, 208)], (0.022, 0.006)),
    ([(40, 332), (56, 340), (112, 420), (137, 456), (128, 474), (74, 606), (60, 608), (0, 545), (0, 392)], (-0.012, -0.018)),
    ([(290, 48), (400, 50), (534, 74), (528, 110), (500, 210), (478, 262), (420, 244), (300, 250), (288, 230), (298, 160)], (-0.013, 0.010)),
    ([(538, 88), (556, 94), (640, 130), (672, 170), (734, 234), (690, 284), (654, 280), (640, 256), (606, 236), (604, 206), (580, 184), (524, 186)], (0.004, 0.026)),
    ([(64, 925), (80, 934), (106, 978), (166, 1036), (190, 1062), (228, 1092), (222, 1106), (186, 1108), (140, 1150), (104, 1228), (90, 1232), (0, 1138), (0, 994)], (-0.010, -0.026)),
    ([(728, 934), (768, 958), (768, 1000), (700, 976), (682, 974)], (0.026, 0.006)),
]


def den():
    picture = Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{FIRST}:public/art/game-pairs.webp'], cwd=ART, capture_output=True, check=True).stdout)).convert('RGB')
    if picture.width != 768: picture = picture.resize((768, 1344), Image.LANCZOS)
    small = cv2.bilateralFilter(np.asarray(picture), 7, 14, 4)  # lifted shadows show the packing of the file
    lab = to_lab(small.astype(float) / 255); high, wide = lab.shape[:2]; down, across = np.mgrid[:high, :wide] / wide
    light = sum(np.exp(-(np.hypot(across - x, down - y * high / wide) / reach) ** 2 * 2.2) for x, y, reach in LAMPS).clip(0, 1)
    base = cv2.GaussianBlur(lab[..., 0], (0, 0), 38)
    detail = lab[..., 0] - base
    lit = 0.40 + 0.62 * np.clip(base - 0.17, 0, 1) + 0.13 * light + detail * 1.15
    flame = np.clip((lab[..., 0] - 0.80) / 0.12, 0, 1); lit = lit + (np.maximum(lit, 0.93) - lit) * flame
    lit = np.where(lit > 0.86, 0.86 + (lit - 0.86) * 0.5, lit).clip(0.16, 0.97)
    own = lab[..., 1:] - cv2.GaussianBlur(lab[..., 1:], (0, 0), 60)
    warm = np.clip(0.25 + light * 0.9 + (lit - 0.5) * 0.5, 0, 1)[..., None]
    colour = [0.010, 0.010] + warm * [0.020, 0.052] + own * 1.25
    for outline, dye in CLOTH:
        drawn = Image.new('L', (wide, high)); ImageDraw.Draw(drawn).polygon(outline, fill=255)
        colour += (cv2.GaussianBlur(np.asarray(drawn, np.float32) / 255, (0, 0), 1.6) * (0.55 + 0.75 * lit))[..., None] * dye
    return to_rgb(np.dstack([lit, colour]))


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'game-pairs.webp'
    Image.fromarray((np.clip(den(), 0, 1) * 255 + 0.5).astype(np.uint8)).save(target, quality=88, method=6)
    if len(sys.argv) == 1:
        notes = HERE / 'one-tone.json'; known = json.loads(notes.read_text()); known['game-pairs'] = hashlib.sha1(target.read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
