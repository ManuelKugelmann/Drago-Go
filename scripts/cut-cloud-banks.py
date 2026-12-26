"""The clouds a dragon of the sky hides behind, public/art/encounter/cloud-high.webp and cloud-wide.webp: painted clouds of the map (map/clouds.webp) in the
cream and lavender of the land above the clouds, without their dark line. Usage: python scripts/cut-cloud-banks.py"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
CELL = (512, 320)
# which cloud of the sheet (across, down), the part of it that is taken (from, to), how large it becomes, how much of its width runs out at each side
BANKS = {'cloud-high': ((0, 0), (0.13, 0.87), (330, 0), 0.2), 'cloud-wide': ((0, 1), (0, 1), (384, 0), 0.06)}
TONES = [(0, (172, 178, 218)), (0.3, (200, 202, 230)), (0.5, (222, 218, 234)), (0.72, (246, 234, 224)), (1, (255, 247, 224))]  # shade … light, as painted in encounter-sky.webp
LINE = 9  # px of the dark line along the edge


def bank(place, part, size, out):
    left, top = place[0] * CELL[0], place[1] * CELL[1]; whole = np.asarray(Image.open(ART / 'map/clouds.webp').convert('RGBA').crop((left, top, left + CELL[0], top + CELL[1]))).astype(np.float32)
    solid = cv2.morphologyEx((whole[..., 3] > 128).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); inside = cv2.distanceTransform(cv2.copyMakeBorder(solid, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1]
    # the colours of the line are taken from what lies further in
    dark = (inside < LINE + 1).astype(np.uint8); light = cv2.inpaint(whole[..., :3].clip(0, 255).astype(np.uint8), dark * (inside > 0).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
    light = light @ np.array((0.45, 0.4, 0.15), np.float32); body = inside > LINE + 1; low, high = np.percentile(light[body], (2, 98)); light = np.clip((light - low) / (high - low), 0, 1)
    light = cv2.morphologyEx(light.astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))  # its fine lines go, the painted steps stay
    light = cv2.GaussianBlur(cv2.medianBlur(light, 5), (0, 0), 1.6)
    rgb = np.dstack([np.interp(light, [t for t, _ in TONES], [c[i] for _, c in TONES]) for i in range(3)])
    smooth = cv2.GaussianBlur((inside > LINE * 0.6).astype(np.float32), (0, 0), 2.2); alpha = np.clip((smooth - 0.5) * 3 + 0.5, 0, 1)
    rows = np.where(alpha.max(axis=1) > 0.1)[0]; a, b = (round(p * CELL[0]) for p in part); cut = np.s_[rows[0]:rows[-1] + 1, a:b]; rgb, alpha = rgb[cut], alpha[cut]
    side = np.clip(np.minimum(np.linspace(0, 1, b - a), np.linspace(1, 0, b - a)) / out, 0, 1); alpha = alpha * (side * side * (3 - 2 * side))[None]
    wide = size[0]; high = round(wide * alpha.shape[0] / alpha.shape[1]); small = cv2.resize(np.dstack([rgb * alpha[..., None], alpha * 255]), (wide, high), interpolation=cv2.INTER_AREA)
    small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3); return Image.fromarray(small.clip(0, 255).round().astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    for name, how in BANKS.items():
        picture = bank(*how); picture.save(ART / f'encounter/{name}.webp', quality=88, method=6); print(name, picture.size)
