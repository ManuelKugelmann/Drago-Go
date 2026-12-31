"""The joints between the three paintings of the main cavern go in steps instead of one pier from top to bottom: a hanging rock ends, the wall runs through behind it with a ledge that crosses the joint,
and only below that the pier begins again, set aside; where a straight groove was left between pier and wall, ledges go over it.

  python scripts/stagger-joints.py prep <folder> <side>          keeps the paintings and the relief as they are in <folder>, writes the guides and jobs-<side>.json: { out, prompt, seed, images }
  python scripts/stagger-joints.py again <folder> <side> <seeds> a second time over the rims of the steps and what lies there twice (`twice`): jobs-<side>.json for out-<side>-<n>-1<seed>.png
  python scripts/stagger-joints.py out <folder> <side> <seeds>   lays the painted tiles <folder>/out-<side>-<n>-<seed>.png in, one seed for every step, and gives the relief there the depth of the new rock; seeds: 1,2+1 takes the
                                                                 upper half of the second step from seed 2 and the lower one from seed 1

Painted with FLUX.2 klein 4B (Apache 2.0) on our own computer, after join-wings.py. Afterwards: spill-sills.py, lay-floors.py, light-heaps.py, glimpse.py, shape-hollow.py.
"""
import base64, json, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent; DEEP = ROOT / 'public/art/deep'
U, T = 2400, 1024  # px of a painting's height; the size of a tile
WINGS = {'home-left': 0, 'home-right': 4800 - 1255}; MIDDLE = 1200  # where the paintings begin in the whole wall, px; the middle one lies over the wings
# A step: what is painted anew (corners, px in the whole wall), out of what the guide is made: pieces of the rock near by laid over it, [from box, to left, to top];
# without pieces what is there is only blurred, so that the painter finds new edges. ledge: the relief there takes the depth of the wall to both sides, and from this height on that of the ledge so many px
# farther right; without it it keeps its own. twice: what the piece brought along and would be seen twice. shade: from here to there the rock comes out of the shade of what hangs over it.
STEPS = {'right': [
    dict(corners=[(3488, 560), (3530, 500), (3610, 525), (3690, 490), (3790, 520), (3830, 610), (3790, 700), (3812, 830), (3772, 900), (3790, 1075), (3500, 1075), (3478, 940), (3520, 800), (3485, 690)],
         pieces=[[(3905, 235, 4245, 700), 3480, 500], [(3772, 967, 4076, 1082), 3496, 962]], ledge=(945, 276),
         prompt='Finish this hand-painted picture of the wall inside a large cave. In its middle rough pieces of rock are stuck in with visible borders: make them one natural rock face with all that lies '
                'around, bulging and hollow, with overlapping slabs, clefts and a few cushions of moss, so that nobody sees a border. On the right it is blue-grey as the wall there, to the left it slowly turns into '
                'warm grey. Over it hangs a broad rock with moss and roots that ends there. No smooth plaster, no rectangle, no straight vertical line. At its lower edge one broad flat ledge of stone with moss and grass on it runs without a break from the ledge on the left to the ledge on the right.'),
    dict(corners=[(3500, 1400), (3600, 1370), (3680, 1420), (3660, 1700), (3700, 1900), (3650, 2060), (3540, 2060), (3560, 1800), (3480, 1600)], pieces=[], ledge=None,
         prompt='Finish this hand-painted picture of the wall inside a large cave. In its middle there is a blurred area: paint there broad flat ledges and big rounded boulders that lie across it in steps, like an old '
                'fall of rock, each one reaching from the rock on the left over to the rock on the right, some farther left and some farther right. No groove and no straight vertical line.')],
 'left': [
    dict(corners=[(1010, 1440), (1060, 1395), (1150, 1420), (1215, 1385), (1290, 1430), (1262, 1520), (1296, 1600), (1320, 1650), (1330, 1770), (1050, 1790), (985, 1740), (1020, 1640), (985, 1540)],
         pieces=[[(560, 1490, 905, 1720), 990, 1395], [(560, 1560, 905, 1720), 985, 1530], [(1335, 1640, 1665, 1785), 1005, 1650]], ledge=(1650, 325), twice=[(1066, 1650, 1112, 1682), (1192, 1636, 1306, 1692)], shade=(1400, 1620),
         prompt='Finish this hand-painted picture of the wall inside a large cave. In its middle rough pieces of rock are stuck in with visible borders: make them one natural rock face with all that lies '
                'around, bulging and hollow, with overlapping slabs, clefts and cushions of moss, so that nobody sees a border. On the left it is cool blue-grey as the wall there, to the right it slowly turns into '
                'warmer green-grey. Over it the big mossy rock ends, its lower side in shade, with a few roots hanging down. No tree trunk, no smooth plaster, no rectangle, no straight vertical line. At its lower '
                'edge the broad flat ledge of stone with moss and ferns on it runs on without a break from the right to the left and ends there with a rounded lip.')]}
STYLE = (' All else stays exactly as it is: the same rocks, openings, plants, places, sizes, colours and light. Rounded worn limestone in big calm shapes with thin dark contour lines, cushions of olive green moss, '
         'ferns, ivy and hanging roots. Every surface in two or three calm tones with crisp brush edges, muted natural colours. No crystals, no icicles, no masonry, no pillars, no water, no sky, no people, '
         'no animals, no text, no frame.')

AGAIN = ('Finish this hand-painted picture of the wall inside a large cave. A few narrow places in it are out of focus: paint them as crisp as all the rest, the cracks, moss edges, slabs and shades of the rock going on from both '
         'sides, so that nobody sees where something was joined. On the flat ledge the blurred spots are bare stone with a little moss.')


def each(work, picture): return np.stack([work(picture[..., c]) for c in range(3)], -1)
def blurred(picture, much): return each(lambda one: ndi.gaussian_filter(one, much), picture)


def wall(folder):
    whole = np.zeros((U, 2 * U, 4), np.float32)
    for name, x in (*WINGS.items(), ('home', MIDDLE)):
        one = np.asarray(Image.open(folder / f'{name}.webp').convert('RGBA')); whole[:, x:x + one.shape[1]] = one
    return whole


def tile_of(step):
    xs, ys = zip(*step['corners']); middle = lambda v, most: int(min(max((min(v) + max(v)) // 2 - T // 2, 0), most - T))
    return middle(xs, 2 * U), middle(ys, U)


def mask_of(step, soft):
    """How much of the tile is painted anew, 0 .. 1, with a rim that goes over over so many px."""
    left, top = tile_of(step); mask = Image.new('L', (T, T)); ImageDraw.Draw(mask).polygon([(x - left, y - top) for x, y in step['corners']], fill=255)
    return ndi.gaussian_filter(np.asarray(mask, np.float32) / 255, soft)[..., None]


def guide(picture, step):
    left, top = tile_of(step); tile = picture[top:top + T, left:left + T, :3].copy(); much = mask_of(step, 9)
    if not step['pieces']: return tile * (1 - much) + blurred(tile, 24) * much
    for (x0, y0, x1, y1), x, y in step['pieces']:
        soft = np.zeros((y1 - y0, x1 - x0), np.float32); soft[8:-8, 16:-16] = 1; soft = ndi.gaussian_filter(soft, 6)[..., None]; there = (slice(y - top, y - top + y1 - y0), slice(x - left, x - left + x1 - x0))
        light = blurred(picture[y0:y1, x0:x1, :3], 80); warm = blurred(tile, 80)[there]; stuck = picture[y0:y1, x0:x1, :3] + (warm - light) * .5
        soft = soft * much[there]; tile[there] = tile[there] * (1 - soft) + stuck * soft
    return tile


def prep(folder, side):
    folder.mkdir(parents=True, exist_ok=True); jobs = []
    for name in ('home.webp', 'home-left.webp', 'home-right.webp', 'home.json'):
        if not (folder / name).exists(): shutil.copy(DEEP / name, folder)
    picture = wall(folder)
    for n, step in enumerate(STEPS[side]):
        path = folder / f'in-{side}-{n}.png'; Image.fromarray(guide(picture, step).clip(0, 255).astype(np.uint8)).save(path)
        jobs += [dict(out=str(folder / f'out-{side}-{n}-{seed}.png'), seed=seed, width=T, height=T, images=[str(path)], prompt=step['prompt'] + STYLE) for seed in (1, 2, 3)]
    (folder / f'jobs-{side}.json').write_text(json.dumps(jobs, indent=1), encoding='utf-8')



def again(folder, side, seeds):
    picture = laid(wall(folder), folder, side, seeds); jobs = []
    for n, (step, seed) in enumerate(zip(STEPS[side], seeds)):
        left, top = tile_of(step); tile = picture[top:top + T, left:left + T, :3]; rim = mask_of(step, 16); rim = np.clip(rim * (1 - rim) * 5, 0, 1); spots = np.zeros((T, T), np.float32)
        for x0, y0, x1, y1 in step.get('twice', []): spots[y0 - top:y1 - top, x0 - left:x1 - left] = 1
        spots = ndi.gaussian_filter(spots, 5)[..., None]; tile = tile * (1 - rim) + blurred(tile, 9) * rim; tile = tile * (1 - spots) + blurred(tile, 26) * spots
        path = folder / f'in-{side}-{n}-again.png'; Image.fromarray(tile.clip(0, 255).astype(np.uint8)).save(path)
        jobs += [dict(out=str(folder / f'out-{side}-{n}-1{one}.png'), seed=10 + one, width=T, height=T, images=[str(path)], prompt=AGAIN + STYLE) for one in (1, 2, 3)]
    (folder / f'jobs-{side}.json').write_text(json.dumps(jobs, indent=1), encoding='utf-8')


def laid(picture, folder, side, seeds):
    """The painted steps in the light of their guides, laid over what was there."""
    for n, (step, seed) in enumerate(zip(STEPS[side], seeds)):
        left, top = tile_of(step); there = (slice(top, top + T), slice(left, left + T)); light = blurred(guide(picture, step), 50)
        read = lambda one: np.asarray(Image.open(folder / f'out-{side}-{n}-{one}.png').convert('RGB')).astype(np.float32); parts = [read(one) for one in seed.split('+')]
        lit = [one + (light - blurred(one, 50)) * .75 for one in parts]; ys = [y for _, y in step['corners']]; low = np.clip((np.arange(T) + top - sum(ys) / len(ys)) / 60 + .5, 0, 1)[:, None, None]
        new = lit[0] * (1 - low) + lit[-1] * low
        if 'shade' in step: a, b = step['shade']; new = new * (.62 + .32 * np.clip((np.arange(T) + top - a) / (b - a), 0, 1) ** .7)[:, None, None]
        rock = picture[there][..., 3:] > 250; much = (np.clip(mask_of(step, 16) * 2.4, 0, 1) if len(seed) == 2 else mask_of(step, 7)) * rock; picture[there][..., :3] += (new - picture[there][..., :3]) * much
    return picture


def deepened(net, side):
    """The relief behind the steps: the wall there lies between the walls to both sides, its ledge as far out as that farther right."""
    start = net['from']; columns = net['to'] - start + 1; far = np.frombuffer(base64.b64decode(net['far']), '<u2').reshape(net['rows'] + 1, columns).astype(np.float32); cell = U / net['columns']; new = far.copy()
    for step in STEPS[side]:
        if not step['ledge']: continue
        low, aside = step['ledge']; mask = Image.new('L', (columns, far.shape[0])); ImageDraw.Draw(mask).polygon([((x - MIDDLE) / cell - start, y / cell) for x, y in step['corners']], fill=1); inside = np.asarray(mask) > 0
        for row in np.flatnonzero(inside.any(1)):
            on = np.flatnonzero(inside[row]); a, b = on[0] - 1, on[-1] + 1
            if row * cell < low: new[row, a + 1:b] = np.interp(np.arange(a + 1, b), [a, b], [far[row, a], far[row, b]])
            else: k = np.arange(a + 1, b); near = np.clip((k - a) / 5, 0, 1); new[row, k] = far[row, a] * (1 - near) + far[row, np.minimum(k + round(aside / cell), columns - 1)] * near
        smooth = ndi.gaussian_filter(new, 1.0); new = np.where(inside & (np.arange(far.shape[0])[:, None] * cell < low - cell), smooth, new)
    return {**net, 'far': base64.b64encode(new.round().astype('<u2').tobytes()).decode()}


def out(folder, side, seeds):
    old = wall(folder); new = laid(old.copy(), folder, side, seeds).clip(0, 255); print('changed', round((np.abs(new - old).max(-1) > 2).mean() * 100, 2), '% of the wall')
    for name, x, quality in ((f'home-{side}', WINGS[f'home-{side}'], 80), ('home', MIDDLE, 82)):
        picture = np.asarray(Image.open(folder / f'{name}.webp').convert('RGBA')).copy(); own = new[:, x:x + picture.shape[1], :3]
        picture[..., :3] = np.where(picture[..., 3:] > 0, own.round(), picture[..., :3]); path = DEEP / f'{name}.webp'; Image.fromarray(picture).save(path, quality=quality, alpha_quality=100, method=6); print(name, path.stat().st_size // 1024, 'KB')
    (DEEP / 'home.json').write_text(json.dumps(deepened(json.loads((folder / 'home.json').read_text()), side)))


if __name__ == '__main__':
    what, folder, side, *seeds = sys.argv[1:]; {'prep': prep, 'again': again, 'out': out}[what](Path(folder), side, *[one.split(',') for one in seeds])
