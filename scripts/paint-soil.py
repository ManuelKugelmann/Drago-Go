# Paints public/art/base/soil.webp: the ground in front of the dragons' home, a grass edge over earth with stones and roots.
# Run by hand: python scripts/paint-soil.py
# 1024 x 512, goes on sideways without a seam, meant for 512 x 256 css px at the top of the ledge; the tufts stand on clear ground,
# the grass begins at 40 px. Below the picture the earth goes on in LOWEST. Calm in the middle, because the shelf lies there.
from importlib.machinery import SourceFileLoader
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
edges = SourceFileLoader('paint_edges', str(HERE / 'paint-edges.py')).load_module()
floors = SourceFileLoader('paint_floors', str(HERE / 'paint-floors.py')).load_module()
W, H = edges.W, edges.H = 1024, 512
rnd = edges.rnd = np.random.default_rng(31)
between, blob, steps = rnd.uniform, edges.blob, edges.steps
INK, LOWEST = (62, 42, 38), '#5d4338'

def earth():
    # broad patches of paint, darker and cooler towards the bottom
    paint = cv2.resize(floors.floor(17, ['5f4438', '6d4f3f', '7c5b46', '8b6850'], 60, 1.9).astype(np.float32), (W, 512))
    down = np.linspace(0, 1, H)[:, None, None]
    low = np.array([int(LOWEST[i:i + 2], 16) for i in (1, 3, 5)])
    paint = paint * (1.06 - 0.12 * down)
    return paint * (1 - down ** 2) + low * down ** 2

def stone(s, x, y, big):
    tone = np.array((132, 122, 124)) * between(0.86, 1.1)
    s.shape(blob(x + 2, y + big * 0.2, big * 1.06, big * 0.74, 3, 0.05), (70, 50, 44), None)
    s.shape(blob(x, y, big, big * 0.7, 3, 0.05), tone * 0.72, INK, 2.2)
    s.shape(blob(x - big * 0.08, y - big * 0.1, big * 0.84, big * 0.53, 3, 0.06), tone, None)
    s.shape(blob(x - big * 0.25, y - big * 0.27, big * 0.44, big * 0.2, 3, 0.08), np.minimum(255, tone * 1.22), None)

def root(s, x, y, long, side):
    t = np.linspace(0, 1, 14)
    way = np.c_[x + side * long * 0.5 * t ** 1.4 + 7 * np.sin(5 * t + x), y + long * t]
    for i in range(13): s.stroke(way[i:i + 2], INK, 11 * (1 - t[i]) + 4)
    for i in range(13): s.stroke(way[i:i + 2], (150, 110, 80), max(1.2, 10 * (1 - t[i])))

def blade(s, x, y, long, lean, wide, fill):
    t = np.linspace(0, 1, 7)
    middle, half = np.c_[x + lean * t ** 1.6, y + long * t], np.c_[wide / 2 * (1 - t ** 1.5), 0 * t]
    s.shape(np.r_[middle - half, (middle + half)[::-1]], fill, None)

def things():
    s = edges.Strip()
    for x, side in ((90, 1), (395, -1), (700, 1), (930, -1)): root(s, x, 92, between(110, 170), side)
    for x, _ in steps(9): stone(s, x, between(150, 200) if between(0, 1) < 0.6 else between(380, 450), between(17, 34))
    for x, _ in steps(26): stone(s, x + between(-15, 15), between(140, 470), between(4, 9))
    xs = np.arange(0, W + 1, 4.0)
    edge = lambda x, high: high + 7 * np.sin(2 * np.pi * 3 * x / W + 1) + 4 * np.sin(2 * np.pi * 8 * x / W)
    s.shape(np.r_[np.c_[xs, edge(xs, 46)], np.c_[xs, edge(xs, 112)][::-1]], (58, 104, 66), None)
    for low, top, count, shades in ((104, 21, 130, (58, 104, 66)), (92, 18, 130, (78, 134, 68)), (78, 15, 130, (106, 164, 72))):
        for x, _ in steps(count): blade(s, x, edge(x, low) - 10, top * between(0.8, 1.9), between(-7, 7), 11, np.multiply(shades, between(0.92, 1.08)))
    s.shape(np.r_[np.c_[xs, edge(xs, 44)], np.c_[xs, edge(xs, 80)][::-1]], (134, 188, 78), None)
    for x, _ in steps(120): blade(s, x, edge(x, 72), between(8, 20), between(-6, 6), 10, np.multiply((134, 188, 78), between(0.94, 1.06)))
    for x, _ in steps(150): blade(s, x, edge(x, 56), -between(14, 34) * (0.7 + 0.4 * np.sin(2 * np.pi * 5 * x / W)), between(-9, 9), 9, np.multiply((156, 206, 88), between(0.82, 1.08)))
    for x, _ in steps(12):
        x, y, colour = x + between(-25, 25), edge(x, 58) + between(-4, 14), [(250, 246, 236), (255, 220, 96), (246, 178, 204)][int(rnd.integers(3))]
        for a in np.arange(5) * 1.257 + between(0, 1): s.shape(blob(x + 5 * np.cos(a), y + 5 * np.sin(a), 4.2, 4.2, 3, 0), colour, None)
        s.shape(blob(x, y, 3, 3, 3, 0), (226, 158, 48), None)
    s.wash(5)
    return s.done()

if __name__ == '__main__':
    over, ground = things(), earth() / 255
    under = np.clip((np.arange(H) - 88) / 4, 0, 1)[:, None, None]  # the earth begins under the grass
    alpha = over[..., 3:] + under * (1 - over[..., 3:])
    colour = (over[..., :3] + ground * under * (1 - over[..., 3:])) / np.maximum(alpha, 1e-3)
    out = HERE.parent / 'public/art/base/soil.webp'
    Image.fromarray((np.dstack([colour, alpha]).clip(0, 1) * 255).round().astype(np.uint8)).save(out, quality=84, method=6)
    print(out.name, out.stat().st_size)
