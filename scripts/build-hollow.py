"""The main cavern of the home, seen from its near end: one closed room of rock under ground, every cavern an opening in its wall, some with several, joined
by a walkway that climbs along the wall, with steps and bridges, from the embers below to the ice above. It is worked out as a distance in space (no model,
no paid service), lit by its lanterns and by what shines out of the openings, and painted with the game's own painted textures.

  <python with torch> -u -X utf8 scripts/build-hollow.py [part] [--rough] [--grey] [--kept] [--out]
part: 0.4 for a small one to look at; --rough: the rock in larger steps; --grey: only its form; --kept: the rock as it was worked out last time;
--out: write public/art/deep/home.webp, home.json and src/data/hollow.js; --places: only where things grow beside the openings, from what is there
--guide: only the picture that an image model paints over (devlog/review/caverns/guide.png), and keep the form;
<painting.png> --painted --out: write the files from that painting, with the depth of the form that was kept
"""
import base64, json, math, sys, tempfile, time
from pathlib import Path
import numpy as np, torch
import torch.nn.functional as F
from PIL import Image

ROOT = Path(__file__).parent.parent
ART = ROOT / 'public' / 'art'
GPU = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
KINDS = ['stone', 'fire', 'ice', 'water', 'desert', 'forest', 'mountain', 'warm', 'wood', 'meadow', 'gate']
# unit: what the picture shows in the plane z = 0; safe: the shares below count in this. An opening lies in the wall: middle and ground of it, width and height as
# seen (shares of the width), what is special about it, how it leans, then further openings of the same cavern: [aside, up, width, height] in halves of its own width.
# cleft: where the wall falls back into a gorge that leads on into the dark, by height; bridges cross it.
SITE = dict(size=(2400, 2400), safe=(1500, 1500), unit=(1560, 1560), pitch=7, cleft=((-.2, .54), (.15, .53), (.30, .485), (.40, .40), (.62, .405), (.78, .385), (1.2, .37)), sites=[
    ('cave-fire', .185, .915, .245, .170, 'fire', .08, [(1.26, .5, .30, .42)]),
    ('pantry', .470, .905, .112, .100, 'warm', .05, [(-1.34, .15, .34, .5)]),
    ('cave-desert', .755, .925, .260, .160, 'desert', -.05, [(-1.24, .6, .26, .42)]),
    ('cave-forest', .165, .665, .215, .205, 'forest', -.08, [(1.28, .35, .26, .40)]),
    ('nook', .345, .660, .078, .098, 'wood', 0, []),
    ('nest', .525, .725, .140, .105, 'forest', .08, [(1.36, .5, .34, .44)]),
    ('cave-water', .815, .690, .240, .175, 'water', .04, [(-1.25, .3, .28, .5)]),
    ('play', .580, .555, .120, .096, 'meadow', -.05, []),
    ('nest3', .085, .425, .100, .084, 'stone', .10, []),
    ('sea', .285, .425, .098, .098, 'gate', 0, []),
    ('nest2', .520, .400, .110, .090, 'stone', .08, [(1.40, .4, .38, .5)]),
    ('cave-mountain', .815, .435, .210, .190, 'mountain', -.10, [(-1.26, .3, .26, .44)]),
    ('cave-ice', .325, .245, .230, .165, 'ice', -.06, [(-1.28, .75, .30, .55)]),
    ('gate', .645, .230, .098, .098, 'gate', 0, [])])
# free stones that stand on the ground or hang from the roof before the wall: middle, where they end, how far before it (z), how thick at their foot
STONES_FREE = dict(up=[(.352, .830, 40., 44.), (.590, .800, 60., 30.), (.945, .765, 60., 44.), (.995, .560, 90., 60.), (-.01, .720, 80., 60.)], down=[(.050, .300, 60., 54.), (.555, .170, 40., 44.), (.735, .130, 90., 44.), (.955, .200, 50., 60.), (.165, .080, 100., 36.)])
# walkways from ledge to ledge: a shelf along the wall, steps where it is steep, a bridge of stone where the wall falls back. 'here': where one comes in
PATHS = [('here', 'pantry'), ('cave-fire', 'pantry'), ('pantry', 'cave-desert'), ('cave-fire', 'cave-forest'), ('pantry', 'nest'), ('cave-desert', 'cave-water'), ('cave-forest', 'nook'), ('nook', 'nest'), ('nest', 'cave-water'), ('nest', 'play'),
         ('cave-forest', 'nest3'), ('nest3', 'sea'), ('nook', 'sea'), ('sea', 'nest2'), ('play', 'nest2'), ('play', 'cave-mountain'), ('cave-water', 'cave-mountain'), ('sea', 'cave-ice'), ('cave-ice', 'gate'), ('nest2', 'gate'), ('gate', 'cave-mountain')]
AWAY, DEEP = 1150., 620.  # units from the eye to the nearest rock, and from there to the farthest opening
INTO = .30  # so deep a tunnel is painted, in widths of its opening; what is seen farther in is the cavern itself
KEPT = Path(tempfile.gettempdir())
VOXEL = 6. if '--rough' in sys.argv else 3.
STONES = torch.tensor([.013, .024, .013], device=GPU)  # one over the size of the slabs it is broken into
SUN = torch.tensor([-0.34, 0.80, 0.50], device=GPU); SUN = SUN / SUN.norm()

# ---------- noise ----------
def fract(v): return v - torch.floor(v)
def hash1(p):
    p = fract(p * p.new_tensor([.1031, .1030, .0973])); p = p + (p * (p[..., [1, 0, 2]] + 33.33)).sum(-1, keepdim=True)
    return fract((p[..., 0] + p[..., 1]) * p[..., 2])
def hash3(p):
    p = fract(p * p.new_tensor([.1031, .1030, .0973])); p = p + (p * (p[..., [1, 0, 2]] + 33.33)).sum(-1, keepdim=True)
    return fract((p[..., [0, 0, 1]] + p[..., [1, 0, 0]]) * p[..., [2, 1, 0]])
def noise(p):
    i = torch.floor(p); f = p - i; f = f * f * (3 - 2 * f); total = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1):
                w = (f[..., 0] if x else 1 - f[..., 0]) * (f[..., 1] if y else 1 - f[..., 1]) * (f[..., 2] if z else 1 - f[..., 2])
                total = total + w * hash1(i + i.new_tensor([x, y, z]))
    return total
def fbm(p): return noise(p) * .53 + noise(p * 2.03 + 7.) * .27 + noise(p * 4.1 + 3.) * .14 + noise(p * 8.3) * .06
def at(*parts): return torch.stack(torch.broadcast_tensors(*[q if torch.is_tensor(q) else torch.tensor(float(q), device=GPU) for q in parts]), -1)
def boulders(p):
    """-> how far from the joint between two stones, which stone"""
    i = torch.floor(p); f = p - i; a = torch.full(p.shape[:-1], 9., device=p.device); b = a.clone(); who = torch.zeros_like(a)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            for z in (-1, 0, 1):
                g = i.new_tensor([x, y, z]); r = g + hash3(i + g) * .8 + .1 - f; d = (r * r).sum(-1); first = d < a
                b = torch.where(first, a, torch.minimum(b, d)); who = torch.where(first, hash1(i + g + 5.), who); a = torch.where(first, d, a)
    return b.sqrt() - a.sqrt(), who
def smin(a, b, k): h = (k - (a - b).abs()).clamp(min=0) / k; return torch.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def step(a, b, v): t = ((v - a) / (b - a)).clamp(0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t[..., None]
def detail(z, near): return torch.maximum(step(-470., -90., z), step(74., 6., near)) * .84 + .16  # small stones and cracks only in front and round the openings: far walls are large quiet planes
def rgb(*v): return torch.tensor(v, device=GPU)

class Hollow:
    def __init__(self):
        self.__dict__.update(SITE); pitch = math.radians(self.pitch); W, H = self.unit; w, h = self.safe
        self.ahead = rgb(0., -math.sin(pitch), -math.cos(pitch)); self.up = rgb(0., math.cos(pitch), -math.sin(pitch)); self.right = rgb(1., 0., 0.)
        self.shine = rgb(-.62, .62, .48); self.shine = self.shine / self.shine.norm(); self.eye = -self.ahead * AWAY; self.reach = (W / 2 / AWAY, H / 2 / AWAY); self.caves = []
        self.low, self.roof = float((self.up * (-H / 2))[1]) + 14, float((self.up * (H / 2))[1]) - 6
        for n, (id, u, v, wide, high, kind, lean, more) in enumerate(self.sites):
            far = .3
            for _ in range(14): spot, scale = self.at(u, v, far); x, y = float(spot[0]), float(spot[1]); z = self.wall_at(x, y + high * w * .4); far = far * .4 + .6 * float(-z / DEEP)  # where the line of sight meets the wall
            half = wide * w * scale / 2; slope = (self.wall_at(x + half, y + half * .5) - self.wall_at(x - half, y + half * .5)) / (2 * half); yaw = max(-.5, min(.5, math.atan(-slope) * .7)); half /= math.cos(yaw)
            z = max(z, (self.wall_at(x + half * .8, y + half * .4) + self.wall_at(x - half * .8, y + half * .4)) / 2) + 6
            holes = [(0., 0., half, high * w * scale)] + [(a * half, b * half, c * half, d * half * 1.5) for a, b, c, d in more]
            self.caves.append(dict(id=id, n=n, x=x, y=y, z=z, half=half, high=high * w * scale, scale=scale, kind=KINDS.index(kind), gate=kind == 'gate', lean=lean, cos=math.cos(yaw), sin=math.sin(yaw), holes=holes, seed=n * 1.37 % 7.7))
        here, _ = self.at(.47, 1.03, -.12); self.by = {c['id']: c for c in self.caves}; self.by['here'] = dict(x=float(here[0]), y=self.low + 26, z=float(here[2]), half=30, scale=1., sin=0., cos=1.)
        self.ways = [self.way(self.by[a], self.by[b], i) for i, (a, b) in enumerate(PATHS)]
        self.lanterns = torch.stack([w['points'][k] + rgb(0., 0., w['wide'] * .6) for w in self.ways for k in (3, 9)])
        print('caves', {c['id']: (round(c['x']), round(c['y']), round(c['z']), round(c['half'])) for c in self.caves}); print(len(self.ways), 'ways')

    def at(self, u, v, far):
        away = AWAY + far * DEEP / float(-self.ahead[2]); scale = away / AWAY; w, h = self.safe
        return self.eye + self.ahead * away + self.right * ((u - .5) * w * scale) + self.up * ((.5 - v) * h * scale), scale

    def wall(self, x, y):
        """how far back the wall of the room stands there (z): it closes round the sides, leans back towards the roof, bulges, and falls back in the cleft"""
        W, H = self.unit; up = ((y - self.low) / (self.roof - self.low)).clamp(-.2, 1.3); side = x.abs() / (W * .5)
        broad = fbm(at(x * .0058, y * .0050, 3.)) - .5; ribs = noise(at(x * .015 + noise(at(x * .004, y * .006, 5.)) * 1.5, y * .0032, 7.)) - .5
        z = -90 - 300 * step(.02, .95, up) + 210 * side.clamp(max=1.6) ** 2.4 + broad * 320 + ribs * 84
        v = ((H * .5 - y) / H).clamp(-.3, 1.3); line = torch.zeros_like(x)
        for (a, ua), (b, ub) in zip(self.cleft[:-1], self.cleft[1:]): line = torch.where((v >= a) & (v <= b), ua + (ub - ua) * ((v - a) / (b - a)), line)
        off = (x / W + .5 - line - (fbm(at(1., y * .012, 9.)) - .5) * .05).abs(); return z - 330 * step(.075, .022, off) * (.35 + .65 * step(0., .3, up))
    def wall_at(self, x, y): return float(self.wall(rgb(float(x)), rgb(float(y)))[0])

    def way(self, a, b, i):
        """the middle line of a walkway: points, how wide. It keeps to the wall; where that falls back it goes straight on as a bridge; where it is steep it climbs in flights to and fro"""
        out = lambda c, k: np.array([c['x'] + c['sin'] * k, c['y'], c['z'] + c['cos'] * k]); s = (a['scale'] + b['scale']) / 2; wide = 13. * s
        side = np.sign(b['x'] - a['x']) or 1.; edge = lambda c, k: out(c, 14 * c['scale'] + wide * .4) + np.array([c['cos'], 0, -c['sin']]) * k * (c['half'] + 10)
        one, two = edge(a, side), edge(b, -side)
        if (two[0] - one[0]) * side < 40: two = edge(b, side)  # nearly above each other: up along the outer side
        rise = abs(two[1] - one[1]); run = abs(two[0] - one[0]); turns = 0 if rise < run * .62 else 2 if rise < 260 else 4; corners = [one]
        if turns:
            sway = max(46., min(80., rise / (turns + 1) * 1.15)); middle = (one[0] + two[0]) / 2
            for k in range(turns): t = (k + 1) / (turns + 1); corners.append(np.array([middle * .45 + (one[0] + (two[0] - one[0]) * t) * .55 + side * sway * (1 if k % 2 == 0 else -1), one[1] + (two[1] - one[1]) * t, 0.]))
        corners.append(two); points, over = [], 0; n = 12 // (len(corners) - 1) + 1
        for j, (p0, p1) in enumerate(zip(corners[:-1], corners[1:])):
            for k in range(n):
                t = k / n; p = p0 + (p1 - p0) * t; skin = self.wall_at(p[0], p[1]) + wide * .8 + (30 * s if turns else 12 * s); far = p[2] if turns == 0 else one[2] + (two[2] - one[2]) * (j + t) / (len(corners) - 1)
                over = max(over, far - skin); p[2] = max(far if turns == 0 else skin, skin) if j + k else p[2]; p[1] -= math.sin(t * math.pi) * 5 * s * (turns == 0); points.append(p)
        points.append(two)
        return dict(points=torch.tensor(np.array(points), device=GPU, dtype=torch.float32), wide=wide, s=s, steep=turns > 0 or rise > run * .22, bridge=turns == 0 and over > 90, z=(min(q[2] for q in points) - 90, max(q[2] for q in points) + 50))

    def arch(self, u, v, half, high, seed, gate=False):
        """an opening: < 0 inside; u, v from the middle of its ground"""
        a = torch.atan2(v - high * .35, u); wob = 1 + (noise(at(a.cos() * 1.7 + seed * 9, a.sin() * 1.7, seed * 31)) - .5) * .46
        if gate: return torch.sqrt((u / half) ** 2 + ((v - high * .46) / (high * .54)) ** 2 + 1e-9).sub(1) * min(half, high * .54)  # the gates to elsewhere are the only perfectly round ones
        q = (u / wob).abs() / half; up = (v / wob / high).clamp(min=0); round_ = 1.7 + (seed * 1.9) % 1.1
        return ((q ** (round_ + .3) + up ** round_) ** (1 / (round_ + .1)) - 1) * min(half, high) * .85
    def local(self, x, y, z, c):
        """seen from an opening: along it, up, out of the rock"""
        dx, dz = x - c['x'], z - c['z']; return dx * c['cos'] - dz * c['sin'], y - c['y'], dx * c['sin'] + dz * c['cos']

    def beside(self, p):
        """roughly how far it is to the nearest opening"""
        spots = torch.stack([rgb(c['x'], c['y'] + c['high'] * .5, c['z']) for c in self.caves]); size = rgb(*[max(c['half'], c['high'] * .5) for c in self.caves])
        return ((p[:, None] - spots).norm(dim=-1) - size).min(-1)[0]

    def map(self, p, fine=True):
        """-> distance to the rock, how level the ground is there (1: to walk on), distance to the nearest opening, which cavern that is"""
        x, y, z = p.unbind(-1); broad = fbm(p * .008) - .5; wob = fbm(p * .021 + 5) - .5; W, H = self.unit; zmin, zmax = float(z.min()), float(z.max())
        d = (z - self.wall(x, y) - broad * 40 - wob * 46) * .60                    # the wall all round
        hill = (noise(at(x * .011, 3., z * .011)) - .5) * 26; floor = (y - self.low - hill + z * .05) * .9; d = smin(d, floor, 50.)     # the ground
        cone = step(.55, .97, noise(at(x * .022, 1., z * .022))); d = smin(d, (self.roof - z.clamp(max=0) * .30 + z.clamp(min=0) * .10 - y - cone * 120 * noise(at(x * .02, 5., z * .02)) - broad * 70) * .5, 60.)  # and the roof, with hanging cones of rock
        for hangs, stones in ((False, STONES_FREE['up']), (True, STONES_FREE['down'])):
            for u, v, z0, foot in stones:
                if zmax < z0 - 160 or zmin > z0 + 160: continue
                share = (AWAY - z0) / AWAY; x0, tip = (u - .5) * self.safe[0] * share, (.5 - v) * self.safe[1] * share; long = (self.roof - tip) if hangs else (tip - self.low); along = ((self.roof - y) if hangs else (y - self.low)) / long
                thick = foot * (1.25 - along.clamp(-.3, 1.4)) * (1 + .30 * (noise(at(y * .035, u * 50, 2.)) - .5)) + (fbm(p * .03 + u * 20) - .5) * 26
                d = smin(d, smax((torch.sqrt((x - x0 - torch.sin(y * .013 + u * 40) * 9) ** 2 + (z - z0) ** 2 + 1e-6) - thick) * .75, (along - 1) * long, 14.), 34.)
        level = torch.zeros_like(x)
        for c in self.caves:                                                     # before every opening a ledge that grows out of the rock, and a brow over it
            s = c['scale']; 
            if zmax < c['z'] - 260 * s or zmin > c['z'] + 200 * s: continue
            u, v, w = self.local(x, y, z, c); reach = max(abs(h[0]) + h[2] for h in c['holes']); mid = sum(h[0] for h in c['holes']) / len(c['holes']) * .55
            q = torch.stack([(u - mid).abs() - reach * .92, (v - c['high'] * .60).abs() - c['high'] * .62, (w + 60 * s).abs() - 62 * s], -1); e = 30 * s
            brow = (q + e).clamp(min=0).norm(dim=-1) + (q.max(-1)[0] + e).clamp(max=0) - e - wob * 44 * s; d = smin(d, brow, 64 * s)
            wide = c['half'] * (.92 if c['z'] > -60 else 1.08) + 12 * s; r = torch.sqrt(((u - mid * .5) / 1.35) ** 2 + (w + 4 * s) ** 2 + 1e-6); under = (-v).clamp(min=0)
            ledge = smax(v, r - (wide / 1.35 + 12 * s) + under * .62 - (noise(p * .03 + 9) - .5) * 20 * s, 7 * s) * .84
            level = torch.where((ledge < d + 2) & (v > -4 * s), step(-3.5 * s, .5, v), level); d = smin(d, ledge, 9 * s)
        for way in self.ways:
            if zmax < way['z'][0] or zmin > way['z'][1]: continue
            q, s = way['points'], way['s']; best = torch.full_like(x, 1e9); high = torch.zeros_like(x)
            for a, b in zip(q[:-1], q[1:]):                                       # nearest point of the line, seen from above, and its height
                ab = b - a; t = (((x - a[0]) * ab[0] + (z - a[2]) * ab[2]) / (ab[0] ** 2 + ab[2] ** 2 + 1e-6)).clamp(0, 1); h = a[1] + ab[1] * t
                apart = torch.sqrt((x - a[0] - ab[0] * t) ** 2 + (z - a[2] - ab[2] * t) ** 2 + 1e-6); score = apart + (y - h).abs() * .35; new = score < best
                best = torch.where(new, score, best); high = torch.where(new, h, high)
            apart = best - (y - high).abs() * .35; tread = 6 * s
            if way['steep']: high = torch.floor(high / tread) * tread + (step(.45, 1., fract(high / tread)) * .65 + fract(high / tread) * .35) * tread  # worn steps
            dy = y - high; thick = (12 if way['bridge'] else 60) * s + 12 * s * noise(p * .04)
            deck = smax(smax(dy, apart - way['wide'] - (noise(p * .07) - .5) * 5 * s + (0 if way['bridge'] else (-dy).clamp(min=0) * .42), 3 * s), -dy - thick, 7 * s) * .8
            level = torch.where((deck < d + 1.5) & (dy > -4 * s), step(-3.5 * s, .5, dy), level); d = smin(d, deck, 6 * s)
        layer = fract((y + broad * 170 + wob * 46 + 34 * noise(at(y * .013, 2., 7.))) / 64); d = d - (step(0., .34, layer) * (1 - step(.5, 1., layer)) - .5) * 9 * (1 - level) * noise(p * .012 + 40) * (.35 + .65 * step(-560., -120., z))   # it lies in layers
        rough = 1 - level * .92; close = d.abs() < 40                               # stones only where one is near the rock: most of the hollow is air
        if close.any():
            pc = p[close]; joint, who = boulders(pc * STONES + fbm(pc * .015)[..., None] * .9); d = d.clone(); d[close] = d[close] - (step(0., .42, joint) * 4.2 + (who - .5) * 8) * rough[close] * detail(z[close], self.beside(p[close]))
        near = torch.full_like(x, 1e5); which = torch.zeros_like(x, dtype=torch.long)
        for c in self.caves:
            s = c['scale']; into = INTO * c['half'] * 2
            if zmax < c['z'] - into - 160 * s or zmin > c['z'] + 220 * s: continue
            U, V, w = self.local(x, y, z, c); w = -w
            for k, (a, b, half, high) in enumerate(c['holes']):
                v = V - b; u = U - a - v * c['lean'] * (1 if k == 0 else -1.4); g = 1 - (w / s).clamp(0, 60) * .0045; o = self.arch(u / g, v / g, half, high, c['seed'] + k * 2.1, c['gate']) * g
                here = (u.abs() < half + 46 * s) & (v > -30 * s) & (v < high + 46 * s) & (w > -140 * s) & (w < into + 60 * s)
                if c['gate']: ring = torch.maximum((o - 3.5 * s).abs() - 4.2 * s - (noise(at(torch.atan2(v - high * .46, u) * 3.2, c['seed'], 1.)) - .5) * 1.4 * s, (w + 6 * s).abs() - 9 * s); d = torch.where(here, smin(d, ring, 3 * s), d)
                mine = here & (o < near); near = torch.where(mine, o, near); which = torch.where(mine, c['n'], which)
                under = -v - .5 if k == 0 else -v - half * .1
                d = torch.where(here, smax(d, -torch.maximum(o, under), 7 * s), d)
        if fine:
            small, _ = boulders(p * .062 + 3); d = d - (step(0., .4, small) * .9 + (fbm(p * .09) - .5) * 3.2) * rough * detail(z, near)
        return d, level, near, which

    def through(self, p):
        """which cavern is looked into at this point: 0 none, else its number + 1"""
        x, y, z = p.unbind(-1); gone = torch.zeros_like(x, dtype=torch.long)
        for c in self.caves:
            U, V, w = self.local(x, y, z, c); w = -w; into = INTO * c['half'] * 2
            for k, (a, b, half, high) in enumerate(c['holes']):
                v = V - b; u = U - a - v * c['lean'] * (1 if k == 0 else -1.4); near = (w > into) & (w < into + 70 * c['scale']) & (u.abs() < half * 1.35) & (v > -8) & (v < high * 1.35)
                if near.any(): g = 1 - (w / c['scale']).clamp(0, 60) * .0045; gone = torch.where(near & (self.arch(u / g, v / g, half, high, c['seed'] + k * 2.1, c['gate']) * g < 3), c['n'] + 1, gone)
        return gone

    def solid(self):
        """the rock as a block of numbers: a long way in small steps is quick in it"""
        W, H = self.unit; far = 1 + (DEEP + 420) / AWAY; self.lo = rgb(-W / 2 * far, self.low - 150, -DEEP - 420.); self.hi = rgb(W / 2 * far, self.roof + 230, 330.)
        n = [int(v) for v in ((self.hi - self.lo) / VOXEL).ceil()]; axes = [torch.linspace(float(self.lo[i]), float(self.hi[i]), n[i], device=GPU) for i in range(3)]
        block = torch.empty(n[2], n[1], n[0], dtype=torch.float16, device=GPU); print('block', n)
        for k in range(0, n[2], 4):
            if k in (4, 40): torch.cuda.synchronize(); print(f'  slab {k} of {n[2]}: {time.time() - self.began:.1f} s')
            zz, yy, xx = torch.meshgrid(axes[2][k:k + 4], axes[1], axes[0], indexing='ij'); block[k:k + 4] = self.map(torch.stack([xx, yy, zz], -1).reshape(-1, 3), False)[0].reshape(zz.shape).clamp(-60, 60).half()
        self.block = block.float()[None, None]
    def keep(self, path, again):
        if again and path.exists(): self.block, self.lo, self.hi = (v.to(GPU) for v in torch.load(path)); return
        self.solid(); torch.save((self.block.cpu(), self.lo.cpu(), self.hi.cpu()), path)
    def quick(self, p):
        g = (p - self.lo) / (self.hi - self.lo) * 2 - 1
        return F.grid_sample(self.block, g[None, None, None], mode='bilinear', padding_mode='border', align_corners=True)[0, 0, 0, 0]

def chunks(n, size=300000): return [slice(i, min(n, i + size)) for i in range(0, n, size)]
def texture(name):
    image = Image.open(ART / f'{name}.webp').convert('RGB').resize((512, 512), Image.LANCZOS)
    return torch.tensor(np.asarray(image), device=GPU).float().permute(2, 0, 1)[None] / 255
def look(tex, u, v, size): return F.grid_sample(tex, (torch.stack([fract(u / size), fract(v / size)], -1) * 2 - 1)[None, None], mode='bilinear', padding_mode='border', align_corners=False)[0, :, 0].T
def three(tex, p, n, size):
    w = n.abs() ** 5; w = w / w.sum(-1, keepdim=True); x, y, z = p.unbind(-1)
    return look(tex, z, -y, size) * w[:, :1] + look(tex, x, z, size) * w[:, 1:2] + look(tex, x, -y, size) * w[:, 2:]
def normal(field, p, e):
    total = 0
    for k in ((1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)): k = p.new_tensor(k); total = total + k * field(p + k * e)[..., None]
    return total / total.norm(dim=-1, keepdim=True).clamp(min=1e-6)

STONE = torch.tensor([(.80, .78, .76), (.40, .32, .34), (.74, .90, 1.08), (.52, .70, .74), (1.02, .78, .54), (.60, .68, .50), (.72, .69, .82), (1.02, .80, .60), (.84, .68, .54), (.80, .84, .62), (.66, .70, .86)], device=GPU)
GLOW = torch.tensor([(.9, .8, .55), (1.9, .55, .14), (.45, .9, 1.4), (.30, 1., 1.05), (1.3, .85, .38), (.65, 1.05, .5), (.86, .74, 1.2), (1.6, .8, .32), (1.45, .85, .4), (.95, 1.15, .55), (.75, .95, 1.6)], device=GPU)

def grey(h, p):
    n = normal(h.quick, p, VOXEL); return ((n * SUN).sum(-1).clamp(min=0) * .7 + .25 + n[:, 2] * .1).clamp(0, 1)[:, None].expand_as(p) * torch.exp(p[:, 2:] / 1400)

def shade(h, p, tex):
    _, level, near, which = h.map(p); n, big, mass = normal(lambda q: h.map(q)[0], p, .5), normal(h.quick, p, 5.), normal(h.quick, p, 26.)
    small = detail(p[:, 2], near); n = n * small[:, None] + big * (1 - small)[:, None]; n = n / n.norm(dim=-1, keepdim=True).clamp(min=1e-6)
    x, y, z = p.unbind(-1); kinds = torch.tensor([c['kind'] for c in h.caves], device=GPU); spots = torch.tensor([[c['x'], c['y'] + c['high'] * .4, c['z']] for c in h.caves], device=GPU); size = torch.tensor([c['half'] * (2.4 if c['id'] == 'cave-ice' else 1.3) for c in h.caves], device=GPU)
    # which elements are near: the rock changes from one to the next without an edge
    apart = (p[:, None] - spots[None]).norm(dim=-1) / size[None] + (fbm(p * .02)[:, None] - .5) * 1.1; w = torch.exp(-(apart.clamp(min=0) / 1.05) ** 3) + 1e-6; plain = .30  # what is special about a cavern stays at its opening
    of = lambda k: (w * (kinds[None] == k)).sum(1) / (w.sum(1) + plain); stone = (w @ STONE[kinds] * .75 + rgb(.74, .68, .62) * (w.sum(1, keepdim=True) * .25 + plain)) / (w.sum(1, keepdim=True) + plain)
    fire, ice, water, desert, crystal = of(1), of(2), of(3), of(4), of(6); green_ = of(5) + of(9) + of(7) * .7 + of(0) * .7 + of(10) * .6 + of(3) * .5 + of(8) * .4; green_ = green_ * .6 + .30 * step(.42, .62, fbm(p * .009 + 11))  # and some moss everywhere
    joint, who = boulders(p * STONES + fbm(p * .015)[..., None] * .9)
    rock, slab = three(tex['rock'], p + fbm(p * .02)[..., None] * 12, big, 150.), three(tex['slab'], p, big, 104.)
    tone = (mix(rock, slab, .8 + .2 * step(.35, .6, fbm(p * .012 + 4))) * rgb(.35, .4, .25)).sum(-1) * 2.05; tone = 1 + (tone - 1) * .55 * small
    col = stone * .60 * (1 + .3 * (who - .47) * small)[:, None] * (.92 + .13 * noise(at(x * .006, y * .11 + fbm(p * .015) * 5, z * .006)))[:, None] * tone[:, None]
    lv = step(.5, .82, big[:, 1] + (fbm(p * .09) - .5) * .5); tuft = noise(at(x * .4, y * .07, z * .25))
    cover = torch.maximum(lv * (.5 + level), step(.62, .9, tuft + level * .75 + big[:, 1] * .3) * step(-.1, .5, big[:, 1] + level)).clamp(0, 1)
    meadow = look(tex['grass'], x, z * 1.6, 80.); fresh = mix(rgb(.24, .36, .17).expand_as(p), rgb(.44, .53, .24).expand_as(p), fbm(p * .03)) * ((meadow * .5).sum(-1) * 1.1 + .4)[:, None] * (.8 + .4 * noise(at(x * .7, y * .18, z * .4)))[:, None]
    sand, snow, ash = rgb(.88, .68, .42) * (.8 + .25 * tone)[:, None], rgb(.86, .94, 1.04) * (.86 + .16 * tone)[:, None], rgb(.27, .21, .22) * (.7 + .4 * tone)[:, None]
    earth = rgb(.56, .48, .38) * (.7 + .35 * tone)[:, None]; total = (green_ + desert + ice + fire + .12)[:, None]
    top = (fresh * green_[:, None] + sand * desert[:, None] + snow * ice[:, None] + ash * fire[:, None] + earth * .12) / total
    walked = step(.36, .56, noise(p * .05) + step(26., 0., near) * .4) * (level > .4) * (1 - ice * .8) * .9; top = mix(top, rgb(.60, .50, .37) * (.72 + .36 * tone)[:, None], walked)
    moss = step(.54, .74, fbm(p * .035 + 20) + big[:, 1] * .25) * .65 * green_.clamp(0, 1); col = mix(col, rgb(.30, .40, .20) * (.6 + tone * .5)[:, None], moss)
    cover = torch.maximum(cover, ice * step(.2, .6, n[:, 1] + (fbm(p * .15) - .5) * .5)); col = mix(col, top, cover)
    # light from above (nobody knows from where), a little from all sides, and what shines out of the openings
    shadow = torch.ones_like(x); t = torch.full_like(x, 5.); start = p + n * 2
    for _ in range(36): d = h.quick(start + SUN * t[:, None]); shadow = torch.where(t < 230, torch.minimum(shadow, 5 * d / t).clamp(min=0), shadow); t = t + d.clamp(3, 24)
    dark, q = torch.zeros_like(x), 1.
    for i in range(1, 8): e = i * i * 1.6 + 2; dark = dark + (e - h.quick(p + n * e)).clamp(min=0) / e * q; q *= .78
    free = (1 - dark * .40 * (.45 + .55 * small)).clamp(0, 1)
    # light and shade lie in large masses: which side of a pillar looks towards the light counts for more than how its stones are turned
    whole = (mass * h.shine).sum(-1) + mass[:, 1] * .25; side = step(.02, .50, whole + (fbm(p * .012 + 60) - .5) * .22); face = (n * h.shine).sum(-1).clamp(min=0); face = side * (.42 + .58 * step(.05, .72, face)) + (1 - side) * .10 * face; s = .25 + .75 * shadow.clamp(0, 1)
    sky = rgb(.62, .72, .86) * (.60 + .30 * n[:, 1:2]); bounce = rgb(.62, .50, .40) * (.42 - n[:, 1:2] * .5).clamp(min=0)
    shade_ = mix(rgb(1., 1., 1.).expand_as(p), rgb(.72, .84, 1.02).expand_as(p), 1 - side); lit = col * (rgb(1.12, .98, .80) * (face * s)[:, None] + (sky + bounce) * shade_ * .82 * (.3 + .7 * free)[:, None])
    toward = spots[None] + rgb(0., 0., 1.) * size[None, :, None] * .45 - p[:, None]; gap = toward.norm(dim=-1); facing = ((toward / gap[..., None]) * n[:, None]).sum(-1).clamp(min=0) * .8 + .2
    power = facing / (1 + (gap / (size[None] * .62)) ** 2.6) * free[:, None]; lit = lit + col * (power @ GLOW[kinds]) * 1.25
    # an opening has a thick rim: dark above and beside, and what shines out of it lies on its sill and on the ground before it
    inside = step(5., -7., near); sill = step(.45, .8, n[:, 1]); lit = lit * (1 - inside * (1 - sill) * .62)[:, None]
    spill = torch.exp(-(near.clamp(min=0) / 26) ** 1.3) * (level * .8 + inside * .2) * sill; lit = lit + (col * .6 + .16) * GLOW[kinds[which]] * (spill * .85)[:, None]
    crack, _ = boulders(at(x * .017, y * .0085, z * .017) + fbm(p * .02)[..., None] * .35 + 9); deep = .7; lit = lit + rgb(1.9, .55, .10) * (step(.05, .0, crack) * step(.45, .75, fire) * deep * (.5 + .5 * free))[:, None]  # a few cracks round the embers
    lit = lit * (1 - .22 * small * (1 - torch.maximum(step(0., .13, joint), cover)))[:, None]
    # the lanterns beside the walkways
    lamps_ = h.lanterns; toward = lamps_[None] + rgb(0., 12., 6.) - p[:, None]; gap = toward.norm(dim=-1); facing = ((toward / gap[..., None]) * n[:, None]).sum(-1).clamp(min=0) * .75 + .25
    lit = lit + col * rgb(1.7, 1.02, .46) * ((facing / (1 + (gap / 40) ** 2.4)).sum(1) * free * 1.5)[:, None]
    # under ground the air is dim, and what is far lies in it: cool in the gorge, a little lighter where many openings shine
    haze = (1 - torch.exp(-(-z - 60).clamp(min=0) / 520)) * .66; air = mix(rgb(.23, .28, .33).expand_as(p), rgb(.42, .45, .46).expand_as(p), fbm(p * .004 + 70)); lit = mix(lit, air, haze)
    lit = lit * mix(rgb(.70, .64, .58).expand_as(p), rgb(1., 1., 1.).expand_as(p), step(200., -120., z)) * (1 - .55 * step(h.roof - 150, h.roof + 20, y))[:, None]
    lit = lit / (1 + lit * .25) * 1.16
    return lit.clamp(0, 1) ** .92

@torch.no_grad()
def paint(part=1.):
    began = time.time(); h = Hollow(); h.began = began; h.keep(KEPT / 'hollow.pt', '--kept' in sys.argv); print(f'{time.time() - began:.1f} s for the block'); W, H = (round(v * part) for v in h.size)
    v, u = torch.meshgrid(1 - (torch.arange(H, device=GPU) + .5) / H * 2, (torch.arange(W, device=GPU) + .5) / W * 2 - 1, indexing='ij')
    rays = h.ahead + h.right * (u.reshape(-1, 1) * h.reach[0]) + h.up * (v.reshape(-1, 1) * h.reach[1]); rays = rays / rays.norm(dim=-1, keepdim=True)
    far, gone = torch.full((W * H,), AWAY * .70, device=GPU), torch.zeros(W * H, dtype=torch.long, device=GPU); lost = torch.zeros(W * H, dtype=torch.bool, device=GPU)
    going = torch.arange(W * H, device=GPU)
    for i in range(220):
        p = h.eye + rays[going] * far[going, None]; d = h.quick(p); hole = torch.zeros(len(p), dtype=torch.long, device=GPU); close = (d < 90) & (d > 0) & (i > 4)
        if close.any(): hole[close] = h.through(p[close])
        past = p[:, 2] < -DEEP - 440; gone[going] = hole; lost[going[past]] = True
        on = (d > 1.2) & (hole == 0) & ~past; far[going[on]] += (d[on] * .7).clamp(1., 40.); going = going[on]
        if not len(going): break
    solid = torch.nonzero((gone == 0) & ~lost)[:, 0]
    for part_ in chunks(len(solid)) if '--grey' not in sys.argv else []:
        one = solid[part_]; far[one] -= 5.
        for _ in range(9): far[one] += h.map(h.eye + rays[one] * far[one, None])[0].clamp(-2, 4) * .6
    print(f'{time.time() - began:.1f} s, still on the way: {len(going)}, lost {int(lost.sum())}'); tex = {name: texture(path) for name, path in (('rock', 'base-rock'), ('slab', 'map/ground/rock'), ('grass', 'map/ground/meadow'))}
    out = torch.zeros(W * H, 4, device=GPU)
    for part_ in chunks(len(solid), 160000): one = solid[part_]; at_ = h.eye + rays[one] * far[one, None]; out[one, :3] = grey(h, at_).clamp(0, 1) if '--grey' in sys.argv else shade(h, at_, tex); out[one, 3] = 1
    print((W, H), f'{time.time() - began:.1f} s')
    points = h.eye + rays * far[:, None]; flow = flow_of(h, points, far, W, H) if '--grey' not in sys.argv else None
    return h, flow, (out.reshape(H, W, 4).cpu().numpy() * 255 + .5).astype(np.uint8), (h.eye + rays * far[:, None]).reshape(H, W, 3).cpu().numpy(), gone.reshape(H, W).cpu().numpy()

# ---------- the brush ----------
# As a painter lays it on: strokes that follow the surface, from the far things to the near ones, large ones first, small ones only where the picture is not yet right
# (B. Meier, Painterly rendering for animation, 1996; A. Hertzmann, Painterly rendering with curved brush strokes of multiple sizes, 1998).
TURNS, KINDS_OF_BRUSH = 36, 5
def brushes(length, wide, rng):
    """-> [kind][turn] = how much a stroke covers: bristles, ragged ends"""
    import cv2
    side = int(math.ceil(length * 1.15)) | 1; ys, xs = np.mgrid[0:side, 0:side].astype(np.float32); xs, ys = xs - side // 2, ys - side // 2; out = []
    for _ in range(KINDS_OF_BRUSH):
        hairs = cv2.GaussianBlur(rng.random((64, 1), np.float32), (1, 5), 0); hairs = (hairs - hairs.min()) / np.ptp(hairs); ends = cv2.GaussianBlur(rng.random((64, 1), np.float32), (1, 3), 0); bend = rng.uniform(-.16, .16); row = []
        for turn in range(TURNS):
            a = turn / TURNS * math.pi; u, v = (xs * math.cos(a) + ys * math.sin(a)) / (length / 2), (-xs * math.sin(a) + ys * math.cos(a)) / (wide / 2); v = v + bend * (u * u - .3) * length / wide
            lane = np.clip((v + 1) * 31.5, 0, 63).astype(int); reach = 1 - .55 * ends[lane, 0]; body = np.clip((1 - np.abs(v)) * 3.2, 0, 1) * np.clip((reach - np.abs(u)) * 4.5, 0, 1) * (.62 + .38 * hairs[lane, 0]); row.append(np.clip(body, 0, 1).astype(np.float32))
        out.append(row)
    return out

def brushed(picture, flow, depth, fine):
    """picture: RGBA; flow: angle of the surface as seen, for every spot; depth: how far away; fine: where small strokes are wanted anyway. -> RGBA"""
    import cv2
    rng = np.random.default_rng(7); H, W = depth.shape; goal = picture[..., :3].astype(np.float32) / 255; solid = picture[..., 3] > 0; began = time.time()
    # the picture goes on a little into holes and sky, so that strokes at an edge take no colour from nothing
    weight = solid.astype(np.float32); k = max(3, int(W * .02)) | 1; filled = np.where(solid[..., None], goal, cv2.GaussianBlur(goal * weight[..., None], (k, k), 0) / np.maximum(cv2.GaussianBlur(weight, (k, k), 0), 1e-3)[..., None])
    canvas = cv2.GaussianBlur(filled, (0, 0), W * .012); count = 0; quiet = np.clip((depth - 160) / 420, 0, 1) * (1 - np.clip(fine, 0, 1))  # far walls are left as the broad brush made them
    for length, wide, step_, cover, wanted in ((.060, .021, .0115, .90, 0.), (.034, .0115, .0068, .88, .030), (.018, .0060, .0040, .86, .045), (.0095, .0032, .0025, .84, .070)):
        length, wide, step_ = length * W, max(1.6, wide * W), max(1.4, step_ * W); masks = brushes(length, wide, rng); soft = cv2.GaussianBlur(filled, (0, 0), wide * .30)
        ys, xs = np.mgrid[step_ / 2:H:step_, step_ / 2:W:step_]; ys = np.clip(ys + rng.uniform(-.5, .5, ys.shape) * step_, 0, H - 1).astype(int).ravel(); xs = np.clip(xs + rng.uniform(-.5, .5, xs.shape) * step_, 0, W - 1).astype(int).ravel()
        off = np.abs(cv2.GaussianBlur(canvas, (0, 0), wide * .3) - soft).sum(-1); keep = solid[ys, xs] & (off[ys, xs] > wanted * (1 - .75 * fine[ys, xs]) * (1 + 2.2 * quiet[ys, xs])); ys, xs = ys[keep], xs[keep]; order = np.argsort(-depth[ys, xs] + rng.uniform(-14, 14, len(ys))); ys, xs = ys[order], xs[order]
        light = cv2.GaussianBlur(filled.mean(-1), (0, 0), wide * .5); gy, gx = np.gradient(light); strong = np.hypot(gx, gy) * wide; along = np.arctan2(gx, -gy)
        angle = np.where(strong[ys, xs] > .035, along[ys, xs], flow[ys, xs]) + rng.normal(0, .16, len(ys)); turns = np.round(angle / math.pi * TURNS).astype(int) % TURNS; which = rng.integers(0, KINDS_OF_BRUSH, len(ys)); r = masks[0][0].shape[0] // 2
        colour = soft[ys, xs] * (1 + rng.normal(0, .045, (len(ys), 1))) + rng.normal(0, .010, (len(ys), 3)); colour = np.clip(colour, 0, 1).astype(np.float32)
        for y, x, t_, w_, c in zip(ys, xs, turns, which, colour):
            y0, y1, x0, x1 = max(0, y - r), min(H, y + r + 1), max(0, x - r), min(W, x + r + 1); m = masks[w_][t_][y0 - y + r:y1 - y + r, x0 - x + r:x1 - x + r]
            far = depth[y0:y1, x0:x1]; m = (m * cover * (far > depth[y, x] - 26))[..., None]  # a stroke never runs over what stands before it
            canvas[y0:y1, x0:x1] += (c - canvas[y0:y1, x0:x1]) * m
        count += len(ys)
    print(f'{count} strokes, {time.time() - began:.1f} s'); out = picture.copy(); out[..., :3] = (np.clip(canvas, 0, 1) * 255 + .5).astype(np.uint8); return out

def shaded(picture, gone):
    """a soft shadow just inside every opening, so that the cavern lies behind the rock and not in it"""
    import cv2
    hole = (gone > 0).astype(np.uint8); inside = cv2.distanceTransform(hole, cv2.DIST_L2, 5); W = gone.shape[1]; out = picture.copy(); reach = .0095 * W; k = round(.006 * W)
    above = cv2.distanceTransform(np.pad(hole, ((k, 0), (k, 0)))[:gone.shape[0], :W] * hole, cv2.DIST_L2, 5)  # deeper under its upper left edge
    shadow = np.where(hole > 0, np.maximum(np.maximum(.72 * np.exp(-(inside / reach) ** 1.1), .62 * np.exp(-(above / (reach * 1.5)) ** 1.2)), np.exp(-(inside / (.0009 * W)) ** 1.5)), 0)  # the very rim is dark: no light line between rock and cavern
    out[hole > 0, :3] = (30, 20, 18); out[..., 3] = np.where(hole > 0, (shadow * 255).astype(np.uint8), picture[..., 3]); return out

def flow_of(h, points, far, W, H):
    """along which line a painter would draw the brush there: down a cliff, along the edge of a ledge, across the water"""
    p = points.reshape(-1, 3); out = torch.zeros(len(p), device=GPU)
    for part_ in chunks(len(p)):
        n = normal(h.quick, p[part_], 7.); down = rgb(0., -1., 0.) - n * -n[:, 1:2]; across = torch.linalg.cross(n, rgb(0., 1., 0.).expand_as(n), dim=-1); flat = step(.55, .8, n[:, 1])[:, None]
        across = torch.where(across.norm(dim=-1, keepdim=True) < .05, rgb(1., 0., 0.), across); line = down * (1 - flat) + across * flat + (noise(p[part_] * .012)[:, None] - .5) * across * 1.6; out[part_] = torch.atan2(-(line @ h.up), line @ h.right)
    return out.reshape(H, W).cpu().numpy()

def grounds(one, columns, rows, far):
    """where something can grow beside every opening: on its ledge, left and right of it. All of it is taken from the relief as the game gets it,
    so that nothing stands beside the rock. one: of data/hollow.js -> { id: { stand: [[x, y, z] ..] } }"""
    import cv2
    pitch, away, (wide, high) = math.radians(SITE['pitch']), one['away'], one['unit']; grid = far.reshape(rows + 1, columns + 1).astype(np.float32); fine = 6; H, W = rows * fine, columns * fine
    vs, us = np.mgrid[0:H, 0:W].astype(np.float32); f = cv2.remap(grid, us / fine, vs / fine, cv2.INTER_LINEAR); x, y, z = (us / W - .5) * wide * f / away, (.5 - vs / H) * high * f / away, away - f
    level = lambda x_, y_, z_: y_ * math.cos(pitch) + z_ * math.sin(pitch); height = level(x, y, z); out = {}
    for id, door in one['doors'].items():
        dx, dy, dz = door['at']; half, tall = door['half'], door['high']; scale = (away - dz) / away; left, top, right, bottom = door['box']; middle, edge = (left + right) / 2, (right - left) / 2
        on = (np.abs(height - level(dx, dy, dz)) < 4.5 * scale) & (np.hypot(x - dx, z - dz) < half * 1.9); on = cv2.erode(on.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; stand = []
        for side in (-1, 1):
            apart = (us / W - middle) * side; free = on & (apart > edge * .72) & (vs / H > bottom - .03)
            if free.any(): ys, xs = np.nonzero(free); best = np.argmin(np.abs(apart[ys, xs] - edge * 1.12) * 3 + np.abs(z[ys, xs] - dz) / 900); k = ys[best], xs[best]; stand.append([round(float(v[k])) for v in (x, y, z)])
        out[id] = dict(stand=stand)
    return out

def places():
    """writes grounds() of what is there into src/data/hollow.js"""
    path = ROOT / 'src' / 'data' / 'hollow.js'; one = json.loads(path.read_text(encoding='utf8').split('export const HOLLOW = ', 1)[1].rstrip().rstrip(';')); net = json.loads((ART / 'deep' / f"{one['picture']}.json").read_text())
    for id, more in grounds(one, net['columns'], net['rows'], np.frombuffer(base64.b64decode(net['far']), '<u2')).items(): one['doors'][id].update(more)
    written(path, one)

HEAD = """// Made by scripts/build-hollow.py: where the caverns open in the wall of the main cavern (public/art/deep/home.webp, home.json).
// The eye is at [0, 0, away] and looks along -z. unit: what the picture shows in the plane z = 0; box: of the opening, in shares of the picture; at: where one
// stands before it; half, high: half its width, its height; stand: beside it on its ledge, left and right; lanterns: beside the walkways.
"""
def written(path, one): path.write_text(HEAD + 'export const HOLLOW = ' + json.dumps(one, separators=(',', ':')).replace('"doors":', '\n"doors":').replace('},"', '},\n"') + ';\n', encoding='utf8')

def export(h, picture, points, gone):
    """public/art/deep/home.webp: the painted rock, its openings see-through; home.json: how far away its spots are; src/data/hollow.js: where the caverns open"""
    H, W = gone.shape; columns = 132; rows = round(columns * H / W)
    Image.fromarray(picture).save(ART / 'deep' / 'home.webp', quality=82, alpha_quality=88, method=6)
    ys, xs = (np.arange(rows + 1) / rows * (H - 1)).round().astype(int), (np.arange(columns + 1) / columns * (W - 1)).round().astype(int); eye = h.eye.cpu().numpy(); ahead = h.ahead.cpu().numpy()
    far = ((points - eye) @ ahead)[np.ix_(ys, xs)]  # along the way the eye looks
    (ART / 'deep' / 'home.json').write_text(json.dumps(dict(columns=columns, rows=rows, far=base64.b64encode(far.round().astype('<u2').tobytes()).decode())))
    share = lambda v, whole: round(float(v) / whole, 4); doors = {}
    seen = lambda q: (lambda v: [round(float(v @ h.right.cpu().numpy())), round(float(v @ h.up.cpu().numpy())), round(float(AWAY - v @ ahead))])(np.asarray(q, dtype=float) - eye)
    for c in h.caves:
        yy, xx = np.nonzero(gone == c['n'] + 1); out = c['half'] * .30 + 6 * c['scale']
        doors[c['id']] = dict(box=[share(xx.min(), W), share(yy.min(), H), share(xx.max() + 1, W), share(yy.max() + 1, H)], at=seen([c['x'] + c['sin'] * out, c['y'], c['z'] + c['cos'] * out]), half=round(c['half']), high=round(c['high']))
    written(ROOT / 'src' / 'data' / 'hollow.js', dict(picture='home', unit=h.unit, away=AWAY, doors=doors, lanterns=[seen(q) for q in h.lanterns.cpu().numpy()])); places()

def cut_out(path, gone):
    """a painting that was made over the guide: see-through where it shows an opening. What the painter let hang or grow before an opening stays, so its dark is looked
    for in the painting itself, only near where the form has the opening"""
    import cv2
    image = Image.open(path).convert('RGB').resize(SITE['size'], Image.LANCZOS); paint_ = np.asarray(image).astype(np.float32); H, W = paint_.shape[:2]; k = W / gone.shape[1]
    holes = np.zeros((H, W), np.int32); light = cv2.GaussianBlur(paint_.max(axis=2), (0, 0), .8 * k)
    for n in range(1, int(gone.max()) + 1):
        form = cv2.resize((gone == n).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
        if form.max() < .5: continue
        def grown(by): return cv2.dilate((form > .5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(by * k) + 1,) * 2)) > 0
        inside = cv2.erode((form > .5).astype(np.uint8), np.ones((round(7 * k),) * 2, np.uint8)) > 0; dark = np.median(light[inside if inside.any() else form > .5])
        hole = (grown(9) & (light < dark + 17)) | (inside & (light < np.percentile(light[inside], 80) + 40 if inside.any() else False)); hole = cv2.morphologyEx(hole.astype(np.uint8), cv2.MORPH_OPEN, np.ones((round(4 * k),) * 2, np.uint8))
        count, parts, size, _ = cv2.connectedComponentsWithStats(hole); keep = np.isin(parts, [i for i in range(1, count) if size[i, 4] > 90 * k * k and (inside & (parts == i)).any()])
        filled, holes_in, small, _ = cv2.connectedComponentsWithStats((~keep & grown(9)).astype(np.uint8)); keep |= np.isin(holes_in, [i for i in range(1, filled) if small[i, 4] < 60 * k * k])  # specks of the brush
        holes[keep] = n
    return shaded(np.dstack([paint_, np.full((H, W), 255)]).astype(np.uint8), holes), holes

def preview(h, picture, gone, path):
    """with the caverns behind their openings, roughly"""
    H, W = gone.shape; back = np.zeros((H, W, 3), np.uint8) + 40
    for c in h.caves:
        ys, xs = np.nonzero(gone == c['n'] + 1)
        if not len(xs): print('not seen:', c['id']); continue
        view = {'nest2': 'nests', 'nest3': 'nests', 'nest': 'nests', 'gate': 'play', 'sea': 'cave-water'}.get(c['id'], c['id']); image = Image.open(ART / 'base' / f'view-{view}.webp').convert('RGB')
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; scale = max((x1 - x0) / image.width, (y1 - y0) / image.height); image = image.resize((math.ceil(image.width * scale), math.ceil(image.height * scale)))
        left, top = (image.width - (x1 - x0)) // 2, image.height - (y1 - y0); piece = np.asarray(image.crop((left, top, left + x1 - x0, top + y1 - y0))); back[ys, xs] = piece[ys - y0, xs - x0]
    whole = Image.fromarray(back).convert('RGBA'); whole.alpha_composite(Image.fromarray(picture)); whole.convert('RGB').save(path)

def check(h, gone):
    """how large each opening is, in units: on a small phone one of them is about 0.7 px"""
    H, W = gone.shape
    for c in h.caves:
        ys, xs = np.nonzero(gone == c['n'] + 1)
        if not len(xs): print('  NOT SEEN', c['id']); continue
        px = (xs.max() - xs.min()) / W * h.unit[0], (ys.max() - ys.min()) / H * h.unit[1]; print(f"  {c['id']:14} {px[0]:4.0f} x {px[1]:4.0f}", 'SMALL' if min(px) < 60 else '')

if __name__ == '__main__' and '--places' in sys.argv: places()
elif __name__ == '__main__':
    said = [a for a in sys.argv[1:] if not a.startswith('--')]; review = ROOT / 'devlog' / 'review' / 'caverns'
    if '--painted' in sys.argv:  # the painting instead of the lit form, over the form the last --guide left
        import cv2
        kept = np.load(KEPT / 'hollow-form.npz'); h, flow = Hollow(), None; picture, gone = cut_out(said[0], kept['gone']); points = cv2.resize(kept['points'], gone.shape[::-1], interpolation=cv2.INTER_LINEAR)
    else: h, flow, picture, points, gone = paint(float(said[0]) if said else 1.)
    if flow is not None and '--guide' not in sys.argv:
        import cv2
        near_hole = cv2.dilate((gone > 0).astype(np.uint8), np.ones((9, 9))).astype(np.float32); picture = shaded(brushed(picture, flow, -points[..., 2], cv2.GaussianBlur(near_hole, (0, 0), 3)), gone)
    if '--guide' in sys.argv:  # what an image model paints over: the lit form, its openings dark
        guide = np.where(picture[..., 3:] > 127, picture[..., :3], np.array([16, 18, 26], np.uint8)).astype(np.uint8); Image.fromarray(guide).save(review / 'guide.png'); np.savez_compressed(KEPT / 'hollow-form.npz', points=points.astype(np.float32), gone=gone)
    check(h, gone); preview(h, picture, gone, review / 'hollow.png')
    if '--out' in sys.argv: export(h, picture, points, gone)
