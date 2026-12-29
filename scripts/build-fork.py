"""The meadow where the way forks into three, for "Wörter sortieren": public/art/sort/meadow.webp (upright) and meadow-wide.webp, and the wooden
signs that stand there: sign.webp, word.webp.

Usage: python scripts/build-fork.py
The meadow is that of the meetings (deep/meadow-*). In front of the upright one goes deep/meadow-near.webp, as it is; its near ground is that of
the painting of one piece (encounter-meadow), where the small and middling flowers still stand between the large ones of that front.
Where the ways end and where the dragon stands is written to src/data/forkMeadow.js, as shares of the picture.
"""
import cv2
import numpy as np
from PIL import Image
from carry_on import SIDE, painted
from leaf_crowns import WHOLE, WIDE as TREES, hung, moved
from joinery import ART, DARK, PALE, Picture, noise

DATA = ART.parent.parent / 'src/data/forkMeadow.js'
# start: where the ways part, the dragon stands there. ends: where the three signs stand. hide: the painted way that gives way (ellipses: x, y, half width, half height, turn), shift: where the grass over it comes from
UPRIGHT = dict(name='meadow', source='deep/meadow-behind', size=(768, 1344), start=(0.5, 0.868), ends=((0.205, 0.690), (0.5, 0.545), (0.795, 0.690)), wide=(0.018, 0.105), hide=((0.46, 0.63, 0.20, 0.09, -20), (0.50, 0.545, 0.10, 0.05, 0)), shift=250 / 780)
WIDE = dict(name='meadow-wide', size=(1600, 1050), start=(0.5, 0.905), ends=((0.235, 0.735), (0.5, 0.600), (0.765, 0.735)), wide=(0.0085, 0.052), hide=((0.475, 0.63, 0.085, 0.13, -35), (0.46, 0.83, 0.20, 0.15, 0)), shift=None)


def way(a, b, bend):
    """a curve that leaves a upwards and comes to b"""
    t = np.linspace(0, 1, 140)[:, None]; a, b = np.array(a, float), np.array(b, float)
    c, d = a + (0, (b[1] - a[1]) * 0.30), b + ((a[0] - b[0]) * bend, (a[1] - b[1]) * 0.42)
    return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * c + 3 * (1 - t) * t ** 2 * d + t ** 3 * b


def leafy():
    """The wide meadow as it was painted, before it was carried on to both sides, with the leaves of the map's trees on its four flat crowns."""
    last = {key: value for key, value in TREES[-1].items() if key not in ('front', 'pale')}
    return Image.fromarray(hung(np.asarray(painted()), [moved(tree, -SIDE, 0) for tree in (*TREES[:-1], {**last, 'edge': WHOLE})]).clip(0, 255).round().astype(np.uint8))


def flowery(source):
    """The upright meadow: far off without its way, near by with its flowers."""
    behind, whole = (np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32) for name in (source, 'encounter-meadow'))
    near = np.clip((np.arange(len(whole)) / len(whole) - 0.70) / 0.05, 0, 1)[:, None, None]  # its own way ends above that row
    return Image.fromarray((behind * (1 - near) + whole * near).round().astype(np.uint8))


def meadow(plan):
    w, h = plan['size']; picture = (leafy() if 'wide' in plan['name'] else flowery(plan['source'])).resize((w, h), Image.LANCZOS)
    out = np.asarray(picture).astype(np.float32); rng = np.random.default_rng(3); y, x = np.indices((h, w)).astype(np.float32); unit = h / 1344
    for i, (cx, cy, rx, ry, turn) in enumerate(plan['hide']):
        m = np.zeros((h, w), np.float32); cv2.ellipse(m, (round(cx * w), round(cy * h)), (round(rx * w), round(ry * h)), turn, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 13 * unit)[..., None]
        if plan['shift']: other = np.roll(out, -round(plan['shift'] * w), 1)
        elif i == 0: other = np.roll(out, -round(0.19 * w), 1)
        else: other = np.roll(out, round(0.15 * h), 0) * 0.97  # the flowers in the middle: grass from above them
        out = out * (1 - m) + other * m
    far, near = min(e[1] for e in plan['ends']), 1.02
    thick = lambda at: (plan['wide'][0] + (plan['wide'][1] - plan['wide'][0]) * np.clip((at / h - far) / (near - far), 0, 1) ** 1.3) * w
    paths = [way((plan['start'][0] * w, (plan['start'][1] - 0.03) * h), (ex * w, ey * h), 0.18) for ex, ey in plan['ends']]
    paths.append(np.stack([np.full(60, plan['start'][0] * w), np.linspace((plan['start'][1] - 0.04) * h, 1.05 * h, 60)], 1))
    ground = np.zeros((h, w), np.uint8)
    for path in paths:
        for cx, cy in path: cv2.ellipse(ground, (round(cx * 16), round(cy * 16)), (round(thick(cy) * 16), round(thick(cy) * 16 / 1.8)), 0, 0, 360, 1, -1, cv2.LINE_8, 4)
    inside = cv2.distanceTransform(ground, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - ground, cv2.DIST_L2, 5)
    depth = np.clip((y / h - far) / (1 - far), 0, 1)
    inside += unit * ((2 + 6 * depth) * noise(rng, h, w, 10, 14) + 1.6 * noise(rng, h, w, 3, 4))
    earth = np.array((238, 222, 176), np.float32) * (1 - 0.30 * depth)[..., None] * (1 + 0.05 * noise(rng, h, w, 5, 28) - 0.09 * np.clip((noise(rng, h, w, 6, 24) - 0.7) / 0.25, 0, 1))[..., None]
    rim = np.clip(1 - inside / (unit * (5 + 9 * depth)), 0, 1)[..., None]; earth *= 1 - np.array((0.22, 0.20, 0.34), np.float32) * rim
    a = np.clip(inside / 1.6 + 0.5, 0, 1)[..., None]; out = out * (1 - a) + earth * a
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA'); grass = Image.open(ART / 'encounter/grass.webp').convert('RGBA'); grass = grass.crop(grass.getchannel('A').getbbox())
    edge = np.argwhere((np.abs(inside) < 2.5) & (y > far * h + 8)); picks = edge[rng.choice(len(edge), 64, replace=False)]
    for yy, xx in sorted(picks.tolist()):
        n = (yy / h - far) / (1 - far); wide = unit * (13 + 42 * n) * rng.uniform(0.7, 1.25); tuft(im, grass, xx, yy + 4 * unit, wide, np.array((1.45, 1.22, 0.95)) * (1.08 - 0.42 * n))
    return im.convert('RGB')


def tuft(im, grass, x, foot, wide, tone):
    piece = grass.resize((max(3, round(wide)), max(3, round(wide * grass.height / grass.width))), Image.LANCZOS); data = np.asarray(piece).astype(np.float32).copy()
    data[..., :3] = (data[..., :3] * tone).clip(0, 255); piece = Image.fromarray(data.astype(np.uint8)); whole = Image.new('RGBA', im.size); whole.paste(piece, (round(x - piece.width / 2), round(foot - piece.height))); im.alpha_composite(whole)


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
    lines = '\n'.join(f"    {key}: {{ art: 'sort/{p['name']}', wide: {p['size'][0]}, high: {p['size'][1]}, start: {list(p['start'])}, ends: {[list(e) for e in p['ends']]} }}," for key, p in (('upright', UPRIGHT), ('across', WIDE)))
    DATA.write_text(f'''// The meadow where the way forks, for "Wörter sortieren" (public/art/sort/), as shares of the picture. Written by scripts/build-fork.py.
// start: where the dragon's feet stand, ends: the feet of the three signs from left to right.
export const FORK_MEADOW = {{
{lines}
}};
''', encoding='utf8', newline='\n')
