"""Gives a painted place its depth: cuts it into what stands near and what lies behind, both with their distances (src/scene3d/relief.js hangs them up).

  <python with torch and transformers> -X utf8 scripts/cut-places.py <folder> [place ...] [--cpu]

<folder> has the depth model in depth-anything-v2-small/ (Depth Anything V2 Small, Apache-2.0, huggingface.co/depth-anything/Depth-Anything-V2-Small-hf)
and out/<place>-behind.png: the same painting without the near things, painted by FLUX.2 klein 4B on our own computer;
out/<place>-bare.png for places with `stands`: that picture without what stands about on its ground (tufts, flowers, shards), so each of them
stands up from the ground where its foot is, and covers the feet of who stands behind it.
<place>-wide is the same place for tablets and desktops: out/<place>-wide.png goes on to both sides of the painting (painted by the same model), as
high as it and with it in the middle, and out/<place>-wide-behind.png is that without the near things (not needed where WIDE says OPEN: one body, nothing cut out).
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
# own: what the near things leave open stays the painting's own ('light': and what is behind them takes on its light); below: what lies behind is a valley far below, so much nearer it looks than it is;
# upright: what is narrower than this share of the width of an upright painting stands upright, all of it at one distance;
# bare: nothing near is in it, the painting is out/<place>.png; horizon: where the lines of the painting say it is (the model only knows distances up to a constant)
# gentle: heaps of stones on its ground are slopes to walk over, not steps;
# drawn: so much of the way the trunks and what is between them come together (one body, nothing cut out);
# way: between these columns (shares as for floor) the dragon comes and goes, what is painted there (a fountain) stands at the far end of it;
# clear: nothing near stands on its ground, it came out in shards (heads of flowers without stems);
# stands: small things stand about on the ground; what is so many times wider than high lies on it, and feet stand on that
HILL = dict(floor=(0.2, 0.7), below=4)
PLACES = {
    'forest': dict(floor=(0.42, 0.66)), 'water': dict(floor=(0.4, 0.95), stands=1.8), 'ice': dict(floor=(0.35, 0.65), stands=2.6), 'fire': dict(floor=(0.35, 0.65)),
    'desert': dict(floor=(0.4, 0.9)), 'mountain': dict(floor=(0.2, 0.8), stands=2.6, clear=True), 'meadow': dict(floor=(0.3, 0.6), stands=2.6), 'town': dict(floor=(0.2, 0.8)),
    'nests': dict(art='world-nests', floor=(0.42, 0.6), own='light'), 'library': dict(bare=True, floor=(0.35, 0.65), horizon=0.6, drawn=0.75),
    **{f'cave-{kind}': dict(art=f'cave-{kind}', floor=(0.42, 0.6), own='light') for kind in ('fire', 'ice', 'water', 'desert', 'mountain', 'forest')},
    'cave-pantry': dict(art='cave-pantry', bare=True, floor=(0.35, 0.65), horizon=0.53, drawn=0.75), 'cave-play': dict(art='cave-play', bare=True, floor=(0.35, 0.65), horizon=0.51, gentle=30, drawn=0.8),
    # the ways to the market (src/station/ways.js): each shape of window has a painting of its own
    'ways': dict(art='ways', bare=True, floor=(0.3, 0.6), drawn=0.75, gentle=30), 'ways-wide': dict(art='ways', bare=True, floor=(0.4, 0.56), drawn=0.75, gentle=30),
    'start': dict(art='start', **HILL), 'start-dusk': dict(art='start-dusk', **HILL), 'start-night': dict(art='start-night', **HILL),
}
# the same places, wide
OPEN = dict(stands=None, bare=True, matched=True)  # matched: the model had made it lighter, it takes on the colours of the upright one
WIDE = {
    'water-wide': dict(stands=None, upright=1), 'ice-wide': dict(stands=None, own=True), 'forest-wide': dict(OPEN, gentle=30, drawn=0.75),
    'meadow-wide': OPEN, 'mountain-wide': OPEN, 'desert-wide': OPEN, 'fire-wide': OPEN, 'town-wide': dict(OPEN, way=(0.32, 0.82)),
    'library-wide': dict(bare=True), 'cave-pantry-wide': OPEN, 'cave-play-wide': OPEN,
}
CARD = 'cpu' if '--cpu' in sys.argv else 'cuda'  # the graphics card may be painting something else
COLUMNS, ROWS = 48, 84  # knots of the net over an upright painting; a wide one has more columns
UPRIGHT = COLUMNS / ROWS
TONED = 40     # px: so far the painting's light reaches into the part painted anew
NARROW = 0.3   # `upright` where a place does not say it
GOES_ON = 110  # px: so far the painted ground goes on under what stands on it
SMOOTH = 14    # px: over this much the near things' own distances are evened out; a blade of grass would else be torn into steps
STANDS_OUT = 0.05  # so much nearer than what is behind it belongs to the near things, where it is painted differently;
HEAP = 0.18     # what stands out of the ground less than this is a low heap (`gentle`)
SPECK = 200      # px: a smaller hole in what stands near is none
AT_FOOT = (0.07, 0.12)  # so little nearer than what is behind it: there it stands on it; and from here on it is well before it
END = 0.085      # nearness where a cleared way ends, farther than a dragon runs off
AROUND = 60      # px: `drawn` looks so far around
CLEARLY = 0.2      # so much nearer even where both have the same colour
GONE = 34       # so different from the bare picture: something stands or lies there
SMALL = (90, 0.3) # what stands about on the ground: px it has at least; what is a larger share of the width has its foot column by column
LEAST = 1500   # px: smaller is no thing of its own
TWIG = 15      # px: thinner does not join two things
ONE = 0.8      # what is narrower is one thing with one foot, not a cave around it all
FOOT = (0.12, 0.98) # the ground is so near at least, and the foot so high above the lower edge, that a thing stands where its foot is
LONG = 1036    # longer side of what the model is shown
MEAN, STD = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])


def of(place):
    """What is known about a place; a wide painting has the upright one in its middle."""
    if place not in WIDE: return PLACES[place]
    return {**PLACES[place.removesuffix('-wide')], **WIDE[place]}
def art_of(place): return PLACES[place].get('art', f'encounter-{place}')
def square(size): return np.ones((size, size), np.uint8)


def nearness(model, picture):
    """How near every pixel is, 1 / distance up to a factor. Looked at twice, once as in a mirror."""
    w, h = picture.size
    size = [max(14, round(side * LONG / max(w, h) / 14) * 14) for side in (w, h)]

    def seen(one):
        values = (np.asarray(one.resize(size, Image.BICUBIC), np.float32) / 255 - MEAN) / STD
        with torch.no_grad(): found = model(pixel_values=torch.from_numpy(values).float().permute(2, 0, 1)[None].to(model.device)).predicted_depth[None]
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
    from_, to = [round((share - 0.5) * UPRIGHT * h + w / 2) for share in columns]
    middle, rows = np.median(near[:, from_:to], 1), np.arange(h) / h
    use = (middle > 0.22) & (middle < 0.97) & (rows > 0.45)
    for _ in range(4):
        slope, start = np.polyfit(rows[use], middle[use], 1)
        use &= np.abs(slope * rows + start - middle) < 0.05
    return -start / slope, slope


def things_of(core):
    """Every thing in a mask. Two that only touch with a twig are two: each pixel belongs to the nearest thick part."""
    count, label, stats, _ = cv2.connectedComponentsWithStats(core)
    for i in range(1, count):
        if stats[i, cv2.CC_STAT_AREA] <= LEAST: continue
        one = label == i
        parts, thick, sizes, _ = cv2.connectedComponentsWithStats(cv2.erode(one.astype(np.uint8), square(TWIG)))
        thick[np.isin(thick, [n for n in range(1, parts) if sizes[n, cv2.CC_STAT_AREA] < 4 * LEAST])] = 0
        names = np.unique(thick[thick > 0])
        if len(names) < 2:
            yield one
            continue
        nearest = spread(thick.astype(np.float32), thick > 0)
        for name in names: yield one & (nearest == name)


def near_things(painting, near, behind, differs, floor, narrow):
    """-> how solid the near layer is, and its nearness where narrow things stand upright: not nearer than the ground at their foot"""
    core = cv2.morphologyEx((((near - behind > STANDS_OUT) & (differs > 8)) | (near - behind > CLEARLY)).astype(np.uint8), cv2.MORPH_CLOSE, square(9))
    keep, near = np.zeros(core.shape, bool), near.copy()
    for one in things_of(core):
        keep |= one
        rows, columns = np.flatnonzero(one.any(1)), np.flatnonzero(one.any(0))
        wide, foot, here = (columns[-1] - columns[0] + 1) / (UPRIGHT * core.shape[0]), rows[-1] + 1, cv2.dilate(one.astype(np.uint8), square(9)) > 0
        if wide < narrow: near[here] = np.median(near[one])
        if wide < ONE and foot < FOOT[1] * len(floor) and floor[foot, 0] > FOOT[0]: near[here] = np.minimum(near[here], floor[foot, 0])
    count, label, stats, _ = cv2.connectedComponentsWithStats((~keep).astype(np.uint8))
    keep |= np.isin(label, [i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] < 60])  # specks
    edge = cv2.ximgproc.guidedFilter(painting.astype(np.uint8), keep.astype(np.float32), 6, 40.0)
    return np.clip((edge - 0.35) / 0.4, 0, 1) * cv2.dilate(keep.astype(np.uint8), square(5)), near


def flattened(near, horizon, slope, gentle=0):
    """What lies almost in the floor lies in it: feet stand on it, and other pieces of floor meet it. gentle: low heaps on it become slopes, over so many px"""
    floor = slope * (np.arange(near.shape[0])[:, None] / near.shape[0] - horizon)
    off = near - floor
    if gentle:
        low = np.clip((HEAP - np.abs(off)) / (HEAP / 3), 0, 1) * (floor > 0.05)
        off = off + (evened(off, low > 0, gentle) - off) * low
        near = floor + off
    return np.where(floor > 0.05, floor + off * np.clip((np.abs(off) - 0.03) / 0.04, 0, 1), near)


def cleared(near, horizon, slope, columns):
    """The floor goes on between these columns as far as END, and what is painted there stands behind it."""
    h, w = near.shape
    from_, to = [(share - 0.5) * UPRIGHT * h + w / 2 for share in columns]
    much = np.clip(np.minimum(np.arange(w) - from_, to - np.arange(w)) / GOES_ON + 1, 0, 1)
    floor = slope * (np.arange(h)[:, None] / h - horizon)
    return near + (np.where(floor > END, floor, np.minimum(near, END)) - near) * much


def drawn_in(near, horizon, slope, much):
    """What stands and what is seen between it lie nearer to each other: no long pull at the edge of a trunk that is one body with the wood behind it."""
    floor = slope * (np.arange(near.shape[0])[:, None] / near.shape[0] - horizon)
    stands = np.where(floor > END, np.clip((np.abs(near - floor) - 0.03) / 0.1, 0, 1), 1)
    near = np.maximum(near, END).astype(np.float32)
    return near + (cv2.GaussianBlur(near, (0, 0), AROUND) - near) * much * cv2.GaussianBlur(stands.astype(np.float32), (0, 0), SMOOTH) * (stands > 0)


def evened(values, known, over=SMOOTH):
    """Blurred inside its own edge only."""
    share = cv2.GaussianBlur(known.astype(np.float32), (0, 0), over)
    return np.where(share > 0.01, cv2.GaussianBlur(np.where(known, values, 0).astype(np.float32), (0, 0), over) / np.maximum(share, 0.01), values)


def toned(plate, painting, gone):
    """The plate in the light of the painting: as much brighter or darker, colour by colour, as the painting is around there."""
    seen = (1 - gone)[..., None].astype(np.float32)
    near_by = lambda picture: cv2.GaussianBlur(picture * seen, (0, 0), TONED) + 0.02 * cv2.GaussianBlur(picture, (0, 0), 4 * TONED)
    return (plate * np.clip(near_by(painting) / np.maximum(near_by(plate), 1e-3), 0.6, 1.6)).clip(0, 255)


def going_on(plate, painting, gone, floor):
    """The plate; where it is ground, the colours of the painting's open ground go on into it for a while."""
    open_ = ((gone < 0.02) & (floor > 0)).astype(np.float32)
    share = cv2.GaussianBlur(open_, (0, 0), SMOOTH)
    there = np.where(share[..., None] > 0.02, cv2.GaussianBlur(painting * open_[..., None], (0, 0), SMOOTH) / np.maximum(share, 0.02)[..., None], 0)
    known = share > 0.02
    colour = cv2.GaussianBlur(np.dstack([spread(there[..., i].astype(np.float32), known) for i in range(3)]), (0, 0), SMOOTH)
    far = cv2.distanceTransform((open_ == 0).astype(np.uint8), cv2.DIST_L2, 5)
    much = np.clip(1 - far / GOES_ON, 0, 1) ** 0.5 * np.clip(floor / 0.04, 0, 1)
    return plate * (1 - much[..., None]) + colour * much[..., None]


def standing(plate, bare, floor, flat):
    """What stands about on the ground, by what is gone in the bare picture. -> how solid it is, and its nearness: that of the ground at its foot"""
    h, w = floor.shape
    gone = (cv2.GaussianBlur(np.abs(plate - bare).max(2), (0, 0), 1) > GONE).astype(np.uint8)
    count, label, stats, _ = cv2.connectedComponentsWithStats(gone)
    keep, near = np.zeros((h, w), bool), np.zeros((h, w), np.float32)
    for i in range(1, count):
        _, top, wide, high, area = stats[i]
        foot = min(h - 1, top + high - 1)
        if area < SMALL[0] or wide > flat * high or floor[foot, 0] < 0.12: continue
        one = label == i
        feet = np.full(w, floor[foot, 0], np.float32)
        if wide > SMALL[1] * UPRIGHT * h:
            columns = np.flatnonzero(one.any(0))
            feet = np.interp(np.arange(w), columns, cv2.GaussianBlur(floor[h - 1 - one[::-1][:, columns].argmax(0), 0].astype(np.float32)[None], (0, 0), SMOOTH)[0])
        keep |= one
        near[one] = np.repeat(feet[None], h, 0)[one]
    solid = cv2.ximgproc.guidedFilter(plate.astype(np.uint8), keep.astype(np.float32), 4, 40.0)
    return np.clip((solid - 0.35) / 0.4, 0, 1) * cv2.dilate(keep.astype(np.uint8), square(5)), near, keep


def spread(values, known):
    """Beyond its own edge a layer goes on at the distance of the edge."""
    _, label = cv2.distanceTransformWithLabels((~known).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    table = np.zeros(label.max() + 1, np.float32)
    table[label[known]] = values[known]
    return table[label]


def columns_of(values): return round(ROWS * values.shape[1] / values.shape[0])


def knots(values):
    h, w = values.shape
    return values[np.ix_(np.round(np.linspace(0, h - 1, ROWS + 1)).astype(int), np.round(np.linspace(0, w - 1, columns_of(values) + 1)).astype(int))]


def packed(near, there=1):
    smooth = knots(cv2.GaussianBlur(near.astype(np.float32), (0, 0), 3))
    return base64.b64encode((np.round(np.clip(smooth, 1 / 255, 1) * 255) * there).astype(np.uint8).tobytes()).decode()


def calmed(place, picture):
    """What scripts/ground-colours.py did to the painting is done to the part behind, too."""
    sys.path.insert(0, str(HERE))  # it looks for its own parts beside it
    spec = importlib.util.spec_from_file_location('ground_colours', HERE / 'ground-colours.py')
    ground = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ground)
    how = ground.PICTURES.get(art_of(place)) if place in PLACES else None  # a wide one goes on from the calm painting
    return ground.calmer(picture, **how).convert('RGB') if how else picture


def matched(wide, upright):
    """The wide painting in the colours of the upright one, which is its middle: each colour as much lighter or darker as it is there."""
    small = (upright.width // 8, upright.height // 8)  # the model shifts things a little: compared coarsely
    left = (wide.width - upright.width) // 2
    have, want = [np.asarray(one.convert('RGB').resize(small, Image.BOX), np.float32) for one in (wide.crop((left, 0, left + upright.width, upright.height)), upright)]
    values = np.asarray(wide, np.float32)
    return Image.fromarray(np.dstack([np.polyval(np.polyfit(have[..., i].ravel(), want[..., i].ravel(), 1), values[..., i]) for i in range(3)]).clip(0, 255).astype(np.uint8))


def cut(model, folder, place):
    about = of(place)
    picture = Image.open(folder / 'out' / f'{place}.png' if place in WIDE or about.get('bare') else ART / f'{art_of(place)}.webp').convert('RGB')
    if about.get('matched'): picture = matched(picture, Image.open(ART / f"{art_of(place.removesuffix('-wide'))}.webp"))
    plate = picture if about.get('bare') else calmed(place, Image.open(folder / 'out' / f'{place}-behind.png').convert('RGB').resize(picture.size))
    painting = np.asarray(picture, np.float32)
    plate = painting if about.get('bare') else laid_over(painting, np.asarray(plate, np.float32))
    near = nearness(model, picture)
    behind = near if about.get('bare') else nearness(model, Image.fromarray(plate.astype(np.uint8)))
    top = np.percentile(near, 99.8)
    near, behind = near / top, behind / top
    differs = cv2.GaussianBlur(np.abs(painting - plate).mean(2), (0, 0), 3)
    if plate is not painting: behind = np.polyval(np.polyfit(*(one[differs < 9].astype(np.float64) for one in (behind, near)), 1), behind)  # both by the same measure; in 32 bits the fit of so many goes wrong
    horizon, slope = floor_of(near, about['floor'])
    if 'horizon' in about:
        more = slope * (horizon - about['horizon'])
        near, behind, slope, horizon = (near + more) / (1 + more), (behind + more) / (1 + more), slope / (1 + more), about['horizon']
    behind = behind / about.get('below', 1)
    ground = slope * (np.repeat(np.arange(plate.shape[0])[:, None], plate.shape[1], 1) / plate.shape[0] - horizon)
    solid, near = near_things(painting, near, behind, differs, ground, about.get('upright', NARROW))
    count, label, stats, _ = cv2.connectedComponentsWithStats((solid < 0.98).astype(np.uint8))
    solid[np.isin(label, [i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] < SPECK])] = 1
    if about.get('clear'): solid = solid * (ground < 0)
    sure = cv2.erode((solid > 0.6).astype(np.uint8), square(3)) > 0
    near = evened(near, sure)
    if about.get('stands'):
        bare = folder / 'out' / f'{place}-bare.png'
        empty = laid_over(plate, np.asarray(calmed(place, Image.open(bare).convert('RGB').resize(picture.size)), np.float32))
        small, foot, own = standing(plate, empty, ground, about['stands'])
        own &= solid < 0.3  # before it stands something nearer
        if not about.get('clear'):
            near[own], solid = foot[own], np.maximum(solid, small * (solid < 0.3))
            sure |= own
        away = cv2.GaussianBlur(cv2.dilate(own.astype(np.uint8), square(9)).astype(np.float32), (0, 0), 2)
        plate = plate * (1 - away[..., None]) + toned(empty, plate, away) * away[..., None]
        print(place, 'small things:', cv2.connectedComponents(own.astype(np.uint8))[0] - 1)
    near = spread(near, sure)
    if about.get('own'):
        gone = cv2.GaussianBlur(cv2.dilate((solid > 0.02).astype(np.uint8), square(9)).astype(np.float32), (0, 0), 3)
        # where a thing stands on the ground both are equally far away: there the painting stays under its soft edge, else a pale line shows
        apart = cv2.GaussianBlur(np.clip((near - behind - AT_FOOT[0]) / (AT_FOOT[1] - AT_FOOT[0]), 0, 1).astype(np.float32), (0, 0), 3)
        gone = gone * apart
        plate = painting * (1 - gone[..., None]) + (toned(plate, painting, gone) if about['own'] == 'light' else going_on(plate, painting, gone, ground)) * gone[..., None]
    if 'below' not in about: behind = flattened(behind, horizon, slope, about.get('gentle', 0))
    if 'drawn' in about: behind = drawn_in(behind, horizon, slope, about['drawn'])
    if 'way' in about: behind = cleared(behind, horizon, slope, about['way'])
    there = knots(cv2.dilate((solid > 0.02).astype(np.uint8), square(2 * round(1.4 * near.shape[0] / ROWS) + 1)))  # farther than a cell of the net, else a corner without a distance pulls a twig into a long line
    front = np.dstack([painting, solid * 255]).astype(np.uint8)
    front[front[..., 3] == 0] = 0  # what is not seen needs no room
    out = ART / 'deep'
    out.mkdir(exist_ok=True)
    bare = not front[..., 3].any()  # nothing stands near in it: the game loads no layer for that
    if bare: (out / f'{place}-near.webp').unlink(missing_ok=True)
    else: Image.fromarray(front).save(out / f'{place}-near.webp', quality=80, method=6)
    Image.fromarray(plate.astype(np.uint8)).save(out / f'{place}-behind.webp', quality=80, method=6)
    (out / f'{place}.json').write_text(json.dumps({'horizon': round(float(horizon), 4), 'slope': round(float(slope), 4), 'columns': columns_of(near), 'rows': ROWS, 'near': None if bare else packed(near, there), 'behind': packed(behind)}))
    print(place, 'horizon', round(float(horizon), 3), 'slope', round(float(slope), 3))


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    model = AutoModelForDepthEstimation.from_pretrained(folder / 'depth-anything-v2-small', local_files_only=True).to(CARD).eval()
    for place in [one for one in sys.argv[2:] if one != '--cpu'] or [*PLACES, *WIDE]: cut(model, folder, place)
