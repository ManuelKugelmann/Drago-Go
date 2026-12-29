"""The ember trains of the station run on one beam: the pictures of scripts/cut-engine.py lose their wheels, a skirt of their own metal hangs down over both sides of the beam instead, and the beam itself, timber with a
pale rail on posts in the grass, comes out of paintings that are there. Writes public/art/station/<train>.webp, -glow, -wagon and beam.webp.

  python scripts/hang-trains.py <folder with station/<train>.webp, -glow and -wagon as cut-engine.py wrote them>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ART, FROM = Path(__file__).resolve().parent.parent / 'public' / 'art', Path(sys.argv[1]) / 'station'
DEEP, SHOE, FINE, GOLD, SHINE, INK = 35, 30, 4, (150, 108, 44, 255), (221, 184, 106, 255), (74, 54, 44)
SEAM = (138, 124, 108, 255)
# DEEP: px the skirt hangs below where the wheels ended, 0.2 m; SHOE: px its lower end is high
# skirt: its outline; body: what of the picture stays, all above the wheels; seams: where its panels meet; metal: a panel of the wagon, [left, top, right, low]
PARTS = {
    'stream': dict(skirt=[(30, 330), (44, 420), (62, 470), (92, 484), (684, 484), (716, 470), (732, 420), (744, 336), (560, 300), (160, 300)], seams=[232, 388, 544], metal='stream-wagon',
        body=[(0, 0), (760, 0), (760, 345), (560, 357), (520, 336), (480, 322), (155, 322), (120, 345), (98, 372), (0, 372)]),
    'stream-wagon': dict(skirt=[(74, 130), (75, 210), (82, 252), (100, 264), (428, 264), (446, 252), (451, 210), (452, 130)], seams=[200, 328], metal='stream-wagon',
        body=[(0, 0), (467, 0), (467, 240), (455, 240), (452, 136), (76, 136), (76, 158), (0, 158)]),
    'arrow': dict(skirt=[(50, 249), (51, 344), (62, 394), (90, 409), (698, 409), (726, 394), (735, 344), (736, 249)], seams=[206, 360, 514], metal='arrow-wagon', trim=251,
        body=[(0, 0), (739, 0), (739, 251), (50, 251), (50, 320), (0, 320)]),
    'arrow-wagon': dict(skirt=[(74, 118), (75, 196), (82, 238), (100, 249), (422, 249), (440, 238), (445, 196), (446, 118)], seams=[196, 322], metal='arrow-wagon', trim=121,
        body=[(0, 0), (456, 0), (456, 121), (74, 121), (74, 145), (0, 145)]),
}
PANEL = {'stream-wagon': (84, 40, 446, 96), 'arrow-wagon': (84, 26, 440, 82)}

load = lambda file: Image.open(file).convert('RGBA')

def shape(size, outline, round_by=0):
    mask = Image.new('L', (size[0] * FINE, size[1] * FINE), 0); ImageDraw.Draw(mask).polygon([(x * FINE, y * FINE) for x, y in outline], fill=255)
    if round_by: mask = mask.filter(ImageFilter.GaussianBlur(round_by * FINE)).point(lambda v: 255 if v > 127 else 0)
    return mask.resize(size, Image.LANCZOS)

def hang(name, skirt, body, seams, metal, trim=None):
    picture = load(FROM / f'{name}.webp'); size = (picture.width, picture.height + DEEP); whole = Image.new('RGBA', size, (0, 0, 0, 0)); whole.paste(picture, (0, 0))
    mask, (left, top), (right, low) = shape(size, skirt, 5), np.min(skirt, 0), np.max(skirt, 0)
    panel = np.asarray(load(FROM / f'{metal}.webp').crop(PANEL[metal]).convert('RGB').resize((right - left, low - top), Image.BICUBIC)).astype(np.float32); sheet = np.zeros((size[1], size[0], 3), np.float32); sheet[top:low, left:right] = panel
    begins = trim or {'stream': 345, 'stream-wagon': 136}[name]; down = np.clip((np.arange(size[1]) - begins) / (low - begins), 0, 1)[:, None, None]
    sheet *= (0.62 + 0.38 * np.clip(down / 0.16, 0, 1)) * (1 - 0.4 * down ** 1.8)  # in the shadow of the body, lit in the middle, darker where it turns under
    out = Image.fromarray(np.clip(sheet, 0, 255).astype(np.uint8)).convert('RGBA'); draw = ImageDraw.Draw(out)
    for x in seams:
        draw.line([(x, begins), (x, low)], fill=SEAM, width=1)
        for y in range(begins + 18, low - SHOE - 8, 34): draw.ellipse([x - 7, y, x - 5, y + 2], fill=SEAM); draw.ellipse([x + 5, y, x + 7, y + 2], fill=SEAM)
    # the shoe that lies round the beam: bronze, like the chimney, lit from above, with a line of gold over it
    round_by = np.clip((np.arange(size[1]) - (low - SHOE)) / SHOE, 0, 1); light = 1.25 - 0.9 * np.abs(round_by - 0.3) ** 0.8
    bronze = np.tile((np.array([158, 112, 82]) * light[:, None])[:, None], (1, size[0], 1)); grain = np.random.default_rng(3).normal(0, 1, (1, size[0], 1)); bronze += np.asarray(Image.fromarray((grain[0, :, 0] * 40 + 128).clip(0, 255).astype(np.uint8)[None]).filter(ImageFilter.BoxBlur(3)).resize((size[0], size[1])), np.float32)[..., None] * 0.35 - 45
    shoe = Image.new('L', size, 0); ImageDraw.Draw(shoe).rectangle([0, low - SHOE, size[0], size[1]], fill=255); out = Image.composite(Image.fromarray(bronze.clip(0, 255).astype(np.uint8)).convert('RGBA'), out, shoe); draw = ImageDraw.Draw(out)
    draw.line([(0, low - SHOE), (size[0], low - SHOE)], fill=GOLD, width=4); draw.line([(0, low - SHOE - 1), (size[0], low - SHOE - 1)], fill=SHINE, width=2)
    rim = ImageChops.subtract(mask, mask.filter(ImageFilter.MinFilter(3))); out = Image.composite(Image.new('RGBA', size, (*INK, 255)), out, rim.point(lambda v: int(v * 0.75))); out.putalpha(mask)
    own = whole.copy(); own.putalpha(ImageChops.multiply(whole.getchannel('A'), shape(size, body))); out.alpha_composite(own)
    if trim: ImageDraw.Draw(out).line([(left + 3, trim), (right - 3, trim)], fill=GOLD, width=4); ImageDraw.Draw(out).line([(left + 3, trim - 1), (right - 3, trim - 1)], fill=SHINE, width=2)
    save(out, name, 84)
    if (FROM / f'{name}-glow.webp').exists():
        light = Image.new('RGBA', size, (0, 0, 0, 0)); own = load(FROM / f'{name}-glow.webp'); keep = shape(own.size, body); own.putalpha(ImageChops.multiply(own.getchannel('A'), keep.filter(ImageFilter.GaussianBlur(3)))); light.paste(own, (0, 0))
        below = Image.new('L', size, 0); ImageDraw.Draw(below).line([(130, low - 2), (skirt[4][0], low - 2)], fill=255, width=7)  # it floats: a warm light between skirt and beam
        warm = Image.new('RGBA', size, (255, 190, 104, 0)); warm.putalpha(ImageChops.lighter(below.filter(ImageFilter.GaussianBlur(9)), below.filter(ImageFilter.GaussianBlur(2)))); light.alpha_composite(warm)
        save(light, f'{name}-glow', 78)

def beam():
    metre, wide, high = 160, 8, 1.2; out = Image.new('RGBA', (wide * metre, round(high * metre)), (0, 0, 0, 0)); platform, rail, grass = load(ART / 'market/platform.webp'), load(ART / 'things/train-rail.webp'), load(ART / 'encounter/grass.webp')
    dark = np.asarray(grass).astype(np.float32); dark[..., :3] *= [0.42, 0.58, 0.56]; grass = Image.fromarray(dark.astype(np.uint8), 'RGBA')  # as dark as the high grass of the painting
    thick = round(0.4 * metre); planks = platform.crop((0, 40, 500, 62)); post = platform.crop((49, 62, 72, 119))
    for n, x in enumerate((1.3, 5.2)):
        at = round(x * metre); one = post.resize((round(0.3 * metre), out.height - thick + 6), Image.LANCZOS); out.alpha_composite(one, (at, thick - 6)); out.alpha_composite(planks.crop((60 * n, 0, 200 + 60 * n, 22)).resize((round(0.95 * metre), 26), Image.LANCZOS), (at - round(0.325 * metre), thick - 2))
        for dx, large in (((-0.5, 0.62), (0.12, 0.5)) if n else ((-0.3, 0.5), (0.2, 0.66))): tuft = grass.resize((round(large * metre), round(large * metre * 0.72)), Image.LANCZOS); tuft = tuft if n else tuft.transpose(Image.FLIP_LEFT_RIGHT); out.alpha_composite(tuft, (at + round(dx * metre), out.height - tuft.height))
    for n in range(2): out.alpha_composite((planks if n else planks.transpose(Image.FLIP_LEFT_RIGHT)).resize((4 * metre, thick - 14), Image.LANCZOS), (n * 4 * metre, 14))
    shade = Image.new('RGBA', (out.width, 26), (0, 0, 0, 0)); shade.putalpha(Image.fromarray(np.tile(np.linspace(130, 0, 26)[:, None], (1, out.width)).astype(np.uint8))); under = Image.new('RGBA', out.size, (0, 0, 0, 0)); under.paste(shade, (0, thick)); under.putalpha(ImageChops.multiply(under.getchannel('A'), out.getchannel('A'))); out.alpha_composite(under)
    top = np.asarray(rail.crop((0, 0, 171, 9)).resize((out.width, 18), Image.LANCZOS)).astype(np.float32); top[..., :3] = np.clip(top[..., :3] * [1.5, 1.42, 1.28] + 18, 0, 255); out.alpha_composite(Image.fromarray(top.astype(np.uint8), 'RGBA'), (0, 0))
    save(out, 'beam', 84)

def save(picture, name, quality):
    to = ART / 'station' / f'{name}.webp'; picture.save(to, quality=quality, method=6, alpha_quality=85); print(name, picture.size, to.stat().st_size // 1024, 'KB', 'metres', [round(v / 1.06 * 0.0061, 2) for v in picture.size])

for name, how in PARTS.items(): hang(name, **how)
beam()
