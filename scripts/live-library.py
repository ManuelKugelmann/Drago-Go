"""The library somebody lives in: hearth, rug, cushions, plants (owner, 2026-12-27: "Liveable library").

  <any python with numpy and Pillow> scripts/live-library.py <folder> <painting.png>

<painting.png>: 2048 x 1344, painted by FLUX.2 klein 4B on our own computer over public/art/deep/library-wide-behind.webp as it was, whose shelves, pillars and floor it keeps.
Its corners become as light as the rest of the game, its reds and greens quieter, most of all in the rug. Writes <folder>/out/library.png (the upright middle) and library-wide.png. Afterwards, as they say in their heads:
scripts/cut-places.py <folder> library library-wide, then scripts/shape-places.py <folder> library library-wide.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

UPRIGHT = 768       # px: as wide the picture for upright windows is, the middle of the wide one
OPENED = 0.82       # the power that lifts what is dark; what shines stays as it is
QUIET, FROM = 0.72, 0.38  # so much of a strong colour stays, from this strength on
RUG, WOVEN = (1023, 1180, 425, 182), 0.5  # where the rug lies (middle, half its width and height), so much of its strong colours stays: rust and moss, no red and green
WARM = np.array([1.02, 0.97, 0.9], np.float32)
LEAST = np.array([26, 24, 28], np.float32)  # nothing is darker

folder, painting = Path(sys.argv[1]), np.asarray(Image.open(sys.argv[2]).convert('RGB'), np.float32)
light = painting.max(2, keepdims=True)
lifted = painting * np.maximum(light / 255, 1 / 255) ** (OPENED - 1)
grey = lifted.mean(2, keepdims=True)
strength = (lifted.max(2, keepdims=True) - lifted.min(2, keepdims=True)) / np.maximum(lifted.max(2, keepdims=True), 1)
shines = np.clip((light - 215) / 30, 0, 1)
keep = 1 - (1 - QUIET) * np.clip((strength - FROM) / 0.3, 0, 1) * (1 - shines)
down, across = np.mgrid[:painting.shape[0], :painting.shape[1]]
rug = np.clip((1.04 - np.hypot((across - RUG[0]) / RUG[2], (down - RUG[1]) / RUG[3])) / 0.05, 0, 1)[..., None]
whole = grey + (lifted - grey) * keep
greyer = whole.mean(2, keepdims=True)
whole = np.maximum(whole * (1 - rug) + (greyer + (whole - greyer) * WOVEN) * WARM * rug, LEAST).clip(0, 255).astype(np.uint8)
side = (whole.shape[1] - UPRIGHT) // 2
Image.fromarray(whole).save(folder / 'out' / 'library-wide.png')
Image.fromarray(whole[:, side:side + UPRIGHT]).save(folder / 'out' / 'library.png')
print('library', whole.mean((0, 1)).round(), 'was', painting.mean((0, 1)).round())
