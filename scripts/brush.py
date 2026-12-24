"""A brush for pictures painted by code: solid shapes lit from the upper left with soft patches, lines, glazes. The line round
a shape is thin and a deep tone of its own colour, never black.

Used by cut-things.py and cut-kit.py.
"""
import math
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

INK = (58, 36, 24)
FINE = 4  # shapes are cut so much larger, then made smaller for soft edges


def edge(colour):
    """The tone of the line round a shape of this colour."""
    return tuple(round(c * 0.42 + d * 0.58) for c, d in zip(colour, (43, 20, 32)))


class Canvas:
    def __init__(self, width, height, seed):
        self.width, self.height = width, height
        self.rng = np.random.default_rng(seed)
        self.picture = Image.new('RGBA', (width, height), (0, 0, 0, 0))

    def cloudy(self, cells):
        total = np.zeros((self.height, self.width), np.float32)
        for step, share in ((cells, 0.6), (cells * 3, 0.4)):
            small = Image.fromarray(self.rng.random((step, step)).astype(np.float32))
            total += (np.asarray(small.resize((self.width, self.height), Image.BICUBIC)) - 0.5) * 2 * share
        return total[..., None]

    def mask(self, points, width=0):
        big = Image.new('L', (self.width * FINE, self.height * FINE), 0)
        flat = [(x * FINE, y * FINE) for x, y in points]
        if width:
            ImageDraw.Draw(big).line(flat, fill=255, width=round(width * FINE), joint='curve')
            for x, y in (flat[0], flat[-1]):
                r = width * FINE / 2
                ImageDraw.Draw(big).ellipse((x - r, y - r, x + r, y + r), fill=255)
        else:
            ImageDraw.Draw(big).polygon(flat, fill=255)
        return big.resize((self.width, self.height), Image.LANCZOS)

    def solid(self, points, colour, round_=0.5, patches=0.06, ink=4, shine=0.0):
        """round_: how strongly it curves away from the light. ink: weight of the line round it. shine: a light spot, upper left."""
        inside = self.mask(points)
        soft = max(6, min(self.width, self.height) * 0.09)
        depth = np.asarray(inside.filter(ImageFilter.GaussianBlur(soft)), np.float32) / 255
        push = round(soft * 0.8)
        lit = np.asarray(ImageChops.offset(inside, push, push).filter(ImageFilter.GaussianBlur(soft)), np.float32) / 255
        dark = np.asarray(ImageChops.offset(inside, -push, -push).filter(ImageFilter.GaussianBlur(soft)), np.float32) / 255
        side = (dark - lit)[..., None]  # > 0 towards the upper left
        tone = 1 + side * round_ + (depth[..., None] - 0.9) * round_ * 0.3 + self.cloudy(5) * patches
        base = np.array(colour, np.float32)
        sunny = np.clip(side * 4 + 0.5, 0, 1)  # warm in the light, cool in the shade
        warm = np.array([1.02, 1.0, 0.94]) * sunny + np.array([0.97, 0.96, 1.04]) * (1 - sunny)
        area = np.clip(base * tone * warm, 0, 255)
        if shine:
            box = inside.getbbox()
            y, x = np.mgrid[0:self.height, 0:self.width]
            cx, cy = box[0] + (box[2] - box[0]) * 0.34, box[1] + (box[3] - box[1]) * 0.3
            r = (box[2] - box[0]) * 0.16
            spot = np.clip(1.5 - ((x - cx) ** 2 + (y - cy) ** 2) / r ** 2, 0, 1)[..., None]
            area = area + (255 - area) * spot * shine
        layer = Image.fromarray(area.astype(np.uint8)).convert('RGBA')
        layer.putalpha(inside)
        self.picture.alpha_composite(layer)
        if ink:
            self.line(list(points) + [points[0], points[1]], max(1.2, ink * 0.42), edge(colour))

    def bar(self, points, width, colour):
        """A round bar with a thin line on both sides, and light along it."""
        self.line(points, width + 3.4, edge(colour))
        self.line(points, width, colour)
        self.line([(x - width * 0.16, y - width * 0.16) for x, y in points], width * 0.3, tuple(min(255, round(c * 1.35)) for c in colour), 0.7)

    def line(self, points, width, colour=INK, strength=1.0):
        """A line that swells and thins."""
        total = Image.new('L', (self.width, self.height), 0)
        for part in range(2):  # a second, thinner stroke a little beside the first
            shift = self.rng.normal(0, 0.35, 2)
            total = ImageChops.lighter(total, self.mask([(x + shift[0], y + shift[1]) for x, y in points], width * (1 - part * 0.35)))
        layer = Image.new('RGBA', (self.width, self.height), (*colour, 0))
        layer.putalpha(total.point(lambda a: round(a * strength)))
        self.picture.alpha_composite(layer)

    def glaze(self, points, colour, strength, blur=3):
        """A soft see-through patch, only where something is painted already."""
        area = self.mask(points).filter(ImageFilter.GaussianBlur(blur)).point(lambda a: round(a * strength))
        layer = Image.new('RGBA', (self.width, self.height), (*colour, 0))
        layer.putalpha(ImageChops.multiply(area, self.picture.getchannel('A')))
        self.picture.alpha_composite(layer)


def oval(cx, cy, rx, ry, start=0, end=360, steps=48):
    return [(cx + math.cos(math.radians(start + (end - start) * k / steps)) * rx, cy + math.sin(math.radians(start + (end - start) * k / steps)) * ry) for k in range(steps + 1)]


def curve(*points, steps=10):
    """A smooth line through the points."""
    padded = [points[0], *points, points[-1]]
    out = []
    for a, b, c, d in zip(padded, padded[1:], padded[2:], padded[3:]):
        for k in range(steps):
            t = k / steps
            out.append(tuple(0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in (0, 1)))
    return [*out, points[-1]]


def berry(canvas, x, y, r):
    canvas.solid(oval(x, y, r, r), (214, 48, 96), 0.7, 0.05, max(2.5, r * 0.16), 0.75)
