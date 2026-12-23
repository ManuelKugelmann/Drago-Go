# Draws what grows in the Palmenoase, public/art/adventure/: a palm tree (desert-palm.webp) and the prickly pear with and without its
# figs (desert-bush.webp, desert-bush-empty.webp). Shapes as SVG, painted by Chrome, then brushed over (cel.py); a picture is 100 x 100
# units, the foot stands at the bottom centre. Run by hand: python scripts/draw-oasis.py
import math, random
from pathlib import Path
from cel import INK, body, painted

ART = Path(__file__).resolve().parent.parent / 'public/art/adventure'

def bent(x0, y0, x1, y1, x2, y2, t):
    """A point on a curve and the direction it goes there."""
    a, b, c = (1 - t) ** 2, 2 * t * (1 - t), t * t
    return a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2, math.atan2((1 - t) * (y1 - y0) + t * (y2 - y1), (1 - t) * (x1 - x0) + t * (x2 - x1))

def frond(chance, top, turn, long, drop, colours):
    """A palm leaf from the top of the trunk: a bent rib, narrow leaflets to both sides that hang towards the tip."""
    shade, middle, light = colours
    x0, y0 = top
    way = math.radians(turn)
    curve = (x0, y0, x0 + math.cos(way) * long * 0.55, y0 - math.sin(way) * long * 0.55 - 5, x0 + math.cos(way) * long, y0 - math.sin(way) * long * 0.62 + drop)
    sides = {1: [], -1: []}
    for side in sides:
        for k in range(15):
            t = 0.1 + 0.9 * k / 14
            x, y, along = bent(*curve, t)
            reach = (15 * math.sin(math.pi * min(1, 0.16 + t * 0.86)) ** 0.7 + 2.5) * chance.uniform(0.9, 1.1) * long / 44
            lean = along + side * (1.12 - 0.62 * t)
            tx, ty = x + math.cos(lean) * reach, y + math.sin(lean) * reach + 2.4
            wx, wy = math.cos(along) * 1.5, math.sin(along) * 1.5
            sides[side].append(f'M{x - wx:.1f} {y - wy:.1f}Q{(x + tx) / 2 - wx * 1.3:.1f} {(y + ty) / 2 - wy * 1.3 - 0.8:.1f} {tx:.1f} {ty:.1f}Q{(x + tx) / 2 + wx * 1.2:.1f} {(y + ty) / 2 + wy * 1.2:.1f} {x + wx:.1f} {y + wy:.1f}Z')
    rib = f'M{curve[0]:.1f} {curve[1]:.1f}Q{curve[2]:.1f} {curve[3]:.1f} {curve[4]:.1f} {curve[5]:.1f}'
    lit, dim = (sides[-1], sides[1]) if math.cos(way) >= 0 else (sides[1], sides[-1])
    everything = ''.join(lit + dim)
    return (f'<path d="{everything}" fill="{INK}" stroke="{INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="{"".join(dim)}" fill="{shade}"/><path d="{"".join(lit)}" fill="{middle}"/>'
            f'<path d="{"".join(lit[2:12:2])}" fill="{light}"/><path d="{rib}" fill="none" stroke="{light}" stroke-width="1.1" stroke-linecap="round"/>')

def palm():
    chance = random.Random(4)
    top, foot = (53, 37), (47, 97)
    trunk = 'M41 97Q46 92 46.5 82Q48 58 50 37L57 37Q56 60 55 82Q55 92 60 97Q50 99.5 41 97Z'
    rings = ''.join(f'<path d="M{44 + (90 - y) * 0.1:.1f} {y}Q{50 + (90 - y) * 0.06:.1f} {y + 3.4} {57 + (90 - y) * 0.02:.1f} {y - 0.6}" fill="none" stroke="#6b4426" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>' for y in range(42, 95, 5))
    back, front = ('#2c6a45', '#3b8550', '#549b58'), ('#3c8a48', '#5fb052', '#9bd768')
    behind = ''.join(frond(chance, top, turn, long, drop, back) for turn, long, drop in ((68, 32, 4), (112, 32, 4), (24, 38, 12), (156, 38, 12)))
    before = ''.join(frond(chance, top, turn, long, drop, front) for turn, long, drop in ((-4, 41, 21), (184, 41, 21), (46, 40, 5), (134, 40, 5), (90, 27, 2), (-42, 22, 13), (222, 22, 13)))
    dates = ''.join(f'<circle cx="{x}" cy="{y}" r="2.7" fill="{colour}" stroke="{INK}" stroke-width="1.2"/><circle cx="{x - 0.8}" cy="{y - 0.9}" r="0.8" fill="#fff3cf"/>' for x, y, colour in ((49, 44, '#d9772c'), (57, 44.5, '#d9772c'), (53, 47.5, '#e98f3a'), (50, 49.5, '#c9661f'), (56.5, 49, '#e98f3a'), (53.4, 42.6, '#e98f3a')))
    grass = ''.join(f'<path d="M{x} 98Q{x + lean * 0.4} {98 - tall * 0.6} {x + lean} {98 - tall}Q{x + lean * 0.3 + 2} {98 - tall * 0.5} {x + 3.4} 98Z" fill="{colour}" stroke="{INK}" stroke-width="1.1" stroke-linejoin="round"/>'
                    for x, lean, tall, colour in ((39, -5, 8, '#5fb052'), (42, -2, 11, '#8fce5a'), (56, 4, 10, '#5fb052'), (59, 7, 7, '#8fce5a')))
    return behind + body('trunk', trunk, '#d9a874', '#b07a4a', '#74482a', rings).replace('stroke-width="2.3"', 'stroke-width="1.4"') + before + dates + grass

def pads(figs):
    """Flat round pads that grow out of one another, with small light thorns."""
    out = ''
    # x, y of the foot, how long, how wide, how far it leans; from back to front
    grown = [(37, 62, 30, 22, -26), (62, 60, 31, 22, 24), (50, 58, 34, 24, 2), (30, 84, 33, 25, -48), (71, 84, 33, 25, 46), (50, 97, 44, 33, 0)]
    for k, (x, y, long, wide, lean) in enumerate(grown):
        path = f'M0 0C{-wide * 0.35} {-long * 0.06} {-wide * 0.62} {-long * 0.45} {-wide * 0.48} {-long * 0.76}C{-wide * 0.36} {-long * 1.08} {wide * 0.36} {-long * 1.08} {wide * 0.48} {-long * 0.76}C{wide * 0.62} {-long * 0.45} {wide * 0.35} {-long * 0.06} 0 0Z'
        thorns = ''.join(f'<path d="M{a * wide - 1.3:.1f} {-b * long - 1:.1f}l1.3 1.3l1.3 -1.3" fill="none" stroke="#f7f3c8" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>' for a, b in ((-0.24, 0.72), (0.05, 0.84), (0.27, 0.66), (-0.12, 0.5), (0.14, 0.42), (-0.02, 0.22)))
        light = ('#a5d977', '#6db45c', '#33784a') if k > 2 else ('#8fcb70', '#58a257', '#2b6845')
        fruits = ''.join(f'<g transform="translate({a * wide:.1f} {-b * long:.1f}) rotate({turn})">' + f'<path d="M0 2C-4.4 1 -5 -6.4 -2.8 -8.6L2.8 -8.6C5 -6.4 4.4 1 0 2Z" fill="#e0457c" stroke="{INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="M-2.8 -8.6Q0 -6.6 2.8 -8.6" fill="none" stroke="#ffd36b" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="-1.5" cy="-4.2" rx="1" ry="2" fill="#ffc2d6"/></g>' for a, b, turn in ((-0.32, 0.94, -28), (0.0, 1.0, 0), (0.32, 0.94, 28))) if figs and k != 5 else ''
        out += f'<g transform="translate({x} {y}) rotate({lean})">{fruits}{body(f"pad{k}", path, *light, thorns)}</g>'
    return f'<g transform="translate(50 97) scale(0.86) translate(-50 -97)">{out}</g>'  # room for the figs beside

if __name__ == '__main__':
    for px, drawings in ((384, [('desert-palm', palm())]), (192, [('desert-bush', pads(True)), ('desert-bush-empty', pads(False))])):
        for name, picture in painted(drawings, px).items():
            out = ART / f'{name}.webp'
            picture.save(out, quality=88, method=6)
            print(out.name, out.stat().st_size)
