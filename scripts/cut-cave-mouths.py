"""The ways into the rock in "Rechenhöhle", public/art/things/cave-mouth.webp (dark) and cave-mouth-lit.webp (its lantern burns): the tunnel out of the painting
of the tidy cave (game-tidy.webp), its rim in the tone of the rock it stands in. Usage: python scripts/cut-cave-mouths.py"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
OUTSIDE = [(40, 1072), (8, 960), (0, 800), (0, 420), (22, 270), (92, 140), (215, 45), (390, 14), (560, 48), (680, 145), (748, 280), (768, 430), (768, 800), (756, 960), (716, 1072)]  # its outer edge in the painting
WAY = [(208, 905), (200, 700), (205, 520), (262, 372), (375, 300), (480, 345), (565, 470), (590, 640), (578, 905)]  # the way in, behind the inner arch
LANTERN = (155, 365)
HIGH, SIZE = 1090, (352, 500)


def mouth(lit):
    paint = np.asarray(Image.open(ART / 'game-tidy.webp').convert('RGB')).astype(np.float32)[:HIGH]; h, w = paint.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    inside = lambda points: cv2.distanceTransform(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array(points)], 1), cv2.DIST_L2, 5); soft = lambda lo, hi, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - lo) / (hi - lo), 0, 1))
    rock = np.asarray(Image.open(ART / 'adventure/ground-cave-wall.webp').convert('RGB')).reshape(-1, 3).mean(axis=0); grey = paint @ np.array((0.3, 0.59, 0.11), np.float32); cold = grey[..., None] / 128 * rock * 1.12
    edge, way = inside(OUTSIDE), cv2.GaussianBlur((inside(WAY) > 0).astype(np.float32), (0, 0), 16)
    if lit:
        near = np.exp(-(((x - LANTERN[0]) / 420) ** 2 + ((y - LANTERN[1]) / 620) ** 2)); warm = np.clip(soft(20, 130, edge) * (0.55 + 0.5 * near), 0, 1)[..., None]
        out = cold * (1 - warm) + paint * np.array((1.22, 1.12, 0.95)) * warm; out += np.array((70, 46, 14)) * (way * 0.9)[..., None]
    else:
        blown = np.exp(-(((x - LANTERN[0]) / 60) ** 2 + ((y - LANTERN[1]) / 66) ** 2)); dim = 1.25 - 0.40 * soft(30, 190, edge) - 0.45 * way - 0.45 * blown
        out = cold * dim[..., None] + np.array((20, 24, 40)) * (way * (0.45 + 0.75 * soft(420, 960, y)))[..., None]  # a soft blue dark, nothing to be afraid of
    sides = soft(0, 46, np.minimum(x, w - 1 - x)); alpha = soft(0, 26, edge) * sides * (1 - soft(HIGH - 130, HIGH - 20, y))
    small = cv2.resize(np.dstack([out.clip(0, 255) * alpha[..., None], alpha * 255]).astype(np.float32), SIZE, interpolation=cv2.INTER_AREA); small[..., :3] /= np.maximum(small[..., 3:] / 255, 1e-3)
    return Image.fromarray(small.clip(0, 255).round().astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    for name, lit in (('cave-mouth', False), ('cave-mouth-lit', True)):
        file = ART / f'things/{name}.webp'; mouth(lit).save(file, quality=84, method=6); print(name, file.stat().st_size)
