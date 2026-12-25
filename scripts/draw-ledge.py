"""The ledge at the near end of the hollow world, on which the basket and the book stand: broad slabs seen a little from above, in the colours and with
the thin lines of the painted world behind it (public/art/deep/home.webp), whose moss grows here, too. Writes public/art/base/ledge.webp.

  python scripts/draw-ledge.py
"""
from pathlib import Path
import math
import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
W, H, FINE = 3600, 272, 2                 # two px for one of the page; drawn so much larger, then made smaller for soft edges
FAR, INK = 54, (34, 46, 56)               # where the ledge ends towards the hollow; the lines
LIT, COOL, SHADE, RIM = (204, 188, 153), (163, 170, 162), (92, 111, 121), (234, 224, 194)
# moss of the hollow world: left, top, right, bottom in home.webp
MOSS = {'tuft': (1050, 2015, 1216, 2097), 'star': (1735, 1650, 1905, 1792), 'fringe': (2024, 1676, 2104, 1766)}
TORN = {'fringe': [(0, 0), (66, 0), (74, 22), (65, 34), (71, 49), (56, 90), (0, 90)]}  # where the painting goes on behind a leaf
# and what lies about there: a round cut
THINGS = {'pebble': (424, 1588, 472, 1607), 'stone': (612, 1585, 654, 1613), 'leaf': (1851, 1638, 1894, 1664), 'flower': (1689, 1647, 1723, 1677)}
rng = np.random.default_rng(12)


def moss(name):
    """One patch of it, cut out by its colour; flowers and lines inside stay."""
    x0, y0, x1, y1 = MOSS[name]
    piece = np.asarray(Image.open(ART / 'deep' / 'home.webp').convert('RGB').crop((x0, y0, x1, y1)))
    r, g, b = (piece[..., k].astype(np.float32) for k in range(3))
    green = ((b < g * 0.6) & (g > r * 0.9)).astype(np.uint8)
    green = cv2.morphologyEx(green, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    _, parts, sizes, _ = cv2.connectedComponentsWithStats(green, connectivity=4)
    green = (parts == 1 + int(np.argmax(sizes[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    holes, inside, sizes, _ = cv2.connectedComponentsWithStats(1 - green, connectivity=4)
    for k in range(1, holes):
        if sizes[k, cv2.CC_STAT_AREA] < 260: green[inside == k] = 1
    if name in TORN:
        kept = Image.new('L', (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(kept).polygon(TORN[name], fill=1)
        green = green * np.asarray(kept)
    alpha = Image.fromarray(green * 255).filter(ImageFilter.GaussianBlur(0.7))
    out = Image.fromarray(piece).convert('RGBA')
    out.putalpha(alpha)
    return out.crop(out.getbbox())


def thing(name):
    box = THINGS[name]
    out = Image.open(ART / 'deep' / 'home.webp').convert('RGB').crop(box).convert('RGBA')
    round_ = Image.new('L', (out.width * 4, out.height * 4), 0)
    ImageDraw.Draw(round_).ellipse((6, 6, round_.width - 6, round_.height - 6), fill=255)
    out.putalpha(round_.resize(out.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)))
    return out


def wander(start, end, steps, off):
    """A broken line from start to end."""
    return [(start[0] + (end[0] - start[0]) * k / steps + (rng.uniform(-off, off) if 0 < k < steps else 0),
             start[1] + (end[1] - start[1]) * k / steps + (rng.uniform(-off, off) * 0.5 if 0 < k < steps else 0)) for k in range(steps + 1)]


def mask(points):
    area = Image.new('L', (W * FINE, H * FINE), 0)
    ImageDraw.Draw(area).polygon([(x * FINE, y * FINE) for x, y in points], fill=255)
    return area


def line(picture, points, width, colour, strength=1.0, clip=None):
    """A line that swells and thins, as from a brush."""
    layer = Image.new('L', picture.size, 0)
    draw, phase = ImageDraw.Draw(layer), rng.uniform(0, 6)
    dense = [(a[0] + (b[0] - a[0]) * k / 6, a[1] + (b[1] - a[1]) * k / 6) for a, b in zip(points, points[1:]) for k in range(6)] + [points[-1]]
    for k, (x, y) in enumerate(dense):
        r = FINE * width / 2 * (0.62 + 0.38 * math.sin(phase + k * 0.45)) * min(1, 0.35 + min(k, len(dense) - 1 - k) * 0.16)
        draw.ellipse((x * FINE - r, y * FINE - r, x * FINE + r, y * FINE + r), fill=round(255 * strength))
        if k: draw.line((dense[k - 1][0] * FINE, dense[k - 1][1] * FINE, x * FINE, y * FINE), fill=round(255 * strength), width=max(1, round(r * 1.9)))
    if clip is not None: layer = Image.composite(layer, Image.new('L', picture.size, 0), clip)
    picture.paste(Image.new('RGB', picture.size, colour), (0, 0), layer)


def mix(a, b, t):
    return tuple(a[k] + (b[k] - a[k]) * t for k in range(3))


def slab(picture, outline):
    """A flat stone: warm where the light falls, cooler and darker towards the child, with long soft strokes."""
    area = mask(outline)
    box = area.getbbox()
    top, tone = min(y for _, y in outline), mix(LIT, COOL, rng.uniform(0.05, 0.85))
    y, x = np.mgrid[box[1]:box[3], box[0]:box[2]].astype(np.float32)
    down = np.clip((y / FINE - top * 0.4 - 40) / 230, 0, 1)[..., None] ** 1.25
    colour = np.array(tone, np.float32) * (1 - down * 0.62) + np.array(SHADE, np.float32) * down * 0.62
    layer = Image.fromarray(np.clip(colour, 0, 255).astype(np.uint8))
    strokes = Image.new('RGBA', layer.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(strokes)
    for _ in range(max(5, layer.width // 42)):
        cx, cy, long, thick = rng.uniform(0, layer.width), rng.uniform(0, layer.height), rng.uniform(70, 260) * FINE / 2, rng.uniform(3, 15) * FINE / 2
        turn, light = rng.normal(-0.10, 0.05), rng.random() < 0.55
        tint = tuple(round(v) for v in (mix(tone, RIM, 0.42) if light else mix(tone, SHADE, 0.42)))
        ends = [(cx + math.cos(turn) * t * long + math.sin(turn) * s * thick * (1 - t * t), cy + math.sin(turn) * t * long - math.cos(turn) * s * thick * (1 - t * t)) for s in (-0.5, 0.5) for t in np.linspace(-1, 1, 14) * s * 2]
        draw.polygon(ends, fill=(*tint, int(rng.uniform(60, 120))))
    layer = Image.alpha_composite(layer.convert('RGBA'), strokes.filter(ImageFilter.GaussianBlur(1.6 * FINE)))
    picture.paste(layer.convert('RGB'), box[:2], area.crop(box))
    return area


def draw():
    picture = Image.new('RGB', (W * FINE, H * FINE), SHADE)
    # where the slabs meet: the joints spread towards the child
    joints, x = [], -120.
    while x < W + 200:
        joints.append(x)
        x += rng.uniform(250, 520)
    ways = [wander((far, FAR + rng.uniform(-10, 10)), (far + (far - W / 2) * 0.13 + rng.uniform(-60, 60), H + 12), 5, 21) for far in joints]
    rims, whole = [], Image.new('L', picture.size, 0)
    for left, right in zip(ways, ways[1:]):
        far = wander(left[0], right[0], max(4, round((right[0][0] - left[0][0]) / 46)), 9)
        far = [(px, py - 7 * math.sin(math.pi * k / (len(far) - 1))) for k, (px, py) in enumerate(far)]  # a stone is a little higher in its middle
        rims.append(far)
        across = rng.random() < 0.6
        low = rng.uniform(0.45, 0.7)
        at = lambda way: (np.interp(low * 5, range(6), [p[0] for p in way]), np.interp(low * 5, range(6), [p[1] for p in way]))
        cut = wander(at(left), at(right), 7, 22) if across else None
        pieces = [far + right[1:] + left[:0:-1]] if not across else [far + [p for p in right[1:] if p[1] < cut[-1][1]] + cut[::-1] + [p for p in left[:0:-1] if p[1] < cut[0][1]],
                                                                    cut + [p for p in right if p[1] > cut[-1][1]] + [p for p in left[::-1] if p[1] > cut[0][1]]]
        for piece in pieces: whole.paste(255, (0, 0), slab(picture, piece))
        if cut:
            line(picture, [(px, py + 3.4) for px, py in cut], 4, RIM, 0.62)
            line(picture, cut, 4.4, INK)
        if rng.random() < 0.7:  # a crack that ends in the stone
            start = far[len(far) // 2]
            line(picture, wander(start, (start[0] + rng.uniform(-60, 60), start[1] + rng.uniform(45, 95)), 4, 9), 3, INK, 0.9)
    for way in ways:
        line(picture, [(px + 4, py + 1) for px, py in way], 4.6, RIM, 0.6)
        line(picture, [(px - 5, py) for px, py in way], 7, SHADE, 0.4)
        line(picture, way, 4.8, INK)
    for far in rims:
        line(picture, [(px, py + 5.5) for px, py in far], 8, RIM, 0.92, whole)
        line(picture, [(px, py + 0.8) for px, py in far], 4.2, INK, 1, whole)
    picture = picture.convert('RGBA')
    picture.putalpha(whole)
    picture = picture.resize((W, H), Image.LANCZOS)
    # moss along the far edge and here and there in the joints, a few pebbles, leaves and flowers
    patches = {name: moss(name) for name in MOSS}
    def lay(patch, x, y, larger, shade=0.42):
        patch = patch.resize((round(patch.width * larger), round(patch.height * larger)), Image.LANCZOS)
        layer = Image.new('RGBA', picture.size, (0, 0, 0, 0))
        layer.paste(patch, (round(x), round(y)))
        dark = Image.new('RGBA', picture.size, (*INK, 0))
        dark.putalpha(ImageChops.multiply(ImageChops.offset(layer.getchannel('A'), 3, 7).filter(ImageFilter.GaussianBlur(4)), picture.getchannel('A')).point(lambda a: round(a * shade)))
        picture.alpha_composite(dark)
        picture.alpha_composite(layer)
    x, k = 40., 0
    while x < W - 260:  # at the far edge the grass stands up over it
        patch, size = patches[('tuft', 'fringe', 'tuft')[k % 3]], rng.uniform(0.85, 1.5)
        patch = patch.resize((round(patch.width * rng.uniform(0.9, 1.35)), patch.height))
        lay(patch if rng.random() < 0.5 else patch.transpose(Image.FLIP_LEFT_RIGHT), x, FAR - patch.height * size * 0.36, size)
        x, k = x + rng.uniform(190, 560), k + 1
    for way in ways[1:-1:2]:
        spot = way[int(rng.integers(2, 4))]
        lay(patches['star' if rng.random() < 0.6 else 'fringe'], spot[0] - 70, min(spot[1] - 20, H - 70), rng.uniform(0.75, 1.05))
    for k in range(26):
        name = ('pebble', 'stone', 'leaf', 'flower', 'pebble')[k % 5]
        lay(thing(name), rng.uniform(20, W - 80), rng.uniform(FAR + 34, H - 44), rng.uniform(0.75, 1.05), 0)
    file = ART / 'base' / 'ledge.webp'
    picture.save(file, quality=84, method=6)
    print(picture.size, file.stat().st_size)


if __name__ == '__main__':
    draw()
