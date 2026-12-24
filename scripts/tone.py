"""Colours as OKLab, and black lines that take on the tone of what is beside them: for ground-colours.py and one-tone.py."""
import numpy as np
from scipy import ndimage as ndi

TO_LMS = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
TO_LAB = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
linear = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
encoded = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)


def lines_of(lab, seen, wide, rim=True):
    """How much every spot is part of a thin black line, 0 ... 1. wide: such a line at most, share of the picture. rim: the edge of a cut-out is one, too. -> it, and wide in px"""
    size = max(3, round(wide * max(lab.shape[:2])))
    bright = np.where(seen > 0.5, lab[..., 0], 0)
    line = np.clip((ndi.grey_closing(bright, footprint=np.hypot(*np.mgrid[-size:size + 1, -size:size + 1]) <= size) - bright - 0.06) / 0.1, 0, 1)
    if rim: line = np.maximum(line, np.clip((size * 0.7 - ndi.distance_transform_edt(seen > 0.5)) / 1.5, 0, 1))
    return line * np.clip((0.42 - lab[..., 0]) / 0.1, 0, 1), size


def own_lines(lab, seen, wide, rim=True, much=1.0):
    """Thin black lines take on the colour of what lies beside them, only deeper. much: 0 they stay, 1 they do so wholly."""
    line, size = lines_of(lab, seen, wide, rim)
    held = (seen * (1 - line))[..., None] + 1e-4
    beside = ndi.gaussian_filter(lab * held, (size, size, 0)) / ndi.gaussian_filter(held, (size, size, 0))
    deep = beside * [0.6, 0.85, 0.85]
    deep[..., 0] = np.maximum(deep[..., 0], lab[..., 0])
    return lab + (deep - lab) * line[..., None] * much


def to_lab(rgb):
    """rgb: 0 … 1 as in a picture. -> OKLab"""
    return np.cbrt(linear(rgb) @ TO_LMS.T) @ TO_LAB.T


def to_rgb(lab):
    return np.clip(encoded((lab @ np.linalg.inv(TO_LAB).T) ** 3 @ np.linalg.inv(TO_LMS).T), 0, 1)
