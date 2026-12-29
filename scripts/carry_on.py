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
from leaf_crowns import WHOLE, WIDE, hung, lab, rgb
from snow_faces import faces

WAS = 2048  # px, the painting before it is carried on
BEFORE = '760645c85'
SIDE = 448  # px the wide painting goes on to each side: a window twice as wide as high does not see past it
# what stands there, px from the old edge. hill: (across, height). clouds: (picture, left, top, how high, turned round), behind the hills. pale: the trees far off (which, left, how large, turned round).
# trees: (picture, middle, foot, height, turned round). bush: (middle, foot, height, turned round). lawn: the row it begins in at the old edge. No two sides alike, and nothing twice in one window.
LEFT = dict(lawn=612, hill=((0, 232), (90, 208), (210, 214), (330, 262), (448, 300)), clouds=(('adventure/island-cloud-b', -462, 84, 176, True),), pale=(('two', -470, 0.9, True), ('round', -345, 1.08, True), ('two', -262, 0.8, False), ('round', -140, 1, True)),
            trees=(('sprites/tree-linden', -86, 672, 440, False),), bush=(8, 700, 190, False))
RIGHT = dict(lawn=600, hill=((0, 287), (110, 330), (230, 338), (340, 306), (448, 262)), clouds=(('encounter/cloud-wide', 150, 96, 104, False),), pale=(('two', -10, 0.86, True), ('round', 120, 0.82, False), ('two', 215, 1.05, False), ('round', 330, 0.95, True)),
             trees=(('sprites/tree-beech', 240, 668, 330, True), ('sprites/tree-poplar', 312, 676, 470, False)), bush=(36, 700, 132, True))
ROUND = {**{key: value for key, value in WIDE[-1].items() if key not in ('front', 'pale')}, 'edge': (*WHOLE[:6], (2510, 300), (2552, 338), (2560, 384), (2590, 420), (2594, 478), (2572, 520), (2560, 566), (2510, 596), (2440, 590), *WHOLE[-4:])}  # the last flat crown, where nothing stands in front of it
TREES = (*WIDE[:-1], ROUND)
PALE = dict(round=(392, 430, 180, 192), two=(1502, 414, 222, 216))  # the two pale trees of the painting: left, top, wide, high


def calm(name, tall):
    """One of our plants, so many px high and as calm as what is painted behind it."""
    thing = Image.open(ART / f'{name}.webp').convert('RGBA'); thing = thing.crop(thing.getchannel('A').getbbox()); thing = thing.resize((round(tall * thing.width / thing.height), tall), Image.LANCZOS)
    data = np.asarray(thing).astype(np.float32).copy(); grey = data[..., :3].mean(-1, keepdims=True); data[..., :3] = (grey + (data[..., :3] - grey) * 0.86) * 0.80 + np.array((36, 40, 26)); data[..., :3] = cv2.GaussianBlur(data[..., :3], (0, 0), 0.8) * 0.6 + data[..., :3] * 0.4
    return Image.fromarray(data.clip(0, 255).astype(np.uint8))


def laid(out, thing, left, top, turned=False):
    """A cut-out (rgba, 0 to 255) laid on the painting; what reaches past its edge falls away."""
    thing = np.float32(thing[:, ::-1] if turned else thing); h, w = thing.shape[:2]; l, t, r, u = max(0, left), max(0, top), min(out.shape[1], left + w), min(out.shape[0], top + h)
    thing = thing[t - top:u - top, l - left:r - left]; a = thing[..., 3:].clip(0, 255) / 255; out[t:u, l:r] = out[t:u, l:r] * (1 - a) + thing[..., :3] * a; return out


def puff(name, tall):
    """A cloud of ours in the white and the pale blue of the painting's own."""
    thing = np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32); thing = cv2.resize(thing, (round(tall * thing.shape[1] / thing.shape[0]), tall), interpolation=cv2.INTER_AREA)
    thing[..., 3] = cv2.erode(thing[..., 3], np.ones((5, 5), np.uint8)); light = np.clip((thing[..., :3].mean(-1, keepdims=True) - 178) / 66, 0, 1); down = np.linspace(0, 1, tall)[:, None, None]
    return np.dstack([np.array((198, 226, 236)) * (1 - light) + np.array((238, 240, 236)) * light, cv2.GaussianBlur(thing[..., 3], (0, 0), 1.2) * (0.96 - 0.3 * down[..., 0] ** 2)])


def whole(out, start):
    """The last flat crown ends at the old edge: its green goes on to its new outline (ROUND), for the leaves to be hung on."""
    m = np.zeros(out.shape[:2], np.float32); cv2.fillPoly(m, [np.int32(ROUND['edge'])], 1); m = cv2.erode(m, np.ones((31, 31), np.uint8)); m[:, :start] = 0; own = np.median(out[:, start - 26:start - 2], 1); own = np.where((own.mean(-1, keepdims=True) > 140), np.array((66, 112, 70)), own)
    return out * (1 - m[..., None]) + own[:, None] * m[..., None]


def longer(base):
    """The wide meadow painting carried on to both sides: sky and grass as at its edge, new hills, clouds behind them, its own pale trees, other trees on each side;
    its flat crowns with the leaves of the map's trees."""
    h, w = base.shape[:2]; out = np.pad(base, ((0, 0), (SIDE, SIDE), (0, 0)), mode='edge'); rng = np.random.default_rng(9)
    for side, plan in ((-1, LEFT), (1, RIGHT)):
        cols = np.arange(SIDE); x = SIDE - 1 - cols if side < 0 else SIDE + w + cols; edge = np.median(base[:, :14] if side < 0 else base[:, -14:], 1)
        top = plan['hill'][0][1]; heaven = np.median(base[:, 1010:1050], 1); high = edge.copy(); high[top - 12:] = edge[top - 13] + (heaven[top - 12:] - heaven[top - 13]) * 0.5; out[:640, x] = high[:640, None]
        for name, left, down, tall, turned in plan['clouds']: out = laid(out, puff(name, tall), (SIDE if side < 0 else SIDE + w) + left, down, turned)
        knots = np.array(plan['hill'], float); line_ = np.interp(cols, knots[:, 0], knots[:, 1]); line_ = cv2.GaussianBlur(np.pad(line_, 60, mode='reflect', reflect_type='odd')[None].astype(np.float32), (0, 0), 22)[0, 60:-60] + 1.2 * noise(rng, 2, SIDE, 1, 9)[0]
        body = np.array([np.median(base[a:a + 6, b:b + 40], (0, 1)) for a, b in ((250, 40), (300, 10), (345, 8), (390, 60))]); y = np.arange(640)[:, None]; t = np.clip((y - line_[None]) / 260, 0, 1); green = np.stack([np.interp(t, (0, 0.3, 0.6, 1), body[:, k]) for k in range(3)], -1)
        green *= 1 + (0.045 * np.tanh(3 * noise(rng, 640, SIDE, 70, 120)))[..., None]; a = np.clip(y - line_[None], 0, 1)[..., None]; part = out[:640, x]; part = part * (1 - a) + green * a
        ink = (np.exp(-((y - line_[None] - 1) / 1.1) ** 2) * (0.55 + 0.25 * noise(rng, 640, SIDE, 640, 24)))[..., None].clip(0, 1); out[:640, x] = part + (np.array((74, 104, 70)) - part) * ink
        go = np.clip(cols / 200, 0, 1)[None, :, None]; grass = np.median(base[628:660, 420:560], (0, 1)); near = np.median(base[plan['lawn'] + 8:640, -14:], (0, 1)) if side > 0 else grass
        m = np.clip((y - (plan['lawn'] + (612 - plan['lawn']) * go[..., 0])) / 6, 0, 1)[..., None]; out[:640, x] = out[:640, x] * (1 - m) + (near * (1 - go) + grass * go) * m
    for start, plan in ((SIDE, LEFT), (SIDE + w, RIGHT)):
        for which, left, size, turned in plan['pale']:
            x, y, wide, high = PALE[which]; soft = np.clip(np.minimum.reduce(np.broadcast_arrays(np.arange(wide)[None], np.arange(wide)[None, ::-1], np.arange(high)[:, None])) / 26, 0, 1); tree = np.dstack([base[y:y + high, x:x + wide], soft * 255])
            tree = cv2.resize(tree, None, fx=size, fy=size, interpolation=cv2.INTER_CUBIC); out = laid(out, tree, start + left, y + high - len(tree) + 4, turned)
        if start > SIDE: out = whole(out, start)
        for name, x, foot, tall, turned in plan['trees']: thing = np.asarray(calm(name, tall)); out = laid(out, thing, start + x - thing.shape[1] // 2, foot - tall, turned)
        x, foot, tall, turned = plan['bush']; thing = np.asarray(calm('encounter/bush', tall)); out = laid(out, thing, start + x - thing.shape[1] // 2, foot - tall, turned)
    return hung(out.clip(0, 255).astype(np.uint8), TREES)


def first(name):
    """A file of the wide meadow as it was before it was carried on."""
    return subprocess.run(['git', 'show', f'{BEFORE}:public/art/deep/meadow-wide{name}'], cwd=ART, capture_output=True, check=True).stdout


def painted():
    return Image.open(io.BytesIO(first('-behind.webp'))).convert('RGB')


def grown():
    """Its numbers for the longer state: what lies at its edges goes on. -> the numbers, how near everything is"""
    numbers = json.loads(first('.json')); columns, rows = numbers['columns'], numbers['rows']; near = np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(rows + 1, columns + 1); more = SIDE * columns // WAS
    return {**numbers, 'columns': columns + 2 * more}, np.pad(near, ((0, 0), (more, more)), mode='edge')


def crowns():
    """The outlines of all crowns in the finished wide meadow: the flat ones, and the trees and bushes beside them. Snow lies on those only where light falls."""
    out = list(TREES)
    for start, plan in ((SIDE, LEFT), (SIDE + WAS, RIGHT)):
        for name, x, foot, tall, turned in (*plan['trees'], ('encounter/bush', *plan['bush'])):
            thing = np.asarray(calm(name, tall)); thing = thing[:, ::-1] if turned else thing; lines = cv2.findContours((thing[..., 3] > 128).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]
            out.append(dict(edge=max(lines, key=cv2.contourArea)[:, 0] + (start + x - thing.shape[1] // 2, foot - tall)))
    return out


def shaped():
    """Which way everything in the finished wide meadow faces."""
    return faces(np.asarray(Image.open(ART / 'deep/meadow-wide-behind.webp').convert('RGB')), (1472, 672), crowns())


def other(strip, red, yellow):
    """A strip of ground with its flowers in other colours. red, yellow: (hue in degrees, how much of their colour stays, how much lighter) for the two kinds."""
    values = lab(strip); L, a, b = np.moveaxis(values, 2, 0); much, hue = np.hypot(a, b), np.degrees(np.arctan2(b, a)); petal = cv2.GaussianBlur(np.clip((a + 3) / 7, 0, 1) * np.clip((much - 9) / 9, 0, 1), (0, 0), 0.7); kind = np.clip((hue - 48) / 14, 0, 1)
    new = sum(np.dstack([np.minimum(L + more, 94), much * stays * np.cos(np.radians(at)), much * stays * np.sin(np.radians(at))]) * share[..., None] for (at, stays, more), share in ((red, 1 - kind), (yellow, kind)))
    return rgb(values * (1 - petal[..., None]) + new * petal[..., None])


def meadow():
    """The meadow with its grass: strips of its own ground from elsewhere in the same rows, bushes where the fence would go on."""
    base = np.asarray(painted()).astype(np.float32); h, w = base.shape[:2]; out = longer(base); y = np.arange(h)[:, None, None]
    clean = cv2.resize(base[618:694, 404:560], (SIDE - 90, 76), interpolation=cv2.INTER_CUBIC); a = np.clip(np.arange(76) / 8, 0, 1)[:, None, None] * np.clip((SIDE - 90 - np.arange(SIDE - 90)) / 40, 0, 1)[None, :, None]; out[618:694, :SIDE - 90] = out[618:694, :SIDE - 90] * (1 - a) + clean * a
    for start, upper, lower, *colours in ((0, 1250, 1250, (-52, 0.62, 4), (92, 0.22, 10)), (SIDE + w, 1250, 330, (82, 1.1, 14), (-62, 0.6, -2))):  # behind: a strip without the near fence; in front: one from the other half, its flowers in other colours
        soft = 90; low = np.clip((y - 800) / 60, 0, 1); strip = base[:, upper:upper + SIDE + soft] * (1 - low) + other(base[:, lower:lower + SIDE + soft], *colours) * low; a = np.ones((h, SIDE + soft, 1), np.float32); ramp = np.linspace(0, 1, soft)[None, :, None]
        if start: x0 = start - soft; a[:, :soft] = ramp
        else: x0 = 0; a[:, -soft:] = ramp[:, ::-1]
        a = a * np.clip((y - (646 if start else 678)) / 10, 0, 1); part = out[:, x0:x0 + SIDE + soft]; out[:, x0:x0 + SIDE + soft] = part * (1 - a) + strip * a
    for start, plan in ((SIDE, LEFT), (SIDE + w, RIGHT)):  # the bush once more, over the new ground, its shade, and grass at its foot
        x, foot, tall, turned = plan['bush']; thing = np.asarray(calm('encounter/bush', tall)).astype(np.float32); wide = thing.shape[1]; m = np.zeros(out.shape[:2], np.float32); rng = np.random.default_rng(3)
        for k in range(26): cv2.ellipse(m, (round(start + x + 30 + wide * 0.46 * np.cos(k)), round(foot - 6 + 9 * np.sin(k * 2.4))), (round(rng.uniform(26, 52)), round(rng.uniform(5, 9))), 0, 0, 360, 1, -1)
        cv2.ellipse(m, (start + x + 30, foot - 6), (round(wide * 0.46), 15), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None] * 0.78; out = out * (1 - m) + np.array((113, 150, 88), np.float32) * m
        out = np.ascontiguousarray(laid(out, thing, start + x - wide // 2, foot - tall, turned))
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
