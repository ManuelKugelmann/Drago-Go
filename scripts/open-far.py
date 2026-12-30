"""Where one looks far out through an opening of the main cavern, no shadow of its rim and of what hangs there lies on the land behind: it is kilometres away.

  python scripts/open-far.py [--out]    without --out it only says how much there is

Once after build-wings.py. What is behind the other openings is near, there the soft shade (build-hollow.py) stays.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ART = Path(__file__).parent.parent / 'public' / 'art' / 'deep'
PLACES = {'home-right': [(440, 1300, 1255, 1920)]}  # the great gate; left, top, right, bottom in px of the painting
SHADE = 124  # alpha: the shade is never more than that, only the smooth edge of rock and leaves is

for name, places in PLACES.items():
    path = ART / f'{name}.webp'; picture = np.array(Image.open(path).convert('RGBA'))
    for left, top, right, bottom in places:
        alpha = picture[top:bottom, left:right, 3].astype(np.float32)
        print(name, (left, top), int(((alpha > 4) & (alpha <= SHADE)).sum()), 'px of shade')
        picture[top:bottom, left:right, 3] = (np.clip((alpha - SHADE) / (255 - SHADE), 0, 1) * 255).round().astype(np.uint8)
    if '--out' in sys.argv:
        Image.fromarray(picture).save(path, quality=80, alpha_quality=100, method=6); print(path.name, path.stat().st_size // 1024, 'KB')
