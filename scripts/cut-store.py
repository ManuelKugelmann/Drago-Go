"""The pictures of the game Aufräumhöhle: python scripts/cut-store.py <folder with room.png and toy.png> -> public/art/game-tidy.webp, public/art/things/toy-tidy.webp

Painted with FLUX.2 klein 4B (Apache 2.0) on our own computer: the store out of our own kitchen cavern (public/art/cave-pantry.webp), emptied, so that the shelf of the game stands
before a bare wall; the toy, a small shelf with crates, on plain pale ground, cut out here by its outline."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ART = Path(__file__).resolve().parent.parent / 'public/art'
SIDE = 200  # px of a toy (join-toys.py)
folder = Path(sys.argv[1])

room = Image.open(folder / 'room.png').convert('RGB')
room.save(ART / 'game-tidy.webp', quality=84, method=6)

toy = np.asarray(Image.open(folder / 'toy.png').convert('RGB')).astype(np.float32) / 255
ground = np.median(np.concatenate([toy[:40].reshape(-1, 3), toy[-40:].reshape(-1, 3)]), 0)
solid = np.abs(toy - ground).max(-1) > .09
names, _ = ndi.label(solid)
solid = ndi.binary_closing(names == np.bincount(names[solid]).argmax(), iterations=2)  # what one sees through the shelf stays open
alpha = cv2.GaussianBlur(ndi.binary_erosion(solid, iterations=1).astype(np.float32), (0, 0), .9)
near = ndi.distance_transform_edt(~ndi.binary_erosion(solid, iterations=2), return_distances=False, return_indices=True)
cut = Image.fromarray((np.dstack([toy[near[0], near[1]], alpha]) * 255 + .5).astype(np.uint8))
cut = cut.crop(cut.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
wide = 176
cut = cut.resize((wide, round(wide * cut.height / cut.width)), Image.LANCZOS)
out = Image.new('RGBA', (SIDE, SIDE))
out.alpha_composite(cut, ((SIDE - wide) // 2, SIDE - 4 - cut.height))
out.save(ART / 'things/toy-tidy.webp', quality=86, method=6)
for name in ('game-tidy', 'things/toy-tidy'):
    print(name, (ART / f'{name}.webp').stat().st_size)
