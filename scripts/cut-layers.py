# Makes the parallax layers of the garden and the dragons' home from painted plates: python -I scripts/cut-layers.py <plates> <public/art> <old garden.webp> [garden|home]
# Run by hand; needs Pillow. The plates are FLUX.2 klein 4B pictures (seed 7, png) with a flat magenta ground where
# another layer shows through; <plates> holds them under the names below. Lines tell near from far: none in the sky,
# thin ones on trees, wall and rock, strong ones on the plants in front.
#   garden-lawn 21:9 2 MP, from the old garden picture: the same lawn and wall, plain magenta above the wall, no plants in front
#   garden-sky 21:9 2 MP: light blue sky, soft clouds without outlines, hazy hills fading into mist at the bottom
#   garden-trees 21:9 2 MP: a row of big old garden trees on magenta, trunks on one line
#   garden-front 21:9 2 MP: clumps of tall garden plants side by side on magenta, deep greens, clear dark outlines
#   base-wall-2 3:2: the back wall of a wide cosy cave, warm glow in the middle, sandy floor in the lowest fifth
#                    (a second run took the lantern out of the first picture)
#   base-arch 3:2: a natural rock arch with stalactites and columns, its whole middle magenta
#   base-rock 1:1: rounded brown boulders fitted together, a little moss
#   base-hang 3:2 2 MP: hanging vines, moss and roots side by side on magenta
#   base-far 3:2 2 MP: small floating islands and soft clouds without outlines on magenta
# <old garden.webp>: the picture the garden had before; its colours are the measure for the new lawn (last in the repo at e57baa8, public/art/garden.webp)
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageStat

PLATES, OUT, OLD_GARDEN = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
SCENE = (1800, 640)  # the garden, in scene units


def key_colour(im):
    found = [p for p in im.resize((160, 90), Image.NEAREST).get_flattened_data() if p[0] - p[1] > 110 and p[2] - p[1] > 60]
    return tuple(sorted(p[i] for p in found)[len(found) // 2] for i in range(3))


def keyed(im):
    """Magenta becomes see-through; the edge pixels lose their share of it."""
    im = im.convert('RGB')
    k = key_colour(im)
    out = []
    for r, g, b in im.get_flattened_data():
        m = min(r - g, (b - g) * (k[0] - k[1]) / max(1, k[2] - k[1])) / max(1, k[0] - k[1])
        a = 1 - max(0, min(1, (m - 0.12) / 0.62)) if m > 0.12 else 1
        if a <= 0.03:
            out.append((0, 0, 0, 0))
            continue
        if a < 1:
            r, g, b = [max(0, min(255, round((v - (1 - a) * c) / a))) for v, c in zip((r, g, b), k)]
            r, b = min(r, g + 42), min(b, g + 12)
        out.append((r, g, b, round(a * 255)))
    cut = Image.new('RGBA', im.size)
    cut.putdata(out)
    return cut


def pieces(cut, box=None, gap=8, least=60):
    """The things on a sheet that stand apart from left to right, each cut to its size."""
    cut = cut.crop(box) if box else cut
    solid = cut.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    columns = [solid.crop((x, 0, x + 1, cut.height)).getbbox() is not None for x in range(cut.width)]
    found, start, empty = [], None, 0
    for x, full in enumerate(columns + [False] * (gap + 1)):
        if full:
            start, empty = (x if start is None else start), 0
        elif start is not None:
            empty += 1
            if empty > gap:
                if x - empty - start > least:
                    part = cut.crop((start, 0, x - empty + 1, cut.height))
                    found.append(part.crop(part.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()))
                start, empty = None, 0
    return found


def alone(plant):
    """Only what hangs together with the foot of the plant: no stray blades of its neighbours, no specks."""
    near = plant.getchannel('A').point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(9))
    foot = next((plant.width // 2 + d, plant.height - 6) for d in range(plant.width // 2) if near.getpixel((plant.width // 2 + d, plant.height - 6)))
    ImageDraw.floodfill(near, foot, 128)
    plant.putalpha(ImageChops.multiply(plant.getchannel('A'), near.point(lambda v: 255 if v == 128 else 0)))
    return plant.crop(plant.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())


def fit(im, width=None, height=None):
    scale = width / im.width if width else height / im.height
    return im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)


def save(im, name, quality=82):
    path = OUT / f'{name}.webp'
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, quality=quality, method=6, alpha_quality=90)
    print(f'{name}: {im.size[0]}x{im.size[1]}, {path.stat().st_size // 1024} kB')


def plate(name):
    return Image.open(PLATES / f'{name}.png')


def old_colours(new, old):
    """The repainted lawn keeps its drawing and takes brightness and soft colour from the old picture."""
    y, cb, cr = new.convert('RGB').convert('YCbCr').split()
    oy, ocb, ocr = old.convert('YCbCr').resize(new.size, Image.LANCZOS).split()
    low = (0, round(new.height * 0.45), new.width, new.height)
    mean, target = ImageStat.Stat(y.crop(low)), ImageStat.Stat(oy.crop(low))
    k = 1 + (target.stddev[0] / mean.stddev[0] - 1) * 0.7
    y = y.point(lambda v: max(0, min(255, int((v - mean.mean[0]) * k + target.mean[0]))))
    soft = lambda c: c.filter(ImageFilter.GaussianBlur(26))
    colour = Image.merge('YCbCr', (y, Image.blend(cb, soft(ocb), 0.8), Image.blend(cr, soft(ocr), 0.8))).convert('RGB')
    colour.putalpha(new.getchannel('A'))
    return colour


def seamless(im, over):
    """The picture overlaps itself from left to right, and the cut runs where both copies differ least."""
    w, h = im.size
    a, b = im.crop((w - over, 0, w, h)), im.crop((0, 0, over, h))
    blur = ImageFilter.GaussianBlur(1.5)
    differs = ImageChops.difference(a.filter(blur), b.filter(blur)).convert('L').load()
    cost = [[differs[x, 0] for x in range(over)]]
    for y in range(1, h):
        above = cost[-1]
        cost.append([differs[x, y] ** 1.5 + min(above[max(0, x - 1):x + 2]) for x in range(over)])
    path = [min(range(6, over - 6), key=lambda x: cost[-1][x])]
    for y in range(h - 2, -1, -1):
        path.append(min(range(max(6, path[-1] - 1), min(over - 7, path[-1] + 1) + 1), key=lambda x: cost[y][x]))
    mask = Image.new('L', (over, h), 0)
    draw = ImageDraw.Draw(mask)
    for y, x in enumerate(reversed(path)):
        draw.line((x, y, over, y), fill=255)
    out = Image.new('RGB', (w - over, h))
    out.paste(im.crop((over, 0, w - over, h)), (0, 0))
    out.paste(Image.composite(b, a, mask.filter(ImageFilter.GaussianBlur(1.6))), (w - 2 * over, 0))
    return out


def garden():
    lawn = old_colours(keyed(plate('garden-lawn')), Image.open(OLD_GARDEN).convert('RGB'))
    high = round(lawn.width * SCENE[1] / SCENE[0])
    top = (lawn.height - high) // 2
    save(fit(lawn.crop((0, top, lawn.width, top + high)), width=2160), 'garden/lawn', 80)
    sky = plate('garden-sky').convert('RGB')
    save(fit(sky, width=1280), 'garden/sky', 80)
    trees = keyed(plate('garden-trees'))
    for box in ((0, 0, 110, 300), (0, 0, 190, 190), (0, 0, 340, 140)):  # a stray glow in the corner, beside the first crown
        trees.paste((0, 0, 0, 0), box)
    row = trees.crop(trees.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    row = alone(row.crop((0, 0, row.width, row.height - 12)))
    near = Image.new('RGBA', (row.width + 380, row.height))
    near.paste(row, (190, 0))
    calm = Image.blend(near.convert('RGB'), Image.new('RGB', near.size, (150, 190, 180)), 0.2)  # they stand behind the wall: calmer than what is in front
    calm.putalpha(near.getchannel('A'))
    save(fit(calm, height=520), 'garden/trees')
    # the far row: the same trees seen the other way round, small, in the haze and without lines
    far = row.transpose(Image.FLIP_LEFT_RIGHT).resize((round(row.width * 0.36), round(row.height * 0.36)), Image.LANCZOS)
    alpha = far.getchannel('A').filter(ImageFilter.GaussianBlur(1.2))
    haze = Image.blend(far.convert('RGB').filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1)), Image.new('RGB', far.size, (164, 205, 205)), 0.52)
    haze.putalpha(alpha)
    wide = Image.new('RGBA', (far.width + 60, far.height))
    wide.paste(haze, (30, 0))
    save(wide, 'garden/trees-far')
    front = keyed(plate('garden-front'))
    cuts = [round(front.width * share) for share in (0, 0.252, 0.47, 0.726, 1)]  # the clumps nearly touch: told apart by hand
    for index, (left, right) in enumerate(zip(cuts, cuts[1:]), 1):
        plant = front.crop((left, 0, right, front.height))
        plant = alone(plant.crop(plant.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()))
        save(fit(ImageEnhance.Brightness(plant).enhance(1.12), height=420), f'garden/plant-{index}')


def home():
    wall = plate('base-wall-2').convert('RGB')
    wall = fit(wall.crop((0, round(wall.height * 0.15), wall.width, wall.height)), width=900)
    save(wall, 'base-cavern')
    closed = ImageEnhance.Color(ImageEnhance.Brightness(wall).enhance(0.3)).enhance(0.45)
    save(closed, 'base-cavern-closed')
    arch = keyed(plate('base-arch'))
    floor = round(arch.height * 0.862)  # a thin line the painter drew across the opening
    arch.paste((0, 0, 0, 0), (round(arch.width * 0.25), floor - 8, round(arch.width * 0.782), floor + 8))
    save(fit(arch, width=900), 'base/arch')
    rock = seamless(plate('base-rock').convert('RGB').resize((820, 820), Image.LANCZOS), 250)
    rock = seamless(rock.rotate(90, expand=True), 250).rotate(-90, expand=True)
    calm = Image.blend(rock, rock.filter(ImageFilter.GaussianBlur(60)), 0.28)
    save(ImageEnhance.Brightness(calm).enhance(0.92), 'base-rock', 80)
    for index, plant in enumerate(pieces(keyed(plate('base-hang')), gap=4, least=80), 1):
        save(fit(plant, height=min(420, plant.height)), f'base/hang-{index}')
    far = keyed(plate('base-far'))
    half = round(far.height * 0.5)
    for index, islet in enumerate(pieces(far, (0, 0, far.width, half))[:2], 1):
        hazy = Image.blend(islet.convert('RGB'), Image.new('RGB', islet.size, (178, 214, 232)), 0.42)
        hazy.putalpha(islet.getchannel('A'))
        save(fit(hazy, width=260), f'base/islet-{index}')
    for index, cloud in enumerate(pieces(far, (0, half, far.width, far.height))[:2], 1):
        r, g, b, a = cloud.split()
        grey = Image.merge('RGB', (r, g, b)).convert('L')
        cool = Image.merge('RGB', (grey.point(lambda v: min(255, int(v * 0.985))), grey.point(lambda v: min(255, int(v * 1.0) + 2)), grey.point(lambda v: min(255, int(v * 0.5 + 132)))))
        cool.putalpha(a.filter(ImageFilter.GaussianBlur(3)).point(lambda v: max(0, min(255, int((v - 60) * 1.31)))))
        save(fit(cool, width=420), f'base/cloud-{index}')


for part in sys.argv[4:] or ['garden', 'home']:
    {'garden': garden, 'home': home}[part]()
