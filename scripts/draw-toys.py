# Draws those toys of the mini-games that need shapes of their own (the others: join-toys.py): public/art/things/toy-<game>.webp, and the
# ball for a game that has none yet; and the embers under the pot in the kitchen (embers.webp). Shapes as SVG, painted by Chrome, then brushed over (cel.py). A picture is 100 x 100
# units, the toy stands at the bottom centre; it is shown about 80 px wide, so shapes are large and few.
# Also the round number stones of the game Rechen-Trio: public/art/kit/pebble[-pick|-good].webp, filling their picture;
# and the snow of Schneeball-Doppel: public/art/kit/snow-<step>.webp.
# Run by hand: python scripts/draw-toys.py
import json
import math
from itertools import count
from pathlib import Path
import numpy as np
from PIL import Image
from cel import EDGE, body, edge, lumpy, mix, painted, painting, surface

ART = Path(__file__).resolve().parent.parent / 'public/art/things'
RIGS = ART.parent / 'dragons/rig'
PX = 200
RED, WOOD, PAPER = '#bf5340', '#b98648', '#ecdcb8'
keys = count()

def solid(path, colour, extra=''):
    return body(f's{next(keys)}', path, mix(colour, '#fff8dc', 0.5), colour, mix(colour, '#4a2848', 0.38), extra)

def box(x, y, w, h, r=5):
    return f'M{x + r} {y}H{x + w - r}Q{x + w} {y} {x + w} {y + r}V{y + h - r}Q{x + w} {y + h} {x + w - r} {y + h}H{x + r}Q{x} {y + h} {x} {y + h - r}V{y + r}Q{x} {y} {x + r} {y}Z'

def oval(cx, cy, rx, ry=None):
    ry = ry or rx
    return f'M{cx - rx} {cy}A{rx} {ry} 0 1 1 {cx + rx} {cy}A{rx} {ry} 0 1 1 {cx - rx} {cy}Z'

def grain(across, down, strength=0.45, seed=1, colour='#5a2c10'):
    return surface(f'g{next(keys)}', across, down, colour, strength, seed)

def ball():
    """Of leather: three bands sewn together."""
    seam = 'M4 38Q50 12 96 38M4 72Q50 98 96 72'
    band = lambda tone, wide, more='': f'<path d="{seam}" fill="none" stroke="{tone}" stroke-width="{wide}"{more}/>'
    stitches = lambda move: f'<path d="{seam}" fill="none" stroke="{edge(PAPER)}" stroke-width="1.1" stroke-dasharray="3 2.6" opacity="0.7" transform="translate(0 {move})"/>'
    return solid(oval(50, 55, 41), RED, band(edge(RED), 15) + band(PAPER, 13) + stitches(-4.6) + stitches(4.6) + grain(0.5, 0.5, 0.22, 4)) + '<ellipse cx="33" cy="32" rx="9" ry="5" fill="#fff4dc" opacity="0.35" transform="rotate(-35 33 32)"/>'

def ride():
    """A slide of painted boards."""
    post = lambda x: solid(box(x, 12, 6.5, 84, 2.5), WOOD, grain(0.5, 0.03, 0.4, x))
    rungs = ''.join(solid(box(12, y, 25, 5.5, 2), WOOD, grain(0.03, 0.5, 0.4, y)) for y in (35, 52, 69))
    far = 'M34 11Q44 10 52 20Q66 38 71 58Q76 74 96 75L96 82Q72 83 64 62Q57 42 47 28Q41 22 34 22Z'
    near = 'M34 21Q41 20 47 28Q60 46 65 68Q71 87 96 87Q99 91 96 95Q64 97 56 71Q50 48 40 37Q37 33 34 33Z'
    track = 'M34 15Q42 14 50 24Q63 42 68 62Q74 81 96 80L96 90Q70 90 62 67Q55 46 45 32Q39 25 34 27Z'
    return post(12) + rungs + solid(far, RED, grain(0.4, 0.4, 0.2, 2)) + solid(track, '#d9bd8c', grain(0.3, 0.3, 0.2, 6)) + solid(near, RED, grain(0.4, 0.4, 0.2, 3)) + post(31) + solid(box(8, 8, 35, 8, 2.5), WOOD, grain(0.03, 0.5, 0.4, 8))

def race():
    """The wings of a painted dragon over a painted cloud."""
    place, sheet = json.loads((RIGS / 'frostling.json').read_text(encoding='utf8')), Image.open(RIGS / 'frostling.webp').size
    x, y, wide, high = place['parts']['wing']['from']
    soft = '<filter id="soft" color-interpolation-filters="sRGB"><feColorMatrix values="0.76 0 0 0 0.13  0 0.72 0 0 0.19  0 0 0.7 0 0.27  0 0 0 1 0"/></filter>'  # its lines are black, here they are deep blue
    wing = f'<svg x="0" y="10" width="54" height="{54 * high / wide:.1f}" viewBox="{x} {y} {wide} {high}">{painting("dragons/rig/frostling", 0, 0, *sheet, 'filter="url(#soft)"')}</svg>'
    return soft + wing + f'<g transform="translate(100 0) scale(-1 1)">{wing}</g>' + painting('encounter/cloud-wide', 12, 48, 76, 44)

def ember():
    """A fire on logs in a ring of painted stones."""
    flame = 'M50 5C52 21 75 31 75 54C75 72 64 82 50 82C36 82 25 72 25 55C25 44 33 39 36 27C40 31 42 35 43 40C50 31 52 19 50 5Z'
    inner = lambda size, tone, strength: f'<path d="{flame}" fill="{tone}" opacity="{strength}" transform="translate({50 - 50 * size} {82 - 82 * size}) scale({size})" filter="url(#blur)"/>'
    glow = '<filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter><radialGradient id="glow"><stop offset="0" stop-color="#ffb04a" stop-opacity="0.75"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient><ellipse cx="50" cy="70" rx="48" ry="26" fill="url(#glow)"/>'
    log = lambda turn: f'<g transform="rotate({turn} 50 78)">{solid(box(25, 74, 50, 9, 4), "#7a5236", grain(0.04, 0.5, 0.7, 5))}</g>'
    stone = lambda k, x, foot, wide, high: painting(f'things/stone-{k}', x - wide / 2, foot - high, wide, high)
    fire = f'<path d="{flame}" fill="#d9702a"/>' + inner(0.84, '#ee9a3c', 0.95) + inner(0.6, '#f8cf6e', 0.95) + inner(0.36, '#fff3c4', 0.95) + f'<path d="{flame}" fill="none" stroke="{edge("#d9702a")}" stroke-width="{EDGE}" stroke-linejoin="round" opacity="0.7"/>'
    return glow + stone(2, 22, 78, 20, 14) + stone(3, 78, 78, 20, 14) + log(-14) + log(14) + fire + stone(5, 13, 90, 25, 18) + stone(1, 87, 90, 25, 18) + stone(4, 33, 96, 25, 17) + stone(6, 68, 96, 25, 17) + stone(2, 50, 98, 22, 15)

def embers():
    """What the pot in the kitchen stands over: burnt logs that still glow, between small stones."""
    log = lambda x, y, wide, turn, seed: f'<g transform="rotate({turn} {x + wide / 2} {y + 4})">{solid(box(x, y, wide, 8, 3.5), "#54413a", grain(0.08, 0.4, 0.9, seed, "#1c1210") + grain(0.12, 0.3, 0.75, seed + 7, "#e8742a"))}</g>'
    stone = lambda k, x, foot, wide: painting(f'things/stone-{k}', x - wide / 2, foot - wide * 0.7, wide, wide * 0.7)
    glow = '<radialGradient id="warm"><stop offset="0" stop-color="#ffb45a" stop-opacity="0.8"/><stop offset="0.5" stop-color="#f08a3a" stop-opacity="0.35"/><stop offset="1" stop-color="#f08a3a" stop-opacity="0"/></radialGradient>'
    light = lambda y, high: f'<ellipse cx="50" cy="{y}" rx="42" ry="{high}" fill="url(#warm)"/>'
    return glow + light(82, 14) + log(22, 77, 46, 7, 2) + log(34, 78, 44, -9, 4) + log(28, 84, 44, 2, 6) + light(84, 9) + ''.join(stone(*one) for one in ((3, 12, 92, 18), (1, 88, 92, 18), (5, 27, 97, 17), (2, 73, 97, 17), (6, 50, 98, 16)))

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
SNOW = '#dcebf8'
# One light for each doubling, on the same snow: day, ice, glacier, dusk, first sun, evening sun.
LIGHTS = [None, (.84, .94, 1), (.70, .87, .93), (.88, .84, .93), (1, .90, .78), (1, .86, .56)]

def lit(picture, light):
    if light is None: return picture
    snow = np.asarray(picture).astype(np.float32) / 255; colour = snow[..., :3]; warm = light[0] > light[2]
    if warm: colour = colour * .35 + colour.max(2, keepdims=True) * .65  # no blue shade under the sun
    white = np.clip((colour.min(2, keepdims=True) - .8) / .2, 0, 1) * .3  # what shines stays nearly white
    return Image.fromarray((np.dstack([colour * (np.array(light) * (1 - white) + white), snow[..., 3]]).clip(0, 1) * 255).round().astype(np.uint8))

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
    ground = painted([('embers', embers())], PX)['embers']
    ground.crop(ground.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()).save(ART / 'embers.webp', quality=86, method=6)
    for name, picture in painted([(name, pebble(colour)) for name, colour in PEBBLES.items()], 144).items():
        picture.save(ART.parent / 'kit' / f'{name}.webp', quality=86, method=6)
    ball = painted([('snow', snowball(50, 50, 46, SNOW))], 144)['snow']
    for step, light in enumerate(LIGHTS): lit(ball, light).save(ART.parent / 'kit' / f'snow-{step}.webp', quality=86, method=6)
