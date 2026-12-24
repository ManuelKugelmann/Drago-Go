"""The gaps in the wall of Zahlenpyramide, public/art/kit/gap.webp and gap-pick.webp: where a stone is missing one looks into the dark behind it.
Each has the outline of kit/brick.webp (cut-kit.py), so a stone fits into its gap. Run after cut-kit.py: python scripts/paint-gaps.py"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, shift

KIT = Path(__file__).resolve().parent.parent / 'public/art/kit'
RIM = 9  # px of the stone round the gap that is still seen
# the back of the gap, its rim, and how much light falls on the lower edge
GAPS = {'gap': ((74, 56, 52), (150, 124, 100), 0.5), 'gap-pick': ((112, 74, 40), (236, 184, 92), 0.9)}


def painted(stone, back, rim, light):
    alpha = stone[..., 3] / 255
    inside = distance_transform_edt(alpha > 0.5)
    grain = stone[..., :3].mean(axis=2)
    grain = (grain - gaussian_filter(grain, 14)) / 255  # the strokes of the stone without its light
    hole = np.clip((inside - RIM) / 2.5, 0, 1)
    # the upper and the left edge throw their shadow into it, the lower one catches the light
    shade = np.clip(1 - gaussian_filter(shift(hole, (17, 8), order=1), 9), 0, 1) * hole
    lit = np.clip(hole - shift(hole, (-7, -3), order=1), 0, 1)
    lit = gaussian_filter(lit, 2.2) * hole
    colour = np.array(back) * (1 + 0.9 * grain[..., None]) * (1 - 0.5 * shade[..., None]) + np.array(rim) * (light * lit)[..., None]
    edge = np.array(rim) * (1 + 1.2 * grain[..., None]) * np.clip(inside / 4, 0.35, 1)[..., None]  # a dark line outside, as the stones have
    colour = edge * (1 - hole[..., None]) + colour * hole[..., None]
    return Image.fromarray(np.dstack([np.clip(colour, 0, 255), stone[..., 3]]).astype('uint8'), 'RGBA')


if __name__ == '__main__':
    brick = np.asarray(Image.open(KIT / 'brick.webp').convert('RGBA')).astype(float)
    for name, look in GAPS.items():
        painted(brick, *look).save(KIT / f'{name}.webp', quality=90, method=6)
