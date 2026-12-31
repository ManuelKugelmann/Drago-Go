"""The gorge of "Buchstaben-Brücke" in three layers, public/art/bridge/: far.webp (the valley with the magic sun, mountains and the lake), left.webp and right.webp (the rocks with
the ends of the bridge, each stands at its side of the window, whatever its shape), and the boards: plank.webp, drift.webp with
the water before it (water.webp), sign.webp.

Usage: python scripts/by-day.py <folder> bridge && python scripts/build-gorge.py <folder>     or, for far.webp alone: python scripts/build-gorge.py far
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from joinery import ART, OAK, PALE, SHADE, Picture, noise

FAR, SHORE = (1600, 1050), 0.655  # the lake begins at this share of the height
SUN, SIZE = (833, 408), 0.8  # px of far.webp where the magic sun hangs: between the two high peaks, and in every window between the riddle and the ropes (src/data/gorge.js); how large the valley is there
HAZE, PALE, ENDS = np.float32((250, 245, 226)), (0.16, 0.62), 230  # how far the haze lies over the valley's light and over its dark woods; px in which it comes out of the haze under the painting's upper edge
LOST = [(1119, 412), (1134, 421), (1141, 416), (1149, 419), (1156, 425), (1162, 421), (1168, 421), (1176, 424), (1182, 418), (1195, 402), (1212, 388), (1230, 399), (1230, 500), (1119, 500)]  # px of far.webp: two small peaks the relief knows nothing of
BANK, FARTHER = 21, 0.72  # px of the pebbles and tufts on the near bank of public/art/builder/land-*.webp; so much smaller they are on the shore far away


def pebbles(wide):
    """The rim of two near banks one after the other, laid straight, so that no stone comes twice: [rows, wide, 4], its last row is the waterline."""
    rims = []
    for land in ('mountain', 'water'):
        near = np.asarray(Image.open(ART / f'builder/land-{land}.webp').convert('RGBA')).astype(np.float32); top = cv2.GaussianBlur((near[:60, :, 3] > 128).argmax(0).astype(np.float32)[None], (0, 0), 9)[0]
        y, x = np.indices((BANK, near.shape[1])).astype(np.float32); near[..., :3] *= near[..., 3:] / 255; rims.append(cv2.remap(near, x, y + top - 5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT))
    row = np.hstack(rims); return cv2.resize(row, (round(row.shape[1] * FARTHER), round(BANK * FARTHER)), interpolation=cv2.INTER_AREA)[:, :wide]


def step(low, high, value): t = np.clip((value - low) / (high - low), 0, 1); return t * t * (3 - 2 * t)


def mountains():
    """The painted mountains, and over them no open sky but the valley with the magic sun, as over garden and field: where the painting's own relief is quite flat, there is the sky."""
    size = FAR; painted = lambda name: Image.open(ART / f'{name}.webp').convert('RGB'); land = np.asarray(painted('deep/mountain-wide-behind').resize(size)).astype(np.float32)
    form = np.asarray(painted('deep/mountain-wide-behind-shape')).astype(np.float32); flat = (np.abs(form - form[0, 0]).max(-1) < 9).astype(np.uint8); many, parts = cv2.connectedComponents(flat); sky = cv2.resize((parts == parts[0, 0]).astype(np.float32), size, interpolation=cv2.INTER_CUBIC); cv2.fillPoly(sky, [np.int32(LOST)], 0, cv2.LINE_AA)
    grey = land @ np.float32((0.3, 0.59, 0.11)) / 255; mean = lambda a: cv2.blur(a, (17, 17)); slope = (mean(grey * sky) - mean(grey) * mean(sky)) / (mean(grey * grey) - mean(grey) ** 2 + 4e-4)  # drawn to the outlines of the painting
    sky = step(0.3, 0.8, mean(slope) * grey + mean(mean(sky) - slope * mean(grey)))[..., None]
    valley = np.asarray(painted('backdrops/valley-far')).astype(np.float32); hung = np.float32([[SIZE, 0, SUN[0] - 1481 * SIZE], [0, SIZE, SUN[1] - 412 * SIZE]])
    valley = cv2.warpAffine(valley, hung, size, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE); light = cv2.GaussianBlur(valley, (0, 0), 1.2) @ np.float32((0.3, 0.59, 0.11))
    much = PALE[1] + (PALE[0] - PALE[1]) * step(110, 225, light); top = max(hung[1, 2], 0); much = 1 - (1 - much) * step(top, top + ENDS, np.arange(size[1]))[:, None]
    return land * (1 - sky) + (valley + (HAZE - valley) * much[..., None]) * sky


def far():
    w, h = FAR; land = mountains().astype(np.float32); rng = np.random.default_rng(8)
    y, x = np.indices((h, w)).astype(np.float32); shore = SHORE * h + 5 * noise(rng, h, w, 1, 60)[:1]; down = np.clip(y - shore, 0, None); share = down / (h - SHORE * h)
    haze = (y < shore) * (0.16 + 0.40 * np.exp(-((y - shore) / 60) ** 2)); out = land * (1 - haze[..., None]) + np.array((228, 230, 216)) * haze[..., None]
    wave = noise(rng, h, w, 2, 30) * (3 + 26 * share)  # the mountains lie on the water, drawn long and broken by the waves
    mirror = cv2.remap(cv2.GaussianBlur(land, (0, 0), 5), x + wave, shore - down * 1.25 + wave * 0.6, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    deep = np.array((126, 168, 186)) * (1 - share)[..., None] + np.array((58, 104, 132)) * share[..., None]
    mix = (0.50 - 0.28 * share)[..., None]; water = mirror * mix + deep * (1 - mix)
    streak = noise(rng, h, w, 2, 46); lines = np.clip((streak - 1.15 + 0.3 * share) / 0.35, 0, 1) * (0.25 + 0.3 * share); path = np.exp(-((x - SUN[0]) / (70 + 130 * share)) ** 2)[..., None]  # the light of the sun on the waves
    water = water * (1 - lines[..., None]) + (np.array((226, 238, 240)) * (1 - path) + np.array((255, 244, 214)) * path) * lines[..., None] * (1 + 0.5 * path); water = water * (1 - 0.16 * path) + np.array((246, 238, 206)) * 0.16 * path
    dark = np.clip((-streak - 0.7) / 0.5, 0, 1) * 0.16; water *= 1 - dark[..., None]
    edge = np.exp(-(down / 3) ** 2) * (y >= shore); water = water * (1 - 0.6 * edge[..., None]) + np.array((236, 243, 242)) * 0.6 * edge[..., None]
    bank = pebbles(w); sinks = len(bank) * np.clip(0.1 - 0.8 * noise(rng, h, w, 1, 120)[:1], 0, 1); from_top = y - (shore - len(bank)) - sinks  # here and there the meadow itself reaches the water
    row = np.where((from_top >= 0) & (from_top < len(bank)), from_top, -9).astype(np.float32)
    stones = cv2.remap(bank, x, row, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); wet = np.clip((from_top / len(bank) - 0.72) / 0.28, 0, 1)[..., None]
    stones[..., :3] = stones[..., :3] * (1 - 0.5 * wet) * np.array((0.93, 0.87, 0.77)) + np.array((214, 226, 226)) * 0.12 * stones[..., 3:] / 255; out = out * (1 - stones[..., 3:] / 255) + stones[..., :3]
    under = cv2.remap(bank, x, np.where((down > 0) & (down < 13), len(bank) - 1 - down, -9).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); lies = under[..., 3:] / 255 * 0.55 * np.clip(1 - down / 13, 0, 1)[..., None]
    water = water * (1 - lies) + under[..., :3] * 0.62 * lies; a = np.clip(y - shore + 0.5, 0, 1)[..., None]; out = out * (1 - a) + water * a
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def rocks(folder):
    """The rocks out of the cut-out of by-day.py; down at the river, where that is not cut, the edge is found between two rough lines."""
    front = np.asarray(Image.open(folder / 'front-bridge.webp').convert('RGBA')); h, w = front.shape[:2]; alpha = front[..., 3].copy(); top = 880
    x, y = np.arange(w)[None], np.arange(h)[:, None]; line = lambda points: np.interp(np.arange(h), *zip(*points))[:, None]
    inner = [line([(880, 196), (1050, 204), (1200, 212), (1343, 226)]), line([(880, 588), (1000, 584), (1100, 556), (1200, 548), (1343, 550)])]; outer = [line([(880, 216), (1050, 226), (1200, 236), (1300, 262), (1343, 278)]), line([(880, 566), (1000, 560), (1070, 536), (1190, 526), (1230, 500), (1250, 460), (1343, 462)])]
    sure = (x < inner[0]) | (x > inner[1]); never = (x > outer[0]) & (x < outer[1]); mask = np.where(sure, cv2.GC_FGD, np.where(never, cv2.GC_BGD, cv2.GC_PR_BGD)).astype(np.uint8)[top:]
    cv2.grabCut(cv2.cvtColor(np.asarray(Image.open(ART / 'game-bridge.webp').convert('RGB'))[top:], cv2.COLOR_RGB2BGR), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    found = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8); found = cv2.morphologyEx(cv2.morphologyEx(found, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    alpha[top:] = (cv2.GaussianBlur(found.astype(np.float32), (0, 0), 1.1) * 255).astype(np.uint8)
    rgb = front[..., :3].astype(np.float32); air = (rgb[..., 2] - rgb[..., 0] > 14) & (rgb.mean(2) > 104); air[:600], air[722:] = air[:600] & (y[:600] < 40), False; air[600:, :118] = air[600:, 245:525] = air[600:, 648:] = False
    alpha[cv2.morphologyEx(air.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0] = 0
    light = rgb.mean(2, keepdims=True); rgb = (rgb + (light - 98) * 0.34) * np.array((1.20, 1.18, 1.14)) + 8  # more light and shade, like the mountains behind
    solid = (alpha > 128).astype(np.uint8); rim = np.clip(1 - np.abs(cv2.distanceTransform(np.pad(solid, 1, mode='edge'), cv2.DIST_L2, 5)[1:-1, 1:-1] - 1.4) / 1.7, 0, 1)[..., None] * 0.7
    rgb = (rgb * (1 - rim) + np.array((44, 42, 48)) * rim).clip(0, 255).astype(np.uint8); whole = Image.fromarray(np.dstack([rgb, alpha]))
    return whole.crop((0, 0, 300, h)), whole.crop((450, 0, w, h))


def boards(wide, high, rows, seed, tone=PALE, nails=()):
    p = Picture(wide, high); each = (high - 14) / rows
    if rows > 1: p.lay(SHADE, (12, high / 2), (wide - 12, high / 2), high - 34, seed + 9, shade=0.3)
    for i in range(rows): p.lay(tone if not i % 2 else OAK, (6 + 2 * i, 7 + each * (i + 0.5)), (wide - 6 - i, 7 + each * (i + 0.5)), each - 1, seed + i, shade=0.35, light=0.7)
    for x in nails:
        for i in range(rows): p.nail(x, 7 + each * (i + 0.5), 3)
    return p.done()


def waterline(wide=176, high=70, wood=104):
    """What lies over the lower edge of a floating letter: the water it dips into, its reflection broken by the waves, foam where the two meet. It stays level while the wood lies askew."""
    f = 4; rng = np.random.default_rng(12); y, x = np.indices((high * f, wide * f)).astype(np.float32) / f; off = np.abs(x - wide / 2)
    level = 11 + 1.3 * noise(rng, high * f, wide * f, 1, 12 * f)[:1]; down = y - level; under = np.clip(down * f / 2, 0, 1)
    beside = np.clip((wood / 2 + 6 - off + 5 * noise(rng, high * f, wide * f, 2 * f, 16 * f)) / 14, 0, 1); sinks = np.clip(1 - down / 46, 0, 1)
    broken = np.clip(0.55 + 0.5 * noise(rng, high * f, wide * f, 1.6 * f, 14 * f), 0, 1); rgb = np.zeros((*x.shape, 3), np.float32) + np.array((66, 110, 136)); alpha = 0.74 * under * beside * sinks
    mirror = (under * beside * np.clip(1 - down / 34, 0, 1) * broken * 0.62)[..., None]; rgb = rgb * (1 - mirror) + np.array((112, 88, 62)) * mirror
    foam = np.exp(-((down - 0.6) / 1.15) ** 2) * np.clip((wood / 2 + 5 - off) / 6, 0, 1) * np.clip(0.8 + 0.4 * noise(rng, high * f, wide * f, f, 9 * f), 0, 1)
    for reach, deep, strong in ((66, 21, 0.6), (82, 33, 0.38)):  # rings that run away from it, seen flat
        ring = np.hypot((x - wide / 2) / reach, (y - 12) / deep); foam = np.maximum(foam, np.exp(-((ring - 1) * deep / 0.9) ** 2) * (y > 13) * strong * np.clip(0.5 + 0.8 * noise(rng, high * f, wide * f, 2 * f, 12 * f), 0, 1))
    out = foam + alpha * (1 - foam); rgb = (np.array((238, 245, 244)) * foam[..., None] + rgb * (alpha * (1 - foam))[..., None]) / np.maximum(out, 1e-4)[..., None]
    return Image.fromarray(np.dstack([rgb, out * 255]).clip(0, 255).astype(np.uint8)).resize((wide, high), Image.LANCZOS)


def floating(board, level=80, gone=100):
    """The lower edge goes over into the water: no outline of it is seen below the waterline."""
    data = np.asarray(board).astype(np.float32); y = np.arange(data.shape[0])[:, None]; data[..., 3] *= np.clip((gone - y) / (gone - level), 0, 1); return Image.fromarray(data.astype(np.uint8))


def wood():
    """The boards: what is written on is one broad piece, so that no gap runs through the words."""
    return dict(plank=boards(120, 72, 1, 3).rotate(-90, expand=True), drift=floating(boards(124, 104, 1, 23)), water=waterline(), sign=boards(620, 200, 1, 31, nails=(44, 576)))


if __name__ == '__main__':
    out = ART / 'bridge'; far().save(out / 'far.webp', quality=80, method=6)
    if sys.argv[1] != 'far':
        left, right = rocks(Path(sys.argv[1]))
        for name, picture in dict(left=left, right=right, **wood()).items(): picture.save(out / f'{name}.webp', quality=84, method=6)
