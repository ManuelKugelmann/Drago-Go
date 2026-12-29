# The nest as a thing of its own, public/art/things/nest.webp: the woven nest at the left of the nest cavern (public/art/world-nests.webp),
# taken off its rock. Run by hand: python scripts/cut-nest.py ; then ground-colours.py, one-tone.py and paint-garden.py nest.
import cv2
import numpy as np
from pathlib import Path
from PIL import Image, ImageEnhance

ART = Path(__file__).resolve().parent.parent / 'public/art'
WIDE = 420
TILT = .10  # share of its height by which the front of its rim is higher at the right end than in the middle
# its rim and its belly in the painting, in shares of width and height
SHAPE = np.array([(.187, .63), (.197, .592), (.218, .560), (.248, .533), (.285, .507), (.33, .485), (.39, .469), (.47, .463), (.55, .470), (.62, .490), (.665, .518),
    (.695, .555), (.712, .60), (.716, .655), (.703, .72), (.668, .785), (.61, .838), (.53, .868), (.45, .876), (.37, .866), (.30, .835), (.248, .788), (.212, .725), (.192, .67)])

picture = Image.open(ART / 'world-nests.webp').convert('RGB'); wide, high = picture.size; picture = picture.crop((0, round(.54 * high), round(.5 * wide), round(.77 * high))); picture = np.asarray(ImageEnhance.Brightness(picture.resize((480, round(picture.height * 480 / picture.width)), Image.LANCZOS)).enhance(1.2)); high, wide = picture.shape[:2]
big = cv2.resize(picture, (wide * 3, high * 3), interpolation=cv2.INTER_CUBIC); size = np.array((wide, high)) * 3
def spread(by):
    middle = SHAPE.mean(0); at = ((middle + (SHAPE - middle) * by) * size).round().astype(np.int32)
    return cv2.fillPoly(np.zeros(big.shape[:2], np.uint8), [at], 1)
known = np.full(big.shape[:2], cv2.GC_BGD, np.uint8)
known[spread(1.05) > 0] = cv2.GC_PR_BGD; known[spread(1.0) > 0] = cv2.GC_PR_FGD; known[spread(.97) > 0] = cv2.GC_FGD
cv2.setRNGSeed(1); cv2.grabCut(big, known, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
cover = np.isin(known, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
_, parts, sizes, _ = cv2.connectedComponentsWithStats(cover); cover = (parts == 1 + sizes[1:, 4].argmax()).astype(np.uint8)
soft = cv2.GaussianBlur(cv2.erode(cover, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.4)
ys, xs = np.where(soft > .05); cut = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
pre = np.dstack([big / 255 * soft[..., None], soft]).astype(np.float32)[cut]
# the painting looks at it a little from the right: its rim is levelled, the lines of its top and its foot stay where they are
high, wide = pre.shape[:2]; ys, xs = np.mgrid[:high, :wide].astype(np.float32)
pre = cv2.remap(pre, xs, ys - TILT * high * (2 * xs / wide - 1) * np.exp(-((ys / high - .43) / .24) ** 2), cv2.INTER_LINEAR)
small = cv2.resize(pre, (WIDE, round(WIDE * pre.shape[0] / pre.shape[1])), interpolation=cv2.INTER_AREA)
out = np.dstack([small[..., :3] / np.maximum(small[..., 3:], 1e-3), small[..., 3]]).clip(0, 1)
Image.fromarray((out * 255).round().astype(np.uint8)).save(ART / 'things/nest.webp', quality=88, method=6)
print(out.shape)
