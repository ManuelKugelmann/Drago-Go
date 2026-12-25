"""One look for all paintings, that of the title image (public/art/start.webp): big calm surfaces, a warm light low over the horizon, a deep cool
foreground, thin ink lines in their own tone, colours no stronger than there.

  python scripts/one-tone.py                              does the pictures that have been made anew since the last time
  python scripts/one-tone.py --from <commit> [name ...]   does all of them (or those) again, out of the pictures of that commit

The pieces of a place (deep/<place>-near, -behind, -wide-behind) get what its painting gets, spot by spot, so none shows against its neighbour.
It notes in one-tone.json what it wrote, so nothing is done twice, and in ground-colours.json, so that script leaves it alone, too.
Not here: the title image itself, what is made out of toned pictures (the berry bush of the levels, lilies, snow drift, what is built in the garden), dragons, the map (sprites/, map/), the island, the home, what is made of light.
Order after a picture has been made anew: ground-colours.py, then this.
"""
import fnmatch, hashlib, io, json, subprocess, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from tone import lines_of, own_lines, to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART, NOTES, GROUND = HERE.parent / 'public/art', HERE / 'one-tone.json', HERE / 'ground-colours.json'
# most: colourfulness (OKLab) of the title image's strongest parts, above it colours are held back; more: factor for pale places; calm: how much of the
# fine clutter goes, 0 ... 1; lines: how wide a black line may be, share of the picture; ink: how far it turns to the tone beside it; form: how much farther large lights and shades lie apart; glow, front: how strong the light over the
# horizon and the shade of the foreground are; horizon: its height, 0 top ... 1 bottom; lift: how far dark surfaces are lightened, so that their form can be read; cool: how far
# the shade of a place of one colour turns to blue grey; green: how much stronger its plants get
THING = dict(most=0.125, more=1.0, calm=0.35, lines=0.008, ink=0.8, form=0, glow=0, front=0, horizon=0.5, lift=0, cool=0, green=0)
PLACE = dict(THING, calm=0.55, lines=0.004, ink=0.55, glow=0.4, front=0.6)
LOOKS = {  # by the name of the place, all its pieces included
    'desert': dict(PLACE, most=0.092, calm=0.3, glow=0.4, front=0.8, horizon=0.5),
    'ice': dict(PLACE, calm=0.75, ink=0.75, glow=0.18, horizon=0.5),
    'water': dict(PLACE, calm=0.7, ink=0.75, horizon=0.45),
    'town': dict(PLACE, more=1.1, calm=0.8, glow=0.25, horizon=0.4),
    'mountain': dict(PLACE, calm=0.65, horizon=0.45),
    'cave-pantry': dict(PLACE, more=1.1, form=0.15, front=0.3, glow=0),
    'cave-play': dict(PLACE, more=1.05, form=0.25, glow=0.3, front=0.7, horizon=0.42),
    'forest': dict(PLACE, more=1.1, calm=0.6, glow=0.35, front=0.3, horizon=0.5),
    'meadow': dict(PLACE, calm=0.45, horizon=0.35),
    'sky': dict(PLACE, more=1.1, calm=0, front=0.3, horizon=0.6),
    'fire': dict(PLACE, most=0.15, calm=0.2, glow=0, front=0),
    'cave-fire': dict(PLACE, most=0.14, calm=0.5, glow=0.8, front=0.15, horizon=0.45, lift=0.2),
    'cave-desert': dict(PLACE, more=1.05, form=0.25, glow=0.45, front=0.35, horizon=0.4, cool=0.62, green=1.2),
    'cave-': dict(PLACE, more=1.35, calm=0.65, form=0.3, glow=0.25, front=0.8, horizon=0.4, cool=0.3, green=0.3),
    'nests': dict(PLACE, more=1.35, calm=0.65, form=0.3, glow=0.25, front=0.8, horizon=0.4, cool=0.3, green=0.3),
    'library': dict(PLACE, calm=0.5, horizon=0.42),
    'game-ride': dict(PLACE, most=0.105, calm=0, glow=0, front=0),
    'game-': dict(PLACE, calm=0.2, glow=0, front=0.2),
}
WHERE = ('encounter-*.webp', 'game-*.webp', 'cave-*.webp', 'world-*.webp', 'base-*.webp', 'deep/*.webp', 'book/*.webp', 'base/*.webp', 'encounter/*.webp', 'garden/*.webp', 'garden/things/*bush-*.webp', 'garden/things/flowers-*.webp', 'garden/things/reeds-*.webp', 'garden/things/tree-*.webp', 'adventure/*.webp')
NOT = ('*-shape', 'adventure/berry-bush*', 'encounter/lily-*', 'adventure/snow-drift', 'adventure/snow-fir-?', 'adventure/desert-palm-?', 'adventure/cave-stalagmite-?', 'deep/start*', 'deep/home*', 'base/ledge', 'deep/island*', 'encounter/lamps-*', 'adventure/island-*', 'adventure/place-*', 'adventure/creature-*', 'adventure/guardian-*')
WARM, COOL = np.array([0.012, 0.045]), np.array([-0.006, -0.02])  # a and b of the light and of the shade


def look_of(name):
    folder, _, one = name.rpartition('/')
    if name in ('encounter/sand', 'encounter/rock-sand'): return dict(THING, most=LOOKS['desert']['most'])
    if folder not in ('', 'deep'): return THING
    one = one.removeprefix('encounter-').removeprefix('world-')
    return next((look for start, look in LOOKS.items() if one.startswith(start)), dict(PLACE, glow=0, front=0))


def box(values, size): return ndi.uniform_filter(values, (size, size) + (0,) * (values.ndim - 2), mode='nearest')


def calmed(lab, held, size, step):
    """Surfaces without their fine clutter; edges stronger than step (OKLab lightness) stay (guided filter). held: how much a spot counts, lines do not."""
    mean = lambda values: box(values * (held if values.ndim == 2 else held[..., None]), size) / (box(held, size) if values.ndim == 2 else box(held, size)[..., None])
    light = lab[..., 0]
    middle, all_ = mean(light), mean(lab)
    spread = mean(light * light) - middle ** 2
    slope = (mean(lab * light[..., None]) - all_ * middle[..., None]) / (spread + step ** 2)[..., None]
    return mean(slope) * light[..., None] + mean(all_ - slope * middle[..., None])


def fine_marks(light, size):
    """Thin strong lines of any tone, 0 ... 1: beams, stalks, the rim of a leaf."""
    size = 2 * size + 1
    return np.clip((np.maximum(ndi.grey_closing(light, size) - light, light - ndi.grey_opening(light, size)) - 0.1) / 0.08, 0, 1)


def toned(picture, most, more, calm, lines, ink, form, glow, front, horizon, lift, cool, green, cut=False):
    """cut: it is a piece cut out of a painting; its edge is no painted line."""
    values = np.asarray(picture.convert('RGBA'), np.float64) / 255
    lab, seen = to_lab(values[..., :3]), values[..., 3]
    if calm:
        thin, wide = 0.004, max(seen.shape)
        line = np.maximum(lines_of(lab, seen, thin, rim=False)[0], fine_marks(lab[..., 0], round(wide * thin)))
        lab += (calmed(lab, seen * (1 - line) + 1e-4, max(3, round(wide * 0.007)) | 1, 0.055) - lab) * (calm * (1 - line))[..., None]
    if lines: lab = own_lines(lab, seen, lines, rim=not cut, much=ink)
    if lift:
        light = np.clip(lab[..., 0], 0, 1)
        grey = np.clip((0.06 - np.hypot(lab[..., 1], lab[..., 2])) / 0.05, 0, 1)  # what glows keeps its tone
        lab[..., 0] += (light ** (1 - lift) - light) * (0.35 + 0.65 * grey)
        lab[..., 1:] += np.array([0.02, 0.055]) * (lift * grey * np.clip((0.8 - light) / 0.3, 0, 1))[..., None]  # brown rather than blue rock
    if form:
        held = seen + 1e-4
        large = ndi.gaussian_filter(lab[..., 0] * held, max(seen.shape) * 0.02) / ndi.gaussian_filter(held, max(seen.shape) * 0.02)
        lab[..., 0] += form * (large - 0.72) * np.clip((0.99 - lab[..., 0]) / 0.15, 0, 1)
    much = np.hypot(lab[..., 1], lab[..., 2]) * more
    knee = most * 0.7  # up to here nothing is held back
    held = np.where(much > knee, knee + (most - knee) * np.tanh((much - knee) / (most - knee)), much) / np.maximum(much / more, 1e-6)
    lab[..., 1:] *= held[..., None]
    down = np.linspace(0, 1, seen.shape[0])[:, None]
    light = glow * np.exp(-((down - horizon) / 0.17) ** 2) * np.clip((lab[..., 0] - 0.45) / 0.4, 0, 1)
    shade = front * np.clip((down - horizon - 0.12) / (0.88 - horizon), 0, 1) ** 1.5
    lab[..., 1:] += WARM * light[..., None] + COOL * shade[..., None]
    lab[..., 0] *= 1 - 0.2 * shade
    if cool:
        dim = np.clip((0.74 - ndi.gaussian_filter(lab[..., 0], max(seen.shape) * 0.007)) / 0.26, 0, 1)[..., None]
        lab[..., 1:] += (lab[..., 1:] * -0.75 + [-0.003, -0.018]) * cool * dim
    if green:
        plant = np.clip((np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) - 95) / 20, 0, 1) * np.clip((0.02 - lab[..., 1]) / 0.02, 0, 1) * (lab[..., 2] > 0.012) * np.clip((0.9 - lab[..., 0]) / 0.06, 0, 1)
        lab[..., 1:] += np.array([-0.022, 0.014]) * (green * ndi.gaussian_filter(plant, 1))[..., None]
    return Image.fromarray((np.dstack([to_rgb(lab), seen]) * 255 + 0.5).astype(np.uint8))


def source(name, commit):
    if not commit: return (ART / f'{name}.webp').read_bytes()
    return subprocess.run(['git', 'show', f'{commit}:public/art/{name}.webp'], cwd=HERE, capture_output=True, check=True).stdout


def job(task):
    """name, its picture and, for a piece in front, what lies behind it: they are worked out as one painting, so that no edge shows."""
    name, data, behind = task
    file, picture = ART / f'{name}.webp', Image.open(io.BytesIO(data))
    alone = picture
    if behind:
        near = np.array(picture.convert('RGBA'))
        far = np.asarray(Image.open(io.BytesIO(behind)).convert('RGB').resize(picture.size, Image.BICUBIC))
        near[..., :3] = np.where(near[..., 3:] > 0, near[..., :3], far)
        alone = Image.fromarray(near[..., :3])
    done = toned(alone, **look_of(name), cut=name.startswith('deep/'))
    if behind: done.putalpha(picture.convert('RGBA').getchannel('A'))
    (done if 'A' in picture.getbands() else done.convert('RGB')).save(file, quality=88, method=6)
    return name, hashlib.sha1(file.read_bytes()).hexdigest()


def names():
    every = (file.relative_to(ART).with_suffix('').as_posix() for where in WHERE for file in sorted(ART.glob(where)))
    return [name for name in every if not any(fnmatch.fnmatch(name, one) for one in NOT)]


if __name__ == '__main__':
    commit = sys.argv[2] if sys.argv[1:2] == ['--from'] else None
    only = sys.argv[3:] if commit else []  # for trying: name patterns
    notes = json.loads(NOTES.read_text()) if NOTES.exists() else {}
    todo = [name for name in names() if (any(fnmatch.fnmatch(name, one) for one in only) if only else commit or notes.get(name) != hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest())]
    # what lies behind is read before anything is written
    tasks = [(name, source(name, commit), source(name[:-4] + 'behind', commit) if name.startswith('deep/') and name.endswith('-near') else None) for name in todo]
    with Pool(6) as pool: made = pool.map(job, tasks, chunksize=1)
    ground = json.loads(GROUND.read_text())
    for name, noted in made:
        notes[name] = noted
        if name in ground: ground[name] = noted
        print(name)
    NOTES.write_text(json.dumps(notes, indent=1, sort_keys=True) + '\n')
    GROUND.write_text(json.dumps(ground, indent=1) + '\n')
