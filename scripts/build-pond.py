"""The pond of "Zahlenweg" for wide windows, public/art/game-path-wide.webp, by code out of our own painting of it (game-path.webp): its water goes on,
its shore runs along the edge of the picture, so that every stone of the way lies in the water; boulders, flowers and grass come from its banks.

  python scripts/build-pond.py [target]      notes the picture for one-tone.py, or writes only the target
"""
import hashlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from cut_and_lay import found, polygon, put

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
WIDE, HIGH = 1800, 960
BOULDERS = {  # outline in px of the painting
    'small': [(58, 130), (66, 110), (88, 95), (112, 91), (140, 96), (162, 112), (170, 132), (164, 152), (146, 168), (120, 175), (92, 168), (68, 152)],
    'left': [(0, 384), (25, 381), (55, 388), (85, 404), (104, 428), (112, 458), (106, 482), (92, 502), (62, 517), (30, 522), (0, 514)],
    'round': [(0, 1000), (30, 990), (70, 986), (110, 992), (145, 1015), (168, 1050), (175, 1080), (168, 1115), (148, 1140), (110, 1152), (75, 1154), (40, 1140), (22, 1110), (0, 1085)],
    'low': [(78, 1240), (95, 1200), (130, 1175), (170, 1166), (210, 1172), (245, 1195), (268, 1225), (275, 1265), (262, 1300), (240, 1344), (130, 1344), (95, 1300)],
    'flat': [(290, 1270), (300, 1230), (340, 1192), (400, 1184), (450, 1195), (485, 1225), (496, 1270), (484, 1310), (460, 1335), (420, 1344), (350, 1344), (305, 1320)],
    'right': [(643, 250), (650, 225), (675, 206), (715, 199), (768, 206), (768, 300), (735, 304), (705, 312), (668, 296), (650, 275)],
}
PATCHES = {'daisy': (27, 652, 28, 44), 'bud': (32, 742, 30, 50), 'violet': (210, 1106, 32, 44), 'daisies': (742, 752, 30, 46), 'reeds': (46, 40, 84, 62), 'tall': (722, 70, 70, 84), 'blades': (300, 28, 90, 30)}  # grass and flowers: middle and half axes; they fade into the grass around them


def shore(water):
    """-> px into the water (positive) or into the bank (negative)."""
    return cv2.distanceTransform(water, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - water, cv2.DIST_L2, 5)


def wave(length, seed, *waves):
    """A line that wanders and closes: waves are (how many, how far in px)."""
    luck = np.random.default_rng(seed); at = np.arange(length) / length * 2 * np.pi
    return sum(far * np.sin(many * at + luck.uniform(0, 6.3)) for many, far in waves)


def basin():
    """The new water: as large as the picture but for a narrow bank."""
    around = 720; turn = np.arange(around) / around * 2 * np.pi; power = 7.5
    c, s = np.cos(turn), np.sin(turn); radius = (np.abs(c) ** power + np.abs(s) ** power) ** (-1 / power)
    inset = 44 + wave(around, 5, (5, 7), (9, 6), (14, 4), (23, 3), (41, 2))
    points = np.stack([WIDE / 2 + c * radius * (WIDE / 2 - inset), HIGH / 2 + s * radius * (HIGH / 2 - inset)], 1)
    mask = np.zeros((HIGH, WIDE), np.uint8); cv2.fillPoly(mask, [points.round().astype(np.int32)], 1)
    return mask


def spread(patch, lap, seed, high, wide):
    """Parts of one piece of the painting laid over a larger ground, each another part, every other one turned round, all fading into each other."""
    luck = np.random.default_rng(seed); h, w = (size * 3 // 4 for size in patch.shape[:2]); out = np.zeros((high, wide, 3), np.float32); weight = np.zeros((high, wide, 1), np.float32)
    ramp = lambda n: np.clip(np.minimum(np.arange(n) + 1, n - np.arange(n)) / lap, 0, 1)
    fade = (ramp(h)[:, None] * ramp(w)[None]).astype(np.float32)[..., None]; fade = fade * fade * (3 - 2 * fade)
    turned = 0
    for x in range(-int(w * 0.3), wide, w - lap):
        for y in range(-int(luck.integers(lap, h - lap)), high, h - lap):
            i, k = luck.integers(0, patch.shape[0] - h), luck.integers(0, patch.shape[1] - w); piece = patch[i:i + h, k:k + w]
            piece = piece[::-1, ::-1] if turned % 2 else piece; turned += 1
            a, b, c, d = max(0, y), min(high, y + h), max(0, x), min(wide, x + w)
            out[a:b, c:d] += piece[a - y:b - y, c - x:d - x] * fade[a - y:b - y, c - x:d - x]; weight[a:b, c:d] += fade[a - y:b - y, c - x:d - x]
    return out / np.maximum(weight, 1e-4)


def blades(picture, new):
    """Tufts of a few drawn blades: on the bank, and at the shore, where they stand in front of the water."""
    luck = np.random.default_rng(12); k = 4; sheet = np.zeros((HIGH * k, WIDE * k), np.uint8); set_down = []
    for _ in range(40000):
        x, y = luck.integers(10, WIDE - 10), luck.integers(14, HIGH - 2)
        if not -40 < new[y, x] < 3 or any(abs(x - a) < 46 and abs(y - b) < 30 for a, b in set_down): continue
        set_down.append((x, y))
        for blade in range(luck.integers(2, 5)):
            lean, tall, root = luck.uniform(-9, 9), luck.uniform(9, 19), x + blade * 4 - 6; t = np.linspace(0, 1, 9)
            points = np.stack([root + lean * t ** 1.7, y - tall * t], 1) * k; cv2.polylines(sheet, [points.round().astype(np.int32)], False, 255, 6, cv2.LINE_AA)
    clear = cv2.resize(sheet, (WIDE, HIGH), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255 * 0.72
    return picture * (1 - clear) + np.where((new > 2)[..., None], [0.20, 0.36, 0.44], [0.27, 0.36, 0.20]).astype(np.float32) * clear


def pond():
    old = np.asarray(Image.open(ART / 'game-path.webp').convert('RGB')); painting = old.astype(np.float32) / 255
    blue = cv2.GaussianBlur(painting[..., 2] - painting[..., 0], (0, 0), 2)
    water = cv2.morphologyEx((blue > 0.09).astype(np.uint8), cv2.MORPH_OPEN, np.ones((15, 15))); water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, np.ones((25, 25)))
    into = shore(water)
    # what the shore looks like, from the grass over its dark edge and the light line to the open water: where no boulder lies on it
    steps = np.arange(-30, 61); clean = np.zeros_like(water, bool); clean[540:800, :300] = True; clean[430:830, 480:] = True
    line = np.array([np.median(painting[clean & (np.abs(into - step) < 1.2)], 0) for step in steps], np.float32)
    line = cv2.GaussianBlur(line[:, None], (1, 3), 0)[:, 0]

    deep = painting[190:950, 150:640]; deep = deep - cv2.GaussianBlur(deep, (0, 0), 130) + deep.mean((0, 1))
    open_water = spread(deep, 130, 3, HIGH, WIDE)
    grass = np.median(painting[clean & (into < -30)], 0)[None, None] * np.ones((HIGH, WIDE, 1), np.float32)
    speck = cv2.GaussianBlur(np.random.default_rng(2).normal(0, 1, (HIGH, WIDE)).astype(np.float32), (0, 0), 14); grass = grass * (1 + speck[..., None] / speck.std() * 0.035)

    new = shore(basin()); down, across = np.mgrid[:HIGH, :WIDE]
    drift = cv2.GaussianBlur(np.random.default_rng(8).normal(0, 1, (HIGH, WIDE)).astype(np.float32), (0, 0), 34); drift *= 3.2 / drift.std()  # the light line keeps no even distance
    at = new + drift * np.clip(new / 12, 0, 1)
    edge = np.stack([np.interp(at, steps, line[:, i]) for i in range(3)], 2).astype(np.float32)
    far = np.clip((new - 26) / 60, 0, 1)[..., None]; far = far * far * (3 - 2 * far)
    picture = np.where((new > 0)[..., None], edge * (1 - far) + open_water * far + (open_water - deep.mean((0, 1))) * (1 - far) * np.clip(new / 30, 0, 1)[..., None], edge)
    bank = np.clip((-new - 8) / 14, 0, 1)[..., None]; picture = (picture * (1 - bank) + grass * bank).astype(np.float32)

    def patch(name, x, y):
        cx, cy, rx, ry = PATCHES[name]; a, b, c, d = max(0, cy - ry), min(1344, cy + ry), max(0, cx - rx), min(768, cx + rx)
        piece = painting[a:b, c:d]; yy, xx = np.mgrid[a:b, c:d]; clear = np.clip((1 - np.hypot((xx - cx) / rx, (yy - cy) / ry)) / 0.35, 0, 1)
        out = np.dstack([piece, clear]).astype(np.float32); put(picture, out, x, y, shadow=0)

    picture = blades(picture, new)
    stones = {}
    for name, outline in BOULDERS.items():
        mask = found(old, outline) if name != 'low' else polygon(old.shape, outline); x, y, w, h = cv2.boundingRect((mask > 0.02).astype(np.uint8))
        stones[name] = np.dstack([painting, mask])[y:y + h, x:x + w].astype(np.float32)
    for name, x, y in PLANTS: patch(name, x, y)
    for name, x, y, turn in STONES: put(picture, stones[name], x, y, turn, shadow=0.7)
    for name, x, y in FRONT: patch(name, x, y)
    return picture


PLANTS = [('reeds', -30, -46), ('tall', 1690, -40), ('blades', 520, -14), ('blades', 1080, -20), ('daisy', 2, 420), ('bud', 1752, 560), ('violet', 700, 900), ('daisies', 1300, 902)]
STONES = [('small', 180, -46, 0), ('left', -34, 262, 0), ('right', 1722, 330, 0), ('round', -40, 856, 0), ('flat', 330, 906, 0), ('low', 1590, 880, 0), ('small', 1480, -52, 2), ('small', 1000, 918, 0)]
FRONT = [('daisy', 118, 880), ('violet', 1536, 892), ('daisies', 1742, 236)]

if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'game-path-wide.webp'
    Image.fromarray((np.clip(pond(), 0, 1) * 255 + 0.5).astype(np.uint8)).save(target, quality=86, method=6)
    print(target.stat().st_size // 1024, 'KB')
    if len(sys.argv) == 1:
        notes = HERE / 'one-tone.json'; known = json.loads(notes.read_text()); known['game-path-wide'] = hashlib.sha1(target.read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
