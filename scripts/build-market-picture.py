"""The picture of the game on the market, public/art/game-market.webp and -wide.webp: the three stalls of join-marketplace.py on the painted town square, somebody who sells and somebody
who comes to buy, by day; and the toy that stands for it in the cavern for playing, public/art/things/toy-market.webp. By code out of our own pictures.

Usage: python scripts/build-market-picture.py [picture|wide|toy ...]     (join-marketplace.py first)
Everything stands on the square of the painting: what is one metre high reaches from its foot up to (foot - HORIZON) / EYE px.
"""
import importlib
import sys

import numpy as np
from PIL import Image, ImageFilter

from joinery import ART

market = importlib.import_module('join-marketplace')
HORIZON, EYE = 675, 1.45  # px from above, in both paintings of the square; metres, how high the eye is
STALL, CRATES = market.PLACES['stall'], market.PLACES['crates']
GOODS = [('things/food-chili', 24, 4), ('things/food-fig', 21, 4), ('things/food-nut', 31, 3), ('things/berry', 25, 4), ('farm/currants', 34, 3)]


def load(name):
    picture = Image.open(ART / f'{name}.webp').convert('RGBA')
    return picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())


sized = lambda picture, wide: picture.resize((max(1, round(wide)), max(1, round(picture.height * wide / picture.width))), Image.LANCZOS)
put = lambda onto, picture, x, foot: onto.alpha_composite(picture, (round(x - picture.width / 2), round(foot - picture.height)))


def dragon(name, high, flipped=False):
    """As it stands in the first picture of its sheet."""
    sheet = Image.open(ART / f'dragons/{name}.webp').convert('RGBA').crop((0, 0, 448, 448))
    one = sheet.crop(sheet.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    one = sized(one, one.width * high / one.height)
    return one.transpose(Image.FLIP_LEFT_RIGHT) if flipped else one


def stall(kind, seller=None):
    """One of the three with what lies on it, in the size it was drawn in."""
    layer = lambda name: Image.open(ART / f'market/{name}.webp').convert('RGBA')
    whole, rng = layer(f'{kind}-back'), np.random.default_rng(4)
    if seller: put(whole, seller, *STALL['seller'])
    whole.alpha_composite(layer(kind))
    if kind == 'fruit':
        for crate, (name, wide, many) in zip(CRATES, GOODS):
            one, (behind, front) = sized(load(name), wide), crate['foot']
            for row in range(3 if wide < 32 else 1):
                for k in range(many):
                    x = crate['x'] + (k - (many - 1) / 2 + (0.18 if row % 2 else -0.18)) * (crate['wide'] - wide) / (many - 0.6)
                    put(whole, one.rotate(rng.uniform(-14, 14), Image.BICUBIC, expand=True), x, behind + (front - behind) * row / 2 if wide < 32 else front)
        whole.alpha_composite(layer('fruit-rims'), market.PLACES['rims']['at'])
    if kind == 'scales':
        x, foot = STALL['scales']; post, beam, bowl = (sized(load(f'things/scales-{part}'), wide) for part, wide in (('post', 62), ('beam', 210), ('bowl', 84)))
        put(whole, post, x, foot)
        for side in (-92, 92): put(whole, bowl, x + side, foot - post.height + 22 + bowl.height)
        put(whole, beam, x, foot - post.height + 34)
        for x, (name, wide) in zip((330, 370, 414, 470, 540), market.WEIGHTS.values()): put(whole, sized(load(name), wide), x, foot)
    if kind == 'supplies':
        for name, wide, x in (('market/planks-5', 184, 170), ('things/material-stone', 48, 312), ('things/material-stone', 42, 352), ('market/rope-1', 44, 420), ('things/material-wood', 58, 500)): put(whole, sized(load(name), wide), x, 434)
    put(whole, layer('price'), STALL['price'][0], STALL['price'][1] + 108)
    return whole


def standing(onto, picture, x, foot, metres_wide, haze=0.0, wide_foot=0.9, feet=()):
    """Sets a picture on the square: its shadow under it, darker where it touches, the air of the painting before it. feet: of somebody who stands on them, shares of its width and height."""
    metre = (foot - HORIZON) / EYE; piece = sized(picture, metres_wide * metre)
    shadow, (wide, high) = np.zeros((onto.height, onto.width), np.float32), (piece.width * wide_foot / 2, 0.2 * metre)
    gy, gx = np.indices(shadow.shape).astype(np.float32)
    for grow, lean, much in ((1.0, 0, 0.42), (1.18, -0.16 * metre, 0.3)):
        far = np.hypot((gx - x - lean) / (wide * grow), (gy - foot + 0.02 * metre) / (high * grow))
        shadow = np.maximum(shadow, much * np.clip((1.12 - far) / 0.34, 0, 1))
    for across, up in feet:
        far = np.hypot((gx - x - (across - 0.5) * piece.width + 0.03 * metre) / (0.15 * metre), (gy - foot + up * piece.height) / (0.05 * metre))
        shadow = np.maximum(shadow, 0.8 * np.clip((1.15 - far) / 0.6, 0, 1))
    ground = np.asarray(onto).astype(np.float32)
    ground[..., :3] *= 1 - shadow[..., None] * (1 - np.array((0.5, 0.42, 0.5), np.float32))
    onto.paste(Image.fromarray(ground.clip(0, 255).astype(np.uint8)))
    own = np.asarray(piece).astype(np.float32); own[..., :3] = own[..., :3] * np.array((1.03, 0.99, 0.95)) * (1 - haze) + np.array((232, 208, 188)) * haze
    put(onto, Image.fromarray(own.clip(0, 255).astype(np.uint8)), x, foot + (picture.height - STALL['ground']) * piece.width / picture.width if picture.size == STALL['size'] else foot)


def picture():
    square = Image.open(ART / 'encounter-town.webp').convert('RGBA')
    standing(square, stall('scales'), 384, 866, 2.64, 0.12)
    standing(square, stall('fruit', dragon('blattwedel', 250)), 96, 938, 2.64, 0.05)
    standing(square, stall('supplies'), 690, 938, 2.64, 0.05)
    buyer = dragon('schneeflitz', 400, True)
    standing(square, buyer, 452, 1040, buyer.width / buyer.height, 0, 0.62, [(0.21, 0.055), (0.58, 0.02)])
    return square.convert('RGB')


def toy():
    """The stall alone, its goods as large as on the other toys: at the size of a hand nothing small is seen."""
    out = Image.new('RGBA', (200, 200)); front = sized(Image.open(ART / 'market/scales.webp').convert('RGBA'), 198); top = 198 - round(front.height * STALL['ground'] / STALL['size'][1])
    out.alpha_composite(front, (1, top)); foot = top + round(front.height * STALL['counter'] / STALL['size'][1])
    for name, wide, x, up in (('things/supply-honey', 32, 42, 0), ('things/supply-pumpkin', 42, 82, 0), ('things/berry', 23, 116, 0), ('things/berry', 23, 136, 0), ('things/berry', 23, 126, 17), ('things/supply-cheese', 40, 167, 0)): put(out, sized(load(name), wide), x, foot - up)
    return out


def wide():
    """For windows wider than high, on the wide painting of the same square: every stall stands where nothing painted is nearer than it."""
    square = Image.open(ART / 'deep/town-wide-behind.webp').convert('RGBA')
    standing(square, stall('scales'), 1430, 960, 2.64, 0.08)
    standing(square, stall('fruit', dragon('blattwedel', 250)), 898, 1120, 2.64)
    standing(square, stall('supplies'), 2018, 1176, 2.64)
    buyer = dragon('schneeflitz', 400, True)
    standing(square, buyer, 1440, 1210, buyer.width / buyer.height, 0, 0.62, [(0.21, 0.055), (0.58, 0.02)])
    return square.crop((212, 0, 2732, 1344)).resize((1800, 960), Image.LANCZOS).convert('RGB')


PARTS = {'picture': ('game-market', picture, dict(quality=80)), 'wide': ('game-market-wide', wide, dict(quality=78)), 'toy': ('things/toy-market', toy, dict(quality=86))}

if __name__ == '__main__':
    for part in sys.argv[1:] or PARTS:
        name, build, how = PARTS[part]; build().save(ART / f'{name}.webp', method=6, **how)
