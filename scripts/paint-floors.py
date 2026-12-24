# Paints the calm grounds of the adventure places, public/art/adventure/ground-<place>-<floor|low>.webp: broad brush patches from cool
# shade to warm light, with a little of the painted grounds of the map (public/art/map/ground/) on top. Seamless, 512 x 512.
# The rock and the water of the desert are the painted ones of the cave and the island in other colours.
# Run by hand: python scripts/paint-floors.py [name …]
import sys
from pathlib import Path
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
SIZE = 512

def waves(rnd, wide, stretch=1.0):
    # smooth random hills that go on across the edges, 0..1; wide: size of a hill in px, stretch: longer along x
    f = np.fft.fftfreq(SIZE) * SIZE
    x, y = np.meshgrid(f * stretch, f)
    hills = np.fft.ifft2(np.fft.fft2(rnd.normal(size=(SIZE, SIZE))) * np.exp(-(x ** 2 + y ** 2) * (wide / SIZE) ** 2 * 9)).real
    order = hills.ravel().argsort().argsort().reshape(SIZE, SIZE)
    return order / order.max()

def patches(rnd, colours, wide, stretch):
    # layers of paint from dark to light; each has a brushed edge: here sharp, there soft
    canvas = np.ones((SIZE, SIZE, 3)) * colours[0]
    rough, soft = waves(rnd, 5, 3), 0.05 + 0.3 * waves(rnd, 60) ** 2
    for i, colour in enumerate(colours[1:], 1):
        field = 0.84 * waves(rnd, wide / (1 + 0.2 * i), stretch) + 0.16 * waves(rnd, wide / 3, stretch) + 0.05 * (rough - 0.5)
        cover = np.clip((field - (0.16 + 0.68 * i / len(colours))) / soft, 0, 1)[..., None]
        canvas = canvas * (1 - cover) + np.array(colour) * cover
    return canvas

def floor(seed, colours, wide=62, stretch=1.7, over=None, share=0):
    canvas = patches(np.random.default_rng(seed), [[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in colours], wide, stretch)
    if over:
        light = np.asarray(Image.open(ART / f'map/ground/{over}.webp').convert('L')).astype(float)[..., None] / 128
        canvas *= 1 + (light - 1) * share
    return canvas

def dyed(name, colours):
    """A painted ground whose dark and light are kept, in other colours from dark to light."""
    light = np.asarray(Image.open(ART / f'adventure/ground-{name}.webp').convert('L').resize((SIZE, SIZE))).astype(float)
    low, high = np.percentile(light, (1, 99))
    steps = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in colours])
    at = ((light - low) / (high - low)).clip(0, 1)
    return np.stack([np.interp(at, np.linspace(0, 1, len(steps)), steps[:, k]) for k in range(3)], -1)

FLOORS = {
    'island-floor': lambda: floor(3, ['6aac4b', '78b64c', '86c04f', '94c954'], over='meadow', share=0.8),
    'island-low': lambda: floor(5, ['e2c48c', 'ebd09a', 'f1dcab', 'f7e8c2'], 66, 2.2, 'gravel', 0.25),
    'forest-floor': lambda: floor(7, ['659f65', '74ab68', '83b76d', '93c275'], 58, over='meadow', share=0.8),
    'forest-low': lambda: floor(9, ['a5845f', 'b4926a', 'c3a279', 'd0b28a'], 60, 2.2, 'gravel', 0.6),
    'snow-floor': lambda: floor(11, ['dceaf6', 'e9f2fa', 'f5f9fd', 'fefefe'], 72, 2.4),
    'desert-floor': lambda: floor(17, ['e3a95c', 'ecb96d', 'f3c77e', 'f9d796'], 74, 2.8, 'gravel', 0.2),
    'desert-low': lambda: floor(19, ['7fae4c', '92bd56', 'a6ca63', 'bcd676'], 54, over='meadow', share=0.8),
    'desert-wall': lambda: dyed('cave-wall', ['7a3d2a', 'a65a38', 'c97a49', 'e09a62', 'f0b97e']),
    'desert-water': lambda: dyed('island-water', ['2596a4', '35aeb6', '52c3c4', 'a5e8de']),
    'sky-floor': lambda: floor(23, ['dcd8f4', 'ebe8fb', 'f7f4fe', 'ffffff'], 66, 1.5),
    'sky-low': lambda: floor(29, ['efc3da', 'f6d3e3', 'fbe3ea', 'fff2ee'], 60, 2.0),
    'sky-water': lambda: floor(31, ['6ea6e6', '83b6ee', '9ac7f4', 'b8dafa'], 96, 2.6),
    'cave-floor': lambda: floor(13, ['666a8c', '75769a', '8583a6', '9791b1'], 64, 1.6, 'gravel', 0.6),
}

if __name__ == '__main__':
    for name, paint in FLOORS.items():
        if sys.argv[1:] and name not in sys.argv[1:]:
            continue
        out = ART / f'adventure/ground-{name}.webp'
        Image.fromarray(paint().clip(0, 255).round().astype(np.uint8)).save(out, quality=84, method=6)
        print(out.name, out.stat().st_size)
