# Paints public/art/map/edges.webp: ragged strips that stand over the straight edges of the houses on the 3D map.
# Run by hand: python scripts/paint-edges.py
# 512 x 512, eight strips of 512 x 64 from top to bottom; each goes on sideways without a seam (6 m). The edge of the wall or
# roof lies on a strip's middle line. eaves: the lower half hangs over; gable, ridge, moss, plaster, stones: the upper half
# stands over; grass, ivy: grow up from the lower edge. Middle grey (128) leaves the colour of the house as it is. For an alpha test
# at one half; two pixels at the top and the bottom of a strip stay empty.
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/art/map/edges.webp'
W, H, FINE = 512, 64, 4
INK = (52, 50, 56)
rnd = np.random.default_rng(11)

class Strip:
    def __init__(self):
        self.rgba = np.zeros((H * FINE, W * FINE, 4), np.uint8)

    def shape(self, points, fill, ink=INK, line=1.3):
        points = np.asarray(points, float)
        for over in (-W, 0, W):  # what leaves on one side comes in on the other
            place = np.round((points + (over, 0)) * FINE).astype(np.int32)
            if place[:, 0].max() < 0 or place[:, 0].min() > W * FINE: continue
            cv2.fillPoly(self.rgba, [place], (*map(int, fill), 255), cv2.LINE_8)
            if ink: cv2.polylines(self.rgba, [place], True, (*ink, 255), max(1, round(line * FINE)), cv2.LINE_8)

    def stroke(self, points, colour, line):
        for over in (-W, 0, W):
            place = np.round((np.asarray(points, float) + (over, 0)) * FINE).astype(np.int32)
            cv2.polylines(self.rgba, [place], False, (*map(int, colour), 255), max(1, round(line * FINE)), cv2.LINE_8)

    def wash(self, amount=9):
        # soft brush marks, so that no piece is one flat colour
        noise = rnd.normal(size=(H, W)).astype(np.float32)
        wide = np.concatenate([noise] * 3, axis=1)
        soft = cv2.GaussianBlur(wide, (0, 0), sigmaX=7, sigmaY=2.5)[:, W:2 * W]
        soft = cv2.resize(soft / soft.std() * amount, (W * FINE, H * FINE))
        self.rgba[..., :3] = np.clip(self.rgba[..., :3] + soft[..., None], 0, 255).astype(np.uint8)

    def done(self):
        flat = self.rgba.astype(np.float32) / 255
        flat[..., :3] *= flat[..., 3:]
        flat = cv2.resize(flat, (W, H), interpolation=cv2.INTER_AREA)
        flat[:2] = flat[-2:] = 0
        return flat

def round_tile(x, top, wide, low, turn=0.0):
    # a tile that hangs down, its lower end rounded
    a = np.linspace(0, np.pi, 9)
    points = [(x - wide / 2, top), (x + wide / 2, top)] + [(x + wide / 2 * np.cos(t), low - wide * 0.3 + wide * 0.3 * np.sin(t)) for t in a]
    c, s = np.cos(turn), np.sin(turn)
    return [((px - x) * c - (py - top) * s + x, (px - x) * s + (py - top) * c + top) for px, py in points]

def steps(count):
    # uneven places along the strip -> middle, width
    cuts = (np.arange(count) + rnd.uniform(-0.12, 0.12, count)) * W / count
    ends = np.append(cuts[1:], cuts[0] + W)
    return list(zip((cuts + ends) / 2, ends - cuts))

def grey(value, spread=10): return [value + rnd.uniform(-spread, spread)] * 3

def eaves():
    s = Strip()
    for row, (top, low) in enumerate([(24, 47), (6, 32)]):
        for x, wide in steps(17):
            x += row * W / 34
            tone, end, turn = grey(122 + 10 * row, 13), low + rnd.uniform(-3, 5), rnd.uniform(-0.06, 0.06)
            s.shape(round_tile(x, top + rnd.uniform(-2, 3), wide * 1.04, end, turn), tone)
            s.stroke([(x - wide * 0.27, top + 6), (x - wide * 0.27, end - 9)], np.add(tone, 24), 2)
    return s

def gable():
    s = Strip()
    for x, wide in steps(9): s.shape([(x - wide / 2, 31 + rnd.uniform(-1, 1)), (x + wide / 2, 31 + rnd.uniform(-1, 1)), (x + wide / 2, 47 + rnd.uniform(-2, 2)), (x - wide / 2, 47 + rnd.uniform(-2, 2))], grey(104))
    for x, wide in steps(15):  # tiles seen from their side, each a little over the next
        tone, tip = grey(130, 12), rnd.uniform(-2, 3)
        s.shape([(x - wide * 0.6, 23 + tip), (x + wide * 0.5, 17 + tip), (x + wide * 0.62, 22 + tip), (x + wide * 0.56, 34), (x - wide * 0.56, 36)], tone)
        s.stroke([(x - wide * 0.4, 26 + tip), (x + wide * 0.4, 21.5 + tip)], np.add(tone, 26), 2)
    return s

def ridge():
    s = Strip()
    for x, wide in steps(12):
        tone, up = grey(130, 12), rnd.uniform(-2, 3)
        s.shape([(x - wide * 0.52, 24 + up), (x - wide * 0.2, 19 + up), (x + wide * 0.4, 18 + up), (x + wide * 0.54, 21 + up), (x + wide * 0.54, 46 + up), (x - wide * 0.5, 44 + up)], tone)
        s.shape([(x + wide * 0.36, 14 + up), (x + wide * 0.6, 14 + up), (x + wide * 0.62, 49 + up), (x + wide * 0.36, 48 + up)], np.add(tone, -10))
        s.stroke([(x - wide * 0.36, 27 + up), (x + wide * 0.26, 25 + up)], np.add(tone, 28), 2.4)
    return s

def blob(x, y, rx, ry, bumps=7, rough=0.13):
    a, late = np.linspace(0, 2 * np.pi, 40, endpoint=False), rnd.uniform(0, 7)
    r = 1 + rough * np.sin(a * bumps + late) + rough * 0.5 * np.sin(a * (2 * bumps + 1) + 2 * late)
    return np.c_[x + rx * r * np.cos(a), y + ry * r * np.sin(a)]

def moss():
    s = Strip()
    for x, wide in steps(11):
        if rnd.random() < 0.22: continue
        big = rnd.uniform(0.6, 1.1)
        s.shape(blob(x, 34, wide * 0.62 * big, 14 * big, 9), (66, 98, 44), (36, 56, 32))
        for _ in range(5): s.shape(blob(x + rnd.uniform(-0.34, 0.34) * wide * big, 31 + rnd.uniform(-7, 5) * big, 7 * big, 5 * big, 6), np.add((98, 134, 56), rnd.uniform(-14, 22)), None)
    return s

def plaster():
    s, xs = Strip(), np.arange(0, W, 4.0)
    def way(middle, high):
        cycles = [(rnd.integers(3, 7), 1), (rnd.integers(9, 17), 0.7), (rnd.integers(25, 45), 0.5)]
        return middle + high * sum(share * np.sin(2 * np.pi * n * xs / W + rnd.uniform(0, 7)) for n, share in cycles)
    top, low = way(24, 2.4), way(43, 3)
    s.shape(np.r_[np.c_[xs, top], [(W, top[0]), (W, low[0])], np.c_[xs, low][::-1]], (134, 133, 131), None)
    s.stroke(np.r_[np.c_[xs, top], [(W, top[0])]], (92, 90, 92), 1.6)
    for x, wide in steps(7):  # where it has come off, stones look out
        if rnd.random() < 0.3: continue
        s.shape(blob(x, 33, wide * 0.24, 6.5, 5), (104, 101, 98), (84, 82, 82), 1)
        for off in (-0.1, 0.09): s.shape(blob(x + off * wide, 33 + rnd.uniform(-1, 1), wide * 0.08, 3.6, 4, 0.06), grey(142, 9), None)
    return s

def stones():
    s = Strip()
    for i, (x, wide) in enumerate(steps(14)):
        low, up, tone = (54 if i % 2 else 42) + rnd.uniform(-2, 2), 20 + rnd.uniform(-2, 2.5), grey(160, 12)
        l, r, c = x - wide / 2 + 0.8, x + wide / 2 - 0.8, rnd.uniform(2, 5)
        s.shape([(l + c, up), (r - c, up + rnd.uniform(-1, 1)), (r, up + c), (r, low - c), (r - c, low), (l + c, low + rnd.uniform(-1, 1)), (l, low - c), (l, up + c)], tone)
        s.stroke([(l + 4, up + 4), (r - 6, up + 4)], np.add(tone, 26), 2.4)
        s.stroke([(l + 5, low - 4), (r - 5, low - 4)], np.add(tone, -26), 2.4)
    return s

def blade(s, x, tall, lean, wide, fill):
    t = np.linspace(0, 1, 7)
    mid = np.c_[x + lean * t ** 1.8, 62 - tall * t]
    s.shape(np.r_[mid - np.c_[wide / 2 * (1 - t), 0 * t], (mid + np.c_[wide / 2 * (1 - t), 0 * t])[::-1]], fill, (36, 62, 40), 0.7)

def grass():
    s, light = Strip(), [(58, 96, 52), (86, 130, 58), (126, 166, 72)]
    for row, tall in enumerate([40, 30, 20]):
        for x, wide in steps(44):
            bush = 0.62 + 0.38 * np.sin(2 * np.pi * 5 * x / W + 1.4 * row)
            blade(s, x, max(8, tall * bush * rnd.uniform(0.75, 1.3)), rnd.uniform(-9, 9), 6.5, np.add(light[row], rnd.uniform(-10, 10)))
    for x, _ in steps(9):
        tall = rnd.uniform(20, 38)
        blade(s, x, tall, 0, 2.6, (72, 112, 54))
        for a in np.arange(5) * 1.257: s.shape(blob(x + 3.6 * np.cos(a), 62 - tall + 3.6 * np.sin(a), 2.9, 2.9, 3, 0), (246, 240, 226), None)
        s.shape(blob(x, 62 - tall, 2.3, 2.3, 3, 0), (238, 184, 62), None)
    return s

def ivy():
    s, leaves = Strip(), []
    for x, wide in steps(10):
        tall = rnd.uniform(28, 54)
        ends = [(x + 5 * np.sin(t * 5 + x), 61 - tall * t) for t in np.linspace(0, 1, 9)]
        s.stroke(ends, (84, 70, 52), 2)
        for (px, py), t in zip(ends, np.linspace(0, 1, 9)):
            for _ in range(5 if t < 0.5 else 3): leaves.append((px + rnd.uniform(-0.5, 0.5) * wide * (1.05 - 0.75 * t), py + rnd.uniform(-3, 3)))
    for x, y in sorted(leaves, key=lambda leaf: leaf[1]):
        big, turn, tone = rnd.uniform(4.6, 7), rnd.uniform(-0.8, 0.8), np.add((62, 108, 58), rnd.uniform(-16, 38))
        y = np.clip(y, 9, 55)
        tips = [(0, 1.0), (0.42, 0.35), (1.0, 0.1), (0.55, -0.32), (0.5, -0.9), (0, -0.55), (-0.5, -0.9), (-0.55, -0.32), (-1.0, 0.1), (-0.42, 0.35)]
        s.shape([(x + big * (a * np.cos(turn) - b * np.sin(turn)), y + big * (a * np.sin(turn) + b * np.cos(turn))) for a, b in tips], tone, (30, 56, 40), 0.7)
        s.stroke([(x, y - big * 0.4), (x + big * 0.5 * -np.sin(turn), y + big * 0.5 * np.cos(turn))], np.add(tone, 30), 0.8)
    return s

def save(paints, out):
    flat = []
    for paint in paints:
        strip = paint()
        strip.wash()
        flat.append(strip.done())
    flat = np.concatenate(flat)
    colour = flat[..., :3] / np.maximum(flat[..., 3:], 1e-3)
    empty = flat[..., 3] < 0.02  # under the empty places lies the strip's own colour, or a smaller picture gets dark rims
    for i in range(8):
        part = slice(i * H, (i + 1) * H)
        colour[part][empty[part]] = np.average(colour[part].reshape(-1, 3), axis=0, weights=flat[part][..., 3].ravel())
    Image.fromarray((np.dstack([colour, flat[..., 3:]]).clip(0, 1) * 255).round().astype(np.uint8)).save(out, quality=90, method=6, exact=True)
    print(out.name, out.stat().st_size)

if __name__ == '__main__': save([eaves, gable, ridge, moss, plaster, stones, grass, ivy], OUT)
