"""Well and berry tub of the town in the light of its painted square: stones warm as its fountain, green as dull as the leaves on its walls, brown lines instead of black ones,
and over all of it the haze of that painting (deep/town-wide-behind.webp).

  python scripts/town-things.py [folder]     public/art/encounter/well.webp and berry-tub.webp with their sums in one-tone.json, or only pictures to look at into the folder
Both are taken from the commit BEFORE, so it can be run again. Afterwards: python scripts/snow-bush.py tub, which takes in_town() from here
"""
import hashlib, io, json, subprocess, sys
from pathlib import Path

import numpy as np
from PIL import Image

from tone import own_lines, to_lab, to_rgb

NOTES = Path(__file__).resolve().parent / 'one-tone.json'
ART = NOTES.parent.parent / 'public/art'
BEFORE = 'f9be3fef1'
LINES = dict(wide=0.012, much=0.85)
STONE = dict(grey=0.035, warm=(0.012, 0.024), lighter=0.03)  # OKLab: how little colour stone has, and what it gets
GREEN = dict(dull=0.68, olive=(0.016, 0.024), begins=0.02, full=0.06)  # how much of its colour stays, how far it goes towards yellow, and from how green on
RED = dict(dull=0.8, begins=0.07, full=0.12)
HAZE = dict(tone=(0.79, 0.018, 0.03), much=0.17, deep=0.12)  # OKLab; over everything, and how much more over what is dark


def in_town(values, snowy=False):
    """snowy: what is white stays white."""
    lab, seen = to_lab(values[..., :3]), values[..., 3]
    lab = own_lines(lab, seen, LINES['wide'], much=LINES['much'])
    rises = lambda field, of: np.clip((field - of['begins']) / (of['full'] - of['begins']), 0, 1)[..., None]
    stone = np.clip(1.5 - np.hypot(lab[..., 1], lab[..., 2]) / STONE['grey'], 0, 1)[..., None]; green = rises(-lab[..., 1], GREEN); red = rises(lab[..., 1], RED)
    lab[..., 1:] *= 1 - green * (1 - GREEN['dull']) - red * (1 - RED['dull'])
    lab += stone * (not snowy) * [STONE['lighter'], *STONE['warm']] + green * [0, *GREEN['olive']]
    veil = (HAZE['much'] + HAZE['deep'] * np.clip((0.5 - lab[..., :1]) / 0.3, 0, 1)) * (1 - stone * snowy)
    return np.dstack([to_rgb(lab + (np.array(HAZE['tone']) - lab) * veil), seen])


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if sys.argv[1:] else None; sums = json.loads(NOTES.read_text())
    for name in ('encounter/well', 'encounter/berry-tub'):
        whole = subprocess.run(['git', 'show', f'{BEFORE}:public/art/{name}.webp'], cwd=ART, capture_output=True, check=True).stdout
        picture = Image.fromarray((in_town(np.asarray(Image.open(io.BytesIO(whole)).convert('RGBA'), float) / 255) * 255).round().astype(np.uint8))
        if folder: picture.save(folder / f'{Path(name).name}.png'); continue
        file = ART / f'{name}.webp'; picture.save(file, quality=86, method=6); sums[name] = hashlib.sha1(file.read_bytes()).hexdigest(); print(name, file.stat().st_size)
    if not folder: NOTES.write_text(json.dumps(sums, indent=1) + '\n', newline='\n')
