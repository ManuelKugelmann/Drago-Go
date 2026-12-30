"""What shuts the openings of the main cavern until they are cleared: python scripts/cut-heaps.py <folder of the paintings>   -> public/art/base/heap*.webp

The paintings lie before plain black (heap-<element>.png, and heap.png for bare rock); what is black and joined to the upper edge is cut away.
Afterwards: part-heaps.py, whose seeds lie on the stones as they are painted now."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

OUT = Path(__file__).resolve().parent.parent / 'public/art/base'
WIDE = 640  # px
DARK = 26   # of 255: darker than this, up to the upper edge, is not painted


def cut(path):
    picture = Image.open(path).convert('RGB')
    bright = np.asarray(picture.filter(ImageFilter.GaussianBlur(1.2))).max(axis=2)
    parts, _ = ndimage.label(bright < DARK)
    free = np.isin(parts, np.setdiff1d(np.unique(parts[0]), [0]))
    kept, _ = ndimage.label(~free)
    kept = kept == np.bincount(kept.ravel())[1:].argmax() + 1  # the heap itself, no crumbs that hang in the air
    kept = ndimage.binary_erosion(kept, iterations=2, border_value=1)
    alpha = Image.fromarray((kept * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    picture.putalpha(alpha)
    top = int(np.argmax(kept.any(axis=1)))
    piece = picture.crop((0, top, picture.width, picture.height))
    piece = piece.resize((WIDE, round(piece.height * WIDE / piece.width)), Image.LANCZOS)
    piece.save(OUT / f'{path.stem}.webp', quality=80, method=6)
    print(path.stem, *piece.size, (OUT / f'{path.stem}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for path in sorted(Path(sys.argv[1]).glob('heap*.png')): cut(path)
