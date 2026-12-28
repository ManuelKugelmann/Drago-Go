"""What is built in the great tree of the forest valley (src/data/works.js): public/art/works/forest-{ladder,house,lamp}.webp. Joined out of the garden's things; nothing is painted anew.

Usage: python scripts/join-treehouse.py
All three are as large as the tree, public/art/garden/things/tree-green.webp, and are laid over it at its very place, one after the other. Clumps of its own leaves (LEAVES) stay before the house, so
that it sits in the crown and not on it; struts carry it from the trunk. Prints where its windows and the lamp shine, as shares of the tree's picture.
"""
import cv2
import numpy as np
from PIL import Image

from joinery import ART, OAK, Picture

TREE = Image.open(ART / 'garden/things/tree-green.webp').convert('RGBA')
WIDE, HIGH = TREE.size
tree = np.asarray(TREE).astype(np.float32)
# clumps that stay in front: a polygon round each, shares of the picture; how much brighter than the dark leaves behind it its own are (0..255)
LEAVES = [
    ([(0.205, 0.30), (0.385, 0.30), (0.385, 0.45), (0.205, 0.45)], 96),
    ([(0.60, 0.215), (0.70, 0.195), (0.70, 0.30), (0.61, 0.282), (0.59, 0.255)], 92),
    ([(0.665, 0.45), (0.70, 0.42), (0.80, 0.42), (0.80, 0.57), (0.69, 0.57), (0.668, 0.535), (0.655, 0.49)], 66),
]
HOUSE = {'x': 0.5, 'foot': 0.585, 'wide': 0.43}
LADDER = {'x': 0.395, 'foot': 0.968, 'top': 0.572, 'wide': 0.082}
LAMP = {'x': 0.674, 'hangs': 0.576, 'high': 0.135}
FLAG = {'x': 0.612, 'foot': 0.215, 'high': 0.165}


def soft(mask, much): return cv2.GaussianBlur(mask.astype(np.float32), (0, 0), much)
def moved(mask, x, y): return cv2.warpAffine(mask.astype(np.float32), np.float32([[1, 0, x], [0, 1, y]]), (WIDE, HIGH))


def clump(corners, bright):
    """Where one clump of leaves is, with its dark line round it: 0..1."""
    rough = np.zeros((HIGH, WIDE), np.uint8); edge = np.round(np.array(corners) * (WIDE, HIGH)).astype(np.int32); cv2.fillPoly(rough, [edge], 1)
    around = np.concatenate([a + (b - a) * np.linspace(0, 1, max(2, round(np.hypot(*(b - a)) / 15)))[:-1, None] for a, b in zip(edge, np.roll(edge, -1, 0))])
    for at, size in zip(around, np.random.default_rng(len(corners)).uniform(6, 10, len(around))): cv2.circle(rough, [int(v) for v in at], round(size), 1, -1)  # where it goes on into the next clump it ends in leaves
    leaves = ((tree[..., :3] @ (0.3, 0.59, 0.11) > bright) & (rough > 0) & (tree[..., 3] > 200)).astype(np.uint8)
    _, parts, sizes, _ = cv2.connectedComponentsWithStats(leaves); leaves = (parts == 1 + np.argmax(sizes[1:, 4])).astype(np.uint8)
    leaves = cv2.morphologyEx(leaves, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return np.clip(soft(cv2.dilate(leaves, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))), 0.8) * 1.6 - 0.3, 0, 1) * tree[..., 3] / 255


class Layer:
    """What is laid over the tree, RGBA."""
    def __init__(self): self.rgb, self.alpha = np.zeros((HIGH, WIDE, 3), np.float32), np.zeros((HIGH, WIDE), np.float32)
    def over(self, rgb, alpha):
        out = alpha + self.alpha * (1 - alpha); self.rgb = (rgb * alpha[..., None] + self.rgb * (self.alpha * (1 - alpha))[..., None]) / np.maximum(out, 1e-4)[..., None]; self.alpha = out
    def shade(self, mask, strength):
        """A shadow: it falls on what is laid here already and on the tree, not into the air."""
        mask = mask * strength; self.over(np.broadcast_to(np.array((26, 24, 30), np.float32), self.rgb.shape), mask * np.maximum(self.alpha, tree[..., 3] / 255))
    def picture(self, image, left, top):
        full = Image.new('RGBA', (WIDE, HIGH)); full.paste(image, (round(left), round(top))); full = np.asarray(full).astype(np.float32); self.over(full[..., :3], full[..., 3] / 255); return full[..., 3] / 255
    def save(self, name):
        path = ART / 'works' / f'{name}.webp'; path.parent.mkdir(exist_ok=True); Image.fromarray(np.dstack([self.rgb, self.alpha * 255]).clip(0, 255).round().astype(np.uint8)).save(path, quality=86, method=6, alpha_quality=90); print(name, path.stat().st_size // 1024, 'KB')


def thing(name, wide=None, high=None):
    image = Image.open(ART / f'{name}.webp').convert('RGBA'); image = image.crop(image.getbbox()); k = wide * WIDE / image.width if wide else high * HIGH / image.height
    return image.convert('RGBa').resize((round(image.width * k), round(image.height * k)), Image.LANCZOS).convert('RGBA')


def ladder():
    layer, image = Layer(), thing('garden/things/ladder-wood', wide=LADDER['wide']); wide, high = image.width, round((LADDER['foot'] - LADDER['top']) * HIGH); lean = 0.07 * wide
    image = image.convert('RGBa').transform((wide, high), Image.Transform.QUAD, (-lean, 0, 0, image.height, wide, image.height, wide + lean, 0), Image.BICUBIC).convert('RGBA')  # it leans: its upper end is farther away
    left, top = LADDER['x'] * WIDE - wide / 2, LADDER['top'] * HIGH; mask = np.zeros((HIGH, WIDE), np.float32); mask[round(top):round(top) + high, round(left):round(left) + wide] = np.asarray(image)[..., 3] / 255
    layer.shade(soft(moved(mask, 13, 5), 3), 0.4); layer.picture(image, left, top)
    y = np.arange(HIGH)[:, None] / HIGH; layer.rgb *= (1 - 0.42 * np.clip((0.72 - y) / 0.1, 0, 1))[..., None]  # the upper part lies in the shade of the crown
    x, y = np.meshgrid(np.arange(WIDE), np.arange(HIGH)); rng = np.random.default_rng(4)
    for side in (-1, 1):  # blades of grass before its feet
        for _ in range(13):
            foot, tall, bend = LADDER['x'] * WIDE + side * wide * 0.4 + rng.normal(0, 7), rng.uniform(9, 21), rng.normal(0, 4); up = np.clip((LADDER['foot'] * HIGH + 5 - y) / tall, 0, 1.01)
            blade = np.clip(1.9 * (1 - up) + 0.5 - np.abs(x - foot - bend * up ** 1.6), 0, 1) * (up < 1) * (y < LADDER['foot'] * HIGH + 5); layer.over(np.broadcast_to(np.array(((88, 108, 56), (108, 128, 66), (74, 94, 50))[rng.integers(3)], np.float32), layer.rgb.shape), blade)
    return layer


def house():
    layer, image = Layer(), thing('garden/things/house-green', wide=HOUSE['wide']); left, top = HOUSE['x'] * WIDE - image.width / 2, HOUSE['foot'] * HIGH - image.height
    struts, floor = Picture(WIDE, HIGH), HOUSE['foot'] * HIGH - 7
    for a, b, seed in (((0.468, 0.735), (0.345, None), 3), ((0.548, 0.735), (0.652, None), 8)): struts.lay(OAK, (a[0] * WIDE, a[1] * HIGH), (b[0] * WIDE, floor), 13, seed, light=0.6)
    under = np.asarray(struts.done()).astype(np.float32); mask = np.zeros((HIGH, WIDE), np.float32); mask[round(top):round(top) + image.height, round(left):round(left) + image.width] = np.asarray(image)[..., 3] / 255
    layer.shade(soft(moved(np.maximum(mask, under[..., 3] / 255), 5, 16), 9), 0.62); layer.over(under[..., :3] * 0.72, under[..., 3] / 255); layer.shade(soft(moved(mask, 0, 9), 4) * (1 - mask), 0.5); layer.picture(image, left, top)
    front = np.max([clump(*one) for one in LEAVES], 0); rim = np.clip(front - cv2.erode(front, np.ones((5, 5), np.uint8)), 0, 1)[..., None] * 0.62 * mask[..., None]; leaves = tree[..., :3] * (1 - rim) + np.array((34, 56, 30), np.float32) * rim; layer.shade(soft(moved(front, 5, 11), 5) * mask * (1 - front), 0.5); layer.over(leaves, front)
    print('windows', [(round((left + image.width * x) / WIDE, 3), round((top + image.height * 0.665) / HIGH, 3)) for x in (0.271, 0.729)]); return layer


def lamp():
    layer, light, flag = Layer(), thing('things/lantern', high=LAMP['high']), thing('garden/things/flag-star', high=FLAG['high'])
    layer.picture(flag, FLAG['x'] * WIDE - 4, FLAG['foot'] * HIGH - flag.height); front = clump(*LEAVES[1]); layer.over(tree[..., :3], front * (layer.alpha > 0))
    layer.picture(light, LAMP['x'] * WIDE - light.width / 2, LAMP['hangs'] * HIGH); print('lamp', LAMP['x'], round(LAMP['hangs'] + LAMP['high'] * 0.62, 3)); return layer


if __name__ == '__main__':
    for name, made in (('ladder', ladder), ('house', house), ('lamp', lamp)): made().save(f'forest-{name}')
