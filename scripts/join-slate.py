"""The slate in the library and its books: public/art/things/{slate,book-red,book-blue,book-yellow}.webp. By code, with the grain of our own painted wood (joinery.py).

Usage: python scripts/join-slate.py
The books lie one on the other (src/base/painted.js): each is seen a little from above, and the next one covers all of its upper board but the rim.
"""
import cv2
import numpy as np

from joinery import ART, FINE, noise
from smithy import TAR, TEAK, Bench, along, bent, box, outline

FRAME, LEG, LEDGE = (150, 108, 70), (112, 76, 48), (138, 94, 58)
STONE, CHALK, WARM = (58, 74, 70), (226, 222, 206), (222, 188, 112)
BOOKS = {'book-red': ((140, 64, 54), 21), 'book-blue': ((70, 98, 118), 22), 'book-yellow': ((172, 130, 68), 23)}


def slate():
    p = Bench(204, 262)
    p.lay(TAR, (103, 60), (103, 238), 11, 5, shade=0, light=0.4)  # the leg behind
    p.lay(LEG, (58, 40), (20, 256), 14, 7, shade=0.2).lay(LEG, (147, 40), (185, 256), 14, 8, shade=0.2)
    p.lay(LEG, (37, 203), (168, 203), 8, 9, shade=0.35)
    gx, gy = p.grid(); rng = np.random.default_rng(4); inner = (22, 20, 183, 140)
    stone = np.array(STONE, np.float32) * (1 + 0.05 * noise(rng, *gx.shape, 1.6 * FINE, 5 * FINE) + 0.08 * noise(rng, *gx.shape, 26 * FINE, 40 * FINE))[..., None]
    wiped = np.zeros_like(gx)
    for x, y, wide, high, turn, much in ((80, 98, 52, 13, -0.12, 0.16), (138, 88, 34, 16, 0.2, 0.12), (62, 124, 30, 7, 0.0, 0.14)):  # by hand, in strokes
        dx, dy = gx - x, gy - y - turn * (gx - x); wiped = np.maximum(wiped, much * np.clip(1.2 - (dx / wide) ** 2 - (dy / high) ** 2, 0, 1) * (0.75 + 0.25 * np.sin(dy * 1.7 + dx * 0.05)))
    stone += (np.array(CHALK, np.float32) - stone) * wiped[..., None]
    deep = np.minimum(gx - inner[0], (gy - inner[1]) * 0.9); stone *= (1 - 0.42 * np.clip(1 - deep / 11, 0, 1) ** 1.6)[..., None]  # shade of the frame
    p.solid(box(p, 14, 12, 191, 148, 2) > 0, stone, 0.3, line=0.5)
    crumbs = np.clip(0.95 + 0.3 * noise(rng, *gx.shape, 0.45 * FINE, 0.45 * FINE), 0.35, 1)
    for colour, wide, points in ((CHALK, 4.6, ((44, 58), (76, 56))), (CHALK, 4.6, ((60, 41), (61, 73))), (CHALK, 4.6, ((98, 56), (128, 54))), (CHALK, 4.2, ((44, 104), (100, 101), (156, 103))),
                                 (WARM, 4.2, ((146, 38), (166, 37))), (WARM, 4.2, ((156, 27), (156, 48)))):
        line = bent(*points) if len(points) > 2 else points; reach = along(p, line, wide / 2)
        p.over(np.broadcast_to(np.array(colour, np.float32), (*gx.shape, 3)), np.clip(reach / 1.3, 0, 1) * crumbs * 0.9)
    for a, b, seed in (((13, 12), (13, 149), 31), ((192, 12), (192, 149), 32), ((4, 12), (201, 12), 33), ((4, 148), (201, 148), 34)): p.lay(FRAME, a, b, 17, seed, shade=0.45)
    for x, y in ((13, 12), (192, 12), (13, 148), (192, 148)): p.shape((2.5 - np.hypot(gx - x, gy - y)) * FINE, TEAK, 0.15, line=0.5, round_=2)  # wooden pegs
    p.lay(LEDGE, (0, 163), (204, 163), 15, 41, shade=0.5)
    p.shape(box(p, 142, 150.5, 168, 157.5, 2.5) * FINE, CHALK, 0.35, line=0.45, round_=3); p.shape(box(p, 172, 152, 181, 158, 2.5) * FINE, WARM, 0.3, line=0.45, round_=3)
    cloth = np.array((146, 92, 78), np.float32) * (1 + 0.16 * np.sin((gx - 30) * 0.62 + np.sin(gy / 7) * 0.8) + 0.03 * noise(rng, *gx.shape, 1.2 * FINE, 1.2 * FINE))[..., None]  # what it is wiped with
    p.solid(outline(p, [(26, 155), (47, 154), (49, 176), (51, 193), (44, 197), (38, 193), (31, 198), (25, 194), (27, 175)]) > 0, cloth, 0.4, line=0.6)
    return p.done()


def book(tone, seed):
    """Lying, its back to the left, seen from its upper edge and a little from above."""
    p = Bench(134, 60); gx, gy = p.grid(); rng = np.random.default_rng(seed); tone = np.array(tone, np.float32)
    worn = (1 + 0.05 * noise(rng, *gx.shape, 9 * FINE, 12 * FINE) + 0.04 * noise(rng, *gx.shape, 1.1 * FINE, 1.6 * FINE))[..., None]; cloth = tone * worn
    p.solid(outline(p, [(124, 22), (131, 6), (131, 40), (124, 56)]) > 0, cloth * 0.55, 0, line=0.5)  # the side away from the light
    paper = np.array((226, 208, 170), np.float32) * (1 - 0.10 * np.clip(np.sin(gy * 2.5 + 0.8 * noise(rng, *gx.shape, 5 * FINE, 60 * FINE)), 0, 1) - 0.34 * np.clip(1 - (gy - 26) / 9, 0, 1) - 0.12 * np.clip((gy - 44) / 8, 0, 1))[..., None]
    p.solid(outline(p, bent((13, 27), (10, 39), (13, 52)) + [(121, 52), (121, 27)]) > 0, paper, 0, line=0.5)
    lit = cloth * (1.12 - 0.22 * np.clip((gx - 20) / 110, 0, 1))[..., None]
    p.solid(outline(p, [(7, 22), (18, 5), (131, 5), (125, 22)]) > 0, lit, 0, line=0.6)  # the upper board
    gold = np.minimum.reduce([np.abs((gy - 13.5) - 5.2), 60 + 0 * gx]); frame = np.clip(1.3 - gold, 0, 1) * ((gx > 24 - (gy - 13) * 0.5) & (gx < 122)); p.over(np.broadcast_to(np.array((206, 172, 104), np.float32), (*gx.shape, 3)), frame * 0.55 * np.clip(0.8 + 0.5 * noise(rng, *gx.shape, 3 * FINE, 8 * FINE), 0, 1) * p.alpha)
    p.solid(outline(p, [(9, 21.5), (126, 21.5), (126, 27), (9, 27)]) > 0, cloth * 0.92, 0.45, line=0.5)
    p.solid(outline(p, [(9, 51), (126, 51), (126, 56.5), (9, 56.5)]) > 0, cloth * 0.72, 0.1, line=0.5)
    bow = np.clip((gx - 2) / 13, 0, 1); round_ = cloth * (0.62 + 0.62 * np.sin(np.clip(bow, 0, 1) * np.pi * 0.62))[..., None] * (1.06 - 0.4 * np.clip((gy - 24) / 32, 0, 1))[..., None]
    p.solid(outline(p, bent((15, 21.5), (4, 26), (2.5, 39), (4, 52), (15, 56.5)) + bent((15, 51), (13, 39), (15, 27))) > 0, round_, 0.2, line=0.6)  # its back
    for x, y in ((124, 24), (124, 54), (9, 24)): p.over(np.broadcast_to(tone * 0.5 + 118, (*gx.shape, 3)), 0.45 * np.clip(1.2 - np.hypot((gx - x) / 5, (gy - y) / 3), 0, 1) * p.alpha)  # rubbed corners
    return p.done()


if __name__ == '__main__':
    for name, picture in {'slate': slate(), **{name: book(*look) for name, look in BOOKS.items()}}.items():
        picture = picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()); file = ART / 'things' / f'{name}.webp'; picture.save(file, quality=86, method=6); print(name, picture.size, file.stat().st_size)
