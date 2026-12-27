# What is seen in a portal on the map that leads to a place of the adventure (src/map/enter-doors.js): a square piece of the painting of that place.
#   python scripts/cut-behind.py        -> public/art/things/behind-<id>.webp        Run it again when a place is painted anew.
import os
from PIL import Image

ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'art')
SIDE = 256  # px: as large as the portal's picture (PICTURE_PX)
# id: left, top, side, as shares of the painting's width: its water, its light or its trees in the middle
PIECES = {
    'four-stones': (0.31, 0.12, 0.42), 'sea': (0.18, 0.02, 0.47), 'cavern': (0.30, 0.0, 0.44), 'crystal': (0.27, 0.02, 0.47),
    'forest': (0.26, 0.08, 0.43), 'snow': (0.30, 0.04, 0.43), 'oasis': (0.25, 0.05, 0.48),
}

for name, (left, top, side) in PIECES.items():
    whole = Image.open(os.path.join(ART, 'deep', f'place-{name}.webp')).convert('RGB')
    wide = whole.size[0]
    piece = whole.crop([round(wide * at) for at in (left, top, left + side, top + side)]).resize((SIDE, SIDE), Image.LANCZOS)
    path = os.path.join(ART, 'things', f'behind-{name}.webp')
    piece.save(path, quality=82, method=6)
    print(name, os.path.getsize(path))
