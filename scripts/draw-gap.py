"""Puts together the spot sky dragons fly over: a deep gap between rocks, pale air at its bottom and a breeze out of it,
public/art/adventure/spot-gap.webp (192 x 192, seen at a slant like the other spots). Its rocks are the painted ones of the game.
The bridge of cloud that stays behind is drawn by draw-clouds.py.

Run by hand: python scripts/draw-gap.py
"""
import cv2
import numpy as np
from PIL import Image
from garden_things import ART, Sheet, box_of, load, round_at, stone

AIR = np.array((.74, .83, .88))
MIDDLE, WIDE, HIGH = (48, 52), 33, 23


def ragged(grow=0.0):
    """The edge of the gap: an oval that is not quite one."""
    rnd = np.random.default_rng(5); spots = round_at(0, 0, 1, 1, 26)
    return [(MIDDLE[0] + x * (WIDE + grow) * (1 + a), MIDDLE[1] + y * (HIGH + grow) * (1 + a)) for (x, y), a in zip(spots, rnd.uniform(-.07, .07, len(spots)))]


def breeze(sheet, x, y, long, wide):
    t = np.linspace(0, 1, 40); way = np.stack([x + long * t, y - 5 * np.sin(t * np.pi * 1.6) - 3 * t], 1)
    for i in range(0, 39, 1):  # thin at both ends
        sheet.contour(way[i:i + 2], (1, 1, 1), wide * (.25 + .75 * np.sin(np.pi * t[i])), closed=False, strength=.42 * np.sin(np.pi * t[i]) ** .5)


def gap():
    sheet = Sheet([0, 0, 96, 96], 6); hole = sheet.area(ragged()); inside = Sheet(sheet.box, sheet.fine)
    inside.lay(load('adventure/ground-cave-wall'), box_of(8, 22, 88, 82), dim=1.25)  # its far wall
    down = np.clip((np.mgrid[:sheet.high, :sheet.wide][0] / sheet.fine - 34) / 34, 0, 1).astype(np.float32)
    inside.fill(down ** .8, AIR, .92)  # the deeper, the paler
    far = hole * (1 - sheet.area([(x, y + 6) for x, y in ragged()])); inside.fill(cv2.GaussianBlur(far, (0, 0), 7), (.10, .09, .13), .75)
    sheet.over(inside.pre * hole[..., None])
    around = sorted([(x, y, i) for i, (x, y) in enumerate(ragged(4))], key=lambda one: one[1])
    for x, y, i in around:
        near = (y - MIDDLE[1]) / HIGH
        if i % 2 == 0 or near > -.2: sheet.put(stone(i * 5 + 1), x, y + 6 + near, wide=19 + 4 * near + i % 3 * 2, mirrored=i % 4 < 2)
    breeze(sheet, 22, 48, 44, 1.5); breeze(sheet, 36, 58, 38, 1.2); breeze(sheet, 30, 38, 28, .9)
    return (sheet.picture(2) * 255).round().astype(np.uint8)


Image.fromarray(gap()).save(ART / 'adventure/spot-gap.webp', quality=88, method=6)
