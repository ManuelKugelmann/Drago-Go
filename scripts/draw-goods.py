"""What the kitchen buys, one piece of each: public/art/goods/<name>.webp. Drawn as SVG and brushed over (cel.py), so that the basket holds what stands on the slate.

Usage: python scripts/draw-goods.py [folder]
Cheese, honey and nuts are there already: public/art/things/{supply-cheese,supply-honey,food-nut}.webp.
"""
import sys
from itertools import count
from pathlib import Path
from cel import PAINTED, body, edge, leaf, mix, painted, surface

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else PAINTED / 'goods'
PX = 132
keys = count()
LEAF, STALK, GLASS, CORK = '#7c9a4c', '#8a7348', '#c9dcd6', '#b98d5c'


def solid(path, colour, extra='', deep=0.4): return body(f's{next(keys)}', path, mix(colour, '#fff6dc', 0.42), colour, mix(colour, '#4a2838', deep), extra)
def oval(cx, cy, rx, ry=None): ry = ry or rx; return f'M{cx - rx} {cy}A{rx} {ry} 0 1 1 {cx + rx} {cy}A{rx} {ry} 0 1 1 {cx - rx} {cy}Z'
def grain(across, down, strength=0.3, seed=1, colour='#5a3418'): return surface(f'g{next(keys)}', across, down, colour, strength, seed)
def line(path, colour, wide=1.2, much=0.6): return f'<path d="{path}" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round" stroke-linejoin="round" opacity="{much}"/>'
def fill(path, colour, much=1.0): return f'<path d="{path}" fill="{colour}" opacity="{much}"/>'
def soft(path, colour, much, blur=3): k = f'b{next(keys)}'; return f'<filter id="{k}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{blur}"/></filter><path d="{path}" fill="{colour}" opacity="{much}" filter="url(#{k})"/>'
def stalk(path, wide=3.2): return line(path, edge(STALK), wide + 2.2, 1) + line(path, STALK, wide, 1)


def lemon():
    form = 'M8 55Q12 51 17 46Q28 26 52 25Q74 25 85 44Q93 49 95 56Q91 60 85 64Q74 82 50 82Q27 81 17 63Q12 60 8 55Z'
    return solid(form, '#dfc054', soft('M20 40Q40 24 60 34Q40 40 24 54Z', '#fff3bd', 0.5) + soft('M60 82Q86 74 90 54Q96 80 70 92Z', '#a9b04a', 0.35) + grain(0.9, 0.9, 0.16, 3, '#8a6a20'), 0.3)


def apple():
    form = 'M50 27Q60 19 73 22Q90 27 90 50Q89 74 73 87Q62 94 51 88Q39 94 28 87Q12 74 11 50Q11 28 28 22Q40 19 50 27Z'
    return stalk('M50 31Q49 19 55 9') + solid(form, '#b7524a', soft('M14 60Q10 30 34 24Q26 48 34 82Z', '#e0b060', 0.75, 5) + ''.join(line(f'M{50 + d} 30Q{50 + d * 2.6} 56 {50 + d * 1.5} 88', '#e3a47c', 1.1, 0.28) for d in (-15, -8, 8, 15, 21)) + soft(oval(50, 28, 13, 4), '#5c2c22', 0.7, 2)) + leaf(54, 17, 24, 8, 62, LEAF)


def pear():
    form = 'M52 14Q63 15 66 30Q69 42 79 53Q90 66 82 82Q72 95 50 94Q27 95 19 81Q12 65 25 51Q36 40 39 28Q42 14 52 14Z'
    return stalk('M52 17Q51 10 57 4') + solid(form, '#a9ad54', soft('M66 40Q88 60 80 86Q66 92 64 70Z', '#b8683e', 0.5, 6) + grain(0.75, 0.75, 0.26, 8, '#6a5a24')) + leaf(55, 11, 20, 7, 70, LEAF)


def egg(): return solid('M50 10Q70 12 80 44Q88 74 71 87Q50 98 29 87Q12 74 20 44Q30 12 50 10Z', '#dbb48e', soft('M26 60Q24 30 46 20Q36 44 38 74Z', '#fff2da', 0.55, 5) + grain(0.6, 0.6, 0.18, 5, '#8c5a38'), 0.28)


def onion():
    form = 'M50 24Q56 34 72 41Q92 52 89 68Q85 88 55 91L50 94L45 91Q15 88 11 68Q8 52 28 41Q44 34 50 24Z'
    skin = ''.join(line(f'M50 26Q{50 + d * 0.5} 40 {50 + d} 62Q{50 + d * 0.8} 84 50 91', '#8a4c28', 1.2, 0.5) for d in (-34, -23, -11, 1, 12, 24, 34))
    roots = ''.join(line(f'M50 91Q{50 + d} 93 {50 + d * 1.6} {98 - abs(d) * 0.5}', '#9c8458', 1.1, 0.9) for d in (-5, -2, 2, 5))
    return roots + line('M50 28Q46 18 40 11M50 28Q51 16 53 7M50 28Q55 20 62 15', edge('#b98a50'), 4, 1) + line('M50 28Q46 18 40 11M50 28Q51 16 53 7M50 28Q55 20 62 15', '#c79a5e', 2, 1) + solid(form, '#c48a4c', skin + soft('M20 60Q22 46 40 42Q32 60 36 80Z', '#f4d8a0', 0.5, 4))


def carrot():
    green = ''.join(line(f'M60 36Q{60 + a * 0.4} {36 + b * 0.5} {60 + a} {36 + b}', tone, wide, 1) for wide, tone in ((5.4, edge(LEAF)), (3, LEAF)) for a, b in ((2, -31), (14, -29), (25, -21), (32, -10), (33, 1)))
    tufts = ''.join(leaf(x, y, 11, 5, t, mix(LEAF, '#a9bd62', s)) for x, y, t, s in ((62, 14, -16, 0), (63, 13, 14, 0.4), (75, 15, 6, 0.2), (74, 17, 44, 0.5), (85, 22, 24, 0), (85, 24, 62, 0.4), (92, 30, 50, 0.3), (91, 35, 88, 0), (87, 38, 110, 0.4)))
    form = 'M46 33Q58 26 67 34Q75 43 67 54Q45 78 9 94Q4 95 7 90Q24 56 46 33Z'
    return green + tufts + solid(form, '#d07f3c', ''.join(line(p, '#8e4a20', 1.3, 0.5) for p in ('M45 42Q50 46 52 50', 'M64 52Q58 50 55 52', 'M32 56Q38 58 41 63', 'M46 71Q42 67 38 68', 'M22 73Q26 74 28 78', 'M57 38Q60 42 65 42')) + grain(0.1, 0.4, 0.2, 2))


def cherry():
    one = lambda x, y, r: solid(f'M{x - r} {y}Q{x - r} {y - r} {x - r * 0.35} {y - r}Q{x} {y - r * 0.8} {x + r * 0.35} {y - r}Q{x + r} {y - r} {x + r} {y}Q{x + r * 0.9} {y + r} {x} {y + r}Q{x - r * 0.9} {y + r} {x - r} {y}Z', '#9c3a42') + f'<ellipse cx="{x - r * 0.4}" cy="{y - r * 0.42}" rx="{r * 0.2}" ry="{r * 0.12}" fill="#f6d9c4" opacity="0.45" transform="rotate(-35 {x - r * 0.4} {y - r * 0.42})"/>'
    return stalk('M28 56Q34 28 60 9', 2) + stalk('M70 62Q70 34 60 9', 2) + leaf(60, 11, 34, 11, 104, LEAF) + one(28, 72, 21) + one(72, 76, 20)


def mushroom():
    foot = 'M38 50Q42 68 34 88Q50 97 66 88Q58 68 62 50Z'
    return solid(foot, '#e0cfae', ''.join(line(f'M{x} 58Q{x + 1} 74 {x - 1} 90', '#94785a', 1, 0.35) for x in (43, 49, 55)), 0.3) + solid('M7 53Q8 14 50 12Q92 14 93 53Q86 61 50 61Q14 61 7 53Z', '#9a6a44', soft('M18 44Q22 20 48 18Q34 34 34 52Z', '#e2bd90', 0.6, 4) + grain(0.35, 0.35, 0.2, 9)) + fill('M10 54Q50 48 90 54Q82 61 50 61Q18 61 10 54Z', '#c9ae88', 0.9) + line('M12 55Q50 49 88 55', edge('#9a6a44'), 1, 0.6)


def bread():
    form = 'M6 62Q4 36 26 30Q50 22 74 30Q96 36 94 62Q92 78 78 80Q50 85 22 80Q8 78 6 62Z'
    cuts = ''.join(fill(f'M{x} 62Q{x + 3} 42 {x + 15} 31Q{x + 17} 44 {x + 8} 64Q{x + 4} 68 {x} 62Z', '#e9c78c', 0.95) + line(f'M{x} 62Q{x + 3} 42 {x + 15} 31', '#7c4420', 1.4, 0.7) for x in (20, 40, 60))
    return solid(form, '#b87a40', cuts + grain(0.25, 0.4, 0.26, 6) + soft('M10 74Q50 84 90 74L90 90L10 90Z', '#6c3c22', 0.45, 3))


def butter():
    paper, dish = '#e6dcc4', '#8fa6ae'
    return solid('M6 74Q50 82 94 74Q92 88 76 90H24Q8 88 6 74Z', dish) + solid('M15 45L68 38L88 47L88 73Q56 80 15 73Z', '#e3c462', soft('M68 38L88 47V76H68Z', '#a87a2c', 0.4, 2), 0.25) + fill('M15 45L68 38L88 47L36 55Z', '#f3df94', 0.9) + line('M15 45L36 55L88 47M36 55V77', edge('#e3c462'), 1.1, 0.7) + solid('M14 44L50 39.500L61 44L61 75.500Q38 78 14 74Z', paper, ''.join(line(p, '#a2937a', 1, 0.5) for p in ('M22 46L24 72', 'M36 55L34 76', 'M50 42L54 60', 'M44 60L50 74')), 0.25)


def bottle(tone, up_to, milky):
    form, glass = 'M40 9H60V24Q61 32 70 40Q74 45 74 52V86Q74 93 66 93H34Q26 93 26 86V52Q26 45 30 40Q39 32 40 24Z', mix(tone, GLASS, 0.72)
    inside = f'M0 {up_to}Q50 {up_to + 4} 100 {up_to}V100H0Z'
    cap = solid('M37 4H63V13H37Z', '#c2a268' if milky else CORK, grain(0.3, 0.3, 0.3, 2))
    return solid(form, glass, fill(inside, tone) + line(f'M26 {up_to}Q50 {up_to + 4} 74 {up_to}', mix(tone, '#ffffff', 0.5), 1.4, 0.8) + soft('M64 40Q74 46 74 60V93H62Z', edge(tone), 0.35, 4) + soft('M31 48Q33 44 37 42V84H31Z', '#ffffff', 0.5, 1.4), 0.25) + cap


def milk(): return bottle('#efe6d2', 27, True)
def juice(): return bottle('#8a4038', 34, False)


def pesto():
    form, inside = 'M22 32H78V38Q84 42 84 50V82Q84 92 74 92H26Q16 92 16 82V50Q16 42 22 38Z', 'M0 46Q50 51 100 46V100H0Z'
    return solid(form, mix('#6f8a40', GLASS, 0.7), fill(inside, '#6f8a40') + grain(0.4, 0.4, 0.5, 12, '#2f4420') + soft('M21 50Q23 45 28 44V84H21Z', '#ffffff', 0.45, 1.4)) + solid('M28 56H72V79H28Z', '#e6d6b0', grain(0.05, 0.3, 0.18, 4), 0.25) + leaf(50, 75, 15, 7, 0, LEAF) + solid('M17 12Q50 6 83 12L88 30Q82 27 76 31Q68 27 60 31Q50 27 41 31Q32 27 25 31Q18 27 12 30Z', '#b35c4c', ''.join(line(f'M{x} 8V34', '#ecd9bc', 2.4, 0.5) for x in range(18, 90, 11)) + ''.join(line(f'M8 {y}H92', '#ecd9bc', 2.4, 0.5) for y in (15, 24))) + line('M18 28Q50 32 82 28', '#d8c08c', 2, 0.9)


def pretzel():
    rope = 'M50 60Q22 74 13 52Q6 26 28 22Q48 20 50 44Q51 60 70 82M50 60Q78 74 87 52Q94 26 72 22Q52 20 50 44Q49 60 30 82'
    salt = ''.join(f'<rect x="{x}" y="{y}" width="3.2" height="2.6" rx="0.7" fill="#f8efdc" stroke="#8a5a34" stroke-width="0.4" transform="rotate({x * 7 % 90} {x} {y})"/>' for x, y in ((14, 44), (20, 30), (32, 23), (79, 29), (86, 45), (68, 22), (21, 60), (77, 61), (62, 74), (37, 74)))
    return line(rope, edge('#a8622e'), 14.6, 1) + line(rope, '#a8622e', 12, 1) + f'<g transform="translate(-1.4 -1.8)">{line(rope, "#d79a58", 5, 0.75)}</g>' + line('M58 66L68 79M42 66L32 79', '#ecc890', 2.4, 0.8) + salt


GOODS = (lemon, apple, pear, egg, onion, carrot, cherry, mushroom, bread, butter, milk, juice, pesto, pretzel)
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); total = 0
    for name, picture in painted([(one.__name__, one()) for one in GOODS], PX, 0.12).items():
        picture = picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()); picture.save(OUT / f'{name}.webp', quality=86, method=6); total += (OUT / f'{name}.webp').stat().st_size
    print(len(GOODS), 'goods', total // 1024, 'KB')
