"""The painted frames of the interface (public/art/kit/): paper, buttons, a wooden sign and a brick.

Usage: python scripts/cut-kit.py
Wood and stone (scripts/kit/) come from the first, darker backdrops of two games and are lit here for the day. Paper and buttons are painted here, with an inked edge that swells and thins like one drawn by hand. The style
sheets cut each picture into nine slices (border-image), so its corners keep their shape at every size.
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public' / 'art' / 'kit'
SIDE = 240  # px of a painted frame, its corners are 60 px
FINE = 4  # painted so much larger, then made smaller for soft edges
INK = (58, 36, 24)


def cloudy(rng, cells, strength):
    """Soft patches as a brush leaves them: about -strength .. strength."""
    total = np.zeros((SIDE, SIDE), np.float32)
    for step, share in zip((cells, cells * 2, cells * 5), (0.55, 0.3, 0.15)):
        small = Image.fromarray(rng.random((step, step)).astype(np.float32))
        total += (np.asarray(small.resize((SIDE, SIDE), Image.BICUBIC)) - 0.5) * 2 * share
    return total * strength


def rounded(rng, inset, radius, wobble):
    """The inside of a rounded box whose edge is not quite straight, as a mask."""
    waves = [(int(rng.integers(2, 9)), rng.random() * math.tau, rng.random()) for _ in range(5)]
    low, high, middle = inset + radius, SIDE - inset - radius, SIDE / 2
    corners = [(cx + math.cos(math.radians(start + turn)) * radius, cy + math.sin(math.radians(start + turn)) * radius)
               for cx, cy, start in ((high, low, -90), (high, high, 0), (low, high, 90), (low, low, 180)) for turn in range(0, 91, 5)]
    points = []
    for (x0, y0), (x1, y1) in zip(corners, corners[1:] + corners[:1]):
        steps = max(1, round(math.hypot(x1 - x0, y1 - y0) / 6))
        for k in range(steps):
            x, y = x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps
            angle = math.atan2(y - middle, x - middle)
            by = wobble * sum(math.sin(n * angle + phase) * size for n, phase, size in waves) / 2.5
            points.append(((x + math.cos(angle) * by) * FINE, (y + math.sin(angle) * by) * FINE))
    mask = Image.new('L', (SIDE * FINE, SIDE * FINE), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask.resize((SIDE, SIDE), Image.LANCZOS)


def share(mask, blur):
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(blur)), np.float32)[..., None] / 255


def painted(name, seed, light, dark, radius, line=7, wobble=1.6, lip=None, patches=0.045):
    """light, dark: its colour at the upper left and the lower right. lip: (px, colour) of a thick lower edge."""
    rng = np.random.default_rng(seed)
    outer, inner = rounded(rng, 3, radius, wobble), rounded(rng, 3 + line, radius - line * 0.8, wobble)
    y, x = np.mgrid[0:SIDE, 0:SIDE] / SIDE
    slant = (x * 0.35 + y * 0.65)[..., None]
    colour = np.array(light, np.float32) * (1 - slant) + np.array(dark, np.float32) * slant
    colour *= 1 + cloudy(rng, 4, patches)[..., None]
    if lip:
        px, tone = lip
        top = ImageChops.offset(inner, 0, -px)
        ImageDraw.Draw(top).rectangle((0, SIDE - px, SIDE, SIDE), fill=0)
        above = share(top, 0.8)
        colour = colour * above + np.array(tone, np.float32) * (1 - above)
    rim = share(ImageChops.subtract(inner, ImageChops.offset(inner, 5, 6)), 1.6)  # light inside the ink, upper left
    colour += (255 - colour) * rim * 0.55
    picture = Image.new('RGB', (SIDE, SIDE), INK)
    picture.paste(Image.fromarray(np.clip(colour, 0, 255).astype(np.uint8)), (0, 0), inner)
    picture.putalpha(outer)
    save(name, picture)


def daylight(picture, bright, warmth, contrast):
    """Painted at dusk, seen by day. bright: the middle tone it gets, 0..1. warmth: the colour of the light."""
    data = np.asarray(picture, np.float32) / 255
    tone = data.mean(axis=2, keepdims=True)
    ink = np.clip((0.17 - tone) / 0.08, 0, 1)  # the lines stay dark
    middle = float(np.median(tone[ink < 0.2]))
    day = np.clip((tone / middle) ** contrast * bright, 0, 1)
    hue = data / np.maximum(tone, 0.02)
    colour = day * (hue * 0.5 + 0.5) * np.array(warmth, np.float32)
    colour = colour * (1 - ink) + np.array(INK, np.float32) / 255 * ink
    return Image.fromarray(np.clip(colour * 255, 0, 255).astype(np.uint8))


def cut(name, source, outline, larger, bright, warmth, contrast, away=()):
    """outline: the thing's edge px of the source. larger: how much the cut-out is enlarged.
    away: spots (x, y) painted over with what lies 18 px to the left of them."""
    piece = Image.open(HERE / 'kit' / f'{source}.webp').convert('RGB')
    for x, y in away:
        spot = Image.new('L', piece.size, 0)
        ImageDraw.Draw(spot).ellipse((x - 7, y - 7, x + 7, y + 7), fill=255)
        piece.paste(ImageChops.offset(piece, 18, 0), (0, 0), spot.filter(ImageFilter.GaussianBlur(1)))
    mask = Image.new('L', (piece.width * 8, piece.height * 8), 0)
    ImageDraw.Draw(mask).polygon([(x * 8, y * 8) for x, y in outline], fill=255)
    size = (round(piece.width * larger), round(piece.height * larger))
    picture = daylight(piece.resize(size, Image.LANCZOS), bright, warmth, contrast)
    picture.putalpha(mask.resize(size, Image.LANCZOS))
    save(name, picture.crop(picture.getchannel('A').getbbox()))


def save(name, picture):
    OUT.mkdir(exist_ok=True)
    file = OUT / f'{name}.webp'
    picture.save(file, quality=88, method=6)
    print(name, picture.size, round(file.stat().st_size / 1024, 1), 'KB')


if __name__ == '__main__':
    painted('paper', 3, (255, 250, 236), (247, 234, 208), 44, patches=0.03)
    painted('board', 21, (222, 170, 112), (190, 134, 82), 40, line=8, lip=(12, (132, 86, 48)), patches=0.09)
    # round buttons, cut at 110 px
    painted('main', 5, (255, 213, 116), (251, 180, 68), 104, lip=(16, (208, 128, 40)))
    painted('plain', 8, (255, 248, 230), (243, 226, 190), 104, lip=(16, (206, 178, 132)))
    # keys, cards and tiles, cut at 60 px: as they are, chosen, right, no longer in play, and a card seen from behind
    painted('key', 11, (255, 249, 234), (244, 229, 198), 42, lip=(14, (208, 181, 138)))
    painted('key-pick', 11, (255, 224, 140), (252, 190, 84), 42, lip=(14, (208, 134, 48)))
    painted('key-good', 11, (206, 238, 176), (150, 208, 132), 42, lip=(14, (92, 152, 88)))
    painted('key-dim', 11, (226, 220, 208), (204, 194, 178), 42, lip=(14, (164, 150, 132)))
    painted('key-blue', 11, (226, 242, 246), (190, 220, 232), 42, lip=(14, (140, 178, 198)))
    painted('back', 13, (104, 180, 186), (62, 128, 148), 42, lip=(14, (40, 90, 108)))
    for name, bright, warmth in (('sign', 0.74, (1.0, 0.86, 0.66)), ('sign-good', 0.76, (0.78, 1.0, 0.56)), ('sign-dim', 0.68, (0.92, 0.9, 0.88))):
        cut(name, 'sign',
            [(15, 24), (27, 15.5), (150, 15.5), (237, 16.5), (240.5, 20), (242.5, 55), (238.5, 59.5), (242.5, 63), (245.5, 102), (241, 107.5), (100, 114.5), (29, 117.5), (25.5, 114)],
            1.4, bright, warmth, 0.8, away=((131.5, 34), (133.5, 93)))  # the nails: words stand there
    for name, bright, warmth in (('brick', 0.78, (1.0, 0.93, 0.82)), ('brick-pick', 0.84, (1.0, 0.82, 0.42)), ('brick-good', 0.78, (0.76, 1.0, 0.62)), ('brick-dim', 0.66, (0.94, 0.93, 0.92))):
        cut(name, 'brick',
            [(14, 13), (19, 6.5), (60, 4.8), (103, 6.5), (111, 13), (118.5, 38), (121.5, 64), (118, 84), (110, 88.5), (60, 90.2), (25, 88.6), (17.5, 80), (14, 45)],
            2, bright, warmth, 0.7)
