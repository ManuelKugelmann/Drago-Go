"""The main cavern as one picture, its wings beside it, for the scripts that measure in it or paint into it."""
import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art'
HOLLOW = json.loads(re.search(r'HOLLOW = (\{.*\});', (ROOT / 'src/data/hollow.js').read_text(encoding='utf-8'), re.S)[1])


def whole(side):
    """side: px of the middle painting. -> the picture, px before the middle painting begins in it. A share u of the painting lies at before + u * side."""
    wings = HOLLOW.get('wings', [])
    ends = min([0, *(one['across'][0] for one in wings)]), max([1, *(one['across'][1] for one in wings)])
    before = round(-ends[0] * side)
    picture = Image.new('RGBA', (before + round(ends[1] * side), side))
    fetch = lambda name, wide: Image.open(ART / f'deep/{name}.webp').convert('RGBA').resize((wide, side), Image.LANCZOS)
    picture.paste(fetch(HOLLOW['picture'], side), (before, 0))
    for one in wings:
        picture.alpha_composite(fetch(one['picture'], round((one['across'][1] - one['across'][0]) * side)), (before + round(one['across'][0] * side), 0))
    return picture, before
