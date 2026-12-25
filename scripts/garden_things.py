# What is built in the garden, put together from paintings the game already has (public/art/), so that it is by the same hand as everything
# else: a bench of painted boards, a pond of painted water between painted stones. Used by scripts/paint-garden.py.
# Everything is laid in the units of the shapes in src/garden/shapes/: (0, 0) is the foot of the thing, y goes down.
import cv2
import numpy as np
from pathlib import Path
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
LIGHT = np.array((.3, .59, .11))
CREAM = '#efe6d2'
_kept = {}

def rgb(text): return np.array([int(text[i:i + 2], 16) / 255 for i in (1, 3, 5)])

def calm(text, share=0.7):
    """A colour of the garden's data, as muted as the paintings are."""
    colour = rgb(text); grey = colour @ LIGHT
    return (grey + (colour - grey) * share) * 0.94

def load(name):
    """A painting, RGBA 0..1, cut to what is there."""
    if name not in _kept:
        picture = np.asarray(Image.open(ART / f'{name}.webp').convert('RGBA')).astype(np.float32) / 255
        ys, xs = np.where(picture[..., 3] > 0.1); _kept[name] = picture[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return _kept[name].copy()

def part(picture, x0, y0, x1, y1):
    high, wide = picture.shape[:2]
    return picture[round(y0 * high):round(y1 * high), round(x0 * wide):round(x1 * wide)].copy()

def toned(picture, goal, mask=None):
    """The same painting in another colour: its lights and lines stay. goal: rgb or None; mask: where, 0..1."""
    if goal is None: return picture
    shine = picture[..., :3] @ LIGHT
    where = (picture[..., 3] > 0.5) if mask is None else (picture[..., 3] > 0.5) & (mask > 0.5)
    k = (shine / max(np.percentile(shine[where], 60), 0.05))[..., None]
    new = np.where(k < 1, goal * k ** 0.9, goal + (1 - goal) * np.clip((k - 1) * 0.6, 0, 0.6))
    how = 1.0 if mask is None else cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 0.7)[..., None]
    return np.dstack([picture[..., :3] * (1 - how) + new * how, picture[..., 3]]).astype(np.float32)

def colours(picture):
    h, s, v = np.moveaxis(cv2.cvtColor(picture[..., :3].astype(np.float32), cv2.COLOR_RGB2HSV), 2, 0)
    return h, s, v

class Sheet:
    """A canvas over box = [x, y, width, height], `fine` px to a unit; pieces are laid one over the other."""
    def __init__(self, box, fine):
        self.box, self.fine = box, fine
        self.wide, self.high = round(box[2] * fine), round(box[3] * fine)
        self.pre = np.zeros((self.high, self.wide, 4), np.float32)  # colour times cover

    def px(self, points): return (np.asarray(points, np.float32) - np.float32(self.box[:2])) * self.fine

    def over(self, pre): self.pre = pre + self.pre * (1 - pre[..., 3:])

    def lay(self, picture, corners, line=False, dim=1.0):
        """A painting on four corners (upper left, upper right, lower right, lower left). line: a thin contour of its own tone."""
        h, w = picture.shape[:2]
        pre = picture.astype(np.float32).copy(); pre[..., :3] *= pre[..., 3:] * dim
        at = self.px(corners)
        turn = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), at)
        self.over(cv2.warpPerspective(pre, turn, (self.wide, self.high), flags=cv2.INTER_CUBIC).clip(0, 1))
        if line: self.contour(corners, picture[..., :3].reshape(-1, 3).mean(0) * 0.36)

    def put(self, picture, x, foot, wide=None, high=None, mirrored=False, turn=0, dim=1.0):
        """A painting standing upright, its foot on (x, foot)."""
        shape = picture.shape[0] / picture.shape[1]
        wide, high = wide or high / shape, high or wide * shape
        a = np.radians(turn); right, up = np.array((np.cos(a), np.sin(a))) * wide / 2, np.array((np.sin(a), -np.cos(a))) * high
        foot = np.array((x, foot))
        self.lay(picture[:, ::-1] if mirrored else picture, [foot - right + up, foot + right + up, foot + right, foot - right], dim=dim)

    def fill(self, cover, colour, strength=1.0):
        a = (cover * strength)[..., None].astype(np.float32)
        self.over(np.concatenate([np.broadcast_to(np.float32(colour), (*a.shape[:2], 3)) * a, a], 2))

    def drawn(self, how):
        """A cover 0..1 from what `how(canvas)` draws with cv2 at twice the size."""
        big = np.zeros((self.high * 2, self.wide * 2), np.uint8); how(big)
        return cv2.resize(big, (self.wide, self.high), interpolation=cv2.INTER_AREA).astype(np.float32) / 255

    def contour(self, points, colour, width=1.0, closed=True, strength=0.9):
        at = (self.px(points) * 2).round().astype(np.int32)
        self.fill(self.drawn(lambda c: cv2.polylines(c, [at], closed, 255, max(1, round(width * self.fine * 2)), cv2.LINE_AA)), colour, strength)

    def area(self, points):
        at = (self.px(points) * 2).round().astype(np.int32)
        return self.drawn(lambda c: cv2.fillPoly(c, [at], 255, cv2.LINE_AA))

    def arched(self, half, rise):
        """Lifts everything laid so far to an arch from -half to half."""
        ys, xs = np.mgrid[:self.high, :self.wide].astype(np.float32)
        t = np.clip((xs / self.fine + self.box[0] + half) / (2 * half), 0, 1)
        self.pre = cv2.remap(self.pre, xs, ys + rise * self.fine * np.sin(np.pi * t).astype(np.float32), cv2.INTER_LINEAR)

    def picture(self, scale):
        small = cv2.resize(self.pre, (round(self.box[2] * scale), round(self.box[3] * scale)), interpolation=cv2.INTER_AREA)
        return np.dstack([small[..., :3] / np.maximum(small[..., 3:], 1e-3), small[..., 3]]).clip(0, 1)

round_at = lambda x, y, rx, ry, steps=72: [(x + np.cos(a) * rx, y + np.sin(a) * ry) for a in np.linspace(0, 2 * np.pi, steps, endpoint=False)]
box_of = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

# ---- the pieces
BOARDS = ((.155, .285), (.32, .465), (.50, .645), (.685, .815))
def board(i, goal=None, upright=False):
    one = toned(part(load('adventure/bridge'), .02, BOARDS[i % 4][0], .95, BOARDS[i % 4][1]), goal)
    return np.rot90(one).copy() if upright else one

def planks(goal=None, upright=False):
    some = toned(part(load('adventure/bridge'), .02, .15, .95, .985), goal)
    return np.rot90(some).copy() if upright else some

stone = lambda i, goal=None: toned(load(f'things/stone-{i % 6 + 1}'), goal)

def rope(sheet, points, width=2.6, goal=calm('#d8c49a')):
    points = np.array(points, float)
    sheet.contour(points, goal * 0.34, width + 1.2, closed=False, strength=1); sheet.contour(points, goal, width, closed=False, strength=1)
    along = points[-1] - points[0]; length = np.hypot(*along); along /= length; side = np.array((-along[1], along[0]))
    for at in np.arange(1.5, length, 3.2):
        middle = points[0] + along * at
        sheet.contour([middle - side * width * .45 - along, middle + side * width * .45 + along], goal * 0.55, 0.5, closed=False, strength=.8)

def berries(sheet, places, size):
    red = load('things/berry'); h, s, v = colours(red); blue = toned(red, calm('#5f78c8'), ((h < 25) | (h > 330)).astype(np.float32))
    for i, (x, foot) in enumerate(places): sheet.put(blue if i % 3 == 2 else red, x, foot, high=size, mirrored=i % 2 == 1, turn=(i * 47) % 50 - 25)

def in_basket(sheet, x, foot, wide, goal=None):
    """The basket full of berries: they lie behind its front."""
    whole = toned(load('things/basket'), goal); h, w = whole.shape[:2]; high = wide * h / w
    front = whole.copy(); ys, xs = np.mgrid[:h, :w] / np.array((h, w)).reshape(2, 1, 1)
    front[..., 3] *= (ys > .455 + .15 * np.sqrt(np.clip(1 - ((xs - .5) / .44) ** 2, 0, 1)))
    sheet.put(whole, x, foot, wide=wide)
    top = foot - high * .40
    berries(sheet, [(x + wide * dx, top + high * dy) for dx, dy in ((-.24, -.03), (0, -.05), (.24, -.03), (-.33, .03), (-.12, .03), (.12, .03), (.33, .03), (-.2, .10), (.02, .11), (.22, .10))], high * .24)
    sheet.put(front, x, foot, wide=wide)

# ---- the things: thing(sheet, look id, its two colours)
def nest(sheet, look, a, b):
    sheet.put(toned(load('things/nest'), {'straw': calm('#cfa964', .85), 'moss': calm('#8aa655', .8), 'feathers': calm('#e6dcc8')}[look]), 0, 14, wide=118, high=66)

def stones(sheet, look, a, b):
    goals = {'grey': [None], 'sand': [calm('#cdb48c')], 'colorful': [calm('#c98a5a', .8), calm('#6f9db4', .8), calm('#8f9a62', .8)]}[look]
    for i in range(9):
        angle = np.pi * (.05 + (i if i < 5 else 13 - i) / 8 * .9)  # from both ends to the nearest one in the middle
        sheet.put(stone(i * 5, goals[i % len(goals)]), np.cos(angle) * 82, 8 + np.sin(angle) * 20, wide=25 + i % 3 * 4, mirrored=i % 2 == 1)

def lantern(sheet, look, a, b):
    wood = lambda i, corners, dim=1.0, upright=False: sheet.lay(board(i, None, upright), corners, line=True, dim=dim)
    wood(3, [(-3, -84), (18, -109), (25, -109), (2, -77)], .72)  # the brace, then the post, then the beam over it
    wood(2, box_of(-9, -122, 3, 2), .88, True)
    wood(0, [(-20, -119), (62, -121), (62, -110), (-20, -107)])
    sheet.contour([(45, -111), (45, -101)], rgb('#3a2f2a'), 1.8, closed=False, strength=1)
    for x, high, mirrored in ((-12, 17, False), (6, 14, True)): sheet.put(load('sprites/grass'), x, 6, high=high, mirrored=mirrored)
    lamp = load('things/lantern'); h, s, v = colours(lamp)
    glass = ((v > .62) & (s < .75)).astype(np.float32); glass[:round(.28 * lamp.shape[0])] = 0; glass[round(.8 * lamp.shape[0]):] = 0
    sheet.put(toned(lamp, None if look == 'yellow' else rgb({'blue': '#b9d9e6', 'pink': '#ecc2cb'}[look]), glass), 45, -44, high=58)

def blanket(sheet, look, a, b):
    rnd = np.random.default_rng(4); h, w = 300, 420
    ys, xs = np.mgrid[:h, :w].astype(np.float32); main, light = calm(a, .62), rgb(CREAM)
    stripe = lambda at, width: np.clip((width / 2 - np.abs(at)) / 2 + .5, 0, 1)
    lines = np.maximum(stripe((xs % 84) - 42, 26), .6 * stripe((ys % 84) - 42, 26))[..., None]
    edge = (np.minimum(np.minimum(xs, w - xs), np.minimum(ys, h - ys)) < 13)[..., None]
    cloth = np.where(edge, light * .94, main * (1 - lines) + light * lines)
    soft = lambda sx, sy: (lambda n: n / n.std())(cv2.GaussianBlur(rnd.normal(size=(h, w)).astype(np.float32), (0, 0), sigmaX=sx, sigmaY=sy))
    cloth = cloth * (1 + .055 * soft(46, 16) + .02 * soft(1.2, 6))[..., None]
    corners = [(-34, -36), (62, -29), (38, 9), (-62, -5)]
    sheet.fill(sheet.area([(x, y + 2) for x, y in corners]), main * .42)
    sheet.lay(np.dstack([cloth.clip(0, 1), np.ones((h, w))]).astype(np.float32), corners); sheet.contour(corners, main * .4, .9)
    in_basket(sheet, 26, -11, 27)
    sheet.put(load('things/bowl'), -12, -3, wide=24); berries(sheet, ((-18, -12), (-11, -13), (-5, -12)), 8.5)
    bowl = load('things/bowl'); high, wide = bowl.shape[:2]; y, x = np.mgrid[:high, :wide] / np.array((high, wide)).reshape(2, 1, 1)
    bowl[..., 3] *= y > .10 + .13 * np.sqrt(np.clip(1 - ((x - .5) / .47) ** 2, 0, 1)); sheet.put(bowl, -12, -3, wide=24)

WATER = {'clear': '#7fb4c4', 'turquoise': '#5fa79f', 'deep': '#4f7fa3'}
def water(sheet, points, goal, box, strength=1.0):
    """Painted water in an outline; darker under its far bank."""
    layer = Sheet(sheet.box, sheet.fine); layer.lay(toned(load('adventure/ground-forest-water'), goal), box_of(*box))
    inside = sheet.area(points); bank = inside * (1 - sheet.area([(x, y + (box[3] - box[1]) * .10) for x, y in points]))
    sheet.over(layer.pre * inside[..., None] * strength)
    sheet.fill(cv2.GaussianBlur(bank, (0, 0), sheet.fine * .9) * inside, goal * .35, .7)

def pond(sheet, look, a, b):
    water(sheet, round_at(0, 0, 106, 40), calm(WATER[look], .95), (-130, -46, 130, 46))
    rnd = np.random.default_rng(7); around, angle = [], 0.0
    while angle < 2 * np.pi - .12:
        near = (np.sin(angle) + 1) / 2; wide = 15 + 9 * near + rnd.uniform(-2, 4)
        around.append((np.cos(angle + .1) * 107, np.sin(angle + .1) * 40 + 3 + 3 * near, wide, rnd.integers(6), rnd.random() < .5))
        angle += wide * .82 / np.hypot(107 * np.sin(angle + .1), 40 * np.cos(angle + .1))
    for x, y, wide, kind, turned in sorted(around, key=lambda one: one[1]): sheet.put(stone(kind), x, y, wide=wide, high=wide * .56, mirrored=turned)

def lilies(sheet, look, a, b):
    pad, flower = load('encounter/lily-pad'), load('encounter/lily-flower'); h, s, v = colours(flower)
    flower = toned(flower, None if look == 'white' else calm({'pink': '#e3a0b4', 'yellow': '#e8cf7a'}[look], .85), ((v > .5) & (s < .45)).astype(np.float32))
    for i, (x, y) in enumerate(((-58, 6), (34, -4), (66, 12), (-12, 18))):
        sheet.put(pad, x, y + 6, wide=37, mirrored=i % 2 == 1); sheet.put(pad, x + (15 if i % 2 else -12), y + 9, wide=20, mirrored=i % 2 == 0)
        sheet.put(flower, x - 2, y + 2, wide=21, mirrored=i % 2 == 1)

def bridge(sheet, look, a, b):
    goal = None if look == 'wood' else calm(a, .72)
    layer = Sheet(sheet.box, sheet.fine); rail = toned(load('sprites/fence'), goal)
    layer.lay(rail, box_of(-64, -44, 70, -10), dim=.8)
    layer.lay(np.concatenate([planks(goal, True)] * 2, 1), [(-66, -13), (68, -13), (72, 1), (-72, 1)])
    layer.lay(board(1, goal), box_of(-73, 1, 73, 7), line=True, dim=.86); layer.lay(rail, box_of(-73, -33, 73, 5))
    layer.arched(73, 24); sheet.over(layer.pre)

def fountain(sheet, look, a, b):
    goal = {'stone': None, 'shell': calm('#dfb8a2', .8), 'gold': calm('#d8b05c', .85)}[look]
    bed = load('adventure/secret-bed'); h, s, v = colours(bed); bed = toned(bed, goal, (s < .28).astype(np.float32))
    wide, high = 78, 60; foot = 14; at = lambda fx, fy: (fx * wide - wide / 2, foot - high + fy * high)
    sheet.lay(bed, box_of(*at(0, 0), *at(1, 1))); blue = calm(WATER['clear'], .95)
    middle = at(.5, .43); water(sheet, round_at(*middle, wide * .345, high * .235), blue, (-40, middle[1] - 18, 40, middle[1] + 18))
    for kind, x, y, w in ((3, 0, middle[1] + 7, 36), (1, 1, middle[1] - 9, 25), (5, -1, middle[1] - 19, 16)): sheet.put(stone(kind, goal), x, y, wide=w)
    top = middle[1] - 27
    for i, reach in enumerate((-25, -15, 15, 25)):
        t = np.linspace(0, 1, 24); fall = middle[1] + (3 if i in (1, 2) else -1)
        way = np.stack([reach * t, top - 26 * 4 * t * (1 - t) * .5 + (fall - top) * t ** 2], 1)
        sheet.contour(way, (.90, .96, .97), 1.2, closed=False, strength=.5); sheet.contour(way[3:16], (1, 1, 1), .5, closed=False, strength=.7)
        sheet.contour(round_at(reach, fall, 3.6, 1.2, 24), (.95, .98, .98), .5, strength=.45)

def path(sheet, look, a, b):
    way = lambda t: np.array((-115 + t * 230, np.sin(t * np.pi * 1.5) * 14))
    if look == 'wood':  # boards across the way, seen from the front: short from near to far, a dark edge towards the viewer
        wood = calm('#a97a52')
        for i in range(17):
            (x0, y0), (x1, y1) = way((i + .06) / 17), way((i + .94) / 17); off = (i * 7 % 5 - 2) * .7
            far, near = -11 + off, 9 + off; lean = 5
            top = [(x0 + lean, y0 + far), (x1 + lean, y1 + far), (x1, y1 + near), (x0, y0 + near)]
            sheet.lay(board(i, wood, True), [(x0, y0 + near), (x1, y1 + near), (x1, y1 + near + 3), (x0, y0 + near + 3)], dim=.55)
            sheet.lay(board(i, wood, True), top, line=True, dim=1 - .04 * (i * 5 % 4))
        return
    for i in range(9):
        x, y = way(i / 8)
        sheet.put(toned(load('encounter/stone-flat'), calm('#a7a9a4') if look == 'stone' else calm('#d3bf98')), x, y + 9, wide=36 - i % 3 * 3, high=16, mirrored=i % 2 == 1)

def bench(sheet, look, a, b):
    goal = None if look == 'wood' else calm(a, .62)
    post = lambda x0, x1, y0, y1, dim: sheet.lay(board(2, goal, True), box_of(x0, y0, x1, y1), line=True, dim=dim)
    for x in (-45, 39): post(x, x + 6, -66, -2, .78)
    for i, y in enumerate((-64, -50)): sheet.lay(board(i, goal), box_of(-52, y, 52, y + 11), line=True)
    seat = [(-48, -33), (48, -33), (54, -24), (-54, -24)]; sheet.lay(np.concatenate([board(1, goal), board(3, goal)]), seat, line=True)
    for x in (-50, 43): post(x, x + 7, -21, 4, .92)
    sheet.lay(board(0, goal), box_of(-54, -24, 54, -19), line=True, dim=.82)

def arch(sheet, look, a, b):
    gate = load('things/gate'); high, wide = gate.shape[:2]; ys, xs = np.mgrid[:high, :wide] / np.array((high, wide)).reshape(2, 1, 1)
    open_to = np.interp(ys, (.41, .52, 1), (.032, 0, 0))
    gate[..., 3] *= ~((ys > .41) & (xs > .27 + open_to) & (xs < .736 - open_to))
    h, s, v = colours(gate); blossom = (((h < 62) | (h > 285)) & (s > .22) & (v > .5)).astype(np.float32)
    blossom = cv2.morphologyEx(blossom, cv2.MORPH_CLOSE, np.ones((3, 3)))
    sheet.put(toned(gate, calm({'red': '#cf5a6c', 'yellow': '#e8c258', 'white': '#f4efe4'}[look], .95), blossom), 0, 6, wide=122, high=122)

def ladder(sheet, look, a, b):
    goal = {'wood': None, 'rope': calm('#d9c49a'), 'red': calm(a, .72)}[look]
    if look == 'rope':
        for i in range(8): sheet.lay(board(i, goal), box_of(-14, -17 - i * 15, 14, -12 - i * 15), line=True)
        for x in (-11, 11): rope(sheet, [(x, -130), (x, 3)])
        return
    for x in (-15, 9): sheet.lay(board(2, goal, True), box_of(x, -130, x + 6, 4), line=True, dim=.9)
    for i in range(8): sheet.lay(board(i, goal), box_of(-15, -18 - i * 15, 15, -12 - i * 15), line=True)

def house(sheet, look, a, b):
    sheet.lay(planks(calm('#cfae82'), True), box_of(-50, -70, 50, -4))
    for x in (-54, 47): sheet.lay(board(2, None, True), box_of(x, -70, x + 7, -3), line=True, dim=.9)
    sheet.fill(cv2.GaussianBlur(sheet.area(box_of(-50, -70, 50, -57)), (0, 0), sheet.fine * 2) * sheet.area(box_of(-50, -70, 50, -4)), (.16, .10, .08), .55)
    sheet.fill(sheet.area([(-15, -4), (-15, -36), (-9, -43), (9, -43), (15, -36), (15, -4)]), (.15, .10, .08))
    door = part(load('things/gate'), .30, .435, .715, .945); sheet.lay(door, box_of(-14.5, -43, 14.5, -4))
    for x in (-32, 32):
        ring, glass = round_at(x, -38, 9.6, 9.6), round_at(x, -38, 8, 8)
        sheet.fill(sheet.area(ring), rgb('#7a4f30')); sheet.contour(ring, rgb('#3f281a'), .8); sheet.fill(sheet.area(glass), rgb('#f0cf8c'))
        sheet.fill(cv2.GaussianBlur(sheet.area(round_at(x + 2, -35, 6, 5)), (0, 0), sheet.fine), rgb('#fbeec6'), .8)
        for line in ([(x - 8, -38), (x + 8, -38)], [(x, -46), (x, -30)]): sheet.contour(line, rgb('#6a4329'), 1.6, closed=False, strength=1)
        sheet.contour(glass, rgb('#3f281a'), .6)
    sheet.lay(board(1), box_of(-66, -5, 66, 4), line=True)
    goal = {'red': calm('#b5584c', .85), 'blue': calm('#5d83ab', .9), 'green': calm('#6c9160', .9)}[look]
    half = lambda y: np.interp(y, (-115, -52), (58, 71))
    for row, (top, foot) in enumerate(((-76, -52), (-95, -71), (-114, -90))):  # shingles, the lower rows first: each row lies over the one below it
        many = 11 - row % 2; share = lambda k, y: (2 * k / many - 1) * half(y)
        sheet.fill(cv2.GaussianBlur(sheet.area(box_of(-half(foot), foot - 2, half(foot), foot + 3)), (0, 0), sheet.fine) * sheet.pre[..., 3], (.12, .06, .06), .5)
        for k in range(many):
            low = foot + (k * 5 + row * 3) % 4 * .7
            sheet.lay(board(k * 3 + row, goal, True), [(share(k, top), top), (share(k + 1, top), top), (share(k + 1, foot), low), (share(k, foot), low)], line=True, dim=1 - (k * 7 + row * 4) % 5 * .045)
    sheet.lay(board(1, goal), box_of(-61, -120, 61, -111), line=True, dim=1.04)

def swing(sheet, look, a, b):
    if look != 'tyre':
        for x in (-1, 1): rope(sheet, [(x * 14, -114), (x * 18, -25)])
        seat = load('things/plank'); sheet.put(toned(seat, None if look == 'wood' else calm(a, .72)), 0, -20, wide=52, high=9); return
    for x in (-1, 1): rope(sheet, [(x * 14, -114), (x * 14, -46)])
    dark = rgb('#4a4c50'); sheet.fill(sheet.area(round_at(0, -36, 22, 22)), dark * .4); sheet.fill(sheet.area(round_at(0, -36, 21, 21)), dark)
    light = sheet.area(round_at(0, -36, 18.5, 18.5)) - sheet.area(round_at(1.6, -34, 18, 18)); sheet.fill(cv2.GaussianBlur(light.clip(0, 1), (0, 0), sheet.fine * .5), rgb('#8d9094'), .8)
    for angle in np.linspace(0, 2 * np.pi, 26, endpoint=False):
        out = np.array((np.cos(angle), np.sin(angle))); sheet.contour([out * 18.6 + (0, -36), out * 21 + (0, -36)], dark * .45, .8, closed=False)
    sheet.contour(round_at(0, -36, 14.5, 14.5), dark * .55, .8)
    hole = sheet.area(round_at(0, -36, 11, 11)); sheet.pre = sheet.pre * (1 - hole[..., None]); sheet.contour(round_at(0, -36, 11, 11), dark * .4, 1.2)

def flag(sheet, look, a, b):
    whole = load('adventure/place-flag'); h, s, v = colours(whole); cloth = (((h < 45) | (h > 330)) & (s > .2)).astype(np.float32)
    cloth[:, :round(.215 * whole.shape[1])] = 0
    whole = toned(whole, calm({'star': '#e3b84f', 'sky': '#7fb0cc', 'berry': '#b8566a'}[look], .9), cloth); wide = 77 * whole.shape[1] / whole.shape[0]
    sheet.lay(whole, box_of(-wide * .11, -76, wide * .89, 1))

def beds(sheet, look, a, b):
    soil = np.concatenate([part(load('dig/soil'), 0, 0, 1, .4)] * 3, 1); goal = {'wood': None, 'stone': None, 'wicker': calm('#c9a56a')}[look]
    weave = np.concatenate([part(load('things/basket'), .16, .70, .84, .93)] * 5, 1)
    for y in (-6, 32):
        back, front = [(-86, y - 14), (86, y - 14)], [(92, y + 6), (-92, y + 6)]
        if look == 'stone':
            for i in range(9): sheet.put(stone(i), -80 + i * 20, y - 9, wide=24, high=12, dim=.85)
        else: sheet.lay(board(3) if look == 'wood' else toned(weave, goal), box_of(-88, y - 19, 88, y - 12), line=True, dim=.7)
        sheet.lay(soil, back + front, line=True, dim=.9)
        for i in range(8): sheet.put(load('sprites/clover' if i % 2 else 'sprites/fern'), -70 + i * 20, y + 2 - i % 3 * 3, high=15 + i % 3 * 2, mirrored=i % 3 == 1)
        if look == 'stone':
            for i in range(8): sheet.put(stone(i * 5 + 2), -81 + i * 23, y + 15, wide=28, high=15, mirrored=i % 2 == 1)
        else: sheet.lay(board(0) if look == 'wood' else toned(weave, goal), box_of(-94, y + 3, 94, y + 14), line=True)

def fence(sheet, look, a, b):
    one = toned(load('sprites/fence'), {'wood': None, 'white': calm('#e9e4d8'), 'green': calm('#7fa678', .8)}[look])
    for x in (48, -48): sheet.put(one, x, 4, wide=114, high=50)

def basket(sheet, look, a, b): in_basket(sheet, 0, 5, 60, None if look == 'wicker' else calm(a, .66) * .78)

BUILT = {'nest': nest, 'stones': stones, 'lantern': lantern, 'blanket': blanket, 'pond': pond, 'lilies': lilies, 'bridge': bridge, 'fountain': fountain, 'path': path, 'bench': bench,
    'arch': arch, 'ladder': ladder, 'house': house, 'swing': swing, 'flag': flag, 'beds': beds, 'fence': fence, 'basket': basket}

def built(step, look, box, scale):
    """The picture of a step in a look ({ id, colors }), RGBA 0..1, `scale` px to a unit."""
    sheet = Sheet(box, scale * 2); BUILT[step](sheet, look['id'], *look['colors']); return sheet.picture(scale)
