"""Takes the painted horns off the heads, for dragons that have others growing there (src/dragons/painted/heads/).

By hand, for every painting: the line of the skull (SKULLS in src/data/dragonHeads.js) and in scripts/bare-heads.json what goes, both in px of the
cell. Outside the line that is wiped away, inside it becomes skin, mixed smoothly from the skin round it; then the outline of the skull is drawn.
skin: a place outside the line that has to become skin too; lines: outlines that were hidden.
Writes public/art/dragons/bare/<species>.webp, the changed pieces only, and where they belong: src/data/dragonBare.js.
Run:  python scripts/bare-heads.py [species ...]
"""
import json, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ART, OUT, UP = 'public/art/dragons/', 'src/data/dragonBare.js', 3
CELLS = {'stand': (0, 0), 'blink': (448, 0), 'sit': (896, 0), 'sleep': (0, 448), 'hungry': (448, 448)}
TURNS = {'front': 0, 'halfBack': 320, 'back': 640, 'frontShut': 960}
SAME = {'blink': 'stand', 'frontShut': 'front', 'rig': 'stand'}  # drawn along the lines of another
INK, REACH, ROUND, LIKE = (24, 22, 32), 26, 34, 0.035  # the outline's colour; from how far the skin is taken; margin of the piece that is worked on, px; how alike skin is, OKLab


def from_js(file, name):
    code = f"import('./src/data/{file}').then((all) => console.log(JSON.stringify(all.{name})))"
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', code], capture_output=True, text=True, check=True).stdout)


def smooth_fill(rgb, known):
    """Every hole takes the soft mean of what lies round it (push and pull)."""
    weight = known.astype(np.float32)
    levels = [((rgb * weight[..., None]).astype(np.float32), weight)]
    while min(levels[-1][1].shape) > 2:
        levels.append(tuple(cv2.pyrDown(one) for one in levels[-1]))
    out = levels[-1][0] / np.maximum(levels[-1][1][..., None], 1e-4)
    for colour, weight in levels[-2::-1]:
        up, weight = cv2.pyrUp(out, dstsize=weight.shape[::-1]), weight[..., None]
        out = np.where(weight > 1e-3, colour / np.maximum(weight, 1e-3) * weight + up * (1 - weight), up)
    return out


def rounded(points):
    """The line through its points, as in src/dragons/painted/heads/place.js."""
    out = []
    for i in range(len(points) - 1):
        a, b, c, d = (np.array(points[min(len(points) - 1, max(0, i + k))], float) for k in (-1, 0, 1, 2))
        for t in np.arange(0, 1, 0.05):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array([*out, points[-1]], float)


def oklab(rgb):
    c = np.clip(rgb, 0, 255) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return np.cbrt(c @ np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]]).T) @ np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]]).T


def bare(image, skull, how, zoom, thick, tones):
    """image: the piece, RGBA; skull, how: in px of it; zoom: px of it per px of the cell; tones: the colours of the skin."""
    wide, tall = image.size
    big = np.asarray(image.resize((wide * UP, tall * UP), Image.LANCZOS)).astype(np.float32)
    rgb, alpha = big[..., :3].copy(), big[..., 3].copy()

    def area(points):
        mask = np.zeros(alpha.shape, np.uint8)
        cv2.fillPoly(mask, [np.round(np.array(points) * UP).astype(np.int32)], 1)
        return mask > 0

    line = rounded(skull)
    under = area(np.vstack([line, [line[-1] + [0, 60 * zoom]], [line[0] + [0, 60 * zoom]]]))
    goes, more = area(how['goes']), area(how['skin']) if 'skin' in how else np.zeros(alpha.shape, bool)
    out, hole = goes & ~under & ~more, (goes & under) | more
    unit = max(1, round(UP * zoom))
    ink = (cv2.cvtColor(rgb / 255, cv2.COLOR_RGB2LAB)[..., 0] < 30) & (alpha > 60)
    known = (alpha > 200) & ~nd.binary_dilation(goes | more, iterations=2 * unit) & ~nd.binary_dilation(ink, iterations=unit + 1) & (nd.distance_transform_edt(~(goes | more)) < REACH * unit)
    shades = oklab(rgb)
    known &= np.min([np.hypot(*(shades[..., k] - tone[k] for k in (1, 2))) for tone in tones], 0) < LIKE
    grain = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 1, alpha.shape).astype(np.float32), (0, 0), 3)[..., None] * 6
    skin = smooth_fill(rgb, known) + grain
    soft = nd.gaussian_filter(nd.binary_dilation(hole, iterations=2 * unit).astype(np.float32), 2 * unit) * ~ink * (under | more)
    share = np.where(hole, 1, soft)[..., None]
    rgb, alpha = rgb * (1 - share) + skin * share, np.where(out, 0, np.where(hole, 255, alpha))
    drawn = np.zeros(alpha.shape, np.uint8)
    for one in [line, *how.get('lines', [])]:
        cv2.polylines(drawn, [np.round(np.array(one) * UP * 16).astype(np.int32)], False, 255, round(thick * UP), cv2.LINE_AA, 4)
    share = (drawn / 255.0)[..., None]
    rgb, alpha = rgb * (1 - share) + np.array(INK) * share, np.maximum(alpha, drawn)
    small = cv2.resize(np.dstack([rgb * (alpha[..., None] / 255), alpha]).astype(np.float32), (wide, tall), interpolation=cv2.INTER_AREA)
    solid = np.maximum(small[..., 3:], 1e-3) / 255
    return Image.fromarray(np.dstack([np.clip(small[..., :3] / solid, 0, 255), small[..., 3]]).round().astype(np.uint8), 'RGBA')


def pieces_of(species, skulls, how, box, tones):
    """-> [(where it belongs, x, y, picture, the outline of what went)]"""
    sheet, turns, rig = (Image.open(f'{ART}{path}{species}.webp').convert('RGBA') for path in ('', 'turns/', 'rig/'))
    shape = json.load(open(f'{ART}rig/{species}.json'))
    left, top, _, bottom = shape['box']
    body = shape['parts']['body']
    painted = (bottom - top) / ((box[3] - box[1]) * 448)  # px of the painting the parts were cut from, per px of the cell
    zoom = painted * body['from'][2] / body['size'][0]
    shift = [(left - body['at'][0] - box[0] * 448 * painted) * body['from'][2] / body['size'][0] + body['from'][0], (bottom - body['at'][1] - box[3] * 448 * painted) * body['from'][3] / body['size'][1] + body['from'][1]]
    jobs = [('cells', sheet, *CELLS[name], name, 1, 2.2) for name in CELLS] + [('turns', turns, TURNS[name], 0, name, 1, 1.9) for name in TURNS] + [('rig', rig, *shift, 'rig', zoom, 2.2 * zoom)]
    for kind, image, x, y, name, scale, thick in jobs:
        own = how[SAME.get(name, name)]
        put = lambda points: np.array(points, float) * scale + [x, y]
        places = np.vstack([put(own['goes']), put(skulls[SAME.get(name, name)]), *[put(one) for one in own.get('lines', [])], *([put(own['skin'])] if 'skin' in own else [])])
        limit = (body['from'][0] + body['from'][2], body['from'][1] + body['from'][3]) if kind == 'rig' else (x + 448, y + 448) if kind == 'cells' else (x + 320, 320)
        first = body['from'][:2] if kind == 'rig' else (x, y)
        l, t = (max(first[k], int(places[:, k].min() - ROUND * scale)) for k in (0, 1))
        r, b = (min(limit[k], int(places[:, k].max() + ROUND * scale)) for k in (0, 1))
        piece = image.crop((l, t, r, b))
        moved = {key: (put(value) - [l, t] if key != 'lines' else [put(one) - [l, t] for one in value]) for key, value in own.items()}
        made = bare(piece, put(skulls[SAME.get(name, name)]) - [l, t], moved, scale, thick, tones)
        before, after = np.asarray(piece).astype(int), np.asarray(made).astype(int)
        ys, xs = np.where(np.abs(before * (before[..., 3:] > 0) - after * (after[..., 3:] > 0)).max(-1) > 14)
        cut = (max(0, xs.min() - 2), max(0, ys.min() - 2), min(piece.width, xs.max() + 3), min(piece.height, ys.max() + 3))
        yield kind, l + int(cut[0]), t + int(cut[1]), made.crop(cut), put(own['goes']).round().astype(int).tolist()


def main():
    how, skulls, boxes = json.load(open('scripts/bare-heads.json')), from_js('dragonHeads.js', 'SKULLS'), from_js('dragonArt.js', 'BOXES')
    colours = from_js('dragonColours.js', 'COLOURS')
    known = from_js('dragonBare.js', 'BARE') if os.path.exists(OUT) else {}
    os.makedirs(f'{ART}bare', exist_ok=True)
    for species in sys.argv[1:] or how:
        pieces = list(pieces_of(species, skulls[species], how[species], boxes[species]['stand'], [colours[species][tone] for tone in ('body', 'shade')]))
        strip, at, places = Image.new('RGBA', (sum(one[3].width + 2 for one in pieces), max(one[3].height for one in pieces))), 0, []
        for kind, x, y, picture, went in pieces:
            strip.paste(picture, (at, 0))
            places.append([kind, x, y, at, picture.width, picture.height, went])
            at += picture.width + 2
        strip.save(f'{ART}bare/{species}.webp', quality=90, method=6)
        known[species] = places
        print(species, strip.size, os.path.getsize(f'{ART}bare/{species}.webp'))
    rows = ',\n'.join(f"    {species}: {json.dumps(known[species])}" for species in sorted(known))
    with open(OUT, 'w', newline='\n') as file:
        file.write('// Heads without their painted horns, written by scripts/bare-heads.py: pieces that take the place of a part of a painting.\n'
                   '// [which painting: the cells, the turned views or the parts on bones, x, y in it, x in public/art/dragons/bare/<species>.webp, width, height, the outline of what went in the painting]\n'
                   f'export const BARE = {{\n{rows},\n}};\n')


main()
