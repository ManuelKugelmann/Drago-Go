"""Carries our wide meadow painting on to both sides, so that no window sees past it: not mirrored, but new hills, clouds, trees and grass.

  python scripts/carry_on.py      writes public/art/deep/meadow-wide*, 2944 px wide instead of 2048, its numbers with it
The painting itself is taken from the commit BEFORE; build-field.py and build-fork.py take it from here, too.
"""
import base64, hashlib, io, json, subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from joinery import ART, noise
from leaf_crowns import WIDE as TREES, hung
from snow_faces import faces

WIDE = 2048  # px, the painting before it is carried on
BEFORE = '760645c85'
SIDE = 448  # px the wide painting goes on to each side: a window twice as wide as high does not see past it
# the hills there (px from the old edge, height), the clouds (left edge, top, size, the other way round), the pale trees (left edge) and the large one over the seam (middle, foot, height)
LEFT = dict(hill=((0, 232), (90, 208), (210, 214), (330, 262), (448, 300)), clouds=((-425, 60, 0.95, 1),), pale=(-455, -345, -235, -140), tree=(-86, 672, 440), bush=(8, 700, 190))
RIGHT = dict(hill=((0, 287), (110, 330), (230, 338), (340, 306), (448, 262)), clouds=((130, 118, 0.8, 0),), pale=(-30, 70, 175, 285), tree=(112, 690, 470), bush=(-4, 704, 196))


def calm(name, tall):
    """One of our plants, so many px high and as calm as what is painted behind it."""
    thing = Image.open(ART / f'{name}.webp').convert('RGBA'); thing = thing.crop(thing.getchannel('A').getbbox()); thing = thing.resize((round(tall * thing.width / thing.height), tall), Image.LANCZOS)
    data = np.asarray(thing).astype(np.float32).copy(); grey = data[..., :3].mean(-1, keepdims=True); data[..., :3] = (grey + (data[..., :3] - grey) * 0.86) * 0.80 + np.array((36, 40, 26)); data[..., :3] = cv2.GaussianBlur(data[..., :3], (0, 0), 0.8) * 0.6 + data[..., :3] * 0.4
    return Image.fromarray(data.clip(0, 255).astype(np.uint8))


def longer(base):
    """The wide meadow painting carried on to both sides: sky and grass as at its edge, new hills, its own clouds and pale trees, and a tree over each seam;
    its flat crowns with the leaves of the map's trees."""
    h, w = base.shape[:2]; out = np.pad(base, ((0, 0), (SIDE, SIDE), (0, 0)), mode='edge'); rng = np.random.default_rng(9)
    cloud = base[32:178, 612:975]; sky = np.median(base[32:178, 1010:1050], 1)[:, None]; cover = np.clip((cloud[..., :1] - sky[..., :1] - 6) / 62, 0, 1); foot = 136 + 5 * np.sin(np.arange(cloud.shape[1]) / 17)[None, :, None] + 3 * np.sin(np.arange(cloud.shape[1]) / 6.5)[None, :, None]; cover = cover * np.clip((foot - np.arange(cloud.shape[0])[:, None, None]) / 5, 0, 1); cover[np.indices(cover.shape[:2])[0] > 94 + 0.8 * np.arange(cover.shape[1])[None]] = 0; cloud = np.dstack([np.clip((cloud - sky * (1 - cover)) / np.maximum(cover, 0.08), 0, 255), cover * 255])
    pale = base[430:622, 392:572]; soft = np.clip(np.minimum.reduce(np.broadcast_arrays(np.arange(180)[None], np.arange(180)[None, ::-1], np.arange(192)[:, None])) / 26, 0, 1); pale = np.dstack([pale, soft * 255])
    for side, plan in ((-1, LEFT), (1, RIGHT)):
        cols = np.arange(SIDE); x = SIDE - 1 - cols if side < 0 else SIDE + w + cols; edge = np.median(base[:, :14] if side < 0 else base[:, -14:], 1)
        top = plan['hill'][0][1]; heaven = np.median(base[:, 1010:1050], 1); high = edge.copy(); high[top - 12:] = edge[top - 13] + (heaven[top - 12:] - heaven[top - 13]) * 0.5; out[:640, x] = high[:640, None]
        knots = np.array(plan['hill'], float); line_ = np.interp(cols, knots[:, 0], knots[:, 1]); line_ = cv2.GaussianBlur(np.pad(line_, 60, mode='reflect', reflect_type='odd')[None].astype(np.float32), (0, 0), 22)[0, 60:-60] + 1.2 * noise(rng, 2, SIDE, 1, 9)[0]
        body = np.array([np.median(base[a:a + 6, b:b + 40], (0, 1)) for a, b in ((250, 40), (300, 10), (345, 8), (390, 60))]); y = np.arange(640)[:, None]; t = np.clip((y - line_[None]) / 260, 0, 1); green = np.stack([np.interp(t, (0, 0.3, 0.6, 1), body[:, k]) for k in range(3)], -1)
        green *= 1 + (0.045 * np.tanh(3 * noise(rng, 640, SIDE, 70, 120)))[..., None]; a = np.clip(y - line_[None], 0, 1)[..., None]; part = out[:640, x]; part = part * (1 - a) + green * a
        ink = (np.exp(-((y - line_[None] - 1) / 1.1) ** 2) * (0.55 + 0.25 * noise(rng, 640, SIDE, 640, 24)))[..., None].clip(0, 1); out[:640, x] = part + (np.array((74, 104, 70)) - part) * ink
        grass = np.median(base[628:660, 420:560], (0, 1)); m = np.clip((np.arange(640) - 612) / 6, 0, 1)[:, None, None]; out[:640, x] = out[:640, x] * (1 - m) + grass * m
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA'); picture = lambda data: Image.fromarray(data.clip(0, 255).astype(np.uint8))
    for start, plan in ((SIDE, LEFT), (SIDE + w, RIGHT)):
        for x, y, size, turned in plan['clouds']: p = picture(cloud); p = p.resize((round(p.width * size), round(p.height * size)), Image.LANCZOS); im.alpha_composite(p.transpose(Image.FLIP_LEFT_RIGHT) if turned else p, (start + x, y))
        for k, x in enumerate(plan['pale']): p = picture(pale); im.alpha_composite(p.transpose(Image.FLIP_LEFT_RIGHT) if k % 2 else p, (start + x, 432 + (0, 9, 4, 12)[k]))
        for name, (x, foot, tall) in (('sprites/tree-linden', plan['tree']), ('encounter/bush', plan['bush'])):
            thing = calm(name, tall); im.alpha_composite(thing, (start + x - thing.width // 2, foot - tall))
    return hung(np.asarray(im.convert('RGB')))


def first(name):
    """A file of the wide meadow as it was before it was carried on."""
    return subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/meadow-wide{name}'], cwd=ART, capture_output=True, check=True).stdout


def painted():
    return Image.open(io.BytesIO(first('-behind.webp'))).convert('RGB')


def grown():
    """Its numbers for the longer state: what lies at its edges goes on. -> the numbers, how near everything is"""
    numbers = json.loads(first('.json')); columns, rows = numbers['columns'], numbers['rows']; near = np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(rows + 1, columns + 1); more = SIDE * columns // WIDE
    return {**numbers, 'columns': columns + 2 * more}, np.pad(near, ((0, 0), (more, more)), mode='edge')


def shaped():
    """Which way everything in the finished wide meadow faces."""
    return faces(np.asarray(Image.open(ART / 'deep/meadow-wide-behind.webp').convert('RGB')), (1472, 672), TREES)


def meadow():
    """The meadow with its grass: strips of its own ground from elsewhere in the same rows, bushes where the fence would go on."""
    base = np.asarray(painted()).astype(np.float32); h, w = base.shape[:2]; out = longer(base); y = np.arange(h)[:, None, None]
    clean = cv2.resize(base[618:694, 404:560], (SIDE - 90, 76), interpolation=cv2.INTER_CUBIC); a = np.clip(np.arange(76) / 8, 0, 1)[:, None, None] * np.clip((SIDE - 90 - np.arange(SIDE - 90)) / 40, 0, 1)[None, :, None]; out[618:694, :SIDE - 90] = out[618:694, :SIDE - 90] * (1 - a) + clean * a
    for start, upper, lower in ((0, 1250, 1250), (SIDE + w, 1250, 330)):  # behind: a strip without the near fence; in front: one from the other half
        soft = 90; low = np.clip((y - 800) / 60, 0, 1); strip = base[:, upper:upper + SIDE + soft] * (1 - low) + base[:, lower:lower + SIDE + soft] * low; a = np.ones((h, SIDE + soft, 1), np.float32); ramp = np.linspace(0, 1, soft)[None, :, None]
        if start: x0 = start - soft; a[:, :soft] = ramp
        else: x0 = 0; a[:, -soft:] = ramp[:, ::-1]
        a = a * np.clip((y - (646 if start else 678)) / 10, 0, 1); part = out[:, x0:x0 + SIDE + soft]; out[:, x0:x0 + SIDE + soft] = part * (1 - a) + strip * a
    for start, plan in ((SIDE, LEFT), (SIDE + w, RIGHT)):  # the bush once more, over the new ground, its shade, and grass at its foot
        x, foot, tall = plan['bush']; thing = np.asarray(calm('encounter/bush', tall)).astype(np.float32); wide = thing.shape[1]; m = np.zeros(out.shape[:2], np.float32); rng = np.random.default_rng(3)
        for k in range(26): cv2.ellipse(m, (round(start + x + 30 + wide * 0.46 * np.cos(k)), round(foot - 6 + 9 * np.sin(k * 2.4))), (round(rng.uniform(26, 52)), round(rng.uniform(5, 9))), 0, 0, 360, 1, -1)
        cv2.ellipse(m, (start + x + 30, foot - 6), (round(wide * 0.46), 15), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None] * 0.78; out = out * (1 - m) + np.array((113, 150, 88), np.float32) * m
        cut = np.s_[foot - tall:foot, start + x - wide // 2:start + x - wide // 2 + wide]; a = thing[..., 3:] / 255; out[cut] = out[cut] * (1 - a) + thing[..., :3] * a; out = np.ascontiguousarray(out)
        for at in np.linspace(-0.36, 0.36, 84):  # blades, a little up and down, two greens of the shade
            bx, by = start + x + wide * at + rng.uniform(-3, 3), foot + rng.uniform(-5, 4) - 34 * at * at; tip = bx + rng.uniform(-6, 6), by - rng.uniform(7, 17)
            cv2.line(out, (round(bx * 8), round(by * 8)), (round(tip[0] * 8), round(tip[1] * 8)), [float(c) for c in ((96, 134, 78), (124, 160, 90))[rng.integers(2)]], 2, cv2.LINE_AA, 3)
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert('RGBA'); tuft = Image.open(ART / 'encounter/grass.webp').convert('RGBA')
    for x, foot, tall in ((-20, 960, 150), (96, 968, 172), (36, 985, 200)):  # where the near fence ends
        piece = tuft.resize((round(tall * tuft.width / tuft.height), tall), Image.LANCZOS); data = np.asarray(piece).astype(np.float32).copy(); data[..., :3] = data[..., :3] * (0.62, 0.66, 0.44) + (40, 44, 24); up = np.linspace(1, 0, tall)[:, None, None]; data[..., :3] = data[..., :3] * np.clip(0.35 + 1.1 * up, 0, 1) + np.array((28, 74, 62)) * np.clip(0.65 - 1.1 * up, 0, 1); data[..., 3] *= np.clip(up[..., 0] / 0.3, 0, 1); im.alpha_composite(Image.fromarray(data.clip(0, 255).astype(np.uint8)), (SIDE + x - piece.width // 2, foot - tall))
    return np.asarray(im.convert('RGB'))


if __name__ == '__main__':
    deep = ART / 'deep'; Image.fromarray(meadow()).save(deep / 'meadow-wide-behind.webp', quality=80, method=6); Image.fromarray(shaped()).save(deep / 'meadow-wide-behind-shape.webp', quality=80, method=6)
    numbers, near = grown(); (deep / 'meadow-wide.json').write_text(json.dumps({**numbers, 'behind': base64.b64encode(near.tobytes()).decode()}))
    notes = Path(__file__).resolve().parent / 'one-tone.json'; known = json.loads(notes.read_text()); known['deep/meadow-wide-behind'] = hashlib.sha1((deep / 'meadow-wide-behind.webp').read_bytes()).hexdigest(); notes.write_text(json.dumps(known, indent=1, sort_keys=True) + '\n')
