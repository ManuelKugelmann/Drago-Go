"""The store of "Aufräumhöhle" for wide windows, public/art/game-tidy-wide.webp, by code: the store is the kitchen of the home cleared out (game-tidy.webp out of
cave-pantry.webp), so it stands in the kitchen's wide painting, line on line, and the rooms at its sides take over its brighter light.

  python scripts/build-store-wide.py [target]      notes the picture for one-tone.py, or writes only the target
"""
import hashlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from tone import to_lab, to_rgb

HERE = Path(__file__).resolve().parent
ART = HERE.parent / 'public' / 'art'
LEFT, LAP = 640, 26  # where the upright painting lies in the wide one, and px over which one goes over into the other


def lab(name):
    return to_lab(np.asarray(Image.open(ART / f'{name}.webp').convert('RGB')).astype(np.float32) / 255)


def store():
    wide, kitchen, bare = lab('deep/cave-pantry-wide-behind'), lab('cave-pantry'), lab('game-tidy')
    high, across = kitchen.shape[:2]
    # how the store's tone answers the kitchen's where both show the same: the outer walls and the floor
    same = np.zeros((high, across), bool); same[:, :60] = same[:, -60:] = True; same[1040:, :] = True
    steps = np.linspace(0.12, 0.8, 18); pairs = [np.median(bare[same & (np.abs(kitchen[..., 0] - step) < 0.04)], 0) for step in steps]
    curve = cv2.GaussianBlur(np.array(pairs, np.float32)[:, None], (1, 5), 0)[:, 0]
    curve[:, 0] = np.maximum.accumulate(np.maximum(curve[:, 0], steps))
    before = np.array([np.median(kitchen[same & (np.abs(kitchen[..., 0] - step) < 0.04)], 0) for step in steps])
    lifted = wide.copy(); lifted[..., 0] = np.interp(wide[..., 0], np.r_[0, steps], np.r_[0.02, curve[:, 0]])
    for i in (1, 2): lifted[..., i] += np.interp(wide[..., 0], steps, curve[:, i] - before[:, i])
    floor = np.clip((np.arange(high) - 960) / 80, 0, 1)[:, None]; cool = np.minimum(lifted[..., 2], 0.006) - 0.006
    lifted[..., 2] -= cool * 0.75 * floor  # its floor is less blue than the kitchen's
    x = np.arange(wide.shape[1]); off = np.maximum(np.maximum(LEFT - x, x - LEFT - across), 0)
    share = (1 - 0.35 * np.clip(off / 640, 0, 1))[None, :, None]  # the lantern reaches the far walls less
    out = wide + (lifted - wide) * share
    inside = np.clip(np.minimum(x - LEFT, LEFT + across - x) / LAP, 0, 1); inside = (inside * inside * (3 - 2 * inside))[None, :, None]
    there = np.zeros_like(out); there[:, LEFT:LEFT + across] = bare
    return to_rgb(out * (1 - inside) + there * inside)


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / 'game-tidy-wide.webp'
    Image.fromarray((np.clip(store(), 0, 1) * 255 + 0.5).astype(np.uint8)).save(target, quality=80, method=6)
    print(target.stat().st_size // 1024, 'KB')
    if len(sys.argv) == 1:
        notes = HERE / 'one-tone.json'; known = json.loads(notes.read_text()); known['game-tidy-wide'] = hashlib.sha1(target.read_bytes()).hexdigest()
        notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
