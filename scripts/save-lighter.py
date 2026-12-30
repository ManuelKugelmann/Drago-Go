"""Large paintings as smaller files: saved once at quality 80, where nobody sees a difference at the size a phone shows them. Transparency stays bit for bit.

  python scripts/save-lighter.py [--write] [--sources <folder>] <name …>     names under public/art, such as deep/home; without --write it only measures

A file stays as it is if it would not get at least an eighth smaller, or if calm areas (sky, fog, lamplight) would get steps, which show at night first.
sources: a folder with lossless pictures; where one of them is the very same painting, it is saved from that instead of a second time.
What it has written is noted in lighter.json, so nothing is saved a third time; the sums in one-tone.json and ground-colours.json go along.
A painting made anew is not in there any more: its own script saves it at 80 straight from its source.
"""
import hashlib, io, json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ART, DONE, SUMS = HERE.parent / 'public/art', HERE / 'lighter.json', (HERE / 'one-tone.json', HERE / 'ground-colours.json')
QUALITY, SMALLER = 80, 0.88
CALM, STEP = 2.5, 1.3  # levels of 255: an area is calm where it varies less than this over some 10 px; so far it may be off, a few px taken together
SAME = 3.2  # levels: a lossless picture this near, with nothing painted over anywhere, is the source

sha = lambda data: hashlib.sha1(data).hexdigest()
soft = lambda field, px: cv2.GaussianBlur(field, (0, 0), px)


def seen(picture):
    """-> colours, and how much is there"""
    whole = np.asarray(picture.convert('RGBA')); return whole[..., :3].astype(np.float32), whole[..., 3]


def steps(old, new, there):
    """How far calm areas are off, a few px taken together: what the eye sees as a step or a stain."""
    grey, off = old.mean(2), soft((new - old).mean(2), 3); restless = np.sqrt(np.maximum(soft(grey * grey, 5) - soft(grey, 5) ** 2, 0)); calm = (restless < CALM) & (cv2.erode(there, np.ones((9, 9), np.uint8)) > 250)
    return float(np.percentile(np.abs(off)[calm], 99.9)) if calm.sum() > 2000 else 0.0


def source(name, picture, folder):
    old, there = seen(picture); best = None
    for file in sorted(folder.glob('*.png')) if folder else ():
        with Image.open(file) as other:
            if other.size != picture.size: continue
            off = np.sqrt((((seen(other)[0] - old) ** 2).mean(2) * (there > 8)).sum() / max(1, (there > 8).sum()))
            if off < SAME and (best is None or off < best[0]) and steps(old, seen(other)[0], there) <= STEP: best = off, file
    return best


def lighter(name, folder):
    data = (ART / f'{name}.webp').read_bytes(); picture = Image.open(io.BytesIO(data)); old, there = seen(picture); found = source(name, picture, folder); use = picture
    if found: use = Image.open(found[1]).convert('RGB'); old = seen(use)[0]; picture.mode == 'RGBA' and use.putalpha(picture.getchannel('A'))
    made = io.BytesIO(); use.save(made, 'webp', quality=QUALITY, alpha_quality=100, method=6); made = made.getvalue(); new, now = seen(Image.open(io.BytesIO(made)))
    why = 'transparency' if (now != there).any() else 'not smaller' if len(made) > SMALLER * len(data) else 'steps' if steps(old, new, there) > STEP else ''
    return name, data, made, why, steps(old, new, there), found and found[1].name


if __name__ == '__main__':
    asked = sys.argv[1:]; write = '--write' in asked; folder = Path(asked[asked.index('--sources') + 1]) if '--sources' in asked else None
    names = [one for one in asked if not one.startswith('--') and Path(one) != folder]; done = json.loads(DONE.read_text()) if DONE.exists() else {}
    names = [one for one in names if done.get(one) != sha((ART / f'{one}.webp').read_bytes())]; before = after = 0
    with ThreadPoolExecutor(4) as pool:
        for name, data, made, why, step, found in pool.map(lambda one: lighter(one, folder), names):
            print(f'{name:36} {len(data) // 1000:4} -> {len(made) // 1000:4} KB  steps {step:.2f}  {why and "stays: " + why}{"  from " + found if found else ""}'); before += len(data); after += len(data if why else made)
            if why or not write: continue
            (ART / f'{name}.webp').write_bytes(made); done[name] = sha(made)
            for file in SUMS:
                sums = json.loads(file.read_text())
                if name in sums: file.write_text(json.dumps({**sums, name: sha(made)}, indent=1) + '\n', newline='\n')
    print(f'{len(names)} files: {before // 1024} -> {after // 1024} KiB')
    if write: DONE.write_text(json.dumps(dict(sorted(done.items())), indent=1) + '\n', newline='\n')
