"""A second and third picture of things of which many stand side by side in the adventure levels, out of the paintings we have.

  python scripts/more-of-a-kind.py    writes public/art/adventure/snow-fir-2.webp and snow-fir-3.webp (the map's spruce and fir with snow on them),
                                      cave-stalagmite-2.webp (another group) and desert-palm-2.webp (leaning)
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
SIZE = 384
WHITE, SHADE = np.array([0.985, -0.002, -0.004]), np.array([0.83, -0.014, -0.042])  # OKLab: snow in the light and turned away
# the tiers of the two trees: upper and lower end of the snow in the middle, half its width at the lower end (shares of the picture)
SPRUCE = [(0.0, 0.135, 0.1), (0.13, 0.245, 0.2), (0.25, 0.375, 0.28), (0.375, 0.5, 0.34), (0.5, 0.63, 0.38)]
FIR = [(0.0, 0.14, 0.11), (0.14, 0.27, 0.18), (0.27, 0.4, 0.25), (0.4, 0.53, 0.3), (0.53, 0.68, 0.34)]


def read(name):
    return np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA'), float) / 255


def save(values, name):
    Image.fromarray((np.clip(values, 0, 1) * 255 + 0.5).astype(np.uint8)).save(ART / 'adventure' / f'{name}.webp', quality=90, method=6)


def snowed(values, tiers, middle, seed):
    """Snow on every tier: thick at its top, in tongues towards the tips, the needles below stay green."""
    size = values.shape[0]
    lab, seen = to_lab(values[..., :3]), values[..., 3]
    down, across = np.mgrid[:size, :size] / size
    aside, chance = across - middle, np.random.default_rng(seed)
    grain = ndi.gaussian_filter(lab[..., 0], 1.2) - ndi.gaussian_filter(lab[..., 0], 9)
    snow, deep = np.zeros((size, size)), np.zeros((size, size))
    for number, (top, low, half) in enumerate(tiers):
        tongues = np.interp(across[0], np.linspace(middle - half, middle + half, 9 if number else 5), chance.uniform(0.5, 1.02, 9 if number else 5))
        rough = np.interp(across[0], np.linspace(0, 1, 40), chance.uniform(-0.016, 0.016, 40))
        share = (down - top - 0.16 * np.abs(aside) - rough) / (low - top)  # the tiers hang down at their sides
        here = np.clip((tongues[None, :] - share + grain * 3) * 9, 0, 1) * np.clip(share * 14 + (number == 0) * 9, 0, 1) * np.clip((half * np.clip(share + 0.55, 0, 1) - np.abs(aside)) * 60, 0, 1)
        deep, snow = np.where(here > 0.4, share, deep), np.maximum(snow, here)
    snow = ndi.gaussian_filter(snow, 0.7)
    lab[..., 1:] = lab[..., 1:] * 0.75 + [-0.004, -0.006]
    lab[..., 0] *= 1 - 0.3 * np.clip(ndi.gaussian_filter(np.roll(snow, 5, 0), 2.5) - snow, 0, 1)
    turned = np.clip(0.75 * np.clip(deep, 0, 1) ** 1.5 + 1.6 * np.clip(aside, 0, 0.3), 0, 1)
    white = WHITE + (SHADE - WHITE) * ndi.gaussian_filter(turned, 1.5)[..., None]
    white[..., 0] += np.clip(grain, -0.1, 0.1) * 0.4
    return np.dstack([to_rgb(lab + (white - lab) * snow[..., None]), seen])


def moved(values, at_down, at_across):
    """The picture with every point fetched from somewhere else, without dark seams at its edge."""
    whole = values.copy()
    whole[..., :3] *= values[..., 3:]
    out = np.dstack([ndi.map_coordinates(whole[..., k], [at_down, at_across], order=1) for k in range(4)])
    out[..., :3] /= np.maximum(out[..., 3:], 1e-4)
    return out


def leaning_palm(values):
    down, across = np.mgrid[:SIZE, :SIZE].astype(float)
    rise = np.clip((0.97 * SIZE - down) / SIZE, 0, 1)
    middle = 0.44 * SIZE + 0.24 * SIZE * rise ** 1.6
    return moved(values, down + (across - middle) * 0.2 * np.clip(rise * 2, 0, 1), 0.5 * SIZE + (across - middle) * 1.12)


def other_stones(values):
    """Every spire of another height, and the group the other way round."""
    down, across = np.mgrid[:SIZE, :SIZE].astype(float)
    tall = ndi.gaussian_filter1d(np.interp(np.arange(SIZE) / SIZE, [0.0, 0.17, 0.24, 0.34, 0.42, 0.53, 0.64, 0.74, 0.8, 1.0], [1.0, 1.35, 1.0, 0.6, 1.0, 1.28, 1.0, 0.66, 0.9, 1.2]), 6)
    foot = 0.97 * SIZE
    return moved(values, foot - (foot - down) / np.where(down < foot, tall[None, :], 1), across)[:, ::-1]


if __name__ == '__main__':
    save(snowed(read('sprites/tree-spruce'), SPRUCE, 0.5, 4), 'snow-fir-2')
    save(snowed(read('sprites/tree-fir'), FIR, 0.5, 9), 'snow-fir-3')
    save(leaning_palm(read('adventure/desert-palm')), 'desert-palm-2')
    save(other_stones(read('adventure/cave-stalagmite')), 'cave-stalagmite-2')
