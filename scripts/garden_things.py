# What is built in the garden, put together from paintings the game already has (public/art/), so that it is by the same hand as everything
# else: a bench of painted boards, a pond of painted water between painted stones. Used by scripts/paint-garden.py.
# Everything is laid in the units of the shapes in src/garden/shapes/: (0, 0) is the foot of the thing, y goes down.
import cv2
import numpy as np
from pathlib import Path
from PIL import Image
from drift import blossom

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
        x0, y0 = np.clip(np.floor(at.min(0)).astype(int) - 3, 0, (self.wide, self.high)); x1, y1 = np.clip(np.ceil(at.max(0)).astype(int) + 3, 0, (self.wide, self.high))
        if x1 > x0 and y1 > y0:  # only where it lies: a wall is laid out of hundreds of pieces
            turn = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), at - np.float32((x0, y0)))
            one = cv2.warpPerspective(pre, turn, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_CUBIC).clip(0, 1)
            self.pre[y0:y1, x0:x1] = one + self.pre[y0:y1, x0:x1] * (1 - one[..., 3:])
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

def weathered(picture, goal, seed):
    """Wood that has stood in wind and rain: its paint (goal: rgb or None) is worn off along the grain and at the edges, where the grey wood looks through, and some moss sits below."""
    high, wide = picture.shape[:2]; rnd = np.random.default_rng(seed); size = wide / 256
    def soft(x, y): field = cv2.GaussianBlur(rnd.normal(size=(high, wide)).astype(np.float32), (0, 0), sigmaX=x * size, sigmaY=y * size); return field / field.std()
    shine = picture[..., :3] @ LIGHT; wood = picture[..., :3] * .55 + shine[..., None] * np.float32((.98, .95, .88)) * .45
    if goal is None: out = wood * .94
    else:
        edge = shine / max(np.percentile(shine[picture[..., 3] > .5], 92), .1) - 1
        bare = np.clip((soft(9, 1.6) * .5 + soft(3, 1.2) * .5 + edge * 1.6 - .35) * 2.2, 0, .8)[..., None]; out = toned(picture, goal)[..., :3] * (1 - bare) + wood * bare
    moss = np.clip((soft(5, 3) * .6 + soft(1.4, 1.4) * .5 - 1.9 + 1.5 * np.mgrid[:high, :wide][0] / high) * 1.6, 0, .6)[..., None]
    return np.dstack([(out * (1 - moss) + np.float32((.50, .56, .28)) * (.45 + .9 * shine[..., None]) * moss).clip(0, 1), picture[..., 3]]).astype(np.float32)

def old_board(i, goal=None, upright=False):
    one = weathered(board(i), goal, 20 + i); return np.rot90(one).copy() if upright else one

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

def shore(wider=0.0, down=0.0):
    """The edge of the pond as water makes it: bays and tongues, no round. wider: units further out."""
    t = np.linspace(0, 2 * np.pi, 180, endpoint=False); bay = 1 + .055 * np.sin(2 * t + .9) + .05 * np.sin(3 * t + 2.3) + .022 * np.sin(7 * t + .4)
    return np.stack([np.cos(t) * (105 * bay + wider), np.sin(t) * (39.5 * bay + wider * .62) + down], 1)

RIVER = ((1450, 742, 1840, 850), (2010, 748, 2480, 830), (180, 960, 700, 1056), (560, 880, 960, 990))  # boxes of deep/river-wide-behind.webp with nothing but water in them
def river_water(wide, high):
    """Water of our river painting after a plan: the far bank stands dark in it, before us lies the sky."""
    from by_example import painted; from tone import to_lab
    river = (to_lab(np.asarray(Image.open(ART / 'deep/river-wide-behind.webp').convert('RGB')).astype(np.float32) / 255) * 100).astype(np.float32)
    pieces = [river[y0:y1, x0:x1] for x0, y0, x1, y1 in RIVER]
    y, x = np.mgrid[:high, :wide] / np.array((high, wide)).reshape(2, 1, 1)
    sky = np.clip(1.25 - np.hypot((x - .36) / .42, (y - .66) / .3), 0, 1)
    trees = np.clip(np.sin(x * 11 + 1) + .6 * np.sin(x * 27), 0, 1) * np.clip(1 - y / .62, 0, 1)        # what stands behind the pond hangs in it upside down
    light = 54 + 14 * np.clip((y - .1) / .6, 0, 1) + 9 * sky - 9 * trees
    middle = np.concatenate([one.reshape(-1, 3) for one in pieces]).mean(0)
    plan = np.dstack([light, middle[1] - 1.2 * trees, middle[2] - 2.2 * sky + 2.4 * trees])
    return painted(plan, [(one, np.ones(one.shape[:2]), 0) for one in pieces], seed=3, piece=(76, 180), step=(44, 104), rows=1000, reach=34, mends=12)

def pond(sheet, look, a, b):
    from tone import to_lab, to_rgb
    lake = river_water(708, 276); goal = np.asarray(to_lab(calm(WATER[look], .9).reshape(1, 1, 3)))[0, 0] * 100
    lake = (lake - lake.mean((0, 1))) * (1, .75, .75) + goal; picture = np.dstack([to_rgb(lake / 100).clip(0, 1), np.ones(lake.shape[:2])]).astype(np.float32)
    earth, sand = rgb('#6b5136'), rgb('#a8926c'); rnd = np.random.default_rng(11)
    near = np.clip((shore()[:, 1] + 8) / 26, 0, 1)[:, None]; rim = shore() + (shore(9) - shore()) * (.06 + .94 * near) * (1 + .25 * np.sin(np.linspace(0, 40, 180)))[:, None]  # sand lies before the water, hardly any behind it
    beach = sheet.area(rim); soft = lambda field, px: cv2.GaussianBlur(field.astype(np.float32), (0, 0), px * sheet.fine)
    grain = soft(rnd.normal(size=beach.shape), .35); grain = grain / grain.std() * .035 + 1
    low = np.clip((np.mgrid[:sheet.high, :sheet.wide][0] / sheet.fine + sheet.box[1] + 12) / 24, 0, 1)[..., None]
    sheet.over(np.concatenate([(earth * (1 - low) + sand * low) * grain[..., None] * beach[..., None], beach[..., None]], 2).astype(np.float32))
    layer = Sheet(sheet.box, sheet.fine); layer.lay(picture, box_of(-118, -46, 118, 46)); wet = sheet.area(shore(down=1.7)) * sheet.area(shore())
    sheet.fill(beach * (1 - wet) * soft(wet, 1.4), earth * .55, .55); sheet.over(layer.pre * wet[..., None])
    far = wet * (1 - sheet.area(shore(down=9.5))); sheet.fill(soft(far, 1.6) * wet, rgb('#24443c'), .55)        # the bank stands dark in it
    flat = wet * np.clip(1 - soft(wet, 2.6), 0, 1) * low[..., 0]; sheet.fill(np.clip(flat * 1.7, 0, 1), sand, .5)       # and is shallow before us
    line = np.clip(wet - sheet.area(shore(-1.1, 1.2)), 0, 1) * low[..., 0]; sheet.fill(line, rgb('#e6f0e6'), .55)
    beside = lambda t, out: shore(out)[round(t * 180 / (2 * np.pi)) % 180]
    small = [(rnd.uniform(.05, .95) * np.pi, rnd.uniform(-1, 7), rnd.uniform(4, 8.5)) for _ in range(46)]
    big = [(t + rnd.normal(0, .035), out, wide) for t, out, wide in ((2.62, 4, 27), (2.86, 6, 21), (2.44, 5, 15), (3.35, 2, 17), (.42, 5, 30), (.62, 6, 18), (.24, 3, 16), (.8, 5, 12), (1.72, 6, 15), (1.86, 5, 11), (4.4, 0, 15), (4.55, 1, 11), (5.55, 1, 20), (5.75, 1, 13), (1.2, 6, 10))]
    for n, (t, out, wide) in enumerate(sorted(small + big, key=lambda one: beside(one[0], one[1])[1])):
        x, y = beside(t, out); high = wide * (.5 if wide > 10 else .62)
        sheet.fill(soft(sheet.area(round_at(x + wide * .06, y + .4, wide * .52, wide * .14)), .5), earth * .4, .5)
        sheet.put(stone(int(rnd.integers(30))), x, y + high * .18, wide=wide, high=high, mirrored=bool(n % 2))

def lilies(sheet, look, a, b):
    pad, flower = load('encounter/lily-pad'), load('encounter/lily-flower'); h, s, v = colours(flower)
    flower = toned(flower, None if look == 'white' else calm({'pink': '#e3a0b4', 'yellow': '#e8cf7a'}[look], .85), ((v > .5) & (s < .45)).astype(np.float32))
    for i, (x, y) in enumerate(((-58, 6), (34, -4), (66, 12), (-12, 18))):
        sheet.put(pad, x, y + 6, wide=37, mirrored=i % 2 == 1); sheet.put(pad, x + (15 if i % 2 else -12), y + 9, wide=20, mirrored=i % 2 == 0)
        sheet.put(flower, x - 2, y + 2, wide=21, mirrored=i % 2 == 1)

def bridge(sheet, look, a, b):
    worn = lambda picture, seed: weathered(picture, None if look == 'wood' else calm(a, .6) * .84, seed)
    layer = Sheet(sheet.box, sheet.fine); rail = worn(load('sprites/fence'), 1)
    layer.lay(rail, box_of(-64, -44, 70, -10), dim=.74)
    layer.lay(worn(np.concatenate([planks(None, True)] * 2, 1), 2), [(-66, -13), (68, -13), (72, 1), (-72, 1)])
    layer.lay(worn(board(1), 3), box_of(-73, 1, 73, 7), line=True, dim=.8); layer.lay(rail, box_of(-73, -33, 73, 5))
    layer.arched(73, 24); sheet.over(layer.pre)

class Eye:
    """How the eye of the garden sees a thing (SCENE and `at`, `size` in src/data/garden.js): the horizon lies at 250, and a ring lying at 520 is
    as round as the pond, .377 of its width. What is round is laid out in depth here, so everything is seen from the same height."""
    HORIZON, FAR = 250, (520 - 250) / .377
    def __init__(self, foot, size): self.high, self.far = (foot - self.HORIZON) / size, self.FAR / size
    def on(self, x, up, deep):
        """A point beside the foot of the thing, over the ground and behind it -> its place on the sheet."""
        near = self.far / (self.far + deep); return (x * near, -self.high + (self.high - up) * near)
    def ring(self, r, up, start=0, end=2 * np.pi, steps=72): return [self.on(r * np.cos(a), up, r * np.sin(a)) for a in np.linspace(start, end, steps)]

def masonry(goal):
    """A row of four painted stones, as on top of the garden's wall, the joints filled."""
    row = part(toned(load('boards/garden-wall-top'), goal), 0, .02, 1, .76); joint = (row[..., :3] * row[..., 3:]).sum((0, 1)) / row[..., 3].sum() * .42
    return np.dstack([row[..., :3] * row[..., 3:] + joint * (1 - row[..., 3:]), np.ones(row.shape[:2])]).astype(np.float32)

def around(sheet, eye, row, inner, outer, start, end, stones, shift=0, dim=1.0, lit=.26):
    """A ring of masonry from start to end (0 right, pi / 2 behind, pi left). inner, outer: [radius, height] of its two edges, the stones stand on the first one."""
    steps = max(8, round(abs(end - start) * 22)); wide = row.shape[1]; whole = np.concatenate([row] * (int(stones / 4) + 3), 1)
    share = lambda i: start + (end - start) * i / steps
    order = sorted(range(steps), key=lambda i: -np.sin(share(i + .5)))  # from behind to the front
    for i in order:
        a0, a1 = share(i), share(i + 1.25) if i < steps - 1 else share(i + 1)  # a little over the next piece, so no gap is seen between them
        at = lambda a: ((a - start) / (end - start) * stones / 4 + shift + 1) * wide
        cut = whole[:, round(at(a0)):round(at(a1))]
        middle = (a0 + a1) / 2; light = 1 + lit * (-.75 * np.cos(middle) - .35)  # the light comes from the upper left
        top, foot = outer, inner
        point = lambda a, edge: eye.on(edge[0] * np.cos(a), edge[1], edge[0] * np.sin(a))
        one = np.dstack([(cut[..., :3] * light).clip(0, 1), cut[..., 3]])
        sheet.lay(one, [point(a0, top), point(a1, top), point(a1, foot), point(a0, foot)], dim=dim)

def moss(sheet, where, seed, much=.16):
    """Cushions of moss on stone: where, 0..1. Their upper side is light, a dark hem lies under them."""
    grain = lambda size: (lambda n: n / n.std())(cv2.GaussianBlur(np.random.default_rng(seed).normal(size=where.shape).astype(np.float32), (0, 0), size * sheet.fine))
    high = grain(3.2) + .35 * grain(.7); from_, soft = np.quantile(high[where > .5], 1 - much), .12
    cover = np.clip((high - from_) / soft, 0, 1) * where; green = rgb('#7c8a52')
    under = np.roll(cover, round(.7 * sheet.fine), 0) * where; sheet.fill(under * (1 - cover), green * .35, .6)
    sheet.fill(cover, green, .95); lift = cover * np.clip(cover - np.roll(cover, round(1.1 * sheet.fine), 0), 0, 1)
    sheet.fill(cover * np.clip(grain(.5) * .5, 0, 1), green * .72, .5); sheet.fill(cv2.GaussianBlur(lift, (0, 0), sheet.fine * .3) * cover, rgb('#a3ad72'), .6)

def fountain(sheet, look, a, b):
    """A round basin of the garden's masonry with a bowl on a pillar in it: rings laid out in depth, so that it stands level in the pond."""
    goal = {'stone': None, 'shell': calm('#dfb8a2', .8), 'gold': calm('#d8b05c', .85)}[look]
    eye, row = Eye(514, 1.1), masonry(goal); half, full = np.pi, 2 * np.pi; blue = calm(WATER['clear'], .95); line = row[..., :3].reshape(-1, 3).mean(0) * .36
    pool = lambda r, up: water(sheet, eye.ring(r, up), blue, (-r - 2, eye.on(0, up, r)[1] - 2, r + 2, eye.on(0, up, -r)[1] + 2))
    edge = lambda r, up, start=0, end=full, width=.5: sheet.contour(eye.ring(r, up, start, end), line, width, closed=end - start == full)
    LEVEL = 10; around(sheet, eye, row, (31, LEVEL - 4), (31, 15), 0, half, 9, dim=.62); pool(31, LEVEL)
    sheet.fill(cv2.GaussianBlur(sheet.area(eye.ring(9, LEVEL)), (0, 0), sheet.fine * 1.2), blue * .4, .6)
    around(sheet, eye, row, (31, 15), (38, 15), 0, half, 7); edge(31, 15, 0, half); edge(38, 15, 0, half)
    def jets(back):
        for i in range(8):
            way = np.pi / 8 + i * np.pi / 4
            if (np.sin(way) > 0) != back: continue
            t = np.linspace(0, 1, 24); up = 47 + 16 * 4 * t * (1 - t) * .5 + (LEVEL - 47) * t ** 2
            points = np.array([eye.on(23 * s * np.cos(way), h, 23 * s * np.sin(way)) for s, h in zip(t, up)])
            sheet.contour(points, (.90, .96, .97), 1.1, closed=False, strength=.34 if back else .5); sheet.contour(points[3:16], (1, 1, 1), .5, closed=False, strength=.45 if back else .7)
            fall = [eye.on(23 * np.cos(way) + 3.4 * np.cos(q), LEVEL, 23 * np.sin(way) + 3.4 * np.sin(q)) for q in np.linspace(0, full, 24)]
            sheet.contour(fall, (.95, .98, .98), .5, strength=.45)
    jets(True)
    around(sheet, eye, row, (5.5, LEVEL), (4.5, 30), half, full, 2, dim=.9); edge(5.5, LEVEL, half, full)  # the pillar, then the bowl on it
    around(sheet, eye, row, (9, 33), (13, 38), 0, half, 4, dim=.6); pool(12, 37)
    around(sheet, eye, row, (5, 29), (15, 38), half + .1, full - .1, 5, shift=.12, dim=.82, lit=.4)
    around(sheet, eye, row, (12, 38), (15.5, 38), 0, full, 10, dim=1.05); edge(15.5, 38); edge(12, 38); edge(5, 29, half, full)
    sheet.contour([eye.on(0, 38, 0), eye.on(0, 47, 0)], (.92, .97, .98), 2, closed=False, strength=.6)
    moss(sheet, sheet.area(eye.ring(15.5, 38)) - sheet.area(eye.ring(12, 38)), 5)
    jets(False)
    for up, shift in ((0, .06), (5.5, .19)): around(sheet, eye, row, (36, up), (36, up + 5.5), half, full, 10, shift=shift, dim=.86); edge(36, up + 5.5, half, full, .3)
    around(sheet, eye, row, (38, 11), (38, 15), half, full, 7, dim=.92); around(sheet, eye, row, (31, 15), (38, 15), half, full, 7, dim=1.08)
    edge(31, 15, half, full); edge(38, 15, half, full, .4); edge(38, 11, half, full); edge(36, 0, half, full)
    front = [*eye.ring(38, 15, half, full), *eye.ring(36, 0, half, full)[::-1]]
    moss(sheet, (sheet.area(eye.ring(38, 15)) + sheet.area(front)).clip(0, 1) * (1 - sheet.area(eye.ring(31, 15))), 11)
    for x in (-1, 1): sheet.contour([eye.on(x * 36, 0, 0), eye.on(x * 36, 11, 0)], line, .5, closed=False); sheet.contour([eye.on(x * 38, 11, 0), eye.on(x * 38, 15, 0)], line, .5, closed=False)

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
    goal = None if look == 'wood' else calm(a, .5) * .9
    post = lambda x0, x1, y0, y1, dim: sheet.lay(old_board(2, goal, True), box_of(x0, y0, x1, y1), line=True, dim=dim)
    for x in (-45, 39): post(x, x + 6, -66, -2, .78)
    for i, y in enumerate((-64, -50)): sheet.lay(old_board(i, goal), box_of(-52, y, 52, y + 11), line=True)
    seat = [(-48, -33), (48, -33), (54, -24), (-54, -24)]; sheet.lay(np.concatenate([old_board(1, goal), old_board(3, goal)]), seat, line=True)
    for x in (-50, 43): post(x, x + 7, -21, 4, .92)
    sheet.lay(old_board(0, goal), box_of(-54, -24, 54, -19), line=True, dim=.82)

GREENS = np.float32([rgb(c) for c in ('#2f4a34', '#4d7442', '#7fa04f', '#bccb7c')])  # from deep in the leaves to the sun
def leaves(sheet, rnd, clumps):
    """Clumps of the leaves of our trees, the first ones deep in the shade of the last. clumps: (x, y, wide, light added)"""
    cards = [load(f'sprites/tree-leaves-{n}') for n in (1, 2)]
    for n, (x, y, wide, more) in enumerate(clumps):
        card = cards[n % 2]; tone = np.clip((card[..., :3] @ LIGHT - .25) * .75 + (.22 + .62 * n / len(clumps) + more + rnd.normal(0, .07)) * .62 - .10, 0, 1)
        sheet.put(np.dstack([np.stack([np.interp(tone, (0, .3, .65, 1), GREENS[:, k]) for k in range(3)], -1), card[..., 3]]).astype(np.float32), x, y + wide * .4, wide=wide, turn=rnd.uniform(-50, 50), mirrored=n % 3 == 1)

def in_blossom(sheet, rnd, places, kinds, goal=None):
    """Blossoms of our meadow painting in groups, a large one with small ones beside it, where there are leaves. places: (x, y, light); kinds: names in drift.py, the first ones oftener; goal: the colour of the coloured ones"""
    for x, y, light in places:
        for k in range(int(rnd.integers(1, 4))):
            wide = rnd.uniform(8.5, 12.5) if k == 0 else rnd.uniform(4.5, 8); kind = kinds[min(len(kinds) - 1, int(rnd.exponential(.9)))]; one = blossom(kind, int(rnd.integers(9)))
            if goal is not None and kind != 'white': one = toned(one, goal)
            at = np.array((x, y)) + (rnd.normal(0, 6, 2) if k else 0); column, line = sheet.px(at).astype(int)
            if sheet.pre[line, column, 3] > .9: sheet.put(one, at[0], at[1] + wide / 2, wide=wide, turn=rnd.uniform(-60, 60), dim=light)

def arch(sheet, look, a, b):
    """An old wooden arch, overgrown: leaves climb up both sides and meet on top."""
    rnd = np.random.default_rng(8); TOP, REACH = -64, 44  # where the round begins, how far it reaches from the middle
    def on(way, out=0):  # way: 0 at the left foot, 1 at the right one; out: units outwards. -> the point, and the way outwards
        long = -TOP * 2 + np.pi * REACH; at = way * long
        if at < -TOP: return np.array((-REACH - out, -at)), np.array((-1, 0))
        if at > long + TOP: return np.array((REACH + out, at - long)), np.array((1, 0))
        turn = np.pi - (at + TOP) / REACH; away = np.array((np.cos(turn), -np.sin(turn))); return np.array((0, TOP)) + away * (REACH + out), away
    for n in range(20):  # the wood: short boards round the bend, with laths across
        (p, u), (q, v) = on(n / 20), on((n + 1) / 20)
        for out, wide, dim in ((-7, 3.4, .74), (4, 4.6, .92)): sheet.lay(old_board(n, None, True), [p + u * (out + wide), q + v * (out + wide), q + v * out, p + u * out], line=True, dim=dim)
        if n % 2: sheet.lay(board(n), [p + u * 7 - (0, 1), p + u * 7 + (0, 1), p - u * 6 + (0, 1), p - u * 6 - (0, 1)], line=True, dim=.7)
    clumps = []
    for way in (np.arange(74) + rnd.uniform(-1.5, 2.5, 74)).clip(0, 74) / 74: foot = min(way, 1 - way) * 2; (x, y), _ = on(way, rnd.normal(1.5, 4.5) + 3 * foot); clumps.append((x, y, rnd.uniform(13, 20) * (.72 + .5 * foot), .06 + .16 * (.5 - way)))
    leaves(sheet, rnd, sorted(clumps, key=lambda one: one[2], reverse=True))  # the large ones first, in the shade of the small ones
    ways = (np.arange(24) + rnd.uniform(.1, .9, 24)) / 24; places = [(*on(way, rnd.normal(2, 4))[0], .97 + .10 * (.5 - way)) for way in ways]
    in_blossom(sheet, rnd, places, *{'red': (('pink', 'pink', 'mauve', 'white'), calm('#cf6474', .95)), 'yellow': (('yellow', 'yellow', 'orange', 'white'),), 'white': (('white', 'white', 'white', 'yellow'),)}[look])

def bush(sheet, look, a, b):
    """A round bush in blossom: leaves from the ground up, light where the sun falls on it."""
    rnd = np.random.default_rng(21); clumps = []; WIDE, HIGH = 45, 60
    for n in range(120):
        turn, far = ((n + rnd.uniform(0, 1)) / 34 * np.pi, rnd.uniform(.9, 1)) if n < 34 else (rnd.uniform(0, np.pi), np.sqrt(rnd.uniform(0, .85))); x, y = np.cos(turn) * WIDE * far * (1 + .06 * np.sin(turn * 7)), -np.sin(turn) ** .62 * HIGH * far * (1 + .06 * np.sin(turn * 5 + 1)) - 6
        clumps.append((x, y, rnd.uniform(16, 25), .62 * (-y / HIGH - .84) - .20 * x / WIDE, far))
    leaves(sheet, rnd, [one[:4] for one in sorted(clumps, key=lambda one: -one[4] + rnd.normal(0, .25))])  # its rim lies behind
    places = [(x, y, .96 + .12 * (-y / HIGH - .5)) for turn, far in zip(rnd.uniform(.12, np.pi - .12, 26), np.sqrt(rnd.uniform(.02, .95, 26))) for x, y in [(np.cos(turn) * WIDE * far, -np.sin(turn) * HIGH * far - 6)]]
    in_blossom(sheet, rnd, places, *{'pink': (('pink', 'pink', 'mauve', 'white'),), 'white': (('white', 'white', 'white', 'yellow'),), 'orange': (('orange', 'orange', 'yellow', 'white'),)}[look])

def ladder(sheet, look, a, b):
    goal = {'wood': None, 'rope': calm('#d9c49a'), 'red': calm(a, .6) * .84}[look]
    if look == 'rope':
        for i in range(8): sheet.lay(board(i, goal), box_of(-14, -17 - i * 15, 14, -12 - i * 15), line=True)
        for x in (-11, 11): rope(sheet, [(x, -130), (x, 3)])
        return
    for x in (-15, 9): sheet.lay(old_board(2, goal, True), box_of(x, -130, x + 6, 4), line=True, dim=.9)
    for i in range(8): sheet.lay(old_board(i, goal), box_of(-15, -18 - i * 15, 15, -12 - i * 15), line=True)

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
    # moss where the rain stays longest: along the foot of every row and on the ridge
    rows = sum(sheet.area([(-half(y) + 1, y - 7), (half(y) - 1, y - 7), (half(y) - 1, y + 1), (-half(y) + 1, y + 1)]) for y in (-52, -71, -90)) + sheet.area(box_of(-59, -119, 59, -112))
    moss(sheet, rows.clip(0, 1) * (sheet.pre[..., 3] > .9), 9, .24)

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
    goal = {'wood': None, 'white': calm('#e9e4d8'), 'green': calm('#7fa678', .7) * .9}[look]
    for seed, x in enumerate((48, -48)): sheet.put(weathered(load('sprites/fence'), goal, 5 + seed), x, 4, wide=114, high=50)

def basket(sheet, look, a, b): in_basket(sheet, 0, 5, 60, None if look == 'wicker' else calm(a, .66) * .78)

BUILT = {'nest': nest, 'stones': stones, 'lantern': lantern, 'blanket': blanket, 'pond': pond, 'lilies': lilies, 'bridge': bridge, 'fountain': fountain, 'path': path, 'bench': bench,
    'arch': arch, 'bush': bush, 'ladder': ladder, 'house': house, 'swing': swing, 'flag': flag, 'beds': beds, 'fence': fence, 'basket': basket}

def built(step, look, box, scale):
    """The picture of a step in a look ({ id, colors }), RGBA 0..1, `scale` px to a unit."""
    sheet = Sheet(box, scale * 2); BUILT[step](sheet, look['id'], *look['colors']); return sheet.picture(scale)
