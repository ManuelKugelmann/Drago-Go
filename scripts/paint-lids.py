"""Closed eyes for the dragons seen from the front: python scripts/paint-lids.py [species ...]
Takes the first cell of public/art/dragons/turns/<species>.webp (made by cut-turns.py), covers both eyes with the skin
around them, draws the shut lids and puts the picture behind the three views as a fourth cell. Without a species it also
writes where the eyes lie: src/data/dragonEyes.js. Can be run again.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
TURNS = ROOT / 'public/art/dragons/turns'
CELL, FINE = 320, 4
# a place inside each eye, px of the cell
EYES = {
    'blattwedel': ((147, 84), (176, 83)), 'duenenhuepfer': ((149, 80), (179, 80)), 'echohorn': ((149, 87), (179, 86)),
    'farnfluegel': ((146, 78), (173, 77)), 'felsenpurzel': ((150, 89), (185, 88)), 'flackerschweif': ((148, 86), (178, 85)),
    'frostling': ((145, 88), (186, 86)), 'funkenfloh': ((146, 88), (186, 87)), 'gipfelgucker': ((148, 80), (177, 79)),
    'glitzerfirn': ((146, 82), (175, 82)), 'glutnase': ((147, 88), (185, 87)), 'kaktuskralle': ((147, 84), (184, 84)),
    'kieselkopf': ((145, 91), (188, 90)), 'kohlebauch': ((148, 83), (180, 82)), 'moosruecken': ((147, 89), (179, 89)),
    'perlenauge': ((140, 103), (179, 102)), 'pilzhuetchen': ((138, 103), (182, 103)), 'plitschling': ((145, 85), (187, 85)),
    'sandschnauz': ((147, 86), (187, 86)), 'schneeflitz': ((147, 90), (176, 90)), 'seerosenschweif': ((146, 85), (174, 84)),
    'sonnenschuppe': ((138, 100), (172, 99)), 'wellenwusel': ((148, 79), (175, 78)), 'zapfenzahn': ((146, 90), (185, 89)),
}

# where the outline of the head runs into an eye: measured by hand, middle x, y and half its width and height, shares of the cell
BY_HAND = {'funkenfloh': [[0.4562, 0.2799, 0.0344, 0.0334], [0.5890, 0.2737, 0.0281, 0.0310]]}


def eye_around(face, solid, x, y):
    """-> the mask of one eye: what lies around the place and is not skin, nor the outline of the head, and the colour of the skin beside it."""
    ys, xs = np.mgrid[0:CELL, 0:CELL]
    far = np.hypot(xs - x, (ys - y) * 0.9)
    ring = face[(far > 14) & (far < 19) & solid]
    light = ring @ (0.3, 0.59, 0.11)
    middle = np.median(ring, axis=0)
    ring = ring[np.abs(light - np.median(light)) < 0.12]
    skin = np.median(ring, axis=0) if len(ring) else middle
    other = (np.abs(face - skin).max(2) > 0.13) & (np.hypot((xs - x) / 12.5, (ys - y) / 14) < 1) & solid
    other = ndi.binary_opening(ndi.binary_fill_holes(ndi.binary_closing(other, iterations=1)), iterations=2)
    label, found = ndi.label(other)
    if not found: raise SystemExit('no eye found')
    near = min(range(1, found + 1), key=lambda one: far[label == one].min() - 0.02 * (label == one).sum())
    return label == near, skin


def shut(front, eyes):
    """front: RGBA 0 to 1. eyes: a place in each of them. -> the same with closed eyes, and the box of each eye: middle, half its size."""
    boxes = []
    rgb = front[..., :3].copy()
    solid = ndi.binary_erosion(front[..., 3] > 0.9, iterations=4)
    for x, y in eyes:
        mask, skin = eye_around(front[..., :3], solid, x, y)
        ys, xs = np.nonzero(mask)
        left, right, top, low = xs.min(), xs.max(), ys.min(), ys.max()
        boxes.append([(left + right + 1) / 2, (top + low + 1) / 2, (right - left + 1) / 2, (low - top + 1) / 2])
        cover = np.clip(cv2.GaussianBlur((ndi.binary_dilation(mask, iterations=2) & solid).astype(np.float32), (0, 0), 0.8) * 1.5, 0, 1)
        down = np.clip((np.arange(CELL) - top) / max(1, low - top), 0, 1)[:, None, None]
        lid = skin * (1.05 - 0.13 * down) # a lid is round: a little darker towards its edge
        rgb = rgb * (1 - cover[..., None]) + lid * cover[..., None]
        wide, middle, line = (right - left) / 2, (left + right) / 2, top + 0.60 * (low - top)
        ink = np.zeros((CELL * FINE, CELL * FINE), np.float32)
        t = np.linspace(-1, 1, 60)
        way = np.stack([middle + t * wide * 0.92, line + (1 - t ** 2) * wide * 0.42], 1)
        for (px, py), along in zip(way, t):
            cv2.circle(ink, (int((px + 0.5) * FINE), int((py + 0.5) * FINE)), int((0.55 + 0.75 * (1 - along ** 2)) * FINE), 1, -1, cv2.LINE_AA)
        ink = cv2.resize(ink, (CELL, CELL), interpolation=cv2.INTER_AREA)[..., None]
        rgb = rgb * (1 - ink) + np.array([0.09, 0.07, 0.08]) * ink
    return np.dstack([rgb, front[..., 3]]), boxes


def job(species):
    file = TURNS / f'{species}.webp'
    strip = np.asarray(Image.open(file).convert('RGBA'))[:, :3 * CELL]
    closed, boxes = shut(strip[:, :CELL].astype(np.float64) / 255, EYES[species])
    Image.fromarray(np.concatenate([strip, (closed.clip(0, 1) * 255).round().astype(np.uint8)], axis=1)).save(file, quality=90, method=4)
    return species, BY_HAND.get(species) or [[round(float(v) / CELL, 4) for v in box] for box in boxes]


if __name__ == '__main__':
    with Pool(6) as pool: found = pool.map(job, sys.argv[1:] or EYES)
    if not sys.argv[1:]:
        rows = ''.join(f'    {species}: {boxes},\n' for species, boxes in found)
        (ROOT / 'src/data/dragonEyes.js').write_text('// Both eyes in the painting from the front: middle x, y and half its width and height, shares of the cell.\n'
            '// Written by scripts/paint-lids.py, not by hand.\nexport const FRONT_EYES = {\n' + rows + '};\n', encoding='utf8', newline='\n')
