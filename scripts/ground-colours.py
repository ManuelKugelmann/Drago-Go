"""Takes the candy out of pictures of ours that are too vivid: shapes and light stay, only the colour becomes calmer.

  python scripts/ground-colours.py   changes the pictures below in public/art/ in place

It notes in scripts/ground-colours.json what it wrote, so a picture is never made calmer twice. After another script has made one
of them anew (cut-kit, cut-things, cut-trees, paint-meeting, draw-toys), run this one again.
Colours are handled as OKLab. limit: colourfulness above it is pressed together by `press`; scale: all of it; turn: degrees of hue, above 0
from red towards yellow and green; light: factor; only: (hue, degrees to each side), the rest of the picture stays as it is.
"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image

ART, NOTES = Path(__file__).parent.parent / 'public' / 'art', Path(__file__).with_suffix('.json')
RED, PINK = (22, 38), (350, 45)
BLOSSOM = dict(only=PINK, scale=0.62, light=1.07)
GOLD = dict(limit=0.092, press=0.2, light=1.003)  # writing stands on it: not darker than before
SAND = dict(limit=0.095, press=0.35)
MOSS = dict(limit=0.072, press=0.2, light=0.97)  # what is right
PICTURES = {
    'things/berry': dict(limit=0.145, press=0.3, turn=20, light=0.92),
    'things/pot': dict(only=(5, 24), limit=0.13, press=0.3, turn=18, light=0.93),
    'kit/heart': dict(limit=0.145, press=0.25, turn=12, light=0.95),
    'adventure/snow-bush': dict(only=RED, limit=0.15, press=0.3, light=0.9),
    'encounter/berry-bush': dict(only=RED, limit=0.15, press=0.3, light=0.95),
    **dict.fromkeys(('encounter/bush', 'encounter/grass'), dict(limit=0.075, press=0.3, light=0.87)),  # they stand in dark woods, too
    'sprites/tree-top-blossom': BLOSSOM,
    **dict.fromkeys(('kit/main', 'kit/key-pick', 'kit/brick-pick', 'kit/pebble-pick'), GOLD),
    **dict.fromkeys(('kit/main-good', 'kit/key-good'), dict(MOSS, turn=-24)),
    **dict.fromkeys(('kit/brick-good', 'kit/pebble-good', 'kit/sign-good'), dict(MOSS, turn=-9)),
    **dict.fromkeys(('kit/brick', 'kit/brick-dim'), dict(turn=28, scale=0.8)),  # sandstone, not pink
    **dict.fromkeys(('encounter-desert', 'encounter/sand', 'encounter/rock-sand'), SAND),
}

TO_LMS = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
TO_LAB = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
linear = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
encoded = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)


def calmer(picture, limit=1.0, press=1.0, scale=1.0, turn=0, light=1.0, only=None):
    values = np.asarray(picture.convert('RGBA'), np.float64) / 255
    lab = np.cbrt(linear(values[..., :3]) @ TO_LMS.T) @ TO_LAB.T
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


if __name__ == '__main__':
    notes = json.loads(NOTES.read_text()) if NOTES.exists() else {}
    for name, how in PICTURES.items():
        file = ART / f'{name}.webp'
        if notes.get(name) == hashlib.sha1(file.read_bytes()).hexdigest(): continue
        picture = Image.open(file)
        done = calmer(picture, **how)
        (done if 'A' in picture.getbands() else done.convert('RGB')).save(file, quality=88, method=6)
        notes[name] = hashlib.sha1(file.read_bytes()).hexdigest()
        print(name)
    NOTES.write_text(json.dumps(notes, indent=1) + '\n')
