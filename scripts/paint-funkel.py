"""Paints Funkel, the small ember spark of the story, with strokes of a brush: public/art/adventure/funkel.webp (drawn by src/adventure/funkel.js).
Everything is made here, no other picture goes into it. Its middle is the middle of the picture, its tip and its foot lie REACH of the side away from there.
    python scripts/paint-funkel.py [out.webp]"""
import sys
from math import atan2, cos, degrees, pi, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/art/adventure/funkel.webp'
SIDE, FINAL = 1024, 288
REACH = 0.44  # of the side, from its middle to its tip and its foot; the same in funkel.js
R = SIDE * REACH
FLAMES = (((0, 0.34), 0.63, (0.10, -0.98), 0.24), ((-0.30, 0.26), 0.36, (-0.66, -0.50), -0.06), ((0.32, 0.28), 0.34, (0.66, -0.26), -0.10))  # tongues: the middle of the round foot, how wide it is, the tip, how far it leans over; shares of R
SUN = np.array([-0.5, -0.62, 0.6]) / np.linalg.norm([-0.5, -0.62, 0.6])
RAMP = [(0, '#8c2f1c'), (0.2, '#b9471f'), (0.4, '#dc6f2a'), (0.6, '#f0a044'), (0.8, '#fbd488'), (1, '#fff4d2')]
INK = '#59241a'
chance = np.random.default_rng(5)


def rgb(text):
    return np.array([int(text[i:i + 2], 16) for i in (1, 3, 5)], float)


def blurred(field, by):
    """by: px"""
    low, high = float(field.min()), float(field.max())
    if high - low < 1e-9:
        return field
    picture = Image.fromarray(((field - low) / (high - low) * 255).astype(np.float32), 'F')
    small = picture.resize((SIDE // 4, SIDE // 4), Image.BOX) if by > 12 else picture
    soft = Image.fromarray(np.asarray(small).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(by / (4 if by > 12 else 1)))
    return np.asarray(soft.resize((SIDE, SIDE), Image.BICUBIC), float) / 255 * (high - low) + low


def clouds(size):
    rough = chance.random((SIDE // size + 2, SIDE // size + 2)).astype(np.float32)
    return np.asarray(Image.fromarray(rough, 'F').resize((SIDE, SIDE), Image.BICUBIC), float) * 2 - 1


y, x = np.mgrid[0:SIDE, 0:SIDE].astype(float)
x, y = x - SIDE / 2 + clouds(260) * 7, y - SIDE / 2 + clouds(260) * 7  # no line of it is drawn with a ruler
edge = np.full(x.shape, -1e9)
for (fx, fy), wide, (tx, ty), lean in FLAMES:  # a tongue: a row of rounds from its foot to its tip, each smaller than the one below
    for t in np.linspace(0, 1, 90):
        cx, cy = fx + (tx - fx) * t ** 1.5 - lean * sin(pi * t), fy + (ty - fy) * t
        edge = np.maximum(edge, (wide * (1 - t) ** 0.8 * (1 - 0.16 * sin(pi * t)) + 0.012) * R - np.hypot(x - cx * R, y - cy * R))
depth = blurred(np.maximum(edge, -60), 5)  # px inside its outline
body = (depth / 2 + 0.5).clip(0, 1)

# its form: a cushion, highest where it is broad
far = np.hypot(x, y - 0.24 * R) / R
height = np.sqrt((depth / (R * 0.5)).clip(0, 1)) * 0.72
height = blurred(height * body, 13)
calm = np.exp(-(((x / R) / 0.42) ** 2 + ((y / R - 0.20) / 0.34) ** 2) ** 2)[..., None]  # behind its face
height += (blurred(height, 60) - height) * calm[..., 0] * 0.85
down, right = np.gradient(height * R * 0.42)
normal = np.dstack([-right, -down, np.ones_like(right)])
normal /= np.linalg.norm(normal, axis=2, keepdims=True)
lit = (normal @ SUN).clip(0, 1)
glow = np.exp(-(far * 1.25) ** 2)  # it shines from within
licks = depth / (R * 0.44) + clouds(170) * 0.05
within = 0.45 * licks.clip(0, 1) + 0.55 * sum(((licks - at) / 0.035 + 0.5).clip(0, 1) * much for at, much in ((0.16, 0.34), (0.40, 0.33), (0.70, 0.33)))  # one flame in the other, each lighter
tone = (0.05 + 0.24 * lit + 0.62 * within + 0.24 * glow - 0.2 * np.exp(-(depth / (R * 0.09)).clip(0, 9)) + clouds(150) * 0.05 + clouds(60) * 0.03).clip(0, 1)
steps, colours = [at for at, _ in RAMP], np.array([rgb(text) for _, text in RAMP])
wanted = np.dstack([np.interp(tone, steps, colours[:, k]) for k in range(3)])
wanted += (rgb('#fbd890') - wanted) * calm * 0.6
wanted += (np.array([10, -6, 8]) * clouds(190)[..., None]) * (1 - tone[..., None])  # its shade is warmer here and cooler there


def brush(long, broad):
    """The mark of a brush lying level: hairs that run dry towards its end. -> how thick the paint is, 0..1"""
    hairs = (0.62 + 0.38 * chance.random(broad))[:, None]
    along, across = np.linspace(-1, 1, long)[None, :], np.linspace(-1, 1, broad)[:, None]
    ends = 1 - 0.3 * chance.random(broad)[:, None] - across ** 2 * 0.25
    return (((ends - np.abs(along)) * 7).clip(0, 1) * ((1 - np.abs(across)) * 4).clip(0, 1) * hairs) ** 0.8


painted = Image.fromarray(wanted.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))
for long, broad, gap, solid in ((150, 46, 30, 0.85), (110, 24, 21, 0.62), (54, 13, 15, 0.3)):
    marks = [Image.fromarray((brush(long, broad) * 255 * solid).astype(np.uint8)) for _ in range(9)]
    spots = [(i + chance.integers(-gap, gap) // 2, j + chance.integers(-gap, gap) // 2) for j in range(0, SIDE, gap) for i in range(0, SIDE, gap)]
    for i, j in chance.permutation(spots):
        if not (0 <= i < SIDE and 0 <= j < SIDE) or depth[j, i] < -broad:
            continue
        along = atan2(right[j, i], -down[j, i]) if np.hypot(right[j, i], down[j, i]) > 0.05 else atan2(y[j, i], x[j, i])  # round its form
        mark = marks[chance.integers(9)].rotate(-degrees(along + chance.normal(0, 0.22)), Image.BICUBIC, expand=True)
        colour = tuple(int(v) for v in (wanted[j, i] * chance.normal(1, 0.022) + chance.normal(0, 3, 3)).clip(0, 255))
        painted.paste(colour, (int(i - mark.width / 2), int(j - mark.height / 2)), mark)
spark = np.asarray(painted, float)
spark += (255 - spark) * (0.4 * (((normal @ SUN) - 0.86) / 0.14).clip(0, 1) * ((depth - 16) / 14).clip(0, 1))[..., None] * 0.6  # where the light falls full on it

# the line round it: thin towards the light, broad away from it
away = ((x * -SUN[0] + y * -SUN[1]) / np.hypot(x, y).clip(1) + 1) / 2
line = 9 + 9 * away + clouds(70) * 3
drawn = ((line - depth) / 3 + 0.5).clip(0, 1) * (0.86 + 0.14 * clouds(24))
spark = spark * (1 - drawn[..., None]) + rgb(INK) * drawn[..., None]

face = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0))
pen = ImageDraw.Draw(face)
middle = SIDE / 2
DOWN = 0.12  # its face sits so far below its middle, a share of R


def spot(cx, cy, wide, high, colour, onto=None):
    (onto or pen).ellipse([middle + (cx - wide) * R, middle + (cy + DOWN - high) * R, middle + (cx + wide) * R, middle + (cy + DOWN + high) * R], fill=colour)


def curve(points, thick, colour):
    """A line of a brush through three points: thin at its ends."""
    (ax, ay), (bx, by), (cx, cy) = points
    for t in np.linspace(0, 1, 90):
        px, py = [(1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c for a, b, c in ((ax, bx, cx), (ay, by, cy))]
        by_now = thick * (0.35 + 0.65 * sin(pi * t) ** 0.7)
        spot(px, py, by_now, by_now, colour)


blush = Image.new('RGBA', face.size, (226, 112, 62, 0))
for side in (-1, 1):
    spot(side * 0.375, 0.21, 0.08, 0.046, (226, 112, 62, 150), ImageDraw.Draw(blush))
face = Image.alpha_composite(face, blush.filter(ImageFilter.GaussianBlur(11)))
pen = ImageDraw.Draw(face)
DARK = (62, 34, 18, 255)
for side in (-1, 1):
    at, up = side * 0.225, 0.035
    spot(at, up, 0.108, 0.146, DARK)
    spot(at, up + 0.018, 0.09, 0.118, (120, 68, 28, 255))
    spot(at, up + 0.062, 0.068, 0.066, (196, 126, 48, 255))
    spot(at, up + 0.012, 0.046, 0.062, (44, 24, 14, 255))
    curve([(at - side * 0.115, up - 0.055), (at + side * 0.02, up - 0.205), (at + side * 0.15, up - 0.06)], 0.022, DARK)  # its upper lid, longer at the outer end
    curve([(at - side * 0.07, up - 0.26), (at + side * 0.03, up - 0.315), (at + side * 0.12, up - 0.255)], 0.014, (110, 62, 28, 255))
    spot(at - 0.036, up - 0.05, 0.034, 0.042, (255, 252, 240, 255))
    spot(at + 0.034, up + 0.068, 0.017, 0.019, (255, 240, 205, 235))
pen.chord([middle - 0.082 * R, middle + (0.115 + DOWN) * R, middle + 0.082 * R, middle + (0.295 + DOWN) * R], 0, 180, fill=(120, 42, 34, 255))
spot(0, 0.268, 0.043, 0.022, (222, 116, 92, 255))
curve([(-0.115, 0.192), (0, 0.222), (0.115, 0.192)], 0.012, DARK)
face = face.filter(ImageFilter.GaussianBlur(1.4))

whole = Image.fromarray(np.dstack([spark.clip(0, 255), body * 255]).astype(np.uint8), 'RGBA')
whole = Image.alpha_composite(whole, face)
flat = np.asarray(whole, float)
flat[..., :3] = np.where(flat[..., 3:] > 0, flat[..., :3], rgb(INK))
Image.fromarray(flat.astype(np.uint8), 'RGBA').resize((FINAL, FINAL), Image.LANCZOS).save(OUT, quality=90, method=6)
print(OUT, FINAL)
