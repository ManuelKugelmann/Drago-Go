"""Every part of the main cavern's wall gets the plants and the light of the cavern that opens there: the painting (public/art/deep/home.webp) is painted over
in pieces by the local image model, and only plants, stains and light change: rock, ledges, steps and openings stay where the relief and the ways know them.

  python scripts/plant-hollow.py cut <folder> [zone,zone] [seeds]    the pieces and the jobs for devlog/tools/depth/klein.py -> <folder>/hollow-plants.json
  python scripts/plant-hollow.py join <folder> <to.png> [zone=seed,...]  the painted pieces laid back into the painting; with --out: written as home.webp

Afterwards: spill-sills.py, lay-floors.py, light-heaps.py, glimpse.py, shape-hollow.py. From the painting as it was before (git show 6f7855ef2:public/art/deep/home.webp), never from its own result: --from <home.webp>
"""
import json, os, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image

ROOT = Path(__file__).parent.parent
HOME = ROOT / 'public' / 'art' / 'deep' / 'home.webp'
FADE = 150          # px of the painting in which a piece grows out of its neighbours
SIDES = 60, 170     # px at both sides that stay as they are, and in which the change begins: the wings go on there
QUIET = 24          # px over which the pull of a painted piece back to its place is smoothed
# left, top, right, bottom in px of the painting (2400 x 2400); what grows there and which light falls
ZONES = {
    'ice': ((300, 0, 1260, 704), "Around the large opening at the top the rock is cold: fine hoar frost lies on the edges of the stones and of the ledge, a few short clear icicles hang from the opening's rim, the moss there is replaced by silver-grey lichen, small frosted ferns and low cushions of tiny white star flowers. The light near the opening is cool and pale; the air is perfectly clear, without mist, haze or smoke. On the far left the warm shaft of sunlight stays."),
    'sun': ((0, 480, 960, 1136), "This part lies in the warm shaft of sunlight: on the ledges and in the cracks grow meadow plants in full light, tall thin grasses, white daisies, yellow buttercups, small blue bellflowers and a climbing plant with pale pink blossoms. The sunlit rock is warm honey yellow, the hollows beside it lie in clear blue shade."),
    'mountain': ((1240, 0, 2400, 1104), "High alpine plants grow here, few of them, with much bare grey limestone between: three or four small tufts of dusty pink heather, cushions of small white saxifrage, low dark green dwarf pine twigs, short dry alpine grass, patches of ochre and pale green lichen on the rock. The light is quiet, clear and slightly cool, neutral daylight, not violet; the rock stays grey and beige. The tree keeps its fresh green leaves and its light trunk exactly as it is."),
    'forest': ((0, 1040, 912, 1808), "A dense shady piece of forest floor and forest edge grows here: many large dark green ferns, broad hart's tongue leaves, ivy, thick dark moss, brown and red mushrooms, foxgloves and wood anemones. The light is a soft green half-light, not dark: the rock keeps its brightness and only takes on a green tinge; three or four irregular patches of warm sunlight lie on the ledge and the stones."),
    'middle': ((816, 656, 1536, 1904), "Small dainty plants grow here: tufts of fine grass, wild strawberries with a few red berries and white blossoms, forget-me-nots, maidenhair fern in the cracks, clover on the ledges. Warm soft lamplight lies on the ledges and on the edges of the openings, the stairway on the left lies in cool blue shade."),
    'water': ((1392, 1040, 2400, 1808), "Everything is wet here: thin clear trickles run down the rock and drip from the ledge, the stone is darker and shines a little, with green-blue algae; there grow lush water plants, long hanging leaves, horsetail, marsh marigolds with yellow blossoms, round pennywort leaves. A moving turquoise reflection of water lies on the rock around the opening."),
    'fire': ((0, 1616, 912, 2400), "Around the wide opening at the bottom the rock is dark, dry and warm, with soot at the rim, thin cracks that glow orange deep inside, rust-red and ochre dry moss, dry reddish grasses, small orange cup mushrooms and black pebbles. A warm orange-red glow comes out of the opening and lies on the ledge before it and on the edges of the stones; farther away it is dim and cool."),
    'pantry': ((800, 1664, 1504, 2400), "Kitchen herbs grow here in the cracks and on the ledge: thyme, sage with grey-green leaves, chives with purple flower heads, parsley, a few pale mushrooms and a hanging bean plant. Cosy warm light, like that of a hearth, falls out of the opening on the ledge; below it lies in soft dark shade in which a few small mushrooms glow faintly blue-green."),
    'desert': ((1392, 1696, 2400, 2400), "It is dry and sunny here: fine golden sand lies on the ledge and has trickled down in the cracks, there grow round succulents, small cacti with pink blossoms, aloe, thorny little shrubs and tufts of straw-coloured grass, and almost no moss. Warm late golden light comes out of the opening and lies on the sand and the edges of the rock."),
}
PROMPT = ("Change the vegetation and the light in this hand-painted anime background of a rock cavern. {} These are new plants of clearly different kinds, sizes and leaf shapes, they take the place of the yellow-green moss and stand in natural uneven groups, with bare rock between them. The rock itself stays exactly the same: every stone, crack, ledge, stair, "
          "hanging root, lantern and opening keeps its place, size and outline. The dark openings stay empty and plain black. The flat top of every ledge stays free to walk on, plants stand only at its edges and in cracks. "
          "Hand-painted with visible gouache brush strokes, natural muted colours, not candy coloured, crisp details, thin soft contours, no black outlines, no animals, no people, no text.")

def load(path):
    whole = np.array(Image.open(path).convert('RGBA'))
    dark = whole[..., :3].astype(np.float32) * (whole[..., 3:] / 255.)  # the openings are black, as the model knows them
    return dark, whole[..., 3]

def ramp(n, first, last):
    i, t = np.arange(n) + .5, np.ones(n)
    if not first: t = np.minimum(t, i / FADE)
    if not last: t = np.minimum(t, (n - i) / FADE)
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)

def back_in_place(new, old):
    """What the model has pushed aside by a few px goes back to where it was: the two are matched by their edges, smoothly."""
    grey = lambda p: cv2.cvtColor(np.clip(p, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
    even = cv2.createCLAHE(3., (8, 8)).apply
    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(even(grey(old)), even(grey(new)), None)
    flow = np.clip(cv2.GaussianBlur(cv2.medianBlur(flow, 5), (0, 0), QUIET), -14, 14)
    y, x = np.mgrid[:old.shape[0], :old.shape[1]].astype(np.float32)
    return cv2.remap(new, x + flow[..., 0], y + flow[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), float(np.abs(flow).mean())

args = [a for a in sys.argv[1:] if not a.startswith('--')]
source = Path(sys.argv[sys.argv.index('--from') + 1]) if '--from' in sys.argv else HOME
if '--from' in sys.argv: args.remove(str(sys.argv[sys.argv.index('--from') + 1]))
what, folder = args[0], Path(args[1])
picture, alpha = load(source)
if what == 'cut':
    names, seeds = args[2].split(',') if len(args) > 2 else list(ZONES), [int(s) for s in (args[3] if len(args) > 3 else '5').split(',')]
    jobs = []
    for name in names:
        (l, t, r, b), grows = ZONES[name]
        piece = folder / f'hollow-plants-{name}-in.png'
        Image.fromarray(picture[t:b, l:r].astype(np.uint8)).save(piece)
        by = min(1.3, (1.35e6 / ((r - l) * (b - t))) ** .5); size = [round(n * by / 16) * 16 for n in (r - l, b - t)]
        jobs += [dict(out=(folder / f'hollow-plants-{name}-{seed}.png').as_posix(), prompt=PROMPT.format(grows), images=[piece.as_posix()], seed=seed, width=size[0], height=size[1]) for seed in seeds]
    (folder / 'hollow-plants.json').write_text(json.dumps(jobs, indent=1), encoding='utf8'); print(len(jobs), 'jobs')
else:
    chosen = dict(pair.split('=') for pair in args[3].split(',')) if len(args) > 3 else {}
    H, W = alpha.shape; total, share = np.zeros((H, W, 3), np.float32), np.zeros((H, W, 1), np.float32)
    for name, ((l, t, r, b), _) in ZONES.items():
        painted = folder / f"hollow-plants-{name}-{chosen.get(name, '5')}.png"
        if chosen.get(name) == '0' or not painted.exists(): print(name, 'stays as it was'); continue
        new = cv2.resize(np.array(Image.open(painted).convert('RGB')).astype(np.float32), (r - l, b - t), interpolation=cv2.INTER_AREA)
        new, moved = back_in_place(new, picture[t:b, l:r]); print(name, f'moved {moved:.1f} px')
        m = np.outer(ramp(b - t, t == 0, b == H), ramp(r - l, l == 0, r == W)).astype(np.float32)[..., None]
        total[t:b, l:r] += new * m; share[t:b, l:r] += m
    x = np.minimum(np.arange(W), W - 1 - np.arange(W)); side = np.clip((x - SIDES[0]) / (SIDES[1] - SIDES[0]), 0, 1)
    much = np.minimum(share, 1) * (side * side * (3 - 2 * side))[None, :, None]
    result = np.clip(picture * (1 - much) + total / np.maximum(share, 1e-6) * much, 0, 255)
    # at the rim of an opening the black of the opening is mixed into the painting: there the colour comes from the rock beside it
    solid = cv2.erode((alpha > 250).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    near = cv2.GaussianBlur(solid, (0, 0), 3)[..., None]; filled = cv2.GaussianBlur(result.astype(np.float32) * solid[..., None], (0, 0), 3) / np.maximum(near, 1e-3)
    result = np.where(solid[..., None] > 0, result, np.where(near > .02, filled, result))
    done = Image.fromarray(np.dstack([result, alpha]).astype(np.uint8), 'RGBA'); done.save(args[2])
    if '--out' in sys.argv: done.save(HOME, quality=86, method=6); print(HOME.name, HOME.stat().st_size // 1024, 'KB')
