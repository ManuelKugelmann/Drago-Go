"""Paints the boards and the things into the main cavern, so that they belong to the rock instead of being stuck on it.

    python scripts/hollow-things.py rough <folder> [ids]          -> <folder>/rough/<id>.png and <folder>/jobs.json (what the image model gets)
    python scripts/hollow-things.py cut <folder> [<id>=<seed>[,dx,dy]] ...  -> public/art/deep/things/<id>.webp, src/data/hollowThings.js, <folder>/look.png

rough: the relief of the cavern (public/art/deep/home.json) says where a ledge is and how large a thing stands there (a young dragon is one metre tall); wood and things are laid there roughly.
An image model (FLUX.2 klein 4B, Apache 2.0, run locally) paints them over: ropes, moss, shadow. cut: only what changed is kept, in the colours of the painting, as a piece with soft edges.
dx, dy: the painted wood lies so many px of the painting beside the rough one. The folder remembers the chosen pictures. Needs numpy, scipy, opencv, Pillow."""
import base64
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

from hollow_picture import ART, HOLLOW as hollow, ROOT, whole

OUT = ART / 'deep/things'
W = 2400                     # px of the painting
METRE = 115.                 # units of the hollow (src/base/hollow/scene.js)
UNIT, AWAY = 1560., 1150.
GROUND = (58, 50, 52)        # behind the openings
TALL = .0225                 # a board, share of the painting
INSET = (.05, .16)           # the words stay so far from the ends and the edges of a board
SIZES = {'things/pot': .4, 'things/toy-slice': .22, 'things/toy-ball': .25, 'things/lantern': .34, 'things/book-blue': .075, 'things/book-red': .075, 'things/book-yellow': .075,
         'adventure/chest-closed': .34, 'garden/things/arch-red': 1.45}  # metres
# board: middle, how wide (shares of the painting), slope (down to the right), how much taller at its right end; how it is fastened; things: picture, x and z in units, metres above the ledge
PLAN = {
    'pantry': dict(board=(.4665, .9135, .078, .02, 1.), how='hangs', things=[('things/pot', -140, -150, 0), ('things/toy-slice', 28, -160, 0)]),
    'nest': dict(board=(.5265, .7565, .078, .3, .94), how='wedged', things=[]),
    'play': dict(board=(.5655, .5925, .1, .1, .97), how='hangs', things=[('things/toy-ball', 48, -190, 0)]),
    'nook': dict(board=(.3645, .7, .092, -.3, .93), how='hangs', things=[('things/book-blue', -308, -110, 0), ('things/book-red', -305, -109, .075), ('things/book-yellow', -309, -108, .15), ('things/lantern', -168, -150, 0)]),
    'gate': dict(board=(.6135, .2545, .082, .03, 1.), how='hangs', things=[('garden/things/arch-red', 292, -232, 0)]),
    'sea': dict(board=(.2925, .4665, .104, .02, 1.), how='hangs', things=[('adventure/chest-closed', -442, -180, 0)]),
    'nest2': dict(board=(.4985, .4385, .112, .02, 1.), how='hangs', things=[]),
    'nest3': dict(board=(.1035, .4675, .118, 0., 1.), how='hangs', things=[]),
    'cave-fire': dict(board=(.112, .9225, .1, -.2, .96), how='stands', things=[]),
    'cave-desert': dict(board=(.6725, .9065, .1, .2, .96), how='stands', things=[]),
    'cave-forest': dict(board=(.13, .7345, .104, -.06, 1.), how='vines', things=[]),
    'cave-water': dict(board=(.8125, .7365, .118, -.03, 1.), how='vines', things=[]),
    'cave-mountain': dict(board=(.7555, .4745, .108, .03, 1.), how='hangs', things=[]),
    'cave-ice': dict(board=(.3225, .2575, .1, .08, .97), how='hangs', things=[]),
    'nest4': dict(board=(1.158, .437, .112, .01, 1.), how='hangs', things=[]),
    'nest5': dict(board=(-.2, .607, .112, -.02, 1.), how='hangs', things=[]),
    'world': dict(board=(1.333, .884, .118, .1, .98), how='hangs', things=[]),
    'sky': dict(board=(-.2167, .347, .108, .02, 1.), how='hangs', things=[]),
}
HOW = {
    'hangs': 'A blank weathered wooden board hangs there from the edge of the rock ledge on two short ropes, which are tied round knobs of rock; tufts of moss from the ledge hang over the ropes and over the upper edge of the board.',
    'wedged': 'A blank weathered wooden board is wedged into a crack of the rock and held by a gnarled root that grows across one end of it; some moss and small leaves grow over its upper corners.',
    'vines': 'A blank weathered wooden board hangs there, held by the vines that wind round both its ends; ivy leaves lie over its corners.',
    'stands': 'A blank weathered wooden board on two short sturdy posts stands there, the posts are dug into the ground, with small stones, sand and a tuft of grass heaped round their feet, and it throws a soft shadow on the ground.',
}
THINGS = {
    'pantry': 'A small iron cooking pot and a small wooden bowl of fruit stand firmly on the stone ledge.',
    'play': 'A cloth ball lies on the stone ledge.',
    'nook': 'A small pile of three old books lies on the ledge and a small old lantern stands on it at the other end.',
    'gate': 'Small wild roses with leaves climb round the opening in the rock.',
    'sea': 'A small old wooden chest stands on the ledge.',
}

net = json.loads((ART / 'deep/home.json').read_text())
first, last = net.get('from', 0), net.get('to', net['columns'])  # the wings of the cavern go on before and behind the columns of the painting
far = np.frombuffer(base64.b64decode(net['far']), '<u2').reshape(net['rows'] + 1, last - first + 1).astype(np.float32) / net.get('scale', 1)
u, v = np.meshgrid(np.arange(first, last + 1) / net['columns'], np.linspace(0, 1, net['rows'] + 1))
PLACE = np.stack([(u - .5) * UNIT * far / AWAY, (.5 - v) * UNIT * far / AWAY, AWAY - far], -1)  # x, y, z of every point of the relief
normal = np.cross(np.gradient(PLACE, axis=0), np.gradient(PLACE, axis=1))
UP = (normal / np.maximum(np.linalg.norm(normal, axis=-1, keepdims=True), 1e-6))[..., 1]
rock, BEFORE = whole(W)


def seen(x, y, z):
    near = AWAY / (AWAY - z)
    return BEFORE + (.5 + x * near / UNIT) * W, (.5 - y * near / UNIT) * W, near * W / UNIT


def ledge(name, x, z):
    """How high the ground lies under a place on the ledge of an opening."""
    door = hollow['doors'][name]['at'][1]
    flat = PLACE[(UP > .55) & (np.hypot(PLACE[..., 0] - x, PLACE[..., 2] - z) < 34)][:, 1]
    y = flat[np.argmin(abs(flat - door))] if len(flat) else door
    return y if abs(y - door) <= 40 else door


def corners(board):
    x, y, wide, slope, right = board
    dx, dy = wide / 2, slope * wide / 2
    return np.array([[x - dx, y - dy - TALL / 2], [x + dx, y + dy - TALL / 2 * right], [x + dx, y + dy + TALL / 2 * right], [x - dx, y - dy + TALL / 2]]) * W + [BEFORE, 0]


def shadow(picture, draw, soft):
    layer = Image.new('RGBA', picture.size)
    draw(ImageDraw.Draw(layer))
    picture.alpha_composite(layer.filter(ImageFilter.GaussianBlur(soft)))


def rough(name):
    """The painting with the wood and the things laid in, and the square of it that is painted over."""
    one, picture, boxes = PLAN[name], Image.new('RGBA', rock.size, (*GROUND, 255)), []
    picture.alpha_composite(rock)
    for art, x, z, up in one['things']:
        px, py, unit = seen(x, ledge(name, x, z) + up * METRE, z)
        thing = Image.open(ART / f'{art}.webp').convert('RGBA')
        high = SIZES[art] * METRE * unit
        thing = thing.resize((max(1, round(thing.width * high / thing.height)), round(high)), Image.LANCZOS)
        left, top = round(px - thing.width / 2), round(py - high)
        if not up:
            shadow(picture, lambda on: on.ellipse([px - thing.width * .55, py - high * .07, px + thing.width * .62, py + high * .07], fill=(24, 20, 26, 130)), 3)
        picture.alpha_composite(thing, (left, top))
        boxes.append((left, top, left + thing.width, top + thing.height))
    at, unit = corners(one['board']), TALL * W
    shadow(picture, lambda on: on.polygon([tuple(p + [5, 9]) for p in at], fill=(20, 16, 24, 150)), 5)
    draw = ImageDraw.Draw(picture)
    for share in (.17, .83):
        top, foot = at[0] + (at[1] - at[0]) * share, at[3] + (at[2] - at[3]) * share
        stands = one['how'] == 'stands'
        line = [tuple(top + [0, 6]), tuple(foot + [0, unit * .75])] if stands else [tuple(top - [0, unit * .5]), tuple(top + [0, 8])]
        for colour, wide in (((74, 48, 28), 13), ((128, 90, 56), 8)) if stands else (((60, 42, 28), 6), ((168, 138, 92), 3)):
            draw.line(line, fill=(*colour, 255), width=wide)
    wood = np.asarray(Image.open(ART / 'school/name-sign.webp').convert('RGBA'))
    h, w = wood.shape[:2]
    turn = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(at))
    picture.alpha_composite(Image.fromarray(cv2.warpPerspective(wood, turn, rock.size, flags=cv2.INTER_AREA)))
    boxes.append((at[:, 0].min(), at[:, 1].min() - unit * .7, at[:, 0].max(), at[:, 1].max() + unit * .6))
    left, top, right, bottom = np.min(boxes, 0)[0], np.min(boxes, 0)[1], np.max(boxes, 0)[2], np.max(boxes, 0)[3]
    size = int(max(440, max(right - left, bottom - top) + 130))
    least, most = (BEFORE, BEFORE + W) if 0 <= one['board'][0] <= 1 else (0, rock.width)
    x0, y0 = int(np.clip((left + right) / 2 - size / 2, least, most - size)), int(np.clip((top + bottom) / 2 - size / 2, 0, W - size))
    return picture.convert('RGB'), (x0, y0, x0 + size, y0 + size), at


def prompt(name):
    things = ' and the small things on the ledge' if PLAN[name]['things'] else ''
    return ('Keep this picture exactly as it is: every rock, crack, plant and shadow stays in its place, with the same colours, the same contrast, the same dark blue-grey and green tones. '
            f'Change only the wooden board{things}, which look pasted in: they become part of the painting. {HOW[PLAN[name]["how"]]} {THINGS.get(name, "")}'
            ' The wood is old and dry, light warm brown like driftwood, clearly lighter than the shadows of the rock. They have the same dark outline as the rock, the same muted colours, '
            'light from the upper left and a soft dark shadow on the rock right behind and below them. The board is empty: no letters, no writing.')


def lab(colour):
    return cv2.cvtColor(np.clip(colour, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)


def shares(picture):
    return np.asarray(picture).astype(np.float32) / 255


def cut(folder, name, seed, dx, dy):
    picture, box, at = rough(name)
    x0, y0, size = box[0], box[1], box[2] - box[0]
    layer = shares(rock.crop(box))
    hole = layer[..., 3] < .5
    bare = layer[..., :3] * layer[..., 3:] + np.array(GROUND) / 255 * (1 - layer[..., 3:])
    new = shares(Image.open(folder / f'out/{name}-{seed}.png').convert('RGB').resize((size, size), Image.LANCZOS))
    laid = abs(shares(picture.crop(box)) - bare).max(-1) > .045
    near = ndi.binary_dilation(laid, iterations=26)
    free = ~near & ~ndi.binary_dilation(hole, iterations=4)
    # the colours of the painting: once for the whole square, then softly from place to place
    a, b = lab(new), lab(bare)
    for c in range(3):
        a[..., c] = (a[..., c] - a[free][:, c].mean()) * np.clip(b[free][:, c].std() / max(a[free][:, c].std(), 1e-3), .6, 1.5) + b[free][:, c].mean()
    weight = free.astype(np.float32)
    soft = lambda value: cv2.GaussianBlur(value, (0, 0), 34)
    a += np.dstack([soft((b[..., c] - a[..., c]) * weight) / np.maximum(soft(weight), .02) for c in range(3)]) * np.clip(soft(weight) * 4, 0, 1)[..., None]
    new = np.clip(cv2.cvtColor(a.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1)
    # what changed, as far as it hangs together with what was laid in
    apart = cv2.GaussianBlur(np.linalg.norm(lab(new) - b, axis=-1), (0, 0), 1.5) > 13
    grown = ndi.binary_propagation(laid, mask=(apart & near) | laid)
    alpha = np.clip(cv2.GaussianBlur(ndi.binary_fill_holes(ndi.binary_dilation(grown, iterations=5)).astype(np.float32), (0, 0), 3.2) * 1.25 - .1, 0, 1)
    dark = new[hole].mean(0) if hole.any() else np.array(GROUND) / 255
    solid = cv2.GaussianBlur((np.linalg.norm(lab(new) - lab(np.broadcast_to(dark, new.shape)), axis=-1) > 16).astype(np.float32), (0, 0), .9)
    alpha = np.where(hole, np.minimum(alpha, solid * ndi.binary_dilation(laid, iterations=12)), alpha)
    along = np.minimum(np.arange(size), size - 1 - np.arange(size))
    alpha *= np.clip(np.minimum(along[None], along[:, None]) / 10, 0, 1)
    ys, xs = np.where(alpha > .01)
    top, left = max(0, ys.min() - 1), max(0, xs.min() - 1)
    piece = Image.fromarray((np.dstack([new, alpha])[top:ys.max() + 2, left:xs.max() + 2] * 255 + .5).astype(np.uint8))
    piece.save(OUT / f'{name}.webp', quality=88, method=6)
    at = at + np.array([dx, dy])
    across, down = (at[1] + at[2] - at[0] - at[3]) / 2 * INSET[0], (at[3] + at[2] - at[0] - at[1]) / 2 * INSET[1]
    at = at + np.array([across + down, -across + down, -across - down, across - down])
    x0, y0 = x0 + left, y0 + top
    share = lambda x, y: [round(float(x - BEFORE) / W, 5), round(float(y) / W, 5)]
    return dict(box=[*share(x0, y0), *share(x0 + piece.width, y0 + piece.height)], board=[share(*point) for point in at])


def look(folder, data):
    """All pieces on the painting, where the words go in red."""
    whole = Image.new('RGBA', rock.size, (*GROUND, 255))
    whole.alpha_composite(rock)
    sheet = Image.new('RGB', (5 * 480, -(-len(data) // 5) * 480))
    for name, one in data.items():
        whole.alpha_composite(Image.open(OUT / f'{name}.webp').convert('RGBA'), (BEFORE + round(one['box'][0] * W), round(one['box'][1] * W)))
    for i, one in enumerate(data.values()):
        middle = np.array([one['box'][0] + one['box'][2], one['box'][1] + one['box'][3]]) * W // 2 + [BEFORE, 0]
        part = whole.crop((*(middle - 200).astype(int), *(middle + 200).astype(int))).resize((480, 480), Image.LANCZOS)
        ImageDraw.Draw(part).polygon([tuple((np.array(point) * W + [BEFORE, 0] - middle + 200) * 1.2) for point in one['board']], outline=(255, 60, 60))
        sheet.paste(part.convert('RGB'), ((i % 5) * 480, (i // 5) * 480))
    sheet.save(folder / 'look.png')


if __name__ == '__main__':
    what, folder, *rest = sys.argv[1:]
    folder = Path(folder).resolve()
    if what == 'rough':
        (folder / 'rough').mkdir(parents=True, exist_ok=True)
        (folder / 'out').mkdir(exist_ok=True)
        jobs = []
        for name in rest or [name for name in PLAN if name in hollow['doors']]:
            picture, box, _ = rough(name)
            picture.crop(box).resize((1024, 1024), Image.LANCZOS).save(folder / f'rough/{name}.png')
            jobs.append(dict(out=(folder / f'out/{name}-1.png').as_posix(), prompt=prompt(name), images=[(folder / f'rough/{name}.png').as_posix()], seed=1, width=1024, height=1024))
        (folder / 'jobs.json').write_text(json.dumps(jobs, indent=1))
    else:
        OUT.mkdir(parents=True, exist_ok=True)
        kept = json.loads((folder / 'chosen.json').read_text()) if (folder / 'chosen.json').exists() else {}
        for one in rest:
            name, how = one.split('=')
            kept[name] = ([int(value) for value in how.split(',')] + [0, 0])[:3]
        (folder / 'chosen.json').write_text(json.dumps(kept))
        data = {name: cut(folder, name, *kept[name]) for name in PLAN if name in kept}
        lines = ''.join(f"    {repr(name) if '-' in name else name}: {{ box: {json.dumps(one['box'])}, board: {json.dumps(one['board'])} }},\n" for name, one in data.items())
        (ROOT / 'src/data/hollowThings.js').write_text(
            '// Made by scripts/hollow-things.py: what is painted into the main cavern (public/art/deep/home.webp) beside its openings, as pieces of the painting\n'
            '// (public/art/deep/things/<id>.webp). box: the part of the painting a piece covers, left, top, right, bottom; board: the wood its name is written on, upper left,\n'
            f'// upper right, lower right, lower left corner. All in shares of the painting.\nexport const HOLLOW_THINGS = {{\n{lines}}};\n', encoding='utf-8', newline='\n')
        look(folder, data)
        for name in data:
            print(name, (OUT / f'{name}.webp').stat().st_size)
