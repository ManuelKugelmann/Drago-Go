"""The berry bush in the snow, with its berries and picked: the painted bush of the meeting place, its green cooler, with snow lying on its boughs.

  python scripts/snow-bush.py      writes public/art/adventure/snow-bush.webp and snow-bush-empty.webp out of encounter/berry-bush.webp
  python scripts/snow-bush.py bush writes public/art/encounter/bush-snow.webp out of the green bush of the meeting places
  python scripts/snow-bush.py tub  writes public/art/encounter/berry-tub-snow.webp: the tub of the town with the finished snow bush in it
  python scripts/snow-bush.py rock writes public/art/encounter/rock-snow.webp: the mossy boulder of the meeting places under a cap of snow
"""
import sys
from importlib.machinery import SourceFileLoader
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
SIZE = 384
# snow on the boughs: middle and top of each heap, half its width, how thick it lies (shares of the bush's width and height)
HEAPS = [(0.5, 0.0, 0.3, 0.3), (0.21, 0.17, 0.17, 0.2), (0.8, 0.18, 0.17, 0.2), (0.37, 0.4, 0.16, 0.15), (0.66, 0.42, 0.17, 0.15), (0.09, 0.46, 0.1, 0.13), (0.92, 0.47, 0.09, 0.13), (0.23, 0.62, 0.12, 0.1), (0.79, 0.65, 0.11, 0.1)]
WHITE, SHADE = np.array([0.985, -0.002, -0.004]), np.array([0.84, -0.012, -0.04])  # OKLab: snow in the light, and where it turns away


def snowed(values, berry, lively=1.0):
    """lively: how uneven the lower edges of the heaps are, beside what the leaves make of them."""
    high, wide = values.shape[:2]
    lab, seen = to_lab(values[..., :3]), values[..., 3]
    down, across = np.mgrid[:high, :wide].astype(float)
    leaf = ndi.gaussian_filter(lab[..., 0], 1.5) - ndi.gaussian_filter(lab[..., 0], 14)  # the snow follows the painted leaves
    top = np.where(seen > 0.5, down, high).min(0)
    lies, turned = np.zeros((high, wide)), np.zeros((high, wide))
    for middle, upper, half, thick in HEAPS:
        aside = (across / wide - middle) / half
        rim = np.maximum(upper * high + 0.35 * thick * high * aside ** 2 * 2, top[None, :] - 2)  # its upper edge, no higher than the bush
        deep = (down - rim) / (thick * high * np.sqrt(np.clip(1 - aside ** 2, 0.001, 1)))
        wave = lively * (0.14 * np.sin(across / wide * 47 + middle * 30) + 0.08 * np.sin(across / wide * 101 + upper * 20))
        here = np.clip((1 + wave + leaf * 3.2 - deep) * 5, 0, 1) * np.clip((deep - 0.1 + leaf * 3.2) * 6 + (upper < 0.3) * 2, 0, 1) * np.clip((1 - np.abs(aside)) * 12, 0, 1)
        turned = np.where(here > lies, np.clip(deep, 0, 1), turned)
        lies = np.maximum(lies, here)
    lies = ndi.gaussian_filter(lies, 0.8) * (1 - ndi.gaussian_filter(berry.astype(float), 1.0))
    # the green is as cool as the fir's; under the edge of the snow it lies in shade
    red = np.clip((lab[..., 1] + 0.01) / 0.05, 0, 1)[..., None]
    lab[..., 1:] = lab[..., 1:] * red + (lab[..., 1:] * 0.72 + [-0.004, -0.008]) * (1 - red)
    under = np.clip(ndi.gaussian_filter(np.roll(lies, 5, 0), 3) - lies, 0, 1)
    lab[..., 0] *= 1 - 0.35 * under
    snow = WHITE + (SHADE - WHITE) * (ndi.gaussian_filter(turned, 2) ** 1.6)[..., None]
    snow[..., 0] += np.clip(leaf, -0.1, 0.1) * 0.35  # what lies below still shows a little
    lab += (snow - lab) * lies[..., None]
    return np.dstack([np.clip(to_rgb(lab), 0, 1), seen])


def tub():
    """The bush in the tub is the same painting: the one in snow covers it leaf by leaf."""
    whole, bush = (Image.open(ART / f'{name}.webp').convert('RGBA') for name in ('encounter/berry-tub', 'adventure/snow-bush')); bush = bush.crop(bush.getbbox())
    whole.alpha_composite(bush.resize((whole.width, round(whole.width * bush.height / bush.width)), Image.LANCZOS)); whole.save(ART / 'encounter/berry-tub-snow.webp', quality=84, method=6)


def green():
    """The bush without berries: as large as the one without snow, so it stands where that stood."""
    values = np.asarray(Image.open(ART / 'encounter/bush.webp').convert('RGBA'), float) / 255
    Image.fromarray((snowed(values, np.zeros(values.shape[:2]), 0.35) * 255 + 0.5).astype(np.uint8)).save(ART / 'encounter/bush-snow.webp', quality=88, method=6)


def rock():
    """One thick cap that hangs over the upper edge in tongues, with the line the painted snowy rocks have under it; the moss is cooler."""
    own = np.asarray(Image.open(ART / 'encounter/rock.webp').convert('RGBA'), float) / 255; above = round(own.shape[0] * 0.05)
    values = np.pad(own, ((above, 0), (0, 0), (0, 0))); high, wide = values.shape[:2]; lab, seen = to_lab(values[..., :3]), values[..., 3]
    down, x = np.mgrid[:high, :wide].astype(float); x = x[0] / wide; aside = (x - 0.5) / 0.4
    edge = ndi.gaussian_filter1d(np.where(seen > 0.5, down, high).min(0), 7, mode='nearest'); full = np.sqrt(np.clip(1 - aside ** 2, 0, 1))
    tongues = 0.5 + 0.3 * np.sin(x * 21 + 0.6) + 0.2 * np.sin(x * 47 + 2)
    upper, lower = edge - 0.045 * high * full, edge + high * full * (0.09 + 0.13 * tongues)
    lies = np.clip(down - upper + 0.5, 0, 1) * np.clip(lower - down + 0.5, 0, 1) * (full > 0.02); deep = np.clip((down - upper) / np.maximum(lower - upper, 1), 0, 1)
    green = np.clip((-lab[..., 1] - 0.01) / 0.04, 0, 1)[..., None]; lab[..., 1:] = lab[..., 1:] * (1 - 0.45 * green)
    lab[..., 0] *= 1 - 0.3 * np.clip(ndi.gaussian_filter(np.roll(lies, 9, 0), 4) - lies, 0, 1)
    line = np.clip(ndi.gaussian_filter(ndi.maximum_filter(lies, 3), 0.5) - lies, 0, 1)
    snow = WHITE + (SHADE - WHITE) * np.clip((deep - 0.62 + 0.1 * np.sin(x * 30)) / 0.12, 0, 1)[..., None]
    lab = lab + (snow - lab) * lies[..., None]; lab = lab + (np.array([0.3, 0, -0.01]) - lab) * line[..., None] * 0.8
    made = np.dstack([np.clip(to_rgb(lab), 0, 1), np.maximum(seen, np.maximum(lies, line * 0.8))])
    Image.fromarray((made * 255 + 0.5).astype(np.uint8)).save(ART / 'encounter/rock-snow.webp', quality=86, method=6)


if __name__ == '__main__' and sys.argv[1:] == ['tub']: tub()
elif __name__ == '__main__' and sys.argv[1:] == ['rock']: rock()
elif __name__ == '__main__' and sys.argv[1:] == ['bush']: green()
elif __name__ == '__main__':
    bush = SourceFileLoader('pick', str(HERE / 'pick-berries.py')).load_module()
    values = np.asarray(Image.open(ART / 'encounter' / 'berry-bush.webp').convert('RGBA'), float) / 255
    none = np.zeros(values.shape[:2], bool)
    for name, made in (('snow-bush', snowed(values, bush.berries_of(values, values.shape[1] / 192))), ('snow-bush-empty', snowed(bush.picked(values), none))):
        picture = Image.fromarray((made * 255 + 0.5).astype(np.uint8))
        picture = picture.resize((SIZE, round(SIZE * picture.height / picture.width)), Image.LANCZOS)
        sheet = Image.new('RGBA', (SIZE, SIZE))
        sheet.paste(picture, (0, SIZE - picture.height))
        sheet.save(ART / 'adventure' / f'{name}.webp', quality=90, method=6)
