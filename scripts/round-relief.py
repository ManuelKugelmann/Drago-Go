# Makes the relief of the main cavern (public/art/deep/home.json) fit for an eye that walks along it (walkIn in src/base/hollow/window.js). Run once after stagger-joints.py:
#   python scripts/round-relief.py [--write]
# A knot that alone stands out from those round about it (the edge of a pillar, near and far row by row) would be seen as a comb: it takes their middle. And near rock is made one knot wider
# where it ends before something far behind it: the dark line painted along its edge then stays with it, instead of being drawn out over the wall behind.
import base64, json, sys
import numpy as np
from scipy.ndimage import median_filter, minimum_filter

RELIEF = 'public/art/deep/home.json'
ALONE, STEP = 40, 60  # units: so far a knot stands out; so far behind an edge something lies that does not belong to it
TIMES = 3  # so often: two rows beside each other need more than one round


def rounded(far):
    for _ in range(TIMES):
        middle = median_filter(far, size=3, mode='nearest')
        far = np.where(np.abs(far - middle) > ALONE, middle, far)
    near = minimum_filter(far, size=3, mode='nearest')
    return np.where(far - near > STEP, near, far)


if __name__ == '__main__':
    net = json.load(open(RELIEF, encoding='utf-8'))
    scale, across = net.get('scale', 1), net['to'] - net['from'] + 1
    far = np.frombuffer(base64.b64decode(net['far']), '<u2').reshape(net['rows'] + 1, across) / scale
    new = rounded(far)
    print(f'{np.mean(np.abs(new - far) > 1):.1%} of the knots changed; from {new.min():.0f} to {new.max():.0f}')
    if '--write' in sys.argv:
        net['far'] = base64.b64encode(np.round(new * scale).astype('<u2').tobytes()).decode()
        with open(RELIEF, 'w', encoding='utf-8', newline='\n') as file:
            json.dump(net, file, separators=(',', ':'))
