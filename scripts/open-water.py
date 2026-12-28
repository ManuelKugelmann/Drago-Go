"""Snow stays off open water: in the shape pictures of the lake under the waterfall (public/art/deep/water*-shape.webp) the water looks at the child instead of up; what swims or stands in it keeps its form.

  python scripts/open-water.py [folder]      after shape-places.py; a second run only packs the pictures once more. It knows water by the bright turquoise it was painted in;
  since still-lake.py calmed the lake, that one levels the shape pictures itself
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

DEEP = Path(__file__).resolve().parent.parent / 'public/art/deep'
SHORE = {'water': 0.528, 'water-wide': 0.526}  # share of the height below which the lake lies
BARE = 0.65  # and so far down nothing swims on it: pale spots there are mirrored rock
FACES = 128, 140  # to the right, up: as good as straight at the child


def wet(picture):
    """How much of every spot is water: blue to green-blue; leaves are yellower, flowers and stones paler. 0..1"""
    hue, strong, _ = np.moveaxis(cv2.cvtColor(np.asarray(picture.convert('RGB'), np.float32) / 255, cv2.COLOR_RGB2HSV), 2, 0)
    there = ((hue > 164) & (hue < 215) & (strong > 0.22)).astype(np.uint8); there = cv2.morphologyEx(there, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); return cv2.GaussianBlur(there.astype(np.float32), (0, 0), 1.2)


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else DEEP
    for place, shore in SHORE.items():
        for layer in ('behind', 'near'):
            picture, shape = Image.open(DEEP / f'{place}-{layer}.webp'), np.asarray(Image.open(DEEP / f'{place}-{layer}-shape.webp').convert('RGB')).astype(np.float32); h, w = shape.shape[:2]
            down = (np.arange(h) / h)[:, None]; bare = np.clip((BARE - down) / 0.01, 0, 1) * (layer == 'behind'); share = np.maximum(cv2.resize(wet(picture), (w, h), interpolation=cv2.INTER_AREA), bare) * np.clip((down - shore) / 0.006, 0, 1)
            for k, way in enumerate(FACES): shape[..., k] = shape[..., k] * (1 - share) + way * share
            Image.fromarray(shape.round().clip(0, 255).astype(np.uint8)).save(folder / f'{place}-{layer}-shape.webp', quality=82, method=6); print(place, layer, f'{share.mean():.2f}')
