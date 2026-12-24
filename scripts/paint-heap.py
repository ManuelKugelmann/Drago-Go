# Paints the grass on top of the rock for the dragons' home: public/art/base/turf-1..3.webp. Run by hand: python scripts/paint-heap.py
# turf: 320 x 128, ragged ends, to be laid overlapping; the grass lies between 34 and 100 px.
from importlib.machinery import SourceFileLoader
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
edges = SourceFileLoader('paint_edges', str(HERE / 'paint-edges.py')).load_module()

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
    for i in range(3): save(turf(i + 21), f'base/turf-{i + 1}')
