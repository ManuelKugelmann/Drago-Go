"""The hill of the start screen in the other seasons: public/art/deep/start-<season>[-dusk|-night]-{near,behind}.webp. The paintings (local image model) are the painting of the same hour in summer, repainted without
moving anything in it, so the hill is cut out along the same edge, and the relief of that hour fits (src/data/hills.js: relief).

  python scripts/dress-hill.py <folder with season-<season>[-<hour>][-behind]-<seed>.png> <season>=<seed> ...
  python scripts/dress-hill.py <folder with ways-winter-<seed>.png, ways-wide-winter-<seed>.png> ways=<seed>    the ways to the market in snow, on the relief of summer (src/data/ways.js)
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

DEEP, FOLDER = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'deep', Path(sys.argv[1])
SHADED, SNOW = 1.25, np.float32([0.95, 0.965, 0.985])  # snow of the ways: a little more shade, and not as white as paper
AROUND, SOFT = 61, 4  # px: so far around the hill the valley comes out of the picture without it; the seam

for one in sys.argv[2:]:
    season, seed = one.split('=')
    if season == 'ways':
        for name in ('ways-winter', 'ways-wide-winter'):
            snow = np.asarray(Image.open(FOLDER / f'{name}-{seed}.png').convert('RGB')).astype(np.float32) / 255
            Image.fromarray((255 * snow ** SHADED * SNOW).astype(np.uint8)).save(DEEP / f'{name}-behind.webp', quality=80, method=6)
            print(name, (DEEP / f'{name}-behind.webp').stat().st_size // 1024, 'KB')
        continue
    for hour in ('', '-dusk', '-night'):
        painting, bare = [cv2.imread(str(FOLDER / f'season-{season}{hour}{part}-{seed}.png')) for part in ('', '-behind')]
        if painting is None or bare is None: print(season + hour, 'not painted yet'); continue
        hill = np.array(Image.open(DEEP / f'start{hour}-near.webp'))[..., 3]
        wide = cv2.dilate((hill > 20).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (AROUND, AROUND))).astype(np.float32)
        over = cv2.GaussianBlur(wide, (0, 0), SOFT)[..., None]
        behind = (painting * (1 - over) + bare * over).clip(0, 255).astype(np.uint8)
        near = np.dstack([cv2.cvtColor(painting, cv2.COLOR_BGR2RGB), hill]); near[:int(np.argmax(hill.max(1) > 0)), :, :3] = 0
        name = f'start-{season}{hour}'
        Image.fromarray(behind[..., ::-1]).save(DEEP / f'{name}-behind.webp', quality=82, method=6)
        Image.fromarray(near, 'RGBA').save(DEEP / f'{name}-near.webp', quality=80, method=6, alpha_quality=90)
        print(name, *[(DEEP / f'{name}-{part}.webp').stat().st_size // 1024 for part in ('behind', 'near')], 'KB')
