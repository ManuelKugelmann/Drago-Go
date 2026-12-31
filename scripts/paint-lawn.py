"""The lawn of the garden, public/art/garden/lawn.webp, in the hand of our own meadow painting: broad light and shade, tufts and strokes out of it (by_example.py) after a plan made for this garden,
earth where dragons stand about, and ivy that hangs over an old wall of field stones (dry_stone.py). Nothing a child can build lies in it: no way, no bed, no shade of a thing.

  python scripts/paint-lawn.py <folder with lawn-wash.webp, the wall and the first wash of the lawn, and meadow-bare.png, the meadow without its flowers in front>
"""
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from by_example import painted
from dry_stone import noise, painted as laid, tuft
from joinery import ART
from tone import to_lab, to_rgb

W, H, TOP = 2160, 768, 360                                                                       # px of the picture; above TOP is no ground
UNIT = 1800 / W                                                                                  # units of data/garden.js to a px
FOOT = ((0, 457), (276, 427), (471, 404), (643, 391), (804, 380), (1080, 376), (1356, 379), (1528, 388), (1700, 402), (1884, 420), (2034, 441), (2160, 457))  # px: where the wall meets it
FAR = 650                                                                                        # px of the meadow painting: the row that belongs to TOP
SIZE = 0.86                                                                                      # of the meadow in the garden
SUN = ((520, 790), (400, 1040), (300, 1130), (420, 1290))                                        # where the meadow painting has its four tones, from the sun to deep shade
SHADES = ((330, 452, 250, 17, 0.8), (1040, 428, 220, 13, 0.6), (1600, 468, 230, 22, 0.8), (470, 612, 230, 24, 0.7), (1260, 600, 240, 28, 0.8), (860, 540, 120, 11, 0.35))  # of trees outside: x, y, half its width and depth in units, how deep
WORN = (((200, 790, 440, 960), 212, 512, 1.35, 0.72), ((215, 870, 440, 990), 90, 630, 1.05, 0.6),
        ((330, 735, 480, 870), 732, 628, 1.2, 0.55), ((215, 870, 440, 990), 1726, 628, 1.1, 0.6))    # pieces of the painted way for the nest and the signposts: box in the painting, x and y in units, its width and height
IVY = ((30, 250, 50, 96), (352, 120, 24, 60), (655, 330, 38, 84), (985, 80, 12, 34), (1290, 250, 28, 58), (1752, 340, 48, 92), (2110, 220, 34, 80))  # px: middle, width, how far the mass and how far its strands hang
LEAVES = np.float32([(52, 84, 76), (78, 114, 82), (112, 146, 88), (150, 176, 102), (188, 202, 126)])  # its greens, those of the trees behind the wall
HEART = np.float32([(0, 0), (0.55, -0.28), (0.95, 0.08), (0.72, 0.62), (0, 1.25), (-0.72, 0.62), (-0.95, 0.08), (-0.55, -0.28)])
FALLEN = ((228, 84, 38, 33), (1500, 118, 56, 31))                                                         # px: where stones have fallen out of the wall and lie at its foot: middle, width, how deep the gap is at the wall's own size, which heap
TUFTS = ((58, 1.2), (196, 0.8), (418, 1), (520, 0.7), (742, 0.8), (905, 0.55), (1115, 0.6), (1392, 0.7), (1588, 0.9), (1668, 0.75), (1893, 1), (2030, 1.3), (2128, 1))  # of grass that grows up the wall: middle, size
TALL, OVER = 216, 40                                                                             # px: so high the wall is laid, and the room over it for stones that stand out
FINE = 3                                                                                         # single leaves and blades are drawn so much larger

folder, rng = Path(sys.argv[1]), np.random.default_rng(5)
step = lambda low, high, value: (lambda t: t * t * (3 - 2 * t))(np.clip((value - low) / (high - low), 0, 1))
soft = lambda field, across, down=None: cv2.GaussianBlur(field.astype(np.float32), (0, 0), across, sigmaY=down or across)
lab = lambda file: (to_lab(np.asarray(Image.open(file).convert('RGB')).astype(np.float32) / 255) * 100).astype(np.float32)
Y, X = np.mgrid[0:H - TOP, 0:W].astype(np.float32)
U, V = X * UNIT, (Y + TOP) * UNIT
foot = soft(np.interp(np.arange(W), *zip(*FOOT))[None], 30)[0] - TOP
top = lambda x: np.interp(x, (0, 1800, W), (306, 306, 294))                                      # the upper edge of the wall
sunny = lambda x: step(0.3, 0.85, np.asarray(x, np.float32) / W)                                 # the wall stands in shade at the left, in the sun at the right


def drift(across, down):
    field = soft(rng.standard_normal((H - TOP, W)), across, down)
    return field / field.std()


def sources():
    """The bare meadow in two sizes and two pieces of the wide one, in the colours of the wide one; what is no grass is left out. -> sources for by_example, the bare meadow"""
    bare, wide = lab(folder / 'meadow-bare.png'), lab(ART / 'deep/meadow-wide-behind.webp')
    way = np.uint8((bare[..., 1] > -1.2) & (bare[..., 2] < 8.5) & (bare[..., 0] > 62))
    way[:640] = 0
    way = cv2.dilate(cv2.morphologyEx(way, cv2.MORPH_OPEN, np.ones((9, 9))), np.ones((25, 25)))
    for x0, y0, x1, y1 in ((250, 880, 400, 960), (230, 700, 470, 770), (585, 1085, 630, 1165), (440, 1030, 500, 1090)): way[y0:y1, x0:x1] = 1     # the ends of the way, and two spots one would see again
    here, there = bare[680:900, 460:760].reshape(-1, 3), wide[700:860, 1560:1960].reshape(-1, 3)
    bare = (bare - here.mean(0)) * np.minimum(1.15, there.std(0) / here.std(0)) + there.mean(0)

    def piece(picture, good, box, size):
        x0, y0, x1, y1 = box
        less = lambda field, how: cv2.resize(field[y0:y1, x0:x1], None, fx=size, fy=size, interpolation=how)
        return less(picture, cv2.INTER_AREA), less(np.float32(good), cv2.INTER_NEAREST) > 0.5, round((y0 - FAR) * SIZE)

    all_, box = np.ones(wide.shape[:2]), (0, 664, 768, 1330)
    return [piece(bare, way == 0, box, SIZE), piece(bare, way == 0, box, 1), piece(wide, all_, (1500, 690, 2090, 900), SIZE), piece(wide, all_, (0, 700, 330, 900), SIZE)], bare


def worn(bare):
    for (x0, y0, x1, y1), x, y, wide, high in WORN:
        piece = cv2.resize(bare[y0:y1, x0:x1], None, fx=wide, fy=high, interpolation=cv2.INTER_AREA if wide < 1 else cv2.INTER_CUBIC)
        earth = cv2.morphologyEx(np.uint8((piece[..., 1] > -1.6) & (piece[..., 2] < 9)), cv2.MORPH_OPEN, np.ones((5, 5)))
        yield piece, cv2.dilate(earth, np.ones((9, 9))) > 0, max(0, round(y / UNIT - TOP - len(piece) / 2)), max(0, round(x / UNIT - piece.shape[1] / 2))


def meadow():
    found, bare = sources()
    tones = np.float32([bare[y - 14:y + 14, x - 23:x + 23].reshape(-1, 3).mean(0) for x, y in SUN])
    uneven, near = 0.55 * drift(80, 20) + 0.35 * drift(26, 8), (Y - foot) / (H - TOP - foot)
    light = 0.9 - 0.16 * step(0.3, 0.8, near) - 0.34 * step(0.74, 1, near + 0.07 * uneven)
    light -= 0.62 * step(1.25, 0.6, (Y - foot) / np.interp(np.arange(W), (0, 500, 900, 1500, W), (62, 50, 30, 14, 10)) + 0.25 * drift(26, 6))    # the wall's own shade
    for x, y, half, deep, much in SHADES: light -= 0.55 * much * step(1.15, 0.75, np.hypot((U - x) / half, (V - y) / deep) + 0.22 * uneven)
    place = np.clip((1 - np.clip(light, 0, 1)) * 3, 0, 3)
    first = np.clip(place.astype(int), 0, 2)
    share = (place - first)[..., None]
    return painted(tones[first] * (1 - share) + tones[first + 1] * share, found, reach=40, placed=list(worn(bare)))


def washed(ground):
    """Calmer than the meadow, and once more a wash of shade over all its strokes."""
    uneven = 0.6 * drift(70, 16) + 0.4 * drift(22, 6)
    shades = [step(1.2, 0.78, np.hypot((U - x) / half, (V - y) / deep) + 0.2 * uneven) * much for x, y, half, deep, much in SHADES]
    shades.append(step(1.2, 0.8, (Y - foot) / np.interp(np.arange(W), (0, 500, 900, 1500, W), (64, 52, 32, 14, 9)) + 0.16 * drift(26, 6)))
    shades.append(step(0.86, 1.04, (Y - foot) / (H - TOP - foot) + 0.05 * uneven) * 0.75)
    earth = soft(step(-2.6, -1.4, ground[..., 1]) * step(10, 9, ground[..., 2]) * (ground[..., 0] > 70), 1.5)[..., None]
    out = ground * (1, 1, 0.88) - (3, 0, 0) + earth * (-7, 0.5, 2) - soft(np.max(shades, 0), 3.2, 2)[..., None] * (11.5, -0.15, 2.3)
    air = (step(120, 0, Y - foot) * 0.12)[..., None]                                             # it lies on what is far
    return to_rgb((out * (1 - air) + np.float32((80, -2.6, 6)) * air) / 100).clip(0, 1) * 255


def at_the_wall():
    """Where the ground is seen, 0..1: grass stands up before the foot of the wall."""
    seen = np.float32(cv2.resize(step(-1, 3, Y - foot), (W * FINE, (H - TOP) * FINE)))
    thick = np.clip(soft(rng.standard_normal((1, W)), 26)[0] * 60, -0.2, 1)
    for x in np.nonzero(rng.random(W) < 0.5 * np.clip(thick, 0.1, 1))[0]:
        long = rng.uniform(5, 15) * (1 + 0.8 * abs(x / W - 0.5) * 2)
        t = np.linspace(0, 1, 6)[:, None]
        line = np.float32((x, foot[x] + 3)) + t * np.float32((rng.normal(1, 2), -long)) + t ** 2 * np.float32((rng.normal(0, 0.3) * long, 0))
        aside = np.float32((rng.uniform(0.8, 1.7), 0)) * (1 - t ** 1.5)
        cv2.fillPoly(seen, [(np.concatenate([line - aside, (line + aside)[::-1]]) * FINE * 16).round().astype(np.int32)], 1, cv2.LINE_AA, 4)
    return cv2.resize(seen, (W, H - TOP), interpolation=cv2.INTER_AREA)


def green(light, x):
    """light: 0..1; the tones of the brush, not every one between them. Cool in the shade, warm in the sun."""
    place = np.clip(light, 0, 1) * (len(LEAVES) - 1)
    first = np.clip(np.asarray(place).astype(int), 0, len(LEAVES) - 2)
    share, sun = step(0.25, 0.75, place - first)[..., None], sunny(x)[..., None]
    return (LEAVES[first] * (1 - share) + LEAVES[first + 1] * share) * (np.float32((0.88, 0.93, 1.06)) * (1 - sun) + np.float32((1.07, 1.02, 0.92)) * sun)


def walled(picture):
    """picture: RGBA, the first wash. The wall anew (dry_stone.py), along the same line, in the light of the old one: it comes towards us at both sides, so its stones grow."""
    line, across, own = foot + TOP, np.arange(W), np.random.default_rng(12)
    grown = TALL / (line - top(across))
    reach = np.concatenate([[0], np.cumsum(grown)])
    long = int(np.ceil(reach[-1]))
    crown = np.clip(TALL + 8 * noise(own, (1, long), 150)[0] + 7 * noise(own, (1, long), 40)[0], TALL - 22, TALL + 24)
    for middle, wide, deep, _ in FALLEN: crown -= deep * step(1, 0.35, np.abs(np.interp(np.arange(long), reach[:-1], across) - middle) / wide * 2)
    stones = laid(long, TALL + OVER, crown, seed=12, small=1.6, damp=40)
    fine = lambda field: cv2.resize(field.astype(np.float32), (W * FINE, H * FINE))
    u, v = np.broadcast_to((reach[:-1] + reach[1:]) / 2 - 0.5, (H, W)), TALL + OVER - (line - np.arange(H)[:, None]) * grown - 0.5
    wall = cv2.remap(np.dstack([stones[..., :3] * stones[..., 3:] / 255, stones[..., 3]]), fine(u), fine(v), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    wall = cv2.resize(wall, (W, H), interpolation=cv2.INTER_AREA)
    old = soft(np.stack([picture[int(top(x)) + 14:int(line[x]) - 22, x, :3].mean(0) for x in across])[None], 130, 1)[0]
    far = (1 - step(1.5, 2.6, grown.max() / grown))[:, None] * 0.24                 # and the air before it, where it is far away
    there = wall[..., 3:] / 255
    wall = wall[..., :3] * (old / stones[stones[..., 3] > 200][:, :3].mean(0)) ** 0.8
    bright = np.maximum(wall.mean(-1, keepdims=True), 1)
    wall *= 1 - np.maximum(bright - 178 * there, 0) * 0.6 / bright                                   # no stone is white in the sun
    wall += (np.minimum(old * 1.12, 235) * there - wall) * far
    ground = picture[..., 3:] / 255 * (np.arange(H)[:, None] >= line - 1)[..., None]
    whole = there + ground * (1 - there)
    return np.dstack([(wall + picture[..., :3] * ground * (1 - there)) / np.maximum(whole, 1e-3), whole * 255])


def fallen(picture):
    """Little heaps at the foot of the gaps, laid like the wall, with their shade on the grass; and the tufts."""
    for middle, wide, _, seed in FALLEN:
        size = (foot[middle] + TOP - top(middle)) / TALL
        w, h = 200, 120
        heap = laid(w, h, np.full(w, h - 20), seed, small=1.5, damp=22, green=0.7, loose=True)
        light = picture[int(top(middle)) + 60:int(foot[middle]) + TOP - 12, middle - 60:middle + 60, :3].mean((0, 1)) / heap[heap[..., 3] > 200][:, :3].mean(0)
        heap = cv2.resize(np.dstack([heap[..., :3] * light, heap[..., 3]]), None, fx=size, fy=size, interpolation=cv2.INTER_AREA)
        h, w = heap.shape[:2]
        x0, y1 = middle - w // 2, int(foot[middle] + TOP + 12)
        at = (slice(y1 - h, y1), slice(x0, x0 + w))
        there = np.zeros((H, W), np.float32)
        there[at] = heap[..., 3] / 255
        shade = np.roll(soft(there, 9, 4), (3, 7), (0, 1)) * (1 - there) * 0.5
        picture[..., :3] *= 1 - shade[..., None] * np.float32((0.62, 0.5, 0.5))
        picture[at] = picture[at] * (1 - there[at][..., None]) + np.dstack([heap[..., :3], np.full((h, w), 255.0)]) * there[at][..., None]
    own, big = np.random.default_rng(7), cv2.resize(picture, (W * FINE, H * FINE), interpolation=cv2.INTER_CUBIC).clip(0, 255)
    spots = [*TUFTS, *((middle + side * wide * 0.7, 0.6) for middle, wide, *_ in FALLEN for side in (-1, 1))]
    for middle, size in spots:
        tuft(big, middle, lambda x: np.interp(x, np.arange(W), foot) + TOP, size, lambda light, x: green(np.float32(light), x), own, FINE)
    return cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)


def ivy_mass(leaves):
    """Boughs of our trees as one mass over the edge of the wall. -> how much of it is where, its colours"""
    there, leaf, deep = [np.zeros((H, W), np.float32) for _ in range(3)]
    for middle, wide, drop, _ in IVY:
        parts = []
        for _ in range(int(wide * max(drop, 30) / 190)):
            aside = np.clip(rng.normal(0, 0.45), -1, 1)
            down = (1 - abs(aside) ** 1.5) * drop * (1 + 0.35 * np.sin(aside * 9 + middle)) * rng.random() ** 0.8
            parts.append((down, middle + aside * wide / 2 + rng.normal(0, 4)))
        for down, x in sorted(parts, reverse=True):                                              # the upper ones lie over the lower ones
            size = int(rng.uniform(26, 46) * (1 + 0.4 * abs(x / W - 0.5) * 2) * (1 - 0.3 * down / drop))
            turn = cv2.getRotationMatrix2D((128, 128), rng.uniform(-180, 180), size / 256)
            turn[:, 2] += size / 2 - 128
            bough = cv2.warpAffine(cv2.GaussianBlur(leaves[rng.integers(2)], (0, 0), 256 / size * 0.4), turn, (size, size), flags=cv2.INTER_AREA)
            x0, y0 = int(x - size / 2), int(top(x) + down - 3 - size / 2)
            left, right = max(0, -x0), min(size, W - x0)
            if right <= left: continue
            at, bough = (slice(y0, y0 + size), slice(x0 + left, x0 + right)), bough[:, left:right]
            share = step(90, 170, bough[..., 3])
            there[at] = np.maximum(there[at], share)
            leaf[at], deep[at] = leaf[at] * (1 - share) + bough[..., 0] / 255 * share, deep[at] * (1 - share) + down / drop * share
    mass, x = soft(there, 11, 9), np.broadcast_to(np.arange(W, dtype=np.float32), (H, W))
    lit = np.clip(0.5 - (mass - np.roll(mass, (-9, -6), (0, 1))) * 1.6, 0, 1)                    # it is round, the light comes from the upper left
    light = 0.5 + 0.95 * (soft(leaf, 1) - 0.55) + 0.55 * (lit - 0.5) - 0.16 * deep + 0.1 * sunny(x) + 0.7 * soft(rng.standard_normal((H, W)), 14)
    return there, green(light, x) * (1 - 0.45 * np.clip(there - cv2.erode(there, np.ones((3, 3))), 0, 1)[..., None])


def strands():
    """Its single leaves, two by two down the wall: x, y, size, turn, light."""
    for middle, wide, drop, long in IVY:
        for _ in range(int(wide / 21)):
            aside = np.clip(rng.normal(0, 0.5), -1.05, 1.05)
            x, turn = middle + aside * wide / 2, rng.uniform(0, 6.3)
            near, first = 1 + 0.45 * abs(x / W - 0.5) * 2, top(x) + drop * (1 - min(1, abs(aside)) ** 1.5) * 0.5
            many = int(long * (1 - 0.55 * abs(aside)) * rng.uniform(0.45, 1.1) / (5.2 * near))
            for n in range(many):
                far, side, y = n / many, 1 if n % 2 else -1, first + n * 5.2 * near
                yield (x + np.sin(turn + far * 4) * 5 * near + rng.normal(0, 1) + side * rng.uniform(2.2, 5.5) * near * (1 - 0.4 * far), y, rng.uniform(4.6, 7.2) * near * (1 - 0.45 * far),
                       side * rng.uniform(0.35, 1) + rng.normal(0, 0.2), 0.56 - 0.0022 * (y - top(x)) + rng.uniform(-0.13, 0.2))


def overgrown(picture):
    """picture: RGBA. The ivy on its wall, with its shade on the stones."""
    there, colours = ivy_mass([np.asarray(Image.open(ART / f'sprites/tree-leaves-{n}.webp').convert('RGBA')).astype(np.float32) for n in (1, 2)])
    dark, wall = np.float32((0.6, 0.52, 0.44)), picture[..., 3:] / 255
    picture[..., :3] *= 1 - (np.roll(soft(there, 7, 6), (9, 6), (0, 1)) * (1 - there) * 0.5)[..., None] * dark
    share = there[..., None]
    whole = share + wall * (1 - share)
    picture[..., :3], picture[..., 3:] = (colours * share + picture[..., :3] * wall * (1 - share)) / np.maximum(whole, 1e-4), whole * 255
    big, shade, leaves = cv2.resize(picture, (W * FINE, H * FINE), interpolation=cv2.INTER_CUBIC).clip(0, 255), np.zeros((H * FINE, W * FINE), np.float32), sorted(strands(), key=lambda one: -one[1])
    for x, y, size, *_ in leaves: cv2.circle(shade, (int((x + 4) * FINE), int((y + 6) * FINE)), int(size * FINE * 0.9), 1, -1)
    big[..., :3] *= 1 - (soft(shade, 2.2 * FINE) * 0.42)[..., None] * dark
    fill = lambda shape, colour: cv2.fillPoly(big, [(shape * FINE * 16).round().astype(np.int32)], [*map(float, colour), 255.0], cv2.LINE_AA, 4)
    for x, y, size, turn, light in leaves:
        turned = np.float32([[np.cos(turn * 0.8), np.sin(turn * 0.8)], [-np.sin(turn * 0.8), np.cos(turn * 0.8)]]) * size * 0.8
        leaf, at = HEART @ turned, np.float32((x, y))
        fill(leaf + at + (leaf - leaf.mean(0)) * 0.16, green(light - 0.38, x) * 0.8)
        fill(leaf + at, green(light, x))
        fill((HEART * (0.5, 0.62) + (-0.28, 0.1)).astype(np.float32) @ turned + at, green(light + 0.17, x))
    return cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)


if __name__ == '__main__':
    lawn = np.asarray(Image.open(folder / 'lawn-wash.webp').convert('RGBA')).astype(np.float32).copy()
    ground, seen = washed(meadow()), at_the_wall()[..., None]
    lawn = walled(lawn)
    lawn[TOP:, :, :3], lawn[TOP:, :, 3:] = lawn[TOP:, :, :3] * (1 - seen) + ground * seen, np.maximum(lawn[TOP:, :, 3:], seen * 255)
    file = ART / 'garden/lawn.webp'
    Image.fromarray(overgrown(fallen(lawn)).clip(0, 255).round().astype(np.uint8), 'RGBA').save(file, quality=80, method=6)
    notes = Path(__file__).resolve().parent / 'one-tone.json'
    notes.write_text(json.dumps(json.loads(notes.read_text()) | {'garden/lawn': hashlib.sha1(file.read_bytes()).hexdigest()}, indent=1, sort_keys=True) + '\n')
    print(file.name, file.stat().st_size // 1000, 'KB')
