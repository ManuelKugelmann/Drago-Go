"""The haystack of meadow and field: loose hay heaped round a pole, public/art/encounter/haystack.webp. Drawn by code, stalk by stalk.

  python scripts/draw-haystack.py [folder]     then: python scripts/snow-bush.py hay

A round heap of numbers (half_at) under a light from the upper left, as in the paintings (PAINTED_SUN in src/data/meetings.js). Locks of hay hang on it from the foot up to the tip, each of some dozens of stalks that
run down the heap and aside; every stalk takes the tone of its place, in few steps, a dark line goes before some of them. Loose stalks lie around the foot. Its colours are those of dry grass, not of gold.
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'public' / 'art' / 'encounter'
WIDE, HIGH, FINE = 400, 310, 4                                        # points of the picture; so much larger it is drawn
MIDDLE, FOOT, TALL, HALF, LEAN = 200, 280, 234, 150, -16              # x of its middle, y it stands on, how tall and half as wide as it is; how far its tip leans
SUN = np.float32((-0.56, 0.62, 0.55)) / np.linalg.norm((-0.56, 0.62, 0.55))
TONES = np.float32([(78, 68, 55), (109, 92, 66), (149, 126, 82), (188, 162, 104), (216, 192, 130), (233, 213, 158)])  # from deep shade to full sun
INK, WOOD = (62, 48, 36), ((92, 72, 54), (132, 106, 78))
GRASS = ((58, 84, 50), (88, 116, 58), (124, 146, 74))                   # blades that grow into its foot
LOCKS, STALKS = 190, 22
rng = np.random.default_rng(12)
paint = np.zeros((HIGH * FINE, WIDE * FINE, 4), np.uint8)


def half_at(t, side):
    """Half the width of the heap at the share t of its height; its two sides are not alike."""
    belly = (1 - np.clip(t, 0, 1) ** 1.75) ** 0.66
    return HALF * (belly + (0.05 * np.sin(t * 8.2 + 0.4) if side > 0 else 0.055 * np.sin(t * 6.6 + 2.9)) * np.clip((1 - t) * 6, 0, 1))


def spot(turn, t):
    """turn: -1 .. 1 round the heap as it is seen; t: 0 at the foot .. 1 at the tip. -> x, y, how light it is there 0 .. 1"""
    half, next_half = half_at(t, turn), half_at(min(1, t + 0.02), turn)
    x, y = MIDDLE + LEAN * max(t, 0) ** 1.6 + half * np.sin(turn * np.pi / 2), FOOT - t * TALL - 15 * (1 - np.cos(turn * np.pi / 2)) * (1 - t)
    up = np.clip((half - next_half) / (0.02 * TALL), 0, 4)
    face = np.float32((np.sin(turn * np.pi / 2), up, np.cos(turn * np.pi / 2)))
    light = 0.5 + 0.5 * float(face @ SUN) / np.linalg.norm(face)
    heaped = 0.07 * np.sin(turn * 5.1 + 7 * t + 0.5) + 0.06 * np.sin(turn * 3.2 - 11 * t + 2) + 0.04 * np.sin(turn * 11 + 13 * t)  # it was thrown up with a fork: broad lumps
    return x, y, (light - 0.5) * 1.95 + 0.14 + heaped * 1.3 - 0.2 * np.clip(1 - t / 0.24, 0, 1)  # darker where it is near the ground


def stalk(points, half, tone, line=0.0):
    """A thin streak along the points with two pointed ends. line: so much wider lies a dark one under it."""
    mid = np.float32(points); way = np.gradient(mid, axis=0); way /= np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-3)
    across = np.stack([-way[:, 1], way[:, 0]], 1); wide = np.sin(np.linspace(0.16, 1, len(mid)) * np.pi * 0.97)[:, None] ** 0.6
    for more, colour in (((line, INK),) if line else ()) + ((0, tone),):
        side = across * (half * wide + more)
        cv2.fillPoly(paint, [np.round(np.concatenate([mid - side, (mid + side)[::-1]]) * FINE * 16).astype(np.int32)], (*(int(c) for c in colour), 255), cv2.LINE_AA, 4)


def tone_of(light, apart=0.0):
    """Few steps with a little of the way between them."""
    at = np.clip(light, 0, 1) * (len(TONES) - 1); step = np.floor(at) + np.clip((at % 1 - 0.3) / 0.4, 0, 1)
    low = int(min(step, len(TONES) - 2)); return np.clip(TONES[low] + (TONES[low + 1] - TONES[low]) * (step - low) + apart, 0, 255)


def lock(turn, t, size):
    """A lock of hay that hangs down from there: first its shade on what lies under it, then its stalks, dark ones first."""
    own, swing = rng.normal(0, 0.05), rng.normal(0, 0.11)
    order = np.sort(rng.uniform(-1, 1, STALKS)) if swing < 0 else -np.sort(rng.uniform(-1, 1, STALKS))
    for shade in (True, False):
        for n, aside in enumerate(order[::3] if shade else order):
            long = size * (1 - 0.45 * abs(aside) ** 1.5) * rng.uniform(0.72, 1.16); start = t + rng.uniform(-0.03, 0.03); turned = turn + aside * 0.13
            points = []
            for s in np.linspace(0, 1, 6):
                x, y, light = spot(np.clip(turned + (swing + 0.10 * aside) * s, -1.03, 1.03), np.clip(start - long * s, -0.03, 1))
                points.append((x + (1.5 if shade else 0), y + (4 if shade else 0)))
            lit = spot(np.clip(turned, -1, 1), np.clip(start - long * 0.4, 0, 1))[2]
            if shade: stalk(points, 2.6, tone_of(lit - 0.22))
            else: stalk(points, rng.uniform(1.1, 2.5) if rng.random() < 0.7 else 0.8, tone_of(lit + own + rng.normal(0, 0.035), rng.normal(0, 2.5)), 0.5 if rng.random() < 0.10 else 0)


def body():
    """What lies under the locks, so that one never looks through."""
    sides = [[(MIDDLE + LEAN * t ** 1.6 + way * (half_at(t, way) - 5), FOOT - t * (TALL - 6) - 4) for t in np.linspace(0, 1, 40)] for way in (-1, 1)]
    cv2.fillPoly(paint, [np.round(np.float32(sides[0] + sides[1][::-1]) * FINE).astype(np.int32)], (*(int(c) for c in TONES[1]), 255), cv2.LINE_AA)


def pole():
    top, low = np.float32((MIDDLE + LEAN - 5, FOOT - TALL - 21)), np.float32((MIDDLE + LEAN + 1, FOOT - TALL + 26))
    for half, tone in ((5.2, INK), (4.2, WOOD[0]), (2.2, WOOD[1])):
        cv2.line(paint, *(tuple(np.round((end - (1.6 if half < 3 else 0, 0)) * FINE).astype(int).tolist()) for end in (top, low)), (*tone, 255), round(half * 2 * FINE), cv2.LINE_AA)


def strewn(many, front):
    """Loose stalks on the ground, flat as the ground is seen."""
    for _ in range(many):
        angle, far = rng.uniform(0.04, 0.96) * np.pi * (1 if front else -1), rng.uniform(0.9, 1.22); x, y = MIDDLE + HALF * far * np.cos(angle), FOOT - 15 + 17 * far * np.sin(angle)
        lies, long = rng.normal(0, 0.5), rng.uniform(9, 26); ends = np.float32((np.cos(lies), np.sin(lies) * 0.34)) * long
        stalk([(x + ends[0] * s, y + ends[1] * s - 2.4 * np.sin(s * np.pi)) for s in np.linspace(-0.5, 0.5, 6)], rng.uniform(0.7, 1.2), tone_of(0.56 - 0.24 * np.cos(angle) + rng.normal(0, 0.1)), 0.5 if rng.random() < 0.4 else 0)


strewn(50, False)
body()
pole()
heights = np.sort(np.concatenate([rng.uniform(0.02, 0.97, LOCKS) ** 1.08, np.linspace(0.05, 0.14, 26)]))
for t in heights: lock(rng.uniform(-1, 1) * (1 - 0.2 * t), t + 0.06, 0.20 + 0.07 * rng.random())
for n in range(15): lock(rng.uniform(-1, 1), 1.0, rng.uniform(0.15, 0.28))
for n in range(70):                                                   # single stalks that stand off
    turn, t = rng.choice((-1, 1)) * rng.uniform(0.75, 1.0), rng.uniform(0.04, 0.96); x, y, light = spot(turn, t); way = np.sign(turn) * rng.uniform(5, 15)
    stalk([(x - way * 0.4 + way * s, y - 5 + (rng.uniform(4, 12) + 6) * s ** 1.5) for s in np.linspace(0, 1, 6)], 0.8, tone_of(light + rng.normal(0, 0.1)), 0.4)
strewn(60, True)
for n in range(64):                                                   # grass in small clumps before it
    clump = (-0.93, -0.62, -0.2, 0.16, 0.55, 0.9)[n % 6]; aside = clump + rng.normal(0, 0.055); x, y = MIDDLE + HALF * 1.02 * aside, FOOT - 15 + 20 * np.sqrt(max(0, 1 - min(1, abs(aside)) ** 2)) + rng.uniform(-2, 2)
    long, lean = rng.uniform(8, 21) * (1 - 2.2 * abs(aside - clump)), rng.normal(0, 4) + 20 * (aside - clump)
    stalk([(x + lean * s ** 1.7, y + 4 - (long + 4) * s) for s in np.linspace(0, 1, 7)], rng.uniform(0.8, 1.3), GRASS[int(rng.choice(3, p=(0.35, 0.4, 0.25)))], 0.4 if rng.random() < 0.3 else 0)
strewn(22, True)

values = paint.astype(np.float32); values[..., :3] *= values[..., 3:] / 255
small = cv2.resize(values, (WIDE, HIGH), interpolation=cv2.INTER_AREA); small[..., :3] /= np.maximum(small[..., 3:] / 255, 1 / 255)
ys, xs = np.where(small[..., 3] > 20)
small = small[ys.min():ys.max() + 1, xs.min():xs.max() + 1].clip(0, 255).round().astype(np.uint8)
Image.fromarray(small).save(OUT / 'haystack.webp', quality=86, method=6, alpha_quality=90)
print('haystack', small.shape[1::-1], (OUT / 'haystack.webp').stat().st_size, 'bytes')
