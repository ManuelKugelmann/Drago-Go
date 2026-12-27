"""The parts of the game Räderwerk, cut out of the painted wood of the hanging name sign as in draw-way-out.py: thin lines in the wood's own tone, light on the upper edges.
python scripts/draw-gears.py -> public/art/gears/{wall,wood,crank,gate,beam,stand,arrow,pulley,plate}.webp, public/art/things/toy-gears.webp
The wheels themselves are cut out of wood.webp in the browser (src/games/gears/wheel.js), one for every number of teeth."""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
OUT = ART / 'gears'
FINE = 2  # drawn so many times larger
LINE, SIDE = (58, 36, 22), (112, 74, 42)
sign = Image.open(ART / 'school/name-sign.webp').convert('RGB')
soft = Image.new('L', (36, 30)); ImageDraw.Draw(soft).rounded_rectangle((4, 4, 31, 25), 6, fill=255); soft = soft.filter(ImageFilter.GaussianBlur(2))
for x in (72, 492): sign.paste(sign.crop((x + 40, 17, x + 76, 47)), (x, 17), soft)  # the wood beside them covers the two holes of its ropes
sign = sign.crop((22, 12, 578, 88)); rng = np.random.default_rng(11)

def grain(wide, high, standing=False, tone=(1, 1, 1), stretch=1.0):
    """a piece of the sign's wood, another one every time; standing: the grain runs upwards"""
    long, across = (high, wide) if standing else (wide, high)
    share = min(1, long / 1400 / stretch); w = max(60, int(sign.width * max(.35, share))); x = int(rng.integers(0, sign.width - w + 1)); h = int(rng.integers(44, sign.height)); y = int(rng.integers(0, sign.height - h + 1))
    piece = sign.crop((x, y, x + w, y + h)).resize((long, across), Image.BICUBIC)
    if rng.random() < .5: piece = piece.transpose(Image.FLIP_LEFT_RIGHT)
    if rng.random() < .5: piece = piece.transpose(Image.FLIP_TOP_BOTTOM)
    if standing: piece = piece.transpose(Image.ROTATE_90)
    a = np.asarray(piece, np.float32) * np.array(tone, np.float32) * float(rng.uniform(.95, 1.05))
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def smooth(mask, by): return mask.filter(ImageFilter.GaussianBlur(by)).point(lambda v: 255 if v > 127 else 0)
def smaller(mask, by): return mask.filter(ImageFilter.MinFilter(2 * max(1, round(by)) + 1))

def board(size, points, tone=(1, 1, 1), standing=False, thick=0, soft=2.5, line=1.5, light=5, rough=0.0, wood=None):
    """one piece of wood on an empty picture. size, points: in px of the drawing; thick: so much of its lower side is seen"""
    if rough: points = [(x + rng.uniform(-rough, rough), y + rng.uniform(-rough, rough)) for x, y in points]
    def cut(lower=0):
        mask = Image.new('L', size); ImageDraw.Draw(mask).polygon([(x, y + lower) for x, y in points], fill=255); return smooth(mask, soft)
    top, picture = cut(), Image.new('RGBA', size); line *= FINE
    if thick: under = cut(thick); picture.paste((*LINE, 255), mask=under); picture.paste((*[int(c * t) for c, t in zip(SIDE, tone)], 255), mask=smaller(under, line))
    x0, y0, x1, y1 = top.getbbox(); face = Image.new('RGB', size); face.paste(wood or grain(x1 - x0, y1 - y0, standing, tone), (x0, y0)); inner = smaller(top, line)
    picture.paste((*LINE, 255), mask=top); picture.paste(face, mask=inner)
    return lit(picture, inner, light)

def lit(picture, mask, light=5):
    """light on the upper edges of what the mask covers, a shade towards the lower ones"""
    inner = np.asarray(mask, np.float32) / 255; slope = np.gradient(np.asarray(mask.filter(ImageFilter.GaussianBlur(2 * FINE)), np.float32) / 255, axis=0) * FINE * light
    paint = np.asarray(picture, np.float32).copy(); paint[..., :3] = np.clip(paint[..., :3] * (1 + inner * np.clip(slope, -.32, .28))[..., None], 0, 255)
    return Image.fromarray(paint.astype(np.uint8))

def box(x, y, w, h): return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
def shadow(picture, by, blur, strength):
    """what lies on the picture throws this on what is behind: a soft dark copy, moved down"""
    alpha = np.asarray(picture)[..., 3].astype(np.float32); dark = Image.fromarray(alpha.astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur)); out = Image.new('RGBA', picture.size, (22, 13, 9, 0))
    moved = Image.new('L', picture.size); moved.paste(dark, (by // 3, by)); out.putalpha(moved.point(lambda v: v * strength)); return out
def on(below, piece, by=0, blur=0, strength=.55):
    if by: below.alpha_composite(shadow(piece, by, blur, strength))
    below.alpha_composite(piece)
def nail(picture, x, y, r=5):
    draw = ImageDraw.Draw(picture); r *= FINE / 2
    for k, colour in ((1, (40, 27, 20, 255)), (.68, (98, 84, 72, 255)), (.3, (168, 150, 128, 255))): draw.ellipse([x - r * k - (r * .2 if k < .5 else 0), y - r * k - (r * .25 if k < .5 else 0), x + r * k - (r * .2 if k < .5 else 0), y + r * k - (r * .25 if k < .5 else 0)], fill=colour)
def save(picture, name, quality=86):
    picture.resize((picture.width // FINE, picture.height // FINE), Image.LANCZOS).save(OUT / f'{name}.webp', quality=quality, method=6)

U = 9 * FINE  # px of one hundredth of the wall's width: the units of src/games/gears/places.js
WIDE, HIGH = 100, 92
GATE = (77, 57, 17, 29)  # x, y, wide, high of the opening
DARK, POST = (.46, .43, .43), (.72, .68, .64)

def wall():
    picture = Image.new('RGBA', (WIDE * U, HIGH * U)); size = picture.size
    x = 2.5
    while x < 97:  # boards that stand, each of its own width and tone
        w = min(float(rng.uniform(9.5, 13)), 97.6 - x); shade = float(rng.uniform(.9, 1.08))
        picture.alpha_composite(board(size, box(x * U, 2 * U, w * U + 2, 87 * U), tuple(c * shade for c in DARK), True, line=1.1, soft=3, light=2.2)); x += w
        if 97 - x < 5: x = 98
    # the opening, with the dark behind it
    gx, gy, gw, gh = GATE; hole = Image.new('RGBA', size); draw = ImageDraw.Draw(hole); draw.rectangle([gx * U, gy * U, (gx + gw) * U, (gy + gh) * U], fill=(26, 18, 20, 255)); picture.alpha_composite(hole)
    a = np.asarray(picture, np.float32).copy(); ys, xs = np.mgrid[0:size[1], 0:size[0]] / U; inside = (xs > gx) & (xs < gx + gw) & (ys > gy) & (ys < gy + gh)
    glow = np.exp(-(((xs - gx - gw / 2) / 7) ** 2 + ((ys - gy - gh * .72) / 10) ** 2)); a[inside, :3] += (np.array([74, 52, 38]) * glow[..., None])[inside]; picture = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    on(picture, board(size, box((gx - 1) * U, (gy - 2.6) * U, (gw + 2) * U, 2.9 * U), POST, line=1.2, thick=8, rough=3), 14, 10)
    for one in (box((gx - 2.4) * U, (gy - gh) * U, 2.3 * U, (2 * gh + 2) * U), box((gx + gw + .1) * U, (gy - gh) * U, 2.3 * U, (2 * gh + 2) * U)): on(picture, board(size, one, POST, True, line=1.2, rough=2), 10, 9)
    # the frame of the whole wall
    for one in (box(.6 * U, 1.5 * U, 4 * U, 90 * U), box(95.4 * U, 1.5 * U, 4 * U, 90 * U)): on(picture, board(size, one, POST, True, line=1.3, rough=2), 12, 12)
    on(picture, board(size, box(.2 * U, 86.4 * U, 99.6 * U, 4.6 * U), POST, line=1.3, thick=10, rough=3), 8, 10); on(picture, board(size, box(.1 * U, .6 * U, 99.8 * U, 4.4 * U), POST, line=1.3, thick=10, rough=3), 18, 14)
    for px in (2.6, 97.4):
        for py in (2.2, 3.6, 88, 89.6): nail(picture, px * U, py * U, 7)
    save(picture, 'wall', 80)

def wood():
    """what the wheels are cut out of: four boards side by side"""
    side = 360 * FINE; picture = Image.new('RGB', (side, side)); y = 0
    for k, high in enumerate((88, 96, 82, 94)):
        picture.paste(grain(side, high * FINE, tone=(.98 - .03 * (k % 2),) * 3, stretch=1.6), (0, y))
        if k: ImageDraw.Draw(picture).line([(0, y), (side, y)], fill=(122, 84, 50), width=FINE); ImageDraw.Draw(picture).line([(0, y + 2 * FINE), (side, y + 2 * FINE)], fill=(232, 196, 142), width=FINE)
        y += high * FINE
    save(picture, 'wood', 84)

def iron(size, mask, tone=(96, 86, 80), line=1.3):
    """a forged piece: grey brown, a little uneven"""
    noise = Image.fromarray((rng.random((max(2, size[1] // 26), max(2, size[0] // 26))) * 255).astype(np.uint8)).resize(size, Image.BICUBIC); a = np.array(tone, np.float32) * (.86 + .3 * np.asarray(noise, np.float32)[..., None] / 255)
    picture = Image.new('RGBA', size); picture.paste((38, 28, 26, 255), mask=mask); inner = smaller(mask, line * FINE); picture.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), mask=inner); return lit(picture, inner, 7)

def crank():
    """an iron arm from the axle (at 50 %, 78 %) up to a wooden grip that stands out towards the child"""
    w, h = 60 * FINE, 160 * FINE; mask = Image.new('L', (w, h)); draw = ImageDraw.Draw(mask); f = FINE; cx = 30 * f
    draw.polygon([(cx - 7 * f, 125 * f), (cx - 5 * f, 26 * f), (cx + 5 * f, 26 * f), (cx + 7 * f, 125 * f)], fill=255); draw.ellipse([cx - 14 * f, 111 * f, cx + 14 * f, 139 * f], fill=255); draw.ellipse([cx - 9 * f, 14 * f, cx + 9 * f, 32 * f], fill=255)
    picture = iron((w, h), smooth(mask, 2)); knob = [(cx + 13.5 * f * math.cos(a), 23 * f + 13.5 * f * math.sin(a)) for a in np.linspace(0, math.tau, 40)[:-1]]
    on(picture, board((w, h), knob, (1.0, .82, .68), line=1.3, soft=2, light=7), 5, 5, .5); nail(picture, cx, 125 * f, 12); save(picture, 'crank')

def gate():
    """boards that stand, two across, an iron ring on top for the rope"""
    k = 12 * FINE; gw, gh = GATE[2] + .6, GATE[3]; size = (round(gw * k), round((gh + 2) * k)); picture = Image.new('RGBA', size)
    for i in range(4): picture.alpha_composite(board(size, box(i * gw / 4 * k + 1, 2 * k, gw / 4 * k - 1, gh * k - 2), (.86 + .05 * (i % 2),) * 3, True, line=1.1, light=3, rough=2))
    for y in (6, 22): on(picture, board(size, box(.7 * k, (y + 2) * k, (gw - 1.4) * k, 3.6 * k), (.78, .74, .7), line=1.1, thick=7, rough=2), 8, 7)
    for y in (6, 22):
        for i in range(4): nail(picture, (i + .5) * gw / 4 * k, (y + 3.8) * k, 7)
    draw = ImageDraw.Draw(picture); c = size[0] / 2; draw.ellipse([c - 1.5 * k, .3 * k, c + 1.5 * k, 3.3 * k], outline=(38, 28, 26, 255), width=round(.75 * k)); draw.ellipse([c - 1.3 * k, .5 * k, c + 1.3 * k, 3.1 * k], outline=(118, 106, 98, 255), width=round(.4 * k)); save(picture, 'gate')

def beam():
    """the long arm with four hooks on each side of its axle; in the units of the wall 92 wide, 11 high, the axle at 46, 4"""
    k = 9 * FINE; size = (92 * k, 11 * k); up = k; picture = Image.new('RGBA', size); c = 46 * k
    for i in (-4, -3, -2, -1, 1, 2, 3, 4):  # hooks of iron
        x = c + i * 10.5 * k; mask = Image.new('L', size); draw = ImageDraw.Draw(mask); w = round(.8 * k); draw.line([(x + .9 * k, 5 * k), (x + .9 * k, 8.6 * k)], fill=255, width=w); draw.arc([x - 1.3 * k, 7.2 * k, x + 1.3 * k, 9.9 * k], -5, 190, fill=255, width=w); picture.alpha_composite(iron(size, smooth(mask, 1.2), (128, 114, 102), .5))
    points = [(.6 * k, 1.9 * k), (c - 7 * k, 1.1 * k), (c, .5 * k), (c + 7 * k, 1.1 * k), (91.4 * k, 1.9 * k), (91.4 * k, 4.6 * k), (c + 7 * k, 5 * k), (c, 5.6 * k), (c - 7 * k, 5 * k), (.6 * k, 4.6 * k)]
    points = [(x, y + up) for x, y in points]; picture.alpha_composite(board(size, points, (1.0, .97, .92), line=1.2, thick=6, light=6))
    disc = Image.open(ART / 'things/scales-beam.webp').convert('RGBA').crop((204, 0, 276, 73)).resize((round(7.4 * k), round(7.5 * k)), Image.LANCZOS); on_ = Image.new('RGBA', size); on_.paste(disc, (round(c - 3.7 * k), round(.3 * k)), disc); on(picture, on_, 5, 5, .45); save(picture, 'beam')

def stand():
    """the post the beam lies on: 16 wide, 70 high, the axle at 8, 4"""
    k = 9 * FINE; size = (16 * k, 71 * k); picture = Image.new('RGBA', size)
    on(picture, board(size, [(5 * k, 3 * k), (8 * k, .8 * k), (11 * k, 3 * k), (11.4 * k, 67 * k), (4.6 * k, 67 * k)], (.84, .78, .72), True, line=1.3), 10, 12)
    on(picture, board(size, [(1 * k, 65 * k), (15 * k, 65 * k), (15.6 * k, 69.6 * k), (.4 * k, 69.6 * k)], (.8, .74, .68), line=1.3, thick=10), 8, 8)
    for x in (6.2, 9.8): nail(picture, x * k, 67.2 * k, 7)
    save(picture, 'stand')

def arrow():
    """a bent arrow to the right, sawn out of a board"""
    side = 150 * FINE; f = FINE; c, r = (75, 86), 47; bow = lambda far, turn: (c[0] * f + far * f * math.cos(math.radians(turn)), c[1] * f + far * f * math.sin(math.radians(turn)))
    outer = [bow(r + 10, a) for a in np.linspace(-205, -47, 30)]; inner = [bow(r - 10, a) for a in np.linspace(-47, -202, 30)]; tip = [bow(r + 26, -50), bow(r + 3, -4), bow(r - 25, -42)]
    picture = Image.new('RGBA', (side, side)); picture.alpha_composite(board((side, side), outer + tip + inner, (1.02, 1, .98), thick=6 * f, soft=3.4, line=1.6, light=6)); save(picture, 'arrow')

def pulley():
    side = 90 * FINE; f = FINE; c = 45 * f; ring = lambda r: [(c + r * f * math.cos(a), c + r * f * math.sin(a)) for a in np.linspace(0, math.tau, 60)[:-1]]
    picture = Image.new('RGBA', (side, side)); picture.alpha_composite(board((side, side), ring(38), (.86, .8, .74), line=1.4, light=6)); on(picture, board((side, side), ring(27), (1, .96, .9), line=1.1, light=6), 4, 4, .4); nail(picture, c, c, 15); save(picture, 'pulley')

def plate():
    """a dark board in a thin frame: the wheels to choose from are fixed on it"""
    side = 260 * FINE; f = FINE; size = (side, side); picture = Image.new('RGBA', size)
    for i in range(3): picture.alpha_composite(board(size, box(6 * f, (6 + i * 82.6) * f, 248 * f, 83.4 * f), tuple(c * (1.12 + .06 * (i % 2)) for c in DARK), line=1.1, soft=3, light=2.2))
    for one in (box(2 * f, 3 * f, 13 * f, 252 * f), box(245 * f, 3 * f, 13 * f, 252 * f)): on(picture, board(size, one, POST, True, line=1.2, rough=2), 5, 6)
    for y, thick in ((1, 0), (241, 5 * f)): on(picture, board(size, box(1 * f, y * f, 258 * f, 13 * f), POST, line=1.2, thick=thick, rough=2), 5, 6)
    for x in (8, 252):
        for y in (8, 248): nail(picture, x * f, y * f, 5)
    save(picture, 'plate', 82)

def wheel(teeth, unit, tone):
    """a wheel for the toy, as wheel.js cuts them"""
    r, step = teeth / 2, math.tau / teeth; half = int((r + 1.2) * unit); size = (2 * half, 2 * half)
    points = [(half + far * unit * math.cos(a * step + turn * step), half + far * unit * math.sin(a * step + turn * step)) for a in range(teeth) for far, turn in ((r - 1, -.33), (r, -.235), (r + .85, -.125), (r + .85, .125), (r, .235), (r - 1, .33))]
    picture = board(size, points, tone, line=1.6, soft=2, light=6); draw = ImageDraw.Draw(picture)
    for far, colour, w in ((r - 1.9, (104, 70, 42, 255), 2), (r * .3, (104, 70, 42, 255), 2)): draw.ellipse([half - far * unit, half - far * unit, half + far * unit, half + far * unit], outline=colour, width=w * FINE)
    nail(picture, half, half, unit / FINE * 1.1); return picture

def toy():
    side = 200 * FINE; picture = Image.new('RGBA', (side, side)); unit = 8.4 * FINE; big, small = wheel(14, unit, (.98, .94, .88)), wheel(9, unit, (1.0, .82, .66)); a = (69 * FINE, 126 * FINE); turn = math.radians(-38); far = 11.5 * unit; b = (a[0] + far * math.cos(turn), a[1] + far * math.sin(turn))
    for one, (x, y), angle in ((big, a, 0), (small, b, math.degrees(turn) + 180 + (math.degrees(turn) * 14 / 360 - .5) * 40)):  # they mesh, as in train.js
        lay = Image.new('RGBA', (side, side)); turned = one.rotate(-angle, resample=Image.BICUBIC); lay.paste(turned, (round(x - turned.width / 2), round(y - turned.height / 2)), turned); on(picture, lay, 5, 5, .35)
    handle = Image.open(OUT / 'crank.webp').convert('RGBA'); handle = handle.resize((round(handle.width * FINE * .62), round(handle.height * FINE * .62)), Image.LANCZOS); lay = Image.new('RGBA', (side, side)); big_ = Image.new('RGBA', (handle.height * 2, handle.height * 2)); big_.paste(handle, (handle.height - handle.width // 2, handle.height - round(handle.height * .78)), handle); big_ = big_.rotate(38, resample=Image.BICUBIC); lay.paste(big_, (round(a[0] - handle.height), round(a[1] - handle.height)), big_); on(picture, lay, 5, 4, .4)
    seen = picture.getbbox(); whole = picture.crop(seen); share = min(194 * FINE / whole.width, 194 * FINE / whole.height); whole = whole.resize((round(whole.width * share), round(whole.height * share)), Image.LANCZOS); final = Image.new('RGBA', (side, side)); final.paste(whole, ((side - whole.width) // 2, side - 3 * FINE - whole.height), whole)
    final.resize((200, 200), Image.LANCZOS).save(ART / 'things/toy-gears.webp', quality=88, method=6)

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for make in (wall, wood, crank, gate, beam, stand, arrow, pulley, toy, plate): make()
