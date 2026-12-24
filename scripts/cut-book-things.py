"""One thing out of every land, small, for the ways at the foot of the dragon book: cut from our own painted pictures.

  python scripts/cut-book-things.py   -> public/art/book/<category>.webp (144 x 144 px, its foot in the middle of the lower edge)
"""
from pathlib import Path
from PIL import Image

ART = Path(__file__).parent.parent / "public" / "art"
SIZE = 144
THINGS = {"ice": "adventure/snow-fir", "desert": "encounter/cactus", "forest": "sprites/tree-oak", "water": "encounter/reeds", "fire": "encounter/rock-fire", "mountain": "encounter/rock", "sky": "encounter/cloud-wide"}

(ART / "book").mkdir(exist_ok=True)
for category, source in THINGS.items():
    thing = Image.open(ART / f"{source}.webp").convert("RGBA")
    thing = thing.crop(thing.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    share = SIZE / max(thing.size)
    thing = thing.resize((round(thing.width * share), round(thing.height * share)), Image.LANCZOS)
    picture = Image.new("RGBA", (SIZE, SIZE))
    picture.paste(thing, ((SIZE - thing.width) // 2, SIZE - thing.height))
    picture.save(ART / "book" / f"{category}.webp", quality=86, method=6)
