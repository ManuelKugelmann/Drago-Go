# Cuts a standing dragon into parts on bones, so it can move an arm, its tail or its eyes and nothing else moves along.
# Run by hand: python scripts/cut-rig.py <folder of the raw pictures> [species ...]
# Reads scripts/rigs/<species>.json: outlines and joints in pixels of <species>-base.png. The arm's are in the upper left
# quarter of <species>-poses.png (the sitting dragon has a whole arm in every species) unless the standing one has its "own".
# Writes public/art/dragons/rig/<species>.webp (the parts) and .json (nets, weights, joints) for src/dragons/painted/.
# scripts/cut-dragons.py takes with_arms() from here, so the still pictures have the same arms.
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
FAR, RICH = np.array([0.76, 0.79, 0.87]), 1.4  # the far arm lies in cool shade: darker, and its colours stronger (as in src/dragons/painted/rig/draw.js)
ARM = 196         # px of the raw picture from shoulder to claws of an arm that is lent by the sitting dragon
REST, UP = (77, 28), (-1, -65)  # degrees: where upper arm and forearm point when they hang and when they are raised
SCALE = 0.6       # of the raw picture
STEP = 34         # px of the raw picture between two points of a net
CELL = 4          # px of the raw picture per cell of the grid the way along the body is measured on
LID = 15         # px of the raw picture the closed lid reaches beyond the open eye
SOFT = 1.2        # px: softness of a cut
BITE = 16         # px: how large a bite the tip of a wing can take out of the tail
INK, LINE, ROOT_FREE = 95, 6, 42  # the line round a wing: its brightest channel is below that; px it is wide; px round the root of the wing without one


def mask_of(points, shape, soft=SOFT):
    big = Image.new('L', (shape[1], shape[0]))
    ImageDraw.Draw(big).polygon([tuple(p) for p in points], fill=255)
    return ndi.gaussian_filter(np.asarray(big).astype(np.float32) / 255, soft)


def skin_over(picture, mask, lines_too=False):
    """The picture with everything under the mask painted over in the colours of the skin around it."""
    rgb, alpha = picture[..., :3], picture[..., 3]
    light = rgb.max(2)
    around = ndi.binary_dilation(mask, iterations=45) & ~ndi.binary_dilation(mask, iterations=6) & (alpha > 250)
    dark = light < 0.6 * np.median(light[around])
    if lines_too: mask = ndi.binary_dilation(mask & dark, iterations=5) & mask
    source = (alpha > 250) & ~ndi.binary_dilation(mask, iterations=4) & ~ndi.binary_dilation(dark, iterations=3)
    near = ndi.distance_transform_edt(~source, return_distances=False, return_indices=True)
    skin = ndi.gaussian_filter(rgb[tuple(near)], (6, 6, 0))
    soft = ndi.gaussian_filter(mask.astype(np.float32), 1.2)[..., None]
    out = picture.copy()
    out[..., :3] = rgb * (1 - soft) + skin * soft
    return out


def two_legged(picture, spec):
    """Some were painted with a third hind foot behind the others. It goes: third.leg is the middle of the line of the leg before it, which is drawn anew, third.beyond goes round the foot."""
    if 'third' not in spec: return picture
    leg, large = spec['third']['leg'], 4
    ink = Image.new('L', (picture.shape[1] * large, picture.shape[0] * large))
    pen, way = ImageDraw.Draw(ink), [(x * large, y * large) for x, y in leg]
    pen.line(way, fill=255, width=20, joint='curve')
    for x, y in way: pen.ellipse([x - 10, y - 10, x + 10, y + 10], fill=255)
    ink = np.asarray(ink.resize((picture.shape[1], picture.shape[0]), Image.LANCZOS)).astype(np.float32) / 255
    out = picture.copy()
    out[..., :3] = out[..., :3] * (1 - ink[..., None]) + np.array([14, 9, 10]) * ink[..., None]
    out[..., 3] *= np.maximum(1 - mask_of(leg + spec['third']['beyond'], ink.shape, 0.7), ink)
    return out


def with_shadow(picture, arm):
    """-> what an arm painted on the body covers, together with the shadow it throws on skin and belly"""
    covered = ndi.binary_dilation(arm > 8, iterations=9)
    near = ndi.binary_dilation(covered, iterations=34) & (picture[..., 3] > 250)
    lab = cv2.cvtColor(picture[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    light, around = lab[..., 0], near & ~covered & (lab[..., 0] > 22)
    _, kind, middle = cv2.kmeans(lab[around][:, 1:].astype(np.float32), 2, None, (3, 30, 0.5), 3, cv2.KMEANS_PP_CENTERS)  # skin and belly
    which = np.linalg.norm(lab[..., None, 1:] - middle, axis=3).argmin(2)
    usual = np.array([np.percentile(light[around][kind[:, 0] == k], 65) for k in (0, 1)])[which]
    shadow = ndi.binary_opening(near & (light < 0.92 * usual) & (light > 0.5 * usual), iterations=2)
    label, _ = ndi.label(shadow | covered)
    return np.isin(label, np.unique(label[covered & (label > 0)]))


def belly_line(picture, mask):
    """What was under the mask has skin on its left and belly on its right; the line between them goes on from above to below.
    -> where the belly is, the whole picture over; None where no such line passes"""
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    solid = ndi.binary_erosion(picture[..., 3] > 250, iterations=8) & ~ndi.binary_dilation(mask, iterations=7)
    lab = cv2.cvtColor(ndi.gaussian_filter(picture[..., :3], (1.5, 1.5, 0)).astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    solid &= lab[..., 0] > 18
    around = np.zeros_like(solid)
    around[max(0, y0 - 20):y1 + 70, max(0, (x0 + x1) // 2 - 30):x1 + 90] = True  # not the wing, nor what is painted on the flank
    _, kind, middle = cv2.kmeans(lab[solid & around], 2, None, (3, 40, 0.3), 4, cv2.KMEANS_PP_CENTERS)
    far = np.linalg.norm(lab[..., None, :] - middle, axis=3)
    belly = far.argmin(2) == int(middle[1][0] > middle[0][0])  # the belly is the lighter one
    sure = solid & (np.abs(far[..., 0] - far[..., 1]) > 0.25 * np.linalg.norm(middle[0] - middle[1]))
    wide = ndi.binary_opening(belly & (picture[..., 3] > 250), iterations=22)  # a spot or a glowing crack is no belly
    at = []  # where skin on the left meets belly on the right, row by row
    for y in range(max(0, y0 - 70), min(len(mask), y1 + 70)):
        for x in range(max(6, x0 - 60), min(mask.shape[1] - 7, x1 + 90)):
            if sure[y, x - 6] and sure[y, x + 6] and not belly[y, x - 6] and belly[y, x + 6] and wide[y, x + 6]: at.append((y, x))
    at = np.array(at, float).reshape(-1, 2)
    middle_y = (y0 + y1) / 2
    down, across, chance, best = (at[:, 0] - middle_y) / 100, at[:, 1], np.random.default_rng(1), (0, None)
    if min((down < 0).sum(), (down >= 0).sum()) < 25: return None
    for _ in range(3000):  # of many lines that bend a little the one with most of these places on it, above and below
        three = np.concatenate([chance.choice(np.flatnonzero(down < 0), 1), chance.choice(np.flatnonzero(down >= 0), 1), chance.choice(len(at), 1)])
        if np.ptp(np.unique(down[three])) < 0.4 or len(np.unique(down[three])) < 3: continue
        line = np.polyfit(down[three], across[three], 2)
        if not -16 < line[0] < 3: continue  # bellies bulge to the front
        on = np.abs(np.polyval(line, down) - across) < 5
        score = min(on[down < 0].sum(), 60) + min(on[down >= 0].sum(), 60)
        if score > best[0]: best = (score, on)
    if best[1] is None: return None
    line = np.polyfit(down[best[1]], across[best[1]], 2)
    rows, columns = np.mgrid[:mask.shape[0], :mask.shape[1]]
    return columns - np.polyval(line, (rows - middle_y) / 100)


def skin_and_belly(picture, mask):
    """As skin_over, with a clear line between skin and belly."""
    right = belly_line(picture, mask)
    if right is None: return skin_over(picture, mask)
    sides = []
    for side in (right < 0, right >= 0):
        half = picture.copy()
        half[..., 3] = np.where(ndi.binary_dilation(side, iterations=1) & (np.abs(right) > 5), picture[..., 3], 0)  # its own colours only
        rgb, alpha = half[..., :3], half[..., 3]
        light = rgb.max(2)
        source = (alpha > 250) & ~ndi.binary_dilation(mask, iterations=5)
        dark = light < 0.6 * np.median(light[source & ndi.binary_dilation(mask, iterations=45)])
        source &= ~ndi.binary_dilation(dark & source, iterations=3)
        near = ndi.distance_transform_edt(~source, return_distances=False, return_indices=True)
        sides.append(ndi.gaussian_filter(rgb[tuple(near)], (9, 9, 0)))
    share = np.clip(right / 2.2 + 0.5, 0, 1)[..., None]
    soft = ndi.gaussian_filter(mask.astype(np.float32), 1.2)[..., None]
    out = picture.copy()
    out[..., :3] = picture[..., :3] * (1 - soft) + (sides[0] * (1 - share) + sides[1] * share) * soft
    return out


def with_line(feather, root):
    """The wing with a line all along its edge: where the cut runs inside the painted one it is drawn anew. Not at its root, where the body begins."""
    solid, y, x = feather[..., 3] > 128, *np.indices(feather.shape[:2])
    inked = ndi.binary_dilation(solid & (feather[..., :3].max(2) < INK), iterations=4)
    bare = solid & ~inked & (ndi.distance_transform_edt(solid) < LINE) & (np.hypot(x - root[0], y - root[1]) > ROOT_FREE)
    label, count = ndi.label(bare)
    if count: bare &= np.isin(label, 1 + np.flatnonzero(ndi.sum_labels(bare, label, np.arange(1, count + 1)) > 70))
    bare = ndi.binary_dilation(bare, iterations=3) & (ndi.distance_transform_edt(solid) < LINE)  # it joins the painted line on both sides
    soft = ndi.gaussian_filter((bare | (ndi.binary_dilation(bare, iterations=4) & ~solid)).astype(np.float32), 1)[..., None]
    out = feather.copy()
    out[..., :3] = feather[..., :3] * (1 - soft) + np.array([26, 20, 24]) * soft
    return out


def without_wing(whole, wing, spec):
    """The dragon as if it had no wing: skin and the line of its back where the wing was."""
    gone = ndi.binary_dilation(wing > 0.02, iterations=5)
    back = spec['back']
    (x, y), left = back[-1], back[0]
    below = mask_of([*back, (x + 6, y + 200), (left[0] - 10, left[1] + 200)], wing.shape) > 0.5
    beside = mask_of([(x, y), (x + 100, y - 60), (x + 100, y + 200), (x, y + 200)], wing.shape) > 0.5
    fill = gone & (below | (beside & (whole[..., 3] > 128)))
    body = whole.copy()
    body[..., 3] = np.where(gone, 0, whole[..., 3])
    out = skin_over(body, gone)
    out[..., 3] = np.where(fill, 255, body[..., 3])
    out[~gone] = whole[~gone]
    line = Image.new('L', (wing.shape[1] * 2, wing.shape[0] * 2))
    ImageDraw.Draw(line).line([(2 * a, 2 * b) for a, b in back], fill=255, width=15, joint='curve')
    ink = np.asarray(line.resize((wing.shape[1], wing.shape[0]), Image.LANCZOS)).astype(np.float32)[..., None] / 255 * gone[..., None]
    out[..., :3] = out[..., :3] * (1 - ink) + np.array([14, 14, 18]) * ink
    out[..., 3] = np.maximum(out[..., 3], ink[..., 0] * 255)
    return out


def tail_whole(body, wing):
    """Where the far tip of the wing touches the tail a bite went with it: closed again, with the line of the tail."""
    ys, xs = np.nonzero(wing > 0.5)
    tip, (y, x) = (xs.min(), ys[xs.argmin()]), np.indices(wing.shape)
    disc = np.hypot(*np.mgrid[-BITE:BITE + 1, -BITE:BITE + 1]) <= BITE
    solid = body[..., 3] > 128
    closed = solid | (ndi.binary_closing(solid, disc) & (np.hypot(x - tip[0], y - tip[1]) < 2 * BITE))
    bite = closed & ~solid
    if not bite.any(): return body
    near = ndi.binary_dilation(bite, iterations=5) & closed
    inside = ndi.distance_transform_edt(closed)
    skin = solid & ~near & (inside > 2 * LINE)
    where = ndi.distance_transform_edt(~skin, return_distances=False, return_indices=True)
    ink = np.clip((LINE + 1 - inside) / 2, 0, 1)[..., None]
    out = body.copy()
    out[near, :3] = (ndi.gaussian_filter(body[..., :3][tuple(where)], (3, 3, 0)) * (1 - ink) + np.array([14, 14, 18]) * ink)[near]
    out[near, 3] = 255
    return out


def arm_of(folder, species, spec, whole):
    """-> the near arm, its upper end running out softly, and its joints"""
    arm = spec['arm']
    joints = np.array(arm['joints'], float)
    if arm.get('own'): source, k, fade = whole, 1, 14
    else:
        raw = Image.open(folder / f'{species}-poses.png').convert('RGB')
        source = sheets.cut(raw)[:raw.height // 2, :raw.width // 2]
        k, fade = float(np.clip(ARM / np.linalg.norm(np.diff(joints, axis=0), axis=1).sum(), 0.8, 1.15)), 26
    mask = mask_of(arm['outline'], source.shape[:2])
    way = joints[1] - joints[0]
    ys, xs = np.mgrid[:mask.shape[0], :mask.shape[1]]
    mask *= np.clip(0.5 + ((xs - joints[0][0]) * way[0] + (ys - joints[0][1]) * way[1]) / np.hypot(*way) / fade, 0, 1)
    part = source.copy()
    part[..., 3] *= mask
    return sheets.shrink(part, k) if k != 1 else part, (joints * k).round(1).tolist()


def turns_of(joints, own):
    """How far upper arm and forearm turn (radians) from the painting to hanging and to raised. An arm of its own hangs as painted."""
    a, b, c = [np.array(p) for p in joints[:3]]
    upper, fore = [np.degrees(np.arctan2(*(q - p)[::-1])) for p, q in ((a, b), (b, c))]
    to = lambda goal: [round(float(np.radians(goal[0] - upper)), 3), round(float(np.radians((goal[1] - fore) - (goal[0] - upper))), 3)]
    return {'rest': [0, 0] if own else to(REST), 'up': to(UP)}


def laid(picture, points, triangles, goals, shape):
    """A part drawn with the points of its net moved to their goals."""
    from_x, from_y = np.full(shape, -9, np.float32), np.full(shape, -9, np.float32)
    points, goals = np.array(points, np.float32), np.array(goals, np.float32)
    for corner in np.array(triangles).reshape(-1, 3):
        back = cv2.getAffineTransform(goals[corner], points[corner])
        x0, y0 = np.maximum(goals[corner].min(0).astype(int) - 1, 0)
        x1, y1 = goals[corner].max(0).astype(int) + 2
        inside = np.zeros((y1 - y0, x1 - x0), np.uint8)
        cv2.fillConvexPoly(inside, np.round((goals[corner] - (x0, y0)) * 16).astype(np.int32), 1, shift=4)
        ys, xs = np.nonzero(inside)
        xs, ys = xs + x0, ys + y0
        good = (xs < shape[1]) & (ys < shape[0])
        xs, ys = xs[good], ys[good]
        from_x[ys, xs] = back[0, 0] * xs + back[0, 1] * ys + back[0, 2]
        from_y[ys, xs] = back[1, 0] * xs + back[1, 1] * ys + back[1, 2]
    solid = picture[..., 3:] / 255
    out = cv2.remap(np.dstack([picture[..., :3] * solid, picture[..., 3]]).astype(np.float32), from_x, from_y, cv2.INTER_LINEAR)
    out[..., :3] /= np.maximum(out[..., 3:] / 255, 1e-3)
    return out


def over(low, high):
    a = high[..., 3:] / 255
    b = low[..., 3:] / 255
    alpha = a + b * (1 - a)
    return np.dstack([(high[..., :3] * a + low[..., :3] * b * (1 - a)) / np.maximum(alpha, 1e-3), alpha * 255])


def turned(points, follow, joints, turns, shoulder):
    """The points of an arm's net after its bones have turned and its shoulder has moved to its place (as pose.js does it)."""
    def around(p, turn, to):
        c, s = np.cos(turn), np.sin(turn)
        m = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])
        m[:2, 2] = np.array(to) - m[:2, :2] @ np.array(p)
        return m
    upper = around(joints[0], turns[0], shoulder)
    lower = upper @ around(joints[1], turns[1], joints[1])
    moves = [upper, lower, lower]
    return [sum(share * (moves[int(bone)] @ np.array([x, y, 1]))[:2] for bone, share in zip(f[::2], f[1::2])) for (x, y), f in zip(points, follow)]


def with_arms(folder, species, figure):
    """The standing dragon (cut out, whole picture) with its arms hanging, where the painting left them out."""
    spec = read(species)
    figure = two_legged(figure, spec)
    if spec['arm'].get('own'): return figure
    for spot in spec.get('erase', []): figure = skin_over(figure, mask_of(spot, figure.shape[:2]) > 0.5, lines_too=True)
    arm, joints = arm_of(folder, species, spec, figure)
    points, triangles, follow = net(arm[..., 3], [0, 0], [list(p) for p in zip(joints, joints[1:])])
    turns = turns_of(joints, False)['rest']
    near, far = [laid(arm, points, triangles, turned(points, follow, joints, turns, spec['shoulders'][side]), figure.shape[:2]) for side in ('near', 'far')]
    grey = far[..., :3] @ np.array([0.213, 0.715, 0.072])
    far[..., :3] = np.clip(FAR * (grey[..., None] * (1 - RICH) + far[..., :3] * RICH), 0, 255)
    return over(over(far, figure), near)


def eye_outline(base, shut, by_hand, drawn):
    """-> the near eye inside its painted rim, as a mask; drawn: its outline where the spec gives one"""
    if drawn: return mask_of(drawn, (base.height, base.width)) > 0.5
    a, b = [np.asarray(p.convert('RGB')).astype(np.float32) for p in (base, shut)]
    if by_hand:
        x, y, half_w, half_h = by_hand
        eye = np.zeros(a.shape[:2], np.uint8)
        cv2.ellipse(eye, (x, y), (half_w, half_h), 0, 0, 360, 1, -1)
        changed = eye > 0
    else: changed = ndi.binary_dilation(ndi.binary_opening(np.abs(a - b).max(2) > 45, iterations=4), iterations=4)
    label, _ = ndi.label(changed)
    blob = label == np.argmax(np.bincount(label.ravel())[1:]) + 1
    ring = ndi.binary_dilation(blob, iterations=14) & ~ndi.binary_dilation(blob, iterations=5)
    skin = np.median(a[ring], axis=0)
    eye = ndi.binary_opening(blob & (np.linalg.norm(a - skin, axis=2) > 48), iterations=5)
    label, _ = ndi.label(ndi.binary_fill_holes(eye))
    eye = (label == np.argmax(np.bincount(label.ravel())[1:]) + 1).astype(np.uint8)
    hull = np.zeros_like(eye)
    cv2.fillConvexPoly(hull, cv2.convexHull(cv2.findNonZero(eye)), 1)
    return ndi.binary_erosion(hull > 0, iterations=6)


def eye_parts(whole, painted, blink, far_eye, hole, iris_at):
    """-> the dragon with its eye cut open, and what lies in and over it: eyeball, iris, lid, and the far eye's lid"""
    x, y, rx, ry = iris_at
    ys, xs = np.nonzero(hole)
    box = [int(xs.min()) - 8, int(ys.min()) - 8, int(xs.max()) + 9, int(ys.max()) + 9]
    w, h = box[2] - box[0], box[3] - box[1]
    ball = np.zeros((h, w, 4), np.float32)
    ball[..., :3], ball[..., 3] = (253, 252, 250), 255
    shade = np.clip(1 - np.arange(h) / (0.42 * h), 0, 1)[:, None, None] * 0.34
    ball[..., :3] = ball[..., :3] * (1 - shade) + np.array([96, 104, 140]) * shade
    # the iris is the painted one; where the lids hide it, it goes on in the colours of its edge
    rows, columns = np.mgrid[y - ry - 1:y + ry + 2, x - rx - 1:x + rx + 2]
    away = np.hypot((columns - x) / rx, (rows - y) / ry)
    seen = ndi.binary_erosion(hole, iterations=2)[rows, columns] & (away < 1)
    near = ndi.distance_transform_edt(~seen, return_distances=False, return_indices=True)
    iris = np.dstack([painted[rows, columns][tuple(near)], 255 * np.clip((1 - away) * rx / 1.5, 0, 1)])
    # the lid: what the closed eyes changed around this eye, only as wide as the eye with its painted rim: the brow above it stays
    wide_box = [box[0] - 14, box[1] - 14, box[2] + 14, box[3] + 14]
    lid = blink[wide_box[1]:wide_box[3], wide_box[0]:wide_box[2]].copy()
    reach = ndi.distance_transform_edt(~hole)[wide_box[1]:wide_box[3], wide_box[0]:wide_box[2]]
    lid[..., 3] = 255 * np.clip((LID - reach) / 5, 0, 1)
    open_eye = whole.copy()
    open_eye[..., 3] *= 1 - ndi.gaussian_filter(hole.astype(np.float32), 0.8)
    parts = {'ball': (ball, box[:2]), 'iris': (iris.astype(np.float32), [x - rx - 1, y - ry - 1]), 'lid': (lid, wide_box[:2])}
    beside = far_eye.copy()
    beside[:, :box[2] + 14] = beside[:, box[2] + 230:] = False
    beside[:box[1] - 45] = beside[box[3] + 20:] = False
    beside = ndi.binary_dilation(ndi.binary_opening(beside), iterations=5) & ndi.binary_erosion(whole[..., 3] > 250, iterations=2)
    if beside.sum() > 250:
        seen = ndi.binary_erosion(sheets.cut(Image.fromarray(blink[..., :3].astype(np.uint8)))[..., 3] > 250, iterations=3)
        near = ndi.distance_transform_edt(~seen, return_distances=False, return_indices=True)  # the head with closed eyes may be a little narrower
        far = np.dstack([blink[..., :3][tuple(near)], blink[..., 3]])
        far[..., 3] *= ndi.gaussian_filter(beside.astype(np.float32), 1.5)
        parts['farLid'] = (far, [0, 0])
    return open_eye, parts


def read(species):
    """The species' spec with everything filled in that is alike in all of them."""
    spec = json.loads((ROOT / 'scripts/rigs' / f'{species}.json').read_text('utf8'))
    (x, y), foot = spec['neck'], spec.get('foot', 440)
    spec['neck'] = [[610, 610], [(610 + x) / 2, (610 + y) / 2], [x, y]]
    spec['head'] = [[x - 80, y - 170], [x + 30, y - 170], [x + 120, y - 90], [x + 180, y - 60]]
    spec['trunk'] = [[500, 650], [610, 640]]
    spec['legs'] = [[[foot + 10, 690], [foot - 10, 790], [foot, 880]], [[640, 720], [610, 800], [680, 860]]]
    spec['face'] = {'at': [x + 55, y - 110], 'size': [165, 150]}
    return spec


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
    spec = read(species)
    base = Image.open(folder / f'{species}-base.png')
    by_hand = sheets.EYES_BY_HAND.get(species)
    shut = sheets.drawn_eyes(base, by_hand) if by_hand else sheets.closed_eyes(base, Image.open(folder / f'{species}-blink.png'))
    whole = two_legged(sheets.cut(base), spec)
    label, _ = ndi.label(whole[..., 3] > 30)
    whole[..., 3] *= label == np.argmax(np.bincount(label.ravel())[1:]) + 1
    blink = np.dstack([np.asarray(shut.convert('RGB')).astype(np.float32), whole[..., 3]])

    wing = mask_of(spec['wing'], whole.shape[:2])
    # small gaps between wing and body that still show the ground
    rgb = np.asarray(base.convert('RGB')).astype(np.float32)
    ground = np.median(rgb[:12].reshape(-1, 3), axis=0)
    shade = np.clip((rgb @ ground) / (ground @ ground), 0.3, 1.25)[..., None]
    label, count = ndi.label(ndi.binary_opening((np.linalg.norm(rgb - shade * ground, axis=2) < 26 * shade[..., 0]) & (wing > 0)))
    small = 1 + np.flatnonzero(ndi.sum_labels(np.ones_like(label), label, np.arange(1, count + 1)) < 900) if count else []  # what is larger is painted skin
    if spec.get('pinkWing'): small = []  # its own colour comes too close to the ground's; its real gaps are cut out already
    gap = np.isin(label, small)
    feather = whole.copy()
    feather[..., 3] *= wing * (1 - ndi.gaussian_filter(ndi.binary_dilation(gap, iterations=2).astype(np.float32), 0.8))
    label, _ = ndi.label(feather[..., 3] > 30)
    feather[..., 3] *= label == np.argmax(np.bincount(label.ravel())[1:]) + 1
    feather = with_line(feather, spec['wingRoot'])

    arm, arm_joints = arm_of(folder, species, spec, whole)
    own = bool(spec['arm'].get('own'))
    body = without_wing(whole, wing, spec)
    if spec.get('tailBitten'): body = tail_whole(body, wing)
    label, _ = ndi.label(body[..., 3] > 30)
    body[..., 3] *= label == np.argmax(np.bincount(label.ravel())[1:]) + 1  # no crumbs of the wing's outline
    if own: body = skin_and_belly(body, with_shadow(body, arm[..., 3]))
    for spot in spec.get('erase', []): body = skin_over(body, mask_of(spot, wing.shape) > 0.5, lines_too=True)
    hole, iris = eye_outline(base, shut, by_hand, spec.get('eye')), spec['iris']
    changed = np.abs(np.asarray(base.convert('RGB')).astype(np.float32) - np.asarray(shut.convert('RGB')).astype(np.float32)).max(2) > 45
    body, eye = eye_parts(body, whole[..., :3], blink, changed, hole, iris)
    parts = {'wing': (feather, [0, 0]), 'body': (body, [0, 0]), 'arm': (arm, [0, 0]), **eye}

    # cut every part to its content, scale it and lay them side by side in one picture
    places, pieces = {}, []
    for name, (picture, at) in parts.items():
        ys, xs = np.nonzero(picture[..., 3] > 4)
        y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
        piece = picture[y0:y1, x0:x1]
        pieces.append((name, sheets.shrink(piece, SCALE), piece[..., 3], [int(x0 + at[0]), int(y0 + at[1])], piece.shape[:2]))
    pieces.sort(key=lambda p: -p[1].shape[0])
    wide, x, y, row = 760, 0, 0, 0
    for name, small, *_ in pieces:
        if x + small.shape[1] + 4 > wide: x, y, row = 0, y + row + 4, 0
        places[name] = [x, y, small.shape[1], small.shape[0]]
        x, row = x + small.shape[1] + 4, max(row, small.shape[0])
    sheet = np.zeros((y + row, max(x0 + w for x0, _, w, _ in places.values()), 4), np.float32)
    data = {}
    bones = [spec['trunk'], *spec['legs'], *[list(p) for p in zip(spec['neck'], spec['neck'][1:])], spec['head'], *[list(p) for p in zip(spec['tail'], spec['tail'][1:])]]
    bones[-1] = [spec['tail'][-2], *spec['tip']]
    for name, small, alpha, at, size in pieces:
        u, v, w, h = places[name]
        sheet[v:v + h, u:u + w] = small
        lines = {'body': bones, 'arm': [list(p) for p in zip(arm_joints, arm_joints[1:])]}.get(name)
        points, triangles, follow = net(alpha, at, lines) if name in ('body', 'arm', 'wing') else ([], [], None)
        data[name] = {'from': [u, v, w, h], 'at': at, 'size': [size[1], size[0]], **({'points': points, 'triangles': triangles} if points else {}), **({'follow': follow} if follow else {})}
    ys, xs = np.nonzero(whole[..., 3] > 60)
    rig = {'size': [sheet.shape[1], sheet.shape[0]], 'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'parts': data,
           'legs': len(spec['legs']), 'joints': {'legs': [[line[0], line[-1]] for line in spec['legs']], 'neck': spec['neck'], 'tail': spec['tail'], 'arm': arm_joints, **spec['shoulders'],
           'wing': spec['wingRoot'], 'farWing': [34, -10]}, 'arm': turns_of(arm_joints, own), 'face': spec['face'], 'eye': {'at': iris[:2], 'size': iris[2:]}}
    out = ROOT / 'public/art/dragons/rig'
    out.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(sheet, 0, 255).round().astype(np.uint8), 'RGBA').save(out / f'{species}.webp', quality=86, alpha_quality=92, method=6)
    (out / f'{species}.json').write_text(json.dumps(rig, separators=(',', ':')), 'utf8')
    return species, sheet.shape, len(data['body']['points']), (out / f'{species}.webp').stat().st_size // 1024, (out / f'{species}.json').stat().st_size // 1024


if __name__ == '__main__':
    with Pool(6) as pool:
        for species, shape, points, picture, numbers in pool.imap(bake, [(Path(sys.argv[1]), name) for name in sys.argv[2:] or sorted(p.stem for p in (ROOT / 'scripts/rigs').glob('*.json'))]):
            print(species, shape[:2], points, 'points', picture, 'kB picture', numbers, 'kB numbers')
