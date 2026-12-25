"""The toys of the mini-games, put together from the painted things the child then plays with: public/art/things/toy-<game>.webp.

Usage: python scripts/join-toys.py [game ...]
A picture is 100 x 100 units, the toy stands at the bottom centre; it is shown 60 to 110 px wide, so parts are large and few.
Toys nobody has painted parts for are drawn by draw-toys.py. Run again after one of the parts has changed.
"""
import math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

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
    for x, foot, text, tone in ((18, 96, '1', SAND), (50, 96, '2', SKY), (82, 96, '1', MOSS), (34, 69, '3', ROSE), (66, 69, '3', None), (50, 42, '6', SAND)):
        toy.put('kit/brick', x, foot, 34, text=text, size=0.62, tone=tone)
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
    return Toy().put('kit/heart', 32, 92, 56, turn=9, text='3', size=0.5, colour=LIGHT, lift=0.05, tone=(0.92, 0.9, 0.9)).put('kit/heart', 70, 62, 48, turn=-10, text='7', size=0.5, colour=LIGHT, lift=0.05, tone=(0.98, 1.5, 1.45))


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
    return Toy().put('kit/flint-1', 50, 48, 46, text='5', size=0.62, tone=ROSE).put('kit/flint-2', 25, 95, 46, text='2', size=0.62, tone=SKY).put('kit/flint-3', 75, 95, 46, text='3', size=0.62, tone=MOSS)


def gems():
    toy, tones = Toy(), {'gem-0': (0.62, 0.86, 1.0), 'gem-1': (0.82, 0.7, 1.0), 'gem-2': (1.0, 0.68, 0.74)}
    for x, foot, name, turn in ((35, 62, 'gem-2', 6), (66, 62, 'gem-1', -6), (19, 95, 'gem-0', 4), (50, 95, 'gem-0', 0), (81, 95, 'gem-0', -4)): toy.put(f'kit/{name}', x, foot, 30, turn=turn, tone=tones[name])
    return toy


def pairs():
    toy = Toy().put('kit/river-back', 50, 57, 54)
    for x, turn in ((26, 6), (74, -6)):
        stone = Toy().put('kit/river', 50, 80, 48).put('kit/heart', 50, 70, 30, shade=0.15)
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


def nests():
    toy = Toy().put('things/nest', 50, 97, 98, high=46)
    for x, foot, text, tone, turn in ((26, 80, '1', (1.0, 0.95, 0.82), 12), (74, 80, '3', (0.86, 0.95, 0.98), -12), (50, 83, '2', (1.0, 0.88, 0.84), 0)):
        toy.lay(egg(text, tone), x, foot, turn, 0.45)
    front = Toy().put('things/nest', 50, 97, 98, high=46, shade=0).picture
    box = front.getbbox()
    front.paste((0, 0, 0, 0), (0, 0, front.width, round(box[1] + (box[3] - box[1]) * 0.6)))
    return toy.lay(front.crop(front.getbbox()), 50, 97, shade=0.5)


def egg(text, tone):
    """The pebble of the game, as pointed as an egg."""
    size = round(34 * FINE), round(46 * FINE)
    stone = Image.open(ART / 'kit/pebble.webp').convert('RGBA').crop((20, 20, 124, 124)).resize(size, Image.LANCZOS)
    y, x = np.mgrid[0:size[1], 0:size[0]] / np.array([size[1], size[0]]).reshape(2, 1, 1) * 2 - 1
    out = np.hypot(x * (1.02 + 0.2 * np.clip(-y, 0, 1)), y)
    data = np.asarray(stone).astype(np.float32)
    round_ = 1.1 - 0.42 * np.clip(np.hypot(x + 0.3, y + 0.4) - 0.35, 0, 2)
    data[..., :3] = np.clip(data[..., :3] * np.array(tone) * round_[..., None], 0, 255)
    line = np.clip((out - 0.955) * 40, 0, 1)[..., None]
    data[..., :3] = data[..., :3] * (1 - line) + np.array([96, 70, 58]) * line
    data[..., 3] = np.clip((1 - out) * size[0] / 2, 0, 1) * 255
    picture = Image.fromarray(data.round().astype(np.uint8))
    ImageDraw.Draw(picture).text((size[0] / 2, size[1] * 0.42), text, (*INK, 255), ImageFont.truetype(FONT, round(size[1] * 0.46)), 'mm')
    return picture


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


TOYS = [pyramid, clock, compare, lovers, articles, sentence, story, trio, gems, pairs, path, maze, kitchen, nests, bridge, builder, treasure, double]

if __name__ == '__main__':
    for toy in TOYS:
        if sys.argv[1:] and toy.__name__ not in sys.argv[1:]: continue
        out = ART / f'things/toy-{toy.__name__}.webp'
        toy().picture.resize((PX, PX), Image.LANCZOS).save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
