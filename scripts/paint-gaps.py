"""Places where something is missing, public/art/kit/: gap.webp and gap-pick.webp in the wall of Zahlenpyramide, where one looks into the dark behind it,
and dent.webp in the paper of Satz-Baumeister, where a word is to lie. Each has the outline of the thing that belongs there (cut-kit.py), so it fits. Run after cut-kit.py: python scripts/paint-gaps.py"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, shift

KIT = Path(__file__).resolve().parent.parent / 'public/art/kit'
RIM = 9  # px of the stone round the gap that is still seen
# what lies there, the back of the gap, its rim, how much light falls on the lower edge, and whether the rim is seen: pressed into paper there is none
GAPS = {'gap': ('brick', (122, 103, 88), (188, 166, 136), 0.4), 'gap-pick': ('brick', (142, 98, 56), (238, 192, 108), 0.8), 'dent': ('key', (222, 204, 168), (236, 222, 190), 0.12, False)}


def painted(stone, back, rim, light, rimmed=True):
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
    if not rimmed:
        soft = np.array(back) * (1 - 0.32 * shade[..., None]) + np.array(rim) * (light * lit)[..., None]
        return Image.fromarray(np.dstack([np.clip(soft, 0, 255), 255 * hole]).astype('uint8'), 'RGBA')
    colour = edge * (1 - hole[..., None]) + colour * hole[..., None]
    return Image.fromarray(np.dstack([np.clip(colour, 0, 255), stone[..., 3]]).astype('uint8'), 'RGBA')


if __name__ == '__main__':
    for name, (thing, *look) in GAPS.items():
        painted(np.asarray(Image.open(KIT / f'{thing}.webp').convert('RGBA')).astype(float), *look).save(KIT / f'{name}.webp', quality=90, method=6)
