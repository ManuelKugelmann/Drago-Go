"""What moves in a painted place, as one small picture for each of its layers (src/scene3d/stage.js lets water ripple, plants sway and clouds billow by it).

  python -B -X utf8 scripts/living-places.py [place ...] [--look <folder>]

Needs no model: it looks at the two layers in public/art/deep/, at the place's numbers and at the picture of which way every spot faces
(scripts/shape-places.py, which has to run before). Writes public/art/deep/<place>-behind-living.webp and <place>-near-living.webp, a quarter
of the painting: red = water, green = what the wind moves (0 at feet, trunks, rocks and shores, most at the tips), blue = sky, red and blue
at once = water that falls. And
src/data/living.js: the places that have such pictures, so nothing is asked for in vain. --look: the same laid over the paintings, for the eye.
The hill of the start screen (VIEWS) has no picture of the faces: its sky comes from its numbers, its river from its colours.
A place of the adventure (LANDS) is one painting on its own relief, seen from above: water is what lies level in that relief and has the
colour of water in the painting (land_water()); its picture is public/art/deep/place-<id>-living.webp.
Without places it makes all of PLACES anew. A place that is not in PLACES is only looked at (--look), nothing is written for it.
"""
import base64, json, re, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

HERE = Path(__file__).parent
DEEP = HERE.parent / 'public' / 'art' / 'deep'
DATA = HERE.parent / 'src' / 'data' / 'living.js'
LANDSCAPES = HERE.parent / 'src' / 'data' / 'landscapes.js'  # where the eye of a place of the adventure is, and which way is up there
SMALLER = 4            # so many pixels of the painting are one here
# A place is added here once somebody has looked at what the script makes of it (--look), with what was found right in it: the rules were made
# at the river, and elsewhere lava faces the eye as water does, a moon hangs in the sky, a gap between trunks is as flat as sky.
PLACES = {
    'river': 'water wind sky', 'river-wide': 'water wind sky crowns',
    'meadow': 'wind sky', 'meadow-wide': 'wind sky crowns',
    'field': 'wind sky', 'field-wide': 'wind sky crowns',  # the upright paintings of these three have only a far row of trees, too small to be seen swaying
    # the meadows put together by code (build-meadows.py): one painting each. Their far blue hills are no falling water, and crowns and slopes that face the eye are as flat as sky;
    # the rock faces under the peaks are as rough as crowns: there only the grass sways. Among the great trees trunks, boughs and rock are as rough, too, but they have not the colour of leaves (held())
    'meadow-valley-wide': 'wind sky crowns above', 'meadow-trees-wide': 'wind sky boughs above', 'meadow-peaks-wide': 'wind sky above',
    'mountain': 'wind sky', 'mountain-wide': 'wind sky',
    'town': 'sky', 'town-wide': 'sky',  # the roses on its walls hang on stone
    'water': 'water fall', 'water-wide': 'water fall',
    'forest': 'wind leaves', 'forest-wide': 'wind leaves',  # the light between its trunks is as flat as sky
    'start': 'water wind sky', 'start-dusk': 'water wind sky', 'start-night': 'water wind sky',  # the hill of the start screen by its hours; its seasons are the same hill
}
VIEWS = ('start', 'start-dusk', 'start-night')  # seen from a hill, down into a valley: there is no picture of their faces (view_far(), view_near())
LANDS = ('four-stones', 'sea', 'cavern', 'crystal', 'forest', 'snow', 'oasis', 'summit')  # places of the adventure whose water moves
# Where water falls in them, seen by eye: boxes [left, top, right, bottom] in shares of the painting, down to where the foam of the pool begins. The painter
# did not put the falls where the relief is steep, and by colour alone they are not told from snow. The threads of the oasis and of the summit are a few
# dots wide on a phone and stay as painted.
FALLS = {
    'four-stones': [(.480, .322, .520, .390), (.486, .410, .518, .455), (.508, .495, .554, .545), (.525, .617, .571, .671), (.550, .733, .575, .820)],
    'crystal': [(.484, .467, .565, .672), (.430, .770, .475, .812), (.415, .845, .470, .905)],
    'cavern': [(.257, .510, .297, .658), (.465, .750, .520, .835)],
    'forest': [(.468, .354, .516, .392), (.446, .424, .480, .455), (.443, .500, .489, .571), (.466, .681, .516, .716), (.471, .776, .532, .824), (.446, .876, .509, .915)],
    'snow': [(.487, .310, .529, .345), (.510, .376, .552, .405), (.525, .448, .575, .505), (.696, .619, .743, .678), (.807, .571, .848, .690)],
}
CHANNELS = ('water', 'wind', 'sky', 'fall')  # 'leaves', 'crowns' or 'boughs' beside them: the leaves of the place sway with the wind, and its trunks hold (leafy(), ROUGH); 'above': sky is only what hangs together with the upper edge
STANDS = ('water', 'water-wide', 'forest')  # places whose near layer does not sway: lily pads lie on water, the forest's is a mossy trunk with its boughs

FLAT = 5               # of 255: a spot that faces neither right nor up is sky
LEVEL = ((108, 136), (135, 146))  # of 255, to the right and up: so a spot under the horizon faces if it is level water, which mirrors what is far; the foot of a rock faces any way
FALL_HUES = (120, 200) # degrees: water that falls is pale, light and all but colourless, in upright threads
FALL_PALE = 0.3
FALL_LIGHT = 0.66
FALL_RUN = 0.08        # of the height: so far it falls at least; a water lily and the light side of a rock are as pale but smaller
WATER_HUES = (60, 225) # degrees: stones in the water are greyer and browner
WATER_RUN = 0.13       # of the height: water lies in a row at least so far, a trunk or a clump of reeds does not
WATER_GAP = 5          # px of the faces' picture: so small a spot of another colour in the water is a glint or a mirrored bank and belongs to it
IN_WATER = 0.35        # what grows in the water or on a stone in it is more colourful than the water that mirrors the bank
PLANT_HUES = (36, 150) # degrees of what grows, from ripe grain to dark leaves
PLANT_SAT = 0.22
BLADE = 0.05           # of the height: a blade or a stalk moves most so far above where it stands
UPRIGHT = 0.1          # of the height: so far up a trunk is looked along
ROUGH = {'leaves': (5, 11), 'crowns': (2.5, 6), 'boughs': (2.5, 6)}  # of 255 a row: where the facing changes less along the upright, a trunk, a rock or a hill stands; where it changes more, all is leaves.
                       # leaves: a forest, where trunks are mossy and rough themselves; crowns: single trees before smooth hills; boughs: the same, with great trees that show their boughs, and rock between them
WOOD = (0.2, 0.55)     # a trunk or a bough has at most so much colour and is at most so light
STONE = (45, 0.12)     # degrees, and at least so much colour: bare rock is redder than any leaf, lit ones begin at 55
HOLD = 15              # px of the faces' picture: so far around wood and stone the leaves rest; with 7 a thin trunk under its crown swung 5 px on one edge (filmed by the artist)
DRAWN = (3, 9)         # of 255: so much the light changes from stroke to stroke where leaves are drawn; in haze and inside a dark trunk less
FADE = 9               # px of the faces' picture: so far before a trunk the leaves come to rest
LEAVES_MOST = 0.5      # so much of the most a crown of the far layer moves: all of it goes at once, not blade by blade
RIVER_HUES = (185, 235)  # degrees: a river seen from above
RIVER_SAT = 0.3
RIVER_UNLIKE = (60, 1.6)  # so many degrees it is away from the colour of the land around it, or so many times lighter
UNSHADED = 1 / 15      # the least a spot can be sky: it billows by no dot then, but no cloud throws a shadow on it. All of the far layer of a view is so:
                       # the net there cannot tell a roof from the sky beside it, and the shadow showed its squares round every tower
RIVER_LEAST = 0.004    # of the picture: a smaller blue spot is a roof or a window
SEA_HUES = (140, 235)  # degrees: sea, lake and river of a place of the adventure, from turquoise to deep blue
SEA_SAT = 0.2
SEA_FOAM = (0.3, 0.7)  # so pale and so light the foam on it is
SEA_LEAST = 0.0006     # of the picture: a smaller level blue spot is a puddle of paint
FALL_LAND = (0.05, 0.5)  # in such a box water that falls has at least so much colour and is so light: rock is darker, grass is not blue
FALL_WHITE = (0.2, 0.65)  # or it is white: at most so much colour, and so light
LEVEL_LAND = 0.13      # metres up for a metre across: water lies more level than that, a meadow does not
GROUND_MOST = 0.8      # so much of the most a blade of the far layer moves: it is farther away than what stands near
GROWN = 0.25           # so much of a thing of the near layer is green if it grows: a flower with its leaves is, a fence is not
BLOOM = (0.3, 0.85)    # so colourful a small thing is that is a flower head, or so light: a pebble is neither
SMALL = 0.06           # of the height: a thing of the near layer no larger than this has no foot of its own there
WHOLE = 0.4            # so much of the wind such a thing has at its lowest spot
STEPS = 16             # so many strengths a spot can have: finer ones are not seen, and the pictures are less than half as heavy
LEAST = 0.001          # of a layer: where less of it moves, no picture is made for it
SHORE = 3              # px here: so far water keeps from its shore, and the sky from the hills


def hsv(rgb):
    return cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float32) * np.array([360 / 255, 1 / 255, 1 / 255], np.float32)


def between(values, low, high):
    return (values >= low) & (values <= high)


def above_foot(solid, reach):
    """solid: what stands. -> 0 at the lowest spot of every upright run of it, 1 from `reach` px above that."""
    high = np.zeros(solid.shape, np.float32)
    count = np.zeros(solid.shape[1], np.float32)
    for y in range(solid.shape[0] - 1, -1, -1):
        count = np.where(solid[y], count + 1, 0)
        high[y] = np.clip(count / reach, 0, 1)
    return high


def upright(grey):
    """Blades and stalks are thin and upright: much changes beside them, little above and below them. -> 0..1"""
    across = np.abs(grey - cv2.blur(grey, (5, 1))) - 0.7 * np.abs(grey - cv2.blur(grey, (1, 5)))
    return cv2.blur(np.clip(across / 6, 0, 1), (3, 5))


def leafy(shape, grey, rough):
    """Leaves and fronds face any way; a trunk, a rock, a hill face one way all the way up. And leaves are drawn with many strokes: the haze
    between the trunks is not. Towards what stands it fades out, or a trunk would be torn where a leaf beside it moves. -> 0 (it stands) .. 1 (leaves)"""
    faces = shape[..., :2].astype(np.float32)
    change = np.abs(np.diff(faces, axis=0, append=faces[-1:])).sum(2)
    rough = np.clip((cv2.blur(change, (3, max(5, int(shape.shape[0] * UPRIGHT)) | 1)) - rough[0]) / (rough[1] - rough[0]), 0, 1)
    strokes = cv2.blur(np.sqrt(np.maximum(cv2.blur(grey * grey, (7, 7)) - cv2.blur(grey, (7, 7)) ** 2, 0)), (9, 9))
    drawn = rough * np.clip((strokes - DRAWN[0]) / (DRAWN[1] - DRAWN[0]), 0, 1)
    return cv2.blur(cv2.erode(drawn, np.ones((FADE, FADE), np.uint8)), (FADE, FADE))


def held(colour):
    """Wood and bare rock by their colour: they face as many ways as leaves where a great tree shows its boughs. -> 0 (leaves may move) .. 1 (it holds)"""
    firm = ((colour[..., 1] < WOOD[0]) & (colour[..., 2] < WOOD[1])) | ((colour[..., 0] < STONE[0]) & (colour[..., 1] > STONE[1]))
    firm = cv2.morphologyEx(firm.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))  # a dark dot between leaves is no bough
    return cv2.blur(cv2.dilate(firm, np.ones((HOLD, HOLD), np.uint8)).astype(np.float32), (HOLD, HOLD))


def far_layer(picture, shape, horizon, trees=None, above=False):
    height, width = picture.shape[:2]
    rows = np.arange(height)[:, None] / height
    colour = hsv(picture)
    flat = (np.abs(shape[..., 0].astype(int) - 128) < FLAT) & (np.abs(shape[..., 1].astype(int) - 128) < FLAT)
    sky = flat & (rows < horizon + 0.08)
    if above:
        _, labels = cv2.connectedComponents(sky.astype(np.uint8), connectivity=4)
        sky = np.isin(labels, np.setdiff1d(labels[0], [0]))
    grey = cv2.cvtColor(picture, cv2.COLOR_RGB2GRAY).astype(np.float32)
    thin = upright(grey)
    green = between(colour[..., 0], *PLANT_HUES)
    reeds = cv2.dilate((green & (colour[..., 1] > IN_WATER) & (thin > 0.25)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0  # what stands in the water does not ripple: a reed sways, the moss on a stone lies still
    faces = between(shape[..., 0], *LEVEL[0]) & between(shape[..., 1], *LEVEL[1]) & ~flat & (rows > horizon) & ~reeds
    mirror = faces & between(colour[..., 0], *WATER_HUES)
    filled = cv2.morphologyEx(mirror.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((WATER_GAP, WATER_GAP), np.uint8)) & faces.astype(np.uint8)
    # water lies in long rows: what faces the eye but is narrow stands (a trunk, a rock)
    run = cv2.morphologyEx(filled, cv2.MORPH_OPEN, np.ones((1, max(3, int(height * WATER_RUN))), np.uint8))
    water = cv2.erode(cv2.morphologyEx(run, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) & filled, np.ones((SHORE, SHORE), np.uint8))
    grows = green & (colour[..., 1] > PLANT_SAT) & ~sky & (water == 0)
    stands = grows & (thin > 0.25)
    nearer = np.clip((rows - horizon) / (1 - horizon), 0, 1) ** 0.7
    wind = above_foot(stands, max(2, BLADE * height)) * np.clip(thin * 1.6, 0, 1) * (0.35 + 0.65 * nearer) * GROUND_MOST
    if trees:
        rough = leafy(shape, grey, ROUGH[trees])
        if trees == 'leaves': wind *= np.clip(rough * 3, 0, 1)  # in a forest the edge of a trunk is a thin upright stroke, too
        if trees == 'boughs': rough *= 1 - held(colour)
        wind = np.maximum(wind, rough * (rows < horizon) * ~sky * LEAVES_MOST)
    pale = between(colour[..., 0], *FALL_HUES) & (colour[..., 1] < FALL_PALE) & (colour[..., 2] > FALL_LIGHT) & ~sky & (water == 0)
    fall = cv2.morphologyEx(cv2.morphologyEx(pale.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), cv2.MORPH_OPEN, np.ones((max(3, int(height * FALL_RUN)), 1), np.uint8))
    return np.dstack([water.astype(np.float32), wind * (water == 0), cv2.erode(sky.astype(np.uint8), np.ones((SHORE, SHORE), np.uint8)).astype(np.float32), cv2.erode(fall, np.ones((SHORE, 1), np.uint8)).astype(np.float32)])


def near_layer(picture):
    """What grows in the near layer stands in the wind: its foot holds, its top moves, its trunk, brown and dark, does not. A thing counts as
    grown if enough of it is green; a fence, a fountain, a rock stand. A small colourful thing (a flower head, the tip of a blade whose foot
    the far layer has) goes along as a whole, or it would be sheared."""
    solid = picture[..., 3] > 127
    colour = hsv(np.ascontiguousarray(picture[..., :3]))
    trunk = between(colour[..., 0], 0, 48) & (colour[..., 2] < 0.55) & (colour[..., 1] > 0.15)
    green = between(colour[..., 0], *PLANT_HUES) & (colour[..., 1] > PLANT_SAT)
    count, labels, sizes, _ = cv2.connectedComponentsWithStats(solid.astype(np.uint8), connectivity=8)
    wind = np.zeros(solid.shape, np.float32)
    rows = np.arange(solid.shape[0], dtype=np.float32)[:, None]
    for one in range(1, count):
        left, top, wide, tall, area = sizes[one]
        if area < 6: continue
        inside = labels == one
        small = max(tall, wide) < SMALL * solid.shape[0]
        if green[inside].mean() < GROWN and not (small and (colour[..., 1][inside].mean() > BLOOM[0] or colour[..., 2][inside].mean() > BLOOM[1])): continue
        up = np.clip((top + tall - rows) / max(tall, 4), 0, 1) ** 1.3
        wind = np.where(inside, WHOLE + (1 - WHOLE) * up if small else up, wind)
    return np.dstack([np.zeros_like(wind), wind * ~trunk, np.zeros_like(wind), np.zeros_like(wind)])


def view_far(picture, numbers):
    """The far layer of a place seen from a hill, of which there is no picture of the faces: the sky is what its relief has farthest, a net's
    piece away from every roof and ridge. Its river is blue and, by day, unlike the land in colour; in the evening all is blue, and the river
    is where the light still lies on it: only there it glitters."""
    height, width = picture.shape[:2]
    near = np.frombuffer(base64.b64decode(numbers['behind']), np.uint8).reshape(numbers['rows'] + 1, numbers['columns'] + 1)
    far = cv2.resize((near <= near.min() + 1).astype(np.uint8), (width, height), interpolation=cv2.INTER_NEAREST)
    piece = 2 * int(np.ceil(width / numbers['columns'])) + 1
    sky = cv2.erode(far, np.ones((piece, piece), np.uint8))
    colour = hsv(picture)
    land = (np.arange(height)[:, None] / height > numbers['horizon']) & (far == 0)
    hue, light = np.median(colour[..., 0][land]), np.median(colour[..., 2][land])
    blue = between(colour[..., 0], *RIVER_HUES) & (colour[..., 1] > RIVER_SAT) & land & ((np.abs(colour[..., 0] - hue) > RIVER_UNLIKE[0]) | (colour[..., 2] > RIVER_UNLIKE[1] * light))
    count, labels, sizes, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(blue.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), connectivity=8)
    river = np.isin(labels, [one for one in range(1, count) if sizes[one][4] > RIVER_LEAST * height * width]).astype(np.uint8)
    none = np.zeros((height, width), np.float32)
    return np.dstack([cv2.erode(river, np.ones((SHORE, SHORE), np.uint8)).astype(np.float32), none, np.maximum(sky, UNSHADED).astype(np.float32), none])


def land_water(picture, numbers, land, falls):
    """A place of the adventure, seen from above: its water is what lies level in its relief and is blue in the painting, with the foam on
    it. Water falls where somebody has seen it do so (falls: boxes of FALLS), in all of the box that is blue or white and light.
    picture: as large as the picture that is made."""
    height, width = picture.shape[:2]
    packed = np.frombuffer(base64.b64decode(numbers['far']), np.uint8).astype(np.float32)
    far = ((packed[0::2] + 256 * packed[1::2]) / numbers['scale']).reshape(numbers['rows'] + 1, numbers['columns'] + 1)
    row, column = np.mgrid[0:numbers['rows'] + 1, 0:numbers['columns'] + 1]
    across, upward = (column / numbers['columns'] - 0.5) * land['unit'][0], (0.5 - row / numbers['rows']) * land['unit'][1]
    spots = np.dstack([across * far / land['away'], upward * far / land['away'], land['away'] - far])  # as placeOf() in src/kit/net.js
    high = cv2.resize((spots @ np.array(land['up'], np.float32)).astype(np.float32), (width, height), interpolation=cv2.INTER_LINEAR)
    away = cv2.resize(far, (width, height), interpolation=cv2.INTER_LINEAR)
    down, aside = np.gradient(high)
    steep = cv2.blur(np.hypot(down, aside), (3, 3)) * width * land['away'] / (land['unit'][0] * away)  # a dot is so many metres wide there
    sky = cv2.resize(far, (width, height), interpolation=cv2.INTER_NEAREST) >= far.max() - 1e-3
    colour = hsv(picture)
    blue = (between(colour[..., 0], *SEA_HUES) & (colour[..., 1] > SEA_SAT)).astype(np.uint8)
    foam = (colour[..., 1] < SEA_FOAM[0]) & (colour[..., 2] > SEA_FOAM[1])
    level = ((steep < LEVEL_LAND) & ~sky & ((blue > 0) | foam)).astype(np.uint8) & cv2.dilate(blue, np.ones((7, 7), np.uint8))
    count, labels, sizes, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(level, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), connectivity=8)
    water = np.isin(labels, [one for one in range(1, count) if sizes[one][4] > SEA_LEAST * height * width and blue[labels == one].mean() > 0.5]).astype(np.uint8)
    seen = np.zeros((height, width), np.float32)
    for left, top, right, bottom in falls: seen[round(top * height):round(bottom * height), round(left * width):round(right * width)] = 1
    blue = between(colour[..., 0], *SEA_HUES) & (colour[..., 1] > FALL_LAND[0]) & (colour[..., 2] > FALL_LAND[1])
    fall = cv2.blur(seen, (SHORE, SHORE)) * (blue | ((colour[..., 1] < FALL_WHITE[0]) & (colour[..., 2] > FALL_WHITE[1])))
    none = np.zeros((height, width), np.float32)
    return np.dstack([cv2.erode(water, np.ones((SHORE, SHORE), np.uint8)) * (1 - seen), none, none, fall])


def view_near(picture):
    """The near layer of such a place is the ground one stands on: its blades sway, the hill under them does not."""
    solid = picture[..., 3] > 127
    thin = upright(cv2.cvtColor(np.ascontiguousarray(picture[..., :3]), cv2.COLOR_RGB2GRAY).astype(np.float32)) * solid
    none = np.zeros(solid.shape, np.float32)
    return np.dstack([none, above_foot(thin > 0.25, max(2, BLADE * solid.shape[0])) * np.clip(thin * 1.6, 0, 1), none, none])


def look(folder, name, picture, mask):
    """The mask over its painting: water blue, wind red, sky white, falling water pink."""
    base = picture[..., :3].astype(np.float32) * (picture[..., 3:4] / 255 if picture.shape[2] == 4 else 1)
    big = cv2.resize(mask, (picture.shape[1], picture.shape[0]), interpolation=cv2.INTER_LINEAR)
    for channel, tint in ((0, (40, 90, 255)), (1, (255, 40, 40)), (2, (255, 255, 255)), (3, (255, 0, 255))):
        much = big[..., channel:channel + 1] * 0.6
        base = base * (1 - much) + np.array(tint, np.float32) * much
    Image.fromarray(base.clip(0, 255).astype(np.uint8)).save(folder / f'{name}-look.jpg', quality=85)


def write(name, mask, wanted, picture, folder):
    """mask: water, wind, sky, fall, as large as the picture that is made. wanted: it is written, else only looked at."""
    made, moves = DEEP / f'{name}-living.webp', mask.reshape(-1, 4).mean(0)
    stored = np.dstack([mask[..., 0] + mask[..., 3], mask[..., 1] * (1 - mask[..., 3]), mask[..., 2] + mask[..., 3]])  # what falls is water and sky at once: a picture has three colours
    if wanted and moves.max() >= LEAST: Image.fromarray((np.round(stored.clip(0, 1) * (STEPS - 1)) * (255 / (STEPS - 1))).astype(np.uint8)).save(made, lossless=True, method=6)
    elif wanted: made.unlink(missing_ok=True)  # nothing moves in it any more
    print(name, mask.shape[1], 'x', mask.shape[0], 'water %.3f wind %.3f sky %.3f fall %.3f' % tuple(moves), f'{made.stat().st_size} bytes' if made.exists() else 'not written')
    if folder: look(folder, name, picture, mask)


def main():
    arguments = sys.argv[1:]
    folder = Path(arguments[arguments.index('--look') + 1]) if '--look' in arguments else None
    asked = [one for n, one in enumerate(arguments) if not one.startswith('--') and (n == 0 or arguments[n - 1] != '--look')] or [*PLACES, *(f'place-{land}' for land in LANDS)]
    lands = {found.group(1): json.loads(found.group(2)) for found in re.finditer(r"^\s*'([\w-]+)': (\{.*\}),?\s*$", LANDSCAPES.read_text(encoding='utf-8'), re.M)}
    for place in asked:
        numbers = json.loads((DEEP / f'{place}.json').read_text())
        if place.startswith('place-'):
            picture = np.asarray(Image.open(DEEP / f'{place}.webp').convert('RGB'))
            small = cv2.resize(picture, (picture.shape[1] // SMALLER, picture.shape[0] // SMALLER), interpolation=cv2.INTER_AREA)
            write(place, cv2.GaussianBlur(land_water(small, numbers, lands[place[6:]], FALLS.get(place[6:], [])), (0, 0), 0.5), place[6:] in LANDS, picture, folder)
            continue
        for layer in ('behind', 'near'):
            file = DEEP / f'{place}-{layer}.webp'
            if not file.exists(): continue
            picture = np.asarray(Image.open(file).convert('RGBA'))
            half = picture[::2, ::2]  # as large as the picture of the faces
            if place in VIEWS:
                mask = view_far(np.ascontiguousarray(half[..., :3]), numbers) if layer == 'behind' else view_near(half)
            elif layer == 'behind':
                shape = np.asarray(Image.open(DEEP / f'{place}-behind-shape.webp').convert('RGB').resize((half.shape[1], half.shape[0])))
                mask = far_layer(np.ascontiguousarray(half[..., :3]), shape, numbers['horizon'], next((word for word in PLACES.get(place, 'leaves').split() if word in ROUGH), None), 'above' in PLACES.get(place, '').split())
            else:
                mask = near_layer(half)
            mask = cv2.resize(cv2.GaussianBlur(mask, (0, 0), 1.0), (picture.shape[1] // SMALLER, picture.shape[0] // SMALLER), interpolation=cv2.INTER_AREA)
            if place in PLACES: mask = mask * np.array([name in PLACES[place].split() and not (layer == 'near' and place in STANDS) for name in CHANNELS], np.float32)
            write(f'{place}-{layer}', mask, place in PLACES, picture, folder)
    have = {place: [layer for layer in ('behind', 'near') if (DEEP / f'{place}-{layer}-living.webp').exists()] for place in PLACES}
    rows = ''.join(f"    '{place}': {json.dumps(layers)},\n" for place, layers in have.items() if layers).replace('"', "'")
    DATA.write_text('// The painted places in which something moves, and in which of their layers: there is a small picture of what does (red water, green what the wind\n'
                    '// moves, blue sky) at public/art/deep/<place>-<layer>-living.webp. Written by scripts/living-places.py.\n'
                    f'export const LIVING = {{\n{rows}}};\n'
                    '// The places of the adventure whose one painting has such a picture: public/art/deep/place-<id>-living.webp.\n'
                    f'export const LIVING_LANDS = {json.dumps([land for land in LANDS if (DEEP / f"place-{land}-living.webp").exists()])};\n'.replace('"', "'"), encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
