"""The first glimpse of large paintings: a few hundred bytes that come with the page and stand in their place, soft, until the painting is there.

python scripts/glimpse.py -> src/data/glimpse.js   (again whenever one of these paintings has changed)
"""
import base64
import io
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PAINTINGS = ['deep/home', 'deep/home-left', 'deep/home-right']
WIDE, QUALITY = 40, 30  # points across

lines = []
for name in PAINTINGS:
    whole = Image.open(ROOT / f'public/art/{name}.webp').convert('RGB')
    small, out = whole.resize((WIDE, round(whole.height * WIDE / whole.width)), Image.LANCZOS), io.BytesIO()
    small.save(out, 'webp', quality=QUALITY, method=6)
    lines.append(f"    '{name}': 'data:image/webp;base64,{base64.b64encode(out.getvalue()).decode()}',")
    print(name, len(out.getvalue()))
(ROOT / 'src/data/glimpse.js').write_text('// Made by scripts/glimpse.py: public/art/<name>.webp, forty points wide.\nexport const GLIMPSES = {\n' + '\n'.join(lines) + '\n};\n', encoding='utf-8', newline='\n')
