# Draws the paper lanterns of the goals (src/quests/lantern.js), public/art/things/paper-<n>.webp, and paper-<n>-lit.webp with a light inside.
# Shapes as SVG, painted by Chrome, then brushed over (cel.py). Run by hand: python scripts/draw-lanterns.py
from pathlib import Path
from cel import body, edge, mix, painted, surface

ART = Path(__file__).resolve().parent.parent / 'public/art/things'
PX, HIGH = 372, 124  # px of the picture's height; a lantern is 100 x 124 units
WOOD, CORD = ('#c49d70', '#94704a', '#5e432c'), '#8d6a45'
# paper without a light: light, middle, shade; with one: near the flame, middle, at the rim
PAPERS = [(('#a9705c', '#875245', '#583438'), ('#fff0c4', '#eda46a', '#b4573f')), (('#b0905a', '#8d7044', '#5b4836'), ('#fff3c8', '#f0c46c', '#b57f36')),
          (('#819a80', '#5f7c6d', '#3b5450'), ('#fbf6cc', '#b9cf92', '#64906c'))]

BODY = 'M31 24C10 32 4 46 4 60C4 74 10 89 31 97Q50 100 69 97C90 89 96 74 96 60C96 46 90 32 69 24Q50 27 31 24Z'
HOOPS = [(33, 13.5, 6), (43, 7, 8), (54, 4.3, 9), (66, 4.3, 9.5), (77, 7.5, 9), (87, 14, 7)]  # height at the rim, its x there, how far it hangs down

def hoop(y, x, deep, colour, wide, opacity, low=0):
    return f'<path d="M{x} {y + low}Q50 {y + low + deep * 2} {100 - x} {y + low}" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round" opacity="{opacity}"/>'

def lantern(which, lit):
    light, mid, dark = PAPERS[which][lit]; line = edge(dark if lit else mid)
    glow = f'''<radialGradient id="flame" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stop-color="{light}"/><stop offset="0.45" stop-color="{mix(light, mid, 0.75)}"/><stop offset="0.8" stop-color="{mix(mid, dark, 0.45)}"/><stop offset="1" stop-color="{dark}"/></radialGradient>
        <path d="{BODY}" fill="url(#flame)"/>''' if lit else ''
    folds = ''.join(hoop(*at, dark, 3.4, 0.3, -1.6) + hoop(*at, line, 0.9, 0.65) + hoop(*at, mix(light, '#fff6dc', 0.4), 1.2, 0.35, 1.3) for at in HOOPS)
    paper = body('paper', BODY, mid if lit else light, mid, dark, glow + surface('fibre', 0.05, 0.4, dark, 0.28, which + 2) + folds)
    cap = lambda key, d, seed: body(key, d, *WOOD, surface(key, 0.03, 0.3, strength=0.5, seed=seed))
    tone = mix(PAPERS[which][1][2], '#6b4a3a', 0.25)
    strands = ''.join(f'<path d="M{50 + x * 0.5} 107Q{50 + x * 0.8} 114 {50 + x} {end}" fill="none" stroke="{edge(tone)}" stroke-width="0.7" opacity="0.7"/>' for x, end in ((-3.4, 120), (-1.2, 122), (1.2, 121.5), (3.4, 120)))
    tassel = body('tassel', 'M47 105L53 105Q54 112 56 119.500L53.500 121L52 122.500L50 121.500L48 122.500L46 121L44 119.500Q46 112 47 105Z', mix(tone, '#ffe9c4', 0.35), tone, mix(tone, '#2b1420', 0.35)) + strands
    cord = f'<path d="M50 0V16" stroke="{edge(CORD)}" stroke-width="3.2"/><path d="M50 0V16" stroke="{CORD}" stroke-width="1.6"/>'
    return f'<g transform="translate({50 - 50 * 100 / HIGH} 0) scale({100 / HIGH})">{cord}{tassel}{paper}{cap("foot", "M31 95.500Q50 98.500 69 95.500L66.500 104Q50 107 33.500 104Z", 3)}{cap("cap", "M34.500 14.500Q50 12.500 65.500 14.500L70 24.500Q50 28 30 24.500Z", 5)}</g>'

if __name__ == '__main__':
    pictures = painted([(f'paper-{which}{"-lit" if lit else ""}', lantern(which, lit)) for which in range(3) for lit in (0, 1)], PX)
    wide = round(PX * 100 / HIGH); left = (PX - wide) // 2
    for name, picture in pictures.items():
        picture.crop((left, 0, left + wide, PX)).save(ART / f'{name}.webp', quality=88, method=6); print(name, (ART / f'{name}.webp').stat().st_size)
