# Gives painted leaves the light of the anime hand: yellow-green where the sun falls on them, cool blue-green in the shade.
# Run by hand, once, right after pictures have been cut (a second run would push the colours further): python scripts/grade-leaves.py <picture.webp> ...
# Bark, fruit, flowers and stones keep their colours.
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

# light -> colour
LEAF = [(0, .05, .13, .15), (.14, .08, .27, .25), (.30, .18, .45, .27), (.46, .42, .66, .22), (.62, .67, .83, .27), (.8, .87, .94, .42), (1, .97, .98, .72)]
SPRUCE = [(0, .05, .12, .18), (.14, .07, .24, .30), (.30, .13, .40, .42), (.46, .27, .58, .52), (.62, .47, .74, .62), (.8, .72, .90, .78), (1, .95, 1, .95)]
SHARE = 0.85
PALE = ('fern', 'clover', 'grass-tall', 'grass-seed', 'flowers-', 'vine-')  # drawn by code in light tones only: their shade is deepened

def grade(path):
    picture = np.asarray(Image.open(path).convert('RGBA'))
    colour = picture[..., :3] / 255
    light, (r, g, b) = (colour * (.3, .59, .11)).sum(2), np.moveaxis(colour, 2, 0)
    leaf = np.clip((g - np.maximum(r * .93, b)) / .06, 0, 1)[..., None] * SHARE
    ramp = np.array(SPRUCE if 'spruce' in path else LEAF)
    lit = np.dstack([np.interp(light ** (1.75 if any(name in path for name in PALE) else .92), ramp[:, 0], ramp[:, i]) for i in (1, 2, 3)])
    out = ((colour * (1 - leaf) + lit * leaf) * 255).clip(0, 255).round().astype(np.uint8)
    Image.fromarray(np.dstack([out, picture[..., 3]])).save(path, quality=88, method=6)

if __name__ == '__main__':
    with Pool(6) as pool: pool.map(grade, sys.argv[1:])
