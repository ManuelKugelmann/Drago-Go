# Lights the windows of the town for the evening: finds the glass in both paintings of the town, the upright and the wide one, and writes only the light,
# public/art/encounter/lamps-town.webp and lamps-town-wide.webp, black where nothing shines. It is laid over the painting and makes it brighter. Half its size.
# Run by hand: python scripts/paint-lamps.py
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'public/art'
# windows where somebody is at home, px of the painting: left, top, right, bottom, how bright, and how much lower its right side lies where it is seen at a slant; the others stay dark
WINDOWS = {'encounter-town': [(90, 338, 126, 398, 1), (238, 390, 272, 436, 0.8), (238, 483, 272, 532, 1), (341, 509, 378, 551, 0.7), (477, 406, 505, 440, 0.9),
           (475, 482, 503, 526, 1), (633, 367, 657, 412, 0.75), (472, 597, 502, 642, 0.9), (231, 604, 256, 652, 0.8), (746, 292, 768, 352, 1), (77, 600, 104, 682, 0.7)],
           'deep/town-wide-behind': [(105, 709, 145, 793, 0.9), (294, 441, 380, 538, 0.8, -26), (499, 310, 559, 441, 1), (785, 751, 842, 859, 0.8), (934, 300, 1007, 382, 0.9, 42), (1175, 332, 1218, 406, 0.8), (1326, 386, 1365, 444, 0.7),
                                     (1426, 428, 1472, 477, 0.6), (1558, 403, 1595, 448, 0.7), (1558, 480, 1595, 530, 0.8), (1834, 299, 1886, 365, 0.9), (1906, 511, 1937, 589, 1), (1881, 709, 1921, 793, 0.9), (2070, 441, 2156, 538, 0.8, -26),
                                     (2276, 316, 2335, 448, 1), (2562, 749, 2615, 859, 0.8), (2710, 288, 2786, 378, 0.9, 42)]}
TOP, FOOT, ROUND = np.array([205, 138, 34]), np.array([190, 104, 14]), np.array([150, 84, 22])  # the light in a window from top to foot, and around it

def parting(values):
    """The number that parts the greyer half of a window, its glass, from its frame best (Otsu)."""
    tries = np.percentile(values, range(15, 86, 2)); apart = lambda t: (values < t).mean() * (values >= t).mean() * (values[values < t].mean() - values[values >= t].mean()) ** 2 if (values < t).any() else 0
    return max(tries, key=apart)


def lamps(name):
    paint = np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(float)
    r, g, b = paint[..., 0], paint[..., 1], paint[..., 2]
    brown, other = r - b, (paint.mean(axis=2) < 215) * (g - np.maximum(r, b) < 9)  # glass is greyer than its frame, darker than the wall; a leaf in front of it is green
    lit, light = np.zeros(r.shape), np.zeros(paint.shape)
    for left, top, right, bottom, bright, *slant in WINDOWS[name]:
        falls = np.linspace(0, slant[0] if slant else 0, right - left).round().astype(int); box = np.arange(top, bottom)[:, None] + falls, np.arange(left, right)[None]; between = parting(brown[box]); here = np.zeros(r.shape); here[box] = np.clip((between - brown[box]) / 10 + 0.5, 0, 1) * other[box] * bright
        down = np.clip((np.arange(r.shape[0]) - min(top, top + falls[-1])) / (bottom - top + abs(falls[-1])), 0, 1)[:, None, None]
        light += here[..., None] * (TOP * (1 - down) + FOOT * down); lit += here
    soft = lambda px: np.asarray(Image.fromarray((lit * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(px))).astype(float)[..., None] / 255
    return light + ROUND * (0.55 * soft(7) + 1.1 * soft(26))

if __name__ == '__main__':
    for name, file in (('encounter-town', 'lamps-town'), ('deep/town-wide-behind', 'lamps-town-wide')):
        out, picture = ART / f'encounter/{file}.webp', Image.fromarray(lamps(name).clip(0, 255).round().astype(np.uint8))
        picture.resize((picture.width // 2, picture.height // 2), Image.LANCZOS).save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
