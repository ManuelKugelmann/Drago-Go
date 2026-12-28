"""What grows in the Palmenoase, public/art/adventure/: two date palms, one upright and one that leans, a fan palm, and the prickly pear with its figs and picked.

  python scripts/plant-oasis.py <folder of the paintings>     the ones the valleys of the hollow world have their plants from (cut-valley-plants.py)
A palm fills its square better with a shorter trunk: what is between its crown and its foot is pushed together.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from tone import to_lab, to_rgb

TO = HERE.parent / 'public' / 'art' / 'adventure'
FOLDER = Path(sys.argv[1])


def scissors():
    """cut() of cut-valley-plants.py, which works off its command line when it is loaded: here an empty one."""
    import runpy
    sys.argv = ['cut-valley-plants.py', str(FOLDER)]
    return runpy.run_path(str(HERE / 'cut-valley-plants.py'))['cut']


def cut(name, airy=False):
    """The plant alone, 0 .. 1, colours multiplied by how solid they are, without the empty rim. airy: no white paper is left between its leaves."""
    whole = CUT(FOLDER / f'{name}.png', True, 196).astype(np.float32) / 255
    if airy:
        low, high = whole[..., :3].min(2), whole[..., :3].max(2); whole[..., 3] *= 1 - np.clip((low - 0.66) / 0.16, 0, 1) * np.clip((0.2 - high + low) / 0.08, 0, 1)
    solid = whole[..., 3] > 0.24; down, across = np.nonzero(solid.any(1))[0], np.nonzero(solid.any(0))[0]
    whole = whole[down[0]:down[-1] + 1, across[0]:across[-1] + 1]
    return np.dstack([whole[..., :3] * whole[..., 3:], whole[..., 3]])


def shorter(plant, crown, foot, share):
    """The trunk between crown and foot (shares of the height) at `share` of its length; the change is spread so that no ring of it is suddenly flatter."""
    high, wide = plant.shape[:2]
    pace = np.interp(np.arange(high) / high, [0, crown, crown + 0.08, foot - 0.08, foot, 1], [1, 1, share, share, 1, 1])
    at = np.concatenate([[0], np.cumsum(pace)[:-1]]); new = int(at[-1]) + 1
    rows = np.interp(np.arange(new), at, np.arange(high)).astype(np.float32)
    return cv2.remap(plant, np.tile(np.arange(wide, dtype=np.float32), (new, 1)), np.tile(rows[:, None], (1, wide)), cv2.INTER_LINEAR)


def leaning(plant, by):
    """Bent in the wind: the foot stays, the crown goes `by` of the height to the side and hangs a little."""
    high, wide = plant.shape[:2]; more = round(abs(by) * high) + 8
    plant = np.pad(plant, ((0, 0), (more, more), (0, 0))); down, across = np.mgrid[:high, :wide + 2 * more].astype(np.float32)
    rise = np.clip(1 - down / high, 0, 1); push = by * high * rise ** 1.7; middle = more + wide * 0.5 + push
    hang = (across - middle) * np.sign(by) * 0.22 * np.clip(rise * 1.6 - 0.5, 0, 1)
    out = cv2.remap(plant, (across - push).astype(np.float32), (down - hang).astype(np.float32), cv2.INTER_LINEAR)
    seen = np.nonzero((out[..., 3] > 0.24).any(0))[0]
    return out[:, seen[0]:seen[-1] + 1]


def toned(plant, light=1.0, colour=1.0, warm=0.0):
    lab = to_lab(plant[..., :3] / np.maximum(plant[..., 3:], 0.01)); lab = np.dstack([lab[..., 0] * light, lab[..., 1] * colour, lab[..., 2] * colour + warm])
    return np.dstack([np.clip(to_rgb(lab), 0, 1) * plant[..., 3:], plant[..., 3]])


def picked(pear):
    """Its figs are small green buds again, its flower is closed."""
    lab = to_lab(pear[..., :3] / np.maximum(pear[..., 3:], 0.01)); up = np.arange(len(pear))[:, None] / len(pear)
    red = np.clip((lab[..., 1] - 0.012) / 0.03, 0, 1) * (up < 0.8); yellow = np.clip((lab[..., 2] - 0.085) / 0.03, 0, 1) * (up < 0.55) * (lab[..., 0] > 0.6)
    ripe = cv2.GaussianBlur(cv2.dilate(np.maximum(red, yellow).astype(np.float32), np.ones((3, 3))), (0, 0), 1.2)[..., None]
    bud = np.dstack([np.minimum(lab[..., 0] * 1.04 + 0.08, 0.72), np.full_like(red, -0.035), np.full_like(red, 0.055)])
    return np.dstack([np.clip(to_rgb(lab * (1 - ripe) + bud * ripe), 0, 1) * pear[..., 3:], pear[..., 3]])


def save(name, plant, side, wide=0.96, high=0.96, foot=0.99):
    """Into a square of `side` px, as large as wide and high (shares of it) allow, its foot at `foot`."""
    scale = min(wide * side / plant.shape[1], high * side / plant.shape[0]); size = (round(plant.shape[1] * scale), round(plant.shape[0] * scale))
    small = cv2.resize(plant, size, interpolation=cv2.INTER_AREA); page = np.zeros((side, side, 4), np.float32)
    top, left = round(foot * side) - size[1], round((side - size[0]) / 2); page[top:top + size[1], left:left + size[0]] = small
    page[..., :3] = np.where(page[..., 3:] > 0.01, page[..., :3] / np.maximum(page[..., 3:], 0.01), 0)
    Image.fromarray((np.clip(page, 0, 1) * 255 + 0.5).astype(np.uint8)).save(TO / f'{name}.webp', quality=84, method=6)
    print(name, size, (TO / f'{name}.webp').stat().st_size)


if __name__ == '__main__':
    CUT = scissors()
    save('desert-palm', shorter(cut('wild2-palm-2', True), 0.5, 0.92, 0.42), 384)
    save('desert-palm-2', leaning(shorter(cut('wild2-palm-1', True), 0.58, 0.92, 0.45), 0.2), 384)
    save('desert-palm-3', toned(shorter(cut('wild2-palmlow-1'), 0.52, 0.86, 0.6), 0.98, 1.1, 0.034), 384)
    pear = toned(shorter(cut('wild2-pear-1'), 0.74, 0.95, 0.45), 1.0, 1.2, 0.022)
    save('desert-bush', pear, 192, foot=0.97)
    save('desert-bush-empty', picked(pear), 192, foot=0.97)
