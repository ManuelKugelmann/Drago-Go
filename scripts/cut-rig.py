# Cuts a standing dragon into parts on bones, so it can move an arm, its tail or its eyes and nothing else moves along.
# Run by hand: python scripts/cut-rig.py <folder of the raw pictures> <species> [species ...]
# Reads scripts/rigs/<species>.json: outlines and joints in pixels of <species>-base.png; the arm's in the upper left
# quarter of <species>-poses.png (the sitting dragon: there every species has a whole arm).
# Writes public/art/dragons/rig/<species>.webp (the parts) and .json (nets, weights, joints) for src/dragons/painted/.
# A point's weights are measured along the body, never across a gap: a tail beside the head does not follow the head.
import json, sys
from importlib.machinery import SourceFileLoader
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

ROOT = Path(__file__).resolve().parent.parent
sheets = SourceFileLoader('cut_dragons', str(ROOT / 'scripts/cut-dragons.py')).load_module()
SCALE = 0.6       # of the raw picture
STEP = 34         # px of the raw picture between two points of a net
CELL = 4          # px of the raw picture per cell of the grid the way along the body is measured on
LID = 15         # px of the raw picture the closed lid reaches beyond the open eye
SOFT = 1.2        # px: softness of a cut


def mask_of(points, shape, soft=SOFT):
    big = Image.new('L', (shape[1], shape[0]))
    ImageDraw.Draw(big).polygon([tuple(p) for p in points], fill=255)
    return ndi.gaussian_filter(np.asarray(big).astype(np.float32) / 255, soft)


def without_wing(whole, wing, spec):
    """The dragon as if it had no wing: skin and the line of its back where the wing was."""
    rgb = np.clip(whole[..., :3], 0, 255).astype(np.uint8)
    gone = ndi.binary_dilation(wing > 0.02, iterations=5)
    back = spec['back']
    below = [*back, (back[-1][0] + 40, back[-1][1] + 200), (back[0][0] - 10, back[0][1] + 200)]
    inside = mask_of(below, wing.shape) > 0.5
    fill = gone & inside
    skin = cv2.inpaint(rgb, (ndi.binary_dilation(gone, iterations=5)).astype(np.uint8) * 255, 7, cv2.INPAINT_TELEA)
    # only skin counts, not the ground beside it: colours are taken from below the back line
    source = inside & ~ndi.binary_dilation(gone, iterations=7) & (whole[..., 3] > 250) & (whole[..., :3].max(2) > 70)
    near = ndi.distance_transform_edt(~source, return_distances=False, return_indices=True)
    skin = ndi.gaussian_filter(rgb[tuple(near)].astype(np.float32), (9, 9, 0))
    out = whole.copy()
    out[..., 3] = np.where(gone, 0, whole[..., 3])
    out[fill, :3] = skin[fill]
    out[fill, 3] = 255
    line = Image.new('L', (wing.shape[1] * 2, wing.shape[0] * 2))
    ImageDraw.Draw(line).line([(2 * x, 2 * y) for x, y in back], fill=255, width=15, joint='curve')
    ink = np.asarray(line.resize((wing.shape[1], wing.shape[0]), Image.LANCZOS)).astype(np.float32)[..., None] / 255 * (ndi.binary_dilation(gone, iterations=2))[..., None]
    out[..., :3] = out[..., :3] * (1 - ink) + np.array([14, 14, 18]) * ink
    out[..., 3] = np.maximum(out[..., 3], ink[..., 0] * 255)
    return out


def arm_of(folder, species, spec):
    """-> the sitting dragon's near arm, scaled to the standing one, its upper end running out softly; and its joints"""
    raw = Image.open(folder / f'{species}-poses.png').convert('RGB')
    sitting = sheets.cut(raw)[:raw.height // 2, :raw.width // 2]
    arm, k = spec['arm'], spec['arm']['size']
    mask = mask_of(arm['outline'], sitting.shape[:2])
    (sx, sy), (ex, ey) = arm['joints'][:2]
    long = np.hypot(ex - sx, ey - sy)
    ys, xs = np.mgrid[:mask.shape[0], :mask.shape[1]]
    along = ((xs - sx) * (ex - sx) + (ys - sy) * (ey - sy)) / long
    mask *= np.clip(0.5 + along / arm['fade'], 0, 1)
    part = sitting.copy()
    part[..., 3] *= mask
    part = sheets.shrink(part, k)
    return part, [[x * k, y * k] for x, y in arm['joints']]


def eye_parts(whole, blink, spec):
    """-> the dragon with its eye cut open, and what lies in and over it: eyeball, iris, light, lid"""
    eye = spec['eye']
    hole = mask_of(eye['hole'], whole.shape[:2], 0.8)
    x, y, rx, ry = eye['iris']
    patch = whole[y - ry:y + ry, x - rx:x + rx, :3].reshape(-1, 3)
    light, wide = patch.max(1), patch.max(1) - patch.min(1)
    coloured = patch[(light > 60) & (light < 215) & (wide > 25)]
    tone = np.median(coloured, axis=0) if len(coloured) > 25 else np.array([120, 90, 50])
    xs, ys = zip(*eye['hole'])
    box = [min(xs) - 8, min(ys) - 8, max(xs) + 8, max(ys) + 8]
    w, h = box[2] - box[0], box[3] - box[1]
    ball = np.zeros((h, w, 4), np.float32)
    ball[..., :3], ball[..., 3] = (253, 252, 250), 255
    shade = np.clip(1 - np.arange(h) / (0.42 * h), 0, 1)[:, None, None] * 0.34
    ball[..., :3] = ball[..., :3] * (1 - shade) + np.array([96, 104, 140]) * shade
    big = 4
    iris = Image.new('RGBA', (2 * rx * big, 2 * ry * big))
    d = ImageDraw.Draw(iris)
    W, H = iris.size
    d.ellipse([0, 0, W - 1, H - 1], fill=(12, 11, 14, 255))
    for i in range(24):  # the coloured crescent in the lower half
        t = i / 23
        d.ellipse([W * (0.1 + 0.02 * t), H * (0.36 + 0.12 * t), W * (0.9 - 0.02 * t), H * (0.95 - 0.02 * t)], fill=tuple(int(c * (0.55 + 0.6 * t)) if c * (0.55 + 0.6 * t) < 255 else 255 for c in tone) + (255,))
    d.ellipse([W * 0.2, H * 0.2, W * 0.8, H * 0.76], fill=(12, 11, 14, 255))
    light_picture = Image.new('RGBA', iris.size)
    d = ImageDraw.Draw(light_picture)
    d.ellipse([W * 0.36, H * 0.08, W * 0.8, H * 0.42], fill=(255, 255, 255, 255))
    d.ellipse([W * 0.14, H * 0.32, W * 0.36, H * 0.49], fill=(255, 255, 255, 240))
    small = lambda im: np.asarray(im.resize((2 * rx, 2 * ry), Image.LANCZOS)).astype(np.float32)
    # the lid: what the closed eyes changed, around this eye
    wide_box = [box[0] - 26, box[1] - 26, box[2] + 26, box[3] + 26]
    lid = blink[wide_box[1]:wide_box[3], wide_box[0]:wide_box[2]].copy()
    # only as wide as the eye with its painted rim: the brow above it stays
    reach = ndi.distance_transform_edt(hole < 0.5)[wide_box[1]:wide_box[3], wide_box[0]:wide_box[2]]
    lid[..., 3] = 255 * np.clip((LID - reach) / 5, 0, 1)
    open_eye = whole.copy()
    open_eye[..., 3] *= 1 - hole
    return open_eye, {'ball': (ball, box[:2]), 'iris': (small(iris), [x - rx, y - ry]), 'light': (small(light_picture), [x - rx, y - ry]), 'lid': (lid, wide_box[:2])}


def ways(inside, bones):
    """For every bone (a line of points) how far each cell of the body is from it, going only through the body."""
    h, w = inside.shape
    number = np.full((h, w), -1)
    number[inside] = np.arange(inside.sum())
    rows, columns, costs = [], [], []
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
        here = number[:h - dy, max(0, -dx):w - max(0, dx)]
        there = number[dy:, max(0, dx):w - max(0, -dx)]
        both = (here >= 0) & (there >= 0)
        rows.append(here[both]); columns.append(there[both]); costs.append(np.full(both.sum(), np.hypot(dy, dx)))
    count = int(inside.sum())
    paths = coo_matrix((np.concatenate(costs), (np.concatenate(rows), np.concatenate(columns))), (count, count)).tocsr()
    result = []
    for line in bones:
        paper = Image.new('L', (w, h))
        ImageDraw.Draw(paper).line([(x / CELL, y / CELL) for x, y in line], fill=1)
        seeds = number[(np.asarray(paper) > 0) & inside]
        far = np.full((h, w), 1e6)
        if len(seeds): far[inside] = np.minimum(dijkstra(paths, directed=False, indices=seeds, min_only=True), 1e6) * CELL
        result.append(far)
    return np.array(result)


def net(alpha, at, bones):
    """A net of triangles over a part. -> points (raw px), triangles, and for each point [bone, share, bone, share, ...]"""
    h, w = alpha.shape
    solid = alpha > 8
    columns, rows = max(1, round(w / STEP)), max(1, round(h / STEP))
    place, points, triangles = {}, [], []
    def point(c, r):
        if (c, r) not in place:
            place[(c, r)] = len(points)
            points.append([w * c / columns, h * r / rows])
        return place[(c, r)]
    for r in range(rows):
        for c in range(columns):
            y0, y1, x0, x1 = [int(v) for v in (h * r / rows, np.ceil(h * (r + 1) / rows), w * c / columns, np.ceil(w * (c + 1) / columns))]
            if not solid[y0:y1, x0:x1].any(): continue
            a, b, d, e = point(c, r), point(c + 1, r), point(c, r + 1), point(c + 1, r + 1)
            triangles += [a, b, d, b, e, d]
    follow = None
    if bones:
        shape = (int(np.ceil((at[1] + h) / CELL)) + 1, int(np.ceil((at[0] + w) / CELL)) + 1)
        inside = np.zeros(shape, bool)
        ys, xs = np.nonzero(alpha > 90)
        inside[((ys + at[1]) / CELL).astype(int), ((xs + at[0]) / CELL).astype(int)] = True
        far = ways(inside, bones)
        nearest = ndi.distance_transform_edt(~inside, return_distances=False, return_indices=True)
        follow = []
        for x, y in points:
            cy, cx = min(shape[0] - 1, int((y + at[1]) / CELL)), min(shape[1] - 1, int((x + at[0]) / CELL))
            cy, cx = nearest[0][cy, cx], nearest[1][cy, cx]
            pull = 1 / (far[:, cy, cx] + 8.0) ** 4
            best = np.argsort(-pull)[:3]
            share = pull[best] / pull[best].sum()
            follow.append([v for bone, s in zip(best, share) if s > 0.01 for v in (int(bone), round(float(s), 3))])
    return [[round(x + at[0], 1), round(y + at[1], 1)] for x, y in points], triangles, follow


def bake(job):
    folder, species = job
    spec = json.loads((ROOT / 'scripts/rigs' / f'{species}.json').read_text('utf8'))
    base = Image.open(folder / f'{species}-base.png')
    by_hand = sheets.EYES_BY_HAND.get(species)
    shut = sheets.drawn_eyes(base, by_hand) if by_hand else sheets.closed_eyes(base, Image.open(folder / f'{species}-blink.png'))
    whole = sheets.cut(base)
    ys, xs = np.nonzero(whole[..., 3] > 60)
    label, _ = ndi.label(whole[..., 3] > 30)
    whole[..., 3] *= label == np.argmax(np.bincount(label.ravel())[1:]) + 1
    blink = np.dstack([np.asarray(shut.convert('RGB')).astype(np.float32), whole[..., 3]])

    wing = mask_of(spec['wing'], whole.shape[:2])
    # small gaps between wing and body that still show the ground
    rgb = np.asarray(base.convert('RGB')).astype(np.float32)
    ground = np.median(rgb[:12].reshape(-1, 3), axis=0)
    shade = np.clip((rgb @ ground) / (ground @ ground), 0.3, 1.25)[..., None]
    gap = (np.linalg.norm(rgb - shade * ground, axis=2) < 40 * shade[..., 0] + 6) & (wing > 0)
    whole[..., 3] *= 1 - ndi.gaussian_filter(ndi.binary_dilation(ndi.binary_opening(gap), iterations=2).astype(np.float32), 0.8)
    parts = {}
    feather = whole.copy()
    root = np.array(spec['wingRoot'])
    yy, xx = np.mgrid[:whole.shape[0], :whole.shape[1]]
    feather[..., 3] *= wing
    label, _ = ndi.label(feather[..., 3] > 30)
    feather[..., 3] *= label == np.argmax(np.bincount(label.ravel())[1:]) + 1
    parts['wing'] = (feather, [0, 0])
    body, eye = eye_parts(without_wing(whole, wing, spec), blink, spec)
    parts['body'] = (body, [0, 0])
    arm, arm_joints = arm_of(folder, species, spec)
    parts['arm'] = (arm, [0, 0])
    parts.update(eye)

    # cut every part to its content, scale it and lay them side by side in one picture
    laid, pieces = {}, []
    for name, (picture, at) in parts.items():
        ys, xs = np.nonzero(picture[..., 3] > 4)
        y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
        piece = picture[y0:y1, x0:x1]
        pieces.append((name, sheets.shrink(piece, SCALE), piece[..., 3], [int(x0 + at[0]), int(y0 + at[1])], piece.shape[:2]))
    pieces.sort(key=lambda p: -p[1].shape[0])
    wide, x, y, row = 760, 0, 0, 0
    for name, small, *_ in pieces:
        if x + small.shape[1] + 4 > wide: x, y, row = 0, y + row + 4, 0
        laid[name] = [x, y, small.shape[1], small.shape[0]]
        x, row = x + small.shape[1] + 4, max(row, small.shape[0])
    sheet = np.zeros((y + row, max(x0 + w for x0, _, w, _ in laid.values()), 4), np.float32)
    data = {}
    bones = [spec['trunk'], *spec['legs'], *[list(p) for p in zip(spec['neck'], spec['neck'][1:])], spec['head'], *[list(p) for p in zip(spec['tail'], spec['tail'][1:])]]
    bones[-1] = [spec['tail'][-2], *([spec['tail'][-1]] if 'tip' not in spec else spec['tip'])]
    for name, small, alpha, at, size in pieces:
        u, v, w, h = laid[name]
        sheet[v:v + h, u:u + w] = small
        lines = {'body': bones, 'arm': [list(p) for p in zip(arm_joints, arm_joints[1:])]}.get(name)
        points, triangles, follow = net(alpha, at, lines) if name in ('body', 'arm', 'wing') else ([], [], None)
        data[name] = {'from': [u, v, w, h], 'at': at, 'size': [size[1], size[0]], **({'points': points, 'triangles': triangles} if points else {}), **({'follow': follow} if follow else {})}
    ys, xs = np.nonzero(whole[..., 3] > 60)
    rig = {'size': [sheet.shape[1], sheet.shape[0]], 'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'parts': data,
           'legs': len(spec['legs']), 'joints': {'neck': spec['neck'], 'tail': spec['tail'], 'arm': [[round(v, 1) for v in p] for p in arm_joints], 'near': spec['shoulders']['near'], 'far': spec['shoulders']['far'],
           'wing': spec['wingRoot'], 'farWing': spec['farWing']}, 'face': spec['face'], 'eye': {'at': spec['eye']['iris'][:2], 'size': spec['eye']['iris'][2:]}}
    out = ROOT / 'public/art/dragons/rig'
    out.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(sheet, 0, 255).round().astype(np.uint8), 'RGBA').save(out / f'{species}.webp', quality=86, alpha_quality=92, method=6)
    (out / f'{species}.json').write_text(json.dumps(rig, separators=(',', ':')), 'utf8')
    return species, sheet.shape, len(data['body']['points']), (out / f'{species}.webp').stat().st_size // 1024, (out / f'{species}.json').stat().st_size // 1024


if __name__ == '__main__':
    with Pool(6) as pool:
        for species, shape, points, picture, numbers in pool.imap(bake, [(Path(sys.argv[1]), name) for name in sys.argv[2:]]):
            print(species, shape[:2], points, 'points', picture, 'kB picture', numbers, 'kB numbers')
