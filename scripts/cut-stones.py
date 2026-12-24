"""Six stones out of one painted boulder (public/art/encounter/rock.webp): turned, pressed, bent, three cut off at the foot, each in a brown of its own.

  python scripts/cut-stones.py   -> public/art/things/stone-1..6.webp, 240 x 160, they reach the lower edge

Run by hand. The boulder is lit from the upper left; it is only turned so far that the light still comes from above.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
SIZE, FINE = (240, 160), 3
FOOT = 0.16    # so much of the height is cut off below the first three: they stand on the ground, the others lie on them, round as they are
STANDING = 3
BENT = 0.07    # how far the outline is bent, share of the height
EDGE = 0.012   # how wide the line along the cut is, share of the height
# turn in degrees; how wide for its height; brown: OKLab-like mix towards this colour; how much of the moss stays
STONES = [(-24, 1.45, (150, 128, 108), 0.7), (12, 1.6, (160, 142, 124), 0.5), (38, 1.35, (138, 120, 106), 0.8), (-46, 1.5, (152, 136, 122), 0.35), (62, 1.42, (144, 124, 104), 0.6), (0, 1.55, (166, 148, 130), 0.4)]


def bent(picture, seed):
    """Every spot a little beside itself, smoothly."""
    h, w = picture.shape[:2]
    chance = np.random.default_rng(seed)
    way = [cv2.resize(chance.uniform(-1, 1, (4, 5)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) * BENT * h for _ in 'xy']
    x, y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return cv2.remap(picture, x + way[0], y + way[1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)


def stone(rock, number, turn, wide, brown, moss):
    side = rock.shape[0]
    room = cv2.copyMakeBorder(rock, *[side // 3] * 4, cv2.BORDER_CONSTANT)
    middle = room.shape[1] / 2, room.shape[0] / 2
    one = bent(cv2.warpAffine(room, cv2.getRotationMatrix2D(middle, turn, 1), room.shape[1::-1], flags=cv2.INTER_CUBIC), number)
    rows, columns = np.flatnonzero((one[..., 3] > 0.5).any(1)), np.flatnonzero((one[..., 3] > 0.5).any(0))
    one = one[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1]
    stands = number <= STANDING
    if stands: one = one[:round(one.shape[0] * (1 - FOOT))]

    colour = (one[..., :3] / np.maximum(one[..., 3:], 1e-3)).clip(0, 1)
    light = colour @ [0.3, 0.59, 0.11]
    green = np.clip((colour[..., 1] - np.maximum(colour[..., 0] * 0.98, colour[..., 2] * 1.1)) / 0.06, 0, 1)[..., None] * moss
    tone = np.array(brown) / 255
    plain = tone * (0.28 + 1.25 * light[..., None]) / (0.28 + 1.25 * 0.55)
    colour = plain * (1 - green) + colour * [0.95, 0.92, 0.85] * green

    h, w = colour.shape[:2]
    up = (h - 1 - np.arange(h)) / h  # darker towards the ground, a line along the cut
    colour = colour * (0.72 + 0.28 * np.clip(up / 0.3, 0, 1))[:, None, None]
    if stands: colour[up < EDGE] = tone * 0.35
    flat = np.dstack([colour * one[..., 3:], one[..., 3]]).astype(np.float32)

    across, high = SIZE[0] * FINE - 6 * FINE, SIZE[1] * FINE - 3 * FINE
    if across / wide < high: high = round(across / wide)
    else: across = round(high * wide)
    small = cv2.resize(flat, (across, high), interpolation=cv2.INTER_AREA if across < w else cv2.INTER_CUBIC)
    sheet = np.zeros((SIZE[1] * FINE, SIZE[0] * FINE, 4), np.float32)
    left = (sheet.shape[1] - across) // 2
    sheet[-high:, left:left + across] = small
    sheet = cv2.resize(sheet, SIZE, interpolation=cv2.INTER_AREA).clip(0, 1)
    return np.dstack([(sheet[..., :3] / np.maximum(sheet[..., 3:], 1e-3)).clip(0, 1), sheet[..., 3]])


if __name__ == '__main__':
    rock = np.asarray(Image.open(ART / 'encounter/rock.webp').convert('RGBA')).astype(np.float32) / 255
    rock = np.dstack([rock[..., :3] * rock[..., 3:], rock[..., 3]])
    for number, how in enumerate(STONES, 1):
        Image.fromarray((stone(rock, number, *how) * 255).round().astype(np.uint8)).save(ART / f'things/stone-{number}.webp', quality=88, method=6)
