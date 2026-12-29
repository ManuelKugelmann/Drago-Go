"""Leaves that were painted on a grey ground come out nearly grey. Here they get the green of the garden back; blossoms, wood, earth and the dark lines stay."""
import cv2
import numpy as np

GREEN, FRESH = (98, 74), 0.42  # hue of a leaf in the shade and in the light; how much colour a leaf has at least
LEAF = (48, 190)              # hues that belong to a leaf, however faint they are
LIGHT = 1.08


def greened(points, much=1.0):
    """points: RGBA 0..255, cut out already."""
    h, s, v = np.moveaxis(cv2.cvtColor(points[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2HSV), 2, 0)
    ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
    leaf = ramp(h, LEAF[0] - 8, LEAF[0] + 4) * ramp(-h, -LEAF[1] - 15, -LEAF[1]) * ramp(s, 0.015, 0.05) * ramp(v, 0.12, 0.3) * ramp(-v, -0.93, -0.82)
    leaf = cv2.GaussianBlur(leaf.astype(np.float32), (0, 0), 0.8) * much
    hue = GREEN[0] + (GREEN[1] - GREEN[0]) * ramp(v, 0.25, 0.75)
    new = cv2.cvtColor(np.dstack([hue, np.maximum(s, FRESH - 0.12 * ramp(v, 0.45, 0.8)), np.clip(v * LIGHT, 0, 1)]).astype(np.float32), cv2.COLOR_HSV2RGB) * 255
    out = points.astype(np.float32).copy()
    out[..., :3] += (new - out[..., :3]) * leaf[..., None]
    return out.clip(0, 255).astype(np.uint8)
