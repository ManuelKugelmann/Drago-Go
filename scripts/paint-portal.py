"""The way into the hollow world as it stands on the map: the stone arch of the adventure caves, and in it, instead of plain light, a glimpse of a cavern in a haze of light.
python scripts/paint-portal.py   -> public/art/things/portal.webp

Only from paintings we have: adventure/cave-exit-open.webp and the painted cavern of the forest dragons. The light in it turns in the picture that is drawn (map/view/solid/portal.js)."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ART = Path(__file__).resolve().parent.parent / 'public/art'
SIDE = 288                                   # px of the picture; the arch is 192 px large
WORLD = ('cave-forest', .50, .30, .98, .60)  # the painting and the piece of it that is seen: the glowing mushrooms
HAZE, DEEP = np.float32([.80, 1, .93]), np.float32([.10, .30, .36])  # light in the middle, dusk at the stones


def load(name, mode='RGBA'):
    return Image.open(ART / f'{name}.webp').convert(mode)


arch = np.asarray(load('adventure/cave-exit-open').resize((SIDE, SIDE), Image.LANCZOS), np.float32) / 255
colour, alpha = arch[..., :3], arch[..., 3]
bright = (colour.max(2) > .84) & (colour[..., 0] - colour[..., 2] > .10) & (alpha > .9)
bright[int(SIDE * .845):] = False            # the paving before it is bright as well
label, _ = ndi.label(ndi.binary_closing(bright, iterations=3))
hole = ndi.binary_fill_holes(label == label[SIDE // 2, SIDE // 2])
# a corner of the light is missing in the picture
missing = ndi.binary_fill_holes(alpha > .5) & (alpha < .95) & ndi.binary_dilation(hole, iterations=14)
hole = ndi.binary_fill_holes(hole | ndi.binary_dilation(missing, iterations=2))
hole = np.clip(ndi.gaussian_filter(ndi.binary_dilation(hole, iterations=1).astype(np.float32), .9), 0, 1)

rows, columns = np.where(hole > .5)
top, bottom, left, right = rows.min(), rows.max() + 1, columns.min(), columns.max() + 1
name, *piece = WORLD
world = load(name, 'RGB')
world = world.crop([round(share * side) for share, side in zip(piece, world.size * 2)])
high, wide = bottom - top, right - left
part = min(world.width, world.height * wide / high) / world.width
world = world.crop((round(world.width * (1 - part) / 2), 0, round(world.width * (1 + part) / 2), world.height)).resize((wide, high), Image.LANCZOS)
seen = np.zeros_like(colour)
seen[top:bottom, left:right] = np.asarray(world, np.float32) / 255

y, x = np.mgrid[:SIDE, :SIDE].astype(np.float32)
away = np.hypot((x - (left + right) / 2) / (wide / 2), (y - (top + bottom) / 2) / (high / 2))
glow = np.clip(1 - away * 1.05, 0, 1)[..., None] ** 1.5 * .42
dusk = np.clip((away - .55) / .6, 0, 1)[..., None] * .62
seen = seen * (1 - dusk) + DEEP * dusk
seen = 1 - (1 - seen) * (1 - HAZE * glow)
# its light lies on the stones round about
near = np.clip(1 - ndi.distance_transform_edt(hole < .5) / (SIDE * .10), 0, 1)[..., None] ** 1.6
stones = colour * (1 + near * np.float32([-.05, .22, .20]))
made = stones * (1 - hole[..., None]) + seen * hole[..., None]
out = np.dstack([np.clip(made, 0, 1), np.maximum(alpha, hole)])
cols = np.where(alpha.max(0) > .02)[0]; lines = np.where(alpha.max(1) > .02)[0]
out = out[lines.min():lines.max() + 1, cols.min():cols.max() + 1]
picture = Image.fromarray((out * 255 + .5).astype(np.uint8))
picture.save(ART / 'things/portal.webp', quality=86, method=6)
print(picture.size, (ART / 'things/portal.webp').stat().st_size, 'bytes; the opening, in shares of the picture:',
      [round(v, 3) for v in ((left - cols.min()) / out.shape[1], (top - lines.min()) / out.shape[0], (right - cols.min()) / out.shape[1], (bottom - lines.min()) / out.shape[0])])
