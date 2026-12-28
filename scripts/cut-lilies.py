"""Small things for the strips between the lanes of the flight, each 128 px wide and standing at its lower edge.

  python scripts/cut-lilies.py      writes public/art/encounter/lily-pad.webp and lily-flower.webp (cut out of encounter-water.webp, before still-lake.py calmed its water) and
                                    public/art/adventure/snow-drift.webp (drawn: two low waves of snow)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi


ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
WIDE = 128
PAD, FLOWER = (448, 1256, 650, 1342), (92, 936, 236, 1050)  # where they lie in the painting


# their outlines, a third of a pixel fine, from the upper left corner of the box
PAD_LINE = [(25, 122), (40, 85), (90, 52), (170, 30), (250, 21), (330, 19), (420, 30), (500, 52), (555, 82), (582, 115), (575, 145), (540, 180), (505, 197), (470, 193), (425, 176), (418, 200),
            (380, 215), (330, 227), (280, 231), (200, 221), (130, 201), (70, 174), (35, 150)]
FLOWER_LINE = [(98, 240), (92, 230), (80, 190), (66, 118), (95, 140), (90, 84), (128, 110), (148, 76), (178, 104), (213, 62), (236, 96), (256, 70), (270, 104), (290, 96), (298, 132), (326, 110),
               (318, 162), (352, 160), (336, 196), (374, 194), (346, 244), (380, 258), (300, 276), (322, 332), (262, 312), (205, 288), (178, 300), (130, 300), (100, 284), (92, 262), (104, 252)]


def inside(line, size):
    """How much of every pixel lies inside the outline, its edge soft."""
    fine = Image.new('L', (size[0] * 3, size[1] * 3))
    ImageDraw.Draw(fine).polygon(line, fill=255)
    return np.asarray(fine.resize(size, Image.LANCZOS), float) / 255


def sheet(values, seen):
    picture = Image.fromarray((np.dstack([np.clip(values, 0, 1), seen]) * 255 + 0.5).astype(np.uint8))
    picture = picture.crop(picture.getchannel('A').point(lambda a: 255 * (a > 20)).getbbox())
    return picture.resize((WIDE, round(WIDE * picture.height / picture.width)), Image.LANCZOS)


def cut(box, line):
    picture = Image.open(ART / 'encounter-water.webp').convert('RGB').crop(box)
    return sheet(np.asarray(picture, float) / 255, inside(line, picture.size))


def drift():
    """Two low waves of snow, one behind the other: light on their backs, blue where they fall away, the foot lost in the ground."""
    fine = 4; wide, high = WIDE * fine, 38 * fine; y, x = np.indices((high, wide)).astype(float) / fine
    values, seen = np.zeros((high, wide, 3)), np.zeros((high, wide))
    for top, crest, left, right, foot in ((9, 46, 40, 66, 33), (18, 84, 58, 40, 37)):
        reach = np.where(x < crest, (crest - x) / left, (x - crest) / right); line = foot - (foot - top) * np.where(reach < 1, np.cos(np.clip(reach, 0, 1) * np.pi / 2) ** 1.6, 0)
        below = np.clip((y - line) / np.maximum(foot - line, 1), 0, 1); light = np.clip(1.02 - 0.75 * below - 0.5 * np.clip((x - crest) / right, 0, 1) - 0.2 * np.exp(-(y - line) / 1.2), 0, 1)
        light = 0.55 * light + 0.45 * np.round(light * 3) / 3; light = ndi.gaussian_filter(light, 1.2 * fine)[..., None]
        here = np.clip((y - line) * fine + 0.5, 0, 1) * np.clip((foot - y) / 7, 0, 1) * np.clip((1.02 - reach) / 0.12, 0, 1); values = values * (1 - here[..., None]) + (np.array((178, 200, 228)) * (1 - light) + np.array((250, 251, 251)) * light) / 255 * here[..., None]; seen = seen + here - seen * here
    return Image.fromarray((np.dstack([np.clip(values / np.maximum(seen, 1e-3)[..., None], 0, 1), seen]) * 255 + 0.5).astype(np.uint8)).resize((WIDE, 38), Image.LANCZOS)


if __name__ == '__main__':
    cut(PAD, PAD_LINE).save(ART / 'encounter' / 'lily-pad.webp', quality=90, method=6)
    cut(FLOWER, FLOWER_LINE).save(ART / 'encounter' / 'lily-flower.webp', quality=90, method=6)
    drift().save(ART / 'adventure' / 'snow-drift.webp', quality=90, method=6)
