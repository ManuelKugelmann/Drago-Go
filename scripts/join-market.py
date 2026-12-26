"""The market of the Italian story "Al mercato", public/art/story-market.webp: the painted town and the stall of "Mehr oder weniger" (join-stall.py) in one
picture that lies across the page of the book. By code out of our own paintings.

  python scripts/join-market.py
"""
from pathlib import Path

from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
WIDE, HIGH = 960, 500
load = lambda name: Image.open(ART / f'{name}.webp').convert('RGBA')

town = load('deep/town-wide-behind')
wide = min(town.width, round(town.height * WIDE / HIGH))
high = round(wide * HIGH / WIDE)
left, top = (town.width - wide) // 2, round((town.height - high) * 0.6)
picture = town.crop((left, top, left + wide, top + high)).resize((WIDE, HIGH), Image.LANCZOS)

table = load('things/stall-table')
table = table.resize((WIDE + 40, round((WIDE + 40) * table.height / table.width)), Image.LANCZOS)
edge = HIGH - round(table.height * 0.62)
picture.alpha_composite(table.crop((20, 0, 20 + WIDE, min(table.height, HIGH - edge))), (0, edge))

for name, wide, x, sinks in (('things/stall-goods', 430, 120, 34), ('garden/things/basket-wicker', 150, 660, 26)):
    thing = load(name)
    thing = thing.crop(thing.getchannel('A').point(lambda a: 255 if a > 60 else 0).getbbox())
    thing = thing.resize((wide, round(wide * thing.height / thing.width)), Image.LANCZOS)
    at = (x, edge + sinks - thing.height)
    shade = Image.new('RGBA', picture.size)
    shade.paste((40, 22, 14, 120), (x + 10, edge + sinks - 12, x + wide - 6, edge + sinks + 7))
    picture.alpha_composite(shade.filter(ImageFilter.GaussianBlur(7)))
    picture.alpha_composite(thing, at)
picture.convert('RGB').save(ART / 'story-market.webp', quality=76, method=6)
print((ART / 'story-market.webp').stat().st_size)
