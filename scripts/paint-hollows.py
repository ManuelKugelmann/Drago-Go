"""Puzzle boards that are places (public/art/boards/): nests of twigs in the moss, of any shape, and a snow field with hollows.

  python scripts/paint-hollows.py   -> nest-0 .. nest-15, nest-in-1, -2, -4, -8, snow-field .webp
A nest is put together from square pieces, one for each of its places. Number of a piece: 1 + 2 + 4 + 8 for a neighbour of the same nest
above, at the right, below, at the left; on the other sides it has a rim of twigs. Where two such neighbours meet and the place between
them belongs to another nest, a corner lies on top: nest-in-1 above right, -2 below right, -4 below left, -8 above left.
The snow field is 4.6 x 4.6 cells large, the 4 x 4 hollows begin 0.3 cells from its edge.
"""
from importlib import import_module
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'boards'
patches = import_module('paint-stones').patches
TILE, FINE, RIM, ROUND = 144, 3, 15, 40  # units of a piece, painted so much larger; width of its rim and radius of its corners
SAVED = 252  # px of a piece as it is saved: on a large screen it is shown about 230 wide
TWIGS = [(150, 116, 76), (126, 94, 60), (172, 140, 96), (108, 80, 52), (138, 110, 78)]
INK = (58, 40, 26)
MOSS = np.array([156, 164, 112], np.float32)


def around(rng, cells):
    """Soft patches that go on at the opposite side."""
    small = rng.random((cells, cells)).astype(np.float32)
    wide = np.asarray(Image.fromarray(np.tile(small, (3, 3))).resize((TILE * 3, TILE * 3), Image.BICUBIC))
    return (wide[TILE:TILE * 2, TILE:TILE * 2] - 0.5) * 2


def strands(pen, rng, path, count, spread, long):
    """Twigs along a way: path(u, off) gives the point at u (px along it) and off (px across it)."""
    for _ in range(count):
        start, off, lean, bend = rng.uniform(*long[:2]), rng.normal(0, spread), rng.normal(0, 0.05), rng.normal(0, 1.6)
        length, thick, colour = rng.uniform(26, 60), rng.uniform(2.0, 3.8), TWIGS[int(rng.integers(len(TWIGS)))]
        for shift in long[2]:
            points = [path(start + shift + length * t, off + lean * length * (t - 0.5) + bend * math.sin(t * math.pi)) for t in np.linspace(0, 1, 9)]
            points = [(x * FINE, y * FINE) for x, y in points]
            pen.line(points, fill=INK + (255,), width=round((thick + 2) * FINE), joint='curve')
            pen.line(points, fill=colour + (255,), width=round(thick * FINE), joint='curve')


# from a point beside the upper edge to the same beside the others: 0 above, 1 right, 2 below, 3 left
TURNED = [lambda u, v: (u, v), lambda u, v: (TILE - v, u), lambda u, v: (TILE - u, TILE - v), lambda u, v: (v, TILE - u)]


def rim(sides, corners):
    """The twigs on the named sides, and around the named corners (0 above right, 1 below right, 2 below left, 3 above left)."""
    big = Image.new('RGBA', (TILE * FINE, TILE * FINE))
    pen = ImageDraw.Draw(big)
    for side in sides:
        turned, before, after = TURNED[side], (side - 1) % 4 in corners, side in corners
        part = Image.new('RGBA', big.size)
        strands(ImageDraw.Draw(part), np.random.default_rng(7 + side), lambda u, off: turned(u, RIM / 2 + 1 + off), 26, 3.1, (0, TILE, (-TILE, 0)))
        keep = Image.new('L', big.size, 0)  # a side ends where the corner begins
        a, b = ROUND if before else 0, TILE - (ROUND if after else 0)
        ImageDraw.Draw(keep).polygon([tuple(c * FINE for c in turned(u, v)) for u, v in ((a, -9), (b, -9), (b, 40), (a, 40))], fill=255)
        big.paste(part, (0, 0), Image.fromarray(np.minimum(np.asarray(keep), np.asarray(part.getchannel('A')))))
    for corner in corners:
        turned = TURNED[corner]
        radius = ROUND - RIM / 2 - 1
        def bow(u, off):
            turn = min(max(u / radius, 0), math.pi / 2)  # around the corner, before and after it straight on
            over, r = u - turn * radius, radius - off
            return turned(TILE - ROUND + r * math.sin(turn) + over * math.cos(turn), ROUND - r * math.cos(turn) + over * math.sin(turn))
        strands(pen, np.random.default_rng(17 + corner), bow, 15, 3.1, (-16, radius * math.pi / 2 - 16, (0,)))
    return big


def piece(number):
    open_at = [side for side in range(4) if not number >> side & 1]
    corners = [corner for corner in range(4) if corner in open_at and (corner + 1) % 4 in open_at]
    rng = np.random.default_rng(4)
    tone = 0.10 * around(rng, 5) + 0.09 * around(rng, 13) + 0.08 * around(rng, 36)
    paint = MOSS * (1 + tone[..., None]) * (1 + around(rng, 4)[..., None] * np.array([0.05, 0.0, -0.05], np.float32))
    y, x = np.mgrid[0:TILE, 0:TILE] + 0.5
    # inside the rim it is darker; the shadow falls from above and from the left
    reach = np.zeros((TILE, TILE))
    for side in open_at:
        far = (y, TILE - x, TILE - y, x)[side] - RIM
        reach = np.maximum(reach, np.clip(1 - far / (22 if side in (0, 3) else 11), 0, 1) ** 1.5)
    paint = paint * (1 - 0.36 * reach[..., None])
    # the hollow where an egg lies
    dx, dy = (x - TILE * 0.51) / (TILE * 0.27), (y - TILE * 0.635) / (TILE * 0.285)
    r = np.sqrt(dx ** 2 + dy ** 2)
    deep = np.clip((1.04 - r) * 7, 0, 1)
    paint = paint * (1 - deep[..., None] * (0.27 + 0.15 * np.clip(-(dx + dy) * r * 0.7, -1, 1)[..., None]))
    lip = np.exp(-((r - 1.07) / 0.05) ** 2) * np.clip((dx + dy) * 0.8, 0, 1)
    paint = paint + (255 - paint) * 0.3 * lip[..., None]
    picture = Image.fromarray(np.clip(paint, 0, 255).astype(np.uint8)).convert('RGBA').resize((TILE * FINE, TILE * FINE), Image.BICUBIC)
    pen = ImageDraw.Draw(picture)
    for _ in range(26):  # dry blades of grass, the same in every piece
        a, b, turn, long = *(rng.uniform(0, TILE, 2)), rng.uniform(0, math.tau), rng.uniform(8, 17)
        for sx in (-TILE, 0, TILE):
            for sy in (-TILE, 0, TILE):
                pen.line([((a + sx + math.cos(turn + k * 0.15) * long * k / 3) * FINE, (b + sy + math.sin(turn + k * 0.15) * long * k / 3) * FINE) for k in range(4)], fill=(190, 178, 124, 255) if long > 12 else (118, 128, 78, 255), width=4)
    # outside of the round corners there is nothing
    shape = Image.new('L', picture.size, 255)
    cut = ImageDraw.Draw(shape)
    for corner in corners:
        turned, edge = TURNED[corner], 4
        cut.polygon([tuple(c * FINE for c in turned(u, v)) for u, v in [(TILE + 1, -1), (TILE - ROUND, -1)] + [(TILE - ROUND + (ROUND - edge) * math.cos(t), ROUND + (ROUND - edge) * math.sin(t)) for t in np.linspace(-math.pi / 2, 0, 24)] + [(TILE + 1, ROUND)]], fill=0)
    for side in open_at:
        cut.polygon([tuple(c * FINE for c in TURNED[side](u, v)) for u, v in ((-1, -1), (TILE + 1, -1), (TILE + 1, 4), (-1, 4))], fill=0)
    picture.putalpha(shape)
    picture.alpha_composite(rim(open_at, corners))
    return picture.resize((SAVED, SAVED), Image.LANCZOS)


def inner(corner):
    """A bit of rim in one corner of a piece: there the nest goes around a place of another one."""
    big = Image.new('RGBA', (TILE * FINE, TILE * FINE))
    turned = TURNED[corner]
    def bow(u, off):
        turn, r = math.pi / 2 + u / 9, max(1.5, RIM / 2 + 1 + off)
        return turned(TILE + r * math.cos(turn), r * math.sin(turn))
    strands(ImageDraw.Draw(big), np.random.default_rng(31 + corner), bow, 12, 2.8, (-12, 10, (0,)))
    keep = Image.new('L', big.size, 0)
    ImageDraw.Draw(keep).polygon([tuple(c * FINE for c in turned(u, v)) for u, v in ((TILE - RIM - 6, 0), (TILE, 0), (TILE, RIM + 6), (TILE - RIM - 6, RIM + 6))], fill=255)
    big.putalpha(Image.fromarray(np.minimum(np.asarray(keep), np.asarray(big.getchannel('A')))))
    return big.resize((SAVED, SAVED), Image.LANCZOS)


def snow_field(cell=180):
    rng, wide = np.random.default_rng(12), round(cell * 4.6)
    size = (wide, wide)
    y, x = np.mgrid[0:wide, 0:wide].astype(np.float32) + 0.5
    height = 7 * patches(rng, size, 6) + 3 * patches(rng, size, 17)
    for a in range(4):
        for b in range(4):
            wobble = 1 + 0.03 * math.sin(a * 2.1 + b)
            dx, dy = (x - (a + 0.8) * cell) / (cell * 0.44 * wobble), (y - (b + 0.8) * cell) / (cell * 0.44)
            r = (np.abs(dx) ** 2.7 + np.abs(dy) ** 2.7) ** (1 / 2.7)
            height += -27 / (1 + np.exp(np.minimum((r - 0.9) * 17, 60))) + 5 * np.exp(-((r - 1.06) / 0.09) ** 2)  # pressed in, with a small wall around it
    slope_y, slope_x = np.gradient(height)
    light = np.clip(0.5 + (slope_x + slope_y * 1.25) * 0.2, 0, 1)[..., None]  # from the upper left
    low = np.clip(-height / 32, 0, 1)[..., None]
    shade, flat, bright = (np.array(c, np.float32) for c in ((126, 150, 184), (205, 217, 230), (248, 249, 247)))
    paint = np.where(light < 0.5, shade + (flat - shade) * light * 2, flat + (bright - flat) * (light - 0.5) * 2)
    paint = paint * (1 - low * 0.3) + np.array([150, 174, 206], np.float32) * low * 0.3
    steps = np.round((paint / 255) * 26) / 26 * 255  # in clear tones, like the painted backdrops
    paint = paint * 0.45 + steps * 0.55 + (rng.random((wide, wide, 1)) - 0.5) * 5
    glint = rng.random((wide, wide)) > 0.99965
    paint[np.asarray(Image.fromarray(np.uint8(glint * 255)).filter(ImageFilter.MaxFilter(3))) > 0] = 255
    # the drift ends in an uneven, round edge with an inked line on its lower side
    dx, dy = np.abs(x - wide / 2) / (wide / 2), np.abs(y - wide / 2) / (wide / 2)
    out = (dx ** 9 + dy ** 9) ** (1 / 9) + 0.015 * patches(rng, size, 9) + 0.008 * patches(rng, size, 24)
    alpha = np.clip((0.975 - out) * wide * 0.3, 0, 1)
    line = np.clip(1 - np.abs(out - 0.968) * wide * 0.22, 0, 1)[..., None] * 0.8
    under = np.clip((out - 0.93) * 20, 0, 1)[..., None] * np.clip((x + y) / wide - 0.75, 0, 1)[..., None]
    paint = paint * (1 - 0.35 * under)
    paint = paint * (1 - line) + np.array([52, 74, 106], np.float32) * line
    return Image.fromarray(np.dstack([np.clip(paint, 0, 255), alpha * 255]).astype(np.uint8))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    pictures = {f'nest-{number}': piece(number) for number in range(16)} | {f'nest-in-{1 << corner}': inner(corner) for corner in range(4)} | {'snow-field': snow_field()}
    for name, picture in pictures.items():
        picture.save(OUT / f'{name}.webp', quality=86, method=6)
    print(len(pictures), round(sum((OUT / f'{name}.webp').stat().st_size for name in pictures) / 1024), 'KB')
