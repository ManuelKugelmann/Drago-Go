"""The one beam the ember trains of the station run on (a monorail, wheels and all: a train is known by them): timber with a pale rail on posts in the grass, out of paintings that are there.
Writes public/art/station/beam.webp, 8 metres of it, to be laid end to end; and foot.webp, as long, for the foot of the platform: the dark under it runs out into the floor, and plants of the cavern stand before it.

  python scripts/build-beam.py [beam foot]
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageChops
from scipy import ndimage as ndi

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
load = lambda file: Image.open(file).convert('RGBA')
UNLIT, MOSSY = [0.42, 0.58, 0.56], [0.72, 0.6, 0.4]  # as dark as the high grass of the painting; as the moss and ferns of its floor

def dimmed(picture, by=UNLIT):
    seen = np.asarray(picture).astype(np.float32); seen[..., :3] *= by
    return Image.fromarray(seen.clip(0, 255).astype(np.uint8), 'RGBA')

def sawn(piece, seed, sides=True):
    """A piece cut out of a picture gets edges of its own: uneven, with round corners, dark towards the edge. sides: its left and right end, too; else only its lower edge"""
    rough = np.random.default_rng(seed); seen = np.asarray(piece).astype(np.float32); high, wide = seen.shape[:2]; y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    wave = lambda many, soft: ndi.gaussian_filter1d(rough.normal(0, 1, many), soft, mode='wrap') * soft ** 0.5 * 1.3
    inside = high - 2.5 + wave(wide, 9)[None, :] - y
    if sides:
        left, right = x - 3 - wave(high, 3)[:, None], wide - 4 - wave(high, 3)[:, None] - x; ends = np.minimum(left, right)
        inside = np.where((inside < 5) & (ends < 5), 5 - np.hypot(5 - inside, 5 - ends), np.minimum(inside, ends))
    seen[..., 3] *= np.clip(inside + 0.5, 0, 1); seen[..., :3] *= (0.45 + 0.55 * np.clip(inside / 3, 0, 1))[..., None]
    return Image.fromarray(seen.clip(0, 255).astype(np.uint8), 'RGBA')

def beam():
    metre, wide, high = 160, 8, 1.2; out = Image.new('RGBA', (wide * metre, round(high * metre)), (0, 0, 0, 0)); platform, rail, grass = load(ART / 'market/platform.webp'), load(ART / 'things/train-rail.webp'), load(ART / 'encounter/grass.webp')
    grass = dimmed(grass)
    thick = round(0.4 * metre); planks = platform.crop((0, 40, 500, 62)); post = platform.crop((49, 62, 72, 119))
    for n, x in enumerate((1.3, 5.2)):
        at = round(x * metre); one = post.resize((round(0.3 * metre), out.height - thick + 6), Image.LANCZOS); out.alpha_composite(one, (at, thick - 6)); out.alpha_composite(sawn(planks.crop((60 * n, 0, 200 + 60 * n, 22)).resize((round(0.95 * metre), 28), Image.LANCZOS), n + 1), (at - round(0.325 * metre), thick - 2))
        for dx, large in (((-0.5, 0.62), (0.12, 0.5)) if n else ((-0.3, 0.5), (0.2, 0.66))): tuft = grass.resize((round(large * metre), round(large * metre * 0.72)), Image.LANCZOS); tuft = tuft if n else tuft.transpose(Image.FLIP_LEFT_RIGHT); out.alpha_composite(tuft, (at + round(dx * metre), out.height - tuft.height))
    for n in range(2): out.alpha_composite(sawn((planks if n else planks.transpose(Image.FLIP_LEFT_RIGHT)).resize((4 * metre, thick - 12), Image.LANCZOS), n + 5, sides=False), (n * 4 * metre, 14))
    shade = Image.new('RGBA', (out.width, 26), (0, 0, 0, 0)); shade.putalpha(Image.fromarray(np.tile(np.linspace(130, 0, 26)[:, None], (1, out.width)).astype(np.uint8))); under = Image.new('RGBA', out.size, (0, 0, 0, 0)); under.paste(shade, (0, thick)); under.putalpha(ImageChops.multiply(under.getchannel('A'), out.getchannel('A'))); out.alpha_composite(under)
    top = np.asarray(rail.crop((0, 0, 171, 9)).resize((out.width, 18), Image.LANCZOS)).astype(np.float32); top[..., :3] = np.clip(top[..., :3] * [1.5, 1.42, 1.28] + 18, 0, 255); out.alpha_composite(Image.fromarray(top.astype(np.uint8), 'RGBA'), (0, 0))
    to = ART / 'station' / 'beam.webp'; out.save(to, quality=84, method=6, alpha_quality=85); print(out.size, to.stat().st_size // 1024, 'KB')

def foot():
    metre, wide, high, floor = 128, 8, 0.6, 0.44; size = (wide * metre, round(high * metre)); rough = np.random.default_rng(4)  # floor: so many metres under its upper edge the plants stand
    ends = 0.45 + 0.03 * ndi.gaussian_filter1d(rough.normal(0, 1, size[0]), 26, mode='wrap') * 26 ** 0.5; y = np.arange(size[1])[:, None] / metre
    much = np.clip((ends[None, :] - y) / 0.25, 0, 1); shade = np.zeros((size[1], size[0], 4), np.float32); shade[..., :3] = [24, 22, 18]; shade[..., 3] = 235 * much * much * (3 - 2 * much) * np.clip(y / 0.12, 0, 1)
    out = Image.fromarray(shade.astype(np.uint8), 'RGBA'); plants = {name: load(ART / f'{name}.webp') for name in ('encounter/grass', 'sprites/fern', 'sprites/rock', 'sprites/clover')}
    fern, grass, clover, rock = 'sprites/fern', 'encounter/grass', 'sprites/clover', 'sprites/rock'  # in groups, as things grow: x of the middle and height, metres; so much nearer than the first
    row = [(0.42, fern, 0.44, 0), (0.2, grass, 0.3, 0.03), (0.66, grass, 0.25, 0.06), (0.86, clover, 0.15, 0.09), (2.3, grass, 0.36, 0), (2.55, grass, 0.26, 0.05), (2.08, clover, 0.17, 0.08),
           (3.75, rock, 0.24, 0.02), (3.98, fern, 0.33, 0.04), (3.52, grass, 0.24, 0.08), (5.3, fern, 0.4, 0), (5.62, grass, 0.33, 0.03), (5.04, grass, 0.22, 0.06), (5.42, clover, 0.14, 0.1),
           (6.95, grass, 0.31, 0), (7.2, rock, 0.15, 0.06), (6.72, clover, 0.18, 0.08)]
    for n, (x, name, tall, near) in enumerate(row):
        one = plants[name]; one = one.crop(one.getbbox()); one = dimmed(one, [0.55, 0.54, 0.46] if name == rock else MOSSY).resize((round(tall * metre * one.width / one.height), round(tall * metre)), Image.LANCZOS)
        if n % 2: one = one.transpose(Image.FLIP_LEFT_RIGHT)
        out.alpha_composite(one, (max(0, min(size[0] - one.width, round(x * metre - one.width / 2))), round((floor + near) * metre) - one.height))
    to = ART / 'station' / 'foot.webp'; out.save(to, quality=82, method=6, alpha_quality=80); print(out.size, round(to.stat().st_size / 1024, 1), 'KB')

for part in sys.argv[1:] or ('beam', 'foot'): {'beam': beam, 'foot': foot}[part]()
