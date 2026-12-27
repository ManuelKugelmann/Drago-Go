"""Two more rocks for every land where dragons are met, out of our one painted boulder (public/art/encounter/rock.webp), so that not the same one lies there several times.

  python scripts/cut-rocks.py [folder]
A broad low one with a small one leaning on it (-2) and a tall narrow one (-3): turned, pressed and bent as in cut-stones.py, and in the materials of paint-meeting.py. Writes
encounter/rock-2, rock-3 (grey, with moss), rock-sand-2, -3, rock-fire-2, -3 and adventure/snow-rock-2, -3 (snow on what faces up).
"""
import hashlib, importlib, json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
cut, meeting = importlib.import_module('cut-stones'), importlib.import_module('paint-meeting')
FROST = ['#343943', '#59606c', '#828996', '#acb3bc', '#dfe4e8']
# each rock is put together from pieces: turn in degrees, seed of its bend, width and height (px), where its middle and its foot lie (px); the later one lies before the earlier
ROCKS = {2: ((400, 236), [(-38, 21, 316, 214, 168, 228), (34, 5, 176, 118, 306, 234)]), 3: ((262, 336), [(-68, 12, 214, 318, 122, 330), (18, 8, 118, 84, 200, 334)])}


def piece(rock, turn, seed, wide, high):
    """The boulder turned and bent, so many px large. Colours are mixed with their cover."""
    side = rock.shape[0]; room = cv2.copyMakeBorder(rock, *[side // 2] * 4, cv2.BORDER_CONSTANT); middle = room.shape[1] / 2, room.shape[0] / 2
    one = cut.bent(cv2.warpAffine(room, cv2.getRotationMatrix2D(middle, turn, 1), room.shape[1::-1], flags=cv2.INTER_CUBIC), seed); rows, columns = np.flatnonzero((one[..., 3] > 0.5).any(1)), np.flatnonzero((one[..., 3] > 0.5).any(0))
    return cv2.resize(one[rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1], (wide, high), interpolation=cv2.INTER_AREA).clip(0, 1)


def plain(art): return (art[..., :3] / np.maximum(art[..., 3:], 1e-3)).clip(0, 1)


def built(rock, size, parts, cover=None, piece=piece):
    """All pieces of a rock in one picture; the one behind lies in the shade of the one before it. cover(art, number): what comes over each piece by itself. piece: how one is made (grow-bushes.py has its own). -> RGBA, 0..1"""
    out = np.zeros((size[1], size[0], 4), np.float32)
    for k, (turn, seed, wide, high, middle, foot) in enumerate(parts):
        one = piece(rock, turn, seed, wide, high); left, top = middle - wide // 2, foot - high; laid = np.zeros_like(out); laid[top:top + high, left:left + wide] = one
        if cover: rgb, alpha = cover(np.dstack([plain(laid), laid[..., 3]]), k); laid = np.dstack([rgb * alpha[..., None], alpha]).astype(np.float32)
        if k: shade = np.roll(cv2.GaussianBlur(laid[..., 3], (0, 0), 9), -5, 0) * 0.45; out[..., :3] *= (1 - shade * (1 - laid[..., 3]))[..., None]
        out = laid + out * (1 - laid[..., 3:])
    up = (size[1] - 1 - np.arange(size[1])) / size[1]; out[..., :3] *= (0.78 + 0.22 * np.clip(up / 0.22, 0, 1))[:, None, None]
    return np.dstack([plain(out), out[..., 3].clip(0, 1)])


def sandy(one):
    """The colours of our sandstone, read off the two boulders that are the same but for their stone."""
    grey, sand = (np.asarray(Image.open(ART / f'encounter/{name}.webp').convert('RGBA')).astype(np.float32) / 255 for name in ('rock', 'rock-sand')); whole = grey[..., 3] > 0.95
    light = meeting.stretched(meeting.light_of(grey), grey[..., 3])[whole]; steps = np.linspace(0, 1, 15); near = np.abs(light[:, None] - steps[None]).argmin(1); stops = np.array([np.median(sand[whole][near == k][:, :3], 0) for k in range(15)])
    here = meeting.stretched(meeting.light_of(one), one[..., 3]); return np.dstack([np.interp(here, steps, stops[:, k]) for k in range(3)])


def snowed(art, seed):
    """Grey rock with a cap of snow: thick where the outline lies flat, thin where it is steep, in tongues at its lower edge."""
    alpha = art[..., 3]; h, w = alpha.shape; light = meeting.stretched(meeting.light_of(art), alpha) if (alpha > 0.9).any() else alpha; rgb = meeting.ramp(light, FROST); rng = np.random.default_rng(seed); y = np.arange(h, dtype=np.float32)[:, None]
    has = alpha > 0.5; top = np.where(has.any(0), has.argmax(0), h).astype(np.float32); inside = np.flatnonzero(has.any(0)); a, b = inside[0], inside[-1]; tall = np.ptp(np.flatnonzero(has.any(1)))
    calm = cv2.GaussianBlur(np.pad(top[a:b + 1], 40, mode='edge')[None], (0, 0), 7)[0, 40:-40]; steep = np.abs(np.gradient(calm)); wave = np.interp(np.arange(b - a + 1), np.linspace(0, b - a, 15), rng.uniform(0.55, 1.25, 15)); ends = np.clip(np.minimum(np.arange(b - a + 1), np.arange(b - a + 1)[::-1]) / (0.14 * (b - a)), 0, 1)
    thick = np.zeros(w, np.float32); thick[a:b + 1] = 0.25 * tall * wave * np.clip(1.15 - 0.75 * steep, 0, 1) * ends ** 0.8; thick = cv2.GaussianBlur(thick[None], (0, 0), 3)[0]; line = np.full(w, float(h), np.float32); line[a:b + 1] = calm
    lies = np.clip(line + thick - y + 0.5, 0, 1) * np.clip(y - (line - 0.10 * thick - 1) + 0.5, 0, 1) * (thick > 1.5); lies = cv2.GaussianBlur(lies.astype(np.float32), (0, 0), 0.8)
    share = np.clip((y - line) / np.maximum(thick, 1), 0, 1); side = (np.arange(w) - a) / max(1, b - a); fold = 0.10 * np.sin(np.linspace(0, 9, w) + seed); turned = np.clip((share + 0.55 * np.clip(side - 0.45, 0, 1)[None] + fold[None] - 0.74) / 0.05, 0, 1)[..., None]  # two tones with an edge between them
    white = np.array((0.97, 0.985, 1.0), np.float32) * (1 - turned) + np.array((0.80, 0.87, 0.95), np.float32) * turned
    under = np.clip(cv2.GaussianBlur(np.roll(lies, 6, 0), (0, 0), 3) - lies, 0, 1)[..., None]; rgb = rgb * (1 - 0.45 * under); rim = np.clip(cv2.dilate(lies, np.ones((3, 3))) - lies, 0, 1)[..., None] * 0.7; outer = np.clip(lies - cv2.erode(np.maximum(alpha, lies), np.ones((3, 3))), 0, 1)[..., None]
    rgb = rgb * (1 - rim) + np.array((0.36, 0.42, 0.52), np.float32) * rim; rgb = rgb * (1 - lies[..., None]) + white * lies[..., None]; rgb = rgb * (1 - 0.6 * outer) + np.array((0.30, 0.36, 0.46), np.float32) * 0.6 * outer; return rgb, np.maximum(alpha, lies)


def save(folder, name, rgb, alpha):
    ys, xs = np.nonzero(alpha > 0.03); whole = (np.dstack([rgb, alpha]).clip(0, 1) * 255).round().astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    (folder / name).parent.mkdir(parents=True, exist_ok=True); Image.fromarray(whole).save(folder / f'{name}.webp', quality=86, method=6)
    low = round(0.90 * whole.shape[0]); foot = np.flatnonzero(whole[low, :, 3] > 128); print(name, whole.shape[1], whole.shape[0], 'foot', round((foot[-1] - foot[0] + 1) / whole.shape[1], 2))


if __name__ == '__main__':
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else ART
    rock = np.asarray(Image.open(ART / 'encounter/rock.webp').convert('RGBA')).astype(np.float32) / 255; rock = np.dstack([rock[..., :3] * rock[..., 3:], rock[..., 3]])
    names = [f'{kind}-{number}' for kind in ('encounter/rock', 'encounter/rock-sand', 'encounter/rock-fire', 'adventure/snow-rock') for number in ROCKS]
    for number, (size, parts) in ROCKS.items():
        one = built(rock, size, parts); alpha = one[..., 3]
        save(folder, f'encounter/rock-{number}', one[..., :3], alpha); save(folder, f'encounter/rock-sand-{number}', sandy(one), alpha)
        save(folder, f'encounter/rock-fire-{number}', *meeting.fiery(one, 1.0)); white = built(rock, size, parts, lambda art, k: snowed(art, 3 + number + k)); save(folder, f'adventure/snow-rock-{number}', white[..., :3], white[..., 3])
    if folder == ART:  # in the tone of their lands already: one-tone.py leaves them alone
        notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text()); known.update({name: hashlib.sha1((ART / f'{name}.webp').read_bytes()).hexdigest() for name in names}); notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
