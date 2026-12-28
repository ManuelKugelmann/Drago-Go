"""The sand blown up against the temple wall of Rechen-Trio (public/art/boards/sand-drift.webp), so the wall stands in the dune and not before it.

  python scripts/paint-drift.py
2050 px wide on the screen and 240 high, drawn at 1.25 times that; the middle of the wall is at 900 px (LEFT + MIDDLE), so in wide windows it goes on to the glass. Colours of the painted desert's own
foreground (encounter-desert.webp), rocks and dry grass out of the meeting place, sunk into the sand.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
SCALE, W, H, LEFT, MIDDLE = 1.25, 2562, 300, 450, 450  # LEFT: px of the screen left of 0
rng = np.random.default_rng(11)
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
x, y = np.meshgrid(np.arange(W, dtype=np.float32) / SCALE - LEFT, np.arange(H, dtype=np.float32) / SCALE)
line = x[0]


def wave(seed, long, high):
    """A soft line of dunes along the picture."""
    first = round(LEFT * SCALE); rnd = np.random.default_rng(seed); found = rnd.normal(size=W - first + 800); found = np.concatenate([rnd.normal(size=first), found]).astype(np.float32); found = cv2.GaussianBlur(found[None], (0, 0), long * SCALE)[0, 400:-400]
    return found / found.std() * high


def heap(at, wide, high): return high * np.exp(-((line - at) / wide) ** 2)


painting = np.asarray(Image.open(ART / 'encounter-desert.webp').convert('RGB')).astype(np.float32) / 255
tone = lambda share: painting[round(share * painting.shape[0]) - 8:round(share * painting.shape[0]) + 8].mean((0, 1))
light, dark, crest = tone(.80), tone(.97), tone(.62) * np.float32((1.03, 1.0, .94))
grain = np.asarray(Image.open(ART / 'adventure/ground-desert-floor.webp').convert('L').resize((300, 300))).astype(np.float32); grain = np.tile(grain, (1, 9))[:H, :W]; grain = (grain / blur(grain, 40)) ** .5
picture, clear = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)


def sand(top, lift=1.0):
    """One drift from the line `top` downwards: lit along its crest, a thin dark line on it, darker towards the viewer."""
    global picture, clear
    deep = y - top[None]; body = np.clip(deep * SCALE + .5, 0, 1); t = np.clip(deep / 120, 0, 1)[..., None]
    colour = (light * (1 - t) + dark * t) * lift; lit = np.exp(-np.clip(deep, 0, None) / (9 + 5 * np.sin(x / 71)))[..., None]; colour = colour * (1 - lit * .75) + crest * lit * .75
    ripple = 1 + .035 * np.sin((deep * 1.0 + 7 * np.sin(x / 63) + 3 * np.sin(x / 23)) / 5.2) * np.exp(-((deep - 46) / 26) ** 2); colour = colour * (ripple * grain)[..., None]
    ink = np.clip(1 - np.abs(deep * SCALE - 1.0) / 1.5, 0, 1)[..., None] * .62; colour = colour * (1 - ink) + np.float32((.36, .21, .14)) * ink
    picture = picture * (1 - body[..., None]) + colour * body[..., None]; clear = np.maximum(clear, body)


def put(name, at, foot, wide, turn=0, turned=False, tint=(.98, .87, .78)):
    """A thing of the meeting place with its foot at (at, foot), and its shade on the sand to the lower left, away from the low sun."""
    global picture, clear
    thing = Image.open(ART / f'encounter/{name}.webp').convert('RGBA'); thing = thing.crop(thing.getchannel('A').getbbox()); size = round(wide * SCALE); thing = thing.resize((size, round(size * thing.height / thing.width)), Image.LANCZOS)
    if turned: thing = thing.transpose(Image.FLIP_LEFT_RIGHT)
    if turn: thing = thing.rotate(turn, Image.BICUBIC, expand=True)
    whole = Image.new('RGBA', (W, H)); left, top = round((at + LEFT) * SCALE - thing.width / 2), round(foot * SCALE - thing.height); whole.paste(thing, (left, top)); a = np.asarray(whole).astype(np.float32) / 255
    shade = np.exp(-(((x - at + wide * .22) / (wide * .62)) ** 2 + ((y - foot + 1) / (wide * .11 + 4)) ** 2) * 1.4) * .5 * clear; picture *= (1 - shade[..., None] * np.float32((.75, .85, .9)))
    mask = a[..., 3:]; picture = picture * (1 - mask) + a[..., :3] * np.float32(tint) * mask; clear = np.maximum(clear, a[..., 3])


# the hind drift: over the foot of the wall, higher at its two ends; then the things, then two nearer drifts that take their feet in
back = 34 - wave(3, 70, 4) - heap(MIDDLE - 196, 46, 13) - heap(MIDDLE + 200, 60, 12) - heap(1100, 190, 10); sand(back)
DRY = (1.25, .82, .8)  # grass the sun has bleached
put('rock-sand', MIDDLE - 160, 103, 96); put('rock-sand', MIDDLE - 98, 106, 36, 14, True); put('grass', MIDDLE + 162, 101, 46, tint=DRY); put('grass', MIDDLE + 186, 98, 30, tint=DRY)
put('rock-sand', 1010, 96, 78, -8, True); put('rock-sand', 1066, 92, 30, 12); put('grass', 1330, 100, 50, tint=DRY); put('rock-sand', 70, 98, 72, 10, True)
put('grass', -96, 100, 44, tint=DRY); put('rock-sand', -262, 96, 54, -6); put('grass', -340, 98, 36, tint=DRY)
sand(84 - wave(8, 95, 6) + heap(MIDDLE, 90, 10), .97)
sand(136 - wave(21, 120, 7), .9)
out = np.dstack([picture.clip(0, 1), clear.clip(0, 1)])
Image.fromarray((out * 255).round().astype(np.uint8), 'RGBA').save(ART / 'boards/sand-drift.webp', quality=80, method=6)
print((ART / 'boards/sand-drift.webp').stat().st_size // 1024, 'KB', back.min(), back.max())
