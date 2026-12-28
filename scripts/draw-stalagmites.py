"""Dripstone that grows from the floor of a cave, public/art/adventure/cave-stalagmite{,-2,-3}.webp: groups of pillars built up drop by drop, thought through in space (solids.py).
Run by hand: python scripts/draw-stalagmites.py [folder]"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from solids import View, clip, cloud, mixed, rgb, soft, turned

PX, SIZE = 236, 384
TO = HERE.parent / 'public' / 'art' / 'adventure'
FLOOR = -0.92
# each group: pillars (x, z, how high, how wide at the foot, how far it leans, chance)
GROUPS = {
    'cave-stalagmite': ((-0.18, 0.02, 1.72, 0.27, 0.03, 3), (0.34, 0.16, 1.02, 0.25, -0.04, 8), (-0.62, 0.10, 0.88, 0.22, -0.05, 14), (0.70, -0.06, 1.26, 0.20, 0.05, 21), (0.06, 0.42, 0.40, 0.19, 0.02, 27), (-0.88, -0.12, 0.52, 0.16, -0.04, 33)),
    'cave-stalagmite-2': ((0.44, 0.00, 1.66, 0.26, 0.04, 41), (0.02, 0.16, 1.20, 0.28, -0.03, 46), (-0.50, 0.12, 0.76, 0.24, -0.05, 52), (-0.84, -0.10, 0.96, 0.18, -0.05, 58), (0.82, 0.18, 0.62, 0.19, 0.04, 63), (0.24, 0.44, 0.34, 0.18, 0.0, 69)),
    'cave-stalagmite-3': ((-0.46, 0.04, 1.34, 0.26, -0.03, 74), (0.12, 0.00, 1.56, 0.25, 0.02, 79), (0.62, 0.14, 1.06, 0.24, 0.05, 85), (-0.16, 0.38, 0.50, 0.21, 0.0, 91), (-0.88, 0.02, 0.72, 0.18, -0.06, 97), (0.92, -0.10, 0.66, 0.15, 0.05, 99)),
}


def pillar(x, z, high, wide, lean, chance):
    """-> how far a point is from it: broad where it stands, then slender, with a few swellings where the drops ran down for long, folds along it, its tip blunt."""
    rng = np.random.default_rng(chance); steps = rng.uniform(0, 6.28, 5); count = max(1, round(high * 3)); folds = rng.integers(5, 8)
    swell = [(at, much, turn) for at, much, turn in zip((np.arange(count) + rng.uniform(0.15, 0.85, count)) / count * 0.86, rng.uniform(0.05, 0.20, count), rng.uniform(0, 6.28, count))]

    def body(p):
        up = np.clip((p[:, 1] - FLOOR) / high, -0.2, 1.0); most = np.maximum(up, 0)
        dx, dz = p[:, 0] - x - lean * up * high - 0.02 * high * np.sin(up * 5 + steps[0]) * up, p[:, 2] - z
        turn = np.arctan2(dz, dx)
        slim = wide * (0.26 + 0.60 * (1 - up) ** 1.1 + 0.48 * np.exp(-most * 9)) * np.sqrt(np.clip(1 - most ** 14, 0.01, 1))
        out = 0.055 * np.sin(turn * folds + steps[1] + up * 2.5) + 0.035 * np.sin(turn * (folds * 2 + 1) + steps[2] - up * 4)
        for at, much, where in swell:
            d = (up - at) * high + 0.05 * np.sin(turn * 2 + where) + 0.025 * np.sin(turn * 5 + where * 2)
            out = out + much * np.exp(-(d / np.where(d > 0, 0.17, 0.05)) ** 2)
        return np.maximum((np.hypot(dx, dz) - slim * (1 + out)) * 0.60, p[:, 1] - FLOOR - high)
    return body


def group(name):
    each = [pillar(*one) for one in GROUPS[name]]; whole = lambda p: np.maximum(np.min([one(p) for one in each], 0), FLOOR - p[:, 1])
    v = View(whole, turned(10, 0), PX, wide=1.10, up=-0.02); p = v.p; up = p[:, 1] - FLOOR
    colour = mixed(np.broadcast_to(rgb('#8d8b93'), p.shape), rgb('#62606d'), clip(0.3 + 0.7 * cloud(p * np.float32([1, 0.22, 1]), 5, 0.2, 3)) * 0.8)
    colour = mixed(colour, rgb('#b3aca6'), clip(cloud(p * np.float32([1, 0.18, 1]), 9, 0.16, 2) - 0.4) * 0.7)  # lime
    colour = mixed(colour, rgb('#c2bdb8'), clip((up - 0.55) / 1.4) * 0.5)  # wet and pale towards the tips
    colour = mixed(colour, rgb('#5d6a5c'), clip((cloud(p, 17, 0.3, 3) + 0.25 - up * 1.9) * 1.6) * 0.45)  # moss at the foot
    colour = mixed(colour, rgb('#4a4442'), clip((0.12 - up) / 0.12) * 0.55)
    deep = np.asarray(v.paint(colour, rgb('#34323a'), crease=0.9, thick=(0.9, 2.0), sheen=0.12, grain=(0.04, 0.03))).astype(np.float32); deep[..., :3] = (deep[..., :3] - 128) * 1.28 + 122
    grey = deep[..., :3] @ np.float32([0.3, 0.59, 0.11]); deep[..., :3] = grey[..., None] * np.float32([0.97, 0.99, 1.06]) + (deep[..., :3] - grey[..., None]) * 0.5  # the cool stone of the caves
    return Image.fromarray(deep.clip(0, 255).astype(np.uint8))


if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else TO
    for name in (sys.argv[2:] or GROUPS):
        picture = group(name); x0, y0, x1, y1 = picture.getchannel('A').point(lambda a: 255 * (a > 90)).getbbox(); cut = picture.crop((x0, y0, x1, y1)); k = min((SIZE - 4) / cut.width, (SIZE - 12) / cut.height)
        size = round(cut.width * k), round(cut.height * k); page = Image.new('RGBA', (SIZE, SIZE)); page.paste(cut.resize(size, Image.LANCZOS), ((SIZE - size[0]) // 2, SIZE - 2 - size[1])); page.save(out / f'{name}.webp', quality=86, method=6); print(name, size, (out / f'{name}.webp').stat().st_size)
