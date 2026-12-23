"""Lightens the back of a head that was painted much darker from behind than from the side, so a dragon has one skin all round and other
colours (src/dragons/painted/colours.js) can tell it from the horns. By hand: where that skin lies in the strip of turned views, px.
Changes public/art/dragons/turns/<species>.webp once; a head that is light enough stays. Then: bare-heads.py and puff-dragons.py for the species.
Run:  python scripts/pale-heads.py
"""
import cv2
import numpy as np
from PIL import Image

TURNS = 'public/art/dragons/turns/'
WHERE = {'schneeflitz': [
    [(469, 60), (483, 52), (491, 56), (499, 72), (501, 86), (497, 112), (453, 112), (448, 90), (455, 76), (465, 72)],
    [(788, 62), (800, 52), (813, 60), (824, 76), (831, 90), (830, 104), (780, 108), (781, 88), (777, 74)]]}
LINES, SKIN, PLAY = (0.56, 0.64), (0.85, -0.012, -0.026), 0.35  # OKLab. What is darker is a line or a spine; the skin as it is from the side; how much of the painted light and shade stays
TO_LMS = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
TO_LAB = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])


def soft(edges, values):
    t = np.clip((values - edges[0]) / (edges[1] - edges[0]), 0, 1)
    return t * t * (3 - 2 * t)


for species, places in WHERE.items():
    strip = np.asarray(Image.open(f'{TURNS}{species}.webp').convert('RGBA')).astype(np.float32) / 255
    rgb = strip[..., :3]
    lab = np.cbrt(np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4) @ TO_LMS.T) @ TO_LAB.T
    mask = np.zeros(strip.shape[:2], np.float32)
    for place in places:
        cv2.fillPoly(mask, [np.array(place, np.int32)], 1.0)
    skin = lab[..., 0][(mask > 0.5) & (lab[..., 0] > LINES[1])]
    if np.median(skin) > SKIN[0] - 0.04:
        print(species, 'is light enough')
        continue
    much = cv2.GaussianBlur(mask, (0, 0), 1.2) * soft(LINES, lab[..., 0])
    lab += much[..., None] * (np.array(SKIN) + PLAY * (lab - np.median(lab[mask > 0.5], axis=0)) - lab)
    linear = (lab @ np.linalg.inv(TO_LAB).T) ** 3 @ np.linalg.inv(TO_LMS).T
    made = np.where(linear <= 0.0031308, 12.92 * linear, 1.055 * np.maximum(linear, 1e-6) ** (1 / 2.4) - 0.055)
    out = np.where(much[..., None] > 0.002, made, rgb).clip(0, 1)
    Image.fromarray((np.dstack([out, strip[..., 3]]) * 255).round().astype(np.uint8)).save(f'{TURNS}{species}.webp', quality=92, method=6)
    print(species, 'skin', float(np.median(skin)))
