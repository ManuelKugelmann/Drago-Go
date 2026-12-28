"""The things of the adventure places belong to their place: snow lies on them, moss grows on their edges, sand is blown against their foot.
And they come in several builds, so that two of a kind in one window differ: a second chest with iron bands, bushes as a pair and as a high one, the fig cactus of the farm.

  python -X utf8 scripts/weather-things.py [folder]      writes public/art/adventure/{snow,cave,forest,desert}-<thing>.webp, chest-iron-*.webp and <bush>-2, <bush>-3.webp

Nothing is painted anew: the things and bushes are our own pictures (src/data/adventureArt.js), the cushions of moss are those of the altar.
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public' / 'art'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'adventure'
UP = 3  # worked on so much larger than it is kept
THINGS = {'chest-closed': 26, 'chest-open': 22, 'chest-iron-closed': 26, 'chest-iron-open': 22, 'gate-closed': 19, 'gate-open': 19, 'shrine': 24, 'boulder': 34}  # how thick snow lies on it, px of a picture 192 px wide, UP times
MOSS = {'cave': (43, -9, 20), 'forest': (50, -15, 32)}  # Lab
BUSHES = ['berry-bush', 'snow-bush']  # full and -empty; the one of the caves is made out of them (cave-bush.py)
SIDE = 256  # px of a bush's picture


def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def soft(m, s): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
def lab_of(rgb): return cv2.cvtColor(np.clip(rgb, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
def rgb_of(*lab): return np.clip(cv2.cvtColor(np.dstack(np.broadcast_arrays(*lab)).astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1)


def noise(shape, cell, seed, octaves=3):
    out, total, rng = np.zeros(shape, np.float32), 0, np.random.default_rng(seed)
    for o in range(octaves):
        c = max(2, cell / 2 ** o)
        grid = rng.standard_normal((int(shape[0] / c) + 3, int(shape[1] / c) + 3)).astype(np.float32)
        out += cv2.resize(grid, None, fx=c, fy=c, interpolation=cv2.INTER_CUBIC)[:shape[0], :shape[1]] * .55 ** o
        total += .55 ** (2 * o)
    return out / total ** .5


def read(name, up=UP):
    """-> colours and what is seen of them, `up` times as large; the colours go on beyond the edge, so that nothing pale shows there"""
    image = Image.open(ART / f'{name}.webp').convert('RGBA')
    values = np.asarray(image.resize((round(image.width * up), round(image.height * up)), Image.LANCZOS), np.float32) / 255
    seen, rgb = values[..., 3], values[..., :3]
    much = soft(seen, 4) + 1e-4
    return rgb * smooth(.5, .95, seen)[..., None] + (np.dstack([soft(rgb[..., n] * seen, 4) for n in range(3)]) / much[..., None]) * (1 - smooth(.5, .95, seen))[..., None], seen


def write(name, rgb, seen, size):
    whole = cv2.resize(np.dstack([rgb * seen[..., None], seen]), size, interpolation=cv2.INTER_AREA)
    whole[..., :3] /= np.maximum(whole[..., 3:], 1e-3)
    Image.fromarray((np.clip(whole, 0, 1) * 255 + .5).astype(np.uint8)).save(OUT / f'{name}.webp', quality=86, method=6)


def lay(rgb, seen, m, colour, line):
    """Something lies on the thing, or in front of it: with a soft shade under it and a fine darker rim at its lower side."""
    shade = np.clip(np.roll(soft(m, 3), 7, 0) - m, 0, 1)
    edge = soft(m, 1.2)
    rim = np.clip(edge * 4 * (1 - edge), 0, 1) * np.roll(m, 4, 0) * (seen > .5)
    under = rgb * (1 - .45 * shade[..., None])
    whole = m + seen * (1 - m)
    out = (colour * m[..., None] + under * (seen * (1 - m))[..., None]) / np.maximum(whole, 1e-3)[..., None]
    out = np.where(whole[..., None] > .02, out, rgb)
    return out * (1 - line * rim[..., None]), whole


def cap(seen, seed, wide, share=9, over=.42):
    """What lies on every edge that is open to the sky -> how much of a pixel it covers, how deep the pixel lies in it (0..1). share: how much of the edges it covers; over: how far it stands above them"""
    high, across = seen.shape
    solid, since, down = soft(seen, 2) > .5, np.full(across, -9e9, np.float32), np.full(seen.shape, 9e9, np.float32)
    for y in range(high):
        since = np.where(solid[y] & (~solid[y - 1] if y else True), y, since)
        down[y] = np.where(solid[y], y - since, 9e9)
    thick = np.clip(wide * (1 + .55 * noise((1, across), wide * 2.2, seed, 2)[0]), wide * .35, wide * 2) * smooth(-.25, .25, share + noise((1, across), wide * 3.4, seed + 9, 2)[0])
    lies = thick > wide * .2
    m, top = smooth(1.5, -1.5, down - thick) * (seen > .5) * lies, ((down < 1.5) & lies).astype(np.float32)
    for up in range(1, int(wide * over * 2)): m[:high - up] = np.maximum(m[:high - up], top[up:] * (up < thick * over))
    m = smooth(.3, .7, soft(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7))), 2))
    return m, np.where(down > 1e8, 0, np.clip(down / np.maximum(thick, 1), 0, 1))


def snow(rgb, seen, seed, wide):
    m, deep = cap(seen, seed, wide)
    deep = soft(deep * m, 2)
    return lay(rgb, seen, m, rgb_of(97 - 13 * deep, -1 - deep, -2 - 9 * deep), .3)


def cushions():
    """The painted moss of the altar, both pieces."""
    rgb, seen = read('adventure/shrine')
    green = soft((lab_of(rgb)[..., 1] < -7) & (seen > .5), 2) > .3
    count, labels, stats, _ = cv2.connectedComponentsWithStats(green.astype(np.uint8))
    for k in sorted(range(1, count), key=lambda k: -stats[k, 4])[:2]:
        x, y, w, h, _ = stats[k]
        whole = cv2.morphologyEx((labels == k).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9)))
        yield np.dstack([rgb, soft(cv2.erode(whole, np.ones((5, 5))), 1.2)])[y:y + h, x:x + w]


def moss(rgb, seen, seed, wide, colour, many):
    """Along some of the upper edges, and in `many` cushions at the foot."""
    high, across = seen.shape
    rng = np.random.default_rng(seed)
    m, deep = cap(seen, seed, wide * .8, -.1, .25)
    torn = smooth(.35, .65, soft(m, 2.5) + .13 * noise(seen.shape, 8, seed + 3, 2) * (m > .02)) * (m > .02)
    rgb, whole = lay(rgb, seen, torn, rgb_of(colour[0] + 13 - 24 * deep + 5 * noise(seen.shape, 9, seed + 1, 2), colour[1], colour[2] + 5 - 8 * deep), .5)
    columns = np.where(seen[int(high * .8):].max(0) > .5)[0]
    sides = np.concatenate([columns[:len(columns) // 5], columns[-len(columns) // 5:]])
    for k in range(many):
        x, piece, w = int(rng.choice(sides if k < 2 else columns)), PIECES[k % 2][:, ::rng.choice([1, -1])], int(wide * 2.7 * rng.uniform(.75, 1.25))
        piece = cv2.resize(piece, (w, int(w * .8 * piece.shape[0] / piece.shape[1])), interpolation=cv2.INTER_AREA)
        stands = np.where(seen[:, max(0, x - 4):x + 5].max(1) > .5)[0]
        foot, left = min(high - 2, stands.max() + 3), int(np.clip(x - w / 2, 0, across - w))
        here, lab = np.s_[foot - piece.shape[0]:foot, left:left + w], lab_of(piece[..., :3])
        one, its = np.zeros_like(seen), np.zeros_like(rgb)
        one[here] = piece[..., 3]
        its[here] = rgb_of(colour[0] - 4 + (lab[..., 0] - 42) * .9, colour[1] + (lab[..., 1] + 18) * .5, colour[2] + (lab[..., 2] - 18) * .5)
        rgb, whole = lay(rgb, whole, one, its, .45)
    return rgb, whole


def sand(rgb, seen, seed, wide):
    """Blown against one side of the foot, and a little on the edges."""
    high, across = seen.shape
    foot, x, y = np.where(seen > .5)[0].max(), np.linspace(0, 1, across)[::1 if seed % 2 else -1], np.arange(high)[:, None]
    line = foot - wide * (.45 + 2.1 * smooth(.35, 1, x) + .25 * noise((1, across), across * .22, seed, 2)[0])[None]
    deep = np.clip((y - line) / (2 * wide), 0, 1)
    rgb, seen = lay(rgb, seen, soft(smooth(-1.5, 1.5, y - line) * seen, 1), rgb_of(82 - 11 * deep + noise(seen.shape, high * .05, seed + 2, 2), 5, 34 - 2 * deep), .4)
    dust, deep = cap(seen, seed + 4, wide * .5, -.1, 0)
    return lay(rgb, seen, dust * seen, rgb_of(80 - 6 * deep, 5, 32), .3)


def tone(rgb, light, more, chroma, towards):
    lab = lab_of(rgb)
    return rgb_of(lab[..., 0] * light + more, lab[..., 1] * chroma + towards[0], lab[..., 2] * chroma + towards[1])


def iron(rgb):
    """The chest's sister: old grey wood, bands of iron instead of brass."""
    lab = lab_of(rgb)
    brass = soft(smooth(2, 9, lab[..., 2] - 1.15 * lab[..., 1] - 9) * smooth(28, 42, lab[..., 0]), 1.5)
    wood, bands = rgb_of(lab[..., 0] * .95 + 3, lab[..., 1] * .34 + 1, lab[..., 2] * .42), rgb_of(lab[..., 0] * .92, lab[..., 1] * .06 - .5, lab[..., 2] * .1 - 3)
    return wood * (1 - brass[..., None]) + bands * brass[..., None]


def together(bush, parts):
    """One picture of the same bush several times, the farthest first: [middle, foot, width, mirrored, light], in shares of the picture."""
    rgb, seen = bush
    out, whole, n = np.zeros((SIDE * UP, SIDE * UP, 3), np.float32), np.zeros((SIDE * UP, SIDE * UP), np.float32), SIDE * UP
    for middle, foot, width, mirrored, light in parts:
        w = int(width * n)
        its, m = [cv2.resize(one[:, ::-1] if mirrored else one, (w, w), interpolation=cv2.INTER_AREA) for one in (rgb, seen)]
        left, top = int(middle * n - w / 2), int(foot * n) - w
        x0, y0, x1, y1 = max(0, left), max(0, top), min(n, left + w), min(n, top + w)
        one, colour = np.zeros_like(whole), np.zeros_like(out)
        one[y0:y1, x0:x1] = m[y0 - top:y1 - top, x0 - left:x1 - left]
        colour[y0:y1, x0:x1] = its[y0 - top:y1 - top, x0 - left:x1 - left] * light
        out, whole = lay(out, whole, one, colour, 0)
    return out, whole


PAIR = [(.37, .985, .74, False, .96), (.8, 1, .42, True, 1)]  # a large one and its child
HIGH = [(.52, .74, .6, True, .9), (.4, 1, .72, False, 1), (.78, 1, .46, True, .97)]  # one looks over two others
PIECES = list(cushions())


def thing(name):
    rgb, seen = read(f"adventure/{name.replace('-iron', '')}")
    side, seed = seen.shape[0] // UP, sum(map(ord, name))
    wide = THINGS[name] * side / 192
    if 'iron' in name:
        rgb = iron(rgb)
        write(name, rgb, seen, (side, side))
    own = name == 'shrine'  # it has its moss already
    write(f'snow-{name}', *snow(tone(rgb, .96, 0, .8, (-1, -4)), seen, seed, wide), (side, side))
    write(f'cave-{name}', *moss(tone(rgb, .88, 0, .62, (-1, -3)), seen, seed, wide, MOSS['cave'], 0 if own else 3), (side, side))
    write(f'forest-{name}', *moss(tone(rgb, .94, 0, .85, (-1, 0)), seen, seed + 5, wide, MOSS['forest'], 0 if own else 4), (side, side))
    write(f'desert-{name}', *sand(tone(rgb, .86, 13, .72, (0, 3)), seen, seed, wide * .75), (side, side))


def bush(name):
    whole = read(f'adventure/{name}', SIDE * UP / Image.open(ART / 'adventure' / f'{name}.webp').width)
    for build, parts in ((2, PAIR), (3, HIGH)): write(f'{name}-{build}', *together(whole, parts), (SIDE, SIDE))


def guardian(name):
    """The stone guardian where no moss grows: bare stone where its moss was, snow or sand on its head. Its face and its build stay."""
    rgb, seen = read(f'adventure/{name}')
    side, lab, parts = seen.shape[0], lab_of(rgb), cv2.connectedComponents((seen > .5).astype(np.uint8))[1]
    body = seen * (parts == parts[side // 2, side // 2])  # without the letters of its sleep
    was = soft(cv2.dilate(smooth(3, 9, lab[..., 2]) * smooth(2, -2, lab[..., 1]) * body, np.ones((5, 5))), 1.5)
    m, deep = cap(body, 7, 40)
    m, deep = m * smooth(.42, .32, np.arange(side)[:, None] / side), soft(deep, 2)
    for place, a, b, top in (('snow', 0, -3, rgb_of(97 - 13 * deep, -1 - deep, -2 - 9 * deep)), ('desert', 2, 7, rgb_of(82 - 9 * deep, 5, 33))):
        bare = rgb * (1 - was[..., None]) + rgb_of(lab[..., 0] * 1.06 + 2, a, b) * was[..., None]
        write(f'{place}-{name}', *lay(bare, seen, m if place == 'snow' else m * body, top, .3), (side // UP, side // UP))


def cactus():
    """The fig cactus of the farm, full and picked: then its figs are small green buds again."""
    rgb, seen = read('farm/cactus-ripe')
    lab = lab_of(rgb)
    fig = soft(smooth(2, 7, lab[..., 1]) * (seen > .3), 2)[..., None]
    buds = rgb * (1 - fig) + rgb_of(lab[..., 0] * .95 + 14, -9, 13) * fig
    side = seen.shape[0]
    left = (side - seen.shape[1]) // 2
    frame = lambda one: np.pad(one, [(0, 0), (left, side - seen.shape[1] - left)] + [(0, 0)] * (one.ndim - 2))
    for name, colours in (('desert-bush-2', rgb), ('desert-bush-empty-2', buds)): write(name, frame(colours), frame(seen), (192, 192))


if __name__ == '__main__':
    with ThreadPoolExecutor(6) as many:
        for done in [*many.map(thing, THINGS), *many.map(bush, [name + state for name in BUSHES for state in ('', '-empty')]), *many.map(guardian, [f'guardian-{state}' for state in ('asleep', 'stirring', 'awake')]), many.submit(cactus).result()]: pass
