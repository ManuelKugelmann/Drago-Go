# Draws the things that stand before the hill of the start screen, public/art/things/: the bell for the sounds (bell.webp, and bell-quiet.webp with a
# scarf around it), the book about the game (tale.webp) and the parcel with the game for the phone (parcel.webp).
# Shapes as SVG in a box of 100 x 100 units, painted by Chrome, then brushed over (cel.py). Run by hand: python scripts/draw-start.py [name …]
import sys
from pathlib import Path
from cel import INK, body, edge, painted, surface

ART = Path(__file__).resolve().parent.parent / 'public/art/things'
PX = 256

line = lambda d, colour, wide=1.6, opacity=1: f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"/>'
WOOD, BRASS, PAPER = ('#c49d70', '#94704a', '#5e432c'), ('#f8e09c', '#cd9c48', '#805626'), ('#f3e8cf', '#d9c7a0', '#a58c63')
RIBBON, KRAFT = ('#e08a76', '#b85043', '#7c302b'), ('#e0be8c', '#bb915c', '#825e39')

def frame():
    grain = line('M20 40L20.6 82M23 30L23 60', '#5a3820', 1.2, 0.6)
    post = body('post', 'M16 95L17.4 9Q21.500 6 26 9L27 95Q21 98 16 95Z', *WOOD, surface('post', 0.32, 0.018, strength=0.6) + grain)
    beam = body('beam', 'M10 12L84 8Q87.500 8 87.500 11.500L87 17Q87 20 84 20L10.500 23Q8 22.500 8 19L8 15Q8 12 10 12Z', *WOOD, surface('beam', 0.018, 0.32, strength=0.6, seed=4) + line('M30 16L62 14.500M52 18L78 16.600', '#5a3820', 1.2, 0.6))
    brace = body('brace', 'M25 45L46 20L52 20L27 53Z', *WOOD, surface('brace', 0.1, 0.06, strength=0.6))
    tuft = ''.join(f'<path d="M{x} 97Q{x + lean * 0.3} {90 - high * 0.4} {x + lean} {96 - high}Q{x + lean * 0.6 + 2} 90 {x + 4} 97Z" fill="{colour}" stroke="{edge(colour)}" stroke-width="0.8"/>'
                   for x, lean, high, colour in ((9, -4, 11, '#5c7236'), (14, 1, 15, '#7d8f47'), (24, 3, 13, '#6a7f3d'), (29, 6, 10, '#5c7236')))
    return brace + post + beam + tuft

def bell(quiet):
    turn = 0 if quiet else 13
    rope = line('M61 18L61 27', INK, 5) + line('M61 18L61 27', '#d8bd86', 2.4)
    clapper = '' if quiet else body('clapper', 'M55 73A6.500 6.500 0 1 0 68 73A6.500 6.500 0 1 0 55 73Z', *BRASS)
    shine = line('M49 44Q46.500 55 45 62', '#fffbe2', 3.4, 0.85) + line('M42 65.500Q61 71 80 65.500', '#8a5a24', 1.6, 0.7)
    metal = body('bell', 'M61 25.500Q67.500 25.500 68.500 31Q77.500 35 78.500 49Q79.500 61 87 67.500Q89 71 84.500 72.500Q61 78 37.500 72.500Q33 71 35 67.500Q42.500 61 43.500 49Q44.500 35 53.500 31Q54.500 25.500 61 25.500Z', *BRASS, surface('metal', 0.07, 0.1, '#6a4a26', 0.4, 3) + shine)
    scarf = '' if not quiet else (body('tail', 'M69 55L79 55Q82 68 80 84L69.500 83Q71 68 69 55Z', '#7fb0c9', '#4c7f9e', '#2f5672', line('M71 78.500L80 79.500', '#e8f3f7', 2.2, 0.8))
        + body('scarf', 'M39.500 52Q61 60 82.500 52L84.500 62Q61 71 37.500 62Z', '#8fbcd2', '#5489a7', '#335d7a', line('M48 56L46.500 65M58 58L57.500 67.500M69 57.500L70 67', '#e8f3f7', 2.2, 0.8)))
    return frame() + rope + f'<g transform="rotate({turn} 61 24)">{clapper}{metal}{scarf}</g>'

def tale():
    """A thick book that stands open a little, a dragon's eye on its cover."""
    pages = body('pages', 'M26 20L84 13Q88 13 88 17L88 84Q88 88 84 88.500L28 95Z', *PAPER, line('M32 91L85 85M31 88L85 81.500M30 85L85 78', '#a98f5c', 1, 0.7))
    back = body('back', 'M22 18Q22 13 28 12L88 6Q93 6 93 11L93 86Q93 91 88 91.500L84 92L84 88L88 84L88 17Z', '#6f8260', '#475c43', '#293829')
    corner = lambda d: f'<path d="{d}" fill="#a9803f" stroke="{edge("#a9803f")}" stroke-width="1.4" stroke-linejoin="round"/>'
    star = 'M46 34L50.500 45L62 46L53 53.500L56 65L46 58.500L36 65L39 53.500L30 46L41.500 45Z'
    cover = body('cover', 'M10 17Q10 12 15 12.500L73 20Q78 21 78 26L78 91Q78 96 73 95.500L15 88Q10 87 10 82Z', '#8fa672', '#587a4c', '#33492f',
        surface('leather', 0.09, 0.09, '#22331f', 0.5) + surface('worn', 0.5, 0.5, '#d6cfa0', 0.08, 7) + line('M17.500 13L17.500 88', '#22301f', 2, 0.7) + line('M24 21L71 27L71 87L24 81Z', '#b99b58', 1.6, 0.9) + corner('M62 18.500L78 20.500L78 37Z') + corner('M62 95L78 96L78 79Z'))
    return back + pages + cover + body('star', star, *BRASS)

def parcel():
    """A parcel with a bow: the game, to be kept on the phone."""
    side = body('box', 'M12 42L88 42L85 92Q84.500 95 81 95L19 95Q15.500 95 15 92Z', *KRAFT, surface('kraft', 0.05, 0.12, '#4a3220', 0.6) + surface('fibre', 0.6, 0.6, '#4a3220', 0.25, 5) + line('M22 58L40 58M60 84L78 84', '#8a5f35', 1.200, 0.5))
    band = body('band', 'M43 42L57 42L56.500 95L43.500 95Z', *RIBBON, surface('band', 0.35, 0.02, '#4a1d1e', 0.55))
    lid = body('lid', 'M8 30Q8 27 11 27L89 27Q92 27 92 30L91 43Q91 45 88 45L12 45Q9 45 9 43Z', *KRAFT, surface('lid', 0.05, 0.12, '#4a3220', 0.5, 9))
    over = body('over', 'M42.500 27L57.500 27L57 45L43 45Z', *RIBBON)
    bow = body('left', 'M50 27Q30 28 24 18Q22 8 32 8Q44 9 50 27Z', *RIBBON, line('M47 24Q39 19 32 16M46 25Q38 23 31 21', '#5a2424', 1.3, 0.6)) + body('right', 'M50 27Q70 28 76 18Q78 8 68 8Q56 9 50 27Z', *RIBBON, line('M53 24Q61 19 68 16M54 25Q62 23 69 21', '#5a2424', 1.3, 0.6))
    return side + band + lid + over + bow + body('knot', 'M44 27Q44 20 50 20Q56 20 56 27Q56 32 50 32Q44 32 44 27Z', *RIBBON)

if __name__ == '__main__':
    drawn = [(name, draw()) for name, draw in {'bell': lambda: bell(False), 'bell-quiet': lambda: bell(True), 'tale': tale, 'parcel': parcel}.items() if not sys.argv[1:] or name in sys.argv[1:]]
    for name, picture in painted(drawn, PX).items():
        out = ART / f'{name}.webp'
        picture.save(out, quality=88, method=6)
        print(out.name, out.stat().st_size)
