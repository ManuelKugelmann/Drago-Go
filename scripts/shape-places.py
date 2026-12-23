"""Which way every spot of a painted place faces, so that light can fall on it from another side than the painter's (src/scene3d/stage.js).

  <python with torch and transformers> -B -X utf8 scripts/shape-places.py <folder> [place ...]

<folder> has the depth model in depth-anything-v2-small/, as for cut-places.py, which has to run before: this looks at its two layers in public/art/deep/.
Writes public/art/deep/<place>-near-shape.webp and <place>-behind-shape.webp: red = to the right, green = up, blue = towards the child, 128 = not at all.
"""
import importlib.util, json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

HERE = Path(__file__).parent
spec = importlib.util.spec_from_file_location('cut_places', HERE / 'cut-places.py')
places = importlib.util.module_from_spec(spec)
spec.loader.exec_module(places)
DEEP = places.ART / 'deep'
SMALLER = 2      # so many pixels of the painting are one here
SOFT = 2.2       # px: the model's own steps are smoothed away
FARTHEST = 0.02  # nearness of the sky: it has no form
JUMP = 1.5       # so many times farther within a few pixels: another thing
WIDE_VIEW = 1.35 # half the height of a painting, seen from as far as this many of it


def facing(near, horizon):
    """near: 1 / distance up to a factor -> the way every pixel faces: right, up, towards the child"""
    h, w = near.shape
    near = cv2.GaussianBlur(np.maximum(near, FARTHEST).astype(np.float32), (0, 0), SOFT * SMALLER)
    far = 1 / near
    x, y = (np.arange(w)[None] - w / 2) / h / WIDE_VIEW, (horizon * h - np.arange(h)[:, None]) / h / WIDE_VIEW
    at = np.dstack([x * far, y * far, -far]).astype(np.float32)
    across, down = [cv2.Scharr(at, cv2.CV_32F, *way) for way in ((1, 0), (0, 1))]
    normal = np.cross(across, -down)
    normal /= np.maximum(np.linalg.norm(normal, axis=2, keepdims=True), 1e-6)
    normal[(normal * at).sum(2) > 0] *= -1  # what is seen faces the eye
    # where one thing ends and another begins far behind it there is no side to be seen
    jump = cv2.dilate(far, np.ones((9, 9), np.uint8)) / cv2.erode(far, np.ones((9, 9), np.uint8))
    whole = cv2.GaussianBlur(np.clip((JUMP - jump) / (JUMP - 1.1), 0, 1), (0, 0), 3)
    flat = (np.clip((near - FARTHEST) / 0.03, 0, 1) * whole)[..., None]
    normal = normal * flat + np.array([0, 0, 1], np.float32) * (1 - flat)
    return normal / np.linalg.norm(normal, axis=2, keepdims=True)


def save(name, normal):
    h, w = normal.shape[:2]
    small = cv2.resize(normal.astype(np.float32), (w // SMALLER, h // SMALLER), interpolation=cv2.INTER_AREA)
    Image.fromarray(np.round(small * 127 + 128).clip(0, 255).astype(np.uint8)).save(DEEP / f'{name}-shape.webp', quality=82, method=6)


def shape(model, place):
    front, plate = [Image.open(DEEP / f'{place}-{layer}.webp') for layer in ('near', 'behind')]
    solid = np.asarray(front.convert('RGBA'), np.float32)[..., 3:] / 255
    whole = Image.fromarray((np.asarray(front.convert('RGB'), np.float32) * solid + np.asarray(plate.convert('RGB'), np.float32) * (1 - solid)).astype(np.uint8))
    horizon = json.loads((DEEP / f'{place}.json').read_text())['horizon']
    near, behind = places.nearness(model, whole), places.nearness(model, plate.convert('RGB'))
    top = np.percentile(near, 99.8)
    save(f'{place}-near', facing(near / top, horizon))
    save(f'{place}-behind', facing(behind / top, horizon))
    print(place, [round((DEEP / f'{place}-{layer}-shape.webp').stat().st_size / 1024) for layer in ('near', 'behind')], 'KB')


if __name__ == '__main__':
    model = places.AutoModelForDepthEstimation.from_pretrained(Path(sys.argv[1]) / 'depth-anything-v2-small', local_files_only=True).cuda().eval()
    for place in sys.argv[2:] or [file.stem for file in sorted(DEEP.glob('*.json'))]: shape(model, place)
