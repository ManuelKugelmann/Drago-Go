# The pot one looks into (cooking, the kitchen game, the word "Topf") is of the same copper as the one over the magic hearth at home (things/copper-pot.webp): every shade of its iron
# becomes a shade of the copper, dark ones dark and light ones light. What is in the pot keeps its colour. The iron ones are read from git: python scripts/copper-kettle.py
import io, os, subprocess
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IRON = '0dc32900a'  # the last release with iron pots
THINGS = 'public/art/things/'
SOUP_BOX = (22, 2, 208, 46)  # where the soup is seen in the pot, px
QUALITY = 90
BRIGHT = 1.3  # more than 1: its middle tones are darker than those of the iron, as on the other pot


def light(rgb):
    return rgb @ np.array([0.299, 0.587, 0.114])


def shades(picture):
    """256 colours of the copper, evenly from its darkest to its lightest: how strong and of what tone it is at that light, the middle of all its pixels there."""
    pixels = np.asarray(picture.convert('RGBA'), float).reshape(-1, 4)
    pixels = pixels[pixels[:, 3] > 250][:, :3]
    of, (low, high) = light(pixels), np.percentile(light(pixels), [0.5, 99.7])
    steps = np.linspace(low, high, 11)
    tones = np.array([np.median(pixels[np.abs(of - at) < (high - low) / 14] / of[np.abs(of - at) < (high - low) / 14, None], axis=0) for at in steps])
    at = np.linspace(low, high, 256)
    return np.stack([np.interp(at, steps, tones[:, c]) for c in range(3)], axis=1) * at[:, None]


def coppered(iron, table, soup):
    rgba = np.asarray(iron.convert('RGBA'), float)
    rgb, alpha = rgba[..., :3], rgba[..., 3]
    of = light(rgb)
    low, high = np.percentile(of[alpha > 200], [1, 99.7])
    share = np.clip((of - low) / (high - low), 0, 1) ** BRIGHT
    new = np.stack([np.interp(share * 255, np.arange(256), table[:, c]) for c in range(3)], axis=-1)
    if soup:  # red things in the opening are food, not iron
        food = (rgb.max(axis=2) - rgb.min(axis=2) > 40)
        inside = np.zeros_like(food)
        x0, y0, x1, y1 = SOUP_BOX
        inside[y0:y1, x0:x1] = True
        mask = Image.fromarray(((food & inside) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
        keep = np.asarray(mask, float)[..., None] / 255
        new = new * (1 - keep) + rgb * keep
    return Image.fromarray(np.dstack([np.clip(new, 0, 255), alpha]).round().astype('uint8'), 'RGBA')


if __name__ == '__main__':
    table = shades(Image.open(f'{ROOT}/{THINGS}copper-pot.webp'))
    for name in ('pot', 'pot-empty'):
        iron = Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{IRON}:{THINGS}{name}.webp'], cwd=ROOT, capture_output=True, check=True).stdout))
        coppered(iron, table, name == 'pot').save(f'{ROOT}/{THINGS}{name}.webp', quality=QUALITY, method=6)
