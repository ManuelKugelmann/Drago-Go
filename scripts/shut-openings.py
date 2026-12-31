"""What shuts the openings of the main cavern until they are cleared: for each one a fall of rock of its own, painted in the light of its place, no two alike and none of them a neat pile.

  python scripts/shut-openings.py prep <folder> [<opening> ...]   the stones are thrown by chance (each opening has its number) and drawn roughly into the painting: guides, their outlines, jobs.json
  python scripts/shut-openings.py out <folder> [<opening>=<seed> ...]   cuts the painted ones out <folder>/out-<opening>-<seed>.png, seed 1 where none is said -> public/art/base/shut-<opening>.webp, src/data/heapStones.js

The outlines are known because the guide was drawn from them: that is how the stones lie at their own depth and are cleared away one by one (src/base/hollow/heap.js).
Painted with FLUX.2 klein 4B (Apache 2.0) on our own computer. Afterwards: light-heaps.py. To be run again when the painting there is another one (join-wings.py)."""
import json, re, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent; ART = ROOT / 'public/art'; U, T = 2400, 1024  # px of a painting's height; px of a tile
WIDER, HIGHER, GROUND = 1.24, 1.3, .925  # as heapBox() of src/base/hollow/relief.js and heap.js: how much larger than its opening the picture is, and where in it the ground is
AROUND, WIDEST = 1.62, 576  # so much more than the picture is in the tile; px of a picture
LINE, DRAWN, EVEN = 9, .6, 4  # a line is at least so much darker than what lies beside it, of 255; along so much of a border there has to be one; px that smooth a border
HEAPS = (ROOT / 'src/data/heaps.js').read_text(encoding='utf-8')
LEDGE = float(re.search(r'LEDGE = ([\d.]+)', HEAPS)[1])
# id: its number for the dice, how many stones one beside the other, the colour of the rock (None: as it is around the opening) and what is said of it;
# LARGER: near stones that were painted into one with those behind them when they were as small as elsewhere
LARGER = {'cave-desert': 1.55, 'cave-ice': 1.5, 'cave-mountain': 1.5}
PLACES = {
    'cave-fire': (11, 4.4, (98, 80, 74), 'dark brown and charcoal boulders, a faint warm glow from below in a few of the gaps'),
    'cave-desert': (5, 3.6, (206, 164, 112), 'sand coloured boulders, some sand has run down between them, one dry tuft of grass'),
    'cave-forest': (23, 3.9, (124, 130, 112), 'grey green boulders with cushions of moss, ferns and a few thin roots between them'),
    'cave-water': (8, 4.1, (96, 116, 122), 'wet blue grey boulders with dark moss, thin trickles of water between them'),
    'cave-mountain': (31, 3.4, (150, 148, 152), 'pale grey boulders with sharp worn edges, a little moss'),
    'cave-ice': (14, 4.2, (176, 200, 216), 'pale blue grey boulders with a cover of frost and a few snow caps'),
    'nook': (3, 2.7, None, 'grey boulders with moss and ivy'), 'play': (17, 2.6, None, 'warm grey boulders with moss and small white flowers'), 'gate': (29, 2.4, None, 'grey boulders held by old roots, moss and heather'),
    'sea': (37, 2.6, None, 'warm grey boulders with a little moss'), 'station': (41, 2.9, None, 'blue grey boulders with a little moss'), 'world': (43, 4.3, (168, 144, 96), 'large ochre and grey boulders with moss and hanging roots'),
    'nest2': (47, 3.6, None, 'grey boulders with ferns between them'), 'nest3': (53, 3.1, None, 'grey boulders with thick moss'), 'nest4': (59, 3.8, None, 'blue grey boulders with ivy'), 'nest5': (61, 3.3, None, 'grey green boulders with a little moss'),
}
PROMPT = ('Finish this hand-painted picture of the wall inside a large cave. In its middle lies a fall of rock that is only roughly put in: paint it properly as {what}. Every boulder stays at exactly the same place, '
          'with the same outline and in the same size; between them are narrow dark gaps. The light comes softly from above left, every boulder has a lighter upper face and a darker lower one. They are of the same rock as the wall around. '
          'All else stays exactly as it is: the same rocks, openings, plants, boards, places, sizes, colours and light. Worn limestone in calm shapes with thin dark contour lines, every surface in two or three calm tones with crisp brush '
          'edges, muted natural colours. No people, no animals, no text, no letters, no frame.')
DOORS = json.loads(re.search(r'HOLLOW = (\{.*\});', (ROOT / 'src/data/hollow.js').read_text(encoding='utf-8'), re.S)[1])['doors']


def painting():
    out = Image.new('RGBA', (2 * U, U), (5, 5, 7, 255))
    for name, left in (('home-left', 0), ('home-right', round(1.47727 * U)), ('home', U // 2)): out.alpha_composite(Image.open(ART / f'deep/{name}.webp').convert('RGBA'), (left, 0))
    return out.convert('RGB')


def frame(name):
    """Where the picture of the stones lies in the painting: left, top, width, height in px; and the opening in it, shares of its width."""
    left, top, right, bottom = [(v + .5 * (i % 2 == 0)) * U for i, v in enumerate(DOORS[name]['box'])]
    row = re.search(rf"(?<![\w-])'?{name}'?: \{{([^}}]*out:[^}}]*)\}}", HEAPS); row = row[1] if row else ''; own = lambda key, other: float(found[1]) if (found := re.search(rf'{key}: (-?[\d.]+)', row)) else other
    out = own('out', LEDGE) * U; wide, high = (right - left) * WIDER, (bottom - top + max(0, out)) * HIGHER; x = (left + right) / 2 - wide / 2; first, last = (own('from', None), own('to', None))
    return x, bottom + out - high * GROUND, wide, high, ((left if first is None else (first + .5) * U) - x) / wide, ((right if last is None else (last + .5) * U) - x) / wide


def tile_of(name):
    x, y, wide, high = frame(name)[:4]; side = max(wide, high) * AROUND; return min(max(0, x + wide / 2 - side / 2), 2 * U - side), min(max(0, y + high / 2 - side / 2), U - side), side


def thrown(name):
    """The stones of an opening as a picture of numbers, px of the tile: 0 a gap, else the number of a stone; how many of them lie behind the arch; and where in the tile that picture lies."""
    dice = np.random.default_rng(PLACES[name][0]); x, y, wide, high, first, last = frame(name); left, top, side = tile_of(name); k = T / side; w, h = round(wide * k), round(high * k); size = w / PLACES[name][1]
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32); shapes, free = [], np.ones((h, w), bool)

    def boulder(a, b, r):
        """Angular, five to seven corners, lying more than standing."""
        corners = dice.integers(5, 8); turns = np.sort((np.arange(corners) + dice.uniform(-.32, .32, corners)) / corners * 2 * np.pi) + dice.uniform(0, 6); far = r * dice.uniform(.88, 1.16, corners); lean = dice.uniform(-.5, .5)
        x1, y1 = np.cos(turns) * far * dice.uniform(1.1, 1.5), np.sin(turns) * far * .94; one = np.zeros((h, w), np.uint8)
        cv2.fillPoly(one, [np.stack([a + x1 * np.cos(lean) - y1 * np.sin(lean), b + x1 * np.sin(lean) + y1 * np.cos(lean)], -1).round().astype(np.int32)], 1); return ndi.gaussian_filter(one.astype(np.float32), max(1, r * .09)) > .5

    for _ in range(200):  # the largest hole that is left gets the next one, larger or smaller than it
        room = ndi.distance_transform_edt(np.pad(free, 1, constant_values=True))[1:-1, 1:-1]; room[~free] = 0; most = room.max()
        if most < size * .1: break
        spots = np.argwhere(room > most * .8); b, a = spots[dice.integers(len(spots))]; one = boulder(a, b, min(size * dice.choice([.42, .62, .8]), max(size * .17, most * dice.uniform(1.1, 1.5)))); shapes.append((b, one)); free &= ~one
    shapes.sort(key=lambda one: one[0] + dice.uniform(-.12, .12) * h)  # the uppermost lies farthest back and is cleared away first
    stones = np.zeros((h, w), np.int32); seeds = shapes; edge = max(2, round(size * .022))
    for i, (_, one) in enumerate(shapes): stones[ndi.binary_dilation(one, iterations=edge)] = 0; stones[one] = i + 1
    for i, (_, one) in enumerate(shapes):
        left_over = stones == i + 1
        if left_over.sum() < max(one.sum() * .22, size * size * .02): stones[left_over] = 0
    many, ground, at = len(seeds), h * GROUND, first + .015
    while at < last - .05:  # the near ones on the ledge, in uneven groups
        broad = dice.choice([.09, .14, .2, .25], p=[.25, .3, .25, .2]) * LARGER.get(name, 1) * (last - first) * w; tall = broad * dice.uniform(.62, .86); a, b = at * w + broad / 2, ground - tall * .5 + dice.uniform(-.012, .05) * h
        turn = np.arctan2(ys - b, xs - a); edge = 1 + .07 * np.cos(3 * turn + dice.uniform(0, 6)) + .05 * np.cos(5 * turn + dice.uniform(0, 6)); many += 1
        stones[np.hypot((xs - a) / broad * 2, (ys - b) / tall * 2) < edge] = many; at += broad / w * dice.uniform(.8, 1.12) + (dice.uniform(.05, .2) if dice.uniform() < .3 else 0)
    return stones, len(seeds), (round((x - left) * k), round((y - top) * k)), dice


def rough(tile, name):
    stones, _, (x, y), dice = thrown(name); h, w = stones.shape; there = np.asarray(tile).astype(np.float32).copy(); part = there[max(0, y):y + h, max(0, x):x + w]; cut = stones[max(0, -y):max(0, -y) + part.shape[0], max(0, -x):max(0, -x) + part.shape[1]]
    around = part[part.max(-1) > 70]; colour = np.array(PLACES[name][2] or np.median(around, 0), np.float32); part[ndi.binary_dilation(cut > 0, iterations=9)] = (24, 22, 24)
    for i in np.unique(cut[cut > 0]):
        one = cut == i; ys, xs = np.where(one); cy, cx = ys.mean(), xs.mean(); r = np.sqrt(one.sum() / np.pi); a, b = dice.uniform(-.5, .1), dice.uniform(.2, .8); own = colour * dice.uniform(.86, 1.1)
        light = np.where((ys - cy) < a * (xs - cx) - .18 * r, 1.2, np.where((xs - cx) > b * r, .68, .92)); part[ys, xs] = np.clip(own[None] * light[:, None], 0, 255)
        part[one & ~ndi.binary_erosion(one, iterations=2)] = (38, 34, 34)
    return Image.fromarray(there.clip(0, 255).astype(np.uint8))


def prep(folder, names):
    folder.mkdir(parents=True, exist_ok=True); whole, jobs = painting(), []
    for name in names:
        left, top, side = tile_of(name); tile = whole.resize((T, T), Image.LANCZOS, box=(left, top, left + side, top + side)); rough(tile, name).save(folder / f'in-{name}.png')
        jobs.append(dict(out=str(folder / f'out-{name}-1.png'), seed=1, width=T, height=T, images=[str(folder / f'in-{name}.png')], prompt=PROMPT.format(what=PLACES[name][3])))
    (folder / 'jobs.json').write_text(json.dumps(jobs, indent=1), encoding='utf-8')


def painted(folder, name, seed):
    """The stones as they were painted, cut out of the tile, as large as the picture of thrown()."""
    stones, _, (x, y), _ = thrown(name); h, w = stones.shape; tile = np.asarray(Image.open(folder / f'out-{name}-{seed}.png').convert('RGB')); pad = max(0, -x, -y, x + w - T, y + h - T)
    return np.pad(tile, ((pad, pad), (pad, pad), (0, 0)), mode='edge')[y + pad:y + pad + h, x + pad:x + pad + w]


def settled(stones, many, picture):
    """Where the painted stones really are: from the middle of each guide outwards to the thin dark lines; two between which no line was painted are one. -> picture of numbers without gaps, {number: whether it is a near one}"""
    grey = cv2.GaussianBlur(cv2.cvtColor(picture, cv2.COLOR_RGB2GRAY), (0, 0), 1).astype(np.float32); lines = np.maximum(cv2.morphologyEx(grey, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))), (46 - grey) * 1.2).clip(0, 60)
    seeds = np.zeros_like(stones); sizes = {}
    for i in np.unique(stones[stones > 0]):
        inner = ndi.distance_transform_edt(stones == i); seeds[inner > inner.max() * .45] = i; sizes[i] = (stones == i).sum()
    owner = ndi.watershed_ift(lines.astype(np.uint8), seeds.astype(np.int16)).astype(np.int32); near = {i: i > many for i in sizes}
    while True:  # the pair with the weakest line between them, until every border is a line
        pairs = {}
        for one, other, line in ((owner[:, :-1], owner[:, 1:], np.maximum(lines[:, :-1], lines[:, 1:])), (owner[:-1], owner[1:], np.maximum(lines[:-1], lines[1:]))):
            at = one != other; low, high = np.minimum(one[at], other[at]), np.maximum(one[at], other[at]); key = low.astype(np.int64) * 1000 + high
            for k in np.unique(key): pairs.setdefault(k, []).append(line[at][key == k])
        weak = [(np.mean(np.concatenate(v) > LINE), k) for k, v in pairs.items() if sum(map(len, v)) > 14]; worst, k = min(weak, default=(1, 0))
        if worst > DRAWN: break
        a, b = sorted((k // 1000, k % 1000), key=lambda i: sizes[i]); owner[owner == a] = b; sizes[b] += sizes.pop(a); near.pop(a)
    ids = sorted(near); return np.array(ids)[np.argmax([ndi.gaussian_filter((owner == i).astype(np.float32), EVEN) for i in ids], 0)], near


def outlines(name, picture):
    """Every stone, the farthest first; the near ones in no order. -> [(near, group, [x, y, ...] in thousandths)]"""
    stones, many, _, dice = thrown(name); h, w = stones.shape; first, last = frame(name)[4:]; owner, close = settled(stones, many, picture); rows = []
    for i in sorted(close):
        line = max(cv2.findContours(cv2.dilate((owner == i).astype(np.uint8), np.ones((3, 3), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
        line = cv2.approxPolyDP(line, w * .007, True)[:, 0]; at = (np.where(owner == i)[1].mean() / w - first) / (last - first); near = close[i]
        rows.append([near, at, [round(float(v)) for x, y in line for v in (x / w * 1000, y / h * 1000)]])
    ahead = [row for row in rows if row[0]]; single = lambda side: min(ahead, key=lambda row: abs(row[1] - side), default=None)  # one stands at each side when the way is free
    sides = {id(single(.12)): 'left', id(single(.88)): 'right'}; dice.shuffle(ahead); return [(near, sides.get(id(row)), line) for row in [row for row in rows if not row[0]] + ahead for near, _, line in [row]]


def out(folder, seeds):
    text = []
    for name in PLACES:
        wide, high = frame(name)[2:4]; picture = painted(folder, name, seeds.get(name, 1)); across = min(WIDEST, round(wide))
        Image.fromarray(picture).resize((across, round(across * high / wide)), Image.LANCZOS).save(ART / f'base/shut-{name}.webp', quality=80, method=6)
        rows = [f"        {{ front: {str(near).lower()}{f', group: {chr(39)}{group}{chr(39)}' if group else ''}, outline: {line} }}," for near, group, line in outlines(name, picture)]
        text.append(f"    {name if name.isidentifier() else chr(39) + name + chr(39)}: [\n" + '\n'.join(rows) + '\n    ],')
        print(name, len(rows), 'stones', (ART / f'base/shut-{name}.webp').stat().st_size // 1024, 'KB')
    (ROOT / 'src/data/heapStones.js').write_text('''// Made by scripts/shut-openings.py: the stones that shut each opening of the main cavern (public/art/base/shut-<opening>.webp), from the farthest to the nearest, which is the order in which they are cleared away.
// front: it lies on the ledge before the opening, the others behind the arch. outline: x, y, x, y ... in thousandths of the picture. group: those of one group also lie alone, at the feet of an open arch.
export const STONES = {
''' + '\n'.join(text) + '\n};\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    what, folder, *rest = sys.argv[1:]
    if what == 'prep': prep(Path(folder), rest or list(PLACES))
    else: out(Path(folder), dict(one.split('=') for one in rest))
