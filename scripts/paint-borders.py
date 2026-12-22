# Paints public/art/map/borders.webp: ragged strips for the places where two kinds of ground meet on the 3D map, seen from above.
# Run by hand: python scripts/paint-borders.py
# 512 x 512, eight strips of 512 x 64 from top to bottom, each goes on sideways without a seam (6 m), as in paint-edges.py.
# The border lies on a strip's middle line: the upper half lies on the strip's own ground, the lower half reaches over the other one.
# alpha 0.8: a tone for the colour of the own ground, middle grey (128) leaves it as it is; alpha 1: this very colour (flowers, leaves,
# the stones of the bank, foam). For an alpha test at one half; from 0.9 on it is not tinted.
from importlib.machinery import SourceFileLoader
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
edges = SourceFileLoader('paint_edges', str(ROOT / 'scripts/paint-edges.py')).load_module()
from_ = edges.rnd = np.random.default_rng(23)
W, H, blob, steps = edges.W, edges.H, edges.blob, edges.steps
TINTED = 0.8
DEEP = (62, 82, 84)  # the cool dark under things
between = from_.uniform

class Strip(edges.Strip):
    def __init__(self, own=False):
        super().__init__()
        self.own = own  # all of it keeps its colour

    def done(self):
        colour = self.rgba[..., :3].astype(np.float32)
        kept = cv2.resize(((colour.max(2) - colour.min(2) > 50) | self.own).astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
        return super().done() * np.where(kept > 0.5, 1, TINTED)[..., None]

def grey(light, cool=0.0):
    return (light * (1 - cool), light, light * (1 + cool * 0.6))

def ground(strip, low, waves, fill=(128, 128, 128), top=9):
    # the own ground: an uneven band; its shadow falls on the other one
    xs = np.arange(0, W, 3.0)
    way = lambda middle, high: middle + high * sum(np.sin(2 * np.pi * n * xs / W + between(0, 7)) * share for n, share in waves)
    upper, lower = way(top, 3), way(low, 5)
    closed = lambda down: np.r_[np.c_[xs, upper], [(W, upper[0]), (W, lower[0] + down)], np.c_[xs, lower + down][::-1]]
    strip.shape(closed(3), DEEP, None)
    strip.shape(closed(0), fill, None)
    return lambda x: float(np.interp(x % W, xs, lower))

def blade(strip, x, y, long, lean, wide, fill):
    t = np.linspace(0, 1, 6)
    middle = np.c_[x + lean * t ** 1.6, y + long * t]
    half = np.c_[wide / 2 * (1 - t ** 1.5), 0 * t]
    strip.shape(np.r_[middle - half, (middle + half)[::-1]], fill, None)

WAVES = [(3, 0.6), (7, 0.5), (13, 0.35)]

def grass(flowers=False):
    s = Strip()
    low = ground(s, 27, WAVES)
    for row, (light, cool, long) in enumerate([(78, 0.2, 21), (104, 0.1, 17), (132, 0, 14), (158, -0.12, 10)]):
        for x, _ in steps(58):
            bush = 0.75 + 0.45 * np.sin(2 * np.pi * 6 * x / W + 0.8)
            blade(s, x, low(x) - 5 - 4 * row, max(6, long * bush * between(0.7, 1.25)), between(-7, 7), 5.4, np.multiply(grey(light, cool), between(0.94, 1.06)))
    if flowers:
        for x, wide in steps(15):
            x, y = x + between(-8, 8), low(x) + between(-13, 9)
            colour = [(250, 246, 236), (255, 220, 96), (246, 178, 204)][int(from_.integers(3))]
            for a in np.arange(5) * 1.257 + between(0, 1): s.shape(blob(x + 3.1 * np.cos(a), y + 3.1 * np.sin(a), 2.5, 2.5, 3, 0), colour, None)
            s.shape(blob(x, y, 1.9, 1.9, 3, 0), (226, 158, 48), None)
    return s

def earth():
    s = Strip()
    low = ground(s, 30, [(4, 0.6), (11, 0.6), (23, 0.5), (41, 0.3)])
    for x, wide in steps(34):
        y, big = low(x) + between(-3, 13), between(2.2, 5.6)
        s.shape(blob(x + 0.8, y + 1.6, big * 1.15, big * 0.85, 5, 0.1), DEEP, None)
        s.shape(blob(x, y, big * 1.15, big * 0.8, 5, 0.1), grey(between(108, 142)), None)
        s.shape(blob(x - big * 0.25, y - big * 0.25, big * 0.5, big * 0.3, 4, 0.1), grey(164), None)
    return s

def stone(s, x, y, big, light, flat=0.78, grey=grey):
    s.shape(blob(x + 1.2, y + 2.4, big * 1.06, big * flat * 1.05, 4, 0.05), DEEP, None)
    s.shape(blob(x, y, big, big * flat, 4, 0.06), grey(light * 0.72, 0.08), (54, 62, 68), 1)
    s.shape(blob(x - big * 0.1, y - big * 0.12, big * 0.82, big * flat * 0.76, 4, 0.07), grey(light), None)
    s.shape(blob(x - big * 0.28, y - big * 0.3, big * 0.42, big * flat * 0.3, 4, 0.08), grey(min(235, light * 1.26), -0.03), None)

def pebbles():
    s = Strip()
    low = ground(s, 25, WAVES)
    for x, _ in steps(46): stone(s, x + between(-4, 4), low(x) + between(-9, 21), between(2.6, 5.4), between(118, 176))
    return s

def leaves():
    s = Strip()
    low = ground(s, 26, WAVES)
    for x, _ in steps(17): s.shape(blob(x, low(x) + between(-5, 4), between(9, 16), between(5, 9), 9, 0.14), grey(between(96, 124), 0.05), None)
    for x, _ in steps(38):
        y, long, turn = low(x) + between(-10, 17), between(5, 8.5), between(0, 6.3)
        t = np.linspace(-1, 1, 7)
        side = np.c_[long * t, 0.38 * long * (1 - t ** 2)]
        leaf = np.r_[side, (side * (1, -1))[::-1]] @ np.array([[np.cos(turn), np.sin(turn)], [-np.sin(turn), np.cos(turn)]])
        colour = [(196, 120, 62), (170, 92, 52), (206, 158, 76), (134, 104, 66)][int(from_.integers(4))]
        s.shape(leaf + (x + 1, y + 1.8), DEEP, None)
        s.shape(leaf + (x, y), colour, (92, 58, 42), 0.7)
        s.stroke([leaf[0] * 0.8 + (x, y), leaf[6] * 0.8 + (x, y)], np.multiply(colour, 0.72), 0.7)
    return s

def cobbles():
    s = Strip()
    for row, (y, missing) in enumerate([(16, 0), (35, 0.16), (53, 0.66)]):
        for x, wide in steps(13):
            if from_.random() < missing: continue
            x, light = x + row % 2 * 19, between(118, 156)
            turn = between(-0.1, 0.1) * (1 + row)
            corners = [(-0.36, -8), (0.36, -8), (0.45, -5), (0.46, 5), (0.36, 8), (-0.36, 8), (-0.46, 5), (-0.45, -5)]
            place = lambda grow, dx, dy: [(x + dx + grow * (a * wide * np.cos(turn) - b * np.sin(turn)), y + dy + grow * (a * wide * np.sin(turn) + b * np.cos(turn))) for a, b in corners]
            s.shape(place(1.05, 1, 2), DEEP, None)
            s.shape(place(1, 0, 0), grey(light * 0.8), (62, 68, 72), 1)
            s.shape(place(0.78, -0.6, -0.8), grey(light), None)
    return s

def bank():
    # the stony bank of a stream: large round stones, wet and dark where the water is, tufts between them
    s, warm = Strip(own=True), lambda light, cool=0: (light * 1.06, light * 1.01, light * 0.93)
    low = lambda x: 23 + 3 * np.sin(2 * np.pi * 4 * x / W) + 2 * np.sin(2 * np.pi * 9 * x / W + 1)
    for x, _ in steps(64): blade(s, x, low(x) + between(-4, 8), -between(9, 17), between(-6, 6), 5, np.multiply((92, 134, 58), between(0.72, 1.15)))
    for x, wide in steps(26): stone(s, x, low(x) + between(12, 20), between(6, 9.5), between(104, 132), 0.72, warm)
    for x, wide in steps(17): stone(s, x + 9, low(x + 9) + between(1, 8), between(8.5, 13.5), between(146, 182), 0.7, warm)
    return s

def foam():
    # light ripples along the shore; nothing of the own ground
    s, xs = Strip(own=True), np.arange(0, W + 1, 3.0)
    for y, light, wide, gap in ((20, 250, 6, 0.1), (33, 236, 4, 0.35), (45, 224, 3, 0.55)):
        way = y + 2.6 * np.sin(2 * np.pi * 5 * xs / W + y) + 1.8 * np.sin(2 * np.pi * 12 * xs / W + 2 * y)
        there = 0.5 + 0.5 * np.sin(2 * np.pi * 9 * xs / W + 3 * y) > gap
        for i in np.flatnonzero(there[:-1]):
            thick = wide * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * xs[i] / W + 3 * y))
            s.stroke([(xs[i], way[i]), (xs[i + 1], way[i + 1])], (light - 14, light - 2, light), max(1.4, thick))
    return s

if __name__ == '__main__':
    edges.save([grass, lambda: grass(True), earth, pebbles, leaves, cobbles, bank, foam], ROOT / 'public/art/map/borders.webp')
