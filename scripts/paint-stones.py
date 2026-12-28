"""The stones a child answers with: flat slabs of field stone for words and round pebbles for numbers (public/art/kit/), matt and in the colours of real stone.

  python scripts/paint-stones.py   -> slab-1 .. slab-3, slab-good, flint-1 .. flint-3, flint-done, and of sandstone for the wall of Rechen-Trio pebble-1 .. pebble-3, pebble-pick, pebble-good .webp
Then thin-lines.py 'kit/slab-*' 'kit/flint-*' 'kit/pebble-*' (or only the ones made anew).
"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'kit'
FINE = 3  # painted so much larger, then made smaller for soft edges
INK = np.array([52, 42, 34], np.float32)
GREY, BROWN, WARM = (206, 198, 180), (204, 189, 163), (200, 192, 176)
MOSS, OCHRE = (160, 168, 124), (200, 168, 108)
SAND = (226, 206, 172), (216, 188, 152), (224, 200, 172)


def patches(rng, size, cells, flat=1.0):
    """Soft patches, -1 .. 1; flat: how much longer than high they are."""
    small = rng.random((max(2, round(cells * size[1] / size[0] * flat)) + 1, cells + 1)).astype(np.float32)
    return (np.asarray(Image.fromarray(small).resize(size, Image.BICUBIC)) - 0.5) * 2


def outline(rng, wide, high, inset, corner, rough):
    """The edge of a stone: a rounded box whose sides waver, with a few chips."""
    left, top, right, bottom = inset, inset, wide - inset, high - inset
    corners = ((right - corner, top + corner, -90), (right - corner, bottom - corner, 0), (left + corner, bottom - corner, 90), (left + corner, top + corner, 180))
    points = [(x + math.cos(math.radians(start + turn)) * corner, y + math.sin(math.radians(start + turn)) * corner) for x, y, start in corners for turn in range(0, 91, 9)]
    dense = []
    for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1]):
        steps = max(1, round(math.hypot(x1 - x0, y1 - y0) / 7))
        dense += [(x0 + (x1 - x0) * k / steps, y0 + (y1 - y0) * k / steps) for k in range(steps)]
    count, waves = len(dense), [(int(n), rng.random() * math.tau, size) for n, size in ((3, 0.5), (5, 0.45), (9, 0.4), (17, 0.3), (31, 0.22))]
    chips = [(rng.random() * count, rng.uniform(2, 4), rng.uniform(0.8, 1.5)) for _ in range(5)]
    out = []
    for i, (x, y) in enumerate(dense):
        by = sum(math.sin(n * math.tau * i / count + phase) * size for n, phase, size in waves)
        by -= sum(deep * max(0, 1 - min(abs(i - at), count - abs(i - at)) / broad) for at, broad, deep in chips)
        a, b = dense[(i + 1) % count], dense[i - 1]
        nx, ny = a[1] - b[1], b[0] - a[0]
        long = math.hypot(nx, ny) or 1
        out.append((x + nx / long * by * rough, y + ny / long * by * rough))
    return out


def filled(size, points):
    mask = Image.new('L', (size[0] * FINE, size[1] * FINE), 0)
    ImageDraw.Draw(mask).polygon([(x * FINE, y * FINE) for x, y in points], fill=255)
    return mask.resize(size, Image.LANCZOS)


def share(mask, blur=0.0):
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(blur)) if blur else mask, np.float32) / 255


def stone(seed, size, colour, corner, thick, rough, line, cracks, lichen=0.35, edge=None):
    """thick: px of its side that shows below its top. line: px of ink. cracks: how many. lichen: how much of it grows there. edge: a shape of its own."""
    rng, (wide, high) = np.random.default_rng(seed), size
    edge = edge or outline(rng, wide, high, line + 1, corner, rough)
    whole = filled(size, edge)
    middle = (wide / 2, high / 2)
    drawn = lambda points, px: [(x + (middle[0] - x) / middle[0] * px, y + (middle[1] - y) / middle[1] * px) for x, y in points]
    body = filled(size, drawn(edge, line))
    top = filled(size, [(x, min(y, y - thick * max(0.0, (y - middle[1]) / middle[1]))) for x, y in drawn(edge, line + 1)])

    # broad patches with clear edges, as laid down with a flat brush, and a fine grain
    broad = patches(rng, size, max(3, wide // 60)) * 0.6 + patches(rng, size, max(5, wide // 26)) * 0.4
    steps = np.round(broad * 3.2) / 3.2
    tone = 1 + 0.075 * (steps * 0.65 + broad * 0.35) + 0.03 * patches(rng, size, wide // 7) + 0.028 * (rng.random((high, wide)).astype(np.float32) - 0.5)
    hue = patches(rng, size, max(3, wide // 80))[..., None] * np.array([0.02, 0.0, -0.035], np.float32)
    paint = np.array(colour, np.float32) * tone[..., None] * (1 + hue)

    # light from the upper left: the rim turns towards it or away
    soft = share(top, thick * 0.55)
    slope_y, slope_x = np.gradient(soft)
    lit = np.clip((slope_x + slope_y * 1.4) * thick * 0.9, -1, 1)[..., None]
    paint = paint * (1 + np.where(lit > 0, lit * 0.13, lit * 0.24))
    side = paint * np.array([0.6, 0.58, 0.57], np.float32)
    on_top = share(top, 0.7)[..., None]
    paint = side * (1 - on_top) + paint * on_top

    for _ in range(round(lichen * 26)):  # flat grey-green spots near the rim
        a = rng.random() * math.tau
        x, y = middle[0] * (1 + math.cos(a) * rng.uniform(0.78, 0.95)), middle[1] * (1 + math.sin(a) * rng.uniform(0.6, 0.9))
        spot = Image.new('L', size, 0)
        r = rng.uniform(0.02, 0.055) * high
        ImageDraw.Draw(spot).ellipse((x - r * 1.5, y - r, x + r * 1.5, y + r), fill=255)
        k = (share(spot, 0.8) * rng.uniform(0.3, 0.6))[..., None]
        paint = paint * (1 - k) + np.array([134, 142, 104], np.float32) * k

    marks = Image.new('L', size, 0)
    for _ in range(cracks):  # short, from the rim inwards
        x, y = edge[int(rng.integers(len(edge)))]
        way = math.atan2(middle[1] - y, middle[0] - x)
        points = [(x, y)]
        for _ in range(int(rng.integers(3, 5))):
            way += rng.uniform(-0.6, 0.6)
            long = rng.uniform(0.05, 0.1) * high
            points.append((points[-1][0] + math.cos(way) * long, points[-1][1] + math.sin(way) * long))
        ImageDraw.Draw(marks).line(points, fill=190, width=max(1, round(line * 0.5)))
    k = (share(marks, 0.6) * 0.8)[..., None]
    paint = paint * (1 - k) + INK * k

    inside = share(body)[..., None]
    paint = paint * inside + INK * (1 - inside)
    picture = Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8))
    picture.putalpha(whole)
    return picture


def save(name, *how):
    stone(*how).save(OUT / f'{name}.webp', quality=84, method=6)
    print(name, how[1], round((OUT / f'{name}.webp').stat().st_size / 1024, 1), 'KB')


if __name__ == '__main__':
    for n, colour in enumerate((GREY, BROWN, WARM), 1):
        save(f'slab-{n}', 20 + n, (720, 126), colour, 24, 12, 2.6, 5, 4)
        save(f'flint-{n}', 40 + n, (156, 138), colour, 54, 12, 1.5, 5, 0, 0.12)
    save('slab-good', 24, (720, 126), MOSS, 24, 12, 2.6, 5, 3, 0.6)
    save('flint-done', 44, (156, 138), OCHRE, 54, 12, 1.5, 5, 0, 0)
    for name, seed, colour in (('1', 61, SAND[0]), ('2', 72, SAND[1]), ('3', 83, SAND[2]), ('pick', 64, (224, 176, 92)), ('good', 65, (164, 176, 120))):
        save(f'pebble-{name}', seed, (144, 144), colour, 54, 10, 1.6, 5, 0, 0)
