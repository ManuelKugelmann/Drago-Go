"""The watch tower at the right of the start hill steps back into its valley (the owner: too bold, it draws the eye away from the dragon): thinner lines, less contrast, and as much of the air between it and the eye as the slopes
beside it have. In all twelve paintings, public/art/deep/start[-<season>][-dusk|-night]-behind.webp; it stands in the same place in each of them.

  python scripts/calm-tower.py [commit]   the paintings are taken out of that commit, as they were before (the default), so it can be run again; run scripts/glimpse.py afterwards
"""
import io
import subprocess
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BEFORE = sys.argv[1] if len(sys.argv) > 1 else '5abf18405'
AT = (780, 660)  # where the outline below begins, px
OUTLINE = [(147, 34), (159, 34), (157, 58), (215, 148), (215, 154), (209, 156), (212, 246), (207, 252), (214, 348), (221, 402), (228, 482), (196, 466), (160, 458), (122, 444), (80, 444), (82, 400), (91, 350), (97, 250), (93, 246), (97, 156), (88, 154), (88, 148), (149, 58)]
LINES, FLAT, AIR, WIDE, LAMPS = 0.6, 0.78, (0.3, 0.1), 46, 0.6  # how much of its thin lines goes; what is left of its contrast; air before it at its top and at its foot; px around it whose colour the air has; how much of its light a lit window keeps


def shape(size, paintings):
    """The tower, 0 .. 1: the outline drawn by hand, fitted to what differs from the valley in the first painting."""
    drawn = np.zeros(size, np.uint8)
    cv2.fillPoly(drawn, [np.array(OUTLINE, np.int32) + AT], 255)
    sure, may = cv2.erode(drawn, np.ones((9, 9), np.uint8)), cv2.dilate(drawn, np.ones((7, 7), np.uint8))
    marks = np.where(sure > 0, cv2.GC_FGD, np.where(drawn > 0, cv2.GC_PR_FGD, np.where(may > 0, cv2.GC_PR_BGD, cv2.GC_BGD))).astype(np.uint8)
    cv2.grabCut(paintings[0], marks, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    found = np.where((marks == cv2.GC_FGD) | (marks == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    found = cv2.dilate(cv2.morphologyEx(found, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), np.ones((3, 3), np.uint8))
    return cv2.GaussianBlur(found.astype(np.float32) / 255, (0, 0), 1.2)


def around(image, weight, sigma):
    return cv2.GaussianBlur(image * weight[..., None], (0, 0), sigma) / np.maximum(cv2.GaussianBlur(weight, (0, 0), sigma), 1e-3)[..., None]


def calmed(image, tower):
    image, high = image.astype(np.float32), np.arange(image.shape[0], dtype=np.float32)
    without = cv2.morphologyEx(image, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    soft = image + (without - image) * LINES
    even = around(soft, (tower > 0.5).astype(np.float32), 30)
    soft = even + (soft - even) * FLAT
    down = np.clip((high - (AT[1] + 40)) / 420, 0, 1)
    air = (AIR[0] + (AIR[1] - AIR[0]) * down)[:, None, None]
    soft = soft * (1 - air) + around(image, (tower < 0.02).astype(np.float32), WIDE) * air
    lit = cv2.GaussianBlur(np.clip((np.minimum(image[..., 1], image[..., 2]) - image[..., 0] - 70) / 40, 0, 1) * (image[..., 2] > 190), (0, 0), 1) * LAMPS  # yellow
    return np.clip(image + (soft - image) * (tower * (1 - lit))[..., None], 0, 255).astype(np.uint8)


names = [f'public/art/deep/start{season}{hour}-behind.webp' for season in ('', '-spring', '-autumn', '-winter') for hour in ('', '-dusk', '-night')]
taken = [cv2.cvtColor(np.array(Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{BEFORE}:{name}'], cwd=ROOT, capture_output=True, check=True).stdout)).convert('RGB')), cv2.COLOR_RGB2BGR) for name in names]
tower = shape(taken[0].shape[:2], taken)
for name, image in zip(names, taken):
    Image.fromarray(calmed(image, tower)[..., ::-1]).save(ROOT / name, quality=84, method=6)
    print(Path(name).name, (ROOT / name).stat().st_size // 1024, 'KB')
