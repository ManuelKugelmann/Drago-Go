"""The way out as a wooden arrow with a slim shaft, cut out of the wood of the hanging name sign, and the rope every hanging sign is held by.
python scripts/draw-way-out.py -> public/art/school/way-out.webp (three px for one on the page), rope.webp (the same)"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'school'
SIDE, FINE = 156, 4  # px of the picture; drawn so many times larger
THICK = 7  # px: how thick the board is seen from a little below
wood = Image.open(ART / 'name-sign.webp').convert('RGBA'); rng = np.random.default_rng(3)

def shape(lower=0):
    """the outline: a large point to the left with its corners swept back, a slim shaft a quarter as high, all a little crooked, as sawn by hand"""
    points = [(3, 83), (36, 49), (75, 16), (81, 21), (74, 68.5), (112, 67.5), (153, 69), (150, 83.5), (153, 98), (112, 99), (74, 98), (81, 145), (75, 149), (35, 117)]
    mask = Image.new('L', (SIDE * FINE, SIDE * FINE)); ImageDraw.Draw(mask).polygon([(x * FINE, (y + lower) * FINE) for x, y in points], fill=255)
    return mask.filter(ImageFilter.GaussianBlur(1.6 * FINE)).point(lambda v: 255 if v > 127 else 0)  # the corners a little round

def smaller(mask, by): return mask.filter(ImageFilter.MinFilter(2 * round(by * FINE) + 1))

board, under = shape(), shape(THICK)
grain = wood.crop((130, 8, 130 + SIDE, 8 + 96)).resize((SIDE * FINE, SIDE * FINE), Image.LANCZOS).convert('RGB')
picture = Image.new('RGBA', board.size)
line, edge = (58, 36, 22, 255), (124, 82, 46, 255)
picture.paste(line, mask=under); picture.paste(edge, mask=smaller(under, 1.1)); picture.paste(line, mask=board); picture.paste(grain, mask=smaller(board, 1.1))
# light on the upper edges, a shade towards the lower ones
inner = np.asarray(smaller(board, 1.1), np.float32) / 255; soft = np.asarray(smaller(board, 1.1).filter(ImageFilter.GaussianBlur(2.2 * FINE)), np.float32) / 255; slope = np.gradient(soft, axis=0) * FINE * 6
paint = np.asarray(picture, np.float32).copy(); paint[..., :3] = np.clip(paint[..., :3] * (1 + inner * np.clip(slope, -.34, .30))[..., None], 0, 255); picture = Image.fromarray(paint.astype(np.uint8))
draw = ImageDraw.Draw(picture)
x, y = 91, 77  # the nail its rope is tied to, over the middle of its weight
for r, colour in ((3.8, (52, 32, 18, 255)), (2.3, (104, 78, 50, 255))): draw.ellipse([(x - r) * FINE, (y - r) * FINE, (x + r) * FINE, (y + r) * FINE], fill=colour)
picture.resize((SIDE, SIDE), Image.LANCZOS).save(ART / 'way-out.webp', quality=88, method=6)

WIDE, LONG = 15, 240  # px
y, x = np.mgrid[0:LONG * FINE, 0:WIDE * FINE] / FINE; across = (x + .5 / FINE - WIDE / 2) / (WIDE / 2 - 1.5); strand = ((y + across * 6.5) % 12) / 12  # strands that wind round it
round_ = np.sqrt(np.clip(1 - across ** 2, 0, 1)); light = (.45 + .75 * round_ * (1 - .5 * np.clip(across, 0, 1))) * (.62 + .5 * np.sin(strand * math.pi)); gap = np.clip((.12 - np.minimum(strand, 1 - strand)) / .12, 0, 1)
rope = np.array([182, 146, 98]) * light[..., None] * (1 - .5 * gap[..., None]) + rng.normal(0, 4, (*x.shape, 1)); edge_ = np.clip((1.18 - abs(across)) * 5, 0, 1); dark = np.clip((abs(across) - .82) * 6, 0, 1)[..., None]
rope = rope * (1 - dark) + np.array([66, 45, 30]) * dark
Image.fromarray(np.dstack([rope, edge_ * 255]).clip(0, 255).astype(np.uint8)).resize((WIDE, LONG), Image.LANCZOS).save(ART / 'rope.webp', quality=88, method=6)
