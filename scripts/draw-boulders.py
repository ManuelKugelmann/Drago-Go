"""The pile of rocks that closes a way in the adventures, public/art/adventure/boulder.webp: four field stones leaning on each other, thought through in space (solids.py).
Afterwards weather-things.py (the pile under snow, moss and sand). Run by hand: python scripts/draw-boulders.py"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from solids import View, clip, cloud, hewn, joined, mixed, moved, rgb, rough, soft, turned

PX = 224
TO = HERE.parent / 'public' / 'art' / 'adventure'
# each stone: its chance, how many faces, its half axes, where its middle is, how it is turned, its tone
STONES = ((12, 12, (0.62, 0.50, 0.50), (-0.44, -0.40, 0.24), (-14, 60, 14), '#a89e90'), (33, 11, (0.60, 0.52, 0.48), (0.48, -0.40, 0.10), (-4, 70, 6), '#9c9186'),
          (45, 12, (0.56, 0.50, 0.46), (0.02, 0.20, -0.16), (10, 140, 7), '#b1a798'), (52, 11, (0.46, 0.40, 0.40), (0.02, -0.52, -0.30), (0, 10, 0), '#8d837a'))


def body(k):
    seed, faces, axes, at, turn, _ = STONES[k]
    return moved(rough(hewn(seed, faces, 0.78, 0.98, axes, 44), seed + 1, 0.30, 0.007, 3), np.float32(at), turned(*turn))


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else TO; each = [body(k) for k in range(len(STONES))]
    v = View(lambda p: np.maximum(joined(*each)(p), -p[:, 1] - 0.68), turned(16, 0), PX, wide=1.12, up=-0.08)
    which = np.argmin([one(v.p) for one in each], 0); colour = np.zeros_like(v.p)
    for k, one in enumerate(STONES):
        here = which == k; p = v.p[here] @ turned(20 * k, 30, 15); c = mixed(np.broadcast_to(rgb(one[5]), p.shape), rgb('#7f766e'), clip(0.25 + 0.6 * cloud(p, one[0] + 5, 0.42, 3)) * 0.7)
        c = mixed(c, rgb('#c2b7a2'), clip(cloud(p, one[0] + 6, 0.30, 2) - 0.45) * 0.8); vein = np.abs(p[:, 1] + 0.22 * cloud(p, one[0] + 7, 0.5, 2) - 0.10); crack = np.abs(cloud(p, one[0] + 8, 0.62, 2)) + 0.5 * clip(cloud(p, one[0] + 9, 0.5) + 0.35)
        colour[here] = mixed(mixed(c, rgb('#cfc5b2'), clip(1 - vein / 0.020) * 0.5), rgb('#574d48'), clip(1.3 - crack / 0.045) * 0.9)
    colour = mixed(colour, rgb('#6e5c48'), clip((-0.52 - v.p[:, 1]) / 0.16) * 0.55)  # earth at the foot
    picture = v.paint(colour, rgb('#4b423d'), crease=0.8, thick=(1.4, 3.0), grain=(0.035, 0.03))
    deep = np.asarray(picture).astype(np.float32); deep[..., :3] = (deep[..., :3] - 132) * 1.18 + 128; picture = Image.fromarray(deep.clip(0, 255).astype(np.uint8)); x0, y0, x1, y1 = picture.getchannel('A').point(lambda a: 255 * (a > 90)).getbbox()
    cut = picture.crop((x0, y0, x1, y1)); size = 190, round((y1 - y0) * 190 / (x1 - x0)); page = Image.new('RGBA', (192, 192)); page.paste(cut.resize(size, Image.LANCZOS), (1, 191 - size[1])); page.save(out / 'boulder.webp', quality=88, method=6); print(size, (out / 'boulder.webp').stat().st_size)
