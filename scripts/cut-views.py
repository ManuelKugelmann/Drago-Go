"""What is seen of a cavern's world from outside, through its opening in the rock: python scripts/cut-views.py [world ...]   -> public/art/base/view-<world>.webp

A piece of the world's own painting (data/worlds.js), so the child sees where the way in leads; or a painting made for the opening: <world>=<picture>.
garden: a photograph of the garden as it is in the game (openGarden() at 1280 x 800, twice as fine, without signs, words and dragons), its piece 372, 128, 921, 601.
The caverns of the kinds have large openings: they are cut finer, and out of the painting that goes on to both sides (scripts/widen-caves.py), with their nests.
<world>+<picture>: the view was painted over once more, finer, by FLUX.2 klein 4B (weights Apache-2.0) on our own computer, with the cut one as its guide: its shapes, thinner lines, and the light of the cut one.
Afterwards: lay-floors.py, which joins the ledge before an opening to what is seen in it."""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

from soften_island import outline, untouched

ART = Path(__file__).resolve().parent.parent / 'public/art'
OUT = ART / 'base'
WIDE = 480   # px of a view
LARGE = 960  # px where the opening is large; through it about the middle half is seen, more when the child looks at it from the side
LIGHTER = {'nests': 1.2, 'cave-forest': 1.16, 'cave-mountain': 1.16, 'nook': 1.08}  # what is dim in its painting, so that it invites one to go in
# In the same scale as the main cavern: a dragon that lay in the front nest in there would be seen smaller than the ones before the opening by the same share everywhere.
# The painting, where its middle is seen, its ground at the sill, how tall such a dragon is in it (shares of the painting), and the opening it is cut for (its `half` and `high` in src/data/hollow.js)
SCALED = {'nests': ('nests-wide', .5, .80, .124, (124, 175)), 'play': ('cave-play-wide', .5, .80, .13, (114, 181)), 'pantry': ('cave-pantry-wide', .5, .71, .15, (91, 158)), 'nook': ('library-wide', .375, .745, .14, (74, 162)),
          'cave-fire': ('cave-fire-wide', .5, .82, .136, (208, 270)), 'cave-ice': ('cave-ice-wide', .5, .82, .125, (236, 333)), 'cave-water': ('cave-water-wide', .5, .82, .128, (195, 283)),
          'cave-desert': ('cave-desert-wide', .5, .82, .14, (194, 238)), 'cave-forest': ('cave-forest-wide', .5, .82, .124, (192, 354)), 'cave-mountain': ('cave-mountain-wide', .5, .82, .14, (214, 347))}
STANDS, BEHIND = 140 * .82, .58  # units: a dragon before an opening (src/base/hollow/window.js); and how much smaller one is seen that lies in a nest some steps behind it
SEEN = (1.4, 1.28)  # so much more than the opening is seen through it, across and down (vistaBehind in src/base/hollow/relief.js)


def scaled(name):
    """-> the painting and the piece of it, shares: left, top, right, bottom"""
    source, middle, ground, tall, (half, high) = SCALED[name]
    whole, (wide, tops) = STANDS * BEHIND / tall, painting(source).size  # whole: units the painting is high
    down, across = high * SEEN[1] / whole, 2 * half * SEEN[0] / whole * tops / wide
    ground = max(ground, down)  # a high opening shows more of its floor, never what lies above the painting
    return source, middle - across / 2, ground - down, middle + across / 2, ground


FAR = .56     # of the view: how wide the island is seen from up here, far out at sea
HIGHER = .36  # how far down in the view its horizon lies
HAZE = .22    # and how much of the colour of that sky lies over it
LINE = .2     # share of its painting: where the horizon is
SHALLOWS = .055  # of its width: so far from its shore its own water runs out into the sea round about


def island():
    """The island of the adventures as a small one on the horizon, in a sea of the colours of its own painting, with waves that grow towards us."""
    whole, wide, high = painting('deep/island'), WIDE * 2, round(WIDE * 1.8); broad = round(wide * FAR); tall = round(whole.height * broad / whole.width)
    one = np.asarray(whole.resize((broad, tall), Image.LANCZOS)).astype(np.float32); x, y = (wide - broad) // 2, round(HIGHER * high - LINE * tall); line = round(HIGHER * high)
    side = one[:, -broad // 50:].mean(1); sky, sea = side[2:round(LINE * tall) - 3], side[round(LINE * tall) + 4:]  # its right edge is nothing but sky and water
    rows = np.empty((high, 3), np.float32); down = np.arange(high - line) / (high - line)
    top, foot = sky.mean(0), sea[-tall // 8:].mean(0); near = sea[:tall // 12].mean(0)
    rows[:line] = top + (np.linspace(-9, 7, line)[:, None]); rows[line:] = near + (foot - near) * np.clip(down * 1.5, 0, 1)[:, None] ** .8 - 16 * np.clip(down - .55, 0, 1)[:, None]
    made = np.repeat(rows[:, None], wide, 1)
    warm = one[2:round(LINE * tall * .8), :broad // 20].mean((0, 1)); lean = np.clip(1 - np.arange(wide) / wide * 1.25, 0, 1)[None, :, None]  # the sun stands to the left: there sky and water are warm
    glow = np.concatenate([np.linspace(.35, 1, line), np.clip(1 - np.arange(high - line) / (high - line) * 3.2, 0, 1) * .75])[:, None, None]; made = made + (warm - made) * lean * glow
    waves, rng = Image.new('L', (wide, high), 0), np.random.default_rng(4); pen = ImageDraw.Draw(waves)
    for _ in range(520):
        far = rng.random() ** 1.7; at = line + 4 + far * (high - line); long = (5 + 74 * far) * rng.uniform(.5, 1.5); left = rng.uniform(-40, wide); bend = 1 + 2.4 * far
        pen.line([(left + long * t, at + bend * np.sin(t * 6.3 + left)) for t in np.linspace(0, 1, 9)], fill=round(rng.uniform(16, 52)), width=1 + round(1.6 * far))
    lit = np.asarray(waves.filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)[..., None] / 255; made = made + (np.array([214, 236, 238]) - made) * lit
    own = cv2.resize(outline(*untouched()[:2]), (broad, tall), interpolation=cv2.INTER_AREA)  # along its shore, not in a box: its sky and its sea are not the ones here
    ends = np.clip(np.minimum(np.arange(broad), np.arange(broad)[::-1]) / (SHALLOWS * broad), 0, 1); own = own * (ends > .4)  # where the painting ends
    water = 1 - np.clip(cv2.distanceTransform((own < .5).astype(np.uint8), cv2.DIST_L2, 5) / (SHALLOWS * broad), 0, 1); water[:round(LINE * tall * 2.1)] = 0; water = cv2.GaussianBlur(water, (0, 0), broad / 90)
    soft = np.maximum(own, water * water * (3 - 2 * water) * ends)[..., None]
    part = made[y:y + tall, x:x + broad]; made[y:y + tall, x:x + broad] = part + (one + ((top + warm) / 2 - one) * HAZE - part) * soft
    return Image.fromarray(np.clip(made, 0, 255).astype(np.uint8))


METRE, STATION = 62, (WIDE, 392)  # px a metre in the view of the station, and how large that is
def station():
    """The station as it is from inside (src/station/layout.js): the cavern, the platform, the beam, and the train that waits there."""
    wide, high = STATION; behind = painting('nests-wide'); by = high / (behind.height * .8); behind = behind.resize((round(behind.width * by), round(behind.height * by)), Image.LANCZOS)
    left = round((behind.width - wide) * .5); made = behind.crop((left, 0, left + wide, high)).convert('RGBA'); sill = high - 34  # px: the upper edge of the beam
    def lay(art, x, foot, across):
        one = Image.open(ART / f'{art}.webp').convert('RGBA'); one = one.resize((round(across * METRE), round(across * METRE * one.height / one.width)), Image.LANCZOS)
        made.paste(one, (round(x), round(foot - one.height)), one)
    for i in range(4): lay('market/platform', i * 2.5 * METRE - 60, sill - 4, 2.5)
    dim = Image.new('L', (1, high), 0); [dim.putpixel((0, y), round(150 * max(0, (y - sill + 12) / 46))) for y in range(sill - 12, high)]; made.paste(Image.new('RGBA', made.size, (22, 26, 22, 255)), (0, 0), dim.resize(made.size))
    beam = Image.open(ART / 'station/beam.webp').convert('RGBA'); beam = beam.resize((8 * METRE, round(8 * METRE * beam.height / beam.width)), Image.LANCZOS); made.alpha_composite(beam.crop((0, 0, wide, high - sill)), (0, sill))
    lay('station/stream-wagon', 88 + 4.2 * METRE, sill + 3, 2.69); lay('station/stream', 88, sill + 3, 4.37); lay('station/stream-glow', 88, sill + 3, 4.37)
    return made.convert('RGB')


def painting(source):
    if not source.endswith('-wide'): return Image.open(source if Path(source).suffix else ART / f'{source}.webp').convert('RGB')
    whole, near = Image.open(ART / f'deep/{source}-behind.webp').convert('RGBA'), ART / f'deep/{source}-near.webp'
    if near.exists(): whole.alpha_composite(Image.open(near).convert('RGBA'))
    return whole.convert('RGB')


def lit(cut, finer, wide=26, lines=.55):
    """-> the finer painting in the light and the colours of the cut one, its contours only half as dark"""
    old, new = (np.asarray(one.convert('RGB').resize(cut.size, Image.LANCZOS)).astype(np.float32) for one in (cut, finer))
    tone = new.mean(2); calm = cv2.medianBlur(tone.astype(np.uint8), 9).astype(np.float32); dark = np.clip((calm - tone) / 40, 0, 1)  # the lines alone
    new += ((calm - tone) * dark * lines * (1 - .25 * dark))[..., None]
    return Image.fromarray(np.clip(new * np.clip((cv2.GaussianBlur(old, (0, 0), wide) + 12) / (cv2.GaussianBlur(new, (0, 0), wide) + 12), .55, 1.9), 0, 255).astype(np.uint8))


def view(name, source, left, top, right, bottom, finer=None):
    picture = source if isinstance(source, Image.Image) else painting(source)
    wide = LARGE if name.startswith('cave-') else WIDE
    piece = picture.crop([round(share * side) for share, side in zip((left, top, right, bottom), picture.size * 2)])
    if finer: finer = Image.open(finer); piece = lit(piece.resize(finer.size, Image.LANCZOS), finer)
    piece = piece.resize((wide, round(piece.height * wide / piece.width)), Image.LANCZOS)
    piece = ImageEnhance.Brightness(piece).enhance(LIGHTER.get(name, 1))
    piece.save(OUT / f'view-{name}.webp', quality=80, method=6)
    print(name, *piece.size, (OUT / f'view-{name}.webp').stat().st_size // 1024, 'KB')


MADE = {'sea': island, 'station': station}

if __name__ == '__main__':
    for said in sys.argv[1:] or [*SCALED, *MADE]:
        name, _, finer = said.partition('+'); name, _, own = name.partition('=')
        view(name, *([own, 0, 0, 1, 1] if own else [MADE[name](), 0, 0, 1, 1] if name in MADE else scaled(name)), finer=finer)
