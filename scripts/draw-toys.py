# Draws those toys of the mini-games nobody has painted parts for (the others: join-toys.py): public/art/things/toy-<game>.webp, and the
# ball for a game that has none yet. Shapes as SVG, painted by Chrome, then brushed over (cel.py). A picture is 100 x 100
# units, the toy stands at the bottom centre; it is shown about 80 px wide, so shapes are large and few.
# Also the round number stones of the game Rechen-Trio: public/art/kit/pebble[-pick|-good].webp, filling their picture;
# and the snow of Schneeball-Doppel: public/art/kit/snow-<step>.webp.
# Run by hand: python scripts/draw-toys.py
import math
from itertools import count
from pathlib import Path
from PIL import Image
from cel import EDGE, body, edge, lumpy, mix, painted

ART = Path(__file__).resolve().parent.parent / 'public/art/things'
PX = 200
RED, YELLOW, BLUE, WOOD, PAPER = '#c4513f', '#d6a340', '#4b8db4', '#ad7b48', '#eee0c2'
keys = count()

def solid(path, colour, extra=''):
    return body(f's{next(keys)}', path, mix(colour, '#fff8dc', 0.5), colour, mix(colour, '#4a2848', 0.38), extra)

def box(x, y, w, h, r=5):
    return f'M{x + r} {y}H{x + w - r}Q{x + w} {y} {x + w} {y + r}V{y + h - r}Q{x + w} {y + h} {x + w - r} {y + h}H{x + r}Q{x} {y + h} {x} {y + h - r}V{y + r}Q{x} {y} {x + r} {y}Z'

def oval(cx, cy, rx, ry=None):
    ry = ry or rx
    return f'M{cx - rx} {cy}A{rx} {ry} 0 1 1 {cx + rx} {cy}A{rx} {ry} 0 1 1 {cx - rx} {cy}Z'

def line(path, wide, colour):
    """A round bar: its edge, the bar, and the light along its upper side."""
    stroke = lambda tone, width, move='': f'<path d="{path}" fill="none" stroke="{tone}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"{move}/>'
    return stroke(edge(colour), wide + 2 * EDGE + 1.6) + stroke(mix(colour, '#4a2848', 0.3), wide + 1.6) + stroke(colour, wide * 0.7, f' transform="translate({-wide * 0.1:.2f} {-wide * 0.12:.2f})"') + stroke(mix(colour, '#fff8dc', 0.5), wide * 0.24, f' transform="translate({-wide * 0.2:.2f} {-wide * 0.24:.2f})"')

def ball():
    stripes = f'<path d="M4 38Q50 12 96 38M4 72Q50 98 96 72" fill="none" stroke="{edge(RED)}" stroke-width="12.4"/><path d="M4 38Q50 12 96 38M4 72Q50 98 96 72" fill="none" stroke="{PAPER}" stroke-width="10.5"/>'
    return solid(oval(50, 55, 41), RED, stripes) + '<ellipse cx="33" cy="33" rx="8" ry="5" fill="#fff" opacity="0.7" transform="rotate(-35 33 33)"/>'

def ride():
    rungs = ''.join(line(f'M15 {y}H33', 3.4, WOOD) for y in (38, 54, 70))
    return rungs + line('M14 94V18M34 94V18', 5, WOOD) + solid('M28 20Q34 13 44 20Q62 34 68 62Q72 80 95 82Q99 94 88 95Q62 95 55 70Q48 42 29 34Z', RED, '<path d="M36 24Q56 38 62 66Q68 86 92 88" fill="none" stroke="#ffc9b8" stroke-width="4" stroke-linecap="round"/>') + solid(box(8, 12, 32, 9, 4), YELLOW)

def race():  # a dragon's wings and a cloud below
    wing = lambda way: f'M50 60C{50 + way * 8} 28 {50 + way * 26} 12 {50 + way * 46} 10C{50 + way * 43} 20 {50 + way * 44} 26 {50 + way * 47} 33C{50 + way * 38} 32 {50 + way * 34} 38 {50 + way * 35} 46C{50 + way * 27} 44 {50 + way * 22} 49 {50 + way * 22} 57C{50 + way * 14} 55 {50 + way * 8} 58 50 66Z'
    bones = lambda way: f'<path d="M{50 + way * 3} 56Q{50 + way * 18} 24 {50 + way * 44} 12M{50 + way * 12} 38Q{50 + way * 30} 34 {50 + way * 44} 33M{50 + way * 8} 46Q{50 + way * 20} 42 {50 + way * 33} 45" fill="none" stroke="#2f6f9e" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>'
    return solid(wing(-1), BLUE, bones(-1)) + solid(wing(1), BLUE, bones(1)) + solid(lumpy(50, 80, 33, 13, 9, 0.3, 0.3), '#dfeefa')

def ember():  # a fire in a ring of stones
    flame = 'M50 5C52 21 75 31 75 54C75 72 64 82 50 82C36 82 25 72 25 55C25 44 33 39 36 27C40 31 42 35 43 40C50 31 52 19 50 5Z'
    stone = lambda x, y, rx, ry, turn: solid(lumpy(x, y, rx, ry, 7, 0.1, turn), '#8d8580')
    glow = '<radialGradient id="glow"><stop offset="0" stop-color="#ffb04a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient><ellipse cx="50" cy="80" rx="44" ry="13" fill="url(#glow)"/>'
    return stone(26, 73, 9, 7, 0.4) + stone(74, 73, 9, 7, 1.1) + glow + solid(flame, '#e2862e') + '<path d="M50 40C52 50 63 54 62 64C61 73 56 77 50 77C44 77 38 73 38 64C38 57 43 56 45 51C48 53 50 47 50 40Z" fill="#ffe98f"/>' \
        + stone(14, 81, 11, 9, 0.2) + stone(86, 81, 11, 9, 0.9) + stone(31, 87, 12, 9, 1.3) + stone(69, 87, 12, 9, 0.5) + stone(50, 89, 11, 8.5, 0)

def snowball(cx, cy, r, colour, turn=0.3):
    """Pressed by hand: matt and lumpy, a soft shade at its lower right; its middle stays plain, a number lies on it."""
    key, shade = f's{next(keys)}', mix(colour, '#4f74b4', 0.4)
    at = lambda a, far: f'{cx + math.cos(a) * r * far:.1f} {cy + math.sin(a) * r * far:.1f}'
    rim = lumpy(cx, cy, r * 0.96, r * 0.96, 13, 0.13, turn)
    dents = ''.join(f'<path d="M{at(a, far)}Q{at(a + long / 2, far + 0.09)} {at(a + long, far)}" fill="none" stroke="{shade}" stroke-width="{r * 0.06:.1f}" stroke-linecap="round"/>' for a, far, long in ((2.5, 0.8, 0.26), (3.25, 0.76, 0.2), (4.9, 0.8, 0.24), (5.6, 0.78, 0.2)))
    return f'''<radialGradient id="{key}" cx="0.4" cy="0.34" r="0.72"><stop offset="0.35" stop-color="{mix(colour, '#ffffff', 0.5)}"/><stop offset="1" stop-color="{colour}"/></radialGradient>
        <clipPath id="{key}-in"><path d="{rim}"/></clipPath><path d="{rim}" fill="url(#{key})"/><g clip-path="url(#{key}-in)">
        <path d="{oval(cx, cy, r * 1.5)}{lumpy(cx - r * 0.13, cy - r * 0.15, r * 0.95, r * 0.95, 11, 0.12, turn)}" fill="{shade}" fill-rule="evenodd" opacity="0.75"/>{dents}</g>
        '''

def pebble(colour):
    """A flat round stone; its middle stays plain, a number lies on it."""
    spots = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.7}" fill="{mix(colour, "#4a2848", 0.3)}" opacity="0.45"/>' for x, y, r in ((22, 74, 3), (30, 83, 2), (80, 70, 2.4), (74, 80, 3.2), (17, 34, 2)))
    return solid('M50 3C74 2 90 9 95 27C99 42 99 62 94 76C88 93 72 97 50 97C27 97 11 92 6 76C1 61 1 40 6 26C11 9 27 3 50 3Z', colour, spots) + '<path d="M18 22Q27 12 42 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>'

PEBBLES = {'pebble': '#ecd2a4', 'pebble-pick': '#ffc23d', 'pebble-good': '#a9d67c'}
TOYS = [ball, ride, race, ember]
SNOW = ['#dcebf8', '#b9e8d2', '#d3c6f6', '#f7c1d8', '#fbcf9b', '#ffd35c']  # one colour for each doubling

def finds():
    """The toy of the game Steinschatz: two of its own finds (public/art/dig/), the snail of stone before the crystals."""
    out = Image.new('RGBA', (PX, PX))
    for name, wide, x, foot in (('crystal', 138, 62, 190), ('ammonite', 122, 0, 194)):
        one = Image.open(ART.parent / 'dig' / f'find-{name}.webp').convert('RGBA')
        one = one.crop(one.getbbox())
        one = one.resize((wide, round(one.height * wide / one.width)), Image.LANCZOS)
        out.alpha_composite(one, (x, foot - one.height))
    return out

if __name__ == '__main__':
    finds().save(ART / 'toy-dig.webp', quality=86, method=6)
    for name, picture in painted([(f'toy-{toy.__name__}', toy()) for toy in TOYS], PX).items():
        out = ART / f'{name}.webp'
        picture.save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
    for name, picture in painted([(name, pebble(colour)) for name, colour in PEBBLES.items()], 144).items():
        picture.save(ART.parent / 'kit' / f'{name}.webp', quality=86, method=6)
    for name, picture in painted([(f'snow-{step}', snowball(50, 50, 46, colour)) for step, colour in enumerate(SNOW)], 144).items():
        picture.save(ART.parent / 'kit' / f'{name}.webp', quality=86, method=6)
