"""Cuts the round pictures of the lands in the dragon book out of the paintings of the meetings.

  python scripts/cut-book-places.py   -> public/art/book/<category>.webp (232 px: twice the size it is shown at)
"""
from pathlib import Path
from PIL import Image

ART = Path(__file__).parent.parent / "public" / "art"
SIZE, WIDTH, MIDDLE = 232, 0.9, 0.56  # px; share of the painting's width; how far down the middle of the piece lies

(ART / "book").mkdir(exist_ok=True)
for category in ("ice", "desert", "forest", "fire", "mountain", "water"):
    whole = Image.open(ART / f"encounter-{category}.webp").convert("RGB")
    side = WIDTH * whole.width
    left, top = (whole.width - side) / 2, MIDDLE * whole.height - side / 2
    piece = whole.resize((SIZE, SIZE), Image.LANCZOS, box=(left, top, left + side, top + side))
    piece.save(ART / "book" / f"{category}.webp", quality=80, method=6)
