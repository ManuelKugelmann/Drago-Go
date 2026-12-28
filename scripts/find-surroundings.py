"""Which light the painted places and the pictures behind the games throw back on a dragon that stands in them: src/data/surroundings.js.

    python scripts/find-surroundings.py --write

From above, from the ground, and from what lies behind it: the mean colour there, bright spots count for more,
all of the same brightness, so that a place gives its colour and does not make a dragon lighter or darker.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SEEN = np.array([0.30, 0.55, 0.15])  # how bright a colour looks
MIDDLE = 0.32  # so much of the width to each side of the middle
LEAST = 0.68  # no colour is weaker than that: a lake would paint its dragon
HOME = {'nests': 0.55, 'library': 0.6, 'cave-play': 0.5, 'cave-pantry': 0.5}  # floors that are not in the data as such
GAME = 0.55  # the floor in a picture behind a game


def floors():
    scenes = (ROOT / 'src/data/scenes.js').read_text(encoding='utf-8')
    found = {name: float(floor) for name, floor in re.findall(r'^\s*(\w+): \{ floor: ([\d.]+)', scenes, re.M)}
    worlds = (ROOT / 'src/data/worlds.js').read_text(encoding='utf-8')
    return found | {name: float(at) for name, at in re.findall(r"deep: '([\w-]+)', horizon: ([\d.]+)", worlds)} | HOME


def paintings():
    """-> {name: (file, where its floor begins)}; a place by its id, any other picture behind a game by the name it has in games.js"""
    found = {name: (next((file for file in (ROOT / f'public/art/deep/{name}{size}-behind.webp' for size in ('', '-wide')) if file.exists()), ROOT / 'none'), floor) for name, floor in floors().items()}
    games = (ROOT / 'src/games/games.js').read_text(encoding='utf-8')
    for art in re.findall(r"\bart: '([^']+)'", games):
        if re.sub(r'^(deep/|encounter-)|-behind$', '', art) not in found:
            found[art] = (ROOT / f'public/art/{art}.webp', GAME)
    return found


def light(picture, top, bottom):
    high, wide = picture.shape[:2]
    part = picture[int(top * high):int(bottom * high), int((0.5 - MIDDLE) * wide):int((0.5 + MIDDLE) * wide)].reshape(-1, 3)
    weight = (part @ SEEN) ** 1.5 + 1e-3
    mean = (part * weight[:, None]).sum(0) / weight.sum()
    mean = mean / (mean @ SEEN)
    pale = min(1, (1 - LEAST) / max(1e-6, 1 - mean.min()))
    return [round(float(value), 2) for value in 1 + (mean - 1) * pale]


rows = {}
for name, (file, floor) in paintings().items():
    if not file.exists():
        continue
    seen = Image.open(file).convert('RGB')
    if file.name.endswith('-wide-behind.webp') and not name.endswith('-wide'): # only its upright middle is seen at rest
        wide, high = seen.size; seen = seen.crop((round(wide / 2 - high * 384 / 1344), 0, round(wide / 2 + high * 384 / 1344), high))
    picture = np.asarray(seen.resize((256, 512), Image.BOX), float) / 255
    rows[name] = {'above': light(picture, 0, floor * 0.45), 'behind': light(picture, floor * 0.45, floor), 'below': light(picture, floor + 0.02, min(1, floor + 0.3))}

text = '''// The light a painted place (public/art/deep/) or a picture behind a game throws back on a dragon that stands in it: from above, from what lies behind it and from the ground.
// Colours only, all of the same brightness. Made by scripts/find-surroundings.py out of the paintings.
export const SURROUNDINGS = {
''' + ''.join(f"    {json.dumps(name) if re.search(r'\W', name) else name}: {{ {', '.join(f'{key}: {value}' for key, value in row.items())} }},\n".replace('"', "'") for name, row in rows.items()) + '};\n'
print(text)
if '--write' in sys.argv:
    (ROOT / 'src/data/surroundings.js').write_text(text, encoding='utf-8', newline='\n')
