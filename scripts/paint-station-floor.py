"""The cavern the station stands in, as its floor goes on towards the child: public/art/station/cavern-near.webp, by code out of the painting behind it (deep/nests-wide-behind). Its lowest
rows, path, moss and ferns, come nearer strip by strip, larger round the point the path comes from and darker; one strip begins softly over the end of the one before it.

  python scripts/paint-station-floor.py
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
AT, HIGH, OUT = 1180, 1060, 0.55  # px of the painting: where the strip begins and how high it is (station.css, .station-near); px of the picture for one of them
ROWS, MIDDLE = (1130, 1344), 1000  # rows of the painting that are nothing but floor, and where in it the path runs to
STRIPS = [(1.32, 1196, 0.96), (1.75, 1290, 0.88), (2.3, 1418, 0.76), (3.0, 1590, 0.6)]  # how much larger, its upper end in px of the painting, how much of its light is left
DARK = np.array([14, 22, 20])  # what is under all that (station.css, .station-hills::before)

def main():
    painting = np.array(Image.open(ART / 'deep/nests-wide-behind.webp').convert('RGB')).astype(np.float32); wide = painting.shape[1]
    floor, random, out, seen = painting[ROWS[0]:ROWS[1]], np.random.default_rng(5), None, np.zeros((HIGH, wide, 1), np.float32)
    def wave(width):
        line = cv2.GaussianBlur(random.random((1, wide)).astype(np.float32), (0, 0), width)[0]
        return (line - line.min()) / np.ptp(line)
    for large, top, light in STRIPS:
        high = round(floor.shape[0] * large)
        strip = cv2.warpAffine(floor, np.float32([[large, 0, MIDDLE * (1 - large)], [0, large, 0]]), (wide, high), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) * light
        begins = (24 * wave(7 * large) + 34 * wave(80)) * large
        alpha = np.clip((np.arange(high)[:, None] - begins[None]) / (46 * large), 0, 1); alpha = (alpha * alpha * (3 - 2 * alpha))[..., None]
        y = top - AT; part = slice(max(0, y), min(HIGH, y + high)); mine = slice(part.start - y, part.stop - y)
        if out is None: out = np.zeros((HIGH, wide, 3), np.float32) + strip[-1:]; out[part] = strip[mine]  # its soft upper end lies over the painting itself, in its own colour
        else: out[part] = out[part] * (1 - alpha[mine]) + strip[mine] * alpha[mine]
        seen[part] = np.maximum(seen[part], alpha[mine])
    ends = np.clip((HIGH - np.arange(HIGH)) / 420, 0, 1)[:, None, None]; out = out * ends + DARK * (1 - ends)
    picture = Image.fromarray(np.clip(np.concatenate([out, seen * 255], 2), 0, 255).astype(np.uint8), 'RGBA').resize((round(wide * OUT), round(HIGH * OUT)), Image.LANCZOS); to = ART / 'station/cavern-near.webp'
    picture.save(to, quality=74, method=6, alpha_quality=70); print(to.name, picture.size, to.stat().st_size // 1024, 'KB')

main()
