"""Cuts the clouds of the map out of a painting of six clouds on plain dark blue, three beside each other in two rows, and puts them on one sheet.
    python -X utf8 scripts/cut-heaped-clouds.py <painting>   -> public/art/map/clouds.webp"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

CELL, COLS, ROWS, AIR = (512, 320), 3, 2, 8

picture = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
ground = np.median(np.concatenate([picture[:20].reshape(-1, 3), picture[-20:].reshape(-1, 3)]), axis=0)
off = np.sqrt(((picture - ground) ** 2).sum(axis=2))
alpha = np.clip((off - 0.10) / 0.22, 0, 1)
# what is no part of a cloud: specks of paint. And a dark line inside a cloud is no hole in it
marks, count = ndimage.label(ndimage.binary_closing(alpha > 0.3, iterations=3))
sizes = ndimage.sum(np.ones_like(alpha), marks, range(1, count + 1))
kept = sorted(np.argsort(sizes)[::-1][:COLS * ROWS] + 1)
sheet = Image.new('RGBA', (CELL[0] * COLS, CELL[1] * ROWS))
boxes = ndimage.find_objects(marks)
places = sorted(kept, key=lambda n: (boxes[n - 1][0].start > picture.shape[0] / 2, boxes[n - 1][1].start))
for i, n in enumerate(places):
    rows, columns = boxes[n - 1]
    rows, columns = slice(max(0, rows.start - 4), rows.stop + 4), slice(max(0, columns.start - 4), columns.stop + 4)
    own = marks[rows, columns] == n
    inside = ndimage.binary_erosion(ndimage.binary_fill_holes(own), iterations=3)
    a = np.where(inside, 1, alpha[rows, columns] * ndimage.binary_dilation(own, iterations=2))
    # the blue of the ground is taken out of the rim again
    rgb = np.clip((picture[rows, columns] - ground * (1 - a[..., None])) / np.maximum(a[..., None], 0.05), 0, 1)
    solid = a > 0.6
    nearest = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = np.where(solid[..., None], rgb, rgb[tuple(nearest)])
    cloud = Image.fromarray((np.dstack([rgb, a]) * 255 + 0.5).astype(np.uint8), 'RGBA')
    scale = min((CELL[0] - 2 * AIR) / cloud.width, (CELL[1] - 2 * AIR) / cloud.height)
    cloud = cloud.resize((round(cloud.width * scale), round(cloud.height * scale)), Image.LANCZOS)
    # they stand on the lower edge of their cell
    sheet.paste(cloud, ((i % COLS) * CELL[0] + (CELL[0] - cloud.width) // 2, (i // COLS + 1) * CELL[1] - AIR - cloud.height))
sheet.save('public/art/map/clouds.webp', quality=86, method=6)
print(sheet.size, len(kept))
