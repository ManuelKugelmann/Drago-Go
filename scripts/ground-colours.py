"""Takes the candy out of pictures of ours that are too vivid: shapes and light stay, only the colour becomes calmer.

  python scripts/ground-colours.py   changes the pictures below in public/art/ in place

It notes in scripts/ground-colours.json what it wrote, so a picture is never made calmer twice. After another script has made one
of them anew (cut-kit, cut-things, cut-trees, paint-meeting, draw-toys), run this one again.
Colours are handled as OKLab. limit: colourfulness above it is pressed together by `press`; scale: all of it; turn: degrees of hue, above 0
from red towards yellow and green; light: factor; only: (hue, degrees to each side), the rest of the picture stays as it is.
A list of such: one after the other. lines: how wide a painted line may be, share of the picture; black ones become a deep tone of what lies beside them.
shine: how much of a bright spot goes; cream: how far white turns to ivory.
"""
import hashlib, json
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from tone import own_lines, to_lab, to_rgb

ART, NOTES = Path(__file__).parent.parent / 'public' / 'art', Path(__file__).with_suffix('.json')
RED, GREEN = (22, 38), (128, 42)
THIN = 0.016  # of `lines`
IVORY = np.array([0.95, 0.004, 0.03])
GOLD = dict(limit=0.092, press=0.2, light=1.003)  # writing stands on it: not darker than before
SAND = dict(limit=0.095, press=0.35)
MOSS = dict(limit=0.072, press=0.2, light=0.97)  # what is right
CRYSTAL = dict(limit=0.075, press=0.35, light=0.94, lines=THIN)
LEAVES = dict(only=GREEN, limit=0.088, press=0.25, light=0.92, lines=THIN)
meadow = lambda light, turn=0, limit=0.092: [dict(only=GREEN, limit=limit, press=0.32, turn=turn, light=light, lines=THIN), dict(limit=0.115, press=0.3)]  # the green of the title picture; blossoms and berries calmer, too
GARDEN = dict(limit=0.088, press=0.3, light=0.96, lines=0.022)  # every look keeps its own colour
in_garden = lambda which: {f'garden/things/{one.stem}' for one in (ART / 'garden/things').glob(f'{which}.webp')}
PICTURES = {
    'things/berry': dict(limit=0.138, press=0.25, shine=0.5),
    'things/pot': dict(only=(5, 24), limit=0.13, press=0.3, turn=18, light=0.93),
    'kit/heart': dict(limit=0.13, press=0.2, shine=0.7),
    'kit/dial': dict(cream=1),
    'things/toy-ball': dict(limit=0.12, press=0.25, shine=0.7),
    'things/toy-ember': dict(limit=0.135, press=0.3),
    'things/toy-slice': dict(limit=0.132, press=0.3, shine=0.5),
    **dict.fromkeys([f'kit/gem-{name}' for name in ('0', '1', '2', 'pick', 'good')], dict(limit=0.08, press=0.35, shine=0.5, cream=0.5)),
    'adventure/snow-bush': dict(only=RED, limit=0.15, press=0.3, light=0.9, lines=THIN),
    'encounter/berry-bush': [dict(only=RED, limit=0.15, press=0.3, light=0.95), LEAVES],
    **dict.fromkeys(('encounter/bush', 'encounter/grass'), dict(limit=0.075, press=0.3, light=0.87)),  # they stand in dark woods, too
    'encounter/flowers': [dict(only=GREEN, limit=0.08, press=0.2, light=0.86), dict(limit=0.12, press=0.3, light=0.96)],
    'encounter/reeds': dict(only=GREEN, limit=0.085, press=0.2, light=0.9),
    **dict.fromkeys(('adventure/cave-crystal-blue', 'adventure/cave-crystal-violet', 'adventure/secret-crystal', 'things/crystal-cave', *[f'things/crystal-{n}' for n in (1, 2, 3, 4, 5)]), CRYSTAL),
    'things/plank': dict(limit=0.062, press=0.2, light=0.82, lines=THIN),
    'things/gate': dict(limit=0.095, press=0.3, light=0.94, lines=THIN),
    **dict.fromkeys([f'adventure/{name}' for name in ('desert-palm', 'desert-bush', 'desert-bush-empty', 'cave-bush', 'cave-bush-empty',
                                                      'secret-bed', 'spot-leaf-tangle')], LEAVES),
    **dict.fromkeys([f'adventure/{name}' for name in ('boulder', 'cave-exit-closed', 'cave-exit-open', 'cave-stalagmite', 'chest-closed', 'chest-open', 'gate-closed', 'gate-open',
                                                      'snow-bush-empty', 'snow-fir', 'snow-rock', 'spot-gap', 'spot-stepping-stones')], dict(lines=THIN)),
    **dict.fromkeys(('adventure/spot-ice-block', 'adventure/spot-ice-floe'), dict(limit=0.05, press=0.3, lines=THIN)),
    **dict.fromkeys([f'sprites/tree-{name}' for name in ('oak', 'linden', 'apple', 'poplar', 'fir', 'spruce')], dict(only=GREEN, limit=0.092, press=0.3, light=0.93, lines=THIN)),
    **dict.fromkeys(('sprites/bush', 'sprites/berry-bush', 'sprites/flowers'), meadow(0.83, 4, 0.08)),
    **dict.fromkeys(('sprites/bush-low', 'sprites/bush-flower', 'sprites/grass'), meadow(0.88, 0, 0.082)),
    **dict.fromkeys([f'sprites/{name}' for name in ('grass-tall', 'grass-seed', 'reeds', 'fir-tier-1', 'fir-tier-2', 'fir-tier-3', 'fir-tier-4')], meadow(0.97, -5)),
    **dict.fromkeys(('sprites/clover', 'sprites/fern', 'sprites/flowers-poppy', 'sprites/flowers-blue'), meadow(1.0, -9)),
    **dict.fromkeys(('adventure/ground-island-floor', 'adventure/ground-forest-floor'), dict(limit=0.1, press=0.25, light=0.96)),
    'adventure/ground-desert-low': dict(limit=0.105, press=0.25, light=0.95),
    'adventure/ground-desert-wall': dict(limit=0.075, press=0.3, light=1.02),
    'adventure/ground-desert-water': dict(limit=0.065, press=0.3, light=0.95),
    **dict.fromkeys(('kit/brick-pick', 'kit/pebble-pick'), GOLD),
    **dict.fromkeys(('kit/brick-good', 'kit/pebble-good', 'kit/sign-good'), dict(MOSS, turn=-9)),
    **dict.fromkeys(('kit/brick', 'kit/brick-dim'), dict(turn=28, scale=0.8)),  # sandstone, not pink
    **{name: GARDEN for name in in_garden('*') - in_garden('*bush-*') - in_garden('flowers-*') - in_garden('tree-*') - in_garden('reeds-*')},
    **{name: LEAVES for name in in_garden('*bush-*') | in_garden('flowers-*') | in_garden('tree-*') | in_garden('reeds-*')},
    'garden/things/tree-autumn': dict(limit=0.095, press=0.3, light=0.95, lines=THIN),
    **dict.fromkeys(('encounter-desert', 'encounter/sand', 'encounter/rock-sand'), SAND),
}

# The same thing in two files: large for places seen close up, small for the map's sheet. Whoever changes one changes the other; a pair that is too far apart is named at the end.
TWINS = [('encounter/bush', 'sprites/bush-low'), ('encounter/bush', 'sprites/bush'), ('encounter/grass', 'sprites/grass'), ('encounter/reeds', 'sprites/reeds'), ('encounter/rock', 'sprites/rock'),
         ('encounter/flowers', 'sprites/flowers'), ('encounter/berry-bush', 'sprites/berry-bush'), ('encounter/berry-bush', 'adventure/berry-bush'), ('encounter/rock-fire', 'book/fire'),
         ('garden/things/tree-green', 'sprites/tree-oak'), ('garden/things/tree-blossom', 'sprites/tree-blossom'), ('garden/things/bush-pink', 'sprites/bush-flower')]


def tone_of(name):
    """-> lightness and colourfulness in the middle"""
    values = np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA'), np.float64) / 255
    lab = to_lab(values[..., :3])[values[..., 3] > 0.6]
    return np.median(np.column_stack([lab[:, 0], np.hypot(lab[:, 1], lab[:, 2])]), axis=0)


def calmer(picture, limit=1.0, press=1.0, scale=1.0, turn=0, light=1.0, only=None, lines=0, shine=0, cream=0):
    values = np.asarray(picture.convert('RGBA'), np.float64) / 255
    lab = to_lab(values[..., :3])
    if lines: lab = own_lines(lab, values[..., 3], lines)
    if shine:
        held, wide = values[..., 3] + 1e-4, 0.07 * max(values.shape[:2])
        around = ndi.gaussian_filter(lab * held[..., None], (wide, wide, 0)) / ndi.gaussian_filter(held, wide)[..., None]
        spot = np.clip((lab[..., 0] - around[..., 0] - 0.05) / 0.12, 0, 1)[..., None]
        lab += (around + [0.05, 0, 0] - lab) * spot * shine
    if cream: lab += (IVORY - lab) * (cream * np.clip((lab[..., 0] - 0.88) / 0.08, 0, 1))[..., None]
    much, hue = np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    share = np.ones_like(much)
    if only: share = np.clip((only[1] - np.abs((hue - only[0] + 180) % 360 - 180)) / 12 + 0.5, 0, 1)
    less = much * scale
    less = np.where(less > limit, limit + (less - limit) * press, less)
    less = much + (less - much) * share
    hue = np.radians(hue + turn * share)
    bright = lab[..., 0] * (1 + (light - 1) * share * np.clip(much / 0.06, 0, 1))
    rgb = to_rgb(np.stack([bright, less * np.cos(hue), less * np.sin(hue)], -1))
    return Image.fromarray((np.clip(np.dstack([rgb, values[..., 3]]), 0, 1) * 255 + 0.5).astype(np.uint8))


def job(name):
    """-> what is noted about it, and whether it was made anew"""
    file, how = ART / f'{name}.webp', PICTURES[name]
    picture = done = Image.open(file)
    for one in how if isinstance(how, list) else [how]: done = calmer(done, **one)
    (done if 'A' in picture.getbands() else done.convert('RGB')).save(file, quality=88, method=6)
    return name, hashlib.sha1(file.read_bytes()).hexdigest()


if __name__ == '__main__':
    notes = json.loads(NOTES.read_text()) if NOTES.exists() else {}
    names = [name for name in PICTURES if notes.get(name) != hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest()]
    with Pool(4) as pool: notes.update(pool.map(job, names, chunksize=1))
    print(*names, sep='\n')
    NOTES.write_text(json.dumps(notes, indent=1) + '\n')
    for pair in TWINS:
        light, colour = np.abs(tone_of(pair[0]) - tone_of(pair[1]))
        if light > 0.06 or colour > 0.02: print(f'{pair[0]} and {pair[1]}: lightness {light:.2f}, colour {colour:.3f} apart')
