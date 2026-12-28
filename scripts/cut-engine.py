"""The ember trains of the station out of their paintings (local image model, exact side view on plain grey paper): public/art/station/<train>.webp, and <train>-glow.webp, only what shines in it.

  python scripts/cut-engine.py <folder with train10-arrow-6.png and train10-stream-6.png>
"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT, WIDE, FINE = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'station', 1200, 2
# px of the painting: rail: its upper edge; wheels: [x, y, radius], their steel is as pale as the paper; lamps: [x, y, radius], so far the lamp itself reaches, what is pale around it is its light on the paper; body: down to this line whatever is enclosed is painted, below it is seen through; gaps: [x, y] in a gap above it, all the same;
# pulled: [from, to], columns left out, so that the wagon hangs on the engine
TRAINS = {
    'arrow': dict(rail=703, pulled=[804, 812], lamps=[[176, 499, 30]], body=590,
        wheels=[[270, 640, 65], [420, 640, 65], [570, 640, 65], [726, 656, 48], [931, 657, 46], [1160, 656, 48]]),
    'stream': dict(rail=703, lamps=[[304, 306, 39], [231, 519, 22]], body=606, gaps=[[284, 385], [288, 420]],
        wheels=[[320, 648, 55], [440, 648, 56], [561, 647, 56], [730, 657, 47], [939, 657, 46], [1167, 656, 48]]),
}

def cut(name, rail, lamps, body, wheels, gaps=(), pulled=(0, 0)):
    picture = Image.open(Path(sys.argv[1]) / f'train10-{name}-6.png').convert('RGB').crop((0, 0, 1344, rail)); picture = Image.fromarray(np.delete(np.array(picture), slice(*pulled), 1))
    picture = np.array(picture.resize((picture.width * FINE, picture.height * FINE), Image.LANCZOS)).astype(np.float32); high = picture.shape[0]
    soft = cv2.GaussianBlur(picture, (0, 0), 0.8 * FINE); tint = soft[..., 0] - soft[..., 2]
    paper = (tint < 7) & (tint > -22) & (soft.min(-1) > 168)
    yy, xx = np.mgrid[:high, :picture.shape[1]] / FINE; near, lamp = np.zeros(paper.shape, bool), np.zeros(paper.shape, bool)
    for x, y, r in lamps:
        away = np.hypot(xx - x, yy - y); lamp |= away < r; near |= (away < 1.9 * r) & (soft.min(-1) > 150) & (tint < 60)
    tyre, spokes = np.zeros(paper.shape, bool), np.zeros(paper.shape, bool)
    for x, y, r in wheels: away = np.hypot(xx - x, yy - y); tyre |= (away < r) & (away > 0.8 * r); spokes |= away <= 0.8 * r
    labels, count = ndi.label((paper | (near & ~lamp)) & ~tyre); sizes = ndi.sum(labels > 0, labels, range(count + 1)); edge = np.unique(np.concatenate([labels[0], labels[:, 0], labels[:, -1]]))
    middle = np.array([0] + [c[0] for c in ndi.center_of_mass(labels > 0, labels, range(1, count + 1))])
    out = np.zeros(count + 1, bool); out[edge[edge > 0]] = True; out |= (sizes > 65 * FINE ** 2) & (middle > body * FINE)
    within = np.unique(labels[spokes]); out[within[(within > 0) & (sizes[within] > 7 * FINE ** 2)]] = True
    for x, y in gaps: out[np.setdiff1d(labels[(y - 4) * FINE:(y + 4) * FINE, (x - 3) * FINE:(x + 3) * FINE], [0])] = True
    keep = ndi.binary_opening(~ndi.binary_dilation(out[labels], iterations=FINE) | lamp, iterations=FINE + 1) | tyre & ~out[labels]
    holes = ndi.binary_fill_holes(keep) & ~keep; holes[body * FINE:] = False; keep |= holes & ~out[labels]
    parts, count = ndi.label(keep); sizes = ndi.sum(keep, parts, range(count + 1)); keep = (sizes > 1250 * FINE ** 2)[parts]
    foot = 6 * FINE; keep[-foot:] &= (tyre | spokes)[-foot:]  # what else lies on the rail is dirt
    alpha = np.clip(cv2.GaussianBlur(ndi.binary_erosion(keep, iterations=1).astype(np.float32), (0, 0), 0.7 * FINE), 0, 1)
    y, x = np.where(alpha > 0.5); box = (x.min() - 2, y.min() - 2, x.max() + 3, high)
    light = picture.max(-1) / 255; warm = np.clip((picture[..., 0] - picture[..., 2]) / 255 * 1.9 - 0.62, 0, 1) * np.clip((light - 0.72) / 0.28, 0, 1)
    warm = np.maximum(warm, np.clip((light - 0.93) / 0.07, 0, 1) * (cv2.GaussianBlur(warm, (0, 0), 10 * FINE) > 0.16)) * alpha
    halo = cv2.GaussianBlur(warm, (0, 0), 20 * FINE) * 0.9
    glow = np.clip(picture / 255 * warm[..., None] + halo[..., None] * np.array([1.0, 0.62, 0.24]), 0, 1); strength = glow.max(-1)
    for file, colour, a, quality in ((name, picture / 255, alpha, 84), (f'{name}-glow', glow / np.maximum(strength, 1e-3)[..., None], strength, 78)):
        one = Image.fromarray((np.clip(np.dstack([colour, a])[box[1]:box[3], box[0]:box[2]], 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
        one = one.resize((WIDE, round(one.height * WIDE / one.width)), Image.LANCZOS); one.save(OUT / f'{file}.webp', quality=quality, method=6, alpha_quality=85)
        print(file, one.size, (OUT / f'{file}.webp').stat().st_size // 1024, 'KB', 'box', [round(v / FINE) for v in box])

for name, how in TRAINS.items(): cut(name, **how)
