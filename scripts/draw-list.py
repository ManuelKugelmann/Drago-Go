"""The shopping list as a thing: on its nail in the kitchen of the home, and as a wish of a dragon (public/art/things/list.webp). The parchment of the boards, written on with ink, and what stands on it.

  python scripts/draw-list.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ART, WIDE, FINE = Path(__file__).resolve().parent.parent / 'public' / 'art', 190, 3
INK, NAIL = (74, 46, 28, 235), ((66, 58, 50, 255), (176, 166, 150, 255))
LINES = [('things/food-nut', 0.30, 0.62), ('things/berry', 0.52, 0.74), ('things/food-fig', 0.74, 0.56)]  # what, how far down, how long its line is

size = WIDE * FINE
sheet = Image.open(ART / 'boards' / 'sheet.webp').convert('RGBA').resize((size, size), Image.LANCZOS)
pen = ImageDraw.Draw(sheet)
for name, down, to in LINES:
    thing = Image.open(ART / f'{name}.webp').convert('RGBA')
    thing.thumbnail((size * 0.24, size * 0.19), Image.LANCZOS)
    sheet.alpha_composite(thing, (round(size * 0.24 - thing.width / 2), round(size * down - thing.height / 2)))
    along = [(size * (0.42 + (to - 0.24) * i / 24), size * (down + 0.012 * (-1) ** (i // 2) * (1 - i / 40))) for i in range(25)]
    pen.line(along, fill=INK, width=round(size * 0.022), joint='curve')
x, y, r = size * 0.5, size * 0.07, size * 0.035
pen.ellipse((x - r, y - r, x + r, y + r), fill=NAIL[0])
pen.ellipse((x - r * 0.62, y - r * 0.7, x + r * 0.2, y + r * 0.1), fill=NAIL[1])
sheet = sheet.resize((WIDE, WIDE), Image.LANCZOS)
sheet.save(ART / 'things' / 'list.webp', quality=88, method=6, alpha_quality=92)
print((ART / 'things' / 'list.webp').stat().st_size, 'bytes')
