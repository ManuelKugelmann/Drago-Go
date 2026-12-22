# Paints pieces for the dragons' home: public/art/things/stone-1..6.webp (the heaps in closed caverns) and public/art/base/turf-1..3.webp
# (the grass on top of the rock). Run by hand: python scripts/paint-heap.py
# stone: 240 x 160, stands on the lower edge; it covers the drawn stone of things.js when it is laid 2.4 r wide and 1.6 r high over it.
# turf: 320 x 128, ragged ends, to be laid overlapping; the grass lies between 34 and 100 px.
from importlib.machinery import SourceFileLoader
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
edges = SourceFileLoader('paint_edges', str(HERE / 'paint-edges.py')).load_module()
rnd = edges.rnd
blob, INK = edges.blob, (58, 36, 24)

def stone(seed, tone):
    edges.W, edges.H = 240, 160
    rnd = np.random.default_rng(seed)
    s, tone = edges.Strip(), np.array(tone, float)
    near = lambda points: np.array(points, float) + rnd.uniform(-9, 9, (len(points), 2)) * (np.array(points)[:, 1:] < 150)
    round_off = lambda p: np.concatenate([[0.86 * a + 0.14 * b, 0.14 * a + 0.86 * b] for a, b in zip(p, np.roll(p, -1, 0))])
    whole = np.clip(near([(12, 156), (12, 112), (28, 52), (62, 17), (128, 9), (178, 15), (216, 62), (228, 112), (226, 156)]), (6, 6), (234, 156))
    s.shape(round_off(whole), tone * 0.72, INK, 5)
    inside = lambda p: np.clip(p, (15, 14), (224, 153))
    front = inside(near([(40, 153), (32, 104), (52, 66), (120, 58), (166, 74), (176, 118), (168, 153)]))
    s.shape(round_off(front), tone, None)
    s.shape(inside(round_off(near([(20, 150), (18, 114), (34, 62), (50, 68), (34, 106), (40, 150)]))), tone * (0.84, 0.86, 0.92), None)
    top = inside(near([(38, 54), (66, 25), (126, 16), (172, 23), (194, 56), (162, 72), (120, 56), (56, 64)]))
    s.shape(round_off(top), np.minimum(255, tone * 1.24), None)
    s.shape(round_off(inside(near([(62, 40), (80, 27), (126, 22), (150, 28), (112, 40), (72, 50)]))), np.minimum(255, tone * 1.42), None)
    for x, y, long, turn in ((178, 92, 34, 1.3), (70, 100, 30, 1.9), (128, 118, 24, 0.8)):  # cracks with a light rim
        t = np.linspace(0, 1, 5)[:, None]
        way = np.array((x, y)) + t * long * np.array((np.cos(turn), np.sin(turn))) + rnd.uniform(-3, 3, (5, 2))
        s.stroke(way + (1.6, 1.4), np.minimum(255, tone * 1.2), 2)
        s.stroke(way, tone * 0.5, 2.4)
    for x, y, big in ((rnd.uniform(60, 90), 30, 17), (rnd.uniform(140, 170), 27, 13)):  # moss in the light
        s.shape(blob(x, y, big, big * 0.42, 5, 0.12), (92, 122, 66), None)
        s.shape(blob(x - 2, y - 2, big * 0.7, big * 0.24, 4, 0.12), (138, 164, 84), None)
    s.wash(6)
    return s.done()

def turf(seed):
    edges.W, edges.H = 320, 128
    rnd = np.random.default_rng(seed)
    s, xs = edges.Strip(), np.linspace(16, 304, 60)
    ends = lambda x: np.clip(np.minimum(x - 8, 312 - x) / 46, 0, 1) ** 0.6  # thinner towards both ends
    middle = 68
    def blade(x, y, long, lean, wide, fill):
        t = np.linspace(0, 1, 6)
        way, half = np.c_[x + lean * t ** 1.6, y + long * t], np.c_[wide / 2 * (1 - t ** 1.5), 0 * t]
        s.shape(np.r_[way - half, (way + half)[::-1]], fill, None)
    band = lambda up, down, fill: s.shape(np.r_[np.c_[xs, middle - up * ends(xs)], np.c_[xs, middle + down * ends(xs)][::-1]], fill, None)
    band(22, 24, (58, 104, 66))
    for down, long, shades in ((20, 20, (50, 92, 66)), (12, 17, (74, 130, 68)), (2, 15, (104, 162, 72))):
        for x in np.linspace(18, 302, 52): blade(x + rnd.uniform(-3, 3), middle + down * ends(x) - 6, long * rnd.uniform(0.7, 1.5) * (0.4 + 0.6 * ends(x)), rnd.uniform(-6, 6), 10, np.multiply(shades, rnd.uniform(0.92, 1.08)))
    band(23, 0, (132, 186, 78))
    for x in np.linspace(18, 302, 46): blade(x, middle - 5, rnd.uniform(8, 16) * ends(x), rnd.uniform(-5, 5), 9, np.multiply((132, 186, 78), rnd.uniform(0.94, 1.06)))
    for x in np.linspace(16, 304, 70): blade(x + rnd.uniform(-3, 3), middle - 17 * ends(x), -rnd.uniform(9, 27) * (0.35 + 0.65 * ends(x)), rnd.uniform(-8, 8), 8, np.multiply((154, 204, 88), rnd.uniform(0.8, 1.08)))
    s.wash(5)
    return s.done()

def save(flat, name):
    colour = flat[..., :3] / np.maximum(flat[..., 3:], 1e-3)
    out = HERE.parent / f'public/art/{name}.webp'
    Image.fromarray((np.dstack([colour, flat[..., 3:]]).clip(0, 1) * 255).round().astype(np.uint8)).save(out, quality=86, method=6)
    print(out.name, out.stat().st_size)

if __name__ == '__main__':
    for i, tone in enumerate([(146, 121, 101), (158, 136, 118), (134, 113, 99), (150, 130, 116), (140, 116, 98), (164, 144, 126)]): save(stone(i + 3, tone), f'things/stone-{i + 1}')
    for i in range(3): save(turf(i + 21), f'base/turf-{i + 1}')
