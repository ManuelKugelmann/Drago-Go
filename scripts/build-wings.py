"""The main cavern of the home goes on to both sides: two wings, each a painting of its own beside the one that is there (public/art/deep/home.webp), worked out
as a form with the same means (build-hollow.py), painted over by an image model on our own computer, and joined on where the old painting ends.

  <python with torch> -u -X utf8 scripts/build-wings.py guide <folder> [part]    the form of both, as pictures to paint over: <folder>/<side>-guide.png, <side>.npz
  ... jobs <folder>                  <side>-in.png (the old painting where it is seen, the form elsewhere) and jobs.json for the image model: the whole wing
  ... tiles <folder> <side>=<seed>   the chosen one at its full size, as tiles-<side>-*.png and tiles.json: the same again, finer, piece by piece
  ... out <folder>                   joins the tiles, cuts the openings, writes public/art/deep/home-<side>.webp, home.json and src/data/hollow.js
A wing shows OVER units of the old painting, too: there it is joined.
"""
import base64, importlib.util, json, math, re, sys
from pathlib import Path

import numpy as np
import torch
from PIL import Image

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
        self.caves = [c for c in self.caves if (c['x'] + self.side * (c['half'] + 160)) * self.side > HALF - OVER]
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

LOOK = ('It is one large old limestone cave by day that has become a garden: natural daylight, soft and pale gold, falls from above left through gaps that are not seen and lies on the moss of the ledges; what the light does not reach is '
        'cool and slate blue, not black. Rounded worn pale rock in big calm shapes with a few thin dark contour lines, deep cushions of moss, ferns, ivy and long hanging roots, a few small white flowers, dry leaves on the ledges. '
        'Clear large shapes, every surface laid in two or three calm tones with visible dry brush strokes; far rock in clean flat planes of pale blue and lilac grey. Natural restrained colours: olive and moss greens, cream, slate blue, warm ochre. '
        'No crystals, no icicles, no masonry, no water, no sky, no people, no animals, no text, no frame.')
SAYS = {
    'right': 'a deep misty gorge with a narrow stone path along it, behind it a second wall with a row of small openings high up, and at the right a very large wide opening with a broad mossy ledge before it, like a gate; some warm light falls on this ledge',
    'left': 'a deep misty gorge with a narrow stone path along it, behind it a second wall with a tall opening high up on a broad ledge, small openings below it, and a wide low opening at the foot; it lies more in the shade, cool and quiet, with one shaft of pale light',
}


def old_part(side, size):
    """The old painting as a wing shows it, its openings dark. -> picture as wide as KEEP of the wing"""
    rock = Image.open(ART / 'deep/home.webp').convert('RGBA'); whole = Image.new('RGBA', rock.size, (*BEHIND, 255)); whole.alpha_composite(rock)
    wide = round(OVER * PX); box = (rock.width - wide, 0, rock.width, rock.height) if side == 'right' else (0, 0, wide, rock.height)
    return whole.convert('RGB').crop(box).resize((round(size[0] * KEEP), size[1]), Image.LANCZOS)


def with_old(picture, side):
    old = old_part(side, picture.size); picture = picture.copy(); picture.paste(old, (0 if side == 'right' else picture.width - old.width, 0)); return picture


def job(out, prompt, image, seed, size): return dict(out=out.as_posix(), prompt=prompt, images=[image.as_posix()], seed=seed, width=size[0], height=size[1])


def tiles():
    """where the pieces of a wing lie at its full size: [(x, y)], 1024 px each"""
    wide, high = round((OVER + WIDE) * PX), 2400
    return [(x, y) for y in (0, (high - 1024) // 2, high - 1024) for x in (0, wide - 1024)]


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
            with_old(Image.open(folder / f'{side}-guide.png').convert('RGB').resize(SMALL, Image.LANCZOS), side).save(folder / f'{side}-in.png'); other = 'left' if side == 'right' else 'right'
            prompt = (f'The {other} quarter of this picture is a finished hand-painted background painting; it stays exactly as it is. The rest is a rough computer model of how the same cave goes on to the {side}. Paint over the rough part so that the whole '
                      f'becomes one painting by the same hand, without a seam: the same pale limestone, the same thin contour lines, the same moss, ivy and light. Every opening, ledge, path and hanging rock of the rough model stays at the same place, '
                      f'in the same size and shape; the openings stay empty, plain and nearly black with clean rims. What is there: {SAYS[side]}. {LOOK}')
            jobs += [job(folder / f'out/{side}-{seed}.png', prompt, folder / f'{side}-in.png', seed, SMALL) for seed in (1, 2, 3)]
        (folder / 'jobs.json').write_text(json.dumps(jobs, indent=1))
    elif what == 'tiles':
        jobs = []; size = (round((OVER + WIDE) * PX), 2400)
        chosen = dict(a.split('=') for a in said[3:]); (folder / 'chosen.json').write_text(json.dumps(chosen))
        for side, seed in chosen.items():
            whole = with_old(Image.open(folder / f'out/{side}-{seed}.png').convert('RGB').resize(size, Image.LANCZOS), side); whole.save(folder / f'{side}-whole.png')
            for i, (x, y) in enumerate(tiles()):
                whole.crop((x, y, x + 1024, y + 1024)).save(folder / f'out/{side}-tile-{i}-in.png')
                jobs.append(job(folder / f'out/{side}-tile-{i}.png', 'Finish this part of a hand-painted background painting of a mossy limestone cave: the same painting, sharper and richer. Everything stays exactly where it is, in the same size, shape, colours and light. '
                                'Clear shapes with crisp edges, thin dark contour lines, visible confident gouache brush strokes on the rock, fine worn details in stone, moss, leaves and steps. The black openings stay empty and plain black. '
                                'No new things, no people, no animals, no text.', folder / f'out/{side}-tile-{i}-in.png', 5, (1024, 1024)))
        (folder / 'tiles.json').write_text(json.dumps(jobs, indent=1))
