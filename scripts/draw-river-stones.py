"""The flat river stones of "Drachen-Paare", public/art/kit/river*.webp, by code alone: worn round, grained, with veins of quartz. Three kinds of them lie
face down with a sleeping dragon scratched into them; the polished sides stay light and calm, for a word lies on them. Usage: python scripts/draw-river-stones.py"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
W, H, FINE = 236, 192, 3
SUN = np.array((-0.46, -0.62, 0.64))
BACKS = {'river-back': ((126, 134, 138), 3), 'river-back-2': ((138, 143, 126), 8), 'river-back-3': ((154, 141, 126), 21)}
FRONTS = {'river': ((229, 217, 192), 5), 'river-blue': ((184, 200, 206), 6), 'river-good': ((170, 186, 132), 9), 'river-dim': ((199, 189, 175), 12)}


def noise(rng, shape, size, stretch=1):
    small = rng.standard_normal((max(3, int(shape[0] / size) + 3), max(3, int(shape[1] / size / stretch) + 3))).astype(np.float32)
    big = cv2.resize(small, shape[::-1], interpolation=cv2.INTER_CUBIC); return big / big.std()


def sleeper():
    """The lines of the lying dragon of the painted sheet, 0..1, as wide as a good half of the stone."""
    cell = Image.open(ART / 'dragons/frostling.webp').convert('RGBA').crop((0, 448, 448, 896)); cell = cell.crop(cell.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox())
    wide = round(0.66 * W * FINE); cell = np.asarray(cell.resize((wide, round(cell.height * wide / cell.width)), Image.LANCZOS)).astype(np.float32)
    light = np.where(cell[..., 3] > 128, cell[..., :3] @ np.array([.299, .587, .114], np.float32), 255).astype(np.float32)
    lines = np.clip((cv2.GaussianBlur(light, (0, 0), 9) - light - 14) / 34, 0, 1); out = np.zeros((H * FINE, W * FINE), np.float32)
    top, left = (H * FINE - lines.shape[0]) // 2 - 4, (W * FINE - wide) // 2; out[top:top + lines.shape[0], left:left + wide] = lines; return cv2.GaussianBlur(out, (0, 0), 1.6)


def stone(colour, seed, lines=None):
    rng = np.random.default_rng(seed); shape = H * FINE, W * FINE; y, x = np.indices(shape).astype(np.float32); u, v = x / shape[1] * 2 - 1, y / shape[0] * 2 - 1
    angle = np.arctan2(v, u); worn = 1 + sum(rng.uniform(-0.016, 0.016) * np.cos(k * angle + rng.uniform(0, 6)) for k in (2, 3, 4, 5))
    reach = (np.abs(u / 0.965) ** 2.7 + np.abs(v / 0.955) ** 2.7) ** (1 / 2.7) / worn  # 1 at its edge
    rough = lines is not None
    height = 46 * np.sqrt(np.clip(1 - reach ** (3.4 if rough else 5), 0, 1)) + (0.6 if rough else 0.3) * noise(rng, shape, 30) + (0.1 if rough else 0.05) * noise(rng, shape, 8)
    if rough: height -= 3.4 * lines
    height = cv2.GaussianBlur(height.astype(np.float32), (0, 0), 1.2); gy, gx = np.gradient(height); normal = np.dstack([-gx, -gy, np.ones(shape)]); normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    light = np.clip(normal @ SUN, 0, 1) / SUN[2]; shade = np.clip(0.42 + 0.58 * light, 0.3, 1.22)
    grain = noise(rng, shape, 60, 2.4) * 0.035 + noise(rng, shape, 14) * 0.02; paint = np.array(colour, np.float32) * (1 + grain * (1.5 if rough else 0.8))[..., None]
    paint += np.array((3.2, 0.6, -2.8)) * np.clip(noise(rng, shape, 90), -1.4, 1.4)[..., None] * (1 if rough else 0.5)  # warmer here, colder there
    if rough:
        lean, wave = rng.uniform(-0.5, 0.5), noise(rng, shape, 70) * 0.05
        for at, wide in ((rng.uniform(-0.75, -0.5), 0.028), (rng.uniform(0.5, 0.75), 0.014)): paint += (np.array((214, 210, 198)) - paint) * (0.55 * np.exp(-((v * 0.8 + u * lean + wave - at) / wide) ** 2) * np.clip(0.75 + 0.3 * noise(rng, shape, 22), 0, 1))[..., None]  # veins of quartz
    speck = cv2.GaussianBlur((rng.random(shape) > 0.9992).astype(np.float32), (0, 0), 1.5) * 12; paint *= (1 - np.clip(speck, 0, 1) * (0.26 if rough else 0.1))[..., None]
    out = paint * shade[..., None]; out = np.where((shade < 0.8)[..., None], out * (1 + (0.8 - shade)[..., None] * np.array((-0.1, 0, 0.22))), out)  # its shaded side is cooler
    if rough: out *= (1 - 0.62 * lines)[..., None]
    out *= (1 - 0.32 * np.clip((reach - 0.955) / 0.045, 0, 1))[..., None]
    soft = 2.2 / (shape[0] / 2); alpha = np.clip((1 - reach) / soft, 0, 1)
    small = cv2.resize(np.dstack([out.clip(0, 255) * alpha[..., None], alpha * 255]).astype(np.float32), (W, H), interpolation=cv2.INTER_AREA); small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
    return Image.fromarray(small.clip(0, 255).round().astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    dragon = sleeper()
    for name, (colour, seed) in {**BACKS, **FRONTS}.items(): file = ART / f'kit/{name}.webp'; stone(colour, seed, dragon if name in BACKS else None).save(file, quality=84, method=6); print(name, file.stat().st_size)
