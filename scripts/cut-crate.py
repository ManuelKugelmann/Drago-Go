"""The front of the wooden crate, as a board that can be drawn at any size (tidy.css): python scripts/cut-crate.py -> public/art/boards/crate.webp
It is the crate of the apples in the wagon (public/art/things/supply-apples.webp, ours): the same crate in both games."""
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
crate = Image.open(ART / 'things/supply-apples.webp').convert('RGBA').crop((8, 73, 212, 172))
crate.resize((204, 132), Image.LANCZOS).save(ART / 'boards/crate.webp', quality=88, method=6)
