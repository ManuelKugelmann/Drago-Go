# Draws the toys on the ledge of the dragons' home, one for every mini-game: public/art/things/toy-<game>.webp, and the ball
# for a game that has none yet. Shapes as SVG, painted by Chrome, then brushed over (cel.py). A picture is 100 x 100
# units, the toy stands at the bottom centre; it is shown about 80 px wide, so shapes are large and few.
# Also the round number stones of the game Rechen-Trio: public/art/kit/pebble[-pick|-good].webp, filling their picture;
# and the snow of Schneeball-Doppel: public/art/kit/snow-<step>.webp, snow-hollow.webp, snow-board.webp.
# Run by hand: python scripts/draw-toys.py
import math
from itertools import count
from pathlib import Path
from cel import INK, body, leaf, lumpy, painted

ART = Path(__file__).resolve().parent.parent / 'public/art/things'
PX = 200
RED, YELLOW, BLUE, GREEN, VIOLET, PINK = '#e8604f', '#f2bd3f', '#4fa9d8', '#86bf4f', '#a985d6', '#f08fae'
WOOD, STONE, PAPER = '#c08a50', '#a9a397', '#f6ead0'
keys = count()

def mix(colour, other, share):
    parts = [[int(c[k:k + 2], 16) for k in (1, 3, 5)] for c in (colour, other)]
    return '#' + ''.join(f'{round(a + (b - a) * share):02x}' for a, b in zip(*parts))

def solid(path, colour, extra=''):
    return body(f's{next(keys)}', path, mix(colour, '#fff8dc', 0.5), colour, mix(colour, '#4a2848', 0.38), extra)

def box(x, y, w, h, r=5):
    return f'M{x + r} {y}H{x + w - r}Q{x + w} {y} {x + w} {y + r}V{y + h - r}Q{x + w} {y + h} {x + w - r} {y + h}H{x + r}Q{x} {y + h} {x} {y + h - r}V{y + r}Q{x} {y} {x + r} {y}Z'

def oval(cx, cy, rx, ry=None):
    ry = ry or rx
    return f'M{cx - rx} {cy}A{rx} {ry} 0 1 1 {cx + rx} {cy}A{rx} {ry} 0 1 1 {cx - rx} {cy}Z'

def line(path, wide, colour=None):
    """A stroke; with a colour it is a bar with ink round it."""
    ink = f'<path d="{path}" fill="none" stroke="{INK}" stroke-width="{wide + 4.6 if colour else wide}" stroke-linecap="round" stroke-linejoin="round"/>'
    return ink + (f'<path d="{path}" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round" stroke-linejoin="round"/>' if colour else '')

def word(x, y, text, size, colour=INK):
    return f'<text x="{x}" y="{y + size * 0.36}" font-family="Trebuchet MS, sans-serif" font-weight="700" font-size="{size}" text-anchor="middle" fill="{colour}">{text}</text>'

def turned(degrees, x, y, svg):
    return f'<g transform="rotate({degrees} {x} {y})">{svg}</g>'

def block(x, y, side, colour, text=''):
    return solid(box(x, y, side, side, 5), colour) + word(x + side / 2, y + side / 2, text, side * 0.66)

heart = lambda x, y, s: f'M{x} {y + 17 * s}C{x - 27 * s} {y - 1 * s} {x - 20 * s} {y - 20 * s} {x - 9 * s} {y - 19 * s}Q{x - 2 * s} {y - 18 * s} {x} {y - 10 * s}Q{x + 2 * s} {y - 18 * s} {x + 9 * s} {y - 19 * s}C{x + 20 * s} {y - 20 * s} {x + 27 * s} {y - 1 * s} {x} {y + 17 * s}Z'
gem = lambda x, y, s, colour: solid(f'M{x - 8 * s} {y - 11 * s}H{x + 8 * s}L{x + 15 * s} {y - 2 * s}L{x} {y + 15 * s}L{x - 15 * s} {y - 2 * s}Z', colour, f'<path d="M{x - 15 * s} {y - 2 * s}H{x + 15 * s}M{x - 5 * s} {y - 2 * s}L{x} {y + 14 * s}L{x + 5 * s} {y - 2 * s}L{x} {y - 11 * s}Z" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.6"/>')

def ball():
    stripes = f'<path d="M4 38Q50 12 96 38M4 72Q50 98 96 72" fill="none" stroke="{INK}" stroke-width="15"/><path d="M4 38Q50 12 96 38M4 72Q50 98 96 72" fill="none" stroke="{PAPER}" stroke-width="10.5"/>'
    return solid(oval(50, 55, 41), RED, stripes) + '<ellipse cx="33" cy="33" rx="8" ry="5" fill="#fff" opacity="0.7" transform="rotate(-35 33 33)"/>'

def pyramid():  # a wall whose stones add up
    return block(6, 66, 30, YELLOW, '1') + block(35, 66, 30, BLUE, '2') + block(64, 66, 30, GREEN, '1') + block(20.5, 37, 30, RED, '3') + block(49.5, 37, 30, VIOLET, '3') + block(35, 8, 30, YELLOW, '6')

def compare():
    beam = turned(8, 50, 26, line('M13 26H87', 5, WOOD))
    hung = lambda x, y: line(f'M{x} {y}L{x - 13} {y + 27}M{x} {y}L{x + 13} {y + 27}', 2)
    pan = lambda x, y: solid(f'M{x - 15} {y}H{x + 15}Q{x + 13} {y + 13} {x} {y + 13}Q{x - 13} {y + 13} {x - 15} {y}Z', '#e0b04c')
    berry = lambda x, y: solid(oval(x, y, 7), RED)
    return line('M50 28V86', 6, WOOD) + solid('M28 95Q30 84 50 83Q70 84 72 95Z', WOOD) + beam + solid(oval(50, 26, 7), YELLOW) \
        + hung(17, 24) + berry(17, 45) + pan(17, 51) + hung(83, 33) + berry(76, 54) + berry(90, 54) + berry(83, 46) + pan(83, 60)

def lovers():  # 3 and 7 are in love: they make ten
    return turned(-9, 34, 62, solid(heart(34, 66, 1.45), RED) + word(34, 62, '3', 29, '#fff')) + turned(10, 68, 40, solid(heart(68, 42, 1.3), PINK) + word(68, 38, '7', 26, '#fff'))

def articles():  # three bins, a card already leans in one of them
    bin_ = lambda x, colour: (f'<ellipse cx="{x}" cy="59" rx="13" ry="4.5" fill="{mix(colour, "#2a1a20", 0.6)}" stroke="{INK}" stroke-width="2.3"/>', solid(f'M{x - 14} 60Q{x} 67 {x + 14} 60L{x + 11} 93Q{x} 97 {x - 11} 93Z', colour))
    back, front = bin_(50, PINK)
    return ''.join(bin_(18, BLUE) + bin_(82, GREEN)) + back + turned(9, 50, 50, solid(box(37, 24, 27, 42, 4), PAPER) + word(50.5, 40, 'Aa', 17)) + front

def trio():  # three stones that make a sum
    stone = lambda x, y, colour, text: solid(oval(x, y, 21.5, 20.5), colour) + word(x, y, text, 27, '#fff')
    return stone(50, 27, VIOLET, '5') + stone(27, 72, BLUE, '2') + stone(73, 72, GREEN, '3')

def clock():
    bell = lambda x, tilt: turned(tilt, x, 20, solid(f'M{x - 13} 25Q{x - 12} 9 {x} 9Q{x + 12} 9 {x + 13} 25Z', YELLOW))
    marks = ''.join(f'<path d="M{50 + math.sin(a) * 22:.1f} {55 - math.cos(a) * 22:.1f}L{50 + math.sin(a) * 25.5:.1f} {55 - math.cos(a) * 25.5:.1f}" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>' for a in (math.pi / 6 * k for k in range(12)))
    return line('M27 84L20 94M73 84L80 94', 5, WOOD) + bell(27, -32) + bell(73, 32) + solid(oval(50, 55, 36), RED) + f'<circle cx="50" cy="55" r="28" fill="#fffaf0" stroke="{INK}" stroke-width="2"/>' + marks + line('M50 55V38M50 55L62 61', 4.2) + f'<circle cx="50" cy="55" r="3.6" fill="{RED}" stroke="{INK}" stroke-width="1.6"/>'

def gems():  # three alike in a line
    return ''.join(turned(tilt, x, y, gem(x, y, 1.12, BLUE)) for x, y, tilt in ((21, 77, -8), (50, 77, 0), (79, 77, 8))) + turned(-6, 35, 43, gem(35, 43, 1.12, PINK)) + turned(6, 66, 43, gem(66, 43, 1.12, YELLOW))

def pairs():
    card = lambda x, tilt, colour: turned(tilt, x, 90, solid(box(x - 19, 32, 38, 54, 6), PAPER) + solid(heart(x, 61, 0.62), colour))
    return card(34, -11, RED) + card(67, 11, RED)

def path():  # stepping stones, from one number to the next
    stone = lambda x, y, text, colour: solid(lumpy(x, y, 18, 13.5, 9, 0.12, x), colour) + word(x, y, text, 19)
    return line('M22 80Q48 84 52 58Q56 34 78 24', 3.4, '#fff3cf') + stone(22, 80, '3', YELLOW) + stone(68, 76, '5', STONE) + stone(48, 51, '6', YELLOW) + stone(20, 38, '8', STONE) + stone(78, 22, '9', YELLOW)

def maze():  # a way into the rock, with a light deep inside
    glow = '<radialGradient id="light"><stop offset="0" stop-color="#ffe89a"/><stop offset="0.35" stop-color="#ffc94f" stop-opacity="0.75"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient>'
    return glow + solid('M6 94Q2 70 12 52Q14 30 32 22Q46 8 62 15Q82 20 86 42Q98 58 94 94Z', '#8b8fb2', '<path d="M22 44l8 6l-3 9M74 34l-6 7l4 6M84 66l-6 4" fill="none" stroke="#5c5f86" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>') \
        + f'<path d="M27 94V68Q28 42 50 41Q72 42 73 68V94Z" fill="#2c2445" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="72" r="24" fill="url(#light)"/>' + f'<path d="M38 94Q46 82 48 74H52Q54 82 62 94Z" fill="#ffdf8a" opacity="0.75"/>' \
        + solid('M80 95L76 78L83 66L90 78L88 95Z', '#7fd6ee') + solid('M12 95L10 82L16 73L23 83L21 95Z', '#c69cf0')

def kitchen():
    bubble = lambda x, y, r: f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffb08a" stroke="#a8362c" stroke-width="1.6"/>'
    return line('M26 84L21 94M74 84L79 94', 6, '#5b6a80') + line('M66 36L84 8', 6.5, WOOD) + solid('M13 40Q8 88 34 89H66Q92 88 87 40Z', '#7d8fa8') + line('M12 50Q2 50 5 61M88 50Q98 50 95 61', 4, '#7d8fa8') \
        + f'<ellipse cx="50" cy="40" rx="39" ry="11.5" fill="#64748c" stroke="{INK}" stroke-width="2.4"/><ellipse cx="50" cy="41" rx="32" ry="8" fill="#dd5a41" stroke="{INK}" stroke-width="1.8"/>' + line('M63 41L68 31', 6.5, WOOD) + bubble(36, 41, 3.6) + bubble(47, 44, 2.6) + bubble(51, 38, 3)

def nests():
    egg = lambda x, y, tilt, colour, text: turned(tilt, x, y, solid(f'M{x} {y - 25}C{x + 13} {y - 25} {x + 18} {y - 4} {x + 17} {y + 5}C{x + 16} {y + 18} {x - 16} {y + 18} {x - 17} {y + 5}C{x - 18} {y - 4} {x - 13} {y - 25} {x} {y - 25}Z', colour) + word(x, y - 4, text, 21))
    twigs = ''.join(f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="3" stroke-linecap="round"/>' for d, colour in (('M10 68Q50 84 90 67', '#e3b777'), ('M16 78Q50 92 84 76', '#8a5b32'), ('M24 88Q50 95 77 86', '#e3b777'), ('M20 64L34 88', '#8a5b32'), ('M78 64L64 90', '#8a5b32'), ('M46 68L56 92', '#e3b777')))
    return egg(25, 48, -14, '#f4dfae', '1') + egg(75, 48, 14, '#cfe6ee', '3') + egg(50, 44, 0, '#f7c9cf', '2') + solid('M4 60Q50 78 96 60Q95 93 66 95H34Q5 93 4 60Z', '#b17f49', twigs)

def bridge():
    return solid('M3 95V70Q14 63 24 70V95Z', GREEN) + solid('M76 95V70Q88 63 97 70V95Z', GREEN) + '<path d="M25 90Q50 82 75 90V95H25Z" fill="#6fc0e6"/>' + line('M25 90Q50 82 75 90', 2) \
        + line('M14 62Q50 46 86 62', 9, WOOD) + ''.join(f'<path d="M{x} {y - 6}V{y + 6}" stroke="{INK}" stroke-width="2"/>' for x, y in ((30, 57), (43, 54.6), (57, 54.6), (70, 57))) + block(34, 14, 32, PAPER, 'A')

def sentence():
    plank = lambda x, y, w, text, colour, tilt: turned(tilt, x + w / 2, y + 13, solid(box(x, y, w, 26, 6), colour) + word(x + w / 2, y + 12.5, text, 20))
    return plank(5, 68, 90, 'Drache.', YELLOW, 0) + plank(18, 41, 64, 'ein', BLUE, -2) + plank(7, 13, 86, 'Ich bin', PAPER, 3)

def builder():  # planks of different lengths over the gap, one more on top
    bank = lambda x: solid(f'M{x} 95V68Q{x + 14} 62 {x + 28} 68V95Z', '#a9764a') + solid(f'M{x - 1} 74Q{x} 60 {x + 14} 61Q{x + 28} 60 {x + 29} 74Q{x + 24} 79 {x + 20} 74Q{x + 14} 80 {x + 9} 74Q{x + 3} 79 {x - 1} 74Z', GREEN)
    plank = lambda x, y, w, colour=WOOD: solid(box(x, y, w, 13, 3), colour, f'<path d="M{x + 6} {y + 4.5}H{x + w * 0.45}M{x + w * 0.55} {y + 8}H{x + w - 6}" stroke="#8a5b32" stroke-width="1.8" stroke-linecap="round"/>')
    return '<path d="M30 88Q50 81 70 88V95H30Z" fill="#6fc0e6"/>' + line('M30 88Q50 81 70 88', 2) + bank(2) + bank(70) + solid(box(52, 62, 8, 32, 2), '#8a5b32') + plank(14, 53, 41) + plank(56, 53, 31, '#d6a566') + turned(-5, 40, 39, plank(20, 39, 47, '#a8703c'))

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
    return stone(26, 73, 9, 7, 0.4) + stone(74, 73, 9, 7, 1.1) + glow + solid(flame, '#f59a35') + '<path d="M50 40C52 50 63 54 62 64C61 73 56 77 50 77C44 77 38 73 38 64C38 57 43 56 45 51C48 53 50 47 50 40Z" fill="#ffe98f"/>' \
        + stone(14, 81, 11, 9, 0.2) + stone(86, 81, 11, 9, 0.9) + stone(31, 87, 12, 9, 1.3) + stone(69, 87, 12, 9, 0.5) + stone(50, 89, 11, 8.5, 0)

def treasure():
    coin = lambda x, y: solid(oval(x, y, 9.5, 9), '#f6c443')
    band = '<path d="M27 {0}V{1}M73 {0}V{1}" stroke="#6b4526" stroke-width="7"/>'
    return solid('M9 46Q9 10 38 9H62Q91 10 91 46Z', '#a5693a', band.format(6, 50)) + f'<path d="M14 47Q15 20 40 19H60Q85 20 86 47Z" fill="#4a2a1c" stroke="{INK}" stroke-width="2"/>' + coin(24, 47) + coin(76, 47) + coin(41, 42) + coin(60, 42) + gem(50, 34, 0.75, BLUE) + coin(50, 49) \
        + solid(box(8, 53, 84, 42, 6), '#b87a43', band.format(50, 98)) + solid(box(41, 50, 18, 20, 4), YELLOW) + f'<circle cx="50" cy="58" r="3" fill="{INK}"/><path d="M50 58V65" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>'

def snowball(cx, cy, r, colour, turn=0.3):
    """Pressed by hand: matt and lumpy, a soft shade at its lower right; its middle stays plain, a number lies on it."""
    key, shade = f's{next(keys)}', mix(colour, '#4f74b4', 0.4)
    at = lambda a, far: f'{cx + math.cos(a) * r * far:.1f} {cy + math.sin(a) * r * far:.1f}'
    edge = lumpy(cx, cy, r * 0.96, r * 0.96, 13, 0.13, turn)
    dents = ''.join(f'<path d="M{at(a, far)}Q{at(a + long / 2, far + 0.09)} {at(a + long, far)}" fill="none" stroke="{shade}" stroke-width="{r * 0.06:.1f}" stroke-linecap="round"/>' for a, far, long in ((2.5, 0.8, 0.26), (3.25, 0.76, 0.2), (4.9, 0.8, 0.24), (5.6, 0.78, 0.2)))
    return f'''<radialGradient id="{key}" cx="0.4" cy="0.34" r="0.72"><stop offset="0.35" stop-color="{mix(colour, '#ffffff', 0.5)}"/><stop offset="1" stop-color="{colour}"/></radialGradient>
        <clipPath id="{key}-in"><path d="{edge}"/></clipPath><path d="{edge}" fill="url(#{key})"/><g clip-path="url(#{key}-in)">
        <path d="{oval(cx, cy, r * 1.5)}{lumpy(cx - r * 0.13, cy - r * 0.15, r * 0.95, r * 0.95, 11, 0.12, turn)}" fill="{shade}" fill-rule="evenodd" opacity="0.75"/>{dents}</g>
        <path d="{edge}" fill="none" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>'''

def double():  # a small snowball rolls towards a large one
    snow = f'<path d="M3 93Q6 80 22 83Q34 74 50 81Q66 74 78 82Q94 79 97 93Q50 99 3 93Z" fill="#eaf4fc" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>'
    return snowball(37, 52, 33, '#d3e6f7') + snowball(80, 70, 17, '#d3e6f7', 0.6) + snow

def hollow():
    """Where a ball can lie: pressed into the snow, dark at its upper edge, light at its lower one."""
    path = 'M50 4C78 3 92 8 95 24C98 42 98 60 95 77C91 93 76 97 50 96C24 97 9 93 5 77C2 60 2 42 5 24C8 8 22 3 50 4Z'
    return f'''<linearGradient id="deep" x1="0.2" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="#3f669c"/><stop offset="0.4" stop-color="#5580b5"/><stop offset="1" stop-color="#6c98c9"/></linearGradient>
        <clipPath id="in"><path d="{path}"/></clipPath><path d="{path}" fill="url(#deep)"/><g clip-path="url(#in)">
        <path d="{path}" fill="none" stroke="#274978" stroke-width="13" opacity="0.6" transform="translate(3 6)"/><path d="{path}" fill="none" stroke="#a9cdea" stroke-width="7" opacity="0.8" transform="translate(-2 -4)"/></g>'''

def board():
    """A field of ice with a rim of snow, to be cut into nine by border-image."""
    rim, lake = box(3, 3, 94, 94, 20), box(12.5, 12.5, 75, 75, 12)
    snow = ''.join(f'<path d="{lumpy(x, y, rx, ry, 7, 0.1)}" fill="#fff" opacity="0.9"/>' for x, y, rx, ry in ((15, 13, 10, 6), (86, 12, 9, 5), (88, 87, 8, 5), (12, 88, 8, 5)))
    return solid(rim, '#bfdcf2', snow) + f'<path d="{lake}" fill="#3f6aa3" stroke="#274978" stroke-width="2.2"/>'

def pebble(colour):
    """A flat round stone; its middle stays plain, a number lies on it."""
    spots = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.7}" fill="{mix(colour, "#4a2848", 0.3)}" opacity="0.45"/>' for x, y, r in ((22, 74, 3), (30, 83, 2), (80, 70, 2.4), (74, 80, 3.2), (17, 34, 2)))
    return solid('M50 3C74 2 90 9 95 27C99 42 99 62 94 76C88 93 72 97 50 97C27 97 11 92 6 76C1 61 1 40 6 26C11 9 27 3 50 3Z', colour, spots) + '<path d="M18 22Q27 12 42 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>'

PEBBLES = {'pebble': '#ecd2a4', 'pebble-pick': '#ffc23d', 'pebble-good': '#a9d67c'}
TOYS = [ball, pyramid, compare, lovers, articles, trio, clock, gems, pairs, path, maze, kitchen, nests, bridge, sentence, builder, ride, race, ember, treasure, double]
SNOW = ['#dcebf8', '#b9e8d2', '#d3c6f6', '#f7c1d8', '#fbcf9b', '#ffd35c']  # one colour for each doubling

if __name__ == '__main__':
    for name, picture in painted([(f'toy-{toy.__name__}', toy()) for toy in TOYS], PX).items():
        out = ART / f'{name}.webp'
        picture.save(out, quality=86, method=6)
        print(out.name, out.stat().st_size)
    for name, picture in painted([(name, pebble(colour)) for name, colour in PEBBLES.items()], 144).items():
        picture.save(ART.parent / 'kit' / f'{name}.webp', quality=86, method=6)
    for name, picture in painted([*((f'snow-{step}', snowball(50, 50, 46, colour)) for step, colour in enumerate(SNOW)), ('snow-hollow', hollow()), ('snow-board', board())], 144).items():
        picture.save(ART.parent / 'kit' / f'{name}.webp', quality=86, method=6)
