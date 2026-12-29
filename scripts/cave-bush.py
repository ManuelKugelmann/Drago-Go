"""The berry bush below the earth, public/art/adventure/cave-bush{,-2,-3}.webp and cave-bush-empty{,-2,-3}.webp: the painted one of the island (berry-bush*), its leaves in the
cool shade of a cavern, its berries shining by themselves. What is a berry is where the full bush and the picked one differ. Run by hand: python scripts/cave-bush.py [folder]"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'adventure'
GLOW = np.float32([0.56, 0.89, 0.84])  # the light in the berries, as in the crystals of the caves


def to_lab(rgb): return cv2.cvtColor(np.clip(rgb, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
def to_rgb(lab): return cv2.cvtColor(lab.astype(np.float32), cv2.COLOR_LAB2RGB)


def read(name):
    whole = np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32) / 255
    return whole[..., :3], whole[..., 3]


def shade(rgb):
    """Leaves in little light: darker, the lit ones still well apart from the deep ones, in the dull green of the moss on the ground there (a -10, b 15 in Lab)."""
    lab = to_lab(rgb); light = lab[..., 0]
    lab[..., 0] = 1 + 56 * (light / 78) ** 1.35
    lab[..., 1] = lab[..., 1] * 0.45 - 2
    lab[..., 2] = lab[..., 2] * 0.56
    return np.clip(to_rgb(lab), 0, 1)


def soft(mask, wide): return cv2.GaussianBlur(mask, (0, 0), wide)


def save(rgb, seen, name):
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    Image.fromarray((np.dstack([np.clip(rgb, 0, 1), seen]) * 255 + 0.5).astype(np.uint8)).save(out / f'{name}.webp', quality=88, method=6)


for form in ('', '-2', '-3'):
    full, seen = read(f'berry-bush{form}'); bare, bare_seen = read(f'berry-bush-empty{form}')
    leaves = shade(bare); save(leaves, bare_seen, f'cave-bush-empty{form}')
    berry = np.clip((to_lab(full)[..., 1] - to_lab(bare)[..., 1] - 14) / 14, 0, 1) * (seen > 0.5)
    berry = soft(cv2.morphologyEx(berry, cv2.MORPH_CLOSE, np.ones((3, 3), np.float32)), 0.5)
    lit = to_lab(full)[..., 0:1] / 100  # its own round form: bright at the upper left, deep below
    fruit = np.clip(GLOW * (0.34 + 1.35 * lit) + np.clip(lit - 0.45, 0, 1) * 1.4, 0, 1)
    halo = np.clip(soft(berry, 3) * 1.2, 0, 1)[..., None] * 0.2  # light on the leaves round it
    around = leaves + (1 - leaves) * halo * GLOW * (0.35 + leaves)
    save(around * (1 - berry[..., None]) + fruit * berry[..., None], np.maximum(seen, bare_seen), f'cave-bush{form}')
