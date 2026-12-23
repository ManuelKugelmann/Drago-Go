"""The ground right before the child, at the lower edge of the map: python scripts/cut-shelf.py <painting>   -> public/art/map/shelf.webp

The painting (FLUX.2 klein 4B, on our own computer) shows a strip of meadow under a plain light blue sky. The sky goes, blade by blade, and the
colours come down to those of the map."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/art/map/shelf.webp'
FROM = 325  # the row from which on there is grass
picture = np.asarray(Image.open(sys.argv[1]).convert('RGB'), np.float32)[FROM:]
sky = np.median(picture[:12], axis=(0, 1))
# how much of a spot is sky: grass is never as blue; what is half sky gives its blue back
blue = np.clip((picture[..., 2] - picture[..., 1] + 10) / (sky[2] - sky[1] + 10), 0, 1) * np.clip((picture.min(axis=2) - 60) / (sky.min() - 100), 0, 1)
blue[len(blue) // 2:] = 0
alpha = np.clip((1 - blue - 0.12) / 0.8, 0, 1)
own = np.clip((picture - sky * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 0.15), 0, 255) / 255
grey = own.mean(axis=2, keepdims=True)
own = np.clip(grey + (own - grey) * 1.3, 0, 1) ** 1.6 * np.array([0.86, 0.97, 0.80])
Image.fromarray(np.round(np.dstack([own, alpha]) * 255).astype(np.uint8), 'RGBA').save(OUT, quality=82, method=6)
print(OUT.name, picture.shape[1], picture.shape[0], OUT.stat().st_size // 1024, 'KB')
