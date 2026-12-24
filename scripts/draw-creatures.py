# Draws who lives in the adventure places: the hungry creatures, each hungry and fed (public/art/adventure/creature-<name>[-happy].webp),
# and the stone guardian asleep, stirring and awake (guardian-*.webp). Also the shrine Funkel sits on
# (shrine.webp) and the lantern it leaves behind (things/starlamp.webp, 114 : 150, also hangs in the home).
# Bodies out of paintings of the game (bush, rock, sand, cloud); the rest as SVG, painted by Chrome, then brushed over. A picture is 100 x 100 units, the feet stand at the bottom centre.
# Run by hand: python scripts/draw-creatures.py
import math
from pathlib import Path
from cel import EDGE, INK, body, edge, leaf, lumpy, mix, painted, painting, surface

ART = Path(__file__).resolve().parent.parent / 'public/art/adventure'
PX = 224

def eyes(cx, cy, apart, iris, happy):
    if happy:
        return ''.join(f'<path d="M{x - 4.6} {cy + 1.4}Q{x} {cy - 5} {x + 4.6} {cy + 1.4}" fill="none" stroke="{INK}" stroke-width="2.1" stroke-linecap="round"/>' for x in (cx - apart, cx + apart))
    one = lambda x: f'''<ellipse cx="{x}" cy="{cy}" rx="5.1" ry="6.1" fill="#f4ead6"/><ellipse cx="{x}" cy="{cy + 0.4}" rx="4" ry="4.9" fill="{iris}"/><path d="M{x - 4} {cy}A4 4.9 0 0 1 {x + 4} {cy}Q{x} {cy - 2} {x - 4} {cy}Z" fill="{INK}" opacity="0.35"/>
        <ellipse cx="{x}" cy="{cy + 0.4}" rx="2.1" ry="3" fill="#1d1210"/><circle cx="{x - 1.4}" cy="{cy - 2}" r="1.7" fill="#fff"/><circle cx="{x + 1.5}" cy="{cy + 2.6}" r="0.8" fill="#fff" opacity="0.85"/><path d="M{x - 4.9} {cy - 2}Q{x} {cy - 9.4} {x + 4.9} {cy - 2}" fill="none" stroke="{INK}" stroke-width="1.5" stroke-linecap="round"/>'''
    return one(cx - apart) + one(cx + apart)

def face(cx, cy, iris, happy, apart=9.5):
    mouth = f'<path d="M{cx - 4.4} {cy + 8.2}Q{cx} {cy + 9.8} {cx + 4.4} {cy + 8.2}Q{cx + 3.4} {cy + 13.4} {cx} {cy + 13.4}Q{cx - 3.4} {cy + 13.4} {cx - 4.4} {cy + 8.2}Z" fill="#7a3236" stroke="{INK}" stroke-width="1.3" stroke-linejoin="round"/>' \
        if happy else f'<ellipse cx="{cx}" cy="{cy + 10}" rx="2" ry="2.3" fill="#7a3236" stroke="{INK}" stroke-width="1.2"/>'
    hope = '' if happy else ''.join(f'<path d="M{cx + way * (apart + 4)} {cy - 8.6}Q{cx + way * apart} {cy - 11.6} {cx + way * (apart - 4)} {cy - 11.4}" fill="none" stroke="{INK}" stroke-width="1.5" stroke-linecap="round"/>' for way in (-1, 1))  # brows, higher towards the middle
    return eyes(cx, cy, apart, iris, happy) + hope + mouth

def arms(left, right, y, happy, colour, wide=6.6):
    """Hungry: both paws on the belly. Fed: one waves."""
    line = lambda d: f'<path d="{d}" fill="none" stroke="{edge(colour)}" stroke-width="{wide + 2 * EDGE}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{mix(colour, '#2b2a3c', 0.22)}" stroke-width="{wide}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{colour}" stroke-width="{wide * 0.62}" stroke-linecap="round" transform="translate(-0.7 -0.8)"/>'
    resting = lambda x, way: line(f'M{x} {y}Q{x + way * 1.5} {y + 8} {x + way * 10} {y + 9.5}')
    return resting(left, 1) + (line(f'M{right} {y - 2}Q{right + 7} {y - 8} {right + 8} {y - 18}') if happy else resting(right, -1))

def feet(cx, apart, colour):
    return ''.join(body(f'foot{k}', f'M{x - 8} 95Q{x - 8} 88 {x} 88Q{x + 8} 88 {x + 8} 95Q{x} 98.5 {x - 8} 95Z', mix(colour, '#fff4d8', 0.3), colour, mix(colour, '#2b1420', 0.4)) for k, x in enumerate((cx - apart, cx + apart)))

def moss(happy):
    """A bush that walks: leaves all over, a sprout on its head."""
    sprout = '<path d="M50 30Q49 22 51 16" fill="none" stroke="#3b4a26" stroke-width="3.6" stroke-linecap="round"/><path d="M50 30Q49 22 51 16" fill="none" stroke="#71874a" stroke-width="1.8" stroke-linecap="round"/>' + leaf(51, 17, 17, 8, -58, '#7f9a4e') + leaf(51, 17, 15, 7, 48, '#94aa5c')
    clear = '<radialGradient id="clear"><stop offset="0.45" stop-color="#b9bd7c" stop-opacity="0.9"/><stop offset="1" stop-color="#b9bd7c" stop-opacity="0"/></radialGradient><ellipse cx="50" cy="63" rx="24" ry="17" fill="url(#clear)"/>'
    return feet(50, 13, '#6d5138') + sprout + painting('encounter/bush', 14, 26, 72, 66) + clear + face(50, 60, '#6a7f3a', happy) + arms(23, 77, 73, happy, '#7d9450')

def glow(happy):
    """Lives where it is dark: skin like a wet pebble, spots and feelers that give light."""
    halo = '<radialGradient id="halo"><stop offset="0" stop-color="#a6f0dc" stop-opacity="0.6"/><stop offset="1" stop-color="#a6f0dc" stop-opacity="0"/></radialGradient>'
    lamp = lambda x, y, d: f'<path d="{d}" fill="none" stroke="#27405a" stroke-width="3.4" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#5c8a9e" stroke-width="1.7" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="12" fill="url(#halo)"/><circle cx="{x}" cy="{y}" r="4.4" fill="#d9f7e6" stroke="#4d8a8c" stroke-width="1.2"/>'
    drop = 'M50 26C66 28 80 46 81 66C82 84 70 91 50 91C30 91 18 84 19 66C20 46 34 28 50 26Z'
    spots = ''.join(f'<circle cx="{x}" cy="{y}" r="{r * 2.4}" fill="url(#halo)"/><circle cx="{x}" cy="{y}" r="{r}" fill="#c5f3e2" opacity="0.9"/>' for x, y, r in ((29, 46, 2.4), (37, 37, 1.6), (70, 48, 2), (74, 61, 2.7), (25, 61, 1.8), (62, 36, 1.5), (68, 78, 1.8), (30, 79, 1.5)))
    skin = surface('mottled', 0.07, 0.09, '#1c2c4c', 0.6, 3) + surface('pores', 0.5, 0.5, '#cfe9ee', 0.18, 8)
    return halo + feet(50, 13, '#41587e') + lamp(33, 12, 'M42 31Q38 20 33 13') + lamp(67, 12, 'M58 31Q62 20 67 13') \
        + body('glow', drop, '#8fbfca', '#4f8199', '#33456e', skin + '<ellipse cx="50" cy="84" rx="17" ry="12" fill="#b9d8d2" opacity="0.45"/>' + spots) + face(50, 56, '#3d7f8f', happy) + arms(22, 78, 73, happy, '#5d93a8')

def mushroom(happy):
    stem = 'M31 50Q27 72 27 82Q28 92 50 92Q72 92 73 82Q73 72 69 50Z'
    cap = 'M9 48C8 34 22 25 34 17C43 10 55 9 64 16C76 24 92 33 91 48C90 56 74 53 50 55C26 57 10 56 9 48Z'
    grain = surface('cap', 0.05, 0.11, '#3a2015', 0.85, 4) + surface('crumbs', 0.45, 0.45, '#e6c79a', 0.25, 9)
    fibres = surface('fibres', 0.4, 0.025, '#6b4c34', 0.55, 6) + '<path d="M26 50Q50 62 74 50V60Q50 68 26 60Z" fill="#4a3226" opacity="0.4"/>'  # the shade of the cap
    return feet(50, 12, '#74563a') + body('stem', stem, '#efe4cb', '#d6c4a2', '#a0855f', fibres) + arms(29, 71, 76, happy, '#dccbaa') + leaf(60, 16, 16, 7, 52, '#a8743c') + leaf(59, 15, 13, 6, -4, '#7d9450') \
        + body('cap', cap, '#b98a5c', '#8a5c38', '#573522', grain) + face(50, 68, '#7a6a34', happy, 8.8)

def snow(happy):
    star = ''.join(f'<g transform="translate(50 17) rotate({k * 60})"><path d="M0 0V-11M0 -6.4L-3.1 -9.6M0 -6.4L3.1 -9.6" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round"/></g>' for colour, wide in (('#5f83a4', 3.4), ('#cfe6f1', 1.8)) for k in range(6))
    cloth = lambda key, d: body(key, d, '#c98a5c', '#a9603c', '#703a2a', surface(key, 0.5, 0.12, '#3c1c18', 0.55, 5))
    scarf = cloth('scarf', 'M22 73Q50 85 78 73L79 80Q50 93 21 80Z') + cloth('end', 'M62 81L73 78.5L76 94L66 95.5Z')
    drift = painting('encounter/cloud-wide', -14, 20, 128, 78)
    return feet(50, 14, '#6f8fae') + star + body('snow', lumpy(50, 60, 31, 29, 11, 0.24, 0.1), '#ffffff', '#e6edf4', '#a9bcd6', drift) + face(50, 54, '#4f7f9f', happy) + scarf + arms(20, 80, 68, happy, '#e3ebf3')

def sand(happy):
    """Round as a small dune, with large ears for hot days and a cactus flower."""
    ear = lambda way: f'<g transform="translate({50 + way * 17} 40) rotate({way * 26})">' + body(f'ear{way + 1}', f'M-9 4Q-12 -20 {way * 3} -31Q12 -18 9 4Z', '#e0b67c', '#c08f56', '#84592f') + f'<path d="M-4.6 1Q-6 -14 {way * 2} -22Q6 -13 4.6 1Z" fill="#a8674e" opacity="0.75"/></g>'
    petals = ''.join(f'<ellipse cx="50" cy="24.4" rx="3" ry="6" fill="{'#c4627c' if k % 2 else '#b4546e'}" stroke="#6b2b42" stroke-width="0.9" transform="rotate({k * 60} 50 30)"/>' for k in range(6)) + '<circle cx="50" cy="30" r="3.2" fill="#d9ae52" stroke="#7a5224" stroke-width="0.9"/>'
    dune = painting('encounter/sand', -20, 14, 140, 84) + surface('grains', 0.7, 0.7, '#7a4a20', 0.35, 2)
    return feet(50, 14, '#8f6238') + ear(-1) + ear(1) + body('sand', lumpy(50, 62, 31, 28, 9, 0.12, 0.2), '#e8c48a', '#cf9f62', '#8c5f34', dune + '<ellipse cx="50" cy="85" rx="18" ry="11" fill="#f0dcb0" opacity="0.5"/>') + petals + face(50, 57, '#9a6428', happy) + arms(21, 79, 72, happy, '#d3a468')

def guardian(mood):
    """A mossy rock with a face, a spiral on its belly that glows once it is awake."""
    awake = mood == 'awake'
    spiral = 'M50 80Q53 80 53 77Q53 73 49 73Q44 73 44 78Q44 85 51 85Q59 85 59 77Q59 69 50 68'
    light = '<radialGradient id="light"><stop offset="0" stop-color="#8ff0dc" stop-opacity="0.65"/><stop offset="1" stop-color="#8ff0dc" stop-opacity="0"/></radialGradient><circle cx="51" cy="76" r="17" fill="url(#light)"/>' if awake else ''
    sign = light + f'<path d="{spiral}" fill="none" stroke="#2c2a2e" stroke-width="3.4" stroke-linecap="round" opacity="0.7"/><path d="{spiral}" fill="none" stroke="{"#a8f7e6" if awake else "#77746f"}" stroke-width="1.8" stroke-linecap="round"/>'
    smooth = '<radialGradient id="smooth"><stop offset="0.4" stop-color="#b4b1a8" stop-opacity="0.95"/><stop offset="1" stop-color="#b4b1a8" stop-opacity="0"/></radialGradient><ellipse cx="50" cy="49" rx="27" ry="17" fill="url(#smooth)"/>'
    lid = lambda x: f'<path d="M{x - 5} 46Q{x} 50.4 {x + 5} 46" fill="none" stroke="{INK}" stroke-width="2.1" stroke-linecap="round"/>'
    looks = {'asleep': lid(39) + lid(61), 'stirring': eyes(39, 45, 0, '#a8762c', False) + lid(61), 'awake': eyes(50, 45, 11, '#a8762c', False)}[mood]
    mouth = f'<path d="M{"44.500 55.500Q50 61 55.500 55.500" if awake else "46.500 57Q50 59.500 53.500 57"}" fill="none" stroke="{INK}" stroke-width="1.9" stroke-linecap="round"/>'
    z = lambda x, y, s: f'<path d="M{x} {y}h{s}l{-s} {s}h{s}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M{x} {y}h{s}l{-s} {s}h{s}" fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
    return painting('encounter/rock', 11, 8, 78, 87) + smooth + sign + looks + mouth + arms(18, 82, 67, awake, '#8d8b87', 8) + (z(84, 17, 7) + z(92, 6, 5) if mood == 'asleep' else '')

def lantern():
    """A star of yellow glass in a bronze frame, on a ring."""
    star = lambda r, inner: 'M' + 'L'.join(f'{50 + math.sin(math.pi * n / 5) * (inner if n % 2 else r):.1f} {64 - math.cos(math.pi * n / 5) * (inner if n % 2 else r):.1f}' for n in range(10)) + 'Z'
    ring = ''.join(f'<ellipse cx="50" cy="11" rx="6.4" ry="7" fill="none" stroke="{colour}" stroke-width="{wide}"/>' for colour, wide in (('#5a3a20', 5.4), ('#a87a42', 3)))
    frame = ''.join(f'<path d="{star(29, 16.5)}" fill="{colour}" stroke="{colour}" stroke-width="{wide}" stroke-linejoin="round"/>' for colour, wide in (('#5a3a20', 10.4), ('#95683a', 8.4), ('#c89a5a', 5.2)))
    glass = f'<radialGradient id="glass" gradientUnits="userSpaceOnUse" cx="50" cy="66" r="28"><stop offset="0" stop-color="#fff9df"/><stop offset="0.35" stop-color="#fbe6a2"/><stop offset="0.75" stop-color="#eec062"/><stop offset="1" stop-color="#cd8a3a"/></radialGradient><path d="{star(27, 14.8)}" fill="url(#glass)" stroke="#8a5a22" stroke-width="1.1" stroke-linejoin="round"/>'
    ribs = ''.join(f'<path d="M50 64L{50 + math.sin(math.pi * n / 5) * 14.4:.1f} {64 - math.cos(math.pi * n / 5) * 14.4:.1f}" stroke="#a8702c" stroke-width="1.3" opacity="0.55"/>' for n in range(1, 10, 2))
    glint = '<path d="M42 53Q38.5 57 36 57.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity="0.95"/><circle cx="46.4" cy="46.6" r="1.7" fill="#fff"/>'
    cap = body('cap', 'M43 17H57Q60 17 61 21L64 27Q64 30 60 30H40Q36 30 36 27L39 21Q40 17 43 17Z', '#d9b06e', '#a87a42', '#6c4524', surface('cap', 0.3, 0.3, strength=0.5))
    return ring + frame + f'<clipPath id="star-in"><path d="{star(34, 21)}"/></clipPath><g clip-path="url(#star-in)">{surface("frame", 0.35, 0.35, strength=0.4)}</g>' + glass + ribs + glint + cap

def shrine():
    """A small altar of painted slabs: Funkel sits on it, the gems are laid into the front by the game (`sockets` in things.js)."""
    slab = lambda k, x, y, wide, high: painting(f'kit/slab-{k}', x, y, wide, high)
    dark = '<path d="M12 53H88V59H12ZM10 81H90V85H10Z" fill="#2c2420" opacity="0.4"/>'  # the shade under what stands out
    panel = '<path d="M17 63Q17 60 20 60H80Q83 60 83 63V77Q83 80 80 80H20Q17 80 17 77Z" fill="#5f584e" opacity="0.55"/><path d="M19 80.500H81" stroke="#e6dfce" stroke-width="1.200" stroke-linecap="round" opacity="0.6"/>'
    top = body('top', 'M14 34Q50 30 86 34L96 44Q50 48 4 44Z', '#dcd5c4', '#bdb5a3', '#8b8374', surface('top', 0.06, 0.12, '#4a4238', 0.6, 3))
    cushion = '<ellipse cx="50" cy="38.500" rx="24" ry="4.200" fill="#e6cf8c" opacity="0.6"/>'
    moss = lambda x, y, wide, turn: painting('encounter/bush', x, y, wide, wide * 0.6, f'transform="rotate({turn} {x + wide / 2} {y + wide * 0.3})"')
    block = body('block', 'M12 46H88Q91 46 91 50V86H9V50Q9 46 12 46Z', '#d0c8b6', '#aca492', '#7a7265', surface('block', 0.05, 0.08, '#40382e', 0.7, 6) + surface('pits', 0.4, 0.4, '#40382e', 0.3, 2))
    return block + slab(1, 1, 81, 98, 18) + panel + dark + top + slab(2, 3, 42, 94, 12) + cushion + moss(2, 34, 20, -8) + moss(80, 82, 18, 6)

CREATURES = {'moss': moss, 'glow': glow, 'mushroom': mushroom, 'snow': snow, 'sand': sand}

if __name__ == '__main__':
    moods = ('', False), ('-happy', True)
    drawn = [(f'creature-{name}{ending}', draw(happy)) for name, draw in CREATURES.items() for ending, happy in moods] + [(f'guardian-{mood}', guardian(mood)) for mood in ('asleep', 'stirring', 'awake')] + [('shrine', shrine()), ('../things/starlamp', lantern())]
    for name, picture in painted(drawn, PX).items():
        out = ART / f'{name}.webp'
        if out.stem == 'starlamp':
            picture = picture.crop((round(PX * 0.12), 0, round(PX * 0.88), PX))
        picture.save(out, quality=88, method=6)
        print(out.name, out.stat().st_size)
