"""Makes the three paintings of the main cavern (public/art/deep/home-left.webp, home.webp, home-right.webp) one: where a wing is joined on, its light and colour were others than
those of the middle, and a straight line went from top to bottom. Light and colour go over into each other along a long way, and at the joint a pier of rock is painted.

  python scripts/join-wings.py prep <folder>          the paintings as they are are kept in <folder>; tiles round both joints and jobs.json for the painting: a list of { out, prompt, seed, images }
  python scripts/join-wings.py out <folder> <seeds>   joins the painted tiles <folder>/out-<left|right>-<0..2>-<seed>.png, one seed for every tile, writes the three paintings (their openings stay as
                                                      they are) and gives the pieces of the painting that lie before it (deep/things/<id>.webp) the same light and the new rock around them

Painted with FLUX.2 klein 4B (Apache 2.0) on our own computer. Afterwards: spill-sills.py, lay-floors.py, light-heaps.py, glimpse.py, shape-hollow.py.
"""
import json, re, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent; DEEP = ROOT / 'public/art/deep'
U, LEFT, RIGHT = 2400, (-.5, .02273), (.97727, 1.5)  # px of a painting's height, which is also the width of the middle one; from where to where the wings go, in its widths
T, TILES = 1024, (0, 688, 1376)  # the tiles: how large, and where they begin
WING, MIDDLE = 1000, 420  # px: so far from the joint the light goes over into that of the other side
BAND = 150  # px to both sides of the joint that are painted anew; as much again and a little more goes over into what was there
PROMPT = ('Finish this hand-painted picture of the wall inside a large cave. In its middle, from top to bottom, there is a blurred strip: paint it as {pier}, with cracks, ledges and stones that go on '
          'from both sides, so that nobody sees where two pictures were joined. No straight vertical line. All else stays exactly as it is: the same rocks, openings, places, sizes, colours and light. '
          'Rounded worn limestone in big calm shapes with thin dark contour lines, cushions of olive green moss, ferns, ivy and hanging roots, a few small white flowers. Every surface in two or three calm '
          'tones with crisp brush edges, muted natural colours. No crystals, no icicles, no masonry, no pillars, no water, no sky, no people, no animals, no text, no frame.')
PIERS = {'left': 'an old rock pier between two halls of the cavern, moss, ferns and ivy on it',
         'right': 'an old rock pier between two halls of the cavern, ivy and moss on it, warm grey rock that turns bluish in the shade on the right'}


def px(u): return round((u + .5) * U)


JOINTS = {'left': px(0), 'right': px(1)}


def each(work, picture): return np.stack([work(picture[..., c]) for c in range(3)], -1)


def whole(folder):
    """The three paintings side by side as they are seen in the game; the wings lie over the middle and end softly. Its openings are see-through."""
    out = np.zeros((U, 2 * U, 4), np.float32); out[:, px(0):px(1)] = np.asarray(Image.open(folder / 'home.webp').convert('RGBA')); soft = np.linspace(0, 1, round(LEFT[1] * U))
    for name, (a, b) in (('home-left', LEFT), ('home-right', RIGHT)):
        wing = np.asarray(Image.open(folder / f'{name}.webp').convert('RGBA')).astype(np.float32); there = slice(px(a), px(b)); under = out[:, there].copy(); over = np.ones(wing.shape[1], np.float32)
        if name == 'home-left': over[-len(soft):] = soft[::-1]
        else: over[:len(soft)] = soft
        both = under[..., 3] > 0; mixed = wing * over[None, :, None] + under * (1 - over[None, :, None]); out[:, there] = np.where(both[..., None], mixed, wing)
        out[:, there, 3] = np.where(both, np.maximum(under[..., 3], wing[..., 3] * (over >= 1)[None]), wing[..., 3])
    return out


def in_one_light(picture):
    out = picture.copy(); solid = (picture[..., 3] > 250) & (picture[..., :3].max(-1) > 40)
    for joint, side in ((JOINTS['left'], -1), (JOINTS['right'], 1)):  # side: on which one the wing lies
        away = (np.arange(2 * U) - joint) * side

        def mean(from_, to):
            """The colour of the rock there, row by row, softly from top to bottom."""
            here = solid & ((away >= from_) & (away < to))[None]; known = here.sum(1) > 20; rows = (picture[..., :3] * here[..., None]).sum(1) / np.maximum(here.sum(1), 1)[:, None]
            rows = np.stack([np.interp(np.arange(U), np.where(known)[0], rows[known, c]) for c in range(3)], -1); return ndi.gaussian_filter1d(rows, 170, axis=0)

        wing, middle = mean(20, 340), mean(-340, -20); meet = np.sqrt(wing * middle) * .35 + middle * .65
        for own, reach, columns in ((wing, WING, (away >= 0) & (away < WING)), (middle, MIDDLE, (away >= -MIDDLE) & (away < 0))):
            much = .5 + .5 * np.cos(np.pi * np.abs(away[columns]) / reach); out[:, columns, :3] = picture[:, columns, :3] * (np.clip(meet / own, .55, 1.9)[:, None] ** much[None, :, None])
    return np.clip(out, 0, 255)


def prep(folder):
    folder.mkdir(parents=True, exist_ok=True); jobs = []
    for name in ('home', 'home-left', 'home-right'):
        if not (folder / f'{name}.webp').exists(): shutil.copy(DEEP / f'{name}.webp', folder)
    picture = in_one_light(whole(folder)); x = np.abs(np.arange(T) - T / 2 + 18 * np.sin(np.arange(T) / 90)); strip = np.clip((BAND - x) / 40, 0, 1)[None, :, None]
    for side, joint in JOINTS.items():
        for k, y in enumerate(TILES):
            tile = picture[y:y + T, joint - T // 2:joint + T // 2, :3]; holes = ndi.gaussian_filter((tile.max(-1) < 34).astype(np.float32), 2)[..., None]; much = strip * (1 - np.clip(holes * 1.5, 0, 1))
            path = folder / f'in-{side}-{k}.png'; Image.fromarray((tile * (1 - much) + each(lambda one: ndi.gaussian_filter(one, 26), tile) * much).clip(0, 255).astype(np.uint8)).save(path)
            jobs += [dict(out=str(folder / f'out-{side}-{k}-{seed}.png'), seed=seed, width=T, height=T, images=[str(path)], prompt=PROMPT.format(pier=PIERS[side])) for seed in (1, 2)]
    (folder / 'jobs.json').write_text(json.dumps(jobs, indent=1), encoding='utf-8')


def joined(folder, seeds):
    picture = in_one_light(whole(folder)); far = np.abs(np.arange(T) - T / 2); low = lambda one: each(lambda c: ndi.gaussian_filter(c, 60), one)
    for i, (side, k) in enumerate((side, k) for side in JOINTS for k in range(len(TILES))):
        painted = np.asarray(Image.open(folder / f'out-{side}-{k}-{seeds[i]}.png').convert('RGB')).astype(np.float32); left, top = JOINTS[side] - T // 2, TILES[k]; tile = picture[top:top + T, left:left + T]
        painted = painted + (low(tile[..., :3]) - low(painted)) * np.clip((far - BAND) / 120, 0, 1)[None, :, None]  # away from the joint it keeps the light that was there
        across, down = np.clip((2 * BAND + 30 - far) / BAND, 0, 1), np.ones(T)
        if k: down[:260] = np.linspace(0, 1, 260)
        rock = tile[..., 3] > 250; much = np.where(rock, (across * across * (3 - 2 * across))[None] * down[:, None] * ndi.gaussian_filter(rock.astype(np.float32), 3), 0)[..., None]
        tile[..., :3] = tile[..., :3] * (1 - much) + painted * much
    return np.clip(picture, 0, 255)


def things(folder, old, new):
    """The boards and things: their wood takes the new light, the rock around them becomes the new rock."""
    (folder / 'things').mkdir(exist_ok=True); light = np.divide(each(lambda c: ndi.gaussian_filter(c, 24), in_one_light(old)) + 1, each(lambda c: ndi.gaussian_filter(c, 24), old) + 1)
    for name, box in re.findall(r"^    '?([\w-]+)'?: \{ box: \[([^\]]+)\]", (ROOT / 'src/data/hollowThings.js').read_text(encoding='utf-8'), re.M):
        path = DEEP / f'things/{name}.webp'; kept = folder / f'things/{name}.webp'
        if not kept.exists(): shutil.copy(path, kept)
        piece = np.asarray(Image.open(kept).convert('RGBA')).astype(np.float32); left, top = px(float(box.split(',')[0])), round(float(box.split(',')[1]) * U); high, wide = piece.shape[:2]
        there = (slice(top, top + high), slice(left, left + wide)); lit = light[there]
        if np.abs(lit - 1).max() < .02: continue
        rock = ndi.gaussian_filter((ndi.gaussian_filter(np.abs(piece[..., :3] - old[there][..., :3]).max(-1), 3) < 14).astype(np.float32), 3)[..., None]
        piece[..., :3] = (piece[..., :3] * lit) * (1 - rock) + new[there][..., :3] * rock; Image.fromarray(piece.round().clip(0, 255).astype(np.uint8)).save(path, quality=84, method=6, alpha_quality=90); print(name)


def out(folder, seeds):
    new = joined(folder, seeds); Image.fromarray(new.astype(np.uint8)).save(folder / 'joined.png')
    for name, (a, b), quality in (('home', (0, 1), 82), ('home-left', LEFT, 80), ('home-right', RIGHT, 80)):
        picture = np.asarray(Image.open(folder / f'{name}.webp').convert('RGBA')).copy(); picture[..., :3] = np.where(picture[..., 3:] > 0, new[:, px(a):px(b), :3].round(), picture[..., :3])
        path = DEEP / f'{name}.webp'; Image.fromarray(picture).save(path, quality=quality, alpha_quality=100, method=6); print(name, path.stat().st_size // 1024, 'KB, before', (folder / f'{name}.webp').stat().st_size // 1024)
    things(folder, whole(folder), new)


if __name__ == '__main__':
    if sys.argv[1] == 'prep': prep(Path(sys.argv[2]))
    else: out(Path(sys.argv[2]), sys.argv[3].split(','))
