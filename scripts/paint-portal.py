"""The way into the hollow world as it stands on the map: a hole in thin air with a cavern behind it, held open by a wreath of light. No stone, no frame.
python scripts/paint-portal.py   -> public/art/things/portal.webp

Only from paintings we have: the main cavern with the caverns behind its openings, that is where it leads. On the map the wreath turns (map/view/solid/portal.js draws it, by the same numbers); in the picture it stands still,
for where nothing can be drawn."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as ndi

ART = Path(__file__).resolve().parent.parent / 'public/art'
WIDE, HIGH = 264, 304                        # px of the picture
HALF = np.float32([.36, .385])               # half of the opening, in shares of the picture: the rest is for the light around it
WORLD = (.47, .06, .97, .70)                 # the piece of the main cavern that is seen
VIEWS = [((.835, .37), 'cave-forest'), ((.64, .185), 'cave-water'), ((.545, .37), 'nests'), ((.62, .36), 'nests'), ((.685, .385), 'nests'), ((.575, .52), 'nook'), ((.79, .61), 'nests'), ((.65, .62), 'nook'), ((.535, .66), 'nook')]  # a point in each opening there, and the cavern behind it
HAZE, DEEP = np.float32([.80, 1, .93]), np.float32([.05, .20, .25])  # light in the middle, dusk at the rim
COLD, WARM = np.float32([.70, .97, .90]), np.float32([1, .90, .62])  # the threads of the wreath

smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))

whole = Image.open(ART / 'deep/home.webp').convert('RGB')
rock = np.asarray(whole, np.float32) / 255
side = rock.shape[0]
holes, _ = ndi.label(ndi.binary_opening(rock.max(2) < .16, iterations=2))
for (u, v), view in VIEWS:
    hole = ndi.binary_dilation(ndi.binary_fill_holes(holes == holes[int(v * side), int(u * side)]), iterations=3) if holes[int(v * side), int(u * side)] else None
    if hole is None: print('no opening at', u, v); continue
    rows, columns = np.where(hole)
    top, bottom, left, right = rows.min(), rows.max() + 1, columns.min(), columns.max() + 1
    behind = ImageOps.fit(Image.open(ART / f'base/view-{view}.webp').convert('RGB'), (right - left, bottom - top), Image.LANCZOS, centering=(.5, .6))
    soft = np.clip(ndi.gaussian_filter(hole[top:bottom, left:right].astype(np.float32), 2), 0, 1)[..., None]
    rock[top:bottom, left:right] = rock[top:bottom, left:right] * (1 - soft) + np.asarray(behind, np.float32) / 255 * soft
left, top, right, bottom = (round(share * side) for share in WORLD)
world = Image.fromarray((np.clip(rock, 0, 1) * 255).astype(np.uint8)).crop((left, top, right, bottom))
seen = np.asarray(ImageOps.fit(world, (WIDE, HIGH), Image.LANCZOS), np.float32) / 255
grey = seen.mean(2, keepdims=True)
seen = np.clip((grey + (seen - grey) * 1.3 - .5) * 1.16 + .47, 0, 1)  # small as it is, it needs more colour and depth than the painting

y, x = np.mgrid[:HIGH, :WIDE].astype(np.float32)
at = np.stack([((x + .5) / WIDE - .5) / HALF[0], ((y + .5) / HIGH - .5) / HALF[1]])
far, turn = np.hypot(*at), np.arctan2(at[1], at[0])
rim = 1 + .030 * np.sin(turn * 3) + .022 * np.sin(turn * 5 + 1) + .012 * np.sin(turn * 9 + 2)
glow = np.clip(1 - far, 0, 1)[..., None] ** 1.5 * .2
dusk = smooth(.5, 1.05, far)[..., None] * .72
seen = seen * (1 - dusk) + DEEP * dusk
seen = 1 - (1 - seen) * (1 - HAZE * glow)

alpha = smooth(0, -.05, far - rim)
band = smooth(.13, .02, np.abs(far - rim)) * .62
made, cover = seen * alpha[..., None], alpha
made, cover = made * (1 - band[..., None]) + DEEP * band[..., None], cover * (1 - band) + band
for i in range(4):
    way = rim + (i - 1.5) * .045 + .045 * np.sin(turn * (2 + i) + i * 1.7)
    thick = .012 + .020 * (.5 + .5 * np.sin(turn * 2 + i * 2.1))
    thread = smooth(1, .25, np.abs(far - way) / thick) * (.55 + .45 * np.sin(turn + i * 1.3) ** 2)
    colour = COLD + (WARM - COLD) * (.5 + .5 * np.sin(turn * 1 + i * 1.9))[..., None]
    made, cover = made * (1 - thread[..., None]) + colour * thread[..., None], cover * (1 - thread) + thread
halo = smooth(1.36, 1.0, far) * .22 * (1 - cover)
made, cover = made + HAZE * halo[..., None], cover + halo
out = np.dstack([made / np.maximum(cover, 1e-3)[..., None], cover])
picture = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8))
picture.save(ART / 'things/portal.webp', quality=88, method=6)
print(picture.size, (ART / 'things/portal.webp').stat().st_size, 'bytes')
