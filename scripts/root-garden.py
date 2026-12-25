# The foot of what stands on the lawn of the garden is cut by blades of grass, so it stands in the ground and not on it: public/art/garden/things/.
# Run by hand once after paint-garden.py (ground-colours.py, one-tone.py): python scripts/root-garden.py [step ...]   A second run cuts deeper.
import hashlib, json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'public/art/garden/things'
# How tall the blades before each thing are, px of the picture (3 to a unit)
BLADES = {'stones': 15, 'path': 13, 'flowers': 10, 'reeds': 16, 'bush': 18, 'berrybush': 16, 'arch': 16, 'tree': 24, 'beds': 11, 'fence': 12, 'bench': 12, 'nest': 11, 'pond': 9}
LEGS = {'arch', 'tree', 'fence', 'bench', 'bush', 'berrybush', 'reeds'}  # these touch the ground at their lowest points only; under all others the ground follows their edge

def blades(wide, tall, seed):
    """How high the grass stands over the ground in every column, px."""
    chance, high = np.random.default_rng(seed), np.zeros(wide, np.float32)
    x = np.arange(wide)
    for middle in np.arange(-4, wide + 4, 1.9):
        root, tip = middle + chance.normal(0, 1.2), middle + chance.normal(0, 3.2)
        half, up = chance.uniform(1.3, 2.7), tall * chance.uniform(0.25, 1.0) ** 1.4
        # a blade gets thinner towards its tip, and leans: seen from the side it is a slanted spike
        for share in np.linspace(0, 1, 9):
            at = root + (tip - root) * share; reach = half * (1 - share)
            high = np.where(np.abs(x - at) <= reach + 0.35, np.maximum(high, up * share), high)
    return high

def rooted(picture, tall, seed, legs):
    alpha = picture[..., 3]
    solid = (alpha > 90).astype(np.uint8)
    count, names = cv2.connectedComponents(solid, connectivity=8)
    row = np.arange(alpha.shape[0])[:, None]; cut = np.zeros(alpha.shape, np.float32)
    grass = blades(alpha.shape[1], tall, seed)
    for name in range(1, count):
        here = names == name
        if here.sum() < 60: continue
        foot = np.where(here.any(0), alpha.shape[0] - 1 - here[::-1].argmax(0), -1).astype(np.float32)
        # what hangs over is not cut
        lowest = foot.max() if legs else cv2.dilate(foot[None], np.ones((1, 2 * tall + 1)))[0]
        stands = np.clip(1 - (lowest - foot) / (1.6 * tall), 0, 1) * (foot >= 0)
        up = foot[None] - row
        cut = np.maximum(cut, np.clip(grass * stands - up + 0.5, 0, 1) * cv2.dilate(here.astype(np.uint8), np.ones((3, 3))))
    out = picture.astype(np.float32); out[..., 3] *= 1 - cut
    return out.round().astype(np.uint8)

def noted(files):
    """What was toned already keeps its notes, so ground-colours.py and one-tone.py do not tone it once more."""
    for name in ('ground-colours', 'one-tone'):
        notes = Path(__file__).resolve().parent / f'{name}.json'; known = json.loads(notes.read_text())
        known.update({key: hashlib.sha1(file.read_bytes()).hexdigest() for file in files if (key := f'garden/things/{file.stem}') in known})
        notes.write_text(json.dumps(known, indent=1, sort_keys=name == 'one-tone') + '\n')

if __name__ == '__main__':
    done = []
    for number, (step, tall) in enumerate(BLADES.items()):
        if len(sys.argv) > 1 and step not in sys.argv[1:]: continue
        for file in sorted(OUT.glob(f'{step}-*.webp')):
            Image.fromarray(rooted(np.asarray(Image.open(file).convert('RGBA')), tall, 7 + number, step in LEGS)).save(file, quality=84, method=6)
            done.append(file); print(file.name)
    noted(done)
