"""What is seen of the garden through its opening in the home: public/art/base/view-garden.webp, a field of a painting.

  python scripts/view-garden.py <folder with well-garden-wide-2.png>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

FOLDER, OUT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public' / 'art' / 'base'
FIELD, SIZE = (0.03, 0.02, 0.97, 0.96), (560, 315)     # left, top, right, bottom, shares; the paint runs out at the border
DEEPER, RICHER = 1.45, 1.18                            # it is painted paler than the rock round the opening

painting = Image.open(FOLDER / 'well-garden-wide-2.png').convert('RGB')
wide, high = painting.size
points = np.asarray(painting.crop(tuple(round(share * side) for share, side in zip(FIELD, (wide, high, wide, high)))).resize(SIZE, Image.LANCZOS)).astype(np.float32) / 255
points = points ** DEEPER
grey = points.mean(-1, keepdims=True)
path = OUT / 'view-garden.webp'
Image.fromarray(((grey + (points - grey) * RICHER).clip(0, 1) * 255).astype(np.uint8)).save(path, quality=78, method=6)
print(path.name, path.stat().st_size, 'bytes')
