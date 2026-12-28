"""The heap of blown sand that lies in the way in the desert, public/art/adventure/spot-sand-heap.webp: a small dune with a winding crest, thought through in space
(solids.py). Its foot runs out into the ground without a line. Run by hand: python scripts/draw-sand-heap.py"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from solids import View, clip, cloud, mixed, rgb, soft, turned

PX = 256
TO = HERE.parent / 'public' / 'art' / 'adventure'


def heap(p):
    """-> how high the sand lies there, and how far a spot is from the crest: below 0 on the side the wind comes from"""
    x, z = p[:, 0], p[:, 2]
    crest = 0.10 + 0.20 * np.sin(z * 2.9 + 0.5) - 0.10 * z
    aside = x - crest
    top = 0.86 * np.exp(-((z + 0.12) / 0.66) ** 2) + 0.10 * np.exp(-((z - 0.62) / 0.3) ** 2)
    blunt = 0.10 + 0.24 * clip((z + 0.05) / 0.75) ** 1.5  # towards us the crest runs out
    high = top + 0.5 * blunt - np.hypot(np.where(aside < 0, aside * 0.74, aside * 1.0), blunt)
    low = 0.27 - np.hypot((x + 0.62) * 0.5, (z - 0.30) * 0.75) * 0.72  # a second, low one beside it
    high = np.logaddexp(high * 9, low * 9) / 9
    return np.logaddexp(high * 13, 0) / 13 - 0.055, aside  # the foot runs out flat


def body(p):
    high, aside = heap(p)
    way = p[:, 0] * 0.55 - p[:, 1] * 1.1 + p[:, 2] * 0.35 + 0.05 * cloud(p, 5, 0.5)
    waves = 0.0055 * np.sin(way * 46) * clip(-aside * 6) * clip((high - 0.05) * 6)  # ripples where the wind blows
    d = (p[:, 1] - high - waves - 0.010 * cloud(p, 3, 0.55, 2)) * 0.62
    return np.maximum(d, -p[:, 1] - 0.02)


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else TO
    v = View(body, turned(24, 0), PX, wide=1.2, up=0.3)
    high, aside = heap(v.p)
    colour = mixed(np.broadcast_to(rgb('#dfb981'), v.p.shape), rgb('#c99c68'), clip(0.35 + 0.5 * cloud(v.p, 7, 0.5, 2)) * 0.6)
    colour = mixed(colour, rgb('#eccd9a'), clip(1 - np.abs(aside + 0.03) / 0.07) * clip(high * 3) * 0.6)  # the crest catches the light
    colour = mixed(colour, rgb('#b0805c'), soft(aside - 0.03, 0.10) * clip(high * 5) * 0.42)
    picture = np.asarray(v.paint(colour, rgb('#8f6a4a'), crease=0.0, thick=(0.0, 0.0), grain=(0.035, 0.02))).astype(np.float32)
    field = np.zeros(v.shape, np.float32); field[v.hit] = clip((high - 0.012) / 0.075)
    fade = np.asarray(Image.fromarray(field).resize((PX, PX), Image.LANCZOS)).clip(0, 1)
    picture[..., 3] *= fade
    whole = Image.fromarray(picture.round().astype(np.uint8)); x0, y0, x1, y1 = whole.getchannel('A').point(lambda a: 255 * (a > 12)).getbbox()
    cut = whole.crop((x0, y0, x1, y1)); size = 192, round((y1 - y0) * 192 / (x1 - x0)); page = Image.new('RGBA', (192, 192)); page.paste(cut.resize(size, Image.LANCZOS), (0, 191 - size[1]))
    page.save(out / 'spot-sand-heap.webp', quality=88, method=6); print(size, (out / 'spot-sand-heap.webp').stat().st_size)
