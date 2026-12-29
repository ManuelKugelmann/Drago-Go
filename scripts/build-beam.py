"""The one beam the ember trains of the station run on (a monorail, wheels and all: a train is known by them): timber with a pale rail on posts in the grass, out of paintings that are there.
Writes public/art/station/beam.webp, 8 metres of it, to be laid end to end.

  python scripts/build-beam.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
load = lambda file: Image.open(file).convert('RGBA')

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
    to = ART / 'station' / 'beam.webp'; out.save(to, quality=84, method=6, alpha_quality=85); print(out.size, to.stat().st_size // 1024, 'KB')

beam()
