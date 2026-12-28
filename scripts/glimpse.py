"""The first glimpse of large paintings: a few hundred bytes that come with the page and stand in their place, soft, until the painting is there.

python scripts/glimpse.py -> src/data/glimpse.js (the home), src/data/glimpseStart.js (the start hill, by season and hour)   (again whenever one of these paintings has changed)
"""
import base64
import io
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art'
HOME = {name: [name] for name in ('deep/home', 'deep/home-left', 'deep/home-right')}
# far layer and near layer in one
START = {art: [f'deep/{art}-behind', f'deep/{art}-near'] for art in ('start' + season + hour for season in ('', '-winter', '-spring', '-autumn') for hour in ('', '-dusk', '-night'))}
WIDE, QUALITY = 40, 30  # points across
SOFT = 1.1  # points: the start hill fills the whole screen by itself, its glimpse shall not show squares


def glimpse(layers, soft):
    whole = Image.open(ART / f'{layers[0]}.webp').convert('RGBA')
    for name in layers[1:]:
        whole.alpha_composite(Image.open(ART / f'{name}.webp').convert('RGBA'))
    small, out = whole.convert('RGB').resize((WIDE, round(whole.height * WIDE / whole.width)), Image.LANCZOS), io.BytesIO()
    if soft:
        small = small.filter(ImageFilter.GaussianBlur(soft))
    small.save(out, 'webp', quality=80 if soft else QUALITY, method=6)
    return base64.b64encode(out.getvalue()).decode()


for file, name, what, of, soft in (('glimpse.js', 'GLIMPSES', 'public/art/<name>.webp', HOME, 0), ('glimpseStart.js', 'START_GLIMPSES', 'public/art/deep/<name>-behind.webp and -near.webp in one', START, SOFT)):
    rows = {key: glimpse(layers, soft) for key, layers in of.items()}
    print(file, sum(map(len, rows.values())), 'letters')
    lines = [f"    '{key}': 'data:image/webp;base64,{row}'," for key, row in rows.items()]
    (ROOT / 'src/data' / file).write_text(f'// Made by scripts/glimpse.py: {what}, forty points wide.\nexport const {name} = {{\n' + '\n'.join(lines) + '\n};\n', encoding='utf-8', newline='\n')
