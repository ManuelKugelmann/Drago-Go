"""The way through a ground without end: earth in broad washes, stones that lie in it, blades that lean over its edge, and the same drifts of light and shade as on the ground."""
import cv2, numpy as np
from quilt import drifts

FINE = 3  # so much larger the edges are cut
def step(low, high, value): t = np.clip((value - low) / (high - low), 0, 1); return t * t * (3 - 2 * t)
def soft(image, sigma): return cv2.GaussianBlur(np.tile(image, (3, 1) + (1,) * (image.ndim - 2)), (0, 0), sigma)[image.shape[0]:2 * image.shape[0]]
def stretched(high, wide, seed, along, across, shares=(0.6, 0.4)):
    """Clouds that are drawn long: so many of them along the way and across it."""
    rng, total = np.random.default_rng(seed), np.zeros((high, wide), np.float32)
    for f, share in zip((1, 2.3), shares):
        ny, nx = max(2, round(along * f)), max(2, round(across * f)); small = np.pad(rng.normal(size=(ny, nx)).astype(np.float32), 3, mode='wrap'); y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
        total += share * cv2.remap(small, (x + .5) / wide * nx + 2.5, (y + .5) / high * ny + 2.5, cv2.INTER_CUBIC)
    return total / total.std()

def edge_of(high, side, seed, much):
    """How far the edge of the way wanders, px, for every row; goes on over the end."""
    rng, y, out = np.random.default_rng(seed * 2 + (side > 0)), np.arange(high) / high * 2 * np.pi, np.zeros(high)
    for n, a in ((2, 0.5), (3, 0.35), (5, 0.3), (8, 0.2), (13, 0.14), (21, 0.09)): out += a * np.sin(n * y + rng.uniform(0, 6.28))
    return out * much

def way_through(ground, half, colours, seed=3, stones=34, creeping=30):
    """ground: float RGB, half: px from the middle to the edge. colours: light, middle, deep, wet of the earth, 0..255."""
    high, wide = ground.shape[:2]; rng = np.random.default_rng(seed); mid = wide / 2; light, middle, deep, wet = (np.array(c, np.float32) / 255 for c in colours)
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32); across = np.abs(x - mid) / half
    # the earth, in washes with an edge, as a brush leaves them
    a, b, c = stretched(high, wide, seed, 9, 9), stretched(high, wide, seed + 1, 15, 14), stretched(high, wide, seed + 2, 40, 60)
    earth = np.tile(middle, (high, wide, 1)); paint = lambda colour, share: earth.__iadd__((colour - earth) * share[..., None])
    worn = a - 0.9 * step(0.55, 1.0, across) + 0.16 * c; paint(light, 0.7 * step(0.0, 0.45, worn)); paint(light * 1.06, 0.45 * step(0.95, 1.25, worn))
    damp = b + 0.7 * step(0.6, 1.0, across) + 0.14 * c; paint(deep, 0.42 * step(0.7, 1.05, damp)); paint(wet, 0.34 * step(1.5, 1.85, damp))
    for at in (-0.62, -0.2, 0.22, 0.6):  # where wheels and feet have gone
        line = np.exp(-(((x - mid) / half - at - 0.03 * np.sin(y / high * 2 * np.pi * 2 + at * 9)) / 0.035) ** 2) * step(-0.9, 0.7, stretched(high, wide, seed + 60 + int(at * 50), 6, 3)); paint(deep, 0.3 * line)
    earth *= (1 + 0.022 * c)[..., None]
    for _ in range(420):  # single strokes of a dry brush, along the way and a little across
        px, py, long, lean, thick = mid + half * rng.uniform(-1, 1), rng.uniform(0, high), rng.uniform(14, 60), rng.normal(0, 9), rng.uniform(1.0, 3.4); y0, y1, x0, x1 = int(py), int(py + long) + 2, int(px - abs(lean) - 6), int(px + abs(lean) + 7)
        if x0 < 0 or x1 >= wide: continue
        box = np.zeros((y1 - y0, x1 - x0), np.uint8); t = np.linspace(0, 1, 9); line = np.stack([px - x0 + lean * t + rng.normal(0, 2) * np.sin(t * 3.1), t * long], 1); cv2.polylines(box, [np.round(line * 8).astype(np.int32)], False, 255, max(1, round(thick)), cv2.LINE_AA, 3)
        at = (np.arange(y0, y1) % high)[:, None], np.arange(x0, x1)[None]; much = box.astype(np.float32) / 255 * rng.uniform(0.16, 0.42); colour = light * 1.05 if rng.random() < 0.55 else deep * 0.92; earth[at] += (colour - earth[at]) * much[..., None]
    for _ in range(60):  # small stones in heaps
        px, py = mid + half * rng.uniform(-0.97, 0.97), rng.uniform(4, high - 4)
        for _ in range(rng.integers(2, 6)):
            q = (int(px + rng.normal(0, 9)), int(py + rng.normal(0, 6))); r = rng.uniform(1.0, 2.4); cv2.ellipse(earth, (q[0], q[1] + 1), (round(r * 1.4) + 1, round(r)), 0, 0, 360, (deep * 0.84).tolist(), -1, cv2.LINE_AA); cv2.ellipse(earth, q, (round(r * 1.3), max(1, round(r * 0.8))), 0, 0, 360, (light * rng.uniform(0.82, 1.0)).tolist(), -1, cv2.LINE_AA)
    # blades over the edge: the ground's own colour, cut out of it
    big = np.zeros((high * FINE, wide * FINE), np.uint8); edges = {side: edge_of(high, side, seed, 0.055 * half) for side in (-1, 1)}
    for side in (-1, 1):
        run = [(mid + side * (half + edges[side][v % high]), v) for v in range(-40, high + 41, 4)]; outer = [(0 if side < 0 else wide, high + 40), (0 if side < 0 else wide, -40)]
        cv2.fillPoly(big, [np.round(np.array(run + outer) * FINE).astype(np.int32)], 255, cv2.LINE_AA)
    def blade(px, py, long, lean, thick):
        t = np.linspace(0, 1, 7)[:, None]; bend = np.array([[px, py]]) * (1 - t) ** 2 + 2 * t * (1 - t) * np.array([[px + lean * 0.25, py - long * 0.62]]) + t ** 2 * np.array([[px + lean, py - long]]); off = np.stack([thick * (1 - t[:, 0]), np.zeros(7)], 1)
        for shift in (0, -high, high): cv2.fillPoly(big, [np.round((np.concatenate([bend - off, (bend + off)[::-1]]) + [0, shift]) * FINE).astype(np.int32)], 255, cv2.LINE_AA)
    for side in (-1, 1):
        v = 0.0
        while v < high:
            foot = mid + side * (half + edges[side][int(v) % high] + 3); n = rng.integers(2, 6)
            for _ in range(n): blade(foot + side * rng.uniform(-1, 5), v + rng.uniform(-3, 3), rng.uniform(9, 25), -side * rng.uniform(-3, 15), rng.uniform(1.3, 2.6))
            v += rng.uniform(5, 15)
    for _ in range(creeping):  # grass that has come into the way, mostly near its edges
        side = rng.choice((-1, 1)); at = mid + side * half * (1 - 0.3 * rng.random() ** 2.2); v = rng.uniform(0, high); size = rng.uniform(0.5, 1.0)
        for _ in range(rng.integers(9, 20)): lean = rng.normal(0, 1); blade(at + lean * 3.5 * size, v + rng.normal(0, 2), rng.uniform(6, 13) * size, lean * 5 * size, rng.uniform(0.7, 1.4))
    grass = cv2.resize(big, (wide, high), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    # stones that lie in the earth
    for _ in range(stones):
        px, py, r = mid + half * 0.94 * rng.uniform(-1, 1), rng.uniform(0, high), rng.uniform(2.5, 7.5); n = 14; angle = np.arange(n) / n * 6.283; wob = 1 + 0.1 * np.sin(angle * 2 + rng.uniform(0, 6)) + 0.07 * np.sin(angle * 3 + rng.uniform(0, 6)); shape = np.stack([np.cos(angle) * r * wob * 1.25, np.sin(angle) * r * wob * 0.75], 1); tone = middle * 0.55 + np.array([0.70, 0.68, 0.63]) * 0.42 + rng.uniform(-0.05, 0.05)
        for shift in (0, -high, high):
            if not -30 < py + shift < high + 30: continue
            mask = lambda scale, dx=0, dy=0: cv2.resize(cv2.fillPoly(np.zeros((high * 2, wide * 2), np.uint8), [np.round((shape * scale + [px + dx, py + shift + dy]) * 2).astype(np.int32)], 255, cv2.LINE_AA), (wide, high), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
            paint(deep * 0.62, 0.6 * mask(1.12, 1.6, 2)); paint(deep * 0.45, 0.5 * mask(1.08)); paint(tone, mask(0.93)); paint(np.minimum(tone * 1.18, 1), 0.8 * mask(0.62, -r * 0.16, -r * 0.16))
    # shade of the bank on the earth, a thin deep line under the blades
    under = np.clip(soft(np.roll(grass, 4, 0), 5) * 1.25, 0, 1); thin = np.clip(soft(np.roll(grass, 1, 0), 1.1) * 1.4, 0, 1)
    earth *= (1 - 0.34 * under)[..., None]; earth += (deep * 0.42 - earth) * (0.5 * thin * (1 - grass))[..., None]
    # the drifts of light and shade go on over the way
    lum = soft(ground.mean(2), 26); lum /= lum.mean(); inside = step(1.05, 0.8, across); fill = lum * (1 - inside) + inside * (0.5 * lum + 0.5 * soft(lum, 40)); tint = np.stack([fill ** 0.85, fill ** 0.75, fill ** 0.55], 2); earth *= tint ** 0.8
    rim = np.clip(grass - soft(grass, 5), 0, 1); bank = ground * (1 + 0.38 * rim[..., None])  # the lip of the bank catches light
    return np.clip(earth * (1 - grass[..., None]) + bank * grass[..., None], 0, 1)
