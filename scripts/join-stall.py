"""The market table the scales of "Was ist mehr?" stand on, and the goods beside them, joined from our painted wood and supplies.

Usage: python scripts/join-stall.py
Seen a little from above, as the foot of the scales is (things/scales-post); light from the upper left; 5 px are a hundredth of the width of the scales' scene.
things/stall-table.webp: its top, the edge towards us, the boards below that go on out of sight; left and right it goes on without a seam.
things/stall-goods.webp: what is for sale, standing on it; the foot of the foremost is its lower edge, less SPARE px.
"""
import cv2
import numpy as np
from PIL import Image
from joinery import ART, FINE, OAK, PALE, SHADE, Picture, board

WIDE, TOP, EDGE, HIGH, SPARE = 1600, 68, 22, 200, 8  # px
DEPTHS = (16, 22, 30)  # px of height of the boards of the top, from the back to us
OAK, PALE = ([part + (grey - part) * 0.28 for part in tone] for tone, grey in ((OAK, 122), (PALE, 150)))  # weathered, as the wood of the houses behind it


def along(p, tone, y, high, seed, shade, **look):
    """Boards end to end through the whole picture, going on at its other side."""
    rng = np.random.default_rng(seed); cuts = np.sort(rng.uniform(0.12, 0.88, 2)) * WIDE if high < 60 else [WIDE * 0.4]
    ends = [*cuts, cuts[0] + WIDE]; strip = np.zeros((p.alpha.shape[0], WIDE * FINE, 4), np.float32); row = round(y * FINE)
    for i, (a, b) in enumerate(zip(ends, ends[1:])):
        piece = board(b - a - 1.5, high, tone * np.float32(1 + 0.05 * rng.uniform(-1, 1)), seed * 7 + i, round_=2, **look)
        r = 6 * FINE; piece = piece[r:-r, r:-r]; piece = piece[:strip.shape[0] - row]
        where = (np.arange(piece.shape[1]) + round(a * FINE)) % strip.shape[1]; strip[row:row + piece.shape[0], where] = piece
    p.over(strip[..., :3], strip[..., 3], shade, off=(0, 3))


def table():
    p = Picture(WIDE, HIGH); p.rgb[:] = np.float32(SHADE) * 0.62; p.alpha[4 * FINE:] = 1; y = 2
    for i, high in enumerate(DEPTHS): along(p, np.float32(PALE) * (0.86 + 0.05 * i), y, high, 11 + i, 0.25, light=0.35, line=0.7); y += high
    along(p, np.float32(PALE) * 1.04, TOP + 2, EDGE, 21, 0.4, light=1.1, line=0.9)
    under = p.rgb.copy(); q = Picture(WIDE, HIGH); q.rgb[:] = np.float32(SHADE) * 0.5; q.alpha[:] = 1
    for i in range(3): along(q, np.float32(OAK) * 0.62, TOP + EDGE + 2 + i * 38, 37, 31 + i, 0.3, light=0.6, line=0.8)
    gy = np.arange(HIGH * FINE)[:, None, None] / FINE; below = np.clip((gy - TOP - EDGE - 1) * FINE, 0, 1)
    dark = 1 - 0.55 * np.exp(-np.clip(gy - TOP - EDGE, 0, None) / 9)  # the shadow of the edge
    p.rgb = under * (1 - below) + q.rgb * dark * below
    return p.done()


GOODS = (  # name, middle, foot, width (px): from the back to us
    ('supply-flour', 96, 246, 128), ('supply-apples', 236, 252, 178), ('supply-honey', 372, 246, 78),
    ('supply-pumpkin', 150, 268, 112), ('supply-cheese', 330, 270, 122))


def goods(wide=440, high=278):
    f = 3; y, x = np.indices((high * f, wide * f)).astype(np.float32) / f; shade = np.zeros_like(x); whole = Image.new('RGBA', (wide * f, high * f))
    for name, middle, foot, size in GOODS:
        thing = Image.open(ART / f'things/{name}.webp').convert('RGBA'); thing = thing.resize((size * f, round(size * f * thing.height / thing.width)), Image.LANCZOS)
        cast = np.zeros_like(x)
        for off, reach, deep, strong in ((0, 0.52, 6, 0.8), (size * 0.12, 0.62, 10, 0.4)):  # close under it, and away from the light
            d = np.hypot((x - middle - off) / (size * reach), (y - foot + 3) / deep); cast = np.maximum(cast, strong * np.clip((1.12 - d) / 0.4, 0, 1))
        layer = Image.fromarray(np.dstack([np.zeros((*x.shape, 3), np.uint8) + np.uint8((44, 28, 24)), (cv2.GaussianBlur(cast, (0, 0), 2 * f) * 255).astype(np.uint8)]))
        whole.alpha_composite(layer); whole.alpha_composite(thing, (round(middle * f - thing.width / 2), foot * f - thing.height))
    return whole.resize((wide, high), Image.LANCZOS)


if __name__ == '__main__':
    table().save(ART / 'things/stall-table.webp', quality=84, method=6)
    goods().save(ART / 'things/stall-goods.webp', quality=86, method=6)
