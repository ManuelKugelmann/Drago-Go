# Draws the cut gems that lie on the board of "Drachensteine", public/art/kit/gem-*.webp. Shapes as SVG, painted by Chrome, then brushed over (cel.py).
# The middle of every face stays plain and light: a number lies on it. Run by hand: python scripts/draw-boards.py
from pathlib import Path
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

GEMS = {'gem-0': '#6699b5', 'gem-1': '#9480b0', 'gem-2': '#c08088'}  # colours of real stones: one for each board of a run

if __name__ == '__main__':
    pictures = painted([(name, gem(colour)) for name, colour in GEMS.items()], PX)
    for name, picture in pictures.items():
        out = ART / 'kit' / f'{name}.webp'
        picture.save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
