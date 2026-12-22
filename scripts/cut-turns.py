# Cuts the views of the dragons from the front, from half behind and from behind and packs one strip per species:
# python scripts/cut-turns.py <folder of the raw pictures> [species ...]   -> public/art/dragons/turns/<species>.webp
# Run by hand; the raw pictures come from scripts/gen-dragons.mjs (poses: the view from the front is its lower right
# figure; turns: views from behind). A strip has three cells: front, halfBack (walking away to the right), back. All
# stand on the same line, equally tall from the feet to the horns; a tail may hang below the feet.
import re, sys
from importlib.machinery import SourceFileLoader
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
dragons = SourceFileLoader('cut_dragons', str(ROOT / 'scripts/cut-dragons.py')).load_module()
CELL, FLOOR, TALL = 320, 0.88, 0.76
UPPER_HALF_BACK = {'duenenhuepfer', 'farnfluegel', 'flackerschweif', 'glutnase', 'schneeflitz', 'seerosenschweif', 'wellenwusel'}  # the lower one has two tails or is another view
FULL_WINGS = {'sonnenschuppe'}  # its red wings come close to the ground colour: no gaps are looked for in it
OWN_WINGS = {'blattwedel', 'farnfluegel', 'seerosenschweif'}  # painted in the view from the front

def quarter(picture, right, low):
    w, h = picture.size
    rgba = dragons.cut(picture)
    label, found = ndi.label(rgba[..., 3] > 60)
    sizes = ndi.sum_labels(np.ones_like(label), label, np.arange(1, found + 1))
    big = 1 + np.argsort(-sizes)[:4]
    centres = {b: ndi.center_of_mass(label == b) for b in big}
    wanted = min(big, key=lambda b: abs(centres[b][0] - h * (0.75 if low else 0.25)) + abs(centres[b][1] - w * (0.75 if right else 0.25)))
    solid = ndi.binary_dilation(label == wanted, iterations=2)
    ys, xs = np.where(solid)
    figure = np.where(solid[..., None], rgba, 0)
    figure[..., :3] = rgba[..., :3]
    return figure[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def feet(figure, tail_in_the_middle):
    # the lowest line of the figure; of one with a hanging tail: beside it
    solid = figure[..., 3] > 128
    middle, wide = body_middle(figure), figure.shape[1]
    if tail_in_the_middle: solid = solid.copy(); solid[:, int(middle - 0.085 * wide):int(middle + 0.085 * wide)] = False
    return np.where(solid.any(1))[0].max()

def body_middle(figure):
    tall = figure.shape[0]
    xs = np.where(figure[int(0.55 * tall):int(0.72 * tall), :, 3] > 128)[1]
    head = np.where(figure[int(0.1 * tall):int(0.2 * tall), :, 3] > 128)[1]
    return (np.median(xs) + 3 * np.median(head)) / 4

def placed(figure, tail):
    # -> premultiplied cell with the figure in it
    floor, middle = feet(figure, tail), body_middle(figure)
    scale = TALL * CELL / floor
    flat = figure / 255
    flat[..., :3] *= flat[..., 3:]
    fine = cv2.GaussianBlur(flat, (0, 0), 0.4 / scale) if scale < 0.7 else flat
    move = np.float32([[scale, 0, CELL / 2 - middle * scale], [0, scale, FLOOR * CELL - floor * scale]])
    return cv2.warpAffine(fine, move, (CELL, CELL), flags=cv2.INTER_LINEAR)

def job(args):
    folder, species = args
    dragons.HOLE_NEAR = 0 if species in FULL_WINGS else 26
    poses, turns = (Image.open(folder / f'{species}-{kind}.png') for kind in ('poses', 'turns'))
    front = placed(quarter(poses, True, True), False)
    half = placed(quarter(turns, True, species not in UPPER_HALF_BACK), False)
    back = placed(quarter(turns, False, False), True)
    if species not in OWN_WINGS:
        # the wings of the view from behind, mirrored and a little in the shade, behind the body
        wings = back[:, ::-1].copy()
        ys, xs = np.mgrid[0:CELL, 0:CELL] / CELL
        aside = np.clip((np.abs(xs - 0.5) - 0.055) / 0.02, 0, 1) * np.clip((0.60 - ys) / 0.02, 0, 1) * np.clip((ys - 0.29) / 0.02, 0, 1)
        wings *= aside[..., None]
        wings[..., :3] *= (0.9, 0.9, 0.94)
        front = front + wings * (1 - front[..., 3:])
    strip = np.concatenate([front, half, back], axis=1)
    colour = strip[..., :3] / np.maximum(strip[..., 3:], 1e-3)
    out = ROOT / 'public/art/dragons/turns'
    out.mkdir(exist_ok=True)
    Image.fromarray((np.dstack([colour, strip[..., 3:]]).clip(0, 1) * 255).round().astype(np.uint8)).save(out / f'{species}.webp', quality=86, method=6)
    return species

if __name__ == '__main__':
    folder = Path(sys.argv[1])
    names = sys.argv[2:] or re.findall(r'"(\w+)": \{"stand"', (ROOT / 'src/data/dragonArt.js').read_text(encoding='utf8'))
    with Pool(6) as pool:
        for species in pool.imap(job, [(folder, name) for name in names]): print(species, flush=True)
