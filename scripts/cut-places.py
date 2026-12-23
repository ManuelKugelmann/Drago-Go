"""Gives a painted place its depth: cuts it into what stands near and what lies behind, both with their distances (src/scene3d/relief.js hangs them up).

  <python with torch and transformers> -X utf8 scripts/cut-places.py <folder> [place ...]

<folder> has the depth model in depth-anything-v2-small/ (Depth Anything V2 Small, Apache-2.0, huggingface.co/depth-anything/Depth-Anything-V2-Small-hf)
and out/<place>-behind.png: the same painting without the near things, painted by FLUX.2 klein 4B on our own computer.
Writes public/art/deep/<place>-near.webp, <place>-behind.webp and <place>.json { horizon, slope, columns, rows, near, behind }:
nearness (1 / distance) for every knot of a net over the painting, a byte each in base64; 0 in `near`: nothing there.
"""
import base64, importlib.util, json, sys
from pathlib import Path
import cv2, numpy as np, torch
from PIL import Image
from transformers import AutoModelForDepthEstimation

ART, HERE = Path(__file__).parent.parent / 'public' / 'art', Path(__file__).parent
# floor: between which columns (shares of the width) the floor lies open; art: the painting, where it is not encounter-<place>;
# covered: the floor can only be seen once the near things are gone; own: what the near things leave open stays the painting's own; below: what lies behind is a valley far below, so much nearer it looks than it is
HILL = dict(floor=(0.2, 0.7), below=4)
PLACES = {
    'forest': dict(floor=(0.42, 0.66)), 'water': dict(floor=(0.4, 0.95)), 'ice': dict(floor=(0.35, 0.65)), 'fire': dict(floor=(0.35, 0.65)),
    'desert': dict(floor=(0.4, 0.9)), 'mountain': dict(floor=(0.2, 0.8)), 'meadow': dict(floor=(0.3, 0.6)), 'town': dict(floor=(0.2, 0.8)),
    'nests': dict(art='world-nests', floor=(0.44, 0.58), own=True), 'book': dict(art='book', floor=(0.35, 0.65), covered=True),
    'start': dict(art='start', **HILL), 'start-dusk': dict(art='start-dusk', **HILL), 'start-night': dict(art='start-night', **HILL),
}
COLUMNS, ROWS = 48, 84
TONED = 40     # px: so far the painting's light reaches into the part painted anew
NARROW = 0.3   # of the width: what is narrower stands upright, all of it at one distance
SMOOTH = 14    # px: over this much the near things' own distances are evened out; a blade of grass would else be torn into steps
STANDS_OUT = 0.05  # so much nearer than what is behind it belongs to the near things, where it is painted differently;
CLEARLY = 0.2      # so much nearer even where both have the same colour
LONG = 1036    # longer side of what the model is shown
MEAN, STD = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])


def art_of(place): return PLACES[place].get('art', f'encounter-{place}')
def square(size): return np.ones((size, size), np.uint8)


def nearness(model, picture):
    """How near every pixel is, 1 / distance up to a factor. Looked at twice, once as in a mirror."""
    w, h = picture.size
    size = [max(14, round(side * LONG / max(w, h) / 14) * 14) for side in (w, h)]

    def seen(one):
        values = (np.asarray(one.resize(size, Image.BICUBIC), np.float32) / 255 - MEAN) / STD
        with torch.no_grad(): found = model(pixel_values=torch.from_numpy(values).float().permute(2, 0, 1)[None].cuda()).predicted_depth[None]
        return torch.nn.functional.interpolate(found, (h, w), mode='bicubic', align_corners=False)[0, 0].cpu().numpy()
    return (seen(picture) + seen(picture.transpose(Image.FLIP_LEFT_RIGHT))[:, ::-1]) / 2


def laid_over(painting, plate):
    """The painting model shifts a picture by a part of a pixel: puts it back."""
    gray = lambda x: cv2.cvtColor(x.astype(np.uint8), cv2.COLOR_RGB2GRAY)
    same = (cv2.GaussianBlur(np.abs(painting - plate).mean(2), (0, 0), 6) < 12).astype(np.uint8) * 255
    try: _, move = cv2.findTransformECC(gray(painting), gray(plate), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 60, 1e-5), same, 5)
    except cv2.error: return plate  # too little is the same: stays as it is
    h, w = plate.shape[:2]
    return cv2.warpAffine(plate, move, (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE).clip(0, 255)


def floor_of(near, columns):
    """On a flat floor nearness grows evenly with the row. -> the row where it is 0 (the horizon) and how fast it grows."""
    h, w = near.shape
    middle, rows = np.median(near[:, int(columns[0] * w):int(columns[1] * w)], 1), np.arange(h) / h
    use = (middle > 0.22) & (middle < 0.97) & (rows > 0.45)
    for _ in range(4):
        slope, start = np.polyfit(rows[use], middle[use], 1)
        use &= np.abs(slope * rows + start - middle) < 0.05
    return -start / slope, slope


def near_things(painting, near, behind, differs):
    """-> how solid the near layer is, and its nearness where narrow things stand upright"""
    core = cv2.morphologyEx((((near - behind > STANDS_OUT) & (differs > 8)) | (near - behind > CLEARLY)).astype(np.uint8), cv2.MORPH_CLOSE, square(9))
    count, label, stats, _ = cv2.connectedComponentsWithStats(core)
    keep, near = np.zeros(core.shape, bool), near.copy()
    for i in range(1, count):
        if stats[i, cv2.CC_STAT_AREA] <= 1500: continue
        one = label == i
        keep |= one
        if stats[i, cv2.CC_STAT_WIDTH] < NARROW * core.shape[1]: near[cv2.dilate(one.astype(np.uint8), square(9)) > 0] = np.median(near[one])
    count, label, stats, _ = cv2.connectedComponentsWithStats((~keep).astype(np.uint8))
    keep |= np.isin(label, [i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] < 60])  # specks
    edge = cv2.ximgproc.guidedFilter(painting.astype(np.uint8), keep.astype(np.float32), 6, 40.0)
    return np.clip((edge - 0.35) / 0.4, 0, 1) * cv2.dilate(keep.astype(np.uint8), square(5)), near


def flattened(near, horizon, slope):
    """What lies almost in the floor lies in it: feet stand on it, and other pieces of floor meet it."""
    floor = slope * (np.arange(near.shape[0])[:, None] / near.shape[0] - horizon)
    off = near - floor
    return np.where(floor > 0.05, floor + off * np.clip((np.abs(off) - 0.03) / 0.04, 0, 1), near)


def evened(values, known):
    """Blurred inside its own edge only."""
    share = cv2.GaussianBlur(known.astype(np.float32), (0, 0), SMOOTH)
    return np.where(share > 0.01, cv2.GaussianBlur(np.where(known, values, 0).astype(np.float32), (0, 0), SMOOTH) / np.maximum(share, 0.01), values)


def toned(plate, painting, gone):
    """The plate in the light of the painting: as much brighter or darker, colour by colour, as the painting is around there."""
    seen = (1 - gone)[..., None].astype(np.float32)
    near_by = lambda picture: cv2.GaussianBlur(picture * seen, (0, 0), TONED) + 0.02 * cv2.GaussianBlur(picture, (0, 0), 4 * TONED)
    return (plate * np.clip(near_by(painting) / np.maximum(near_by(plate), 1e-3), 0.6, 1.6)).clip(0, 255)


def spread(values, known):
    """Beyond its own edge a layer goes on at the distance of the edge."""
    _, label = cv2.distanceTransformWithLabels((~known).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    table = np.zeros(label.max() + 1, np.float32)
    table[label[known]] = values[known]
    return table[label]


def knots(values):
    h, w = values.shape
    return values[np.ix_(np.round(np.linspace(0, h - 1, ROWS + 1)).astype(int), np.round(np.linspace(0, w - 1, COLUMNS + 1)).astype(int))]


def packed(near, there=1):
    smooth = knots(cv2.GaussianBlur(near.astype(np.float32), (0, 0), 3))
    return base64.b64encode((np.round(np.clip(smooth, 1 / 255, 1) * 255) * there).astype(np.uint8).tobytes()).decode()


def calmed(place, picture):
    """What scripts/ground-colours.py did to the painting is done to the part behind, too."""
    spec = importlib.util.spec_from_file_location('ground_colours', HERE / 'ground-colours.py')
    ground = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ground)
    how = ground.PICTURES.get(art_of(place))
    return ground.calmer(picture, **how).convert('RGB') if how else picture


def cut(model, folder, place):
    picture = Image.open(ART / f'{art_of(place)}.webp').convert('RGB')
    plate = calmed(place, Image.open(folder / 'out' / f'{place}-behind.png').convert('RGB').resize(picture.size))
    painting = np.asarray(picture, np.float32)
    plate = laid_over(painting, np.asarray(plate, np.float32))
    near, behind = nearness(model, picture), nearness(model, Image.fromarray(plate.astype(np.uint8)))
    top = np.percentile(near, 99.8)
    near, behind = near / top, behind / top
    differs = cv2.GaussianBlur(np.abs(painting - plate).mean(2), (0, 0), 3)
    behind = np.polyval(np.polyfit(behind[differs < 9], near[differs < 9], 1), behind)  # both by the same measure
    horizon, slope = floor_of(behind if PLACES[place].get('covered') else near, PLACES[place]['floor'])
    behind = behind / PLACES[place].get('below', 1)
    solid, near = near_things(painting, near, behind, differs)
    sure = cv2.erode((solid > 0.6).astype(np.uint8), square(3)) > 0
    near = spread(evened(near, sure), sure)
    if PLACES[place].get('own'):
        gone = cv2.GaussianBlur(cv2.dilate((solid > 0.02).astype(np.uint8), square(9)).astype(np.float32), (0, 0), 3)
        plate = painting * (1 - gone[..., None]) + toned(plate, painting, gone) * gone[..., None]
    if 'below' not in PLACES[place]: behind = flattened(behind, horizon, slope)
    there = knots(cv2.dilate((solid > 0.02).astype(np.uint8), square(29)))
    front = np.dstack([painting, solid * 255]).astype(np.uint8)
    front[front[..., 3] == 0] = 0  # what is not seen needs no room
    out = ART / 'deep'
    out.mkdir(exist_ok=True)
    Image.fromarray(front).save(out / f'{place}-near.webp', quality=80, method=6)
    Image.fromarray(plate.astype(np.uint8)).save(out / f'{place}-behind.webp', quality=80, method=6)
    (out / f'{place}.json').write_text(json.dumps({'horizon': round(float(horizon), 4), 'slope': round(float(slope), 4), 'columns': COLUMNS, 'rows': ROWS, 'near': packed(near, there), 'behind': packed(behind)}))
    print(place, 'horizon', round(float(horizon), 3), 'slope', round(float(slope), 3))


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    model = AutoModelForDepthEstimation.from_pretrained(folder / 'depth-anything-v2-small', local_files_only=True).cuda().eval()
    for place in sys.argv[2:] or PLACES: cut(model, folder, place)
