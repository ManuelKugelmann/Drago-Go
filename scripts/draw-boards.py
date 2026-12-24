# Draws what lies on the boards of two mini-games, public/art/kit/: the cut gems of "Drachensteine" (gem-*.webp) and the flat river stones of
# "Drachen-Paare" (river-*.webp), with a sleeping dragon carved into their back. Shapes as SVG, painted by Chrome, then brushed over (cel.py).
# The middle of every face stays plain and light: a number or a word lies on it. Run by hand: python scripts/draw-boards.py
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from cel import edge, painted

ART = Path(__file__).resolve().parent.parent / 'public/art'
PX = 168

def mix(colour, other, share):
    parts = [[int(c[k:k + 2], 16) for k in (1, 3, 5)] for c in (colour, other)]
    return '#' + ''.join(f'{round(a + (b - a) * share):02x}' for a, b in zip(*parts))

def ring(inset, cut):
    """The eight corners of a square with its corners cut off, from the upper left on, clockwise."""
    a, b = inset, 100 - inset
    return [(a + cut, a), (b - cut, a), (b, a + cut), (b, b - cut), (b - cut, b), (a + cut, b), (a, b - cut), (a, a + cut)]

flat = lambda corners: 'M' + 'L'.join(f'{x} {y}' for x, y in corners) + 'Z'

def gem(colour):
    """A cut stone seen from above: a large light face, narrow slanted ones round it, each with its own light."""
    outer, inner, light, deep = ring(3, 17), ring(14.5, 11), mix(colour, '#ffffff', 0.55), mix(colour, '#2a2838', 0.4)
    shades = [mix(colour, '#ffffff', 0.5), mix(colour, '#ffffff', 0.12), mix(colour, deep, 0.35), mix(colour, deep, 0.75), deep, mix(colour, deep, 0.6), colour, mix(colour, '#ffffff', 0.72)]  # above, then clockwise
    slants = ''.join(f'<path d="{flat([outer[k], outer[(k + 1) % 8], inner[(k + 1) % 8], inner[k]])}" fill="{shade}" stroke="{mix(shade, "#ffffff", 0.45)}" stroke-width="0.9"/>' for k, shade in enumerate(shades))
    return f'''<linearGradient id="face" x1="0.1" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="{mix(colour, '#ffffff', 0.9)}"/><stop offset="0.55" stop-color="{mix(colour, '#ffffff', 0.66)}"/><stop offset="1" stop-color="{mix(colour, '#ffffff', 0.46)}"/></linearGradient>
        <clipPath id="in"><path d="{flat(inner)}"/></clipPath>{slants}<path d="{flat(inner)}" fill="url(#face)"/>
        <g clip-path="url(#in)"><path d="M10 52L52 10H66L10 66Z" fill="#fff" opacity="0.24"/><path d="M10 74L74 10H79L10 79Z" fill="#fff" opacity="0.18"/></g>
        <path d="{flat(inner)}" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.85"/>
        <path d="M17 8L19 13.5L25 15.5L19 17.5L17 23L15 17.5L9 15.5L15 13.5Z" fill="#fff" opacity="0.75"/>
        <path d="{flat(outer)}" fill="none" stroke="{edge(colour)}" stroke-width="1.7" stroke-linejoin="round"/>'''

EDGE = 'M48 3C72 1 90 7 95 24C100 42 97 62 94 76C89 93 70 97 49 97C27 98 11 94 6 77C1 60 0 41 6 25C12 8 27 4 48 3Z'

def slab(colour, polished):
    """A flat stone from the river. polished: the side with the word, light and even; the other one is rough."""
    dark, light = mix(colour, '#3a2a4c', 0.42), mix(colour, '#fffaf0', 0.6)
    face = f'<path d="{EDGE}" transform="translate(5.5 4.5) scale(0.89)" fill="{mix(colour, "#ffffff", 0.5)}" opacity="0.9"/>' if polished else ''
    grains = '' if polished else ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.6}" fill="{shade}" opacity="0.5"/>' for x, y, r, shade in ((20, 78, 2.6, dark), (30, 87, 1.8, dark), (82, 76, 2.2, dark), (73, 87, 2.8, dark), (15, 36, 1.7, dark), (84, 27, 2, light), (58, 13, 2, light), (26, 20, 1.6, dark), (89, 50, 1.6, dark)))
    return f'''<radialGradient id="tone" cx="0.36" cy="0.26" r="0.95"><stop offset="0" stop-color="{light}"/><stop offset="0.5" stop-color="{colour}"/><stop offset="1" stop-color="{mix(colour, dark, 0.7)}"/></radialGradient>
        <clipPath id="in"><path d="{EDGE}"/></clipPath><path d="{EDGE}" fill="url(#tone)"/><g clip-path="url(#in)">
        <path d="{EDGE}" fill="none" stroke="{dark}" stroke-width="13" opacity="0.6" transform="translate(-3 -4.5)" clip-path="none"/><path d="{EDGE}" fill="none" stroke="{light}" stroke-width="5" opacity="0.7" transform="translate(1.5 2)"/>{face}{grains}</g>
        <path d="{EDGE}" fill="none" stroke="{edge(colour)}" stroke-width="1.4"/>'''

def carved(stone):
    """The lying dragon of the painted sheet, cut into the stone: its lines are dark grooves with a light lower edge."""
    cell = Image.open(ART / 'dragons/frostling.webp').convert('RGBA').crop((0, 448, 448, 896))
    cell = cell.crop(cell.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox())
    wide = round(0.82 * PX * 3)
    cell = np.asarray(cell.resize((wide, round(cell.height * wide / cell.width)), Image.LANCZOS)).astype(np.float32)
    light = np.where(cell[..., 3] > 128, cell[..., :3] @ np.array([.299, .587, .114], np.float32), 255).astype(np.float32)
    lines = np.clip((cv2.GaussianBlur(light, (0, 0), 9) - light - 10) / 34, 0, 1)  # what is darker than what lies round it
    groove = np.zeros((PX * 3, PX * 3), np.float32)
    top, left = round(0.31 * PX * 3), (PX * 3 - wide) // 2
    groove[top:top + lines.shape[0], left:left + wide] = lines
    groove = cv2.GaussianBlur(cv2.dilate(groove, np.ones((3, 3))), (0, 0), 1.3)
    lit = np.clip(np.roll(groove, (5, 3), (0, 1)) - groove, 0, 1)
    small = lambda layer: cv2.resize(layer, (PX, PX), interpolation=cv2.INTER_AREA)[..., None]
    pixels = np.asarray(stone).astype(np.float32)
    rgb = pixels[..., :3] * (1 - 0.72 * small(groove)) + (255 - pixels[..., :3]) * 0.6 * small(lit)
    return Image.fromarray(np.concatenate([rgb.clip(0, 255), pixels[..., 3:]], -1).round().astype(np.uint8), 'RGBA')

GEMS = {'gem-0': '#6699b5', 'gem-1': '#9480b0', 'gem-2': '#c08088', 'gem-pick': '#d99a2b', 'gem-good': '#86a656'}  # colours of real stones: one for each board of a run; chosen; a hint, moss green like every "right"
SLABS = {'river-back': ('#7d9db0', False), 'river': ('#ecd9b4', True), 'river-blue': ('#a8c3cc', True), 'river-good': ('#a6ba78', True), 'river-dim': ('#c9bdae', True)}  # not slab-*: those are the field stones of the answers (paint-stones.py)

if __name__ == '__main__':
    pictures = painted([*((name, gem(colour)) for name, colour in GEMS.items()), *((name, slab(*how)) for name, how in SLABS.items())], PX)
    pictures['river-back'] = carved(pictures['river-back'])
    for name, picture in pictures.items():
        out = ART / 'kit' / f'{name}.webp'
        picture.save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
