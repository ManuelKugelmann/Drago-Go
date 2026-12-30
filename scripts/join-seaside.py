"""Three pictures for the stories by the sea, by code out of the painted island (scripts/build-island.py, before soften_island.py):
public/art/story-beach.webp is its beach, public/art/story-bay.webp the rocks in its bay, public/art/story-lighthouse.webp its tower above the sea, taller, with a lamp under the roof, at dusk.

  python scripts/join-seaside.py [folder to write to]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from soften_island import untouched

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
WIDE, HIGH = 960, 500  # like story-market.webp
FINE = 4  # the tower is put together this much larger
island = Image.fromarray((untouched()[0] * 255).round().astype(np.uint8))


def save(picture, name, quality=78):
    picture.save(OUT / f'{name}.webp', quality=quality, method=6)
    print(name, (OUT / f'{name}.webp').stat().st_size)


# --- the beach and the bay, as they are painted; the standing stones are above the picture
save(island.crop((0, 1328, 768, 1728)).resize((WIDE, HIGH), Image.LANCZOS), 'story-beach')
save(island.crop((2090, 1085, 2090 + WIDE, 1085 + HIGH)), 'story-bay')

# --- the tower. All places in pixels of the island.
X, Y, W, H = 1106, 34, 840, 438  # what the picture shows
MIDDLE, LEFT, RIGHT = 1526, 1484.5, 1568.5  # the wall of the tower, with its line
FOOT, WALL, EAVES, TOP = 336, 273, 266, 199  # its foot, the wall under the roof's edge, the roof
STOREYS = 2  # so many more
STOREY = 31  # the wall from WALL down to above the door
LAMP = 21  # how high the glass is
SLIM = 0.74  # how wide the tower is at the top beside its foot

scene = np.asarray(island.crop((X, Y, X + W, Y + H))).astype(float)
part = lambda x0, y0, x1, y1: island.crop((x0, y0, x1, y1)).resize(((x1 - x0) * FINE, (y1 - y0) * FINE), Image.LANCZOS)

# the sky goes on where the old roof was
a, b = 1472 - X, 1580 - X
for y in range(TOP - 6 - Y, 318 - Y):
    left, right = scene[y, a - 6:a].mean(0), scene[y, b:b + 6].mean(0)
    share = np.linspace(0, 1, b - a)[:, None]
    scene[y, a:b] = left * (1 - share) + right * share

# one storey without its windows: the wall beside them is drawn over them
storey = part(1480, WALL, 1574, WALL + STOREY)
blind = storey.copy()
for x0, x1, off in ((1492, 1502, 10), (1547, 1557, -11)):
    patch = part(x0 + off, 277, x1 + off, 298)
    soft = Image.new('L', patch.size, 0)
    ImageDraw.Draw(soft).rectangle((5, 5, patch.width - 6, patch.height - 6), fill=255)
    blind.paste(patch, ((x0 - 1480) * FINE, (277 - WALL) * FINE), soft.filter(ImageFilter.GaussianBlur(3)))

tall = LAMP + STOREYS * STOREY  # by so much the roof goes up
high = FOOT - TOP + tall + 6
sheet = Image.new('RGBA', (130 * FINE, high * FINE))  # the tower alone; its middle is the sheet's
at = lambda y: (y - (TOP - tall)) * FINE  # a height on the island as a row of the sheet
side = (1526 - 65)
wall = Image.new('RGBA', sheet.size)
rows = [(storey, WALL), (blind, WALL - STOREY), (storey, WALL - 2 * STOREY)]
wall.paste(part(1480, WALL + STOREY, 1574, FOOT + 2), ((1480 - side) * FINE, at(WALL + STOREY)))
for picture, y in rows:  # each reaches a little over the one below it, and fades there
    over = part(1480, WALL + STOREY, 1574, WALL + STOREY + 4)
    whole = Image.new('RGB', (picture.width, picture.height + over.height))
    whole.paste(picture, (0, 0))
    whole.paste(over, (0, picture.height))
    fades = Image.fromarray(np.repeat((255 * np.clip((whole.height - np.arange(whole.height)) / over.height, 0, 1)).astype(np.uint8)[:, None], whole.width, 1))
    wall.paste(whole, ((1480 - side) * FINE, at(y)), fades)
cut = Image.new('L', sheet.size, 0)
ImageDraw.Draw(cut).polygon([((LEFT + 1 - side) * FINE, 0), ((RIGHT - 2.5 - side) * FINE, 0), ((RIGHT - side) * FINE, at(FOOT)), ((LEFT + 2 - side) * FINE, at(FOOT))], fill=255)
wall.putalpha(cut)
roof = part(1470, TOP, 1580, EAVES + 1).convert('RGBA')
cut = Image.new('L', roof.size, 0)
ImageDraw.Draw(cut).polygon([((x - 1470) * FINE, (y - TOP) * FINE) for x, y in ((1523, 200), (1527, 200), (1528, 209), (1572, 260), (1571, 263), (1566, 265.5), (1524, 266.5), (1484, 265), (1477.5, 263), (1477, 260), (1521, 209))], fill=255)
roof.putalpha(cut.filter(ImageFilter.GaussianBlur(1.2)))

# slimmer towards the top, row by row
top = WALL - STOREYS * STOREY  # where the wall ends now
slim = lambda y: SLIM + (1 - SLIM) * min(1, max(0, (y - top) / (FOOT - top)))
pixels, out = np.asarray(wall).astype(float), np.zeros((sheet.height, sheet.width, 4))
across = np.arange(sheet.width)
for row in range(at(top), sheet.height):
    from_x = (across - sheet.width / 2) / slim(row / FINE + TOP - tall) + sheet.width / 2
    for k in range(4):
        out[row, :, k] = np.interp(from_x, across, pixels[row, :, k], left=0, right=0)
wall = Image.fromarray(out.round().astype(np.uint8), 'RGBA')

middle, half = sheet.width / 2, (RIGHT - LEFT) / 2 * SLIM * FINE
line, stone, iron = (58, 44, 40, 255), (176, 164, 150, 255), (62, 66, 62, 255)
draw = ImageDraw.Draw(sheet)
glass = (middle - half * 0.68, at(top - LAMP - 1), middle + half * 0.68, at(top - 2))
draw.rectangle(glass, fill=(255, 226, 150, 255), outline=iron, width=5)
for k in (-0.42, 0, 0.42):
    draw.line((middle + half * k, glass[1], middle + half * k, glass[3]), fill=iron, width=4)
sheet.alpha_composite(wall)
draw = ImageDraw.Draw(sheet)
draw.rounded_rectangle((middle - half * 1.22, at(top - 3), middle + half * 1.22, at(top + 2)), 6, fill=stone, outline=line, width=4)  # the gallery and its railing
for k in range(9):
    x = middle + half * 1.14 * (k / 4 - 1)
    draw.line((x, at(top - 10), x, at(top - 3)), fill=iron, width=3)
draw.line((middle - half * 1.16, at(top - 10), middle + half * 1.16, at(top - 10)), fill=iron, width=4)
small = roof.resize((round(roof.width * SLIM), round(roof.height * SLIM * 1.05)), Image.LANCZOS)
sheet.alpha_composite(small, (round(middle - (1526 - 1470) * FINE * SLIM), round(glass[1]) + 5 - small.height))

# the windows, for their light: the dark of the two storeys with windows, slimmed like the wall
lit = Image.new('L', sheet.size, 0)
draw = ImageDraw.Draw(lit)
for y in (WALL, WALL - 2 * STOREY):
    for x0, x1, first in ((1494.6, 1499.4, 281), (1549.8, 1553.6, 283)):
        y0, y1 = first + y - WALL, 294 + y - WALL
        s = slim((y0 + y1) / 2)
        draw.rounded_rectangle((middle + (x0 - 1526) * s * FINE, at(y0), middle + (x1 - 1526) * s * FINE, at(y1)), 8, fill=255)
draw.rectangle(glass, fill=255)
for k in (-0.42, 0, 0.42):
    draw.line((middle + half * k, glass[1], middle + half * k, glass[3]), fill=0, width=4)
roofed = Image.new('L', sheet.size, 0)
roofed.paste(small.getchannel('A'), (round(middle - (1526 - 1470) * FINE * SLIM), round(glass[1]) + 5 - small.height))
lit = Image.fromarray(np.minimum(np.asarray(lit), 255 - np.asarray(roofed)))

# into the picture, at its size
grow = WIDE / W
picture = Image.fromarray(scene.round().astype(np.uint8)).resize((WIDE, round(H * grow)), Image.LANCZOS).convert('RGBA')
spot = (round((side - X) * grow), round((TOP - tall - Y) * grow))
fit = lambda layer: layer.resize((round(layer.width / FINE * grow), round(layer.height / FINE * grow)), Image.LANCZOS)
tower = fit(sheet)
picture.alpha_composite(tower, spot)
# what stands before its foot is painted there again
front = island.crop((X, Y, X + W, Y + H)).resize(picture.size, Image.LANCZOS)
before = Image.new('L', picture.size, 0)
edge = [((x - X) * grow, (y - Y) * grow) for x, y in ((1470, 334), (1489, 336.5), (1526, 338.5), (1536, 338), (1536.5, 332), (1549, 332), (1552, 338), (1566, 335), (1580, 334), (1580, 360), (1470, 360))]
ImageDraw.Draw(before).polygon(edge, fill=255)
picture.paste(front, (0, 0), before.filter(ImageFilter.GaussianBlur(0.6)))
picture = picture.convert('RGB').crop((0, 0, WIDE, HIGH))

# dusk: blue from above, the last warm light over the sea
light = np.asarray(picture).astype(float) / 255
ys, xs = np.mgrid[0:HIGH, 0:WIDE]
sea = (342 - Y) * grow  # the horizon
rest = np.exp(-((ys - sea) / np.where(ys < sea, 80, 34)) ** 2)  # the sea gives it back, so nothing that stands there is cut in two
tone = np.array([0.30, 0.38, 0.60]) + 0.10 * (ys / HIGH)[..., None] * np.array([1, 0.9, 0.5]) + rest[..., None] * np.array([0.42, 0.22, 0.10]) * (1 - 0.35 * (xs / WIDE))[..., None]
light = light * tone
draws = np.random.default_rng(7)
for x, y, bright in zip(draws.uniform(10, WIDE - 10, 34), draws.uniform(6, 170, 34), draws.uniform(0.15, 0.6, 34)):  # the first stars
    light += (bright * (1 - y / 200) * np.exp(-((xs - x) ** 2 + (ys - y) ** 2) / 1.1))[..., None] * np.array([1, 0.97, 0.88])
glow = np.zeros((HIGH, WIDE))
lx, ly = spot[0] + tower.width / 2, spot[1] + (glass[1] + glass[3]) / 2 / FINE * grow
far = np.hypot(xs - lx, ys - ly)
glow += 0.55 * np.exp(-(far / 26) ** 1.3) + 0.20 * np.exp(-far / 90)
for way in (-1, 1):  # the beam, both ways, wider and fainter with the distance
    along = (xs - lx) * way
    reach = np.clip(along, 0, None)
    beam = np.exp(-((ys - ly + 0.05 * along) / (5 + 0.085 * reach)) ** 2) * np.exp(-reach / 330) * np.clip(along / 14, 0, 1)
    glow += 0.42 * beam
mask = np.zeros((HIGH, WIDE))
lamps = np.asarray(fit(lit)).astype(float) / 255
mask[spot[1]:spot[1] + lamps.shape[0], spot[0]:spot[0] + lamps.shape[1]] = lamps
near = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float) / 255
warm = np.array([1.0, 0.83, 0.50])
light = 1 - (1 - light.clip(0, 1)) * (1 - (glow + 0.35 * near).clip(0, 0.92)[..., None] * warm)
light = light * (1 - mask[..., None]) + mask[..., None] * np.array([1.0, 0.89, 0.62])
save(Image.fromarray((light.clip(0, 1) * 255).round().astype(np.uint8)), 'story-lighthouse', 90)
