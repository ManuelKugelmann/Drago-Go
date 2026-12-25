"""Grounds of the levels that were too smooth, or violet: snow with drifts, ice with cracks, a cave floor of stone,
and the walls and stalagmites round it in the colour of slate instead of violet. All made of seamless pictures that are there.

  python scripts/ground-grain.py      writes them to public/art/adventure/, always from the pictures of the commit BEFORE
"""
import hashlib, io, json, subprocess
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

ART, BEFORE = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'adventure', 'd4486ffe'
SIDE = 512
NOTES = [Path(__file__).resolve().parent / f'{name}.json' for name in ('one-tone', 'ground-colours')]  # pictures noted there are not toned again


def before(name):
    shown = subprocess.run(['git', 'show', f'{BEFORE}:public/art/adventure/{name}.webp'], cwd=ART, capture_output=True, check=True).stdout
    values = np.asarray(Image.open(io.BytesIO(shown)).convert('RGBA'), float) / 255
    return to_lab(values[..., :3]), values[..., 3:]


tile = lambda name: before(f'ground-{name}')[0]


blurred = lambda values, wide: ndi.gaussian_filter(values, wide, mode='wrap')
between = lambda values, fine, coarse: blurred(values, fine) - blurred(values, coarse)
even = lambda values: (values - values.mean()) / values.std()


def strokes(seed, across, down, slant=0.18):
    """Soft strokes of a brush, seamless: noise that is longer than it is high. across, down: px"""
    fx, fy = np.meshgrid(np.fft.fftfreq(SIDE), np.fft.fftfreq(SIDE))
    noise = np.fft.fft2(np.random.default_rng(seed).normal(size=(SIDE, SIDE)))
    return even(np.fft.ifft2(noise * np.exp(-((fx + slant * fy) * across * np.pi) ** 2 - ((fy - slant * fx) * down * np.pi) ** 2)).real)


def lit(share, dark, light):
    """Colours between dark and light (OKLab)."""
    return np.array(dark) + (np.array(light) - dark) * np.clip(share, 0, 1)[..., None]


step = lambda values, low, high: (lambda t: t * t * (3 - 2 * t))(np.clip((values - low) / (high - low), 0, 1))


def snow():
    dunes, drifts, fine = even(blurred(tile('desert-floor')[..., 0], 2)), strokes(3, 150, 34), strokes(5, 46, 9)
    grain = even(between(tile('cave-low')[..., 0], 1, 6))
    light = 0.60 + 0.2 * step(dunes + 0.7 * drifts, -0.6, 0.6) + 0.22 * step(drifts + 0.35 * fine, -0.2, 0.25) - 0.26 * step(fine + 0.5 * drifts, 1.1, 1.6)
    out = lit(light, (0.75, -0.014, -0.046), (0.968, 0.0, 0.009))
    out[..., 0] += 0.007 * np.clip(grain, -2, 2)
    return out


def ice():
    own, lines = tile('snow-low'), np.clip(even(between(tile('forest-water')[..., 0], 1, 14)) - 0.6, 0, 3) / 3
    veins, brushed = np.clip(even(between(np.roll(tile('cave-water')[..., 0], (170, 260), (0, 1)), 1, 9)) - 0.9, 0, 3) / 3, strokes(8, 120, 22)
    out = own * [1, 0.9, 0.9] + [-0.075, 0.004, 0.006]
    out[..., 0] += 0.10 * lines + 0.07 * veins + 0.02 * brushed
    out[..., 0] -= 0.05 * np.roll(lines, (3, 2), (0, 1)) * (1 - lines)
    return out


def sea():
    out, waves = tile('snow-water') * [1, 0.9, 0.85], strokes(11, 130, 16)
    out[..., 0] += 0.022 * waves + 0.02 * strokes(12, 60, 8)
    return out


def cave_floor():
    own, grain = tile('cave-floor'), even(between(tile('cave-low')[..., 0], 1, 10))
    light = own[..., 0]
    out = np.dstack([light * 0.94 + 0.018 * np.clip(grain, -2, 2), 0.009 + 0.12 * (own[..., 1] - own[..., 1].mean()), 0.004 + 0.075 * (light - 0.45)])
    out[..., 0] += 0.012 * strokes(14, 70, 14)
    return out


def slate(name):
    lab, seen = before(name)
    return np.dstack([to_rgb(lab * [1, 0.3, 0.3] + [0, 0.002, 0.004 - 0.012 * (1 - 1.2 * lab[..., :1].mean())]), seen])


def keep(name, values):
    picture = Image.fromarray((np.clip(values, 0, 1) * 255 + 0.5).astype(np.uint8))
    picture.save(ART / f'{name}.webp', quality=84, method=6)
    for notes in NOTES:
        known = json.loads(notes.read_text())
        if f'adventure/{name}' not in known: continue
        known[f'adventure/{name}'] = hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=notes.stem == 'one-tone') + '\n')
    print(name, (ART / f'{name}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for name, made in (('snow-floor', snow), ('snow-low', ice), ('snow-water', sea), ('cave-floor', cave_floor)): keep(f'ground-{name}', to_rgb(made()))
    keep('ground-cave-wall', slate('ground-cave-wall')[..., :3])
    for name in ('cave-stalagmite', 'cave-stalagmite-2'): keep(name, slate(name))
