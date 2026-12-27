"""The trees and bushes of the map for afar and for slow phones, public/art/sprites/tree-afar-<name>.webp: whole ones, put together from the cards of scripts/cut-tree-cards.py and cut-fine-cards.py in the
forms and colours of the map (src/map/three/crowns.js) and lit the same way (src/map/three/foliage.js), from the upper left as in our painted landscapes. So nobody sees where a tree
with a body becomes a picture; and a painted scene can take such a tree, too. The two conifers are whole painted firs.

  python scripts/stand-trees.py <folder with the paintings land-<name>.png> [folder] [px]      writes into public/art/sprites/, or only into the folder; px: how large, 256
"""
import json
import subprocess
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from painted_firs import fir

ART = Path('public/art/sprites')
WIDE = 768  # it is laid out so large
# where the sun stands: to the right, up, to the eye
SUN = np.array([-.52, .66, .54]) / np.linalg.norm([-.52, .66, .54])
ABOVE = np.radians(14)  # one looks down on them a little
NUMBERS = json.loads(subprocess.run(['node', '--input-type=module', '-e', """
    import { BARK, CROWNS, LEAN, LIMBS, MASSES, STEMS, TRUNK } from './src/map/three/crowns.js'; import { CELLS } from './src/map/three/sheet-cells.js'; import { SOFTLY, bounced } from './src/map/three/foliage.js';
    const open = Array.from({ length: 33 }, (_, i) => i / 32);
    console.log(JSON.stringify({ BARK, CROWNS, LEAN, LIMBS, MASSES, STEMS, TRUNK, CELLS, SOFTLY, bounced: open.map((own) => open.map((part) => bounced(part, own))) }));"""], capture_output=True, check=True, text=True).stdout)
CROWNS, CELLS, SOFTLY, STEMS, LIMBS, BARK, TRUNK = (NUMBERS[name] for name in ('CROWNS', 'CELLS', 'SOFTLY', 'STEMS', 'LIMBS', 'BARK', 'TRUNK'))
MASS, CROWN, DABS = .38, .42, .85  # ROUND in src/map/view/solid/plant-materials.js
# kind: which of its two forms, turned by degrees, how much it leans to the right at its foot
TREES = {'oak': (0, 200, .11), 'linden': (0, 25, -.08), 'blossom': (0, 60, .12), 'apple': (0, 300, -.13), 'poplar': (0, 40, .04)}
FOOT = .006  # so high in the picture the stem meets the ground
PAINTED = 5  # so many cards are painted masses, the ones after them have small clear leaves
# across, away, up, half its width, card; the ones behind first
BUSHES = {
    'bush': ('oak', None, [(-.22, .10, .24, .20, 2), (.20, .12, .26, .21, 1), (0, .08, .38, .19, 0), (-.33, 0, .13, .16, 5), (.34, 0, .13, .15, 6), (-.12, -.06, .20, .21, 0), (.17, -.08, .16, .19, 5), (.02, -.12, .09, .15, 4)]),
    'shrub': ('linden', None, [(-.16, .10, .22, .19, 1), (.24, .10, .17, .18, 5), (-.34, 0, .11, .14, 6), (.04, .02, .25, .18, 0), (.36, -.02, .10, .13, 3), (-.14, -.08, .13, .17, 5), (.17, -.10, .10, .16, 1)]),
    'roses': ('oak', 'petals', [(-.20, .10, .26, .20, 0), (.22, .12, .24, .20, 2), (.02, .08, .37, .18, 1), (-.34, 0, .13, .15, 5), (.34, 0, .14, .15, 6), (-.10, -.06, .20, .20, 0), (.18, -.08, .15, .18, 2), (.02, -.12, .09, .15, 4)]),
    'berries': ('apple', 'berries', [(-.20, .10, .26, .20, 1), (.20, .12, .28, .20, 0), (0, .08, .40, .18, 2), (-.32, 0, .14, .15, 6), (.32, 0, .15, .16, 5), (-.12, -.06, .21, .20, 2), (.15, -.08, .17, .19, 0), (0, -.12, .09, .15, 4)]),
}

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def bounced(open_, own):
    table = np.array(NUMBERS['bounced'], np.float32)
    return np.dstack([cv2.remap(table, (np.clip(open_, 0, 1) * 32).astype(np.float32), np.full(open_.shape, np.clip(one, 0, 1) * 32, np.float32), cv2.INTER_LINEAR) for one in own])


def leaves_of(own, dim, sun, open_, up):
    """leavesOf() of foliage.js"""
    shade = dim + (own * SOFTLY['ambient'] * (np.array(SOFTLY['ground']) + (np.array(SOFTLY['sky']) - SOFTLY['ground']) * up[..., None]) - dim) * SOFTLY['around']
    return (shade + (own - shade) * smooth(*SOFTLY['edge'], sun)[..., None]) * bounced(open_, own)


def load(name): return np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32) / 255


class Picture:
    def __init__(self):
        self.color, self.shape = np.zeros((WIDE, WIDE, 3), np.float32), np.zeros((WIDE, WIDE), np.float32)
        down, self.across = np.mgrid[0:WIDE, 0:WIDE].astype(np.float32) / WIDE
        self.up, self.across = 1 - down, self.across - .5

    def lay(self, color, cover):
        cover = np.clip(cover, 0, 1)
        self.color += (color - self.color) * cover[..., None]
        np.maximum(self.shape, cover, out=self.shape)

    def strip(self, points, halves, trunk, open_of):
        """A round piece of wood along points (across, up), so wide to either side"""
        middle, half, along, faces = np.full((WIDE, WIDE), 9, np.float32), np.ones((WIDE, WIDE), np.float32), np.zeros((WIDE, WIDE), np.float32), np.zeros((WIDE, WIDE), np.float32)
        for (a, b), (wide, narrow) in zip(zip(points, points[1:]), zip(halves, halves[1:])):
            a, b = np.array(a), np.array(b)
            way = b - a
            t = ((self.across - a[0]) * way[0] + (self.up - a[1]) * way[1]) / (way @ way)
            beside = ((self.across - a[0]) * way[1] - (self.up - a[1]) * way[0]) / np.hypot(*way)
            here = (t >= 0) & (t < 1.0001) & (np.abs(beside) < np.abs(middle))
            middle, half, along, faces = (np.where(here, new, old) for new, old in ((beside, middle), (wide + (narrow - wide) * t, half), (a[1] + way[1] * t, along), ((way[1] * SUN[0] - way[0] * SUN[1]) / np.hypot(*way), faces)))
        side = np.clip(middle / half, -1, 1)
        u, v = (.5 + .1 * side) * 255, (np.abs(along - STEMS[0]['at'][2]) + .02) * 255  # the bark of the trunk
        wood = cv2.remap(trunk[..., :3], u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR)
        self.wooden(wood, side, faces, open_of(along), np.clip((half - np.abs(middle)) * WIDE + .5, 0, 1))

    def wooden(self, wood, side, faces, open_, cover):
        lit = smooth(-.1, .9, side * faces + np.sqrt(np.maximum(0, 1 - side * side)) * SUN[2])[..., None]
        self.lay(wood * (np.array(BARK['dim']) * (1 - lit) + np.array(BARK['lit']) * lit) * open_[..., None], cover)

    def trunk(self, trunk, bow, thick, open_of):
        up, stem = (self.up - FOOT) / (1 - FOOT), STEMS[0]
        x = self.across - bow(up)
        u, v = (x / thick / TRUNK['wide'] + .5) * 255, (1 - up / stem['at'][2]) * 255
        wood = cv2.remap(trunk, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        self.wooden(wood[..., :3], np.clip(x / np.interp(up, stem['at'], stem['half']) / thick, -1, 1), SUN[0], open_of(up), wood[..., 3] * (up < stem['at'][2]))

    def mass(self, x, z, y, middle, half, card, own, dim, heart=False, turn=0, more=None):
        """A mass of leaves; x, y, z from the middle of the crown, middle: how high that is"""
        at_x, at_y = x, middle + z + y * np.sin(ABOVE)
        off_x, off_y = (self.across - at_x) / half, (self.up - at_y) / half
        cos, sin = np.cos(turn), np.sin(turn)
        u, v = ((off_x * cos + off_y * sin) * .5 + .5) * 255, (.5 - (-off_x * sin + off_y * cos) * .5) * 255
        got = cv2.remap(np.dstack([card[..., 0] * card[..., 3], card[..., 3]]), u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        cover, tone = got[..., 1], got[..., 0] / np.maximum(got[..., 1], .01)
        ball = off_x * SUN[0] + off_y * SUN[1] + np.sqrt(np.maximum(0, 1 - off_x ** 2 - off_y ** 2)) * SUN[2]
        out = np.array([x, z * .9 + .05, -y]) / max(1e-6, np.linalg.norm([x, z * .9 + .05, -y]))
        sun = (.02 if heart else .42 + CROWN * (out @ SUN)) + MASS * ball
        open_ = np.full_like(tone, .40) if heart else .40 + .60 * smooth(-.85, .35, (z + off_y * half) / .36)
        color = leaves_of(own, dim, sun + (tone - .52) * DABS, open_ * (SOFTLY['pocket'] + (1 - SOFTLY['pocket']) * smooth(.10, .40, tone)), np.clip(.5 + .35 * out[1] + .15 * off_y, 0, 1))
        sharp = np.clip((cv2.GaussianBlur(cover, (0, 0), .8) - .5) * 4 + .5, 0, 1)
        self.lay(color, sharp)
        if more is None: return
        hung = cv2.remap(np.dstack([more[..., :3] * more[..., 3:], more[..., 3]]), u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        light = smooth(.2, .9, sun)[..., None]
        self.lay(hung[..., :3] / np.maximum(hung[..., 3:], .01) * (np.array([.62, .66, .80]) * (1 - light) + np.array([1.05, 1.02, .96]) * light), np.clip((hung[..., 3] - .5) * 3 + .5, 0, 1))

    def save(self, out, name, px):
        color, shape = (cv2.resize(one, (px, px), interpolation=cv2.INTER_AREA) for one in (self.color * self.shape[..., None], self.shape))
        Image.fromarray((np.dstack([color / np.maximum(shape, .01)[..., None], shape]).clip(0, 1) * 255).round().astype(np.uint8), 'RGBA').save(out / f'tree-afar-{name}.webp', quality=88, method=6)
        print(name, 'covers %.3f' % (shape > .5).mean())


def dots(places, r, tones):
    """Round fruit on a card -> its picture"""
    side = 256
    picture = np.zeros((side, side, 4), np.float32)
    down, across = np.mgrid[0:side, 0:side] / side
    for x, y in places:
        for tone, off, part in zip(tones, (.10, 0, -.28), (1.04, .96, .42)):
            cover = np.clip((r * part - np.hypot(across - x - off * r, down - y - off * r)) * side + .5, 0, 1)[..., None]
            picture = picture * (1 - cover) + np.append(np.array(tone) / 255, 1) * cover
    return picture


APPLES = dots([(.30, .42), (.62, .36), (.47, .66), (.76, .62)], .062, [(98, 26, 24), (188, 62, 44), (222, 128, 84)])
BERRIES = dots([(.24, .44), (.30, .50), (.52, .30), (.58, .35), (.44, .60), (.70, .52), (.76, .58), (.60, .72), (.36, .72)], .036, [(86, 22, 30), (170, 48, 46), (214, 112, 88)])


def crown(name, cards, trunk, petals):
    which, turned, leans = TREES[name]
    cell, picture = CELLS[name], Picture()
    middle, *forms, _ = CROWNS['body'][cell]
    own, dim = (np.array(CROWNS[one][cell][:3]) for one in ('lit', 'dim'))
    masses = CROWNS['masses'][int(forms[which]) * NUMBERS['MASSES']:][:NUMBERS['MASSES']]
    cos, sin = np.cos(np.radians(turned)), np.sin(np.radians(turned))
    placed = [(x * cos - y * sin, x * sin + y * cos, z, w % 1, int(w)) for x, y, z, w in masses]
    thick = TRUNK['poplar'] if name == 'poplar' else 1
    stem, bow = STEMS[0], lambda up: leans * up * (1 - NUMBERS['LEAN']['back'] * up)
    # a place on the tree, seen from a little above
    at = lambda x, y, z: (x + bow(z), FOOT + z * (1 - FOOT) + y * np.sin(ABOVE))
    under = lambda up: (1 - .28 * smooth(.20, .46, up)) * (.72 + .28 * smooth(0, .06, up))
    shade = lambda much: lambda up: np.full_like(up, much)
    last = [(at_, half) for at_, half in zip(stem['at'], stem['half'])][2:]
    things = [(.001, lambda: picture.strip([at(0, 0, up) for up, _ in last], [half * thick for _, half in last], trunk, under)), (0, lambda: picture.trunk(trunk, bow, thick, under))]
    for k, (x, y, z, half, card) in enumerate(placed):
        heart, aside = k == len(placed) - 1, bow(middle + z)
        hung = {'blossom': petals, 'apple': APPLES}.get(name) if k % 2 == 0 and not heart else None
        things.append((y, lambda x=x + aside, y=y, z=z, half=half, card=card, heart=heart, hung=hung: picture.mass(x, z, y, middle, half, cards[0 if hung is not None else card], own, dim, heart, x * 1.3, hung)))
        # small clear leaves towards the rim, as on the trees near by, but fewer
        if k in (1, 5, 9):
            rim = np.array([x, z]) + .12 * SUN[:2]
            rim = rim / np.hypot(*rim) * .46 * half
            things.append((y - .06, lambda x=x + aside + rim[0], y=y, z=z + rim[1], half=.62 * half, k=k: picture.mass(x, z, y, middle, half, cards[PAINTED + k % 4 // 2 % 2], own, dim, False, x * 1.3)))
        if k >= LIMBS['count'] or np.hypot(x, y) < LIMBS['out']: continue
        low, end = LIMBS['low'] + LIMBS['climb'] * k, middle + z - .25 * half
        points = [at(0, 0, low), at(x * .52, y * .52, low + .42 * (end - low)), at(x * .9, y * .9, end)]
        things.append((abs(y) * .2 + .002, lambda points=points: picture.strip(points, [LIMBS['foot'], LIMBS['elbow'], LIMBS['tip']], trunk, shade(.80))))  # they come out from behind the stem
    for _, draw in sorted(things, key=lambda thing: -thing[0]): draw()
    return picture


def bush(name, cards, petals):
    kind, more, masses = BUSHES[name]
    own, dim = (np.array(CROWNS[one][CELLS[kind]][:3]) for one in ('lit', 'dim'))
    picture = Picture()
    if more == 'petals':  # white ones without any yellow: the map gives them their colour
        petals = petals.copy()
        petals[..., :3] = petals[..., :1] * [1, .94, .94]
    for k, (x, y, z, half, card) in enumerate(masses): picture.mass(x, z - .22, y, .235, half, cards[card], own, dim, False, x * .5, {'petals': petals, 'berries': BERRIES}.get(more) if k > 1 else None)
    picture.shape *= np.clip((picture.up - .004) * WIDE, 0, 1)
    return picture


def painted_fir(folder, name):
    picture = Picture()
    picture.color, picture.shape = fir(folder, name, WIDE)
    return picture


if __name__ == '__main__':
    folder, out, px = Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else ART, int(sys.argv[3]) if len(sys.argv) > 3 else 256
    cards, trunk, petals = [load(f'tree-card-{n}') for n in range(1, PAINTED + 1)] + [load(f'tree-leaves-{n}') for n in (1, 2)], load('tree-trunk'), load('tree-petals')
    for name in TREES: crown(name, cards, trunk, petals).save(out, name, px)
    for name in BUSHES: bush(name, cards, petals).save(out, name, px)
    for name in ('fir', 'spruce'): painted_fir(folder, name).save(out, name, px)
