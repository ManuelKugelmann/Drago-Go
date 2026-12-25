"""The clock tower of "Uhrenturm": its window looks out over the valley of the title picture, which is painted from as high up as a tower is.

  python scripts/by-day.py <folder> clock          cuts the frame out of its night painting first (front-clock.webp)
  python scripts/build-tower.py <folder> [target]   writes public/art/game-clock.webp and notes it for one-tone.py, or only the target
"""
import hashlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

from tone import to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
WINDOW = [(138, 206), (232, 99), (552, 99), (650, 206), (650, 994), (138, 994)]  # px, clockwise from the left
VIEW = (118, 40, 1210)  # what is seen of the valley: left, top, right, px of deep/start-behind.webp


def valley(wide, high):
    """The view, a little hazy: the dial stands before it."""
    left, top, right = VIEW
    x0, y0, x1, y1 = min(x for x, _ in WINDOW), min(y for _, y in WINDOW), max(x for x, _ in WINDOW), max(y for _, y in WINDOW)
    tall = (right - left) * (y1 - y0) / (x1 - x0)
    seen = Image.open(ART / 'deep/start-behind.webp').convert('RGB').crop((left, top, right, round(top + tall))).resize((x1 - x0, y1 - y0), Image.LANCZOS)
    lab = to_lab(np.asarray(seen, float) / 255)
    lab += ([0.80, -0.008, -0.004] - lab) * 0.20
    out = np.zeros((high, wide, 3)); out[y0:y1, x0:x1] = lab
    return out


def frame(picture):
    """The frame and how much of every spot it covers. Outside the window it is closed; inside only the wheels reach in."""
    lab, cover = to_lab(np.asarray(picture.convert('RGB'), float) / 255), np.asarray(picture)[..., 3] / 255
    high, wide = cover.shape
    drawn = Image.new('L', (wide * 4, high * 4)); ImageDraw.Draw(drawn).polygon([(x * 4, y * 4) for x, y in WINDOW], fill=255)
    hole = np.asarray(drawn.resize((wide, high), Image.LANCZOS)) / 255
    solid = (cover > 0.5).astype(np.uint8); wheels = np.zeros_like(solid)
    wheels[140:800, :165] = solid[140:800, :165]; wheels[140:800, 625:] = solid[140:800, 625:]
    count, pieces, stats, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(wheels * (hole > 0.5), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    reach = np.isin(pieces, [k for k in range(1, count) if stats[k, cv2.CC_STAT_AREA] > 12 and stats[k, cv2.CC_STAT_WIDTH] > 3]).astype(np.float32)
    # the wood: deeper shade and warmer light than by-day.py leaves it, grey violet becomes brown
    lab[..., 0] = 0.51 + (lab[..., 0] - 0.62) * 1.35
    lab[..., 1] += 0.004; lab[..., 2] = lab[..., 2] * 0.85 + 0.026
    return lab, np.maximum(1 - hole, cv2.GaussianBlur(reach, (0, 0), 0.7)), hole


def reveal(view, lab, cover, hole):
    """The wall is thick: shade at the top and on the side of the light, a bright edge on the sill, the light of the day on the wood round the opening."""
    high, wide = hole.shape; away = cv2.distanceTransform((hole < 0.5).astype(np.uint8), cv2.DIST_L2, 5)
    moved = lambda dx, dy: cv2.warpAffine(hole, np.float32([[1, 0, dx], [0, 1, dy]]), (wide, high))
    ledge = np.clip(hole - np.minimum(moved(13, 0), moved(0, 16)), 0, 1)[..., None]  # the inner side of the wall: left and above
    wood = np.array([0.42, 0.014, 0.036]) 
    view = view + (wood - view) * ledge
    deep = np.minimum(moved(13, 0), moved(0, 16)); line = np.clip(deep - np.minimum(moved(15, 0), moved(0, 18)), 0, 1) * hole  # where that side ends
    view = view + ([0.26, 0.010, 0.022] - view) * (0.8 * line)[..., None]
    shade = cv2.GaussianBlur(cover.astype(np.float32), (0, 0), 7); view[..., 0] -= 0.13 * np.clip(cv2.warpAffine(shade, np.float32([[1, 0, 7], [0, 1, 9]]), (wide, high)), 0, 1) * hole
    near = np.exp(-away / 26); lab = lab.copy(); lab += (near * 0.11 * (hole < 0.5))[..., None] * [1, 0.02, 0.10]
    rim = np.clip(1 - np.abs(away - 2) / 2, 0, 1); lab += ([0.30, 0.012, 0.026] - lab) * (0.75 * rim)[..., None]
    return view, lab


if __name__ == '__main__':
    picture = Image.open(Path(sys.argv[1]) / 'front-clock.webp').convert('RGBA')
    lab, cover, hole = frame(picture); view, lab = reveal(valley(*picture.size), lab, cover, hole)
    done = Image.fromarray((np.clip(to_rgb(view + (lab - view) * cover[..., None]), 0, 1) * 255 + 0.5).astype(np.uint8))
    target = Path(sys.argv[2]) if len(sys.argv) > 2 else ART / 'game-clock.webp'
    done.save(target, quality=88, method=6)
    if len(sys.argv) == 2:
        notes = HERE / 'one-tone.json'; known = json.loads(notes.read_text()); known['game-clock'] = hashlib.sha1(target.read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
