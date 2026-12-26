"""The main cavern of the home goes on to both sides: two wings, each a painting of its own beside the one that is there (public/art/deep/home.webp), worked out
as a form with the same means (build-hollow.py), painted over by an image model on our own computer, and joined on where the old painting ends.

  <python with torch> -u -X utf8 scripts/build-wings.py guide <folder> [part]    the form of both, as pictures to paint over: <folder>/<side>-guide.png, <side>.npz
  ... jobs <folder>                  <side>-in.png (the old painting where it is seen, the form elsewhere) and jobs.json for the image model: the whole wing
  ... tiles <folder> <side>=<seed>   the chosen one at its full size, as tiles-<side>-*.png and tiles.json: the same again, finer, piece by piece
  ... out <folder>                   joins the tiles, cuts the openings, writes public/art/deep/home-<side>.webp, home.json and src/data/hollow.js
A wing shows OVER units of the old painting, too: there it is joined.
"""
import base64, importlib.util, json, re, sys
from pathlib import Path

import numpy as np
import torch
from PIL import Image, ImageFilter

spec = importlib.util.spec_from_file_location('hollow', Path(__file__).with_name('build-hollow.py'))
said, sys.argv = sys.argv, [sys.argv[0], *[a for a in sys.argv[1:] if a.startswith('--')]]
hollow = importlib.util.module_from_spec(spec); spec.loader.exec_module(hollow)
rgb, step, noise, fbm, at = hollow.rgb, hollow.step, hollow.noise, hollow.fbm, hollow.at

HALF, WIDE, OVER = 780, 780, 260  # units: half of the old painting, a wing, and how much of the old painting is seen beside it
PX = 2400 / 1560  # px of a unit
PIER, HALL = 850, 1080  # units from the middle: the pier beside which the old painting ends; from there on the wall is that of the next hall
# as SITE of build-hollow.py: shares of 1500 units, so what lies in a wing is beyond 0 and 1. far: how deep a walkway begins that comes from behind the pier
WINGS = {
    'right': dict(sites=[
        ('world', 1.245, .735, .215, .265, 'meadow', .04, []),
        ('nest4', 1.165, .400, .095, .088, 'stone', -.06, [(1.45, .35, .36, .5)]),
        ('east-high', 1.350, .235, .130, .125, 'forest', .08, [(-1.35, .5, .30, .45)]),
        ('east-low', 1.130, .930, .095, .085, 'stone', 0, [])],
        anchors=[('pier-low', 1.03, .745, .35), ('pier-high', 1.03, .455, .45)],
        paths=[('pier-low', 'world'), ('pier-high', 'nest4'), ('nest4', 'east-high'), ('east-low', 'world'), ('nest4', 'world')],
        up=[(1.075, .830, 50., 40.), (1.52, .800, 90., 60.)], down=[(1.10, .200, 50., 48.), (1.27, .110, 30., 36.), (1.53, .330, 90., 56.)]),
    'left': dict(sites=[
        ('sky', -.250, .300, .200, .205, 'ice', .05, [(1.30, .55, .28, .42)]),
        ('deep', -.235, .905, .215, .180, 'mountain', -.05, [(-1.26, .5, .28, .42)]),
        ('nest5', -.165, .565, .108, .092, 'stone', .06, []),
        ('west-far', -.365, .600, .090, .105, 'forest', -.05, [(1.42, .5, .34, .5)])],
        anchors=[('pier-low', -.03, .700, .40), ('pier-high', -.03, .425, .40)],
        paths=[('nest5', 'pier-low'), ('sky', 'pier-high'), ('west-far', 'nest5'), ('nest5', 'sky'), ('deep', 'nest5')],
        up=[(-.075, .800, 50., 44.), (-.52, .780, 90., 60.)], down=[(-.10, .240, 50., 46.), (-.47, .160, 40., 44.), (-.17, .120, 30., 34.)]),
}


class Wing(hollow.Hollow):
    def __init__(self):
        super().__init__()
        wide = WIDE + OVER
        self.size = (round(wide * PX), 2400); self.reach = (wide / 2 / hollow.AWAY, self.reach[1]); self.shift = self.side * (HALF - OVER + wide / 2) / hollow.AWAY
        # what lies far in the old painting is not seen here
        self.shown = [c for c in self.caves if (c['x'] + self.side * (c['half'] + 160)) * self.side > HALF - OVER]
        self.ways = [w for w in self.ways if float((w['points'][:, 0] * self.side).max()) > HALF - OVER - 60]

    def wall(self, x, y):
        """The old wall up to the pier; behind that it falls back into a gorge, and then a second hall begins that closes at its far end."""
        old = super().wall(x, y); off = x.abs(); rise = 210 * (off / HALF).clamp(max=1.6) ** 2.4
        gorge = 260 * step(PIER, PIER + 70, off) * step(PIER + 260, PIER + 120, off) * (.4 + .6 * step(-500., 100., y))
        hall = -40 - 90 * torch.sin((off - HALL) * .012 + y * .004) + 330 * ((off - HALF - 480) / 320).clamp(min=0) ** 2.2
        return old + (hall - rise) * step(PIER, HALL, off) - gorge

    def solid(self):
        """only the wing as a block: from inside the old painting to its far end"""
        far = 1 + (hollow.DEEP + 420) / hollow.AWAY; near, end = HALF - OVER - 140, (HALF + WIDE) * far
        self.lo, self.hi = rgb(near if self.side > 0 else -end, self.low - 150, -hollow.DEEP - 420.), rgb(end if self.side > 0 else -near, self.roof + 230, 330.)
        n = [int(v) for v in ((self.hi - self.lo) / hollow.VOXEL).ceil()]; axes = [torch.linspace(float(self.lo[i]), float(self.hi[i]), n[i], device=hollow.GPU) for i in range(3)]
        block = torch.empty(n[2], n[1], n[0], dtype=torch.float16, device='cpu'); print('block', n)
        for k in range(0, n[2], 2):
            zz, yy, xx = torch.meshgrid(axes[2][k:k + 2], axes[1], axes[0], indexing='ij'); points = torch.stack([xx, yy, zz], -1).reshape(-1, 3)
            block[k:k + 2] = torch.cat([self.map(points[part], False)[0] for part in hollow.chunks(len(points), 400000)]).reshape(zz.shape).clamp(-60, 60).half().cpu()
        self.block = block.to(hollow.GPU).float()[None, None]


def form(side):
    """the class for a side, with the sites of the old painting still in it: where the two meet it is the same rock"""
    one = WINGS[side]
    hollow.SITE = {**CORE, 'name': f'wing-{side}', 'sites': CORE['sites'] + one['sites'], 'anchors': one['anchors']}
    hollow.PATHS = PATHS + one['paths']
    hollow.STONES_FREE = {key: STONES[key] + one[key] for key in STONES}
    return type('Wing', (Wing,), {'side': 1 if side == 'right' else -1})


CORE, PATHS, STONES = hollow.SITE, hollow.PATHS, hollow.STONES_FREE
ART, SMALL = hollow.ART, (1024, 1536)
BEHIND = (16, 18, 26)  # what is seen in an opening while it is painted
KEEP = OVER / (OVER + WIDE)  # so much of a wing's picture is the old painting

LOOK = ('Strong clear light and shade as in the finished part: cream coloured rock where the daylight falls from above left, deep slate blue in the shade, dark blue under the ledges, never pale, never foggy. Rounded worn limestone in big calm '
        'shapes with thin dark contour lines, deep cushions of olive green moss, ferns, ivy and long hanging roots, a few small white flowers, dry leaves on the ledges. Every surface in two or three calm tones with crisp brush edges. '
        'No crystals, no icicles, no masonry, no windows, no pillars, no water, no sky, no people, no animals, no text, no frame.')
SAYS = {
    'right': 'a deep misty gorge with a narrow stone path along it, behind it a second wall with a row of small openings high up, and at the right a very large wide opening with a broad mossy ledge before it, like a gate; some warm light falls on this ledge',
    'left': 'a deep misty gorge with a narrow stone path along it, behind it a second wall with a tall opening high up on a broad ledge, small openings below it, and a wide low opening at the foot; it lies more in the shade, cool and quiet, with one shaft of pale light',
}


def stands(h, c):
    """where one stands before an opening, as the eye sees it: as export() of build-hollow.py says it"""
    out = c['half'] * .30 + 6 * c['scale']; off = np.array([c['x'] + c['sin'] * out, c['y'], c['z'] + c['cos'] * out]) - h.eye.cpu().numpy(); right, up, ahead = (v.cpu().numpy() for v in (h.right, h.up, h.ahead))
    return [round(float(off @ right)), round(float(off @ up)), round(float(hollow.AWAY - off @ ahead))]


def old_part(side, size):
    """The old painting as a wing shows it, its openings dark. -> picture as wide as KEEP of the wing"""
    rock = Image.open(ART / 'deep/home.webp').convert('RGBA'); whole = Image.new('RGBA', rock.size, (*BEHIND, 255)); whole.alpha_composite(rock)
    wide = round(OVER * PX); box = (rock.width - wide, 0, rock.width, rock.height) if side == 'right' else (0, 0, wide, rock.height)
    return whole.convert('RGB').crop(box).resize((round(size[0] * KEEP), size[1]), Image.LANCZOS)


def with_old(picture, side, fade=0):
    """fade: share of the picture over which the old painting passes into the new one at its edge"""
    old = old_part(side, picture.size); picture = picture.copy(); across = np.arange(old.width) if side == 'left' else old.width - 1 - np.arange(old.width)
    mask = Image.fromarray(np.broadcast_to(np.clip(across / max(1, fade * picture.width), 0 if fade else 1, 1) * 255, old.size[::-1]).astype(np.uint8))
    picture.paste(old, (0 if side == 'right' else picture.width - old.width, 0), mask); return picture


def toned(guide, side):
    """the lit form in the light and shade and the colours of the old painting; its openings stay as they are"""
    import cv2
    lab = lambda picture: cv2.cvtColor(np.asarray(picture).astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
    rock = Image.open(ART / 'deep/home.webp').convert('RGBA'); solid = np.asarray(rock)[..., 3] > 250; old = lab(rock.convert('RGB'))[solid]; new = lab(guide); own = np.abs(np.asarray(guide).astype(int) - BEHIND).max(-1) > 6
    for c, much in enumerate((1., .8, .8)): new[..., c] = np.where(own, (new[..., c] - new[own][:, c].mean()) / new[own][:, c].std() * old[:, c].std() * much + old[:, c].mean(), new[..., c])
    return Image.fromarray((cv2.cvtColor(new, cv2.COLOR_LAB2RGB).clip(0, 1) * 255).round().astype(np.uint8))


def matched(picture, side):
    """The model has painted the old part again, a little warmer or darker: what turns that back into the old painting is done to the whole wing."""
    old = np.asarray(old_part(side, picture.size)).astype(np.float32); new = np.asarray(picture).astype(np.float32); wide = round(old.shape[1] * .78)
    a, b = (new[:, :wide], old[:, :wide]) if side == 'right' else (new[:, -wide:], old[:, -wide:]); blur = lambda v: np.asarray(Image.fromarray(v.astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).reshape(-1, 3).astype(np.float32)
    a, b = blur(a), blur(b); own = (a.min(1) > 40) & (b.min(1) > 40); a, b = a[own], b[own]; mean_a, mean_b = a.mean(0), b.mean(0)
    for _ in range(3):  # what is not the same thing in both is left out
        turn = np.linalg.solve((a - mean_a).T @ (a - mean_a) + np.eye(3) * len(a) * 60, (a - mean_a).T @ (b - mean_b) + np.eye(3) * len(a) * 60); off = np.abs((a - mean_a) @ turn + mean_b - b).max(1); keep = off < np.percentile(off, 80); a, b = a[keep], b[keep]; mean_a, mean_b = a.mean(0), b.mean(0)
    print(side, 'colours turned by', turn.round(2).tolist(), mean_a.round(), mean_b.round()); return Image.fromarray(((new - mean_a) @ turn + mean_b).clip(0, 255).round().astype(np.uint8))


def deepened(picture, gone):
    """The openings dark again where the painter has laid haze over them; what grows before them stays. The brightest light is held back a little."""
    import cv2
    paint = np.asarray(picture).astype(np.float32); light = cv2.GaussianBlur(paint.max(2), (0, 0), 2); form = cv2.resize((gone > 0).astype(np.float32), picture.size, interpolation=cv2.INTER_CUBIC); mask = np.zeros_like(light)
    count, parts = cv2.connectedComponents((form > .5).astype(np.uint8))
    for n in range(1, count):
        inside = cv2.erode((parts == n).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
        if inside.sum() < 400: continue
        dark = np.percentile(light[inside], 40); near = cv2.dilate((parts == n).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; haze = cv2.morphologyEx(np.where(inside, light, dark).astype(np.float32), cv2.MORPH_OPEN, np.ones((61, 61), np.uint8))
        mask = np.maximum(mask, near * np.clip((np.maximum(dark, cv2.GaussianBlur(haze, (0, 0), 12)) + 24 - light) / 14, 0, 1))  # haze is wide and soft, what hangs there is thin
    mask = cv2.GaussianBlur(mask, (0, 0), 1.6)[..., None]; paint += (np.array(BEHIND, np.float32) - paint) * mask * .92
    top = paint.max(2, keepdims=True); paint *= np.where(top > 180, 180 + (top - 180) * .5, top) / np.maximum(top, 1)
    return Image.fromarray(paint.clip(0, 255).round().astype(np.uint8))


def job(out, prompt, image, seed, size): return dict(out=out.as_posix(), prompt=prompt, images=[image.as_posix()], seed=seed, width=size[0], height=size[1])


def tiles():
    """where the pieces of a wing lie at its full size: [(x, y)], 1024 px each"""
    wide, high = round((OVER + WIDE) * PX), 2400
    return [(x, y) for y in (0, (high - 1024) // 2, high - 1024) for x in (0, wide - 1024)]


MERGED = {'nest5': 'west-far'}  # two openings that have grown into one
USED = ('nest4', 'nest5', 'world', 'sky')  # the openings behind which there is something already (src/data/base.js); the others are painted dark: ways that lead on
FEATHER = 36  # units: so far a wing lies over the old painting and grows out of it


def joined(folder, side):
    """the tiles as one picture, in the tones of the draft they were made from, and next to the old painting in its tones"""
    import cv2
    whole = np.asarray(Image.open(folder / f'{side}-whole.png').convert('RGB')).astype(np.float32); H, W = whole.shape[:2]; total, weight = np.zeros_like(whole), np.zeros((H, W, 1), np.float32); soft = lambda v, k: cv2.GaussianBlur(v, (0, 0), k)
    ramp = lambda n, at, end: np.minimum(1 if at == 0 else (np.arange(n) + 1) / 300, 1 if end else (n - np.arange(n)) / 300).clip(0, 1)
    for i, (x, y) in enumerate(tiles()):
        path = folder / f'out/{side}-tile-{i}.png'; piece = np.asarray(Image.open(path).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32); draft = whole[y:y + 1024, x:x + 1024]
        piece += soft(draft - piece, 40); mask = (ramp(1024, y, y + 1024 >= H)[:, None] * ramp(1024, x, x + 1024 >= W)[None])[..., None].astype(np.float32) + 1e-3
        total[y:y + 1024, x:x + 1024] += piece * mask; weight[y:y + 1024, x:x + 1024] += mask
    picture = total / weight; old = np.asarray(old_part(side, (W, H))).astype(np.float32); wide = old.shape[1]
    if side == 'left': picture, old = picture[:, ::-1].copy(), old[:, ::-1]
    # the last of the old painting before its edge: what is different there is taken back, less and less with the distance
    beside = soft(old - picture[:, :wide], 22)[:, wide - 60:wide - 20].mean(1, keepdims=True); beside = soft(np.repeat(beside, 3, 1), 30)[:, 1:2]
    fade = np.clip(1 - (np.arange(W) - wide) / 420, 0, 1)[None, :, None]; picture += beside * fade ** 1.5
    return (picture[:, ::-1] if side == 'left' else picture).clip(0, 255)


def export(folder, side):
    import cv2
    from scipy import ndimage as ndi
    kept = np.load(folder / f'{side}.npz'); points, gone = kept['points'], kept['gone']; h = form(side)(); sign = h.side; own = {c['id']: c for c in h.caves}; used = [id for id in own if id in USED]
    for id, other in MERGED.items():
        if id in own:
            parts, _ = ndi.label(np.isin(gone, [own[id]['n'] + 1, own[other]['n'] + 1]), np.ones((3, 3))); gone = np.where(np.isin(parts, np.unique(parts[gone == own[id]['n'] + 1])) & (parts > 0), own[id]['n'] + 1, gone)
    picture = joined(folder, side); H, W = picture.shape[:2]; Image.fromarray(picture.round().astype(np.uint8)).save(folder / f'{side}-joined.png')
    hollow.SITE = {**hollow.SITE, 'size': (W, H)}
    painted, holes = hollow.cut_out(folder / f'{side}-joined.png', np.where(np.isin(gone, [own[id]['n'] + 1 for id in used]), gone, 0))
    across = np.arange(W) / W * (OVER + WIDE) if side == 'right' else (W - 1 - np.arange(W)) / W * (OVER + WIDE)  # units from the inner edge of the picture
    painted = painted.astype(np.float32); painted[..., 3] *= np.clip((across - (OVER - FEATHER)) / (FEATHER * .8), 0, 1)[None]
    cell = 1560 / 132; start = round(HALF / cell) - round(FEATHER / cell); first = round((start * cell - (HALF - OVER)) * PX); piece = painted[:, first:] if side == 'right' else painted[:, :W - first]
    Image.fromarray(piece.round().clip(0, 255).astype(np.uint8)).save(ART / f'deep/home-{side}.webp', quality=84, alpha_quality=100, method=6)
    # how far away it is, on the knots of the old net going on
    far = cv2.medianBlur(((points - h.eye.cpu().numpy()) @ h.ahead.cpu().numpy()).astype(np.float32), 5); knots = np.arange(1, 67) * cell + HALF  # the last one of the old painting stays
    xs = (knots - (HALF - OVER)) / (OVER + WIDE) * (far.shape[1] - 1); xs = xs if side == 'right' else far.shape[1] - 1 - xs; ys = np.linspace(0, far.shape[0] - 1, 133)
    net = far[np.ix_(ys.round().astype(int), xs.round().astype(int).clip(0, far.shape[1] - 1))]
    doors = {}; share = lambda px: round(.5 + (sign * (HALF - OVER + across[min(W - 1, max(0, int(px)))])) / 1560, 4)
    for id in used:
        yy, xx = np.nonzero(holes == own[id]['n'] + 1); doors[id] = dict(box=[share(xx.min()), round(float(yy.min()) / H, 4), share(xx.max()), round(float(yy.max() + 1) / H, 4)], at=stands(h, own[id]), half=round(own[id]['half']), high=round(own[id]['high']))
    return net if side == 'right' else net[:, ::-1], doors, [round(.5 + sign * start * cell / 1560, 5), round(.5 + sign * (HALF + WIDE) / 1560, 5)]


if __name__ == '__main__':
    what, folder = said[1], Path(said[2]).resolve(); folder.mkdir(parents=True, exist_ok=True); sides = [a for a in said[3:] if a in WINGS] or list(WINGS); (folder / 'out').mkdir(exist_ok=True)
    if what == 'guide':
        part = next((float(a) for a in said[3:] if a.replace('.', '').isdigit()), .64)
        for side in sides:
            h, _, picture, points, gone = hollow.paint(part, form(side))
            Image.fromarray(np.where(picture[..., 3:] > 127, picture[..., :3], np.array(BEHIND, np.uint8)).astype(np.uint8)).save(folder / f'{side}-guide.png')
            np.savez_compressed(folder / f'{side}.npz', points=points.astype(np.float32), gone=gone); hollow.check(h, gone)
    elif what == 'jobs':
        jobs = []
        for side in sides:
            with_old(toned(Image.open(folder / f'{side}-guide.png').convert('RGB').resize(SMALL, Image.LANCZOS), side), side, .05).save(folder / f'{side}-in.png'); other = 'left' if side == 'right' else 'right'
            prompt = (f'At the {other} edge of this picture, about a quarter of its width, there is a finished hand-painted background painting of a cave; it stays exactly as it is, with its strong light and shade. The rest is a rough computer model of how the '
                      f'same cave goes on to the {side}. Paint over all of the rough part in exactly the hand of the finished part, so that the whole is one painting: rock, moss and ivy go on without any vertical line, step in brightness or seam where the two meet. '
                      f'Every opening, ledge, path and hanging rock of the rough model stays at the same place, in the same size and shape; each opening is one empty hole, plain and nearly black, nothing in it, with a clean rim. What is there: {SAYS[side]}. {LOOK}')
            jobs += [job(folder / f'out/{side}-{seed}.png', prompt, folder / f'{side}-in.png', seed, SMALL) for seed in (1, 2, 3)]
        (folder / 'jobs.json').write_text(json.dumps(jobs, indent=1))
    elif what == 'tiles':
        jobs = []; size = (round((OVER + WIDE) * PX), 2400)
        chosen = dict(a.split('=') for a in said[3:]); (folder / 'chosen.json').write_text(json.dumps(chosen))
        for side, seed in chosen.items():
            whole = with_old(deepened(matched(Image.open(folder / f'out/{side}-{seed}.png').convert('RGB').resize(size, Image.LANCZOS), side), np.load(folder / f'{side}.npz')['gone']), side, .04); whole.save(folder / f'{side}-whole.png')
            for i, (x, y) in enumerate(tiles()):
                whole.crop((x, y, x + 1024, y + 1024)).save(folder / f'out/{side}-tile-{i}-in.png')
                jobs.append(job(folder / f'out/{side}-tile-{i}.png', 'Finish this part of a hand-painted background painting of a mossy limestone cave: the same painting, sharper and richer. Everything stays exactly where it is, in the same size, shape, colours and light. '
                                'Clear shapes with crisp edges, thin dark contour lines, visible confident gouache brush strokes on the rock, fine worn details in stone, moss, leaves and steps. The black openings stay empty and plain black. '
                                'No new things, no people, no animals, no text.', folder / f'out/{side}-tile-{i}-in.png', 5, (1024, 1024)))
        (folder / 'tiles.json').write_text(json.dumps(jobs, indent=1))
    elif what == 'out':
        path = hollow.ROOT / 'src/data/hollow.js'; data = json.loads(re.search(r'HOLLOW = (\{.*\});', path.read_text(encoding='utf-8'), re.S)[1]); net = json.loads((ART / 'deep/home.json').read_text())
        old = np.frombuffer(base64.b64decode(net['far']), '<u2').reshape(net['rows'] + 1, -1); old = old[:, -net.get('from', 0):][:, :net['columns'] + 1]; parts = dict(left=None, right=None); data['wings'] = []
        for side in ('left', 'right'):
            parts[side], doors, across = export(folder, side); data['doors'].update(doors); data['wings'].append(dict(picture=f'home-{side}', across=sorted(across)))
        # the relief passes from the old one into the new one, without a step
        near = lambda net, edge: net + (edge[:, None] - net[:, :1]) * np.clip(1 - np.arange(net.shape[1]) / 12, 0, 1)[None] ** 2
        parts = dict(left=near(parts['left'][:, ::-1], old[:, 0].astype(float))[:, ::-1], right=near(parts['right'], old[:, -1].astype(float)))
        far = np.concatenate([parts['left'], old, parts['right']], 1); columns = net['columns']
        (ART / 'deep/home.json').write_text(json.dumps({'columns': columns, 'rows': net['rows'], 'from': -parts['left'].shape[1], 'to': columns + parts['right'].shape[1], 'far': base64.b64encode(far.round().astype('<u2').tobytes()).decode()}))
        hollow.written(path, data)
