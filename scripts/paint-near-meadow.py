"""The meadow before the station as it goes on towards the child: public/art/station/meadow-near.webp, by code out of the painting behind it (deep/meadow-wide-behind), which ends
in high dark grass. The same grass comes nearer strip by strip, larger, from another place of the painting and darker; one strip begins behind the blades of the next.

  python scripts/paint-near-meadow.py
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
AT, HIGH, OUT = 1100, 1144, 0.55  # px of the painting: where the strip begins and how high it is (station.css, .station-near); px of the picture for one of them
GRASS = (1040, 1344)  # rows of the painting that are nothing but grass and flowers
STRIPS = [(1.3, 2492, 1110, 0.96), (1.65, 1858, 1235, 0.88), (2.1, 1449, 1390, 0.76), (2.6, 114, 1600, 0.64)]  # how much larger, from where on (px to the right: in the middle, where a phone looks, other flowers in every strip), its upper end (px of the painting), how light

def main():
    painting = np.array(Image.open(ART / 'deep/meadow-wide-behind.webp').convert('RGB')).astype(np.float32); wide = painting.shape[1]
    grass, random = painting[GRASS[0]:GRASS[1]], np.random.default_rng(7)
    out = np.zeros((HIGH, wide, 4), np.float32)
    for large, shift, top, light in STRIPS:
        strip = cv2.resize(np.roll(grass, -shift, 1), None, fx=large, fy=large, interpolation=cv2.INTER_CUBIC)[:, :wide] * light
        high = strip.shape[0]; blades = cv2.GaussianBlur(random.random((1, wide)).astype(np.float32), (0, 0), 5 * large)[0]; blades = (blades - blades.min()) / np.ptp(blades)
        waves = cv2.GaussianBlur(random.random((1, wide)).astype(np.float32), (0, 0), 90)[0]; waves = (waves - waves.min()) / np.ptp(waves)
        begins = (70 * blades + 60 * waves) * large; soft = 34 * large
        alpha = np.clip((np.arange(high)[:, None] - begins[None]) / soft, 0, 1); alpha = (alpha * alpha * (3 - 2 * alpha))[..., None]
        y = top - AT; part = slice(max(0, y), min(HIGH, y + high)); mine = slice(part.start - y, part.stop - y); a = alpha[mine]
        out[part, :, :3] = out[part, :, :3] * (1 - a) + strip[mine] * a; out[part, :, 3:] = np.maximum(out[part, :, 3:], a * 255)
    ends = np.clip((HIGH - np.arange(HIGH)) / 220, 0, 1)[:, None, None]; out[..., :3] = out[..., :3] * ends + np.array([18, 44, 34]) * (1 - ends)
    picture = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').resize((round(wide * OUT), round(HIGH * OUT)), Image.LANCZOS); to = ART / 'station/meadow-near.webp'
    picture.save(to, quality=72, method=6, alpha_quality=70); print(to.name, picture.size, to.stat().st_size // 1024, 'KB')

main()
