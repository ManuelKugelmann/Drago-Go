"""Small faults of the cut banks of Brückenbauer (public/art/builder/bank-*.webp), once, after trim-banks.py and calm-rims.py of scripts/build-builder-lands.py:

- waterfalls as pale as the paper the banks were cut from had holes in them; a tree of one flat colour and a tuft of leaves hung in the air. Only the transparency of these files is written anew,
  their painting stays as it is, bit by bit.
- in the sky land the far side of a hill was one even dark plane: haze lies on it now, and strokes run down it.

  python scripts/mend-banks.py
"""
import io
import struct
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art' / 'builder'
# px of the picture: [left, top, right, bottom]
FILLED = {'water-r-left': [(95, 310, 135, 440), (285, 300, 330, 450), (415, 370, 462, 520), (530, 365, 560, 520)]}
GONE = {'sky-l-left': [(706, 550, 790, 625), (723, 625, 790, 682)], 'water-r-right': [(0, 560, 40, 660)]}
HILL, HAZE = ('sky-r-left', (400, 290, 770, 605)), np.float32([178, 197, 190])


def chunks(data):
    at = 12
    while at < len(data): size = struct.unpack('<I', data[at + 4:at + 8])[0]; yield data[at:at + 4], data[at + 8:at + 8 + size]; at += 8 + size + size % 2


def with_alpha(file, alpha):
    """The file with other transparency and the very same painting."""
    made = io.BytesIO(); Image.fromarray(np.dstack([np.zeros((*alpha.shape, 3), np.uint8), alpha]), 'RGBA').save(made, 'WEBP', quality=1, alpha_quality=90, method=6)
    new = dict(chunks(made.getvalue()))[b'ALPH']; body = b''.join(name + struct.pack('<I', len(one)) + one + b'\0' * (len(one) % 2) for name, one in ((name, new if name == b'ALPH' else one) for name, one in chunks(file.read_bytes())))
    file.write_bytes(b'RIFF' + struct.pack('<I', len(body) + 4) + b'WEBP' + body)


for name in [*FILLED, *GONE]:
    file = ART / f'bank-{name}.webp'; alpha = np.asarray(Image.open(file).convert('RGBA'))[..., 3].copy()
    for x0, y0, x1, y1 in FILLED.get(name, []): alpha[y0:y1, x0:x1] = 255
    for x0, y0, x1, y1 in GONE.get(name, []): alpha[y0:y1, x0:x1] = 0
    with_alpha(file, alpha); print(name, file.stat().st_size // 1024, 'KB')

name, (x0, y0, x1, y1) = HILL; file = ART / f'bank-{name}.webp'; whole = np.asarray(Image.open(file).convert('RGBA')).copy(); part = whole[y0:y1, x0:x1, :3].astype(np.float32)
even = np.median(part[70:170, 170:270].reshape(-1, 3), 0); plane = (np.abs(cv2.GaussianBlur(part, (0, 0), 1.5) - even).max(-1) < 14).astype(np.uint8)
plane = cv2.morphologyEx(cv2.morphologyEx(plane, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); plane = cv2.GaussianBlur(plane.astype(np.float32), (0, 0), 1.6)[..., None]
y, x = np.mgrid[0:y1 - y0, 0:x1 - x0].astype(np.float32); noise = np.random.default_rng(3).normal(size=(900, 900)).astype(np.float32); strokes = cv2.GaussianBlur(noise, (0, 0), sigmaX=26, sigmaY=2.2); strokes /= strokes.std()
down = cv2.warpAffine(strokes, cv2.getRotationMatrix2D((450, 450), -48, 1), (900, 900))[300:300 + y1 - y0, 300:300 + x1 - x0]  # as the slope falls
share = np.clip(0.3 + 0.35 * (np.minimum(y / 260, 1)) + 0.1 * (x / (x1 - x0)) + 0.05 * np.clip(np.round(down * 1.5) / 1.5, -1.6, 1.6), 0, 0.8)[..., None]
whole[y0:y1, x0:x1, :3] = (part + (HAZE - part) * share * plane).clip(0, 255) + 0.5; Image.fromarray(whole, 'RGBA').save(file, quality=86, method=6, alpha_quality=80); print(name, file.stat().st_size // 1024, 'KB')
