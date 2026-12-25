"""The hill of the title image with a dry river bed instead of its stepping stones, for "Funkenfluss": public/art/ember/hill.webp; and the wooden
sluice that stands across the bed: ember/post.webp, gate.webp, beam.webp.

Usage: python scripts/build-river-hill.py [folder for a picture of how it stands together]
The painting is the one in the evening, lit up by the one at sunrise: what the river has touched shows it as it is, the grey is made of it by the game.
Places are shares of the picture, in BED: the game reads the same numbers from src/data/emberHill.js (written here).
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from joinery import ART, DARK, OAK, PALE, Picture, noise

DATA = ART.parent.parent / 'src/data/emberHill.js'
W, H = 1344, 1952
CREST, ROW, SUN = 0.577, 0.705, 0.93  # heights: where the bed comes over the hill, where the sluice stands, where the sun lies
# middle and half width of the bed at some heights
BED = [(0.572, 0.5040, 0.012), (0.59, 0.5045, 0.040), (0.62, 0.505, 0.135), (0.655, 0.506, 0.265), (0.685, 0.506, 0.318), (0.72, 0.506, 0.325), (0.755, 0.506, 0.285),
       (0.80, 0.505, 0.190), (0.86, 0.504, 0.140), (0.93, 0.503, 0.145), (1.02, 0.503, 0.170)]
OUT = 1152, 1673


def between(y, column):
    """smooth through the points of BED"""
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator([p[0] for p in BED], [p[column] for p in BED], extrapolate=True)(y)


def sheet(name): return np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32)


def lay(ground, piece, x, foot, wide, tone, turn=0):
    piece = piece.resize((max(2, round(wide)), max(2, round(wide * piece.height / piece.width))), Image.LANCZOS)
    if turn: piece = piece.rotate(turn, Image.BICUBIC, expand=True)
    data = np.asarray(piece).astype(np.float32); x0, y0 = round(x - piece.width / 2), round(foot - piece.height)
    a, b, c, d = max(x0, 0), max(y0, 0), min(x0 + piece.width, W), min(y0 + piece.height, H)
    if a >= c or b >= d: return
    data = data[b - y0:d - y0, a - x0:c - x0]; alpha = data[..., 3:] / 255
    ground[b:d, a:c] = ground[b:d, a:c] * (1 - alpha) + (data[..., :3] * np.array(tone, np.float32)).clip(0, 255) * alpha


def hill():
    evening, sunrise = sheet('start-dusk'), sheet('start'); out = evening * 0.45 + sunrise * 0.55
    y, x = np.indices((H, W)).astype(np.float32); rows = np.arange(H) / H; rng = np.random.default_rng(6)
    middle, half = between(rows, 1)[:, None] * W, between(rows, 2)[:, None] * W
    near = np.clip((rows - CREST) / (1 - CREST), 0, 1)[:, None]  # 0 on the crest, 1 at the lower edge
    rough = (2 + 13 * near) * noise(rng, H, W, 26, 34) + (1 + 4 * near) * noise(rng, H, W, 8, 11)
    inside = half + rough - np.abs(x - middle); inside = np.where(rows[:, None] < 0.5735, -99, inside)
    # pebbles, in perspective: far ones melt into one tone
    size = 0.16 + 0.95 * near; far = np.log(0.13 + near) * 640
    u, v = (x - W * 0.504) / size, np.repeat(far, W, 1)
    stones = np.tile(sheet('dig/gravel'), (1, 1, 1)); stones = cv2.resize(stones, (380, 380), interpolation=cv2.INTER_AREA); mean = stones.mean((0, 1))
    bed = cv2.remap(stones, np.mod(u, 380).astype(np.float32), np.mod(v, 380).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    clear = np.clip((near - 0.06) / 0.3, 0, 1)[..., None] * 0.62; bed = mean + (bed - mean) * clear
    sand = 0.5 + 0.5 * np.tanh(1.6 * noise(rng, H, W, 34, 90)); bed = bed * (1 - 0.55 * sand[..., None]) + np.array((186, 160, 122)) * 0.55 * sand[..., None]
    bed *= np.array((0.86, 0.78, 0.74)) * (1.04 - 0.20 * near)[..., None]
    deep = 8 + 46 * near  # the bed lies lower than the meadow: shade under its left and far bank, light on the right one
    left = np.clip(1 - (inside / deep), 0, 1) * (0.62 + 0.38 * (x < middle)); bed *= (1 - 0.5 * left ** 1.5)[..., None]
    a = np.clip(inside / 1.6 + 0.5, 0, 1)[..., None]; out = out * (1 - a) + bed * a
    line = np.exp(-(inside / (1.2 + 1.5 * near)) ** 2) * (rows[:, None] > 0.575) * 0.55; out = out * (1 - line[..., None]) + np.array((52, 46, 44)) * line[..., None]
    # stones and grass along both banks, from far to near
    rock, flat, grass = (Image.open(ART / f'encounter/{n}.webp').convert('RGBA') for n in ('rock', 'stone-flat', 'grass')); grass = grass.crop(grass.getchannel('A').getbbox()); things = []
    for s in np.sqrt(np.linspace(0.0006, 1, 150)):
        at = CREST + 0.004 + s * (1.01 - CREST)
        for side in (-1, 1):
            if rng.uniform() < 0.34: things.append((at, side, 'stone', rng.uniform(0.7, 1.7)))
            if rng.uniform() < 0.42: things.append((at + 0.002, side, 'grass', rng.uniform(0.6, 1.5)))
    for at, side, kind, big in sorted(things):
        n = (at - CREST) / (1 - CREST); m, h = between(at, 1) * W, between(at, 2) * W; edge = m + side * h
        if kind == 'stone':
            pick = flat if rng.uniform() < 0.6 else rock; w = (12 + 84 * n) * big * (1 if pick is flat else 0.66)
            lay(out, pick, edge + side * rng.uniform(-0.2, 0.25) * w, at * H + w * 0.16, w, np.array((1.16, 1.0, 0.98)) * rng.uniform(0.85, 1.05), rng.uniform(-7, 7))
        else:
            w = (9 + 62 * n) * big; lay(out, grass, edge + side * rng.uniform(0.05, 0.5) * w, at * H + w * 0.14, w, np.array((0.98, 0.86, 0.62)) * (1.08 - 0.52 * n) * rng.uniform(0.85, 1.1), rng.uniform(-9, 9))
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)).resize(OUT, Image.LANCZOS)


def post():
    p = Picture(40, 260); p.lay(DARK, (20, 5), (20, 254), 30, 7, shade=0, light=0.9); p.lay(OAK, (4, 14), (36, 14), 15, 9, shade=0.4); return p.done()


def gate():
    """One gate, 200 wide: two boards and the slats that hold them; it is stretched between its edges, nothing is painted in its middle."""
    p = Picture(200, 150)
    for i, y in enumerate((39, 80, 121)): p.lay(PALE if i != 1 else OAK, (6, y), (194, y), 41, 21 + i, shade=0.35, light=0.6)
    for i, x in enumerate((22, 178)):
        p.lay(OAK, (x, 6), (x, 146), 17, 31 + i, shade=0.4, light=0.6)
        for y in (39, 80, 121): p.nail(x, y, 2.8)
    return p.done()


def beam():
    """The board over the sluice: the question is written on it."""
    p = Picture(640, 132)
    for i, y in enumerate((38, 94)): p.lay(PALE, (7 + 3 * i, y - 1), (633 - 2 * i, y + 1), 56, 41 + i, shade=0.35, light=0.7)
    for x in (30, 610):
        for y in (38, 94): p.nail(x, y, 3.6)
    return p.done()


if __name__ == '__main__':
    (ART / 'ember').mkdir(exist_ok=True); pictures = dict(hill=hill(), post=post(), gate=gate(), beam=beam())
    for name, picture in pictures.items(): picture.save(ART / 'ember' / f'{name}.webp', quality=82 if name == 'hill' else 88, method=6)
    points = ', '.join(f'[{y}, {m}, {h}]' for y, m, h in BED)
    DATA.write_text(f'''// The river bed on the painted hill of "Funkenfluss" (public/art/ember/hill.webp), as shares of the picture. Written by scripts/build-river-hill.py.
// bed: [height, its middle, half its width] from the crest down to the sun; between them smooth. row: the height where the sluice stands, sun: where the sun lies.
export const EMBER_HILL = {{ wide: {OUT[0]}, high: {OUT[1]}, crest: {CREST}, row: {ROW}, sun: {SUN}, bed: [{points}] }};
''', encoding='utf8', newline='\n')
    if len(sys.argv) > 1: pictures['hill'].save(Path(sys.argv[1]) / 'hill.png')
