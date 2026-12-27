"""The ember train of the station out of its painting (local image model, exact side view on plain grey paper): public/art/station/engine.webp, and engine-glow.webp, only what shines in it.

  python scripts/cut-engine.py <painting.png> <px of the rail's upper edge>
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT, WIDE = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'station', 1200
picture, rail = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32), int(sys.argv[2])
picture = picture[:rail]
paper = cv2.GaussianBlur(np.repeat(np.median(np.concatenate([picture[:, :40], picture[:, -40:]], 1), 1)[:, None], picture.shape[1], 1), (0, 0), 9)
off = np.abs(picture - paper).max(-1)
labels, _ = ndi.label(off < 13)
edge = np.unique(np.concatenate([labels[0], labels[:, 0], labels[:, -1]])); outside = np.isin(labels, edge[edge > 0])
inside = ndi.binary_fill_holes(ndi.binary_opening(~outside, iterations=2))
parts, count = ndi.label(inside); sizes = ndi.sum(inside, parts, range(1, count + 1)); inside = parts == 1 + int(np.argmax(sizes))
# between the wheels, over the rail: paper that is enclosed below by the cut
grey = (off < 46) & (picture.max(-1) - picture.min(-1) < 16) & (picture.min(-1) > 150); under = np.zeros_like(inside); under[-3:] = grey[-3:]
inside &= ~ndi.binary_dilation(ndi.binary_propagation(under, mask=grey), iterations=2)
alpha = np.clip(cv2.GaussianBlur(ndi.binary_erosion(inside, iterations=1).astype(np.float32), (0, 0), 0.9) * 1.25 - 0.12, 0, 1)
y, x = np.where(alpha > 0.5); box = (x.min() - 2, y.min() - 2, x.max() + 3, picture.shape[0])
light = picture.max(-1) / 255; warm = np.clip((picture[..., 0] - picture[..., 2]) / 255 * 1.9 - 0.62, 0, 1) * np.clip((light - 0.72) / 0.28, 0, 1)
warm = np.maximum(warm, np.clip((light - 0.93) / 0.07, 0, 1) * (cv2.GaussianBlur(warm, (0, 0), 12) > 0.12)) * alpha
halo = cv2.GaussianBlur(warm, (0, 0), 26) * 0.9
glow = np.clip(picture / 255 * warm[..., None] + halo[..., None] * np.array([1.0, 0.62, 0.24]), 0, 1)
OUT.mkdir(parents=True, exist_ok=True)
def save(name, colour, a, quality):
    whole = np.dstack([colour, a])[box[1]:box[3], box[0]:box[2]]; one = Image.fromarray((np.clip(whole, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
    one = one.resize((WIDE, round(one.height * WIDE / one.width)), Image.LANCZOS); one.save(OUT / name, quality=quality, method=6, alpha_quality=85); print(name, one.size, (OUT / name).stat().st_size // 1024, 'KB')
save('engine.webp', picture / 255, alpha, 84)
strength = glow.max(-1); save('engine-glow.webp', glow / np.maximum(strength, 1e-3)[..., None], strength, 78)
