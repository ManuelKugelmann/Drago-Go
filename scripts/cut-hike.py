"""The signs of the hiking map (src/games/hike/) out of paintings on a plain grey ground: public/art/hike/*.webp, and the game's toy.

  python scripts/cut-hike.py <folder with hike-mill.png, hike-bridge.png, ...>
"""
import sys
from pathlib import Path
from cut_grey import box_of, cut, save

FOLDER, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public' / 'art' / 'hike'
SIZE = 128  # points of the longer side: twice what is seen on a sharp phone

for path in sorted(FOLDER.glob('hike-*.png')):
    name = path.stem.removeprefix('hike-')
    if name not in ('paper', 'rose', 'hills', 'firs', 'leafy'): save(box_of(cut(path, hue=4.5)), SIZE, OUT / f'{name}.webp')

# the toy: the map itself, small and a little rolled up, with a way from the mill to the tower
import cv2
import numpy as np
from PIL import Image, ImageDraw
ART = OUT.parent
sheet = Image.open(ART / 'boards/sheet.webp').convert('RGBA').resize((520, 400), Image.LANCZOS)
pen = ImageDraw.Draw(sheet)
way = [(110 + 300 * t, 300 - 150 * t - 46 * np.sin(t * 6)) for t in np.linspace(0, 1, 61)]
for i in range(0, 60, 6): pen.line(way[i:i + 5], fill=(147, 67, 43, 255), width=13)
for name, middle, size in (('mill', (118, 190), 150), ('tower', (424, 118), 190), ('../sprites/tree-afar-fir', (290, 300), 110), ('oak', (236, 104), 120)):
    sign = Image.open(OUT / f'{name}.webp').convert('RGBA'); sign.thumbnail((size, size)); sign = sign.resize((round(sign.width * size / max(sign.size)), round(sign.height * size / max(sign.size))), Image.LANCZOS)
    sheet.alpha_composite(sign, (middle[0] - sign.width // 2, middle[1] - sign.height // 2))
points = np.asarray(sheet).astype(np.float32); points[..., :3] *= points[..., 3:] / 255
to = np.float32([[70, 70], [450, 40], [500, 330], [20, 350]])
lying = cv2.warpPerspective(points, cv2.getPerspectiveTransform(np.float32([[0, 0], [520, 0], [520, 400], [0, 400]]), to), (520, 400), flags=cv2.INTER_AREA)
lying[..., :3] /= np.maximum(lying[..., 3:] / 255, 1 / 255)
save(box_of(lying), 200, ART / 'things/toy-hike.webp')
