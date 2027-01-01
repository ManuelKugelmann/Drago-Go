"""The first glimpse of large paintings: a few hundred bytes that come with the page and stand in their place, soft, until the painting is there.

python scripts/glimpse.py -> src/data/glimpse.js (the home), src/data/glimpseStart.js (the start hill, by season and hour)   (again whenever one of these paintings has changed)
"""
import base64
import io
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'public/art'
WINGS = ('deep/home-left', 'deep/home-right')  # they run out softly over the painting they go on from, and what lies behind their openings is seen: so it is with their glimpses
HOME = {name: [name] for name in ('deep/home', *WINGS)}
# far layer and near layer in one
START = {art: [f'deep/{art}-behind', f'deep/{art}-near'] for art in ('start' + season + hour for season in ('', '-winter', '-spring', '-autumn') for hour in ('', '-dusk', '-night'))}
QUALITY, OPEN = 80, (70, 30)  # of one that runs out: of its colours, and of how much of it is there
SOFT = 1.1  # points: so blurred that no squares are seen when it fills a screen


def glimpse(layers, wide):
    whole = Image.open(ART / f'{layers[0]}.webp').convert('RGBA')
    for name in layers[1:]:
        whole.alpha_composite(Image.open(ART / f'{name}.webp').convert('RGBA'))
    small, out = whole.convert('RGB').resize((wide, round(whole.height * wide / whole.width)), Image.LANCZOS), io.BytesIO()
    small = small.filter(ImageFilter.GaussianBlur(SOFT))
    if layers[0] in WINGS:
        small.putalpha(whole.getchannel('A').resize(small.size, Image.BOX))
        small.save(out, 'webp', quality=OPEN[0], alpha_quality=OPEN[1], method=6)
    else:
        small.save(out, 'webp', quality=QUALITY, method=6)
    return base64.b64encode(out.getvalue()).decode()


for file, name, what, of, wide in (('glimpse.js', 'GLIMPSES', 'public/art/<name>.webp', HOME, 64), (  # points across: of the home a window shows a part, of the hill all
    'glimpseStart.js', 'START_GLIMPSES', 'public/art/deep/<name>-behind.webp and -near.webp in one', START, 40)):
    rows = {key: glimpse(layers, wide) for key, layers in of.items()}
    print(file, sum(map(len, rows.values())), 'letters')
    lines = [f"    '{key}': 'data:image/webp;base64,{row}'," for key, row in rows.items()]
    (ROOT / 'src/data' / file).write_text(f'// Made by scripts/glimpse.py: {what}, {wide} points wide.\nexport const {name} = {{\n' + '\n'.join(lines) + '\n};\n', encoding='utf-8', newline='\n')
