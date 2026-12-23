# Draws who lives in the adventure places: the hungry creatures, each hungry and fed (public/art/adventure/creature-<name>[-happy].webp),
# and the stone guardian asleep, stirring and awake (guardian-*.webp). Also the shrine Funkel sits on
# (shrine.webp) and the lantern it leaves behind (things/starlamp.webp, 114 : 150, also hangs in the home).
# Shapes as SVG, painted by Chrome, then brushed over. A picture is 100 x 100 units, the feet stand at the bottom centre.
# Run by hand: python scripts/draw-creatures.py
import math, os, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art/adventure'
CHROME = os.environ.get('CHROME', 'C:/Program Files/Google/Chrome/Application/chrome.exe')
PX, FINE = 224, 3  # the finished picture, and how much larger it is drawn
INK = '#3a2418'

def lumpy(cx, cy, rx, ry, lumps, deep, turn=0.0):
    """An oval of soft round lumps, like moss or fresh snow."""
    at = [(cx + math.cos(a) * rx, cy + math.sin(a) * ry) for a in (turn + 2 * math.pi * k / lumps for k in range(lumps))]
    out = f'M{at[0][0]:.1f} {at[0][1]:.1f}'
    for k in range(lumps):
        (x0, y0), (x1, y1) = at[k], at[(k + 1) % lumps]
        mx, my = (x0 + x1) / 2 - cx, (y0 + y1) / 2 - cy
        out += f'Q{cx + mx * (1 + deep):.1f} {cy + my * (1 + deep):.1f} {x1:.1f} {y1:.1f}'
    return out + 'Z'

def body(key, path, light, mid, dark, extra=''):
    """A shape lit from the upper left, with one clear shade on its lower right, as in a cel."""
    return f'''<radialGradient id="{key}" cx="0.36" cy="0.26" r="0.85"><stop offset="0" stop-color="{light}"/><stop offset="0.5" stop-color="{mid}"/><stop offset="1" stop-color="{dark}"/></radialGradient>
        <clipPath id="{key}-in"><path d="{path}"/></clipPath><path d="{path}" fill="url(#{key})"/>
        <g clip-path="url(#{key}-in)"><path d="{path}" fill="none" stroke="{dark}" stroke-width="15" opacity="0.5" transform="translate(4 5)"/>
        <path d="{path}" fill="none" stroke="#fff" stroke-width="5" opacity="0.4" transform="translate(1.5 2)"/>{extra}</g>
        <path d="{path}" fill="none" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>'''

def eyes(cx, cy, apart, iris, happy):
    if happy:
        return ''.join(f'<path d="M{x - 5.4} {cy + 1.8}Q{x} {cy - 6.4} {x + 5.4} {cy + 1.8}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>' for x in (cx - apart, cx + apart))
    one = lambda x: f'''<ellipse cx="{x}" cy="{cy}" rx="6" ry="7.6" fill="{INK}"/><ellipse cx="{x}" cy="{cy + 2.4}" rx="4.4" ry="4.4" fill="{iris}"/>
        <ellipse cx="{x}" cy="{cy - 0.2}" rx="2.9" ry="4.2" fill="#1d1210"/><circle cx="{x - 2}" cy="{cy - 3.4}" r="2.3" fill="#fff"/><circle cx="{x + 2.1}" cy="{cy + 3.4}" r="1.2" fill="#fff" opacity="0.9"/>'''
    return one(cx - apart) + one(cx + apart)

def face(cx, cy, iris, happy, apart=10.5, blush='#f08a86'):
    cheeks = ''.join(f'<ellipse cx="{x}" cy="{cy + 8.6}" rx="4.6" ry="2.7" fill="{blush}" opacity="0.6"/>' for x in (cx - apart - 5.4, cx + apart + 5.4))
    mouth = f'<path d="M{cx - 5.4} {cy + 7.6}Q{cx} {cy + 9.4} {cx + 5.4} {cy + 7.6}Q{cx + 4.6} {cy + 15.6} {cx} {cy + 15.6}Q{cx - 4.6} {cy + 15.6} {cx - 5.4} {cy + 7.6}Z" fill="#8c2f38" stroke="{INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="M{cx - 3} {cy + 14}Q{cx} {cy + 11} {cx + 3} {cy + 14}Q{cx} {cy + 16} {cx - 3} {cy + 14}Z" fill="#f08a86"/>' \
        if happy else f'<ellipse cx="{cx}" cy="{cy + 11}" rx="2.5" ry="3" fill="#8c2f38" stroke="{INK}" stroke-width="1.6"/>'
    return cheeks + eyes(cx, cy, apart, iris, happy) + mouth

def arms(left, right, y, happy, colour, wide=6.6):
    """Hungry: both paws on the belly. Fed: one waves."""
    line = lambda d: f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{wide + 4}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round"/>'
    resting = lambda x, way: line(f'M{x} {y}Q{x + way * 1.5} {y + 8} {x + way * 10} {y + 9.5}')
    return resting(left, 1) + (line(f'M{right} {y - 2}Q{right + 7} {y - 8} {right + 8} {y - 18}') if happy else resting(right, -1))

def feet(cx, apart, colour):
    return ''.join(f'<ellipse cx="{x}" cy="93" rx="8" ry="4.6" fill="{colour}" stroke="{INK}" stroke-width="2.2"/>' for x in (cx - apart, cx + apart))

def leaf(x, y, long, wide, turn, colour):
    return f'<g transform="translate({x} {y}) rotate({turn})"><path d="M0 0Q{-wide} {-long * 0.5} 0 {-long}Q{wide} {-long * 0.5} 0 0Z" fill="{colour}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -2L0 {-long * 0.7}" stroke="{INK}" stroke-width="1" opacity="0.55"/></g>'

def moss(happy):
    tufts = ''.join(f'<path d="M{x} {y}q2.5 -4 5 0q2.5 -4 5 0" fill="none" stroke="#3f7a3c" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>' for x, y in ((24, 48), (66, 44), (70, 70), (19, 66), (44, 36)))
    belly = '<ellipse cx="50" cy="84" rx="17" ry="13" fill="#e9efb4" opacity="0.85"/>'
    return feet(50, 13, '#9a6b42') + '<path d="M50 34Q49 24 51 18" fill="none" stroke="#3a2418" stroke-width="4.4" stroke-linecap="round"/><path d="M50 34Q49 24 51 18" fill="none" stroke="#7fae4c" stroke-width="2" stroke-linecap="round"/>' \
        + leaf(51, 19, 19, 9, -58, '#8fce55') + leaf(51, 19, 17, 8, 48, '#a9dc68') + body('moss', lumpy(50, 61, 31, 29, 13, 0.2, 0.2), '#c4e38a', '#86bf5c', '#4b8a4a', belly + tufts) + face(50, 56, '#5fa04a', happy) + arms(22, 78, 72, happy, '#9ccc69')

def glow(happy):
    halo = '<radialGradient id="halo"><stop offset="0" stop-color="#9ff7f0" stop-opacity="0.55"/><stop offset="1" stop-color="#9ff7f0" stop-opacity="0"/></radialGradient>'
    lamp = lambda x, y, d: f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="4.2" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#6bb8cf" stroke-width="2" stroke-linecap="round"/><circle cx="{x}" cy="{y}" r="13" fill="url(#halo)"/><circle cx="{x}" cy="{y}" r="5.4" fill="#e6fff4" stroke="{INK}" stroke-width="2"/><circle cx="{x}" cy="{y}" r="2.8" fill="#aef9dc"/>'
    drop = 'M50 26C66 28 80 46 81 66C82 84 70 91 50 91C30 91 18 84 19 66C20 46 34 28 50 26Z'
    spots = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#c9fff0" opacity="0.85"/>' for x, y, r in ((30, 47, 2.6), (37, 38, 1.8), (69, 48, 2.2), (73, 60, 3), (26, 62, 2), (62, 37, 1.6)))
    return halo + feet(50, 13, '#5a83b8') + lamp(33, 12, 'M42 31Q38 20 33 13') + lamp(67, 12, 'M58 31Q62 20 67 13') \
        + body('glow', drop, '#b8f0f2', '#6cbcd8', '#5a6fb8', '<ellipse cx="50" cy="84" rx="18" ry="13" fill="#d8fbf4" opacity="0.8"/>' + spots) + face(50, 57, '#3f8fc0', happy, blush='#f39ac0') + arms(22, 78, 73, happy, '#83cfe0')

def mushroom(happy):
    stem = 'M31 50Q27 72 27 82Q28 92 50 92Q72 92 73 82Q73 72 69 50Z'
    cap = 'M9 48C8 34 22 25 34 17C43 10 55 9 64 16C76 24 92 33 91 48C90 56 74 53 50 55C26 57 10 56 9 48Z'
    grain = ''.join(f'<path d="M{x} {y}q4 -3.4 8 0" fill="none" stroke="#7a4a26" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>' for x, y in ((24, 36), (44, 25), (62, 33), (76, 43), (40, 42), (57, 46)))
    return feet(50, 12, '#8f6a44') + body('stem', stem, '#fff6e2', '#f3dfbd', '#cfa97a') + arms(29, 71, 74, happy, '#f6e6c8') + leaf(60, 16, 17, 8, 52, '#e39a3c') + leaf(59, 15, 14, 6.5, -4, '#8fbf55') \
        + body('cap', cap, '#d9a066', '#b0733f', '#74452a', grain) + face(50, 67, '#8a9a34', happy, 9.5)

def snow(happy):
    star = ''.join(f'<g transform="translate(50 17) rotate({k * 60})"><path d="M0 0V-12M0 -7L-3.4 -10.4M0 -7L3.4 -10.4" fill="none" stroke="{colour}" stroke-width="{wide}" stroke-linecap="round"/></g>' for colour, wide in ((INK, 5), ('#aee6ff', 2.4)) for k in range(6))
    tufts = ''.join(f'<path d="M{x} {y}q3 4 6.5 0" fill="none" stroke="#8fb4d8" stroke-width="1.8" stroke-linecap="round"/>' for x, y in ((25, 46), (68, 46), (72, 62), (22, 62)))
    scarf = f'<path d="M23 73Q50 86 77 73L78 80Q50 94 22 80Z" fill="#e8743c" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M62 82L73 79L76 93L66 95Z" fill="#f08a4c" stroke="{INK}" stroke-width="2.2" stroke-linejoin="round"/>'
    return feet(50, 14, '#7ea6d0') + star + body('snow', lumpy(50, 60, 31, 29, 11, 0.24, 0.1), '#ffffff', '#e4f1fb', '#9dbde0', tufts) + scarf + face(50, 54, '#4a90d0', happy) + arms(20, 80, 68, happy, '#eef7ff')

def guardian(mood):
    """A boulder with a face, moss on its head, a spiral on its belly that glows once it is awake."""
    awake = mood == 'awake'
    stone = 'M50 10C68 9 80 20 83 38C86 54 87 70 84 82C82 91 70 93 50 93C30 93 18 91 16 82C13 70 14 54 17 38C20 20 32 9 50 10Z'
    cracks = ''.join(f'<path d="{d}" fill="none" stroke="#6d675c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>' for d in ('M80 46l-7 3l-2 6', 'M20 60l6 2l2 6l5 1', 'M66 88l3 -6l6 -2'))
    chips = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * 0.7}" fill="#8d8676" opacity="0.5"/>' for x, y, r in ((28, 78, 2.6), (75, 68, 2.2), (71, 33, 1.8), (24, 44, 1.7)))
    spiral = 'M50 78Q53 78 53 75Q53 71 49 71Q44 71 44 76Q44 83 51 83Q59 83 59 75Q59 67 50 66'
    sign = (f'<path d="{spiral}" fill="none" stroke="#a8fff0" stroke-width="6" stroke-linecap="round" opacity="0.5"/>' if awake else '') + f'<path d="{spiral}" fill="none" stroke="{"#2fb3a8" if awake else "#7b7466"}" stroke-width="2.6" stroke-linecap="round"/>'
    moss = 'M22 27C26 13 38 6 50 7C64 6 76 14 79 28C76 34 72 28 68 30C64 36 60 27 55 28C50 35 45 27 40 29C36 36 31 28 28 31C25 33 22 31 22 27Z'
    lid = lambda x: f'<path d="M{x - 6} 46Q{x} 51 {x + 6} 46" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
    looks = {'asleep': lid(38) + lid(62), 'stirring': eyes(38, 45, 0, '#c98a2e', False) + lid(62), 'awake': eyes(50, 45, 12, '#c98a2e', False)}[mood]
    mouth = f'<path d="M43 56Q50 63.5 57 56" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>' if awake else f'<path d="M46.5 57Q50 60 53.5 57" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'
    cheeks = ''.join(f'<ellipse cx="{x}" cy="54" rx="4.6" ry="2.6" fill="#e08a78" opacity="0.5"/>' for x in (29, 71))
    z = lambda x, y, s: f'<path d="M{x} {y}h{s}l{-s} {s}h{s}" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M{x} {y}h{s}l{-s} {s}h{s}" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    return body('stone', stone, '#e2dccb', '#b3ab9a', '#7c7568', cracks + chips + sign) + body('cap', moss, '#b9dc78', '#7fb450', '#4a8444') + cheeks + looks + mouth \
        + arms(18, 82, 66, awake, '#c0b8a6', 8) + (z(84, 17, 7) + z(92, 6, 5) if mood == 'asleep' else '')

def lantern():
    """A star of yellow glass in a bronze frame, on a ring."""
    star = lambda r, inner: 'M' + 'L'.join(f'{50 + math.sin(math.pi * n / 5) * (inner if n % 2 else r):.1f} {64 - math.cos(math.pi * n / 5) * (inner if n % 2 else r):.1f}' for n in range(10)) + 'Z'
    ring = ''.join(f'<ellipse cx="50" cy="11" rx="6.4" ry="7" fill="none" stroke="{colour}" stroke-width="{wide}"/>' for colour, wide in ((INK, 6.6), ('#d99a45', 3)))
    frame = ''.join(f'<path d="{star(29, 16.5)}" fill="{colour}" stroke="{colour}" stroke-width="{wide}" stroke-linejoin="round"/>' for colour, wide in ((INK, 13), ('#c98238', 8.6), ('#f0b95e', 5.6)))
    glass = f'<radialGradient id="glass" gradientUnits="userSpaceOnUse" cx="50" cy="66" r="28"><stop offset="0" stop-color="#fffef0"/><stop offset="0.35" stop-color="#fff2a6"/><stop offset="0.75" stop-color="#ffd152"/><stop offset="1" stop-color="#f3a431"/></radialGradient><path d="{star(27, 14.8)}" fill="url(#glass)" stroke="{INK}" stroke-width="1.5" stroke-linejoin="round"/>'
    ribs = ''.join(f'<path d="M50 64L{50 + math.sin(math.pi * n / 5) * 14.4:.1f} {64 - math.cos(math.pi * n / 5) * 14.4:.1f}" stroke="#e59a2e" stroke-width="1.3" opacity="0.55"/>' for n in range(1, 10, 2))
    glint = '<path d="M42 53Q38.5 57 36 57.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity="0.95"/><circle cx="46.4" cy="46.6" r="1.7" fill="#fff"/>'
    cap = body('cap', 'M43 17H57Q60 17 61 21L64 27Q64 30 60 30H40Q36 30 36 27L39 21Q40 17 43 17Z', '#f6cf85', '#cf8f45', '#8c5528')
    return ring + frame + glass + ribs + glint + cap

def shrine():
    """A small altar: Funkel sits on the slab, the gems are laid into the front by the game (`sockets` in things.js)."""
    block = lambda x0, y0, x1, y1, r: f'M{x0 + r} {y0}H{x1 - r}Q{x1} {y0} {x1} {y0 + r}V{y1 - r}Q{x1} {y1} {x1 - r} {y1}H{x0 + r}Q{x0} {y1} {x0} {y1 - r}V{y0 + r}Q{x0} {y0} {x0 + r} {y0}Z'
    crack = lambda d: f'<path d="{d}" fill="none" stroke="#6d675c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>'
    panel = f'<path d="{block(13, 61, 87, 81, 6)}" fill="#8b8475" opacity="0.55"/><path d="M19 81H81" stroke="#efe9d8" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>'
    top = 'M14 35Q50 30 86 35L95 43Q50 47 5 43Z'
    cushion = '<ellipse cx="50" cy="38.5" rx="25" ry="4.6" fill="#ffe9a0" opacity="0.75"/>'
    moss = lambda d: f'<path d="{d}" fill="#7fb450" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>'
    return body('base', block(3, 83, 97, 97, 5), '#d8d1bf', '#a59d8c', '#736c5f', crack('M30 84l3 5l-2 6') + crack('M78 97l-3 -6')) \
        + body('block', block(9, 50, 91, 86, 5), '#e2dccb', '#b8b09f', '#80796b', panel + crack('M88 58l-6 2l-2 -4') + crack('M12 77l4 3')) \
        + body('slab', 'M5 43Q50 47 95 43V51Q95 55 90 55H10Q5 55 5 51Z', '#ece6d6', '#c2baa9', '#8a8374', crack('M66 46l-3 4l2 5')) \
        + f'<path d="{top}" fill="#efe9da" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>' + cushion \
        + moss('M4 43Q8 36 15 35Q21 37 25 41Q26 46 22 47Q20 52 17 48Q14 56 10 50Q5 51 4 43Z') + moss('M97 84Q92 79 86 82Q80 81 78 86Q82 91 85 88Q88 94 92 90Q97 91 97 84Z')

CREATURES = {'moss': moss, 'glow': glow, 'mushroom': mushroom, 'snow': snow}

def brushed(picture, seed):
    """Soft strokes over the clean shapes, and down to size."""
    rnd, (w, h) = np.random.default_rng(seed), picture.size
    noise = sum(np.asarray(Image.fromarray(rnd.random((a, b)).astype(np.float32)).resize((w, h), Image.BICUBIC)) - 0.5 for a, b in ((9, 14), (22, 40)))
    pixels = np.asarray(picture).astype(float)
    pixels[..., :3] = (pixels[..., :3] * (1 + 0.1 * noise[..., None])).clip(0, 255)
    return Image.fromarray(pixels.round().astype(np.uint8), 'RGBA').resize((PX, PX), Image.LANCZOS)

if __name__ == '__main__':
    side, moods = PX * FINE, (('', False), ('-happy', True))
    drawn = [(f'creature-{name}{ending}', draw(happy)) for name, draw in CREATURES.items() for ending, happy in moods] + [(f'guardian-{mood}', guardian(mood)) for mood in ('asleep', 'stirring', 'awake')] + [('shrine', shrine()), ('../things/starlamp', lantern())]
    cells = [(name, svg.replace('id="', f'id="{name}-').replace('url(#', f'url(#{name}-')) for name, svg in drawn]
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        page, shot = Path(folder, 'page.html'), Path(folder, 'shot.png')
        page.write_text('<!doctype html><style>*{margin:0}body{display:flex}svg{flex:none}</style>' + ''.join(f'<svg width="{side}" height="{side}" viewBox="0 0 100 100">{svg}</svg>' for _, svg in cells), encoding='utf8')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={folder}/profile', '--default-background-color=00000000',
                        f'--window-size={side * len(cells)},{side}', '--force-device-scale-factor=1', f'--screenshot={shot}', page.as_uri()], check=True, capture_output=True, timeout=60)
        sheet = Image.open(shot).convert('RGBA')
    for k, (name, _) in enumerate(cells):
        out = ART / f'{name}.webp'
        picture = brushed(sheet.crop((k * side, 0, (k + 1) * side, side)), k)
        if out.stem == 'starlamp':
            picture = picture.crop((round(PX * 0.12), 0, round(PX * 0.88), PX))
        picture.save(out, quality=88, method=6)
        print(out.name, out.stat().st_size)
