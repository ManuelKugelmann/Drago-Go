"""Boards, stones and tools without thick black rims: the rim takes on the picture of what it surrounds, and a thin line in that tone, only deeper, goes round it. Things whose
lines are thin already (SOFT) keep them, in their own tone instead of black.

  python scripts/thin-lines.py [name ...]     public/art/<name>.webp; without names all of LINED and SOFT
Run again after one of these pictures has been made anew; a picture that has thin lines already stays nearly as it is.
"""
import fnmatch, hashlib, json, sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from tone import own_lines, to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART, GROUND = HERE.parent / 'public' / 'art', HERE / 'ground-colours.json'
LINED = ('boards/slab-*', 'kit/slab-*', 'kit/flint-*', 'kit/pebble-*', 'things/goals')
SOFT = ('things/scoop-*', 'things/basket*', 'garden/things/basket-*')
THICK = 0.055  # a rim is this thick at most, share of the shorter side
THIN = 0.009   # the new line, share of the longer side, at least one px
DARK = 0.42    # OKLab lightness below which a rim is black


def thinned(values):
    lab, seen = to_lab(values[..., :3]), values[..., 3]
    solid = np.pad(seen > 0.5, 1)
    deep = ndi.distance_transform_edt(solid)[1:-1, 1:-1]  # px from the edge
    thick, thin = max(2.5, THICK * min(seen.shape)), max(1.0, THIN * max(seen.shape))
    # black that begins at the edge and is no thicker than a rim: a dark thing (deep black further in) is left alone
    black = (lab[..., 0] < DARK + 0.08) & (seen > 0.5)
    pieces, _ = ndi.label(black & (deep <= thick))
    rim = np.isin(pieces, np.unique(pieces[(deep > 0) & (deep <= 1.5) & black])) & (pieces > 0)
    rim = (ndi.binary_dilation(rim, iterations=1) | (deep <= 1.5)) & (deep <= thick + 1)
    if rim.all(): return values
    near = ndi.distance_transform_edt(rim | (seen <= 0.5), return_distances=False, return_indices=True)
    filled = lab[tuple(near)]
    filled = np.where(rim[..., None], np.stack([ndi.gaussian_filter(filled[..., k], 1.2) for k in range(3)], -1), lab)
    filled = own_lines(filled, seen, 0.012, rim=False, much=0.6)
    line = np.clip(thin + 0.8 - deep, 0, 1)[..., None]
    own = np.stack([ndi.gaussian_filter(filled[..., k], 2) for k in range(3)], -1) * [0.55, 0.95, 0.95]
    out = filled + (own - filled) * line * 0.9
    return np.dstack([to_rgb(np.where(seen[..., None] > 0, out, lab)), seen])


def softened(values):
    return np.dstack([to_rgb(own_lines(to_lab(values[..., :3]), values[..., 3], 0.014, much=0.7)), values[..., 3]])


if __name__ == '__main__':
    ground, asked = json.loads(GROUND.read_text()), sys.argv[1:] or LINED + SOFT
    fits = lambda name, those: any(fnmatch.fnmatch(name, one) for one in those)
    for file in sorted(ART.rglob('*.webp')):
        name = file.relative_to(ART).with_suffix('').as_posix()
        if not fits(name, asked): continue
        done = (softened if fits(name, SOFT) else thinned)(np.asarray(Image.open(file).convert('RGBA'), float) / 255)
        Image.fromarray((np.clip(done, 0, 1) * 255 + 0.5).astype(np.uint8)).save(file, quality=90, method=6)
        if name in ground: ground[name] = hashlib.sha1(file.read_bytes()).hexdigest()  # so that ground-colours.py leaves it alone
        print(name)
    GROUND.write_text(json.dumps(ground, indent=1) + '\n')
