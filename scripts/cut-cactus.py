"""The cactus beside the way where a desert dragon is met: the painting the one on the map was cut from (cut-valley-plants.py), as large as it is seen here.

  python scripts/cut-cactus.py <the painting, wild2-cactus-1.png> [target]      writes public/art/encounter/cactus.webp; cut-book-things.py makes the small one of the book out of it
Its painted shadow stays away: the meeting has its own light. Its blue goes over into the olive of the cacti in the painted desert (public/art/deep/desert-wide-behind.webp).
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HIGH, FOOT = 460, 912  # px of the picture, and the row of the painting its foot is cut off in, above the shadow
OLIVE = (-9, -1, 20)   # so much further in L, a and b of Lab


def cut(painting):
    """-> rgb 0 to 1, how much of it is there; the pale flowers belong to it, as the ground is only what hangs together with the edge"""
    im = np.asarray(Image.open(painting).convert('RGB')).astype(np.float32)[:FOOT]; ground = np.median(im[:12].reshape(-1, 3), 0); off = np.linalg.norm(im - ground, axis=2)
    _, marks = cv2.connectedComponents((off < 26).astype(np.uint8), connectivity=4); air = marks == marks[0, 0]; near = cv2.dilate(air.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    seen = np.where(near, np.clip((off - 16) / 60, 0, 1), 1); seen[air] = 0; _, marks, stats, _ = cv2.connectedComponentsWithStats((seen > 0.5).astype(np.uint8)); seen = seen * (cv2.dilate((marks == 1 + stats[1:, 4].argmax()).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
    return np.clip((im - ground * (1 - seen[..., None])) / np.maximum(seen[..., None], 0.02), 0, 255) / 255, seen


rgb, seen = cut(sys.argv[1]); lab = cv2.cvtColor(rgb.astype(np.float32), cv2.COLOR_RGB2LAB); leaf = np.clip((86 - lab[..., 0]) / 12, 0, 1)[..., None]  # not the flowers
lab += np.float32(OLIVE) * leaf; rgb = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)
ys, xs = np.nonzero(seen > 0.25); box = np.s_[ys.min():FOOT, xs.min():xs.max() + 1]; both = np.dstack([rgb * seen[..., None], seen])[box].astype(np.float32)
both = cv2.resize(both, (round(HIGH * both.shape[1] / both.shape[0]), HIGH), interpolation=cv2.INTER_AREA); both[..., :3] /= np.maximum(both[..., 3:], 0.004)
target = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / 'public/art/encounter/cactus.webp'
Image.fromarray((np.clip(both, 0, 1) * 255 + 0.5).astype(np.uint8)).save(target, quality=86, method=6); print(target.name, both.shape[1::-1], target.stat().st_size)
