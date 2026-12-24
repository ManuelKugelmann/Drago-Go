"""Small figures and things as SVG in a box of 100 x 100 units, lit as in a cel, painted by Chrome and brushed over.

Used by draw-creatures.py and draw-toys.py.
"""
import math, os, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

CHROME = os.environ.get('CHROME', 'C:/Program Files/Google/Chrome/Application/chrome.exe')
FINE = 3  # how much larger a picture is drawn than it is saved
INK = '#3a2418'

def lumpy(cx, cy, rx, ry, lumps, deep, turn=0.0):
    """An oval of soft round lumps, like moss or fresh snow."""
    at = [(cx + math.cos(a) * rx, cy + math.sin(a) * ry) for a in (turn + 2 * math.pi * k / lumps for k in range(lumps))]
    out = f'M{at[0][0]:.1f} {at[0][1]:.1f}'
    for k in range(lumps):
        (x0, y0), (x1, y1) = at[k], at[(k + 1) % lumps]
        mx, my = (x0 + x1) / 2 - cx, (y0 + y1) / 2 - cy
        out += f'Q{cx + mx * (1 + deep):.1f} {cy + my * (1 + deep):.1f} {x1:.1f} {y1:.1f}'
    return out + 'Z'

def body(key, path, light, mid, dark, extra=''):
    """A shape lit from the upper left, with one clear shade on its lower right, as in a cel."""
    return f'''<radialGradient id="{key}" cx="0.36" cy="0.26" r="0.85"><stop offset="0" stop-color="{light}"/><stop offset="0.5" stop-color="{mid}"/><stop offset="1" stop-color="{dark}"/></radialGradient>
        <clipPath id="{key}-in"><path d="{path}"/></clipPath><path d="{path}" fill="url(#{key})"/>
        <g clip-path="url(#{key}-in)"><path d="{path}" fill="none" stroke="{dark}" stroke-width="15" opacity="0.5" transform="translate(4 5)"/>
        <path d="{path}" fill="none" stroke="#fff" stroke-width="5" opacity="0.4" transform="translate(1.5 2)"/>{extra}</g>
        <path d="{path}" fill="none" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>'''

def leaf(x, y, long, wide, turn, colour):
    return f'<g transform="translate({x} {y}) rotate({turn})"><path d="M0 0Q{-wide} {-long * 0.5} 0 {-long}Q{wide} {-long * 0.5} 0 0Z" fill="{colour}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -2L0 {-long * 0.7}" stroke="{INK}" stroke-width="1" opacity="0.55"/></g>'

def brushed(picture, seed, px, rough=0.1):
    """Soft strokes over the clean shapes, and down to size."""
    rnd, (w, h) = np.random.default_rng(seed), picture.size
    noise = sum(np.asarray(Image.fromarray(rnd.random((a, b)).astype(np.float32)).resize((w, h), Image.BICUBIC)) - 0.5 for a, b in ((9, 14), (22, 40)))
    pixels = np.asarray(picture).astype(float)
    pixels[..., :3] = (pixels[..., :3] * (1 + rough * noise[..., None])).clip(0, 255)
    return Image.fromarray(pixels.round().astype(np.uint8), 'RGBA').resize((px, px), Image.LANCZOS)

def painted(drawings, px, rough=0.1):
    """drawings: [(name, svg markup)]. rough: how strong the brush strokes are, less for white things. -> { name: picture of px x px }"""
    side = px * FINE
    cells = [(name, svg.replace('id="', f'id="{name}-').replace('url(#', f'url(#{name}-')) for name, svg in drawings]
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        page, shot = Path(folder, 'page.html'), Path(folder, 'shot.png')
        page.write_text('<!doctype html><style>*{margin:0}body{display:flex}svg{flex:none}</style>' + ''.join(f'<svg width="{side}" height="{side}" viewBox="0 0 100 100">{svg}</svg>' for _, svg in cells), encoding='utf8')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={folder}/profile', '--default-background-color=00000000',
                        f'--window-size={side * len(cells)},{side}', '--force-device-scale-factor=1', f'--screenshot={shot}', page.as_uri()], check=True, capture_output=True, timeout=60)
        sheet = Image.open(shot).convert('RGBA')
    return {name: brushed(sheet.crop((k * side, 0, (k + 1) * side, side)), k, px, rough) for k, (name, _) in enumerate(cells)}
