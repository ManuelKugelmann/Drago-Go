"""The train that is driven by a floating ember, for Brückenbauer: public/art/things/train-*.webp, cut out of one painting of it (FLUX.2 klein, on our own computer).

Usage: python scripts/cut-train.py <folder of train-heart-21.png> [part ...]     parts: see PARTS; rails and gravel are drawn by join-train.py
Seen exactly from the side, driving to the right. PLACES says where things meet, in px of the picture, CELL px to a cell of the game: the top of the rail, the middles
of the wheels, the coupling. What turns is lit evenly and has its holes open; what glows is a picture of its own, white where the game colours it.
Layers from the back: whoever drives, engine, engine-pipe, wheels, rod, heart (the body: another one can stand there), ember-glow, the far half of each ring, ember, the
near half of each ring, engine-beam. A ring goes round within itself and is then laid flat: wide by its height, its far half is the upper one; tall by its width, its far half is the left one.
A load stands on the floor of the goods wagon and is drawn before it.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART, FINE as JOINED
from smithy import INK, Bench, along, disc as disc_, metal
from tone import own_lines, to_lab, to_rgb

CELL = 240 / 1.4     # as in the picture of the wagon
FINE = 2             # px of the painting for one of a picture
AT = (90, -47)       # the point of the painting that is the upper left corner of the picture of the engine
AIR = np.array((201, 205, 195), np.float32)
SHADE, IRON = np.array((46, 47, 60), np.float32), np.array((60, 68, 82), np.float32)
WHEELS, SMALL = [(499, 649.5), (772.5, 649.5), (1045, 649.5)], [(251.5, 694.5), (1262.5, 694.5)]
LARGE_R, SMALL_R = 125.5, 79.5
HOLES = {'large': [(461, 598), (534.5, 598), (560.5, 667), (439, 667.5), (500, 711)], 'small': [(228, 662), (273, 661), (287, 706), (251.5, 732), (215, 706)]}
UNDER = [(290, 603), (1225, 603), (1192, 712), (322, 712)]  # the dark box between the wheels
DECK = slice(378, 412)       # columns where nothing stands on the deck
TALLER, WIDER = 100, 42      # px the cab grows: a dragon looks out of it, over the machine
place = lambda x, y: ((x - AT[0]) / FINE, (y - AT[1]) / FINE)  # from the painting into the picture of the engine
PLACES = {
    'engine': {'size': (720, 420), 'rail': 410, 'wheels': [place(*at) for at in WHEELS], 'small': [place(*at) for at in SMALL], 'couplings': [(8, 305)], 'driver': (98, 272, 176)},
    'heart': {'at': (160, 104), 'ember': (359, 186), 'wide ring': {'radius': 96, 'flat': 0.65}, 'tall ring': {'radius': 73, 'flat': 0.44}, 'glow': 150, 'beam': (612, 148)},
    'goods': {'size': (470, 300), 'rail': 290, 'small': [(112, 250), (358, 250)], 'couplings': [(12, 185), (458, 185)], 'floor': 167},
    'wheel': {'radius': LARGE_R / FINE, 'pin': 31}, 'small wheel': {'radius': SMALL_R / FINE}, 'rod': {'long': 273, 'first pin': (16, 16)},
}


def painting(name='train-heart-21'):
    return np.asarray(Image.open(FOLDER / f'{name}.png').convert('RGB')).astype(np.float32)


def grid(shape):
    y, x = np.mgrid[:shape[0], :shape[1]]
    return x + 0.5, y + 0.5


def disc(shape, at, r):
    x, y = grid(shape)
    return r - np.hypot(x - at[0] - 0.5, y - at[1] - 0.5)


def cool(rgb, much=0.85):
    """Iron without the light of the ember on it: that comes from the game, in the dragon's colour. A little rust stays."""
    lab = to_lab(np.clip(rgb, 0, 255) / 255)
    lab[..., 1] = np.where(lab[..., 1] > 0, lab[..., 1] * (1 - much), lab[..., 1])
    lab[..., 2] = np.where(lab[..., 2] > -0.012, -0.012 + (lab[..., 2] + 0.012) * (1 - much), lab[..., 2])
    return (to_rgb(lab) * 255).astype(np.float32)


def clear(rgb, seeds=((2, 2),)):
    """Takes the plain ground away, wherever it reaches from the seeds; the dark line at the edge becomes thinner and thinner. -> RGBA, 0 to 1"""
    light = rgb.min(-1)
    count, pieces = cv2.connectedComponents((light > 150).astype(np.uint8), connectivity=4)
    air = np.isin(pieces, list({pieces[int(y), int(x)] for x, y in seeds} - {0}))
    alpha = np.where(air, 0, 1).astype(np.float32)
    near = cv2.dilate(air.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    alpha[near] = np.clip((190 - light[near]) / 120, 0, 1) * ~air[near]
    # what is half seen has the colour of what is wholly there beside it
    _, label = cv2.distanceTransformWithLabels((alpha < 0.97).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(alpha >= 0.97)
    lookup = np.zeros((label.max() + 1, 3), np.float32)
    lookup[label[ys, xs]] = rgb[ys, xs]
    return np.dstack([np.where((alpha < 0.97)[..., None], lookup[label], rgb) / 255, alpha])


def small(rgba, lines=0.6):
    """In the size of the game, with thin lines in the tone of the thing instead of black ones."""
    high, wide = (side // FINE * FINE for side in rgba.shape[:2])
    held = np.dstack([rgba[..., :3] * rgba[..., 3:], rgba[..., 3]])[:high, :wide]
    held = cv2.resize(held, (wide // FINE, high // FINE), interpolation=cv2.INTER_AREA)
    rgb = np.where(held[..., 3:] > 1e-3, held[..., :3] / np.maximum(held[..., 3:], 1e-3), 0)
    return np.dstack([to_rgb(own_lines(to_lab(np.clip(rgb, 0, 1)), held[..., 3], max(3, 4) / max(rgb.shape[:2]), much=lines)), held[..., 3]])


def saved(name, rgba):
    Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8)).save(OUT / f'{name}.webp', quality=88, method=6)


def crop(rgba, x0, y0, wide, high):
    """The piece from (x0, y0) of the painting on; what lies outside of it is empty."""
    out = np.zeros((high, wide, rgba.shape[2]), np.float32)
    a, b = max(0, y0), min(rgba.shape[0], y0 + high)
    c, d = max(0, x0), min(rgba.shape[1], x0 + wide)
    out[a - y0:b - y0, c - x0:d - x0] = rgba[a:b, c:d]
    return out


# ---------- the parts

def cab(paint):
    """Roomier than it is painted: a dragon looks out of it. -> RGB on the plain ground, its left upper corner at (130, 170 - TALLER) of the painting"""
    c = paint[170:482, 130:410].copy()
    for part in ((slice(0, 54), slice(None)), (slice(54, None), slice(41, 67)), (slice(54, None), slice(205, 231))): c[part] = cool(c[part])  # the roof, the posts
    c[236 - 170:328 - 170, 198 - 130:334 - 130] = AIR  # the posts and the beam behind: there the dragon stands
    across = lambda a, x0, x1, more: np.concatenate([a[:, :x0], cv2.resize(a[:, x0:x1], (x1 - x0 + more, a.shape[0]), interpolation=cv2.INTER_CUBIC), a[:, x1:]], 1)
    c = across(c, 215 - 130, 330 - 130, WIDER)
    return across(c.transpose(1, 0, 2), 256 - 170, 324 - 170, TALLER).transpose(1, 0, 2)


def pipe():
    """How much every spot of the painting belongs to the glowing pipe along the frame."""
    lines = np.zeros((896, 1536), np.uint8)
    for (x0, y0), (x1, y1) in (((175, 545), (1340, 550)), ((247, 545), (255, 613)), ((1260, 545), (1267, 613))): lines[y0:y1 + 1, x0:x1 + 1] = 1
    return lines.astype(np.float32)


def frame():
    """The painting without everything that stands on the frame or turns: only the frame with its box between the wheels, and the plough. -> RGB"""
    paint = painting(); f = paint.copy(); x, y = grid(f.shape)
    f[770:] = AIR
    # nothing on the deck: only its edge behind
    f[466:481, 160:1323] = np.median(paint[466:481, DECK], 1, keepdims=True)
    f[:471] = AIR
    f[466:500, 130:162] = paint[466:500, 130:162]
    f[:474, 130:140] = AIR
    under = np.zeros(f.shape[:2], np.uint8); cv2.fillPoly(under, [np.array(UNDER, np.int32)], 1)
    for at in WHEELS:
        hidden = disc(f.shape, at, LARGE_R) > 0
        f[hidden] = np.where((y < 603)[..., None], IRON, SHADE)[hidden]
        f[(disc(f.shape, at, LARGE_R + 7) > 0) & (y > 713)] = AIR
    for at in SMALL:
        f[(disc(f.shape, at, SMALL_R + 0.5) > 0) & (under > 0)] = SHADE
        f[(disc(f.shape, at, SMALL_R + 7) > 0) & (under == 0) & (y > 613) & (x < 1342)] = AIR  # beside it stands the plough
    for a in (621, 894): f[684:716, a:a + 32] = np.where((np.minimum.reduce([disc(f.shape, at, LARGE_R) for at in WHEELS]) < 0)[684:716, a:a + 32, None], paint[684:716, 340:372], f[684:716, a:a + 32])
    f = cool(f)
    dull = cv2.GaussianBlur(pipe(), (0, 0), 0.6)[..., None]
    return f * (1 - dull) + dull * (np.array((88, 58, 49), np.float32) * (0.75 + 0.5 * paint.mean(-1, keepdims=True) / 255))


def coupled(rgba, places):
    """A hook behind, an eye in front, as large as they are in the game."""
    p = Bench(rgba.shape[1], rgba.shape[0]); iron = (92, 104, 116)
    back, *front = places
    x, y = back
    metal(p, along(p, [(x + 26, y), (x + 9, y), (x + 5, y - 7), (x + 9, y - 12)], 3.4), iron, 3, line=0.8, round_=3)
    for x, y in front:
        metal(p, along(p, [(x - 26, y), (x - 10, y)], 3.4), iron, 4, line=0.8, round_=3)
        p.shape((3.0 - np.abs(disc_(p, x - 5, y, 0) + 7)) * JOINED, iron, 0.3, line=0.8, round_=3, tone=INK)
    hook = np.asarray(p.done().convert('RGBA')).astype(np.float32) / 255
    alpha = rgba[..., 3:] + hook[..., 3:] * (1 - rgba[..., 3:])
    return np.dstack([(rgba[..., :3] * rgba[..., 3:] + hook[..., :3] * hook[..., 3:] * (1 - rgba[..., 3:])) / np.maximum(alpha, 1e-3), alpha])


def engine():
    paint, f = painting(), frame()
    whole = np.full((f.shape[0] + 100, *f.shape[1:]), AIR); whole[100:] = f  # the cab is higher than the painting
    c = cab(paint); ground = np.abs(c - AIR).max(-1) < 30; top = 100 + 170 - TALLER
    here = whole[top:top + c.shape[0], 130:130 + c.shape[1]]
    here[~ground] = c[~ground]
    rgba = clear(whole, [(2, 2), (300, 300), (700, 860), (1342, 700), (170, 640)])
    return coupled(small(crop(rgba, AT[0], AT[1] + 100, 720 * FINE, 420 * FINE)), PLACES['engine']['couplings'])


def evenly(face, at, r):
    """A wheel that is lit alike all round: its light becomes the mean of the five views in which its holes lie alike."""
    lab = to_lab(np.clip(face, 0, 255) / 255).astype(np.float32); inside = (disc(face.shape, at, r - 4) > 0).astype(np.float32)
    soft = lambda a: cv2.GaussianBlur(a, (0, 0), r * 0.16)
    light = soft(lab * inside[..., None]) / np.maximum(soft(inside), 1e-3)[..., None]
    turn = lambda a, k: cv2.warpAffine(a, cv2.getRotationMatrix2D(at, 72 * k, 1), a.shape[1::-1], flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return (to_rgb(lab + (np.mean([turn(light, k) for k in range(5)], 0) - light)) * 255).astype(np.float32)


def wheel(kind, pin=0):
    """pin: how far from its middle the rod sits, in px of the painting, straight to the right; without: a wheel that only runs along."""
    (at, r), paint = {'large': (WHEELS[0], LARGE_R), 'small': (SMALL[0], SMALL_R)}[kind], painting()
    half = int(r) + 7; x0, y0 = round(at[0]) - half, round(at[1]) - half
    face, m = paint[y0:y0 + 2 * half, x0:x0 + 2 * half].copy(), (at[0] - x0, at[1] - y0)
    x, y = grid(face.shape)
    if kind == 'large':  # what lies under the rod, and its shade, is taken from the wheel itself, two holes further on
        turned = cv2.warpAffine(face, cv2.getRotationMatrix2D(m, 144, 1), face.shape[1::-1], flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        hidden = ((x > 494 - x0) & (y > 684 - y0) & (y < 760 - y0) & (disc(face.shape, m, r + 1) > 0)).astype(np.float32)
        near = cv2.GaussianBlur(cv2.erode(hidden, np.ones((5, 5))), (0, 0), 1.5)[..., None]
        face = face * (1 - near) + turned * near
    face = cool(evenly(face, m, r)) if kind == 'large' else evenly(cool(face), m, r)
    hub = np.clip(disc(face.shape, m, r * 0.25), 0, 1)[..., None]  # it is brass
    bare = evenly(paint[y0:y0 + 2 * half, x0:x0 + 2 * half], m, r)
    face = face * (1 - hub) + bare * hub
    alpha = np.clip(disc(face.shape, m, r) + 0.5, 0, 1)
    for hx, hy in HOLES[kind]: alpha = np.minimum(alpha, 1 - np.clip(disc(face.shape, (hx - x0, hy - y0), 19.5 if kind == 'large' else 11.5) + 0.5, 0, 1))
    rgba = np.dstack([face / 255, alpha])
    if pin:  # one hole comes to the right and is closed by the boss of the pin
        rgba = cv2.warpAffine(np.dstack([rgba[..., :3] * alpha[..., None], alpha]), cv2.getRotationMatrix2D(m, 16.4, 1), alpha.shape[::-1], flags=cv2.INTER_CUBIC)
        rgba[..., :3] /= np.maximum(rgba[..., 3:], 1e-3)
        boss = (m[0] + pin, m[1])
        for r_, tone in ((25, (20, 20, 27)), (22.5, (84, 97, 109)), (11, (20, 20, 27)), (9, (140, 98, 74))):
            here = np.clip(disc(alpha.shape, boss, r_) + 0.5, 0, 1)[..., None]
            rgba = rgba * (1 - here) + np.array((*tone, 255)) / 255 * here
    return small(rgba)


def rod():
    """It joins the pins of the three large wheels: always level, it goes round with them."""
    paint = painting(); long = PLACES['rod']['long'] * FINE; room = 32
    bar = np.full((2 * room, long + 2 * room, 3), AIR)
    piece = paint[688:716, 506:1040]
    bar[room - 14:room + 14, room:room + long] = cv2.resize(piece, (long, 28), interpolation=cv2.INTER_CUBIC)
    rgba = clear(bar, [(2, 2), (2, 2 * room - 3)])
    x, y = grid(bar.shape)
    for k in range(3):
        at = (room + long * k / 2, room)
        for r, tone in ((20, (20, 18, 22)), (17.5, (146, 101, 76)), (9, (20, 18, 22)), (7, (92, 104, 116))):
            here = np.clip(disc(bar.shape, at, r) + 0.5, 0, 1)[..., None]
            lit = 1 + 0.2 * np.clip((at[0] - x + 1.4 * (at[1] - y)) / (1.7 * r), -1, 1)[..., None]
            rgba = rgba * (1 - here) + np.dstack([np.clip(np.array(tone) / 255 * lit, 0, 1), np.ones(bar.shape[:2])]) * here
    return small(rgba)


def glowing():
    """The pipe alone, white, with the light round it."""
    core = np.zeros((420 * FINE, 720 * FINE), np.float32); core[-AT[1]:, :1440] = pipe()[:840 + AT[1], AT[0]:AT[0] + 1440]
    near, far = (cv2.GaussianBlur(core, (0, 0), s) for s in (3, 14))
    return small(np.dstack([np.ones((*core.shape, 3)), np.clip(0.92 * cv2.GaussianBlur(core, (0, 0), 0.7) + 0.35 * near + 0.5 * far, 0, 1)]), 0)


def heart():
    """What stands on the frame: two uprights with their beam, the drum in front with the lamp. The ember and its rings hang between them."""
    paint = painting(); b = np.full(paint.shape, AIR); y = grid(b.shape)[1]
    b[170:480, 412:541], b[170:480, 1060:1390] = paint[170:480, 412:541], paint[170:480, 1060:1390]
    b[192:227, 541:1060], b[426:480, 541:1060] = paint[192:227, 541:1060], paint[426:480, 541:1060]
    # the beam and the plate, where the rings hid them: from what is seen of them on both sides
    for rows, (x0, x1), a, c in ((slice(192, 227), (640, 935), slice(560, 640), slice(950, 1040)), (slice(426, 480), (610, 985), slice(560, 610), slice(985, 1030))):
        go = np.linspace(0, 1, x1 - x0)[None, :, None]
        calm = np.median(paint[rows, a], 1, keepdims=True) * (1 - go) + np.median(paint[rows, c], 1, keepdims=True) * go
        ends = np.clip(np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / 40, 0, 1)[None, :, None]  # it passes over into what is painted
        b[rows, x0:x1] = b[rows, x0:x1] * (1 - ends) + calm * ends
    brass = np.zeros(b.shape[:2], bool)
    brass[172:212, 432:487] = brass[172:195, 487:528] = brass[172:212, 1118:1172] = brass[172:195, 1072:1118] = True
    solid = np.abs(b - AIR).max(-1) > 24
    b = np.where((solid & ~brass)[..., None], cool(b), b)
    # the drum behind the lamp, and the lamp: it looks ahead, half turned to us
    drum = np.median(b[:, 1280:1294], 1); side = slice(344, 440)
    b[side, 1290:1334] = drum[side, None]; b[side, 1331:1334] = (19, 18, 24); b[side, 1334:1390] = AIR
    b[side, 1322:1331] *= 0.88
    half, middle, narrow = 46, (1341, 391), 0.6
    cap = paint[middle[1] - half:middle[1] + half, middle[0] - half:middle[0] + half].copy()
    glass = disc(cap.shape, (half, half), 25)
    cap = np.where((glass > 0)[..., None], np.array((112, 84, 60), np.float32) * (1.25 - 0.5 * np.clip((grid(cap.shape)[1] - half + 20) / 40, 0, 1))[..., None], cap)
    seen = np.clip(disc(cap.shape, (half, half), 43) + 0.5, 0, 1)
    wide = round(2 * half * narrow); cap, seen = (cv2.resize(a, (wide, 2 * half), interpolation=cv2.INTER_AREA) for a in (cap, seen))
    here = b[middle[1] - half:middle[1] + half, 1338 - wide // 2:1338 - wide // 2 + wide]
    here[:] = here * (1 - seen[..., None]) + cap * seen[..., None]
    rgba = clear(b, [(2, 2), (800, 325), (1500, 700), (1184, 463)])
    rgba[..., 3] *= np.clip(478.5 - y, 0, 1)
    (px, py), (w, h) = PLACES['heart']['at'], (490, 162)
    return small(crop(rgba, px * FINE + AT[0], py * FINE + AT[1], w * FINE, h * FINE))


def ring(r, wide, tone, plates, plate, seed):
    """A flat ring seen from the front, r and wide in px of the painting. The game lays it down (its flat) and lets it go round within itself; its plates and rivets show that it does."""
    side = 2 * r + 8; shape = (side, side); x, y = grid(shape); m = side / 2
    far, turn = np.hypot(x - m, y - m), np.arctan2(y - m, x - m)
    rng, inside = np.random.default_rng(seed), np.minimum(r - far, far - (r - wide))
    wear = cv2.GaussianBlur(rng.standard_normal(shape).astype(np.float32), (0, 0), 5); wear /= wear.std()
    across = np.clip((far - (r - wide)) / wide, 0, 1)
    rgb = np.array(tone) * (1 + 0.05 * wear + 0.16 * np.cos((across - 0.62) * 5))[..., None]
    part = (turn / (2 * np.pi) * plates) % 1; off = np.abs(part - 0.5) * 2 * np.pi * r / plates  # px along the ring from the middle of a plate
    long = wide * 0.95
    here = np.clip(long - off + 0.5, 0, 1)[..., None]
    rgb = rgb * (1 - here) + np.array(plate) * (1 + 0.05 * wear + 0.1 * np.cos((across - 0.6) * 5))[..., None] * here
    line = np.maximum(np.clip(1.6 - np.abs(off - long), 0, 1), np.clip(2.9 - inside, 0, 1))
    for shift in (-0.55, 0.55):
        stud = 3.4 - np.hypot((part - 0.5) * 2 * np.pi * r / plates - shift * long, far - (r - wide / 2))
        rgb = np.where((stud > 0)[..., None], np.array(plate) * 1.3, rgb); line = np.maximum(line, np.clip(1.2 - np.abs(stud), 0, 1) * 0.8)
    warm = np.clip(1 - across / 0.42, 0, 1)[..., None] * 0.55  # the ember is near
    rgb = rgb * (1 - warm) + np.array((226, 134, 74)) * warm
    rgb = rgb * (1 - line[..., None]) + np.array((22, 20, 25)) * line[..., None]
    return small(np.dstack([rgb / 255, np.clip(inside + 0.5, 0, 1)]))


def ember():
    paint, (x, y), r = painting(), (806, 325.5), 88
    a = 94; x0, y0 = int(x) - a, int(y) - a
    piece = paint[y0:y0 + 2 * a, x0:x0 + 2 * a]
    return small(np.dstack([piece / 255, np.clip(disc(piece.shape, (x - x0, y - y0), r) * 0.6 + 0.5, 0, 1)]), 0)


def halo(side=256):
    """White light round the ember: the game gives it the colour of the dragon."""
    x, y = grid((side, side)); far = np.hypot(x - side / 2, y - side / 2) / (side / 2)
    return np.dstack([np.ones((side, side, 3)), 0.9 * np.clip(1 - far, 0, 1) ** 2 * (0.45 + 0.55 * np.exp(-(far / 0.4) ** 2))])


def beam(wide=330, high=150):
    """The light of the lamp in front, along the rails, and its glass, lit."""
    x, y = grid((high, wide)); fx, fy = 13.5, 71.5  # the middle of the glass
    ahead = np.maximum(x - fx, 0); half = 17 + ahead * 0.17
    off = np.abs(y - fy - ahead * 0.05) / half
    cone = np.exp(-(off * 1.25) ** 4) * np.clip(1 - ahead / (wide - fx - 6), 0, 1) ** 1.5 * np.clip(ahead / 8, 0, 1) * 0.62
    round_ = 0.7 * np.clip(1 - np.hypot(x - fx, y - fy) / 46, 0, 1) ** 2.2 * np.clip(x / 10, 0, 1)
    glass = np.clip(12.5 - np.hypot((x - fx) / 0.6, y - fy), 0, 1)
    alpha = np.maximum(1 - (1 - cone) * (1 - round_), glass * 0.95)
    alpha *= np.clip(np.minimum(y, high - y) / 14, 0, 1)
    tone = np.array((255, 214, 142)) * (1 - glass[..., None]) + np.array((255, 238, 190)) * glass[..., None]
    return np.dstack([tone / 255, alpha])


def goods():
    """Low and open: what it carries stands behind its boards and is seen. The iron of the engine, the boards of its cab."""
    paint, f = painting(), frame(); at = PLACES['goods']; w, h = (side * FINE for side in at['size'])
    g = np.full((h, w, 3), AIR); x0, x1 = 56, w - 56; top = at['floor'] * FINE - 9
    def lay(piece, x, y, wide=None, high=None):
        if wide or high: piece = cv2.resize(piece, (wide or piece.shape[1], high or piece.shape[0]), interpolation=cv2.INTER_CUBIC)
        g[y:y + piece.shape[0], x:x + piece.shape[1]] = piece
    # guards that hold the axles, and a box between them
    iron = cool(paint[494:522, 180:330])
    for shape, tone in [([(m - 62, top + 60), (m + 62, top + 60), (m + 26, y + 18), (m - 26, y + 18)], 0.82) for m, y in ((sx * FINE, sy * FINE) for sx, sy in at['small'])] + [([(330, top + 60), (w - 330, top + 60), (w - 356, top + 128), (356, top + 128)], 0.6)]:
        mask = np.zeros((h, w), np.uint8); cv2.fillPoly(mask, [np.array(shape, np.int32)], 1)
        rough = np.tile(np.vstack([iron, iron[::-1]]), (h // 56 + 1, w // 150 + 1, 1))[:h, :w]
        g[mask > 0] = (rough * tone)[mask > 0]
        cv2.polylines(g, [np.array(shape, np.int32)], True, (18, 17, 23), 3, cv2.LINE_AA)
    # the beam: the upper edge and the lower edge of the engine's frame, its two ends as they are
    long, over = x1 - x0, 90; left = 440; right = long - left + over
    a, b = f[471:524, 140:140 + left], f[471:524, 1372 - right:1372]
    b = np.clip(b + a[:, -over:].mean(1, keepdims=True) - b[:, :over].mean(1, keepdims=True), 0, 255)
    fade = np.linspace(0, 1, over)[None, :, None]
    band = np.hstack([a[:, :-over], a[:, -over:] * (1 - fade) + b[:, :over] * fade, b[:, over:]])
    low = np.repeat(np.median(f[561:611, 185:235], 1, keepdims=True), long, 1)  # below, the wheels of the engine had hidden it
    low[:, :100], low[:, long - 95:] = f[561:611, 140:240], f[561:611, 1277:1372]
    whole = np.vstack([band, low])
    whole[:, -31:] = whole[:, 30::-1]  # the plough hung there
    lay(whole, x0, top)
    # boards between posts, planks in another order each time; a rail over them
    c = cab(paint); planks = [c[347 + TALLER - 170:461 + TALLER - 170, a - 130:b - 130] for a, b in ((210, 231), (231, 330), (331, 352), (330, 374))]
    wall, high = top - 86, 88
    posts = [x0 + 22, x0 + 222, x0 + 424, x0 + 620, x1 - 48]
    for k, (a, b) in enumerate(zip(posts, posts[1:])):
        row, order = [], ((1, 0, 3, 2, 1), (3, 1, 0, 1, 2), (0, 1, 2, 3, 1), (1, 3, 0, 1, 2))[k]
        for j, i in enumerate(order): row.append(planks[i][::-1 if (j + k) % 2 else 1, ::-1 if (j + k) % 3 == 0 else 1])
        lay(np.hstack(row)[8:8 + high, :b - a], a, wall)
        g[wall:wall + 4, a:b] = (24, 20, 22)
    rail = c[329 + TALLER - 170:347 + TALLER - 170, 200 - 130:330 - 130]
    for k, (a, b) in enumerate(zip(posts, posts[1:])): lay(rail[:, ::-1 if k % 2 else 1], a, wall - 14, b - a)
    foot, head = c[452 + TALLER - 170:480 + TALLER - 170, 41:67], c[225 - 170:262 - 170, 41:67]
    shaft = cv2.resize(c[262 - 170:320 - 170, 41:67], (26, 200), interpolation=cv2.INTER_CUBIC)
    for k, a in enumerate(posts):
        y = wall - (74 if k in (0, 4) else 24)
        lay(shaft[:top + 9 - y], a, y); lay(head, a, y); lay(foot, a, top + 9 - 28)
        g[y - 3:y, a:a + 26] = (18, 17, 23)
    rgba = clear(g, [(2, 2), (w // 2, h - 4)])
    return coupled(small(rgba), at['couplings'])


PARTS = {
    'goods': lambda: {'train-goods': goods()},
    'heart': lambda: {'train-heart': heart(), 'train-ring-wide': ring(192, 25, (122, 82, 63), 8, (140, 104, 74), 3), 'train-ring-tall': ring(146, 20, (146, 150, 157), 6, (112, 121, 133), 4),
                      'train-ember': ember(), 'train-ember-glow': halo(), 'train-engine-beam': beam()},
    'engine': lambda: {'train-engine': engine(), 'train-engine-pipe': glowing()},
    'wheels': lambda: {'train-wheel': wheel('large', 62), 'train-wheel-small': wheel('small')}, 'rod': lambda: {'train-rod': rod()},
}

if __name__ == '__main__':
    FOLDER, OUT = Path(sys.argv[1]), ART / 'things'
    for part in sys.argv[2:] or PARTS:
        for name, picture in PARTS[part]().items(): saved(name, picture)
