"""A piece of land as numbers, and what the eye of the meeting places sees of it (src/data/meetings.js: STAGE): that eye is 1.75 over the ground and 8 away from where the dragon
stands. Lengths are the world's own units, x to the right, `far` away from the eye along the ground. Used by build-meadows.py."""
import numpy as np

WIDE, HIGH = 2944, 1344       # px of a painting for every window
HORIZON = 0.45                # share of its height; with it the painting hangs as it was painted (hangRelief in src/scene3d/relief.js draws nothing out)
EYE, BACK = 1.75, 8.0
TALLEST = 5                   # STAGE.tallest: so far above the dragon's feet the painting reaches
LENS = HIGH * HORIZON / (TALLEST - EYE) * BACK  # px: a length at the distance `far` is LENS / far px to a unit
SLOPE = 1.7                   # of the numbers of a relief: nearness grows by so much from the horizon to the lower edge of level ground, shares


def step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


class Land:
    """height(x, far) -> how high the land lies there. After that, for every px: ground (is it seen there at all), far, x, faces (right, up, towards the child)"""

    def __init__(self, height, farthest):
        self.height, self.farthest = height, farthest
        self.fars = np.geomspace(3.2, farthest, 1400)
        across = (np.arange(WIDE) + 0.5 - WIDE / 2) / LENS
        rows = self.row(self.height(across[None] * self.fars[:, None], self.fars[:, None]), self.fars[:, None])
        self.over = np.minimum.accumulate(rows, 0)                      # the row over which nothing nearer is seen
        found = np.stack([np.interp(-np.arange(HIGH), -self.over[:, c], np.arange(len(self.fars)), left=0, right=len(self.fars)) for c in range(WIDE)], 1)
        self.ground = found < len(self.fars) - 1.5
        self.far = np.interp(found, np.arange(len(self.fars)), self.fars).astype(np.float32)
        self.x = (across[None] * self.far).astype(np.float32)
        e = 0.01 * self.far
        right, away = [(self.height(self.x + a, self.far + b) - self.height(self.x - a, self.far - b)) / (2 * e) for a, b in ((e, 0), (0, e))]
        faces = np.dstack([-right, np.ones_like(right), away])          # what rises away from the child faces the child
        self.faces = (faces / np.linalg.norm(faces, axis=2, keepdims=True)).astype(np.float32)

    @staticmethod
    def row(high, far):
        return HIGH * HORIZON - (high - EYE) * LENS / far

    def seen(self, x, far):
        """-> px across, px down, px to a unit there, and whether that spot of the ground is seen"""
        u, v = WIDE / 2 + x / far * LENS, float(self.row(self.height(np.float64(x), np.float64(far)), far))
        return u, v, LENS / far, v <= self.over[np.searchsorted(self.fars, far).clip(0, len(self.fars) - 1), int(np.clip(u, 0, WIDE - 1))] + 3


def nearness(far):
    """What a knot of a relief holds for something so far away, 0 .. 1 (reliefMesh in src/scene3d/relief.js reckons it back)."""
    return SLOPE * EYE * BACK * HORIZON / (TALLEST - EYE) / np.asarray(far, np.float64)
