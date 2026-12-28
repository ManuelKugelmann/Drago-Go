"""Which way the ground and the trees of the meeting places face, so that snow lies on them as one cover and no thing has a rim (red: to the right, green: up, 128: not at all).

  python scripts/snow_faces.py      mountain and forest: closes the small holes flowers, ferns and roots left in public/art/deep/<place>-behind-shape.webp and -wide-;
                                    the upright meadow: writes meadow-behind-shape.webp and meadow-near-shape.webp out of its painting
The wide meadow's is written by carry_on.py (faces); field and river bank take theirs from the meadow. No painting run. Runs after leaf_crowns.py.
"""
import io, subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from leaf_crowns import ART, UPRIGHT, lab

BEFORE = 'a5e9817a8'  # the commit with the shapes of mountain and forest as shape-places.py made them
HOLES = {'mountain-wide': (0.50, 61), 'mountain': (0.50, 45), 'forest-wide': (0.55, 61), 'forest': (0.55, 45)}  # from which row on, as a share of the height; so large a hole is closed, px
# trunks down to where they stand in the snow, px of the painting (2944 x 1344): what lies on them says stuck
TRUNKS = {'forest-wide': (
    ((0, 0), (185, 0), (160, 400), (150, 800), (170, 950), (205, 1090), (225, 1150), (110, 1175), (0, 1185)),
    ((425, 0), (660, 0), (690, 500), (695, 800), (715, 950), (780, 1080), (850, 1165), (760, 1175), (640, 1160), (520, 1185), (440, 1130), (385, 1040), (362, 1010), (385, 950), (400, 800), (425, 400)),
    ((930, 0), (1040, 300), (1005, 600), (1010, 850), (1060, 940), (1095, 1005), (1060, 1030), (980, 975), (850, 990), (805, 990), (860, 900), (890, 750), (905, 500)),
    ((1130, 0), (1310, 0), (1300, 700), (1330, 830), (1385, 915), (1330, 920), (1240, 855), (1055, 840), (1090, 800), (1125, 700), (1150, 500)),
    ((1830, 0), (1950, 300), (1975, 500), (2010, 700), (2012, 850), (2000, 900), (1960, 945), (1880, 985), (1800, 935), (1745, 925), (1800, 880), (1830, 800), (1842, 650), (1835, 500)),
    ((2015, 0), (2120, 300), (2125, 600), (2140, 800), (2168, 945), (2100, 960), (2060, 995), (1935, 1095), (1905, 1095), (1985, 1000), (2005, 900), (2015, 700)),
    ((2285, 0), (2295, 300), (2320, 500), (2325, 750), (2310, 870), (2290, 950), (2247, 1010), (2247, 1075), (2300, 1080), (2400, 1000), (2550, 1052), (2500, 1000), (2440, 900), (2410, 700), (2380, 400), (2345, 0)),
    ((2670, 0), (2670, 400), (2660, 700), (2640, 900), (2620, 1050), (2580, 1155), (2650, 1180), (2750, 1165), (2850, 1190), (2944, 1175), (2944, 0)))}
LEVEL, HILL = 213, 197  # green of the ground, and of the hills behind it: snow lies thinner there


def grain(painting, size):
    """The painting's own light and dark, fine: what makes the ground lively."""
    grey = cv2.cvtColor(cv2.resize(painting, size, interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY).astype(np.float32); return grey - cv2.GaussianBlur(grey, (0, 0), 6)


def crowned(up, side, trees, share, L):
    """Leaves hold snow where the light falls on them, a tree more on its upper half. share: of a pixel of the painting, across and down."""
    h, w = up.shape; rows = np.arange(h)[:, None]
    for tree in trees:
        edge = np.float32(tree['edge']) * share; m = cv2.GaussianBlur(cv2.erode(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(edge)], 1), np.ones((5, 5), np.uint8), borderValue=1).astype(np.float32), (0, 0), 1.5); (left, top), (right, foot) = edge.min(0), edge.max(0)
        across, down = (np.arange(w)[None] - (left + right) / 2) / (right - left) * 2, (rows - top) / (foot - top); lit = np.clip((L - 52) / 22, 0, 1)
        up = up * (1 - m) + m * (lit * np.clip(88 - 62 * down, 0, 88) + 8); side = side * (1 - m) + m * np.clip(across, -1, 1) * 62
    return up, side


def before(piece, size, trees):
    """The shape of what stands in front, a piece cut out (rgba): trees, a fence, flowers. Snow lies on what is light in it."""
    H, W = piece.shape[:2]; w, h = size; alpha = piece[..., 3:].astype(np.float32) / 255; own = piece[..., :3] * alpha + np.array((150, 170, 110), np.float32) * (1 - alpha); own = own.astype(np.uint8)
    L = lab(cv2.resize(own, size, interpolation=cv2.INTER_AREA))[..., 0]; up, side = crowned(np.clip((L - 45) / 40, 0, 1) * 70, np.zeros((h, w), np.float32), trees, (w / W, h / H), L)
    light = grain(own, size); return np.dstack([128 + side + cv2.Sobel(light, cv2.CV_32F, 1, 0, ksize=3) * 0.10, 128 + up + np.clip(light, -40, 40) * 0.5, np.zeros((h, w), np.float32)]).clip(0, 255).round().astype(np.uint8)


def faces(painting, size, trees=(), ground=0.475):
    """The shape of a meadow. painting: rgb, 0 to 255; size: of the shape (width, height); trees: its flat crowns (leaf_crowns.py); ground: the row the near ground begins in, as a share."""
    H, W = painting.shape[:2]; w, h = size; small = cv2.resize(painting, size, interpolation=cv2.INTER_AREA); L, a, b = np.moveaxis(lab(small), 2, 0); light = grain(painting, size); rows = np.arange(h)[:, None] / h
    land = ((a < -8) & (b > -6)).astype(np.uint8); land = cv2.morphologyEx(cv2.morphologyEx(land, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); land[int(ground * h):] = 1
    _, marks = cv2.connectedComponents(land); land = cv2.GaussianBlur((marks == marks[-1, w // 2]).astype(np.float32), (0, 0), 1)
    near = np.clip((rows - ground) / 0.03, 0, 1); up = (HILL + (LEVEL - HILL) * near - 128) * land; side = np.full((h, w), -9, np.float32) * land
    up, side = crowned(up, side, trees, (w / W, h / H), L)
    dark = np.clip((44 - L) / 12, 0, 1) * near  # fence, stems and blades in the foreground stand up: they stay to be seen
    green = 128 + up - 46 * dark * land + np.clip(light, -40, 40) * 0.5 * land; red = 128 + side + cv2.Sobel(light, cv2.CV_32F, 1, 0, ksize=3) * 0.10 * land
    return np.dstack([red, green, np.zeros((h, w), np.float32)]).clip(0, 255).round().astype(np.uint8)


def closed(shape, top, hole):
    """A shape whose small holes in the ground are closed: flowers, ferns, roots."""
    green = shape[..., 1].astype(np.float32); up = cv2.morphologyEx(green, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (hole, hole))); up = cv2.GaussianBlur(up, (0, 0), 3) + (green - cv2.GaussianBlur(green, (0, 0), 4)).clip(-10, 10)
    m = np.clip((np.arange(len(shape))[:, None] / len(shape) - top) / 0.05, 0, 1); out = shape.astype(np.float32); out[..., 1] = green * (1 - m) + np.maximum(green, up) * m; return out.clip(0, 255).round().astype(np.uint8)


def stuck(m, painting):
    """The snow at the trunks (m: 1 where they are), 0 to 1: it lies on their roots and sticks in the bark on the side the wind came from, in patches."""
    h, w = m.shape; rows = np.arange(h)[:, None] / h; wide = np.pad(m, ((40, 40), (40, 40)), mode='edge'); trim = lambda q: q[40:-40, 40:-40]  # past the edge of the painting a trunk goes on
    far = trim(cv2.distanceTransform(wide, cv2.DIST_L2, 5)); soft = cv2.GaussianBlur(wide.astype(np.float32), (0, 0), 9); right, down = (trim(cv2.Sobel(soft, cv2.CV_32F, *way, ksize=3)) for way in ((1, 0), (0, 1))); steep = np.hypot(right, down) + 1e-4
    cloud = lambda across, along, seed: (lambda q: q / q.std())(cv2.GaussianBlur(np.random.default_rng(seed).standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=across, sigmaY=along))
    bark = grain(painting, (w, h)); bark /= bark[m > 0].std() + 1e-3; rim = cv2.dilate(m, np.ones((9, 9), np.uint8))
    roots = np.clip((np.clip((down / steep - 0.22) / 0.3, 0, 1) * 0.026 * h * (1 + 0.35 * cloud(7, 4, 9)) - far) / 2.5, 0, 1) * rim * np.clip((rows - 0.5) / 0.08, 0, 1)
    patch = cloud(2.6, 13, 3) * 0.75 + bark * 0.35 - 0.25 + 0.7 * np.clip((rows - 0.35) / 0.35, 0, 1) - 0.4 * np.clip((0.2 - rows) / 0.2, 0, 1)
    return np.maximum(roots, np.clip((right / steep - 0.55) / 0.3, 0, 1) * np.clip((far - 2) / 3, 0, 1) * np.clip((0.017 * w - far) / 5, 0, 1) * np.clip(patch, 0, 1) * m)


def bare(shape, trunks, painted, painting):
    """Little snow on the trunks (stuck); where they stand in it their edge is uneven. Between them it grows thinner towards the pale trees far behind. painted: the size the trunks are measured in."""
    if not trunks: return shape
    h, w = shape.shape[:2]; m = np.zeros((h, w), np.uint8)
    for trunk in trunks: cv2.fillPoly(m, [np.int32(np.float32(trunk) * (w / painted[0], h / painted[1]))], 1)
    lies = stuck(m, painting)
    rough = cv2.GaussianBlur(np.random.default_rng(4).standard_normal((h, w)).astype(np.float32), (0, 0), 2.2); edge = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3); m = np.clip((edge - 0.5 + rough * 1.6 * np.clip(edge * (1 - edge) * 5, 0, 1)) * 5 + 0.5, 0, 1)
    rows = np.arange(h)[:, None] / h; most = np.where(rows < 0.33, 255, 142 + 113 * np.clip((rows - 0.50) / 0.14, 0, 1))
    out = shape.astype(np.float32); out[..., 1] = np.maximum(np.minimum(out[..., 1], most) * (1 - m) + np.minimum(out[..., 1], 142) * m, 128 + 88 * lies); return out.round().astype(np.uint8)


def main():
    for name, (top, hole) in HOLES.items():
        was = subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/{name}-behind-shape.webp'], cwd=ART, capture_output=True, check=True).stdout
        shape = closed(np.asarray(Image.open(io.BytesIO(was)).convert('RGB')), top, hole); painting = np.asarray(Image.open(ART / f'deep/{name}-behind.webp').convert('RGB')); Image.fromarray(bare(shape, TRUNKS.get(name, ()), (2944, 1344), painting)).save(ART / f'deep/{name}-behind-shape.webp', quality=80, method=6)
    behind, near = (np.asarray(Image.open(ART / f'deep/meadow-{part}.webp').convert(mode)) for part, mode in (('behind', 'RGB'), ('near', 'RGBA')))
    for part, shape in (('behind', faces(behind, (384, 672), ground=0.49)), ('near', before(near, (384, 672), UPRIGHT))): Image.fromarray(shape).save(ART / f'deep/meadow-{part}-shape.webp', quality=80, method=6)


if __name__ == '__main__': main()
