"""Takes the candy out of pictures of ours that are too vivid: shapes and light stay, only the colour becomes calmer.

  python scripts/ground-colours.py   changes the pictures below in public/art/ in place

It notes in scripts/ground-colours.json what it wrote, so a picture is never made calmer twice. After another script has made one
of them anew (cut-kit, cut-things, cut-trees, paint-meeting, draw-toys), run this one again.
Colours are handled as OKLab. limit: colourfulness above it is pressed together by `press`; scale: all of it; turn: degrees of hue, above 0
from red towards yellow and green; light: factor; only: (hue, degrees to each side), the rest of the picture stays as it is.
A list of such: one after the other. lines: how wide a painted line may be, share of the picture; black ones become a deep tone of what lies beside them.
"""
import hashlib, json
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ART, NOTES = Path(__file__).parent.parent / 'public' / 'art', Path(__file__).with_suffix('.json')
RED, PINK, GREEN = (22, 38), (350, 45), (128, 42)
THIN = 0.016  # of `lines`
BLOSSOM = dict(only=PINK, scale=0.62, light=1.07)
GOLD = dict(limit=0.092, press=0.2, light=1.003)  # writing stands on it: not darker than before
SAND = dict(limit=0.095, press=0.35)
MOSS = dict(limit=0.072, press=0.2, light=0.97)  # what is right
CRYSTAL = dict(limit=0.075, press=0.35, light=0.94, lines=THIN)
LEAVES = dict(only=GREEN, limit=0.088, press=0.25, light=0.92, lines=THIN)
GARDEN = dict(limit=0.088, press=0.3, light=0.96, lines=0.022)  # every look keeps its own colour
in_garden = lambda which: {f'garden/things/{one.stem}' for one in (ART / 'garden/things').glob(f'{which}.webp')}
PICTURES = {
    'things/berry': dict(limit=0.145, press=0.3, turn=20, light=0.92),
    'things/pot': dict(only=(5, 24), limit=0.13, press=0.3, turn=18, light=0.93),
    'kit/heart': dict(limit=0.145, press=0.25, turn=12, light=0.95),
    'adventure/berry-bush': [dict(only=RED, limit=0.15, press=0.3, light=0.95), LEAVES],
    'adventure/snow-bush': dict(only=RED, limit=0.15, press=0.3, light=0.9, lines=THIN),
    'encounter/berry-bush': [dict(only=RED, limit=0.15, press=0.3, light=0.95), LEAVES],
    **dict.fromkeys(('encounter/bush', 'encounter/grass'), dict(limit=0.075, press=0.3, light=0.87)),  # they stand in dark woods, too
    'encounter/flowers': [dict(only=GREEN, limit=0.08, press=0.2, light=0.86), dict(limit=0.12, press=0.3, light=0.96)],
    'encounter/reeds': dict(only=GREEN, limit=0.085, press=0.2, light=0.9),
    'sprites/tree-top-blossom': BLOSSOM,
    **dict.fromkeys(('adventure/cave-crystal-blue', 'adventure/cave-crystal-violet', 'adventure/secret-crystal', 'adventure/place-crystal', 'things/crystal-cave', *[f'things/crystal-{n}' for n in (1, 2, 3, 4, 5)]), CRYSTAL),
    'things/plank': dict(limit=0.062, press=0.2, light=0.82, lines=THIN),
    'things/gate': dict(limit=0.095, press=0.3, light=0.94, lines=THIN),
    **dict.fromkeys([f'adventure/{name}' for name in ('berry-bush-empty', 'desert-palm', 'desert-bush', 'desert-bush-empty', 'cave-bush', 'cave-bush-empty',
                                                      'place-desert', 'place-forest', 'place-island', 'place-summit', 'secret-bed', 'spot-leaf-tangle')], LEAVES),
    **dict.fromkeys([f'adventure/{name}' for name in ('boulder', 'cave-exit-closed', 'cave-exit-open', 'cave-stalagmite', 'chest-closed', 'chest-open', 'gate-closed', 'gate-open',
                                                      'snow-bush-empty', 'snow-fir', 'snow-rock', 'spot-gap', 'spot-stepping-stones', 'place-snow')], dict(lines=THIN)),
    **dict.fromkeys(('adventure/spot-ice-block', 'adventure/spot-ice-floe'), dict(limit=0.05, press=0.3, lines=THIN)),
    **dict.fromkeys([f'sprites/tree-{name}' for name in ('oak', 'linden', 'apple', 'poplar', 'fir', 'spruce')], dict(only=GREEN, limit=0.092, press=0.3, light=0.93, lines=THIN)),
    **dict.fromkeys(('adventure/ground-island-floor', 'adventure/ground-forest-floor'), dict(limit=0.1, press=0.25, light=0.96)),
    'adventure/ground-desert-low': dict(limit=0.105, press=0.25, light=0.95),
    'adventure/ground-desert-wall': dict(limit=0.075, press=0.3, light=1.02),
    'adventure/ground-desert-water': dict(limit=0.065, press=0.3, light=0.95),
    'adventure/ground-sky-low': dict(scale=0.6),
    'adventure/ground-sky-water': dict(scale=0.7),
    'adventure/sky-tree': dict(scale=0.7),
    **dict.fromkeys(('kit/main', 'kit/key-pick', 'kit/brick-pick', 'kit/pebble-pick'), GOLD),
    **dict.fromkeys(('kit/main-good', 'kit/key-good'), dict(MOSS, turn=-24)),
    **dict.fromkeys(('kit/brick-good', 'kit/pebble-good', 'kit/sign-good'), dict(MOSS, turn=-9)),
    **dict.fromkeys(('kit/brick', 'kit/brick-dim'), dict(turn=28, scale=0.8)),  # sandstone, not pink
    **{name: GARDEN for name in in_garden('*') - in_garden('*bush-*') - in_garden('flowers-*') - in_garden('tree-*') - in_garden('reeds-*')},
    **{name: LEAVES for name in in_garden('*bush-*') | in_garden('flowers-*') | in_garden('tree-*') | in_garden('reeds-*')},
    'garden/things/tree-autumn': dict(limit=0.095, press=0.3, light=0.95, lines=THIN),
    **dict.fromkeys(('encounter-desert', 'encounter/sand', 'encounter/rock-sand'), SAND),
}

TO_LMS = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
TO_LAB = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
linear = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
encoded = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)


def own_lines(lab, seen, wide):
    """Thin black lines take on the colour of what lies beside them, only deeper."""
    size = max(3, round(wide * max(lab.shape[:2])))
    bright = np.where(seen > 0.5, lab[..., 0], 0)
    line = np.clip((ndi.grey_closing(bright, footprint=np.hypot(*np.mgrid[-size:size + 1, -size:size + 1]) <= size) - bright - 0.06) / 0.1, 0, 1)
    line = np.maximum(line, np.clip((size * 0.7 - ndi.distance_transform_edt(seen > 0.5)) / 1.5, 0, 1)) * np.clip((0.42 - lab[..., 0]) / 0.1, 0, 1)
    held = (seen * (1 - line))[..., None] + 1e-4
    beside = ndi.gaussian_filter(lab * held, (size, size, 0)) / ndi.gaussian_filter(held, (size, size, 0))
    deep = beside * [0.6, 0.85, 0.85]
    deep[..., 0] = np.maximum(deep[..., 0], lab[..., 0])
    return lab + (deep - lab) * line[..., None]


def calmer(picture, limit=1.0, press=1.0, scale=1.0, turn=0, light=1.0, only=None, lines=0):
    values = np.asarray(picture.convert('RGBA'), np.float64) / 255
    lab = np.cbrt(linear(values[..., :3]) @ TO_LMS.T) @ TO_LAB.T
    if lines: lab = own_lines(lab, values[..., 3], lines)
    much, hue = np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    share = np.ones_like(much)
    if only: share = np.clip((only[1] - np.abs((hue - only[0] + 180) % 360 - 180)) / 12 + 0.5, 0, 1)
    less = much * scale
    less = np.where(less > limit, limit + (less - limit) * press, less)
    less = much + (less - much) * share
    hue = np.radians(hue + turn * share)
    bright = lab[..., 0] * (1 + (light - 1) * share * np.clip(much / 0.06, 0, 1))
    rgb = encoded((np.stack([bright, less * np.cos(hue), less * np.sin(hue)], -1) @ np.linalg.inv(TO_LAB).T) ** 3 @ np.linalg.inv(TO_LMS).T)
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
