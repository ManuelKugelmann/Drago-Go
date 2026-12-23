"""Cuts the open school bag (scripts/school/bag.webp, painted by FLUX.2 klein 4B on our own computer) into its back and its front.

  python scripts/cut-bag.py   -> public/art/school/bag.webp (the whole bag) and bag-front.webp (its front wall), both 300 x 380
Lay the front exactly over the whole bag; what stands between the two looks out of it. The front begins at 31 % of the height.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'public' / 'art' / 'school'
RIM = 341  # px of the painting (1024 high): the upper edge of the front wall, below its line

paint = np.asarray(Image.open(HERE / 'school' / 'bag.webp').convert('RGB'), np.float32)
spread, bright = paint.max(2) - paint.min(2), paint.mean(2)
pale = (bright > 128) & (spread < 34)  # the white ground and the grey shadow on it
label, _ = ndimage.label(pale)
sides = np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]])
ground = np.isin(label, np.unique(sides[sides > 0]))
whole = ndimage.binary_opening(~ground, iterations=2)
label, count = ndimage.label(whole)
whole = ndimage.binary_erosion(ndimage.binary_fill_holes(label == 1 + np.argmax(ndimage.sum(whole, label, range(1, count + 1)))), iterations=1)
alpha = np.clip(ndimage.gaussian_filter(whole.astype(np.float32), 1.0), 0, 1)
rows, columns = np.where(whole)
box = (columns.min() - 3, rows.min() - 3, columns.max() + 4, rows.max() + 4)
front = alpha * np.clip((np.arange(alpha.shape[0]) - (RIM - 4)) / 2, 0, 1)[:, None]
for name, share in (('bag', alpha), ('bag-front', front)):
    part = Image.fromarray(np.dstack([paint, share * 255]).astype(np.uint8)).crop(box)
    k = min(300 / part.width, 376 / part.height)
    small = part.resize((round(part.width * k), round(part.height * k)), Image.LANCZOS)
    picture = Image.new('RGBA', (300, 380))
    picture.paste(small, ((300 - small.width) // 2, 380 - small.height))
    picture.save(OUT / f'{name}.webp', quality=88, method=6)
    print(name, box, small.size, 'front begins at', round((380 - small.height + (RIM - 4 - box[1]) * k) / 380, 3))
