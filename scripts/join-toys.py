"""The toys of the mini-games, put together from the painted things the child then plays with: public/art/things/toy-<game>.webp.

Usage: python scripts/join-toys.py [game ...]
A picture is 100 x 100 units, the toy stands at the bottom centre; it is shown 60 to 110 px wide, so parts are large and few.
Toys nobody has painted parts for are drawn by draw-toys.py. Run again after one of the parts has changed.
"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from garden_brush import painted
from garden_things import Sheet, box_of, calm, old_board

ART = Path(__file__).resolve().parent.parent / 'public/art'
PX, FINE = 200, 5  # px of the picture; px of one unit while it is put together
FONT = 'C:/Windows/Fonts/trebucbd.ttf'
INK, LIGHT = (52, 34, 26), (255, 250, 238)


class Toy:
    def __init__(self):
        self.picture = Image.new('RGBA', (100 * FINE, 100 * FINE))

    def lay(self, piece, x, foot, turn=0, shade=0.4):
        """A piece with its middle at x and its lower edge at foot; it throws a soft shade on what is there already."""
        if turn: piece = piece.rotate(turn, Image.BICUBIC, expand=True)
        spot, whole = (round(x * FINE - piece.width / 2), round(foot * FINE - piece.height)), Image.new('RGBA', self.picture.size)
        whole.paste(piece, spot)
        there = np.asarray(self.picture).astype(np.float32)
        dark = np.asarray(whole.getchannel('A').transform(whole.size, Image.AFFINE, (1, 0, -1.2 * FINE, 0, 1, -1.6 * FINE)).filter(ImageFilter.GaussianBlur(1.6 * FINE)), np.float32)[..., None] / 255
        there[..., :3] *= 1 - dark * shade
        self.picture = Image.alpha_composite(Image.fromarray(there.round().astype(np.uint8)), whole)
        return self

    def put(self, name, x, foot, wide, turn=0, text='', size=0.5, colour=INK, tone=None, lift=0.0, high=None, shade=0.4):
        """A painted part, wide units across. text: written on it, size is its share of the height, lift moves it up. tone: colours it."""
        piece = Image.open(ART / f'{name}.webp').convert('RGBA')
        piece = piece.crop(piece.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
        piece = piece.resize((round(wide * FINE), round((high or wide * piece.height / piece.width) * FINE)), Image.LANCZOS)
        if tone:
            data = np.asarray(piece).astype(np.float32)
            data[..., :3] = np.clip(data[..., :3] * tone, 0, 255)
            piece = Image.fromarray(data.round().astype(np.uint8))
        if text:
            font = ImageFont.truetype(FONT, round(piece.height * size))
            ImageDraw.Draw(piece).text((piece.width / 2, piece.height * (0.5 - lift)), text, (*colour, 255), font, 'mm')
        return self.lay(piece, x, foot, turn, shade)

    def drawn(self, points, colour, blur=0.25):
        layer = Image.new('RGBA', self.picture.size, (*colour, 0))
        ImageDraw.Draw(layer).polygon([(x * FINE, y * FINE) for x, y in points], fill=(*colour, 255))
        self.picture = Image.alpha_composite(self.picture, layer.filter(ImageFilter.GaussianBlur(blur * FINE)))
        return self


SAND, MOSS, SKY, ROSE = (1.0, 0.9, 0.72), (0.86, 0.95, 0.72), (0.82, 0.94, 1.02), (1.0, 0.84, 0.8)
BRIGHT = (1.7, 1.55, 1.35)  # dark wood and brass that must be seen in a dark forest


def pyramid():
    toy = Toy()
    for x, foot, text, block, tone in ((18, 97, '1', 1, SAND), (50, 97, '2', 2, SKY), (82, 97, '1', 1, MOSS), (34, 71, '3', 2, ROSE), (66, 71, '3', 1, None), (50, 45, '6', 2, SAND)):
        toy.put(f'boards/weight-{block}', x, foot, 34, text=text, size=0.6, tone=tone, lift=-0.07)
    return toy


def clock():
    toy = Toy().put('kit/dial', 50, 97, 92)
    at = lambda hour, far: (50 + math.sin(hour * math.pi / 6) * far, 51 - math.cos(hour * math.pi / 6) * far)
    def hand(hour, near, far, wide):
        (x0, y0), (x1, y1) = at(hour, near), at(hour, far)
        side = math.cos(hour * math.pi / 6) * wide / 2, math.sin(hour * math.pi / 6) * wide / 2
        toy.drawn([(x0 - side[0], y0 - side[1]), (x1 - side[0] * 0.6, y1 - side[1] * 0.6), (x1 + side[0] * 0.6, y1 + side[1] * 0.6), (x0 + side[0], y0 + side[1])], INK, 0.15)
    for hour in range(12): hand(hour, 31 if hour % 3 else 28, 36, 3 if hour % 3 else 4.4)
    hand(12, -5, 26, 5.4)
    hand(4, -5, 18, 6.6)
    return toy.drawn([(50 + math.cos(k / 3) * 3.6, 51 + math.sin(k / 3) * 3.6) for k in range(19)], (166, 74, 58), 0.15)


def compare():
    toy = Toy().put('things/scales-post', 50, 97, 44, high=78, tone=BRIGHT).put('things/scales-beam', 50, 33, 78, turn=-7, high=15, tone=BRIGHT)
    for x, foot, berries in ((18, 70, ((18, 65),)), (82, 80, ((75, 75), (89, 75), (82, 68)))):
        toy.put('things/scales-bowl', x, foot, 36, tone=BRIGHT)
        for bx, by in berries: toy.put('things/berry', bx, by, 16)
        toy.lay(rim(), x, foot, shade=0)
    return toy


def rim():
    """The front of a bowl again, over the berries that lie in it."""
    bowl = Toy().put('things/scales-bowl', 50, 50, 36, tone=BRIGHT, shade=0).picture
    box = bowl.getbbox()
    bowl = bowl.crop((box[0], round(box[3] - 7 * FINE), box[2], box[3]))
    return bowl


def lovers():
    return Toy().put('kit/heart', 32, 92, 56, turn=9, text='3', size=0.5, colour=LIGHT, lift=0.05, tone=(0.94, 0.9, 0.9)).put('kit/heart', 70, 62, 48, turn=-10, text='7', size=0.5, colour=LIGHT, lift=0.05, tone=(1.12, 1.12, 1.16))


def articles():
    return Toy().put('kit/sign', 47, 38, 72, turn=2, text='der', tone=SKY).put('kit/sign', 53, 66, 72, turn=-2, text='die', tone=ROSE).put('kit/sign', 47, 95, 72, turn=1, text='das', tone=MOSS)


def sentence():
    return Toy().put('kit/sign', 40, 34, 72, turn=3, text='Ich bin', size=0.5, high=27).put('kit/sign', 60, 64, 50, turn=-3, text='ein', size=0.56, high=27).put('kit/sign', 50, 95, 90, text='Drache.', size=0.56, high=29)


def story():
    """The open book of the lectern, cut from its stone, before a lantern."""
    whole = Image.open(ART / 'encounter/lectern.webp').convert('RGBA')
    edge = [(24, 139), (31, 118), (84, 28), (120, 14), (200, 0), (237, 3), (258, 25), (285, 3), (385, 10), (414, 27), (487, 131), (485, 141), (292, 146), (270, 152), (246, 152), (226, 144), (30, 143)]
    cut = Image.new('L', (whole.width * 4, whole.height * 4))
    ImageDraw.Draw(cut).polygon([(x * 4, y * 4) for x, y in edge], fill=255)
    whole.putalpha(Image.fromarray(np.minimum(np.asarray(cut.resize(whole.size, Image.LANCZOS)), np.asarray(whole.getchannel('A')))))
    book = whole.crop((20, 0, 492, 156))
    return Toy().put('things/lantern', 70, 66, 29, shade=0).lay(book.resize((98 * FINE, round(98 * FINE * book.height / book.width)), Image.LANCZOS), 50, 94, 0, 0.5)


def trio():
    return Toy().put('kit/flint-2', 26, 97, 46, text='2', size=0.62, tone=SKY).put('kit/flint-3', 74, 97, 46, text='3', size=0.62, tone=MOSS).put('kit/flint-1', 50, 63, 46, text='5', size=0.62, tone=ROSE, shade=0.6)  # it lies on the two others


def gems():
    """Three slabs of the floor that make the same, and the dragon stone they turn into."""
    toy = Toy()
    for x, foot, slab, text, turn in ((18, 93, 1, '6', 6), (50, 96, 3, '2·3', 0), (82, 93, 2, '6', -6)): toy.put(f'boards/slab-{slab}', x, foot, 32, turn=turn, text=text, size=0.52)
    return toy.put('kit/gem-0', 50, 60, 36)


def pairs():
    toy = Toy().put('kit/river-back', 50, 62, 54)
    for x, turn in ((26, 6), (74, -6)):
        stone = Toy().put('kit/river', 50, 80, 48).put('kit/heart', 50, 75, 27, shade=0.15)
        toy.lay(stone.picture.crop(stone.picture.getbbox()), x, 97, turn)
    return toy


def path():
    toy = Toy()
    for x, foot, text, tone, name in ((78, 34, '9', SAND, 1), (24, 48, '8', None, 2), (54, 64, '6', SAND, 3), (80, 92, '5', None, 1), (24, 95, '3', SAND, 2)): toy.put(f'kit/flint-{name}', x, foot, 37, text=text, size=0.62, high=28, tone=tone)
    return toy


def maze():
    return Toy().put('things/tunnel', 50, 97, 84).put('things/crystal-1', 13, 97, 17).put('things/crystal-2', 88, 97, 17)


def kitchen():
    toy = Toy().put('things/pot', 50, 97, 92)
    spoon = Image.open(ART / 'things/spoon.webp').convert('RGBA').rotate(180)
    spoon = spoon.crop((0, round(spoon.height * 0.3), spoon.width, spoon.height)).resize((round(22 * FINE), round(46 * FINE)), Image.LANCZOS)
    return toy.lay(spoon, 72, 39, -24, 0.3)


def sudoku():
    """The sheet with its board, a number stone on its corner."""
    sheet = Image.open(ART / 'boards/sheet.webp').convert('RGBA').resize((90 * FINE, 90 * FINE), Image.LANCZOS)
    draw, step, font = ImageDraw.Draw(sheet), 19.5 * FINE, ImageFont.truetype(FONT, 15 * FINE)
    at = lambda k: 6 * FINE + k * step
    for k in range(5):
        for line in ((at(k), at(0), at(k), at(4)), (at(0), at(k), at(4), at(k))): draw.line(line, fill=(*INK, 255), width=round((1.1 if k % 2 else 2.2) * FINE))
    for x, y, text, tone in ((0, 0, '3', INK), (2, 0, '1', INK), (1, 1, '4', (44, 92, 134)), (3, 1, '2', INK), (0, 2, '1', INK), (2, 2, '4', INK), (1, 3, '2', (44, 92, 134))): draw.text((at(x + 0.5), at(y + 0.52)), text, (*tone, 255), font, 'mm')
    return Toy().lay(sheet, 47, 94, 3).put('boards/slab-1', 81, 98, 34, turn=-8, text='3', size=0.66, shade=0.55)


WATER = [(24, 97), (24, 89), (38, 86), (50, 88), (62, 86), (76, 89), (76, 97)]


def bridge():
    toy = Toy().drawn(WATER, (92, 142, 156)).put('things/stone-1', 16.5, 97, 32).put('things/stone-4', 83.5, 97, 32)
    for k in range(5): toy.put('kit/sign', 18 + k * 16, 76 - 6 * (1 - ((k - 2) / 2) ** 2), 17, turn=(2 - k) * 6, high=11)
    return toy.put('boards/slab-1', 50, 62, 40, text='A', size=0.62)


def builder():
    toy = Toy().drawn(WATER, (92, 142, 156)).put('things/stone-1', 17.5, 97, 34).put('things/stone-4', 82.5, 97, 34)
    return toy.put('kit/sign', 32, 74, 52, high=16).put('kit/sign', 76, 74, 38, high=16).put('kit/sign', 46, 57, 60, turn=6, high=16)


def treasure():
    toy = Toy().put('adventure/chest-open', 50, 97, 88)
    for x, foot, k in ((46, 53, 2), (34, 55, 1)): toy.put(f'things/crystal-{k}', x, foot, 15)
    return toy


def double():
    return Toy().put('kit/snow-0', 37, 90, 66).put('kit/snow-0', 80, 93, 34, turn=40)


def slice():  # the game's name; Python's own slice() is not used in here
    """The full bowl of "Obstsalat" (draw-fruit.py), whole fruit behind the cut ones."""
    bowl = [Image.open(ART / f'slice/bowl-{side}.webp').convert('RGBA').resize((round(99 * FINE), round(99 * FINE * 264 / 480)), Image.LANCZOS) for side in ('back', 'front')]
    toy = Toy().lay(bowl[0], 50, 100, shade=0).put('slice/orange', 70, 66, 41, turn=-9, shade=0.3).put('slice/apple', 43, 62, 44, turn=5, shade=0.3)
    return toy.put('slice/melon-cut', 27, 70, 43, turn=-12).put('slice/kiwi-cut', 56, 73, 33, turn=8).lay(bowl[1], 50, 100, shade=0.3)


def ride():
    """A slide of the weathered boards the garden's things are made of, seen a little from above: what is behind lies DEEP to the upper right."""
    toy, sheet = Toy(), Sheet([0, 0, 100, 100], FINE)
    red, deep = calm('#c0503c', .62) * .8, np.float32((10, -9))
    behind = lambda points: [tuple(np.float32(p) + deep) for p in points]
    post, step = old_board(2, None, True), [old_board(k) for k in range(4)]
    ends = [np.float32(p) for p in ((34, 31), (57, 27), (47, 95), (86, 95.5))]  # the chute, from the platform to the ground
    way = [sum(ends[k] * c * (1 - t) ** (3 - k) * t ** k for k, c in enumerate((1, 3, 3, 1))) for t in np.linspace(0, 1, 25)]
    along = [way[min(i + 1, 24)] - way[max(i - 1, 0)] for i in range(25)]
    up = [np.float32((a[1], -a[0])) / np.hypot(*a) for a in along]

    def side(picture, move, dim):
        """A long board bent along the chute."""
        low, high = [p + move for p in way], [p + n * 8 + move for p, n in zip(way, up)]
        wide = picture.shape[1]
        for i in range(24): sheet.lay(picture[:, round(wide * i / 24):round(wide * (i + 1.4) / 24)], [high[i], high[i + 1], low[i + 1], low[i]], dim=dim)
        sheet.contour(high + low[::-1], picture[..., :3].reshape(-1, 3).mean(0) * .3)

    for x in (8, 28): sheet.lay(post, behind(box_of(x, 13, x + 5.5, 97)), line=True, dim=.66)
    sheet.lay(step[1], behind(box_of(6, 15, 36, 20)), line=True, dim=.7)
    for k, y in enumerate((47, 63, 79)): sheet.lay(step[k], [(10, y), (10 + deep[0] + 3, y + deep[1]), (10 + deep[0] + 3, y + deep[1] + 5), (10, y + 5)], line=True, dim=.95)
    for k in range(3): sheet.lay(step[k], [(6 + k * 10.5 + deep[0], 31 + deep[1]), (16.5 + k * 10.5 + deep[0], 31 + deep[1]), (16.5 + k * 10.5, 31), (6 + k * 10.5, 31)], line=True, dim=1.12)
    side(old_board(1, red), deep, .8)
    for i in range(24):  # what one slides on
        a, b = way[i] + up[i] * 1.5, way[i + 1] + up[i + 1] * 1.5
        sheet.lay(old_board(3)[4:-4, 20 + i * 3:i * 3 + 56], [a + deep, b + deep, b, a], dim=1.3)
    lip = way[24] + up[24] * 1.5; sheet.lay(step[2], [lip + deep, lip + deep + (0, 3.4), lip + (0, 3.4), lip], line=True, dim=.9)
    side(old_board(0, red), np.float32((0, 0)), 1.12)
    sheet.lay(step[3], box_of(5, 30, 38, 36), line=True, dim=1.05)
    for x in (8, 28): sheet.lay(post, box_of(x, 13, x + 5.5, 98), line=True, dim=1.02)
    sheet.lay(step[0], box_of(5, 15, 36.5, 20.5), line=True, dim=1.05)
    toy.picture = Image.fromarray((painted(sheet.picture(FINE), 7, waver=.6) * 255).round().astype(np.uint8))
    return toy


TOYS = [ride, slice, pyramid, clock, compare, lovers, articles, sentence, story, trio, gems, pairs, path, maze, kitchen, sudoku, bridge, builder, treasure, double]

if __name__ == '__main__':
    for toy in TOYS:
        if sys.argv[1:] and toy.__name__ not in sys.argv[1:]: continue
        out = ART / f'things/toy-{toy.__name__}.webp'
        toy().picture.resize((PX, PX), Image.LANCZOS).save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
