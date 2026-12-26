"""The clock tower of "Uhrenturm" for windows wider than high: the same room with a window of three bays, the wheels of the upright painting at both sides.

Usage: python scripts/build-tower-wide.py <folder with front-clock.webp, made by: by-day.py <folder> clock> [target]
Writes public/art/game-clock-wide.webp and notes it for one-tone.py, or only the target. The wood is joined by joinery.py in the tone of the upright painting.
"""
import hashlib, importlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from joinery import FINE, Picture
from tone import to_lab, to_rgb

HERE = Path(__file__).resolve().parent; ART = HERE.parent / 'public/art'
tower = importlib.import_module('build-tower')
WIDE, HIGH = 1800, 900
LEFT, TOP, RIGHT, SILL = 118, 66, 1682, 676  # px: the opening
POSTS, POST = (702, 1098), 46                   # the two posts between the bays, and how wide they are: beside the castle and the tower, not before them
VIEW = 462                                      # row of deep/start-behind.webp at the upper edge of the opening
WHEELS, SCALE = (145, 838), 0.86                # rows of the upright painting between which they turn, and how large they are here
BEAM, PLANK, SHADOW = (137, 114, 84), (110, 92, 69), (62, 48, 36)


def valley():
    wide, high = RIGHT - LEFT, SILL - TOP; source = Image.open(ART / 'deep/start-behind.webp').convert('RGB'); tall = source.width * high / wide
    lab = to_lab(np.asarray(source.crop((0, VIEW, source.width, round(VIEW + tall))).resize((wide, high), Image.LANCZOS), float) / 255)
    lab += ([0.80, -0.008, -0.004] - lab) * 0.17  # a little hazy: the dial stands before it
    out = np.zeros((HIGH, WIDE, 3)); out[TOP:SILL, LEFT:RIGHT] = lab; return out


class Wall(Picture):
    """A large picture; every board is laid on its own patch of it only, else this would take minutes."""
    def patch(self, x0, y0, x1, y1):
        x0, y0, x1, y1 = max(0, int(x0)), max(0, int(y0)), min(self.size[0], int(x1)), min(self.size[1], int(y1)); part = Picture(1, 1); part.size = x1 - x0, y1 - y0
        where = slice(y0 * FINE, y1 * FINE), slice(x0 * FINE, x1 * FINE); part.rgb, part.alpha = self.rgb[where].copy(), self.alpha[where].copy(); return part, where, x0, y0

    def lay(self, tone, a, b, high, seed, **look):
        r = high / 2 + 14; part, where, x0, y0 = self.patch(min(a[0], b[0]) - r, min(a[1], b[1]) - r, max(a[0], b[0]) + r, max(a[1], b[1]) + r)
        Picture.lay(part, tone, (a[0] - x0, a[1] - y0), (b[0] - x0, b[1] - y0), high, seed, **look); self.rgb[where], self.alpha[where] = part.rgb, part.alpha

    def nail(self, x, y, r):
        part, where, x0, y0 = self.patch(x - 20, y - 20, x + 20, y + 20); Picture.nail(part, x - x0, y - y0, r); self.rgb[where], self.alpha[where] = part.rgb, part.alpha


def wood():
    """The wall as RGBA: planks behind, beams in front of them, the opening left out."""
    p = Wall(WIDE, HIGH); p.rgb[:] = SHADOW; p.alpha[:] = 1
    p.alpha[TOP * FINE:SILL * FINE, LEFT * FINE:RIGHT * FINE] = 0
    rng = np.random.default_rng(4); x = -20
    while x < WIDE:  # the planks below the sill
        wide = rng.uniform(70, 104); p.lay(np.float32(PLANK) * rng.uniform(0.93, 1.06), (x + wide / 2, SILL + 14), (x + wide / 2, HIGH + 20), wide - 1.5, int(x) + 50, shade=0.2, light=0.35, line=0.8); x += wide
    for side in (0, 1):  # and those outside the pillars
        for i, at in enumerate((20, 60)): p.lay(np.float32(PLANK) * (0.96 + 0.05 * i), (WIDE - at if side else at, -10), (WIDE - at if side else at, HIGH + 10), 42, 90 + i + 4 * side, shade=0.2, light=0.35, line=0.8)
    edges = (LEFT, POSTS[0] - POST / 2, POSTS[0] + POST / 2, POSTS[1] - POST / 2, POSTS[1] + POST / 2, RIGHT)
    for i in range(0, 6, 2):  # braces: under the beam in every bay, and below the sill
        a, b = edges[i], edges[i + 1]
        for k, (foot, head) in enumerate((((a - 12, TOP + 108), (a + 108, TOP - 12)), ((b + 12, TOP + 108), (b - 108, TOP - 12)))): p.lay(np.float32(BEAM) * 0.95, foot, head, 27, 120 + i * 3 + k, shade=0.3, light=0.7)
    for i, at in enumerate(POSTS): p.lay(np.float32(BEAM) * 1.02, (at, TOP - 20), (at, SILL + 10), POST, 140 + i, shade=0.35, light=0.8)
    for i, (a, b) in enumerate(((LEFT + 4, LEFT + 150), (RIGHT - 4, RIGHT - 150), (POSTS[0], POSTS[0] - 150), (POSTS[0], POSTS[0] + 150), (POSTS[1], POSTS[1] - 150), (POSTS[1], POSTS[1] + 150))):
        p.lay(np.float32(BEAM) * 0.92, (a, SILL + 200), (b, SILL + 40), 27, 150 + i, shade=0.35, light=0.7)
    for i, at in enumerate((LEFT - 27, RIGHT + 27)): p.lay(np.float32(BEAM) * 1.03, (at, -20), (at, HIGH + 20), 56, 160 + i, shade=0.4, light=0.8)
    p.lay(np.float32(BEAM) * 0.98, (-20, 34), (WIDE + 20, 34), 62, 170, shade=0.4, light=0.8)
    p.lay(np.float32(BEAM) * 1.1, (-20, SILL + 22), (WIDE + 20, SILL + 22), 46, 171, shade=0.5, light=1.0)
    p.lay(np.float32(BEAM) * 0.98, (-20, HIGH - 14), (WIDE + 20, HIGH - 14), 40, 172, shade=0.4, light=0.8)
    for at in (*POSTS, LEFT - 27, RIGHT + 27):
        for y in (26, 44, SILL + 15, SILL + 31): p.nail(at - 8, y, 3.2); p.nail(at + 8, y, 3.2)
    return p


def wheels(folder, out):
    """The brass wheels of the upright painting at both sides, with their shadow on the wall. They are found by their colour; what shows between the spokes is the new wall."""
    front = Image.open(folder / 'front-clock.webp').convert('RGBA'); lab, _, _ = tower.frame(front); high, wide = lab.shape[:2]
    brass = ((lab[..., 2] > 0.066) & (lab[..., 1] < 0.012)).astype(np.uint8); brass[:WHEELS[0]] = brass[WHEELS[1]:] = 0; brass[:, 170:wide - 170] = 0
    count, pieces, stats, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(brass, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)))
    brass = np.isin(pieces, [k for k in range(1, count) if stats[k, cv2.CC_STAT_AREA] > 1500]).astype(np.uint8)
    cover = cv2.GaussianBlur(cv2.dilate(brass, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))).astype(np.float32), (0, 0), 0.8)  # with its dark outline
    top, low = WHEELS[0] - 20, WHEELS[1] + 20; row = 70
    for left, right, at in ((0, 175, 0), (wide - 175, wide, None)):
        size = round((right - left) * SCALE), round((low - top) * SCALE); x = 0 if at == 0 else WIDE - size[0]
        piece = cv2.resize(lab[top:low, left:right].astype(np.float32), size, interpolation=cv2.INTER_AREA); mask = cv2.resize(cover[top:low, left:right], size, interpolation=cv2.INTER_AREA)
        whole = np.zeros((HIGH, WIDE), np.float32); whole[row:row + size[1], x:x + size[0]] = mask
        cast = cv2.GaussianBlur(cv2.warpAffine(whole, np.float32([[1, 0, 7], [0, 1, 9]]), (WIDE, HIGH)), (0, 0), 5); out[..., 0] *= 1 - 0.34 * cast
        part = out[row:row + size[1], x:x + size[0]]; part += (piece - part) * mask[..., None]
    return out


if __name__ == '__main__':
    folder = Path(sys.argv[1]); p = wood(); size = (WIDE, HIGH)
    alpha = cv2.resize(p.alpha, size, interpolation=cv2.INTER_AREA); rgb = cv2.resize(p.rgb * p.alpha[..., None], size, interpolation=cv2.INTER_AREA) / np.maximum(alpha, 1e-3)[..., None]
    lab, view = to_lab(np.clip(rgb, 0, 255).astype(float) / 255), valley(); hole = 1 - alpha
    done, front = tower.reveal(view, lab, alpha, hole); out = wheels(folder, done + (front - done) * alpha[..., None])
    picture = Image.fromarray((np.clip(to_rgb(out), 0, 1) * 255 + 0.5).astype(np.uint8)); target = Path(sys.argv[2]) if len(sys.argv) > 2 else ART / 'game-clock-wide.webp'
    picture.save(target, quality=86, method=6)
    if len(sys.argv) == 2:
        notes = HERE / 'one-tone.json'; known = json.loads(notes.read_text()); known['game-clock-wide'] = hashlib.sha1(target.read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
