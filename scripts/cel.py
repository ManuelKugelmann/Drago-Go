"""Small figures and things as SVG in a box of 100 x 100 units, painted by Chrome and brushed over. Soft light from the upper
left makes them round; the line round a thing is thin and a deep tone of its own colour, never black.

Used by draw-creatures.py and draw-toys.py.
"""
import base64, math, os, re, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from dabs import GREY, dabbed, toned

CHROME = os.environ.get('CHROME', 'C:/Program Files/Google/Chrome/Application/chrome.exe')
PAINTED = Path(__file__).resolve().parent.parent / 'public/art'
FINE = 3  # how much larger a picture is drawn than it is saved
INK = '#3a2418'  # eyes, letters, hands of a clock; not for edges
EDGE = 1.3  # how wide the line round a thing is

def mix(colour, other, share):
    parts = [[int(c[k:k + 2], 16) for k in (1, 3, 5)] for c in (colour, other)]
    return '#' + ''.join(f'{round(a + (b - a) * share):02x}' for a, b in zip(*parts))

def edge(colour):
    """The tone of the line round a thing of this colour."""
    return mix(colour, '#2b1420', 0.58)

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
    """A round shape lit from the upper left: a soft shade on its lower right, and light thrown back from the ground in it."""
    return f'''<radialGradient id="{key}" cx="0.36" cy="0.26" r="0.85"><stop offset="0" stop-color="{light}"/><stop offset="0.5" stop-color="{mid}"/><stop offset="1" stop-color="{dark}"/></radialGradient>
        <clipPath id="{key}-in"><path d="{path}"/></clipPath><path d="{path}" fill="url(#{key})"/>
        <filter id="{key}-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="{key}-fine" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="0.9"/></filter>
        <g clip-path="url(#{key}-in)">{extra}<g filter="url(#{key}-soft)"><path d="{path}" fill="none" stroke="{edge(dark)}" stroke-width="11" opacity="0.5" transform="translate(-3 -4)"/></g>
        <g filter="url(#{key}-fine)"><path d="{path}" fill="none" stroke="{mix(light, '#fff4d8', 0.6)}" stroke-width="3" opacity="0.55" transform="translate(1.2 1.5)"/><path d="{path}" fill="none" stroke="{light}" stroke-width="2" opacity="0.35" transform="translate(-1 -1.2)"/></g></g>
        <path d="{path}" fill="none" stroke="{edge(mid)}" stroke-width="{EDGE}" stroke-linejoin="round"/>'''

def surface(key, across, down, colour='#2b1a12', strength=0.5, seed=1):
    """What a thing is made of, for the extra of body(): dark streaks and spots. across, down: how many of them in one unit; wood that stands: 0.3, 0.02."""
    r, g, b = (int(colour[k:k + 2], 16) / 255 for k in (1, 3, 5))
    return f'''<filter id="{key}-surface" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="{across} {down}" numOctaves="3" seed="{seed}"/>
        <feColorMatrix values="0 0 0 0 {r:.3f} 0 0 0 0 {g:.3f} 0 0 0 0 {b:.3f} 4 0 0 0 -1.8"/></filter><rect width="100" height="100" filter="url(#{key}-surface)" opacity="{strength}"/>'''

def painting(file, x, y, wide, high, extra=''):
    """A picture out of public/art as part of a drawing: a whole thing, or what a shape is made of (in the extra of body())."""
    data = base64.b64encode((PAINTED / f'{file}.webp').read_bytes()).decode()
    return f'<image href="data:image/webp;base64,{data}" x="{x}" y="{y}" width="{wide}" height="{high}" preserveAspectRatio="none" {extra}/>'

FILLED = re.compile(rf'fill="(#[0-9a-f]{{6}})" stroke="{INK}" stroke-width="([\d.]+)"')
BAR = re.compile(rf'(<path d="([^"]+)" fill="none" stroke="){INK}(" stroke-width=")[\d.]+("[^>]*/><path d="\2" fill="none" stroke="(#[0-9a-f]{{6}})" stroke-width="([\d.]+)")')

def own_edges(svg):
    """An INK line round a filled shape, or under a bar of colour, becomes a thin one in the tone of that colour. Lines that stand alone (eyes, mouths) stay."""
    svg = FILLED.sub(lambda m: f'fill="{m[1]}" stroke="{edge(m[1])}" stroke-width="{min(EDGE, float(m[2]))}"', svg)
    return BAR.sub(lambda m: f'{m[1]}{edge(m[5])}{m[3]}{float(m[6]) + 2 * EDGE:.1f}{m[4]}', svg)

def leaf(x, y, long, wide, turn, colour):
    return f'<g transform="translate({x} {y}) rotate({turn})"><path d="M0 0Q{-wide} {-long * 0.5} 0 {-long}Q{wide} {-long * 0.5} 0 0Z" fill="{colour}" stroke="{edge(colour)}" stroke-width="{EDGE}" stroke-linejoin="round"/><path d="M0 -2L0 {-long * 0.7}" stroke="{edge(colour)}" stroke-width="1" opacity="0.55"/></g>'

def brushed(picture, seed, px, rough=0.1, tones=0):
    """Soft strokes over the clean shapes, and down to size. tones: so many of them from dark to light, laid on in dabs (dabs.py); 0: a smooth run."""
    rnd, (w, h) = np.random.default_rng(seed), picture.size
    noise = sum(np.asarray(Image.fromarray(rnd.random((a, b)).astype(np.float32)).resize((w, h), Image.BICUBIC)) - 0.5 for a, b in ((9, 14), (22, 40)))
    pixels = np.asarray(picture).astype(float)
    pixels[..., :3] = (pixels[..., :3] * (1 + rough * noise[..., None])).clip(0, 255)
    if tones:
        there = pixels[..., :3].astype(np.float32); dabs = dabbed(toned(there, tones), w / 50, pixels[..., 3] / 255, 0.8)
        marks = np.clip((np.abs(there - dabs) @ GREY - 10) / 30, 0, 1)[..., None]; pixels[..., :3] = (dabs + (there - dabs) * marks).clip(0, 255)  # lines and marks stay sharp
    return Image.fromarray(pixels.round().astype(np.uint8), 'RGBA').resize((px, px), Image.LANCZOS)

def painted(drawings, px, rough=0.1, tones=0):
    """drawings: [(name, svg markup)]. rough: how strong the brush strokes are, less for white things. -> { name: picture of px x px }"""
    side = px * FINE
    cells = [(name, own_edges(svg).replace('id="', f'id="{name}-').replace('url(#', f'url(#{name}-')) for name, svg in drawings]
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        page, shot = Path(folder, 'page.html'), Path(folder, 'shot.png')
        page.write_text('<!doctype html><style>*{margin:0}body{display:flex}svg{flex:none}</style>' + ''.join(f'<svg width="{side}" height="{side}" viewBox="0 0 100 100">{svg}</svg>' for _, svg in cells), encoding='utf8')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={folder}/profile', '--default-background-color=00000000',
                        f'--window-size={side * len(cells)},{side}', '--force-device-scale-factor=1', f'--screenshot={shot}', page.as_uri()], check=True, capture_output=True, timeout=60)
        sheet = Image.open(shot).convert('RGBA')
    return {name: brushed(sheet.crop((k * side, 0, (k + 1) * side, side)), k, px, rough, tones) for k, (name, _) in enumerate(cells)}
