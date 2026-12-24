"""Draws the clouds that stand free in the land above the clouds: two banks to hide behind, public/art/encounter/cloud-high.webp and cloud-wide.webp,
and the bridge of cloud of the adventures, public/art/adventure/spot-gap-done.webp.

Run by hand: python scripts/draw-clouds.py
"""
import math
import random
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public/art'


def puff(name, balls, wide, tall):
    """One cloud that stands free, for hiding behind: heaped up from its big balls (percent of its width), each with smaller ones all over
    it. Lit from the upper left, blue in its folds and at its flat foot, soft at the edge, without a line."""
    chance, fine = random.Random(name), 2
    w, h = wide * fine, tall * fine
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    soft = lambda size, blur: ndimage.gaussian_filter(np.random.default_rng(size).standard_normal((h, w)), blur) * blur * 3.5
    xs, ys = xs + 5 * soft(1, 16) + 2 * soft(2, 5), ys + 5 * soft(3, 16) + 2 * soft(4, 5)  # no edge is a true circle
    height = np.full((h, w), -1e3, np.float32)
    def ball(x, y, z, r, flat=1.0):
        inside = r * r - (xs - x) ** 2 - (ys - y) ** 2
        np.maximum(height, np.where(inside > 0, z + flat * np.sqrt(np.maximum(inside, 0)), -1e3), out=height)
    for x, y, r in balls:
        x, y, r = x * w / 100, y * w / 100 - 0.02 * h, r * w / 100 * 0.92
        ball(x, y, 0, r)
        for _ in range(26):
            turn, out = chance.uniform(0, math.tau), math.sqrt(chance.random()) * 0.92
            small = r * chance.uniform(0.2, 0.42)
            ball(x + math.cos(turn) * out * r, y + math.sin(turn) * out * r, r * math.sqrt(1 - out * out) * 0.82 - small * 0.35, small)
    body = height > -999
    height = np.where(body, height, 0)
    near, wider = ndimage.gaussian_filter(height, 3), ndimage.gaussian_filter(height, 14)
    light = 0
    for form, share in ((near, 0.45), (wider, 0.75)):
        down, right = np.gradient(form)
        light = light + share * (0.62 + 0.5 * down + 0.36 * right) / np.sqrt(1 + down ** 2 + right ** 2)
    light = light + 0.018 * (near - wider) - 0.34 * np.clip((ys / h - 0.5) / 0.45, 0, 1) ** 1.5 + 0.03 * soft(5, 7)
    stops = np.array([(150, 158, 202), (186, 188, 222), (224, 218, 236), (250, 242, 238), (255, 253, 248)], np.float32)
    light = np.clip(light, 0, 1) * 4
    step = np.floor(light)
    light = step + np.clip((light - step - 0.3) / 0.4, 0, 1)  # brush strokes: flat patches with soft borders
    paint = np.stack([np.interp(light, range(5), stops[:, c]) for c in range(3)], 2)
    alpha = np.clip(ndimage.gaussian_filter(body.astype(np.float32), 2.6) * 1.9 - 0.75, 0, 1)
    picture = Image.fromarray(np.dstack([paint, alpha * 255]).clip(0, 255).astype(np.uint8)).resize((wide, tall), Image.LANCZOS)
    picture.save(OUT / f'{name}.webp', quality=86, method=6)


if __name__ == '__main__':
    puff('encounter/cloud-high', [(18, 70, 14), (36, 71, 16), (60, 72, 16), (81, 70, 15), (30, 48, 17), (51, 29, 19), (70, 47, 18), (50, 58, 20), (46, 74, 14)], 330, 300)
    puff('encounter/cloud-wide', [(14, 43, 12), (30, 41, 15), (50, 42, 16), (70, 41, 15), (87, 44, 11), (38, 26, 16), (59, 23, 17), (75, 32, 12)], 384, 226)
    puff('adventure/spot-gap-done', [(18, 46, 13), (34, 37, 14), (52, 34, 15), (69, 37, 14), (83, 46, 12), (30, 54, 16), (50, 50, 19), (70, 54, 16), (20, 62, 13), (38, 66, 14), (57, 67, 14), (76, 63, 13)], 192, 192)
