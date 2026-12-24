"""Clouds painted on plain black become pictures with soft see-through edges: what is dark is not there. For the island of the adventures.

  python scripts/cut-clouds.py <painting> <name> [width]   -> public/art/adventure/<name>.webp
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

painting, name, wide = sys.argv[1], sys.argv[2], int((sys.argv[3:] or [560])[0])
colour = np.asarray(Image.open(painting).convert('RGB')).astype(float) / 255
there = np.clip((colour.max(2) - .03) / .72, 0, 1); there = there * there * (3 - 2 * there)
paint = np.where((there > .98)[..., None], colour, np.clip(colour / np.clip(there, .12, 1)[..., None], 0, 1))  # its own colour, without the black behind it
grey = paint.mean(2, keepdims=True); paint = grey + (paint - grey) * .62  # quieter: the light of the day is laid over it in the game
ys, xs = np.nonzero(there > .02)
cloud = Image.fromarray((np.dstack([np.clip(paint, 0, 1), there * .97]) * 255).astype('uint8'), 'RGBA').crop((xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5))
cloud.resize((wide, round(cloud.height * wide / cloud.width)), Image.LANCZOS).save(Path(__file__).resolve().parent.parent / f'public/art/adventure/{name}.webp', quality=82, method=6)
