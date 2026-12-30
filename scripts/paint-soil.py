"""The earth of the farm as two sheets that go on over all their edges, so every bed and path shows another piece: public/art/farm/soil.webp is dug in ridges, soil-hard.webp is not dug yet, or
trodden. Drawn by code: every clod has its own slant and lies in the light from the upper left.

  python scripts/paint-soil.py
"""
import cv2
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

from joinery import ART

WIDE, HIGH, FINE = 1024, 256, 2          # px of a sheet; it is painted twice as large
UNIT = (320 * FINE, 183 * FINE)          # px of one unit of the farm across and down, where it lies flat: the child looks at it from low down
RIDGES = 4                               # as in src/farm/bed.js
SUN = np.array((-0.55, -0.42, 0.72)) / np.linalg.norm((-0.55, -0.42, 0.72))
TONES = np.array(((92, 68, 54), (118, 88, 66), (146, 111, 82), (172, 134, 99), (200, 163, 121)), np.float32)  # from the furrow to the light
INK = np.array((78, 56, 46), np.float32)


def sheet(wide, high, unit=UNIT):
    """From now on a sheet of this many px is painted; unit: px of one unit across and down."""
    global W, H, X, Y, UNIT
    W, H, UNIT = wide * FINE, high * FINE, unit
    Y, X = np.mgrid[0:H, 0:W].astype(np.float32)


sheet(WIDE, HIGH)

step = lambda low, high, value: (lambda t: t * t * (3 - 2 * t))(np.clip((value - low) / (high - low), 0, 1))
mix = lambda a, b, share: a * (1 - share[..., None]) + b * share[..., None]


def soft(field, across, down=None):
    """Blurred by so many px, over the edges too."""
    fall = lambda count, px, waves: np.exp(-2 * (np.pi * px * waves(count)) ** 2)
    return np.fft.irfft2(np.fft.rfft2(field) * fall(H, down or across, np.fft.fftfreq)[:, None] * fall(W, across, np.fft.rfftfreq), (H, W)).astype(np.float32)


def drift(seed, across, down):
    """Soft patches, about -1 .. 1."""
    field = soft(np.random.default_rng(seed).standard_normal((H, W)), across, down)
    return field / (field.std() * 2)


def clods(seed, size, keep, wobble, close=False):
    """Lumps about `size` units across. keep(x, y): how likely one lies there; close: they fill the ground, only cracks between them. -> its slant (x, y), how high each point of it is 0..1, which one it is, how near its rim 0..1"""
    rng = np.random.default_rng(seed)
    many = round(4.2 * (W / UNIT[0]) * (H / UNIT[1]) / size ** 2)
    spots = np.stack([rng.uniform(0, W, many), rng.uniform(0, H, many)], 1)
    chosen, n = np.empty_like(spots), 0
    for spot in spots:  # none lies in another one
        if rng.random() > keep(*spot): continue
        near = (chosen[:n] - spot + (W / 2, H / 2)) % (W, H) - (W / 2, H / 2)
        if not n or np.min(np.hypot(near[:, 0] / UNIT[0], near[:, 1] / UNIT[1])) > size * 0.78: chosen[n] = spot; n += 1
    spots = chosen[:n]
    all_ = np.concatenate([spots + (x, y) for x in (-W, 0, W) for y in (-H, 0, H)]) / UNIT
    at = np.stack([(X + wobble[0]) / UNIT[0], (Y + wobble[1]) / UNIT[1]], -1)
    far, which = cKDTree(all_).query(at.reshape(-1, 2), k=2, workers=4)
    far, which = far.reshape(H, W, 2), which.reshape(H, W, 2)[..., 0]
    radius = (size * rng.uniform(0.42, 0.72, len(spots)))[which % len(spots)]
    inside = (far[..., 1] - far[..., 0]) / size * 2.4
    if not close: inside = np.minimum(inside, (radius - far[..., 0]) / size * 3.4)
    away = at - all_[which]
    slant = rng.normal(0, 0.34, (len(spots), 2))[which % len(spots)]
    return away / size * 1.25 + slant, np.clip(inside, 0, 1), which % len(spots), len(spots), rng


def lit(across, down):
    """How much light falls on a face that leans to the right and down the picture by so much."""
    return np.clip((SUN[2] + across * SUN[0] + down * SUN[1]) / np.sqrt(1 + across ** 2 + down ** 2), 0, 1.4)


def toned(light):
    """Five tones that run into one another only a little, as with a wide brush."""
    at = np.clip(light, 0, 1) * (len(TONES) - 1)
    low = np.floor(at).astype(int).clip(0, len(TONES) - 2)
    return mix(TONES[low], TONES[low + 1], step(0.22, 0.78, at - low))


def dug():
    sway = drift(3, 150, 60) * 0.05 + drift(4, 46, 30) * 0.018
    across = (Y / H + sway) * RIDGES
    ridge = 0.5 - 0.5 * np.cos(across * 2 * np.pi)                      # 0 in the furrow, 1 on the ridge
    slope = np.sin(across * 2 * np.pi) * 0.62                           # how it rises down the picture: its far side lies in the light
    strokes = drift(5, 60, 5) * 0.09 + drift(6, 20, 3) * 0.05 + drift(7, 170, 40) * 0.08
    light = 0.24 + 0.5 * lit(np.zeros_like(slope), -slope) * (0.45 + 0.55 * ridge) + strokes
    colour, line = toned(light), np.zeros((H, W), np.float32)
    wobble = drift(8, 9, 7) * 10, drift(9, 9, 7) * 7
    on_ridge = lambda x, y: (0.12 + 0.88 * ridge[int(y) % H, int(x) % W]) ** 1.5
    for seed, size, keep in ((21, 0.075, lambda x, y: 0.8), (22, 0.15, on_ridge)):
        (sx, sy), inside, which, many, rng = (lambda s, *rest: ((s[..., 0], s[..., 1]), *rest))(*clods(seed, size, keep, wobble))
        own = rng.normal(0, 0.05, many)[which]
        shine = 0.2 + 0.62 * lit(sx * 0.95, sy * 0.95 - slope * 0.5) * (0.62 + 0.38 * ridge) + own + strokes * 0.6
        body = step(0.1, 0.24, inside)
        cast = np.roll(np.roll(soft(body, 3), round(size * 60), 1), round(size * 46), 0) * (1 - body)  # its shade, to the lower right
        colour = mix(colour, TONES[0], cast * 0.52)
        colour = mix(colour, toned(shine), body)
        rim = body * (1 - step(0.2, 0.44, inside)) * step(0.05, 0.8, (sx + sy) * 0.8)                  # drawn only on the side away from the light
        line = np.maximum(line * (1 - body), rim * (0.8 if size > 0.1 else 0.4))
    colour = mix(colour, INK, line * 0.72)
    colour = mix(colour, TONES[0], step(0.35, 1, 1 - ridge) * 0.4)                                       # deep down in the furrow
    return mix(colour, TONES[4], step(0.6, 1, ridge) * step(0.1, 0.5, slope) * 0.22)                    # and light along the ridge


def undug():
    wobble = drift(31, 14, 8) * 22, drift(32, 14, 8) * 12
    (slant, inside, which, many, rng) = clods(33, 0.34, lambda x, y: 1, wobble)
    strokes = drift(35, 70, 7) * 0.09 + drift(36, 18, 4) * 0.05 + drift(37, 190, 60) * 0.09
    light = 0.48 + strokes + rng.normal(0, 0.035, many)[which] + 0.1 * lit(slant[..., 0] * 0.4, slant[..., 1] * 0.4) - 0.06
    colour = toned(light)
    crack = (1 - step(0.02, 0.075, inside)) * step(-0.5, 0.5, drift(38, 60, 30))
    colour = mix(colour, INK, crack * 0.6)
    colour = mix(colour, TONES[4], np.roll(np.roll(crack, 3, 1), 3, 0) * (1 - crack) * 0.3)
    (slant, inside, which, many, rng) = clods(39, 0.09, lambda x, y: 0.16, (wobble[0] * 0.4, wobble[1] * 0.4))          # a few stones and lumps
    body = step(0.1, 0.24, inside)
    colour = mix(colour, TONES[0], np.roll(np.roll(soft(body, 3), 6, 1), 5, 0) * (1 - body) * 0.45)
    colour = mix(colour, toned(0.14 + 0.66 * lit(slant[..., 0], slant[..., 1])) * (1.0, 1.02, 1.08), body)
    return colour


if __name__ == '__main__':
    for name, painted in (('soil', dug()), ('soil-hard', undug())):
        small = cv2.resize(painted.clip(0, 255).astype(np.uint8), (WIDE, HIGH), interpolation=cv2.INTER_AREA)
        Image.fromarray(small).save(ART / f'farm/{name}.webp', quality=78, method=6)
        print(name, (ART / f'farm/{name}.webp').stat().st_size // 1000, 'KB')
