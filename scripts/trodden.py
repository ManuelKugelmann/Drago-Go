"""Ways trodden through a painted meadow, in the hand of the meadow's own one: pale sand with flat brown streaks, a dark seam under the grass
beyond it, and blades that stand up over its near edge. One way runs on, others leave it in a curve and are narrower.

Pictures are RGB, float32, 0..255. A way is dict(by: places it comes through, px, slim: how wide it is against the main one, fresh: over so many px
it comes out of a way that is painted already). thick(y) -> half its width in that row, flat(y) -> how many times wider than high a round spot on the ground looks there.
"""
import cv2
import numpy as np

from joinery import noise
from tone import to_lab, to_rgb

PALE, EARTH, SEAM = np.float32((251, 236, 203)), np.float32((206, 168, 126)), np.float32((0.62, 0.70, 0.60))
SUNNY = 0.82         # how light grass in the sun is (tone.py): where it is darker, the way lies in the same shade
FINE = 3             # blades are drawn so many times larger


def curve(points, step=2.0):
    """A line without corners through all the points (Catmull-Rom), a point every step px."""
    p = np.float32(points); p = np.concatenate([2 * p[:1] - p[1:2], p, 2 * p[-1:] - p[-2:-1]]); out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t = np.linspace(0, 1, max(2, int(np.hypot(*(c - b)) / step)), endpoint=False)[:, None]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(out)


def lens(on, x, y, half, high, tone):
    """A flat streak with two pointed ends."""
    t = np.linspace(-1, 1, 12); up = np.stack([x + t * half, y - high * (1 - t ** 2)], 1); down = np.stack([x + t[::-1] * half, y + 0.7 * high * (1 - t ** 2)], 1)
    cv2.fillPoly(on, [np.round(np.concatenate([up, down]) * 16).astype(np.int32)], tone, cv2.LINE_AA, 4)


def blade(on, x, y, long, lean, half, tone):
    """One blade of grass from its root at x, y, bent to the side it leans to."""
    t = np.linspace(0, 1, 7); mid = np.stack([x + lean * t ** 1.8 * long, y - long * t * (1 - 0.12 * abs(lean) * t)], 1); wide = half * (1 - t ** 1.4) + 0.15
    side = np.stack([np.ones(7), np.zeros(7)], 1) * wide[:, None]
    cv2.fillPoly(on, [np.round(np.concatenate([mid - side, (mid + side)[::-1]]) * FINE * 16).astype(np.int32)], tone, cv2.LINE_AA, 4)


def whole_flowers(lab, inside, large):
    """0..1: the flowers a way would cut through. They stay whole and stand at its edge."""
    many, parts, stats, _ = cv2.connectedComponentsWithStats((lab[..., 1] > -0.035).astype(np.uint8), connectivity=8); kept = np.zeros(parts.shape, np.float32)
    for n in range(1, many):
        left, top, wide, high, area = stats[n]
        if area < 12 or max(wide, high) > large: continue
        one = np.s_[top:top + high, left:left + wide]; here = parts[one] == n; deep = inside[one][here]
        if deep.min() < -1 < 1 < deep.max(): kept[one][here] = 1
    return cv2.GaussianBlur(cv2.dilate(kept, np.ones((3, 3), np.uint8)), (0, 0), 0.6)


def tread(paint, ways, thick, flat, seed=1, before=None):
    """-> the picture with the ways in it. before: 0..1, what of the picture stands nearer than they lie"""
    rng, (high, wide) = np.random.default_rng(seed), paint.shape[:2]
    y, x = np.indices((high, wide)).astype(np.float32); lab = to_lab(paint / 255); calm = cv2.GaussianBlur(lab, (0, 0), 16)
    on, streaks, lines = np.zeros((high, wide), np.uint8), np.zeros((high, wide), np.uint8), []
    for way in ways:
        line = curve(way['by']); gone = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line, axis=0).T))]); lines.append((way, line, gone))
        for cx, cy in line:
            r = thick(cy) * way['slim']; cv2.ellipse(on, (round(float(cx) * 16), round(float(cy) * 16)), (round(r * 16), round(r / flat(cy) * 16)), 0, 0, 360, 255, -1, cv2.LINE_8, 4)
    # where two part, their inner corners are trodden round
    size = max(3, int(high / 60)); on = cv2.morphologyEx(cv2.copyMakeBorder(on, 60, 60, 60, 60, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4 * size + 1, 2 * size + 1)))[60:-60, 60:-60]
    inside = cv2.distanceTransform(on, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - on, cv2.DIST_L2, 5)
    near = np.vectorize(thick, otypes=[np.float32])(np.arange(high))[:, None]  # half a way, in every row: all grains go by it
    inside = cv2.GaussianBlur(inside, (0, 0), 2) + near * (0.07 * noise(rng, high, wide, 9, 15) + 0.10 * noise(rng, high, wide, 26, 44))
    for way, line, gone in lines:
        for _ in range(int(gone[-1] / 7)):
            at = rng.integers(len(line)); cx, cy = line[at]; r = thick(cy) * way['slim']; off = rng.uniform(-0.8, 0.8); w = r * rng.uniform(0.12, 0.5)
            lens(streaks, cx + off * r, cy + rng.uniform(-0.7, 0.7) * r / flat(cy), w, w / flat(cy) * rng.uniform(0.14, 0.3), int(rng.uniform(60, 190)))
    fresh = np.ones((high, wide), np.float32)
    for way, line, _ in lines:
        if way.get('fresh'): fresh = np.minimum(fresh, np.clip(np.hypot(x - line[0][0], y - line[0][1]) / way['fresh'], 0, 1))
    # the sand: brown where it is trodden and along its rims, in the light and shade of the meadow round it
    rim = np.clip(1 - inside / (0.30 * near), 0, 1) ** 1.5 * (0.55 + 0.45 * noise(rng, high, wide, 7, 12))
    brown = np.clip(0.72 * cv2.GaussianBlur(streaks, (0, 0), 0.6).astype(np.float32) / 255 + 0.55 * rim + 0.16 * np.clip(noise(rng, high, wide, 30, 60), 0, 1), 0, 1)[..., None]
    light = np.clip(cv2.GaussianBlur(lab[..., 0], (0, 0), 34) / SUNNY, 0.62, 1.0)[..., None]
    sand = (PALE * (1 - brown) + EARTH * brown) * (light ** np.float32((0.95, 1.05, 1.15)))
    cover = (np.clip(inside / 1.4 + 0.5, 0, 1) * fresh)[..., None]
    # the seam: beyond the way the grass stands in its own shade
    slope = cv2.GaussianBlur(inside, (0, 0), 4); up = np.clip(cv2.Sobel(slope, cv2.CV_32F, 0, 1, ksize=3) / 8, 0, 1); reach = 0.24 * near
    seam = np.clip(1 + inside / reach, 0, 1) * (inside < 0.5) * up * np.clip(0.55 + 0.75 * noise(rng, high, wide, 14, 8), 0, 1) * fresh
    out = paint * (1 - seam[..., None] * (1 - SEAM)); out = out * (1 - cover) + sand * cover
    # blades along both edges, in tufts, the far ones first
    tall = np.zeros((high * FINE, wide * FINE, 4), np.uint8); tufts = noise(rng, high, wide, 24, 30)
    edge = np.argwhere(np.abs(inside) < 0.8); edge = edge[rng.random(len(edge)) < 0.9]; drift = cv2.Sobel(slope, cv2.CV_32F, 1, 0, ksize=3) / 8
    for row, col in edge.tolist():
        r, over = near[row, 0], up[row, col]
        if fresh[row, col] < 0.85 or rng.random() > (0.62 if tufts[row, col] > 0.1 else 0.16) * min(1, 14 / r + 0.35): continue
        long = r * rng.uniform(0.12, 0.34) * (1.35 if tufts[row, col] > 0.45 else 1); root = (rng.uniform(0.02, 0.10) if over < 0.35 else -rng.uniform(0, 0.05)) * r
        L, a, b = calm[min(high - 1, int(row + root)), col]; L = L * rng.choice((0.73, 0.81, 0.89, 1.04), p=(0.25, 0.3, 0.25, 0.2)); rgb = to_rgb(np.float32([L, a - 0.006, b * 0.92])) * 255
        blade(tall, col + rng.uniform(-1, 1), row + root, long, float(np.clip(drift[row, col] * 0.35 + rng.normal(0, 0.3), -0.9, 0.9)), max(0.55, r * 0.017), (*map(float, rgb), 255.0))
    tall = tall.astype(np.float32); tall[..., :3] *= tall[..., 3:] / 255; tall = cv2.resize(tall, (wide, high), interpolation=cv2.INTER_AREA)
    out = out * (1 - tall[..., 3:] / 255) + tall[..., :3]
    kept = whole_flowers(lab, inside, near.max())
    before = kept if before is None else np.maximum(before, kept)
    return out * (1 - before[..., None]) + paint * before[..., None]
