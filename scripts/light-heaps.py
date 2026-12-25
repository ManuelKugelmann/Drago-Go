"""How dark it is in the openings of the main cavern, so that the stones that shut them lie in the same light as the rock around them: python scripts/light-heaps.py [--sheet picture.png]
-> src/data/hollowShade.js

The painting of the cavern (public/art/deep/home.webp) already has its light: warm by the lanterns and where the sun falls in, cool and dim below. What the rock round about an opening looks
like at each of its four corners is measured there and compared with how bright the stones are painted (public/art/base/heap*.webp). The stones take the shade that lies between the two.
The wooden signs (src/data/hollowSigns.js) take the light that falls on the rock where they hang."""
import json
import re
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art'
SIDE = 1200                        # px of the painting that is measured
RING = (6, 46)                     # px around an opening: the rock there
WITHIN = .94                       # what lies inside gets so much of the light on the rock outside
BRIGHTER = {'ice': 1.38, 'fire': .95, 'water': .82, 'desert': 1.10, 'mountain': 1.08}  # stones that are of their own lighter or darker than the rock of the cavern
LEAST, MOST = .12, .74             # how much shade lies on them
CORNERS = ((0, 0), (1, 0), (0, 1), (1, 1))  # upper left, upper right, lower left, lower right


def grey(colour):
    return colour @ np.float32([.299, .587, .114])


hollow = json.loads(re.search(r'HOLLOW = (\{.*\});', (ROOT / 'src/data/hollow.js').read_text(encoding='utf-8'), re.S)[1])
named = re.search(r'HEAPS = \{(.*?)\}', (ROOT / 'src/data/heaps.js').read_text(encoding='utf-8'), re.S)[1]
heaps = {a or b: name for a, b, name in re.findall(r"(?:'([\w-]+)'|(\b\w+)): '(\w+)'", named)}
picture = np.asarray(Image.open(ART / f"deep/{hollow['picture']}.webp").convert('RGBA').resize((SIDE, SIDE), Image.LANCZOS), np.float32) / 255
colour, hole = picture[..., :3], (picture[..., 3] < .5).astype(np.uint8)
leaves = (colour[..., 1] > colour[..., 0] + .035) & (colour[..., 1] > colour[..., 2] + .06)
disc = lambda by: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * by + 1,) * 2)

shades = {}
for door, one in hollow['doors'].items():
    left, top, right, bottom = [round(share * SIDE) for share in one['box']]
    mine = np.zeros_like(hole)
    mine[top - 2:bottom + 3, left - 2:right + 3] = hole[top - 2:bottom + 3, left - 2:right + 3]
    ring = (cv2.dilate(mine, disc(RING[1])) > 0) & (cv2.dilate(mine, disc(RING[0])) == 0) & (hole == 0) & ~leaves
    ys, xs = np.nonzero(ring)
    around = colour[ys, xs]
    kind = heaps.get(door)
    stones = np.asarray(Image.open(ART / f"base/heap{f'-{kind}' if kind else ''}.webp").convert('RGBA'), np.float32) / 255
    bright = float(np.median(grey(stones[..., :3][stones[..., 3] > .9])))
    corners = []
    for right_, down in CORNERS:
        x, y = (right if right_ else left), (bottom if down else top)
        near = np.exp(-(((xs - x) / (right - left)) ** 2 + ((ys - y) / (bottom - top)) ** 2) * 3.2)
        rock = (around * near[:, None]).sum(0) / near.sum()
        wanted = float(grey(rock)) * WITHIN * BRIGHTER.get(kind, 1) * (.84 if not down else 1)  # the arch shades what lies under it
        dark = rock * .26
        much = np.clip((bright - wanted) / max(.05, bright - float(grey(dark))), LEAST, MOST)
        corners.append([*(round(float(part) * 255) for part in dark), round(float(much), 2)])
    shades[door] = corners

# how bright and in what colour the rock is round about the place of every sign, as what the sign is multiplied with
FULL = .66                         # as bright as this is the rock in full light
spots = {a or b: (float(u), float(v)) for a, b, u, v in re.findall(r"(?:'([\w-]+)'|(\b\w+)): \{ at: \[([\d.]+), ([\d.]+)\]", (ROOT / 'src/data/hollowSigns.js').read_text(encoding='utf-8'))}
falls = {}
for sign, (u, v) in spots.items():
    rows, columns = slice(max(0, round((v - .02) * SIDE)), round((v + .035) * SIDE)), slice(max(0, round((u - .05) * SIDE)), round((u + .05) * SIDE))
    rock = colour[rows, columns][(hole[rows, columns] == 0) & ~leaves[rows, columns]]
    rock = rock[grey(rock) > .22]  # without the drawn lines
    mean = np.median(rock, 0)
    much, hue = np.clip(float(grey(mean)) / FULL, .66, 1.06), mean / float(grey(mean))
    falls[sign] = [round(float(part), 2) for part in much * (1 + (hue - 1) * .45)]

lines = ',\n'.join(f"    {json.dumps(door) if '-' in door else door}: {json.dumps(corners)}".replace('"', "'") for door, corners in shades.items())
light = ',\n'.join(f"    {json.dumps(sign) if '-' in sign else sign}: {json.dumps(one)}".replace('"', "'") for sign, one in falls.items())
(ROOT / 'src/data/hollowShade.js').write_text(f"""// Made by scripts/light-heaps.py: the shade in the openings of the main cavern, measured in its painting, so that the stones lie in the same light as the rock around them.
// Upper left, upper right, lower left, lower right: [red, green, blue 0 .. 255, how much of it 0 .. 1].
export const SHADES = {{
{lines},
}};
// The light on the rock where the sign of a cavern hangs (hollowSigns.js): what its red, green and blue are multiplied with.
export const SIGN_LIGHT = {{
{light},
}};
""", encoding='utf-8', newline='\n')
for door, corners in shades.items():
    print(f'{door:14}', corners)
