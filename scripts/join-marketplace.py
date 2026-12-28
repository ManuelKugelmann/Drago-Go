"""What stands on the market and at the station of the ember train: public/art/market/*.webp. Joined out of our own painted board and the things we have.

Usage: python scripts/join-marketplace.py [part ...]     parts: fruit scales supplies price tray weight platform clock face board
Seen from the front at a slight distance, light from the upper left, METRE px to a metre (a young dragon is one metre tall, src/data/sizes.js). A stall is two pictures of
one size, <stall>-back and <stall>: whoever sells stands between them; the crates on the counter of the fruit stall are empty, and fruit-rims, their front boards once
more, is laid over what the game puts into them. PLACES says in px where the ground is, where the seller's feet are (a young dragon on
a step behind the counter; a grown one stands on the floor), where the scales and the tray stand, from where the price board hangs down, and where the game writes or draws something.
clock-face is the dial of that clock from near, for reading the time; the hands of both are in join-bundles.py.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from joinery import ART, FINE, OAK, PALE, noise, rope
from smithy import AGED, INK, INSIDE, PLATE, TAR, TEAK, WALNUT, Bench, along, bent, box, coil, disc, metal, outline, rivets, worn

METRE = 250
FONT = 'C:/Windows/Fonts/trebucbd.ttf'  # as on the toys (join-toys.py)
WIDE, HIGH, GROUND, TOP = 660, 600, 586, 436  # of a stall; TOP: the front edge of its counter
PLACES = {
    'stall': {'size': (WIDE, HIGH), 'ground': GROUND, 'counter': TOP, 'seller': (330, 498), 'floor': 556, 'price': (372, 452), 'scales': (182, 432), 'tray': (330, 432)},
    'crates': [{'x': 92 + i * 119, 'foot': (404, 427), 'wide': 92, 'high': 60} for i in range(5)], 'rims': {'at': (0, 404), 'size': (WIDE, 40)},  # foot: of the row at the back, of the one in front
    'free': {'scales': {'x': 456, 'foot': 434, 'wide': 280, 'high': 120}, 'supplies': {'x': 330, 'foot': 434, 'wide': 540, 'high': 90}},  # what lies on the counter
    'lantern': (290, 158, 76),  # where its handle hangs, how high it is (things/lantern); between the two pictures
    'price': {'size': (150, 112), 'hangs': 4, 'writing': (18, 28, 132, 100)}, 'tray': {'size': (440, 190), 'inside': (34, 24, 406, 140)},
    'platform': {'size': (500, 120), 'floor': 30}, 'clock': {'size': (200, 640), 'ground': 632, 'dial': (100, 92, 66)}, 'clock-face': {'size': (680, 680), 'dial': (340, 340, 300)},
    'board': {'size': (360, 440), 'ground': 432, 'writing': (62, 84, 298, 276)},
}
WEIGHTS = {50: ('things/scoop-weight-1', 26), 100: ('things/scoop-weight-2', 21), 200: ('market/weight-200', 36), 500: ('things/scoop-weight-3', 42), 1000: ('things/scoop-weight-4', 62), 2000: ('things/scoop-weight-5', 76)}  # gram: picture, how wide on the counter
CLOTHS = {'fruit': ((120, 124, 98), (188, 180, 156)), 'scales': ((146, 104, 88), (192, 176, 152)), 'supplies': ((108, 116, 122), (184, 178, 164))}


def awning(p, tones, seed):
    """Cloth over a frame, coming down to the front, faded by the sun; broad stripes, a hem of tongues that hangs down."""
    rng, (gx, gy) = np.random.default_rng(seed), p.grid()
    ridge, lip, hem, stripes = 34, 132, 168, 9
    half = np.where(gy < lip, 246 + (gy - ridge) / (lip - ridge) * 72, 318)
    aside = (gx - WIDE / 2) / half
    sag = 7 * (1 - np.clip(aside, -1, 1) ** 2)
    part = (aside + 1) / 2 * stripes
    tongue = 13 * np.sqrt(np.clip(1 - (2 * (part % 1) - 1) ** 2, 0, 1))
    stripe = (np.floor(part).astype(int) % 2)[..., None]
    weave = 1 + 0.03 * noise(rng, *gx.shape, FINE, 7 * FINE) + 0.03 * noise(rng, *gx.shape, 7 * FINE, FINE) + 0.05 * noise(rng, *gx.shape, 30 * FINE, 44 * FINE)
    colour = (np.array(tones[0], np.float32) * (1 - stripe) + np.array(tones[1], np.float32) * stripe) * weave[..., None]
    folds = 0.05 * np.sin(aside * 13 + 0.8 * np.sin(aside * 5)) + 0.035 * np.sin(aside * 31 + 2)
    down = np.clip((gy - ridge) / (lip - ridge), 0, 1)
    seams = np.clip(1 - np.abs(part - np.round(part)) / stripes * 2 * half / 1.1, 0, 1)
    lit = 0.9 + 0.2 * down ** 0.8 + folds * (0.4 + 0.6 * down) - 0.1 * np.clip(aside, 0, 1)
    hang = np.minimum(np.minimum(gy - lip - sag + 3, hem - 12 + sag * 0.6 + tongue - gy), (1 - np.abs(aside)) * half)
    p.shape(hang * FINE, colour * (0.8 + 1.3 * folds - 0.12 * np.clip(1 - (gy - lip - sag) / 9, 0, 1) - 0.15 * seams)[..., None], 0.35, line=0.8, round_=2, strength=0.08, tone=INK)
    top = np.minimum(np.minimum(gy - ridge + 3 * np.cos(aside * 3), lip + sag - gy), (1 - np.abs(aside)) * half)
    p.shape(top * FINE, colour * (lit - 0.16 * seams)[..., None], 0.4, line=0.8, round_=3, strength=0.12, tone=INK)


def frame():
    p = Bench(WIDE, HIGH)
    for x in (96, 564): p.lay(TAR, (x, 60), (x, 562), 13, 10 + x, shade=0.2, light=0.6)
    p.lay(TAR, (84, 118), (576, 118), 13, 12, shade=0.3)
    p.shape(outline(p, [(100, 44), (560, 44), (640, 150), (20, 150)]) * FINE, worn(p, (74, 62, 54), 13), 0, line=0, strength=0)  # the cloth from below
    return p


def shelf(p, y):
    p.lay(TEAK, (88, y), (572, y), 11, 20 + y, shade=0.35)
    for x in (104, 556): p.lay(TAR, (x, y + 4), (x + (18 if x < 300 else -18), y + 28), 8, 30 + x, shade=0.3)


def counter(p):
    for x in (50, 610): p.lay(WALNUT, (x, 116), (x, GROUND - 2), 17, 40 + x, shade=0.35, light=0.7)
    p.shape(box(p, 44, 446, 616, GROUND - 10, 2) * FINE, INSIDE, 0, line=0, strength=0)
    for i in range(4): p.lay((TEAK, WALNUT, TEAK, WALNUT)[i], (44, 468 + i * 30), (616, 468 + i * 30), 29, 50 + i, shade=0.35)
    for x in (50, 330, 610): p.lay(WALNUT, (x, 450), (x, GROUND - 2), 17, 60 + x, shade=0.4, light=0.7); rivets(p, [(x, 468 + i * 30) for i in range(4)], 2.2)
    for i, (y, high, half) in enumerate(((404, 11, 262), (416, 13, 274), (429, 15, 288))): p.lay(np.array(OAK) * (0.92 + 0.05 * i), (WIDE / 2 - half, y), (WIDE / 2 + half, y), high, 70 + i, shade=0.15, light=0.5)
    p.lay(TEAK, (30, 443), (630, 443), 16, 75, shade=0.45)


def rim(p, x, foot, wide, seed, high=24, tone=OAK):
    left, right = x - wide / 2, x + wide / 2
    p.lay(tone, (left, foot - high / 2), (right, foot - high / 2), high, seed + 1, shade=0.4)
    for side in (left + 5, right - 5): p.lay(np.array(tone) * 1.06, (side, foot - high - 3), (side, foot), 9, seed + 2, shade=0.3, light=0.5); rivets(p, [(side, foot - high * 0.7), (side, foot - high * 0.3)], 1.6)


def crate(p, x, foot, wide, seed, fruit=None, size=28, rows=3, high=24, turn=26):
    """An open box, seen a little from above; full of one kind, or empty."""
    rng, back = np.random.default_rng(seed), foot - high - rows * size * 0.4
    left, right = x - wide / 2, x + wide / 2
    p.shape(outline(p, [(left + 7, back), (right - 7, back), (right - 1, foot - 6), (left + 1, foot - 6)]) * FINE, np.array(INSIDE) * 1.1, 0.35, line=0.8, tone=INK)
    if not fruit:
        for k in range(3): p.lay(np.array(TAR) * (0.86 + 0.09 * k), (left + 7 - k, back + 12 + k * 10), (right - 7 + k, back + 12 + k * 10), 10, seed + 5 + k, shade=0.15, light=0.3)
        for side, lean in ((left + 6, -4), (right - 6, 4)): p.lay(np.array(OAK) * 0.7, (side, back + 2), (side + lean, foot - 8), 7, seed + 9, shade=0.2, light=0.3)
    p.lay(np.array(OAK) * 0.86, (left + 5, back + 1), (right - 5, back + 1), 9, seed, shade=0.2)
    for row in range(rows if fruit else 0):
        many = max(2, int(round((wide - size * 0.7) / (size * 0.74))))
        for k in rng.permutation(many):
            at = left + size * 0.62 + (wide - size * 1.24) * (k + (0.25 if row % 2 else -0.05) * (1 if many > 3 else 0)) / (many - 1)
            p.paste(fruit, min(right - size * 0.5, at), back + size * 0.72 + row * size * 0.4 + rng.uniform(-1.5, 1.5), size * rng.uniform(0.92, 1.06), rng.uniform(-turn, turn), rng.uniform(0.9, 1.04), 0.4)
    rim(p, x, foot, wide, seed, high)


def thing(p, name, x, foot, wide, turn=0, tone=1.0, shade=0.4):
    p.paste(f'things/{name}', x, foot, wide, turn, tone, shade)


def fruit():
    back = frame(); shelf(back, 272)
    for name, x, wide in (('supply-honey', 138, 56), ('supply-honey', 198, 46), ('supply-pumpkin', 448, 62), ('bowl', 520, 78)): thing(back, name, x, 267, wide, tone=0.86)
    for x in (128, 176, 484, 532): back.paste('things/food-cress', x, 330, 40, 180, 0.84, 0.2)  # herbs hung up to dry
    front = Bench(WIDE, HIGH); counter(front)
    rims = Bench(WIDE, HIGH)
    for i in range(5): crate(front, 92 + i * 119, 437, 112, 100 + i * 7); rim(rims, 92 + i * 119, 437, 112, 100 + i * 7)
    crate(front, 112, GROUND, 120, 248, 'things/berry', 25, high=46)
    crate(front, 552, GROUND, 116, 160, 'things/food-cress', 40, rows=2, high=46, turn=12)
    for x, foot, wide in ((212, 584, 70), (264, 588, 58), (236, 592, 46)): thing(front, 'supply-pumpkin', x, foot, wide)
    awning(front, CLOTHS['fruit'], 5)
    (x, y), (wide, high) = PLACES['rims']['at'], PLACES['rims']['size']
    return {'fruit-back': back.done(), 'fruit': front.done(), 'fruit-rims': rims.done().crop((x, y, x + wide, y + high))}


def scales():
    back = frame(); shelf(back, 272)
    for name, x, wide in (('supply-flour', 140, 62), ('supply-flour', 202, 54), ('supply-honey', 452, 46), ('supply-cheese', 520, 82)): thing(back, name, x, 267, wide, tone=0.86)
    front = Bench(WIDE, HIGH); counter(front)
    for name, x, foot, wide in (('supply-flour', 128, 584, 92), ('supply-flour', 206, 589, 84), ('supply-water', 552, 586, 92)): thing(front, name, x, foot, wide)
    awning(front, CLOTHS['scales'], 6)
    return {'scales-back': back.done(), 'scales': front.done()}


def supplies():
    back = frame()
    for i, x in enumerate((130, 146, 163, 181)): back.lay((OAK, PALE, OAK, TEAK)[i], (x + 6, 176 + i * 9), (x, 560), 15, 200 + i, shade=0.35, light=0.6)
    for x, y in ((468, 204), (528, 196)):
        back.lay(TAR, (x, 124), (x, y - 22), 6, 210 + x, shade=0.2); coil(back, x, y + 18, 54, 84, 4, 220 + x)
    shelf(back, 340)
    thing(back, 'supply-hay', 520, 335, 74, tone=0.86); thing(back, 'material-fibre', 458, 335, 42, tone=0.86)
    front = Bench(WIDE, HIGH); counter(front)
    thing(front, 'supply-planks', 166, 588, 196); thing(front, 'supply-planks', 172, 510, 176)
    for name, x, foot, wide in (('stone-1', 508, 584, 100), ('stone-3', 582, 588, 92), ('stone-1', 544, 594, 72)): thing(front, name, x, foot, wide)
    awning(front, CLOTHS['supplies'], 8)
    return {'supplies-back': back.done(), 'supplies': front.done()}


def price():
    """The board the game writes a price on; it hangs from the edge of the counter on two cords."""
    p = Bench(*PLACES['price']['size'])
    for x in (30, 120): rope(p, [(x, 4), (x, 30)], 4.5, x)
    for i, tone in enumerate((OAK, PALE, OAK)): p.lay(np.array(tone) * 0.98, (8, 40 + i * 24), (142, 40 + i * 24), 25, 5 + i, shade=0.3, light=0.7)
    for x in (30, 120): rivets(p, [(x, 33)], 3)
    return {'price': p.done()}


def tray():
    """Seen from above at a slant: a flat dish of boards, dark felt in it."""
    p = Bench(*PLACES['tray']['size']); rng = np.random.default_rng(3)
    p.shape(outline(p, [(26, 14), (414, 14), (436, 176), (4, 176)]) * FINE, np.array(TAR), 0, line=0.9, tone=INK)
    felt = outline(p, [(36, 26), (404, 26), (416, 146), (24, 146)])
    down = (p.grid()[1] - 26) / 120
    p.shape(felt * FINE, np.array((86, 92, 78), np.float32) * (0.78 + 0.26 * np.clip(down, 0, 1) + 0.03 * noise(rng, *felt.shape, 2 * FINE, 2 * FINE))[..., None], 0, line=0.7, round_=4, strength=-0.3, tone=INK)
    p.lay(np.array(OAK) * 0.92, (26, 19), (414, 19), 13, 4, shade=0.4, light=0.6)
    for a, b, seed in (((28, 16), (13, 164), 5), ((412, 16), (427, 164), 6)): p.lay(OAK, a, b, 17, seed, shade=0.4, light=0.4)
    p.lay(PALE, (2, 163), (438, 163), 31, 7, shade=0.5)
    rivets(p, [(18, 163), (422, 163)], 3)
    return {'tray': p.done()}


def weight():
    """Two hundred gram: a cone with a ring, beside the four of the kitchen (cut-scoops.py): a disc, a small and a large one with a knob, one with a handle.
    The cone is the painted large one, without its knob and narrower towards the top."""
    painted = Image.open(ART / 'things/scoop-weight-3.webp').convert('RGBA'); wide, top, slim, fine = 113, 52, 0.56, 4
    body = Image.new('RGBA', (wide, painted.height - top + 2)); body.paste(painted.crop((0, top, painted.width, painted.height)), (4, 0)); tall = body.height  # clear all round, for soft edges
    body = body.convert('RGBa').resize((wide * fine, tall * fine), Image.Resampling.BICUBIC); w, h = body.size; out = w * (1 / slim - 1) / 2
    body = body.transform((w, h), Image.Transform.QUAD, (-out, 0, 0, h, w, h, w + out, 0), Image.Resampling.BICUBIC).resize((wide, tall), Image.Resampling.BOX)
    p = Bench(120, 156); gx, gy = p.grid(); x, y, r, thick = 60, 25, 16, 5.6
    far = np.hypot(gx - x, gy - y); tube = np.clip((far - r) / thick, -1, 1); across, down = (gx - x) / np.maximum(far, 1), (gy - y) / np.maximum(far, 1)
    lit = 0.62 + 0.42 * np.clip(-(across * 0.6 + down * 0.8) * tube + 0.75 * np.sqrt(1 - tube ** 2), 0, 1) + 0.5 * np.exp(-((tube * np.sign(-(across + down)) - 0.35) / 0.22) ** 2) * np.clip(-(across * 0.7 + down * 0.7), 0, 1)
    p.shape((thick - np.abs(far - r)) * FINE, np.array((178, 146, 100), np.float32) * lit[..., None], 0, line=1.3, round_=0, strength=0, tone=INK)
    done = Image.new('RGBA', (120, 156)); done.alpha_composite(body.convert('RGBA'), (round(60 - wide / 2), 155 - tall)); done.alpha_composite(p.done())
    return {'weight-200': done}


def platform():
    """Two metres of it, joining on to themselves."""
    wide = PLACES['platform']['size'][0]; p = Bench(wide * 3, 120)
    p.shape(box(p, -20, 44, wide * 3 + 20, 116, 2) * FINE, np.array(INSIDE) * 0.8, 0, line=0, strength=0)
    for k in range(7): p.lay(WALNUT, (wide * k / 2 + 60, 50), (wide * k / 2 + 60, 118), 24, 10 + k % 2, shade=0.3, light=0.7)
    p.lay(TAR, (-20, 92), (wide * 3 + 20, 92), 13, 14, shade=0.35)
    p.shape(box(p, -20, 6, wide * 3 + 20, 50, 1) * FINE, np.array(TAR) * 0.8, 0, line=0, strength=0)
    for k in range(-1, 4):
        for row, (y, high) in enumerate(((8, 11), (20, 14), (35, 17))):
            shift = (0, 170, 80)[row]
            for piece in range(2): p.lay(np.array((TEAK, OAK, TEAK)[row]) * (0.95 + 0.07 * piece), (k * wide + shift + piece * 250, y), (k * wide + shift + piece * 250 + 249, y), high, 20 + row * 2 + piece, shade=0.1, light=0.4)
        for piece in range(2): p.lay(np.array(WALNUT) * (1 + 0.05 * piece), (k * wide + piece * 250 + 20, 52), (k * wide + piece * 250 + 269, 52), 19, 30 + piece, shade=0.45); rivets(p, [(k * wide + piece * 250 + x, 52) for x in (32, 257)], 2.6)
    return {'platform': p.done().crop((wide, 0, wide * 2, 120))}


def dial(p, x, y, r, seed=6):
    """The white of a clock with its strokes, in a ring of iron and one of brass."""
    big = r / 66
    metal(p, disc(p, x, y, r + 14 * min(big, 2.4)), PLATE, seed - 1, round_=9); metal(p, disc(p, x, y, r + 7 * min(big, 2.2)), AGED, seed, round_=5)
    gx, gy = p.grid(); far, turn = np.hypot(gx - x, gy - y), np.arctan2(gy - y, gx - x)
    rng = np.random.default_rng(7)
    face = np.array((226, 214, 186), np.float32) * (1 + (0.03 if big < 2 else 0.014) * noise(rng, *gx.shape, 16 * FINE, 16 * FINE) - 0.12 * np.clip((far - r * 0.72) / (r * 0.28), 0, 1) ** 2)[..., None]
    for many, inner, thick, ink in ((60, 0.9, 0.7 * big, 0.55), (12, 0.76 if big < 2 else 0.86, 2.1 * big, 0.85)):
        off = np.abs((turn / (2 * np.pi) * many + 0.5) % 1 - 0.5) * 2 * np.pi / many * far
        mark = np.clip((thick - off) * FINE / 1.5 + 0.5, 0, 1) * np.clip((far - r * inner) * FINE / 1.5, 0, 1) * np.clip((r * 0.95 - far) * FINE / 1.5, 0, 1) * ink
        if many == 60 and big > 2: mark *= np.abs((turn / (2 * np.pi) * 12 + 0.5) % 1 - 0.5) > 0.1  # none under the strokes of the hours
        face = face * (1 - mark[..., None]) + np.array(INK, np.float32) * mark[..., None]
    p.shape((r - far) * FINE, face, 0, line=0.8, round_=4, strength=-0.25, tone=INK)


def face():
    """The clock from near, to read the time from it: with its numbers."""
    p = Bench(*PLACES['clock-face']['size']); x, y, r = PLACES['clock-face']['dial']
    dial(p, x, y, r)
    sheet = Image.new('L', (p.size[0] * FINE, p.size[1] * FINE)); draw, font = ImageDraw.Draw(sheet), ImageFont.truetype(FONT, 58 * FINE)
    for hour in range(1, 13):
        turn = hour * np.pi / 6
        draw.text(((x + 0.71 * r * np.sin(turn)) * FINE, (y - 0.71 * r * np.cos(turn)) * FINE), str(hour), 255, font, 'mm')
    p.over(np.broadcast_to(np.array(INK, np.float32), p.rgb.shape), np.asarray(sheet, np.float32) / 255 * 0.88)
    return {'clock-face': p.done()}


def clock():
    p = Bench(*PLACES['clock']['size']); x, y, r = PLACES['clock']['dial']
    metal(p, box(p, x - 8, y + r, x + 8, 600, 4), PLATE, 1, round_=8)
    for top, half in ((190, 13), (420, 13), (556, 16)): metal(p, box(p, x - half, top, x + half, top + 12, 4), AGED, top, round_=5)
    metal(p, outline(p, [(x - 14, 568), (x + 14, 568), (x + 24, 606), (x + 34, 632), (x - 34, 632), (x - 24, 606)]), PLATE, 3, round_=9)
    for side in (-1, 1): metal(p, along(p, bent((x + side * 6, 250), (x + side * 34, 226), (x + side * 40, 196), (x + side * 26, 172)), 3.4), PLATE, 4, line=0.7, round_=3.4)
    dial(p, x, y, r)
    metal(p, outline(p, bent((x - 30, y - r - 12), (x - 12, y - r - 18), (x, y - r - 24), (x + 12, y - r - 18), (x + 30, y - r - 12), steps=8)), PLATE, 8, round_=6)
    return {'clock': p.done()}


def board():
    """For the timetable: a dark slate in a frame between two posts, a small roof over it."""
    p = Bench(*PLACES['board']['size']); x0, y0, x1, y1 = PLACES['board']['writing']; rng = np.random.default_rng(4)
    for x in (40, 320): p.lay(WALNUT, (x, 44), (x, 431), 19, x, shade=0.3, light=0.7)
    p.lay(TAR, (40, 318), (320, 318), 14, 3, shade=0.35)
    slate = box(p, x0 - 4, y0 - 4, x1 + 4, y1 + 4, 2)
    p.shape(slate * FINE, np.array((66, 74, 72), np.float32) * (1 + 0.05 * noise(rng, *slate.shape, 9 * FINE, 24 * FINE) + 0.03 * noise(rng, *slate.shape, 2 * FINE, 9 * FINE))[..., None], 0.2, line=0.7, round_=4, strength=-0.25, tone=INK)
    for a, b, seed in (((x0 - 14, y0 - 10), (x1 + 14, y0 - 10), 5), ((x0 - 14, y1 + 10), (x1 + 14, y1 + 10), 6)): p.lay(OAK, a, b, 17, seed, shade=0.4)
    for x, seed in ((x0 - 10, 7), (x1 + 10, 8)): p.lay(OAK, (x, y0 - 18), (x, y1 + 18), 17, seed, shade=0.4, light=0.6); rivets(p, [(x, y0 - 10), (x, y1 + 10)], 2.6)
    for i, (y, half) in enumerate(((20, 150), (36, 162), (53, 174))): p.lay(np.array((TAR, WALNUT, TAR)[i]) * 1.05, (180 - half, y), (180 + half, y), 20, 9 + i, shade=0.45)
    return {'board': p.done()}


PARTS = {'fruit': fruit, 'scales': scales, 'supplies': supplies, 'price': price, 'tray': tray, 'weight': weight, 'platform': platform, 'clock': clock, 'face': face, 'board': board}

if __name__ == '__main__':
    (ART / 'market').mkdir(exist_ok=True)
    for part in sys.argv[1:] or PARTS:
        for name, picture in PARTS[part]().items(): picture.save(ART / 'market' / f'{name}.webp', quality=88, method=6)
