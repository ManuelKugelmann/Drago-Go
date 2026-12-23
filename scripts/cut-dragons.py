# Cuts the raw dragon pictures of scripts/gen-dragons.mjs from their magenta ground and packs one sheet per species.
# Run by hand: python scripts/cut-dragons.py <folder of the raw pictures> <species> [species ...]
# Writes public/art/dragons/<species>.webp and that species' entry in src/data/dragonArt.js.
# The standing dragon gets its arms from scripts/cut-rig.py (needs scripts/rigs/<species>.json).
# A sheet is 3 x 2 cells: stand, blink, sit / sleep, hungry, -. All figures of a sheet share one scale; the feet
# stand on the same line and the figure is centred in its cell.
import json, re, sys
from importlib.machinery import SourceFileLoader
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
CELL = 448
FLOOR = 0.93          # the feet's line, as a share of the cell's height
STAND_HEIGHT = 0.80   # how tall the standing dragon is in its cell
ROOM = 0.97           # the most of a cell a wide figure may fill
CELLS = ['stand', 'blink', 'sit', 'sleep', 'hungry']
# the model refused the closed-eyes picture for these; the eye is filled and the lid drawn here: centre and half size in the base picture
EYES_BY_HAND = {'farnfluegel': (716, 275, 46, 40), 'wellenwusel': (714, 288, 46, 45)}
GAP_NEAR = 8.6  # a gap shows the ground as it is around the figure, evenly; pink stones, wings and dark red skin measure more (all pictures looked at: gaps up to 7.9, the rest from 9.3)
GROUND_NEAR, HOLE_NEAR = 34, 26  # how far a colour may be from the ground colour (for gaps: measured as if it were unshaded, dark skins come close)


def darkest_near(rgb, inside, clear):
    """-> for every pixel the colour of the darkest one of the figure within 3 px, and whether it lies as deep in the figure as that one or deeper."""
    light, deep = np.where(inside, rgb.mean(2), 999), ndi.distance_transform_edt(~clear)
    best, colour, depth = np.full(light.shape, 999.0), rgb.copy(), deep.copy()
    for y in range(-3, 4):
        for x in range(-3, 4):
            if x * x + y * y > 10: continue
            there = [np.roll(one, (y, x), (0, 1)) for one in (light, rgb, deep)]
            darker = there[0] < best
            best[darker], colour[darker], depth[darker] = there[0][darker], there[1][darker], there[2][darker]
    return colour, deep >= depth


def strangeness(plain, piece, out):
    """How far an enclosed piece is from the ground around it, in its colour and in how even it is. plain: the picture without its shades."""
    ys, xs = np.nonzero(piece)
    near = tuple(slice(max(0, v.min() - 120), v.max() + 120) for v in (ys, xs))
    core = ndi.binary_erosion(piece, iterations=3)
    inside = plain[core if core.sum() > 20 else piece] - np.median(plain[near][out[near]], axis=0)
    return np.linalg.norm(np.median(inside, axis=0)) + np.linalg.norm(inside.std(0))


def cut(picture):
    """-> float RGBA without the ground: also without the shadow on it, and without its colour along the edge."""
    rgb = np.asarray(picture.convert('RGB')).astype(np.float32)
    rim = np.concatenate([rgb[:12].reshape(-1, 3), rgb[-12:].reshape(-1, 3), rgb[:, :12].reshape(-1, 3), rgb[:, -12:].reshape(-1, 3)])
    ground = np.median(rim, axis=0)
    # ground and shadow are the same colour, brighter or darker
    shade = np.clip((rgb @ ground) / (ground @ ground), 0.5, 1.25)[..., None]
    far = np.linalg.norm(rgb - shade * ground, axis=2)
    label, count = ndi.label(far < GROUND_NEAR)
    outside = np.unique(np.concatenate([label[0], label[-1], label[:, 0], label[:, -1]]))
    out = np.isin(label, outside[outside > 0])
    # gaps between tail, wing and body: enclosed pieces of clear ground colour
    # clear means not darkened (the inside of a laughing mouth is a dark pink too), except low down where the shadow lies
    low = np.zeros(far.shape, bool)
    body, _ = ndi.label(~out)
    for spot in ndi.find_objects(body):
        if spot[0].stop - spot[0].start > 100: low[spot[0].stop - (spot[0].stop - spot[0].start) // 6:spot[0].stop, spot[1]] = True
    label, count = ndi.label((far / shade[..., 0] < HOLE_NEAR) & ~out & ((shade[..., 0] > 0.88) | low))
    if count:
        sizes = ndi.sum_labels(np.ones_like(label), label, np.arange(1, count + 1))
        plain = rgb / shade
        out |= np.isin(label, [i for i in 1 + np.flatnonzero(sizes > 250) if strangeness(plain, label == i, out) < GAP_NEAR])
    solid = ndi.binary_erosion(~out, iterations=3)
    clear = ndi.binary_erosion(out, iterations=2)
    band = ~solid & ~clear
    # along the edge each pixel is a mix of the figure's line just inside and the ground just outside
    inner = rgb[tuple(ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True))]
    outer = rgb[tuple(ndi.distance_transform_edt(~clear, return_distances=False, return_indices=True))]
    # a thin line has light skin just inside: there the line itself is the colour that is mixed, and what lies behind it is whole
    line, behind = darkest_near(rgb, ~clear, clear)
    thin = band & (inner.mean(2) > 75) & (line.mean(2) < 75)
    inner = np.where(thin[..., None], line, inner)
    way = inner - outer
    share = np.clip(((rgb - outer) * way).sum(2) / np.maximum((way * way).sum(2), 1), 0, 1)
    solid |= thin & behind
    alpha = np.where(solid, 1, np.where(band, share, 0)).astype(np.float32)
    colour = np.where(solid[..., None], rgb, inner)
    return np.dstack([colour, alpha * 255])


def figures(rgba, count):
    """The `count` largest figures, each with its loose bits, cropped. In reading order for a 2 x 2 sheet."""
    label, found = ndi.label(rgba[..., 3] > 60)
    sizes = ndi.sum_labels(np.ones_like(label), label, np.arange(1, found + 1))
    big = 1 + np.argsort(-sizes)[:count]
    if len(big) < count or sizes[big[-1] - 1] < 0.15 * sizes[big[0] - 1]:
        raise ValueError(f'only {np.sum(sizes > 0.15 * sizes.max())} figures')
    spots = ndi.find_objects(label)
    boxes = {b: [spots[b - 1][0].start, spots[b - 1][0].stop, spots[b - 1][1].start, spots[b - 1][1].stop] for b in big}
    owner = {b: [b] for b in big}
    for one in 1 + np.flatnonzero(sizes > 60):
        if one in owner: continue
        cy, cx = [(s.start + s.stop) / 2 for s in spots[one - 1]]
        away = {b: max(y0 - cy, cy - y1, 0) + max(x0 - cx, cx - x1, 0) for b, (y0, y1, x0, x1) in boxes.items()}
        near = min(away, key=away.get)
        if away[near] < 20: owner[near].append(one)
    cuts = []
    for b in big:
        mine = ndi.binary_dilation(np.isin(label, owner[b]), iterations=3)
        ys, xs = np.flatnonzero(mine.any(1)), np.flatnonzero(mine.any(0))
        part = rgba[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1].copy()
        part[..., 3] *= mine[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
        cuts.append((boxes[b], part))
    if count == 1: return [cuts[0][1]]
    if count == 2: return [part for _, part in sorted(cuts, key=lambda c: c[0][0])]
    middle_y = np.mean([(b[0] + b[1]) / 2 for b, _ in cuts]); middle_x = np.mean([(b[2] + b[3]) / 2 for b, _ in cuts])
    cuts.sort(key=lambda c: (((c[0][0] + c[0][1]) / 2 > middle_y), ((c[0][2] + c[0][3]) / 2 > middle_x)))
    return [part for _, part in cuts]


def closed_eyes(base, blink):
    """The base picture with nothing changed but the eyes: the small line shifts of the repaint are left out."""
    a, b = [np.asarray(p.convert('RGB')).astype(np.float32) for p in (base, blink)]
    differs = np.abs(a - b).max(2) > 45
    changed = ndi.binary_opening(differs, iterations=4)
    label, count = ndi.label(ndi.binary_dilation(changed, iterations=8))
    if not count: raise ValueError('no closed eyes found')
    sizes = ndi.sum_labels(changed, label, np.arange(1, count + 1))
    spots = ndi.find_objects(label)
    biggest = int(np.argmax(sizes))
    cy, cx = [(s.start + s.stop) / 2 for s in spots[biggest]]
    height = spots[biggest][0].stop - spots[biggest][0].start
    keep = [i + 1 for i in range(count) if sizes[i] > 60 and abs((spots[i][0].start + spots[i][0].stop) / 2 - cy) < 0.7 * height
            and abs((spots[i][1].start + spots[i][1].stop) / 2 - cx) < 2.4 * height]
    # the far eye is a narrow sliver at the edge of the face, to the right of the near one
    y0, x0 = spots[biggest][0].start, spots[biggest][1].stop
    beside = np.zeros_like(differs)
    beside[max(0, y0 - height // 2):y0 + height, x0:x0 + 3 * height] = True
    far_eye = ndi.binary_dilation(ndi.binary_opening(differs & beside, iterations=1), iterations=6)
    mask = ndi.gaussian_filter(ndi.binary_dilation(np.isin(label, keep) | far_eye, iterations=6).astype(np.float32), 3)[..., None]
    return Image.fromarray((a * (1 - mask) + b * mask).round().astype(np.uint8))


def drawn_eyes(base, eye):
    """The base picture with its near eye filled with the skin around it and a closed lid drawn over it."""
    x, y, half_w, half_h = eye
    rgb = np.asarray(base.convert('RGB'))
    mask = np.zeros(rgb.shape[:2], np.uint8)
    cv2.ellipse(mask, (x, y), (half_w, half_h), 0, 0, 360, 255, -1)
    skin = cv2.inpaint(rgb, mask, 9, cv2.INPAINT_TELEA)
    soft = ndi.gaussian_filter(skin, (7, 7, 0))
    skin = np.where(ndi.binary_erosion(mask > 0, iterations=2)[..., None], soft, skin)
    big = Image.fromarray(skin).resize((base.width * 4, base.height * 4), Image.BICUBIC)
    box = [4 * (x - half_w + 6), 4 * (y - half_h + 8), 4 * (x + half_w - 6), 4 * (y + half_h // 2)]
    ImageDraw.Draw(big).arc(box, 12, 168, fill=(22, 18, 26), width=22)
    return big.resize(base.size, Image.LANCZOS)


def shrink(rgba, scale):
    """Scaled with the colours weighted by alpha, so no dark or bright seam appears."""
    h, w = rgba.shape[:2]
    size = (max(1, round(w * scale)), max(1, round(h * scale)))
    alpha = rgba[..., 3:] / 255
    planes = [np.asarray(Image.fromarray(plane.astype(np.float32)).resize(size, Image.LANCZOS)) for plane in np.moveaxis(np.dstack([rgba[..., :3] * alpha, alpha]), 2, 0)]
    a = np.clip(planes[3], 0, 1)
    colour = np.dstack(planes[:3]) / np.maximum(a, 1e-3)[..., None]
    return np.clip(np.dstack([colour, a * 255]), 0, 255)


def pack(job):
    folder, species = job
    raw = {kind: Image.open(folder / f'{species}-{kind}.png') for kind in ('base', 'poses', 'rest')}
    by_hand = EYES_BY_HAND.get(species)
    blink = drawn_eyes(raw['base'], by_hand) if by_hand else closed_eyes(raw['base'], Image.open(folder / f'{species}-blink.png'))
    whole = cut(raw['base'])
    shut = np.dstack([cut(blink)[..., :3], whole[..., 3]])
    with_arms = SourceFileLoader('cut_rig', str(ROOT / 'scripts/cut-rig.py')).load_module().with_arms
    stand, = figures(with_arms(folder, species, whole), 1)
    blinking, = figures(with_arms(folder, species, shut), 1)
    sit, _, _, front = figures(cut(raw['poses']), 4)
    sleep, hungry = figures(cut(raw['rest']), 2)
    scale = STAND_HEIGHT * CELL / stand.shape[0]
    pose_scale = STAND_HEIGHT * CELL / front.shape[0]  # the front view is the ruler: the four of that picture are painted at one size
    rest_scale = 1.04 * pose_scale * sit.shape[0] / hungry.shape[0]  # sitting is sitting
    sheet = np.zeros((2 * CELL, 3 * CELL, 4), np.float32)
    boxes = {}
    for index, (name, figure, k) in enumerate(zip(CELLS, (stand, blinking, sit, sleep, hungry), (scale, scale, pose_scale, rest_scale, rest_scale))):
        h, w = figure.shape[:2]
        k = min(k, ROOM * CELL / w, (FLOOR - 0.02) * CELL / h)
        small = shrink(figure, k)
        h, w = small.shape[:2]
        left, top = (CELL - w) // 2, round(FLOOR * CELL) - h
        y, x = index // 3 * CELL + top, index % 3 * CELL + left
        sheet[y:y + h, x:x + w] = small
        boxes[name] = [round(v / CELL, 3) for v in (left, top, left + w, top + h)]
    out = ROOT / 'public/art/dragons' / f'{species}.webp'
    out.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(sheet.round().astype(np.uint8), 'RGBA').save(out, quality=84, alpha_quality=90, method=6)
    return species, boxes, out.stat().st_size


HEAD = '''// The painted dragons: one sheet per species in public/art/dragons/, written by scripts/cut-dragons.py.
// A sheet is 3 x 2 square cells; `cells` names them in reading order, `floor` is the line the feet stand on (share of
// the cell's height). BOXES: where each figure lies in its cell: [left, top, right, bottom] as shares of the cell.
'''
BONES = '// Species that also have parts on bones (public/art/dragons/rig/, written by scripts/cut-rig.py).'

if __name__ == '__main__':
    folder, names = Path(sys.argv[1]), sys.argv[2:]
    target = ROOT / 'src/data/dragonArt.js'
    boxes = {}
    if target.exists():
        boxes = json.loads(re.search(r'BOXES = (\{.*\});', target.read_text('utf8'), re.S).group(1))
    with Pool(8) as pool:
        for species, found, size in pool.imap(pack, [(folder, name) for name in names]):
            boxes[species] = found
            print(species, f'{size // 1024} kB')
    lines = ',\n'.join(f'  {json.dumps(name)}: {json.dumps(found)}' for name, found in sorted(boxes.items()))
    target.write_text(HEAD + f"export const SHEET = {{ columns: 3, rows: 2, cells: {json.dumps(CELLS)}, floor: {FLOOR} }};\n\n{BONES}\nexport const RIGGED = {json.dumps(sorted(p.stem for p in (ROOT / 'scripts/rigs').glob('*.json')))};\n\nexport const BOXES = {{\n{lines}\n}};\n", 'utf8')
