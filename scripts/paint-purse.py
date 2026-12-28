"""What is paid with and what measures the time, painted by code (public/art/things/).

  python scripts/paint-purse.py   -> coin, note .webp (without a colour of their own: src/games/coins.css gives them one), scoop-glass .webp (an hourglass)
Light from the upper left, thin brown lines, as the brass weights beside them have. No real money is copied: a plain disc, and a slip with a made-up gate at both ends; the page writes the number on.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'things'
FINE = 3  # painted so much larger
INK = np.array([58, 36, 24], np.float32)


def grid(wide, high):
    y, x = np.mgrid[0:high * FINE, 0:wide * FINE].astype(np.float32)
    return (x + 0.5) / FINE, (y + 0.5) / FINE


def noise(rng, shape, px):
    field = ndimage.gaussian_filter(rng.standard_normal(shape), px * FINE)
    return (field / np.abs(field).max()).astype(np.float32)


def save(name, paint, alpha):
    picture = np.dstack([paint * alpha[..., None], alpha * 255])  # shrunk with its edge weighed in, or a rim of the ground colour stays
    high, wide = alpha.shape
    small = np.stack([np.asarray(Image.fromarray(picture[..., n].astype(np.float32)).resize((wide // FINE, high // FINE), Image.LANCZOS)) for n in range(4)], -1)
    share = np.clip(small[..., 3:] / 255, 0, 1)
    small[..., :3] /= np.maximum(share, 1e-3)
    out = OUT / f'{name}.webp'
    Image.fromarray(np.clip(np.dstack([small[..., :3], share * 255]), 0, 255).astype(np.uint8)).save(out, quality=86, method=6)
    print(name, (wide // FINE, high // FINE), round(out.stat().st_size / 1024, 1), 'KB')


def lit(height, strength):
    """How much a surface of this height (px) turns to the light from the upper left, -1 to 1."""
    slope_y, slope_x = np.gradient(ndimage.gaussian_filter(height, 0.7 * FINE) * FINE)
    return np.clip((slope_x + slope_y * 1.3) * strength, -1, 1)


def shaded(paint, light, dark=0.55, bright=0.75):
    light = light[..., None]
    return np.where(light < 0, paint * (1 + dark * light), paint + (np.array([255, 252, 240]) - paint) * bright * light)


def coin(rng, size=200):
    x, y = grid(size, size)
    middle, radius = size / 2, size / 2 - 2
    away, turn = np.hypot(x - middle, y - middle), np.arctan2(y - middle, x - middle)
    edge = radius - away
    height = 5 * np.clip(edge / 5, 0, 1) - 3.4 * np.clip((edge - 12) / 4, 0, 1)  # a raised rim, the field a little deeper
    beads = np.hypot(((turn / (2 * np.pi) * 28) % 1 - 0.5) * 2 * np.pi * (radius - 21) / 28, edge - 21)
    height += 1.6 * np.clip(1 - beads / 4, 0, 1)
    height += 0.5 * noise(rng, x.shape, 4) + 0.25 * noise(rng, x.shape, 1.3)
    paint = np.ones((*x.shape, 3), np.float32) * 214
    paint *= (1 + 0.05 * np.round(noise(rng, x.shape, 12) * 3)[..., None] / 3) * (1 + 0.10 * ((middle - x) * 0.6 + (middle - y))[..., None] / size)
    sheen = np.exp(-(((x - middle) * 0.72 + (y - middle) * 0.72 + size * 0.17) / 13) ** 2) * (edge > 16)  # a soft stripe of light over the field
    paint = shaded(paint, lit(height, 0.62) + 0.22 * sheen)
    ink = np.clip(1 - (edge - 0.4) / 2.6, 0, 1)[..., None]
    ring = 0.32 * np.clip(1 - np.abs(edge - 13.5) / 1.6, 0, 1)[..., None]
    paint = paint * (1 - 0.85 * ink) + INK * 0.85 * ink
    paint = paint * (1 - ring) + INK * ring
    save('coin', paint, np.clip(edge + 0.5, 0, 1))


def note(rng, wide=264, high=144):
    x, y = grid(wide, high)
    wave = 1.6 * np.sin(x / wide * 5.2 + 0.6)  # it does not lie quite flat
    edge = np.minimum(np.minimum(x - 2, wide - 2 - x), np.minimum(y - 3.5 + wave, high - 3.5 - y - wave)) + 0.8 * noise(rng, x.shape, 7)
    paint = np.ones((*x.shape, 3), np.float32) * 226
    paint *= 1 + 0.035 * np.round(noise(rng, x.shape, 16) * 3)[..., None] / 3 + 0.02 * noise(rng, x.shape, 0.8)[..., None]
    paint *= 1 + 0.05 * np.cos(x / wide * 5.2 + 0.6)[..., None]
    lines = np.zeros_like(x)
    lines = np.maximum(lines, 0.5 * np.clip(1 - np.abs(edge - 11) / 1.1, 0, 1))
    lines = np.maximum(lines, 0.3 * np.clip(1 - np.abs(edge - 16) / 0.8, 0, 1))
    inside = edge > 16
    fine = np.abs(((y + 7 * np.sin(x / 17)) / 6.5) % 1 - 0.5) * 6.5  # fine waves on both sides, as on paper that is worth something
    sides = np.clip(np.abs(x - wide / 2) / (wide / 2) * 2.4 - 1.25, 0, 1)
    lines = np.maximum(lines, 0.34 * np.clip(1 - fine / 0.9, 0, 1) * sides * inside)
    wash = np.zeros_like(x)  # printed in flat tones: the ground darker towards both ends, on each a gate of stones, open to the light behind it
    wash = np.maximum(wash, 0.20 * np.clip(np.abs(x - wide / 2) / (wide / 2) * 2.2 - 0.9, 0, 1) * np.clip((edge - 16) / 1.5, 0, 1))
    for middle, half, foot, spring in ((45, 18, high - 25, 74), (wide - 41, 13, high - 25, 86)):
        above = y < spring
        far = np.where(above, np.hypot(x - middle, y - spring), np.abs(x - middle))
        wall, stands = half * 0.46, (y < foot)
        ring = np.clip(np.minimum(far - half, half + wall - far) + 0.5, 0, 1) * stands
        turn = np.where(above, np.arctan2(spring - y, x - middle) / np.pi * 9, (y - spring) / (half * 0.40))
        joint = np.clip(1 - np.abs(turn % 1 - 0.5) * 2 / 0.16, 0, 1) if half > 15 else np.clip(1 - np.abs(turn % 1 - 0.5) * 2 / 0.22, 0, 1)
        open_ = np.clip(half - far + 0.5, 0, 1) * stands
        wash = np.where(open_ > 0.5, 0.44 * np.clip((y - (spring - half)) / (foot - spring + half), 0, 1) ** 0.6 * 0.5 + 0.05, wash)
        wash = wash * (1 - ring) + ring * (0.34 + 0.16 * np.clip((x - middle) / half, -1, 1))
        lines = lines * (1 - np.maximum(ring, open_))
        rims = np.clip(1 - np.minimum(np.abs(far - half), np.abs(far - half - wall)) / 0.9, 0, 1) * stands
        lines = np.maximum(lines, np.maximum(0.62 * rims, 0.5 * joint * ring))
        lines = np.maximum(lines, 0.6 * np.clip(1 - np.abs(y - foot) / 1.0, 0, 1) * (np.abs(x - middle) < half + wall + 5))
    wash *= 1 + 0.25 * noise(rng, x.shape, 5)
    paint = paint * (1 - wash[..., None]) + (INK * 0.55 + 60) * wash[..., None]
    paint = paint * (1 - lines[..., None]) + INK * lines[..., None]
    ink = np.clip(1 - (edge - 0.4) / 2.2, 0, 1)[..., None]
    paint = paint * (1 - 0.8 * ink) + INK * 0.8 * ink
    save('note', paint, np.clip(edge + 0.5, 0, 1))


def hourglass(rng, wide=112, high=196):
    x, y = grid(wide, high)
    middle, neck = wide / 2, high / 2
    paint, alpha = np.zeros((*x.shape, 3), np.float32), np.zeros_like(x)

    def lay(colour, inside, light, opaque=1.0, line=1.7, ink=0.88):
        """One part over what is there. inside: px to its edge."""
        nonlocal paint, alpha
        share = np.clip(inside + 0.5, 0, 1) * opaque
        part = shaded(np.ones((*x.shape, 3), np.float32) * np.array(colour, np.float32), light)
        rim = np.clip(1 - (inside - 0.2) / line, 0, 1) * (inside > -0.5) * ink
        part, share = part * (1 - rim[..., None]) + INK * rim[..., None], np.maximum(share, np.clip(inside + 0.5, 0, 1) * rim)
        whole = share + alpha * (1 - share)
        paint = (part * share[..., None] + paint * (alpha * (1 - share))[..., None]) / np.maximum(whole, 1e-3)[..., None]
        alpha = whole

    def box(left, top, right, bottom, corner):
        dx, dy = np.abs(x - (left + right) / 2) - (right - left) / 2 + corner, np.abs(y - (top + bottom) / 2) - (bottom - top) / 2 + corner
        return corner - np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - np.minimum(np.maximum(dx, dy), 0)

    grain = 0.10 * noise(rng, x.shape, 5) + 0.08 * np.sin(x * 0.9 + 3 * noise(rng, x.shape, 14))
    turned = lambda left, right: np.interp((x - left) / (right - left), [0, 0.22, 0.45, 1], [-0.1, 0.34, 0.02, -0.72])  # light over something round that stands upright
    far = np.abs(y - neck) / (neck - 20)
    round_ = 4.5 + 34.5 * np.sin(np.pi / 2 * np.minimum(1, far / 0.66)) ** 1.5 * (1 - 0.10 * np.clip((far - 0.66) / 0.34, 0, 1) ** 2)
    glass = np.minimum(round_ - np.abs(x - middle), neck - 18 - np.abs(y - neck))
    for side in (13, wide - 13):  # the two posts behind the glass
        lay((150, 98, 58), np.minimum(3.6 + 1.5 * np.cos((y - neck) / 11) ** 8 - np.abs(x - side), neck - 14 - np.abs(y - neck)), turned(side - 5, side + 5) + grain)
    lay((206, 226, 226), glass, np.zeros_like(x), 0.62, 1.5, 0.75)
    sand = 0.13 * noise(rng, x.shape, 0.7) + turned(middle - 38, middle + 38) * 0.8
    lay((222, 178, 104), np.minimum(np.minimum(glass - 3.2, y - (neck - 36) - 3 * np.cos((x - middle) / 13)), neck + 3 - y), sand, 1, 1.0, 0.45)  # what is still above
    lay((222, 178, 104), np.minimum(1.1 - np.abs(x - middle), np.minimum(y - neck, neck + 62 - y)), sand * 0, 1, 0.5, 0.2)  # what runs
    lay((222, 178, 104), np.minimum(glass - 3.2, y - (neck + 47) - np.abs(x - middle) * 0.52), sand, 1, 1.0, 0.45)  # and the heap below
    gleam = np.clip(1 - np.abs((x - middle) / np.maximum(round_, 1) + 0.62) / 0.11, 0, 1) * np.clip((glass - 3) / 3, 0, 1) * np.clip((far - 0.3) * 6, 0, 1) * np.clip((0.88 - far) * 9, 0, 1)
    paint = paint + (255 - paint) * (0.8 * gleam)[..., None]
    for top, bottom in ((3, 13), (13, 21), (high - 21, high - 13), (high - 13, high - 3)):
        out = 3 if top == 3 or bottom == high - 3 else 9
        lay((176, 118, 70), box(out, top, wide - out, bottom, 3.6), turned(0, wide) * 0.8 + grain + np.clip((top + 3 - y) / 5, 0, 0.3))
    save('scoop-glass', paint, alpha)


if __name__ == '__main__':
    coin(np.random.default_rng(5))
    note(np.random.default_rng(8))
    hourglass(np.random.default_rng(13))
