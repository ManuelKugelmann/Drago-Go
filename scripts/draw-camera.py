# Draws the camera of the photo screen (src/ar/photo.js), public/art/things/camera.webp: an old one of walnut, leather and brass that stands there a little turned,
# its strap beside it on the ground. Shapes as SVG, painted by Chrome, then brushed over (cel.py); 100 x 100 units, it stands at the bottom.
# Run by hand: python scripts/draw-camera.py [file]
import sys
from itertools import count
from pathlib import Path
from cel import EDGE, body, edge, mix, painted, painting, surface

OUT = Path(__file__).resolve().parent.parent / 'public/art/things/camera.webp'
PX = 240
WALNUT, HIDE, BRASS, STRAP, GLASS = '#80593b', '#4f5a50', '#b99356', '#7a4c31', '#2f4354'
keys = count()

def solid(path, colour, extra='', light=0.42, dark=0.4):
    return body(f's{next(keys)}', path, mix(colour, '#fff3d2', light), colour, mix(colour, '#3a2030', dark), extra)

def flat(points):
    return 'M' + 'L'.join(f'{x} {y}' for x, y in points) + 'Z'

def oval(x, y, rx, ry):
    return f'M{x - rx} {y}A{rx} {ry} 0 1 1 {x + rx} {y}A{rx} {ry} 0 1 1 {x - rx} {y}Z'

def grain(across, down, strength, seed, colour='#3c2012'):
    return surface(f'g{next(keys)}', across, down, colour, strength, seed)

def screw(x, y):
    return f'<circle cx="{x}" cy="{y}" r="1.5" fill="{mix(BRASS, "#fff3d2", 0.3)}" stroke="{edge(BRASS)}" stroke-width="0.6"/><path d="M{x - 0.9} {y + 0.5}L{x + 0.9} {y - 0.5}" stroke="{edge(BRASS)}" stroke-width="0.5"/>'

def strap(line):
    return (f'<path d="{line}" fill="none" stroke="{edge(STRAP)}" stroke-width="{3.6 + 2 * EDGE}"/><path d="{line}" fill="none" stroke="{STRAP}" stroke-width="3.6"/>'
            f'<path d="{line}" fill="none" stroke="{mix(STRAP, "#f4d9a8", 0.45)}" stroke-width="0.7" stroke-dasharray="1.9 1.6" opacity="0.8" transform="translate(-0.9 -0.6)"/>')

def camera():
    wood = lambda seed: painting('kit/board', -4, 20, 112, 78, 'opacity="0.55"') + grain(0.03, 0.34, 0.45, seed)
    side = solid(flat([(11, 37), (30, 42), (30, 92), (11, 82)]), mix(WALNUT, '#3a2030', 0.22), wood(3) + grain(0.3, 0.3, 0.2, 5), 0.3)
    top = solid(flat([(11, 37), (30, 42), (90, 36.5), (70, 32)]), mix(WALNUT, '#fff3d2', 0.2), wood(7))
    front = solid(flat([(30, 42), (90, 36.5), (90, 84), (30, 92)]), WALNUT, wood(1))
    hide = solid(flat([(34.5, 47), (86, 42), (86, 80), (34.5, 87)]), HIDE, grain(0.55, 0.55, 0.6, 9, '#1c241f') + grain(0.1, 0.12, 0.3, 11, '#a9a888'), 0.25, 0.45)
    screws = ''.join(screw(x, y) for x, y in ((32.3, 45), (88, 39.7), (88, 81.5), (32.3, 89)))
    # the finder on its top: a small box with a window
    finder = (solid(flat([(40, 22), (46, 23.5), (46, 41), (40, 39.5)]), mix(BRASS, '#3a2030', 0.3)) + solid(flat([(40, 22), (46, 23.5), (64, 21.8), (58, 20.5)]), mix(BRASS, '#fff3d2', 0.25))
              + solid(flat([(46, 23.5), (64, 21.8), (64, 39.2), (46, 41)]), BRASS, grain(0.2, 0.2, 0.25, 13)) + solid(flat([(49.5, 27.3), (60.5, 26.2), (60.5, 35.2), (49.5, 36.5)]), GLASS, '<path d="M49 36L56 26H60L52 37Z" fill="#dfe9e6" opacity="0.4"/>', 0.3))
    button = solid('M74 30.5V35.5A4.6 2 0 0 0 83.2 35V30A4.6 2 0 0 0 74 30.5Z', mix(BRASS, '#3a2030', 0.15)) + solid(oval(78.6, 30, 4.6, 2), mix(BRASS, '#fff3d2', 0.35))
    # the lens comes towards who looks at it, a little to the right
    lens = (solid(oval(60, 64.5, 20, 20.5), BRASS, grain(0.18, 0.18, 0.3, 17)) + ''.join(screw(60 + x * 17.2, 64.5 + y * 17.7) for x, y in ((-0.71, -0.71), (-0.71, 0.71), (0.1, -0.99), (0.1, 0.99)))
            + solid('M58.5 49.5A14.5 15 0 0 0 58.5 79.5L66 80.8A14.5 15.2 0 0 0 66 50.4Z', mix(BRASS, '#3a2030', 0.35), grain(0.03, 0.5, 0.4, 19)) + solid(oval(66, 65.6, 14.5, 15.2), mix(BRASS, '#fff3d2', 0.12))
            + f'<path d="{oval(66, 65.6, 11.6, 12.2)}" fill="#33261f" stroke="{edge(BRASS)}" stroke-width="0.8"/>' + solid(oval(66.4, 65.8, 9.8, 10.4), GLASS, '<ellipse cx="69" cy="71" rx="7" ry="5" fill="#8fb0a8" opacity="0.45"/><ellipse cx="66.5" cy="66" rx="4.2" ry="4.6" fill="#141d27" opacity="0.75"/>', 0.35, 0.6)
            + '<ellipse cx="62.3" cy="60.6" rx="2.9" ry="3.7" fill="#f4f1e2" opacity="0.85" transform="rotate(28 62.3 60.6)"/><ellipse cx="70.5" cy="71.5" rx="1.3" ry="1.7" fill="#f2d9a0" opacity="0.7"/>')
    loop = f'<circle cx="14.5" cy="46.5" r="3" fill="none" stroke="{edge(BRASS)}" stroke-width="2.8"/><circle cx="14.5" cy="46.5" r="3" fill="none" stroke="{BRASS}" stroke-width="1.5"/>'
    # it hangs from its ring to the ground and comes back behind
    return strap('M4 60C2 72 -1 84 5 90C12 96 18 88 24 80') + side + top + front + hide + screws + button + finder + lens + strap('M13.5 47.5C8 48 5 53 4 61') + loop

if __name__ == '__main__':
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
    picture = painted([('camera', camera())], PX, 0.1, 9)['camera']
    picture = picture.crop(picture.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    picture.save(out, quality=86, method=6)
    print(out.name, picture.size, out.stat().st_size)
