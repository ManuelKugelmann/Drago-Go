"""Mends flaws in finished paintings of the meeting places, each at its place only:
  mountain-wide  a second, faint outline over the highest peak: cloud from around it stands there
  ice-wide       its lines had stairs: they are smoothed along their own way, what glitters stays; loose ends of lines in the openings are gone

  python scripts/mend-paintings.py [folder] [name …]     writes public/art/deep/<name>.webp and its sum in one-tone.json, or only pictures to look at into the folder
The paintings are taken from the commit BEFORE, so it can be run again. After carry_by_seam.py or one-tone.py made one of them anew, BEFORE is that commit.
"""
import hashlib, io, json, subprocess, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

NOTES = Path(__file__).resolve().parent / 'one-tone.json'
ART = NOTES.parent.parent / 'public/art'
BEFORE = 'eb4557b24'
PEAK = dict(  # px of the painting
    ridge=((664, 422), (673, 418), (681, 402.5), (701, 394), (712.5, 380.5), (722.5, 375), (726.5, 375), (731, 360.5), (738.5, 349.5), (753.5, 337), (771, 330.5), (774, 331.2), (779, 344)),
    ghost=((664, 422), (664, 396), (682, 380), (702, 372), (716, 356), (728, 354), (730, 340), (742, 326), (756, 318), (768, 311), (779, 311), (782, 344)),
)
REACH, SOFT = 6, 2.4  # px along a line that are taken together; px over which its way is measured
# remains of a cave wall that looked out past the front layer: their outline, and the box the sky or the slope is taken from
LOOSE = (
    (((120, 545), (222, 545), (230, 655), (212, 700), (205, 745), (188, 772), (232, 800), (285, 848), (120, 870)), (188, 530, 440, 850)),
    (((474, 545), (474, 690), (452, 740), (440, 765), (425, 800), (540, 840), (540, 545)), (300, 530, 474, 840)),
    (((2090, 545), (2148, 545), (2146, 700), (2150, 735), (2166, 765), (2185, 810), (2090, 830)), (2146, 530, 2318, 840)),
    (((2318, 545), (2320, 660), (2338, 700), (2345, 745), (2330, 780), (2290, 790), (2285, 818), (2398, 850), (2398, 545)), (2200, 530, 2345, 840)),
    (((620, 596), (702, 632), (708, 646), (703, 660), (703, 742), (714, 764), (697, 764), (676, 750), (655, 743), (620, 738)), (703, 560, 860, 764)),
    (((2720, 566), (2630, 597), (2627, 608), (2634, 624), (2630, 640), (2630, 727), (2614, 760), (2628, 766), (2655, 744), (2720, 727)), (2470, 560, 2630, 760)),
    (((838, 720), (850, 720), (910, 756), (910, 784), (866, 756), (838, 734)), (780, 700, 864, 790)),
    (((2436, 712), (2422, 712), (2396, 736), (2396, 764), (2414, 752), (2438, 730)), (2418, 690, 2500, 790)),
)


def painting(name):
    data = subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/{name}.webp'], cwd=ART, capture_output=True, check=True).stdout
    return np.asarray(Image.open(io.BytesIO(data))).astype(np.float32) / 255


def soft(field, px): return cv2.GaussianBlur(field, (0, 0), px)


def area(like, points): return cv2.fillPoly(np.zeros(like.shape[:2], np.uint8), [np.round(np.float32(points) * 16).astype(np.int32)], 1, cv2.LINE_8, 4)


def wider(mask, px): return cv2.dilate(mask, np.ones((2 * px + 1, 2 * px + 1), np.uint8))


def filled(colour, gap, around, keep=0):
    """What is around a gap goes on in it, softly; keep: where nothing changes."""
    around = np.float32(around); fill = np.zeros_like(colour); share = np.zeros(colour.shape[:2], np.float32)
    for px in (5, 9, 16, 30):  # from near by where there is something near by
        weight = soft(around, px); more = np.clip(weight * 6, 0, 1) * (1 - share); fill += soft(colour * around[..., None], px) / np.maximum(weight, 1e-4)[..., None] * more[..., None]; share += more
    much = np.maximum(soft(np.float32(gap), 1.6), gap) * (1 - keep) * np.clip(share * 20, 0, 1)
    return colour + (fill / np.maximum(share, 1e-4)[..., None] - colour) * much[..., None]


def without_ghost(colour):
    mountain = wider(area(colour, [*PEAK['ridge'], (840, 700), (560, 700)]), 1); ghost = wider(area(colour, PEAK['ghost']), 2) * (1 - mountain)
    return filled(colour, ghost, (ghost == 0) & (wider(mountain, 4) == 0), mountain)


def without_loose(colour):
    for points, (left, top, right, bottom) in LOOSE:
        gap = area(colour, points); around = np.zeros(gap.shape, bool); around[top:bottom, left:right] = True; colour = filled(colour, gap, around & (gap == 0))
    return colour


def smoothed(layer, seen):
    """layer: colours times how much is there, and that; seen: the whole picture, in which the lines are measured."""
    grey = cv2.cvtColor(seen, cv2.COLOR_RGB2GRAY); gx, gy = cv2.Sobel(grey, cv2.CV_32F, 1, 0), cv2.Sobel(grey, cv2.CV_32F, 0, 1)
    xx, yy, xy = soft(gx * gx, SOFT), soft(gy * gy, SOFT), soft(gx * gy, SOFT)
    way = 0.5 * np.arctan2(2 * xy, xx - yy) + np.pi / 2; sure = np.sqrt((xx - yy) ** 2 + 4 * xy * xy) / (xx + yy + 1e-6); strong = np.sqrt(xx + yy)
    tx, ty = np.float32(np.cos(way)), np.float32(np.sin(way)); ys, xs = np.mgrid[0:grey.shape[0], 0:grey.shape[1]].astype(np.float32)
    out, all_ = np.zeros_like(layer), 0
    for t in range(-REACH, REACH + 1):
        k = float(np.exp(-t * t / (0.5 * REACH * REACH))); out += k * cv2.remap(layer, xs + t * tx, ys + t * ty, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); all_ += k
    much = np.clip((sure - 0.55) / 0.3, 0, 1) * np.clip((strong - 0.06) / 0.12, 0, 1)
    return layer + (out / all_ - layer) * soft(np.float32(much), 1)[..., None]


def mended():
    yield 'mountain-wide-behind', without_ghost(painting('mountain-wide-behind'))
    behind, near = without_loose(painting('ice-wide-behind')), painting('ice-wide-near'); there = near[..., 3:]
    laid = np.dstack([near[..., :3] * there, there]); seen = behind * (1 - there) + laid[..., :3]
    for name, layer in (('ice-wide-behind', behind), ('ice-wide-near', laid)):
        done = smoothed(layer, seen if name.endswith('near') else behind)
        yield name, done if done.shape[2] == 3 else np.dstack([done[..., :3] / np.maximum(done[..., 3:], 1 / 255), done[..., 3:]])


if __name__ == '__main__':
    folder = next((Path(one) for one in sys.argv[1:] if Path(one).is_dir()), None); only = [one for one in sys.argv[1:] if not Path(one).is_dir()]; sums = json.loads(NOTES.read_text())
    for name, values in mended():
        if only and name not in only: continue
        picture = Image.fromarray((values.clip(0, 1) * 255).round().astype(np.uint8))
        if folder: picture.save(folder / f'{name}.png'); continue
        file = ART / f'deep/{name}.webp'; picture.save(file, quality=88, method=6); sums[f'deep/{name}'] = hashlib.sha1(file.read_bytes()).hexdigest(); print(name, file.stat().st_size)
    if not folder: NOTES.write_text(json.dumps(sums, indent=1) + '\n', newline='\n')
