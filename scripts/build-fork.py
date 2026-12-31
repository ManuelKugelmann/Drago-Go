"""The meadow whose way two others leave, for "Wörter sortieren": public/art/sort/meadow.webp (upright) and meadow-wide.webp, and the wooden
signs that stand there: sign.webp, word.webp.

Usage: python scripts/build-fork.py
The meadow is that of the meetings (deep/meadow-*) with its own painted way. That one runs on into the foreground (trodden.py), and two narrower
ones leave it, one after the other, on different sides. The near ground of the upright meadow is that of the painting of one piece (encounter-meadow),
where the small and middling flowers still stand between the large ones of its front.
Where the signs stand and how the dragon walks to them is written to src/data/forkMeadow.js, as shares of the picture.
"""
import cv2
import numpy as np
from PIL import Image
from carry_on import meadow as wide_meadow
from joinery import ART, DARK, PALE, Picture
from tone import to_lab
from trodden import tread

DATA = ART.parent.parent / 'src/data/forkMeadow.js'
# All places are shares of the picture. main: the way from where it is painted to the lower edge; aside: the two that leave it (the last number: how wide
# against the main one). half: how wide half the main way is in some rows, px. start: the dragon stands there. ends: the feet of the three signs,
# from left to right, the middle one furthest away. walks: how the dragon goes to each, from bend to bend, till a little before the sign.
UPRIGHT = dict(name='meadow', source='deep/meadow-behind', size=(768, 1344), seed=3, main=((0.37, 0.668), (0.455, 0.715), (0.565, 0.785), (0.555, 0.87), (0.47, 0.96), (0.44, 1.05)),
               aside=(((0.33, 0.650), (0.25, 0.664), (0.14, 0.664), (0.04, 0.648), (-0.06, 0.645), 0.62), ((0.565, 0.80), (0.66, 0.770), (0.80, 0.755), (0.93, 0.722), (1.06, 0.715), 0.66)),
               half=((0.5, 0.625, 0.70, 0.868, 1.02), (14, 46, 56, 74, 98)), start=(0.55, 0.868), ends=((0.17, 0.652), (0.565, 0.547), (0.80, 0.745)),
               walks=(((0.47, 0.725), (0.30, 0.668)), ((0.42, 0.695), (0.36, 0.640), (0.52, 0.595)), ((0.68, 0.775),)))
WIDE = dict(name='meadow-wide', size=(1600, 1050), seed=5, main=((0.646, 0.668), (0.684, 0.715), (0.739, 0.765), (0.738, 0.85), (0.675, 0.94), (0.63, 1.05)),
            aside=(((0.742, 0.79), (0.70, 0.845), (0.62, 0.828), (0.53, 0.790), (0.41, 0.775), (0.29, 0.742), (0.18, 0.735), 0.68), ((0.729, 0.755), (0.79, 0.708), (0.86, 0.692), (0.95, 0.672), (1.05, 0.662), 0.62)),
            half=((0.5, 0.63, 0.70, 0.90, 1.02), (12, 34, 42, 62, 78)), start=(0.705, 0.905), ends=((0.405, 0.760), (0.75, 0.562), (0.905, 0.668)),
            walks=(((0.61, 0.825), (0.495, 0.787)), ((0.715, 0.745), (0.640, 0.655), (0.690, 0.595)), ((0.745, 0.79), (0.82, 0.70))))
LEFT = 72  # px of the wide meadow (2944) that lie left of what is shown here: so the way lies to the right, the trees to the left of the middle


def flowery(source):
    """The upright meadow: far off its hills and its way, near by its flowers; before them its front (deep/meadow-near) without the tree on the left, so that the two sides are not alike."""
    behind, whole = (np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32) for name in (source, 'encounter-meadow'))
    near = np.clip((np.arange(len(whole)) / len(whole) - 0.70) / 0.05, 0, 1)[:, None, None]  # its own way ends above that row
    front = np.asarray(Image.open(ART / 'deep/meadow-near.webp').convert('RGBA')).astype(np.float32); a = front[..., 3:] / 255; a[:round(0.47 * len(a)), :round(0.33 * a.shape[1])] = 0
    return Image.fromarray(((behind * (1 - near) + whole * near) * (1 - a) + front[..., :3] * a).round().astype(np.uint8))


def tall_grass(paint):
    """0..1: the dark grass in the lower left and at the right edge of the wide meadow. It stands nearer than any way."""
    high, wide = paint.shape[:2]; y, x = np.indices((high, wide)).astype(np.float32); y, x = y / high, x / wide
    dark = np.clip((0.665 - to_lab(paint / 255)[..., 0]) / 0.05, 0, 1) * np.clip(np.maximum(0.21 - abs(x - 0.30), x - 0.90) / 0.05, 0, 1) * np.clip((y - 0.60) / 0.03, 0, 1)
    return cv2.GaussianBlur(cv2.morphologyEx(dark.astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), (0, 0), 0.6)


def meadow(plan):
    w, h = plan['size']; across = 'wide' in plan['name']
    paint = np.asarray((Image.fromarray(wide_meadow()[:, LEFT:LEFT + 2048]) if across else flowery(plan['source'])).resize((w, h), Image.LANCZOS)).astype(np.float32); px = lambda points: [(x * w, y * h) for x, y in points]
    ways = [dict(by=px(plan['main']), slim=1, fresh=0.05 * w), *(dict(by=px(by), slim=slim) for *by, slim in plan['aside'])]
    if not across: ways[1]['fresh'] = 0.034 * w  # it leaves the main one where that is painted
    out = tread(paint, ways, lambda y: np.interp(y / h, *plan['half']), lambda y: np.interp(y / h, (0.5, 1), (2.7, 1.7)), plan['seed'], tall_grass(paint) if across else None)
    return Image.fromarray(out.clip(0, 255).round().astype(np.uint8))


SEEDS = 4, 12  # their grain


def plank(p, wide, top, high, seed, nails):
    """One broad board: no gap between two of them runs through the words. The nails sit above and below what is written."""
    p.lay(PALE, (7, top + high / 2), (wide - 7, top + high / 2), high, seed, shade=0.35, light=0.75)
    for x in nails:
        for y in (top + 11, top + high - 11): p.nail(x, y, 3)


def sign():
    """One of the three: the board is the upper 122 px, below it the post."""
    p = Picture(260, 262); p.lay(DARK, (130, 4), (130, 258), 22, 44, shade=0, light=0.9); plank(p, 260, 14, 107, SEEDS[0], (124, 136)); return p.done()


def word():
    p = Picture(480, 196)
    for x in (84, 396): p.lay(DARK, (x, 4), (x, 192), 20, 50 + x, shade=0, light=0.9)
    plank(p, 480, 16, 127, SEEDS[1], (84, 396)); return p.done()


if __name__ == '__main__':
    (ART / 'sort').mkdir(exist_ok=True)
    for plan in (UPRIGHT, WIDE): meadow(plan).save(ART / 'sort' / f"{plan['name']}.webp", quality=82, method=6)
    for name, make in (('sign', sign), ('word', word)): make().save(ART / 'sort' / f'{name}.webp', quality=88, method=6)
    said = lambda places: str([list(place) for place in places])
    lines = '\n'.join(f"    {key}: {{ art: 'sort/{p['name']}', wide: {p['size'][0]}, high: {p['size'][1]}, start: {list(p['start'])}, ends: {said(p['ends'])},\n        walks: [{', '.join(map(said, p['walks']))}] }}," for key, p in (('upright', UPRIGHT), ('across', WIDE)))
    DATA.write_text(f'''// The meadow whose way two others leave, for "Wörter sortieren" (public/art/sort/), as shares of the picture. Written by scripts/build-fork.py.
// start: where the dragon's feet stand, ends: the feet of the three signs from left to right, the middle one furthest away, walks: how the dragon
// goes from the start to each of them, from bend to bend of the way; it stops at the last place, a little before the sign.
export const FORK_MEADOW = {{
{lines}
}};
''', encoding='utf8', newline='\n')
