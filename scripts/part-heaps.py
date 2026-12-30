"""Takes the painted heaps before the openings of the main cavern (public/art/base/heap*.webp) apart into their stones, so that each lies at its own depth and is cleared away by itself:

    python scripts/part-heaps.py [<folder for pictures to check>]   -> src/data/heapStones.js

The outlines are found along the painted lines, from the seeds below: spots of a stone, px of the picture twice as large. All heaps but the one of the forest show the same stones.
Needs numpy, opencv, scipy, Pillow."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
FINE, LEAST = 1.1, 60  # px: how closely an outline is followed; and what is smaller than that is no stone
NEAR, FOOT = 16, .88     # px: so far from a stone what is painted still is a part of it; and above which share of the picture
GROUND = 'ground'      # what is painted under the stones, and what is not painted at all, belongs to none

# from the farthest to the nearest, in the order in which they can be taken away; front: they lie on the ledge before the opening
STONES = {
    'far5': [(966, 116)], 'far7': [(1110, 178)], 'far11': [(57, 194)], 'far2': [(437, 105)], 'far1': [(650, 65), (665, 160), (560, 90)], 'far3': [(243, 146)], 'gap': [(630, 400), (632, 425)], 'far12': [(16, 300)],
    'far4': [(883, 154)], 'far6': [(1008, 194)], 'far8': [(1200, 220), (1262, 250)], 'far14': [(510, 186)], 'far16': [(575, 240), (600, 212)], 'far9': [(316, 227)], 'far10': [(122, 251)], 'far15': [(794, 227)],
    'far19': [(1061, 251)], 'far13': [(397, 267)], 'far17': [(650, 300), (700, 270), (715, 330), (650, 365), (570, 290)], 'far20': [(1126, 308)], 'far18': [(932, 332)], 'far24': [(308, 405)], 'far25': [(995, 410), (1045, 455)],
    'far21': [(485, 420), (470, 350), (560, 360), (430, 470), (540, 450), (400, 470)], 'far22': [(790, 420), (700, 390), (860, 400), (820, 500), (780, 500), (740, 345)], 'far23': [(162, 397)],
    'far26': [(1155, 400), (1180, 340), (1200, 440), (1100, 420)],
    'front40': [(530, 545), (545, 590), (520, 580)], 'front39': [(745, 520), (780, 560), (712, 560)], 'front28': [(605, 530), (590, 590), (640, 470), (665, 570)], 'front27': [(40, 490), (60, 540), (20, 530)],
    'front33': [(1225, 540), (1262, 560), (1190, 560)], 'front29': [(308, 551)], 'front31': [(454, 567)], 'front30': [(154, 567)], 'front32': [(990, 550), (880, 570), (1100, 590), (950, 500)], 'front34': [(40, 600)],
    'front35': [(285, 605)], 'front42': [(240, 628)], 'front37': [(778, 606)], 'front36': [(688, 612)], 'front38': [(1160, 630), (1200, 630)],
    GROUND: [(20, 655), (400, 650), (700, 652), (1000, 652), (1270, 650)],
}
FOREST = {
    'far1': [(1240, 270), (1200, 180)], 'far2': [(475, 90), (510, 120)], 'far3': [(650, 40), (600, 130), (720, 110), (690, 190), (570, 60)], 'far4': [(850, 110), (940, 160), (840, 230)], 'far5': [(240, 130), (300, 190), (200, 200), (260, 260), (330, 320)],
    'far6': [(60, 240), (130, 220), (120, 310), (40, 330)], 'gap': [(820, 280), (815, 320), (640, 420), (780, 470)], 'far7': [(440, 270), (400, 330)], 'far8': [(960, 390), (990, 440), (930, 340)], 'far9': [(1100, 270), (1060, 330), (1150, 300), (1150, 380)],
    'far10': [(1230, 400), (1240, 480), (1190, 440)], 'far11': [(540, 440), (580, 410), (440, 420), (560, 470)],
    'far12': [(790, 200), (700, 250), (770, 260), (880, 220), (930, 230), (980, 300), (1040, 430), (880, 320), (1000, 200)], 'far13': [(20, 380), (150, 345), (300, 280), (400, 250), (200, 260), (215, 340), (240, 430), (300, 370), (350, 400)],
    'far14': [(100, 440), (60, 470), (145, 480), (200, 460)],
    'front15': [(820, 560), (780, 620), (870, 600)], 'front16': [(640, 480), (660, 560), (580, 590), (720, 540), (620, 630), (760, 600)], 'front17': [(350, 550), (330, 600), (390, 540), (430, 600)], 'front18': [(410, 500), (470, 570), (540, 630), (260, 560), (330, 640)],
    'front19': [(100, 560), (60, 590), (150, 620), (210, 600), (40, 520)], 'front20': [(560, 340), (430, 390), (300, 470), (210, 520), (120, 600), (60, 660)], 'front21': [(1140, 470), (1180, 500), (1220, 560)],
    'front22': [(390, 90), (460, 150), (560, 220), (700, 330), (850, 410), (960, 470), (1100, 560), (1220, 620), (390, 190), (520, 270), (700, 410), (820, 490), (960, 560), (1100, 640)], 'front23': [(940, 580), (1000, 590), (1050, 540), (1050, 640), (1090, 640), (960, 640)],
    GROUND: [(500, 662), (700, 660), (850, 664)],
}
# groups that also lie alone, at the feet of an open arch
GROUPS = {'stone': {'left': ('front30', 'front34', 'front42'), 'right': ('front32', 'front38')}, 'forest': {'left': ('front16',), 'right': ('front17',)}}
THIN, SPIKY = 3, {'front38': 7}  # px: what is thinner than that is no part of a stone; and where painted ground sticks to one
PILES = {'stone': (STONES, ('heap', 'heap-ice', 'heap-mountain')), 'forest': (FOREST, ('heap-forest',))}


def lines(picture):
    """How much of a drawn line there is at every spot, 0 .. 1 and a little more."""
    grey = picture[..., :3] @ np.float32((.3, .59, .11)); drawn = cv2.morphologyEx(grey, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))); soft = cv2.GaussianBlur(picture[..., :3], (0, 0), 1)
    steps = sum(np.hypot(cv2.Sobel(soft[..., c], cv2.CV_32F, 1, 0), cv2.Sobel(soft[..., c], cv2.CV_32F, 0, 1)) for c in range(3))
    return np.clip(drawn / np.percentile(drawn, 99), 0, 1), np.clip(steps / np.percentile(steps, 99), 0, 1)


def parted(seeds, names):
    """-> for every spot of the picture the number of its stone, in the order of the seeds"""
    all_ = [np.asarray(Image.open(ROOT / f'public/art/base/{name}.webp').convert('RGBA')).astype(np.float32) for name in names]; high, wide = min(one.shape[0] for one in all_), all_[0].shape[1]
    drawn, steps = lines(all_[0][:high]); cost = drawn + .25 * steps + sum(.35 * lines(one[:high])[0] for one in all_[1:]); cost = cv2.GaussianBlur(cost, (0, 0), .7)
    marks = np.zeros((high, wide), np.int16)
    for number, spots in enumerate(seeds.values(), 1):
        spots = [(x // 2, y // 2) for x, y in spots]
        for a, b in zip(spots, spots[1:] + spots[-1:]): cv2.line(marks, a, b, number, 3)
    ground = list(seeds).index(GROUND) + 1; marks[all_[0][:high, :, 3] < 40] = ground; marks[high - 3:] = ground
    return ndi.watershed_ift((np.clip(cost, 0, 2) * 32000).astype(np.uint16), marks, structure=np.ones((3, 3))), all_[0][:high]


def outlines(name):
    seeds, names = PILES[name]; stones, picture = parted(seeds, names); high, wide = stones.shape; found = []; clean = np.zeros_like(stones); ground = list(seeds).index(GROUND) + 1
    for number, one in enumerate(seeds, 1):
        if number != ground: clean[cv2.morphologyEx((stones == number).astype(np.uint8), cv2.MORPH_OPEN, np.ones((SPIKY.get(one, THIN),) * 2, np.uint8)) > 0] = number
    away, (rows, columns) = ndi.distance_transform_edt(clean == 0, return_indices=True); lost = (clean == 0) & (picture[..., 3] > 200) & (away < NEAR); lost[int(high * FOOT):] = False
    clean[lost] = clean[rows[lost], columns[lost]]  # what is painted between them belongs to the nearest: no hole is seen
    for number, one in enumerate(seeds, 1):
        if one == GROUND: continue
        mask = cv2.dilate((clean == number).astype(np.uint8), np.ones((3, 3), np.uint8))  # with the line around it
        rings, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        for ring in sorted(rings, key=cv2.contourArea, reverse=True):
            if cv2.contourArea(ring) < LEAST: break
            found.append((one.startswith('front'), cv2.approxPolyDP(ring, FINE, True)[:, 0] + .5, next((group for group, all_ in GROUPS[name].items() if one in all_), None)))
    if len(sys.argv) > 1:
        shown = cv2.resize(picture[..., :3].astype(np.uint8), None, fx=2, fy=2)
        for front, ring, _ in found: cv2.polylines(shown, [np.round(ring * 2).astype(np.int32)], True, (0, 150, 60) if front else (255, 0, 90), 2, cv2.LINE_AA)
        Image.fromarray(shown).save(Path(sys.argv[1]) / f'parted-{name}.png')
    print(name, len(found), 'stones,', sum(front for front, _, _ in found), 'in front,', sum(len(ring) for _, ring, _ in found), 'points')
    return [(front, [round(1000 * float(share)) for x, y in ring for share in (x / wide, y / high)], group) for front, ring, group in found]


def main():
    rows = ''.join(f"    {name}: [\n" + ''.join(f"        {{ front: {str(front).lower()}, {f"group: '{group}', " if group else ''}outline: [{', '.join(map(str, ring))}] }},\n" for front, ring, group in outlines(name)) + '    ],\n' for name in PILES)
    (ROOT / 'src/data/heapStones.js').write_text('// Made by scripts/part-heaps.py: the stones of the heaps in public/art/base/heap*.webp, from the farthest to the nearest, which is the order in which they are cleared away.\n'
        '// front: it lies on the ledge before the opening, the others behind the arch. outline: x, y, x, y ... in thousandths of the picture. group: those of one group also lie alone, at the feet of an open arch.\n' f'export const STONES = {{\n{rows}}};\n', encoding='utf-8', newline='\n')


if __name__ == '__main__': main()
