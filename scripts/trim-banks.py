"""Gives what ended in a fade or in a straight line on the banks of Brückenbauer an end of its own, once, after build-builder-lands.py has cut them anew: a hill or a wood that only one end of the painting
has goes down to its foot in the strip both ends share, and the pale bushes in the fire land have crowns.

  python scripts/trim-banks.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from join_ends import step, wavers

OUT = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'builder'
LAP = 112                      # px both ends share (WRAP cells of build-builder-lands.py)
# in the left bank's picture: which end of the painting has it, its rows, and the columns of its edge above and below
FADED = {'desert-l': ('left', (440, 584), (104, 40)), 'forest-l': ('right', (190, 566), (16, 84)), 'ice-l': ('left', (50, 300), (100, 14)), 'ice-r': ('left', (50, 300), (100, 14))}
BUSHES = ('fire-r-right', (560, 541, 665, 668), [(630, 552, 40), (652, 604, 40), (664, 640, 32)])  # left, top, right, lower end; crowns: column, row, size


def ended(a, who, rows, columns):
    (top, foot), high = rows, rows[1] - rows[0]; lap = a[top:foot, :LAP].copy(); cover = lap[..., 3]; y, x = np.mgrid[0:high, 0:LAP].astype(np.float32); fade = step(x / (LAP - 1)); part = fade if who == 'left' else 1 - fade
    alone = cv2.medianBlur((step((0.16 - np.abs(cover - part)) / 0.05) * 255).astype(np.uint8), 9) / 255  # as see-through as the fade alone: there the other end has nothing
    paper = np.median(lap[..., :3][(cover > 0.03) & (cover < 0.14) & (alone > 0.5)], 0); clean = ((lap[..., :3] - paper * (1 - part[..., None])) / np.maximum(part, 0.12)[..., None]).clip(0, 1)
    edge = np.interp(y, [0, high], columns) + wavers((high, LAP), 2, 4) * 2 + wavers((high, LAP), 7, 5) * 4; keep = step((x - edge if who == 'left' else edge - x) / 2.4 + 0.5)
    lap[..., :3] = np.where(alone[..., None] > 0.5, clean, lap[..., :3]); lap[..., 3] = cover * (1 - alone) + keep * alone * step(cover / np.maximum(part, 0.02) / 0.8)
    out = a.copy(); out[top:foot, :LAP] = lap; parts, _ = ndi.label(out[..., 3] > 0.02); small = np.bincount(parts.ravel()) < 400; out[..., 3] *= ~small[parts] | (parts == 0); return out


def crowned(a, box, crowns):
    x0, y0, x1, y1 = box; y, x = np.mgrid[y0:y1, x0:x1].astype(np.float32); part = a[y0:y1, x0:x1].copy(); inside = np.max([size - np.hypot(x - column, y - row) for column, row, size in crowns], 0) + wavers(part.shape[:2], 2, 6) * 2 + wavers(part.shape[:2], 5, 7) * 3
    ground = cv2.dilate((part[..., 0] > part[..., 1] * 1.3).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; ground &= y > 600; bush = (x < 652) & ~ground
    part[..., 3] *= np.where(bush, step(inside / 2.4 + 0.5), 1); out = a.copy(); out[y0:y1, x0:x1] = part; return out


def load(name): return np.asarray(Image.open(OUT / f'bank-{name}.webp').convert('RGBA')).astype(np.float32) / 255
def save(a, name): Image.fromarray((a.clip(0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(OUT / f'bank-{name}.webp', quality=88, method=6, alpha_quality=80); print(name, (OUT / f'bank-{name}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    for name, how in FADED.items(): save(ended(load(f'{name}-left'), *how), f'{name}-left')
    save(crowned(load(BUSHES[0]), *BUSHES[1:]), BUSHES[0])
