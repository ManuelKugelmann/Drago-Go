# Cuts a sheet of painted objects on white into single transparent sprites for public/art/sprites/.
# Run by hand: python scripts/cut-sprites.py <sheet.png> <outdir> <name,name,...> <size,size,...>
# Names go in reading order, "-" skips an object. Each sprite stands on the bottom edge, centred.
# The sheets came from Replicate, black-forest-labs/flux-2-klein-4b, 1:1, 2 megapixels, png, seed 7:
#   sheet 1: game asset sprite sheet, nine separate objects arranged in a tidy 3 by 3 grid with wide empty gaps between them, on a plain pure white background. Row one: a round leafy oak tree, a tall slim poplar tree, a broad leafy linden tree. Row two: a dark green fir tree, a small blue-green spruce tree, a cherry tree in full pink blossom. Row three: an apple tree with red apples, a round green bush full of red berries, a wooden signpost with two blank arrow boards. Each object seen from a slightly raised three-quarter view, standing upright, whole object visible with its trunk base, hand-painted anime storybook style, soft painterly brushwork, rich warm colours, light from the upper left, soft dark outline around each object, no ground, no cast shadows, no text, no writing, no frame, no characters
#   sheet 2: game asset sprite sheet, nine separate small objects arranged in a tidy 3 by 3 grid with wide empty gaps between them, on a plain pure white background. Row one: a low round berry bush without a trunk, dense green leaves full of red berries; a low round green bush without a trunk; a small patch of colourful meadow flowers. Row two: a tuft of tall green grass; a grey mossy boulder; a clump of reeds with brown cattails. Row three: a golden haystack; a small round stone well with a little wooden roof; a short piece of wooden fence. Each object seen from a slightly raised three-quarter view, standing upright, whole object visible, hand-painted anime storybook style, soft painterly brushwork, rich warm colours, light from the upper left, soft dark outline around each object, no ground, no cast shadows, no text, no writing, no frame, no characters
#   adventure sheet a (public/art/adventure/): game asset sprite sheet, nine separate objects arranged in a tidy 3 by 3 grid with wide empty gaps between them, on a plain pure white background. Row one: a group of three pointed grey-violet cave stalagmites; a cluster of glowing light blue crystals growing from a small rock; a cluster of glowing violet crystals growing from a small rock. Row two: a low round dark green cave bush full of glowing teal berries; the same low round dark green cave bush without any berries; a rough rock arch doorway blocked with dark rubble stones. Row three: the same rough rock arch doorway open, warm golden daylight inside and stone steps leading up; a closed wooden treasure chest with brass bands; the same wooden treasure chest open and empty with the lid up. Each object standing upright, whole object visible, foot at the bottom, hand-painted anime storybook style, soft painterly brushwork, rich colours, light from the upper left, soft dark outline in the object's own colour, no ground, no cast shadows, no text, no writing, no frame, no characters, no faces
#   adventure sheet b (public/art/adventure/): game asset sprite sheet, nine separate objects arranged in a tidy 3 by 3 grid with wide empty gaps between them, on a plain pure white background. Row one: a low closed wooden gate between two thick wooden posts; two thick wooden posts standing apart with nothing between them; a small grey stone altar with a wide blank smooth stone band across its front. Row two: one big crystal with three points coloured pink, light blue and yellow; a low round empty stone bowl bed with moss; a square piece of a wooden plank bridge seen straight from above, horizontal boards, filling its square. Row three: a snow-covered fir tree; a grey rock with a cap of snow; a small friendly pile of round boulders. Each object standing upright, whole object visible, foot at the bottom, hand-painted anime storybook style, soft painterly brushwork, rich colours, light from the upper left, soft dark outline in the object's own colour, no ground, no cast shadows, no text, no writing, no frame, no characters, no faces
#   adventure sheet t (public/art/adventure/): four separate square painted ground textures in a 2 by 2 grid with a white gap between them, each seen straight from above, flat even light, soft painterly brushwork, low detail, calm, no objects, no lines, no borders inside the squares. Top left: very dark blue-grey cave rock, colour #2b2a38. Top right: dark teal underground lake water with a few soft pale ripples, colour #2a7f95. Bottom left: warm grey-beige fine gravel, colour #9a927f. Bottom right: violet-grey smooth cave floor stone with soft mottling, colour #77718a. hand-painted anime background art, no text
# The adventure pictures were finished by hand after the cut: pairs made from one picture (bush without berries, open gate,
# closed exit, crystal in its bed), and the four ground textures cross-faded at the edges so they tile, toned towards the level colours.
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
sheet, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
sizes = [int(s) for s in sys.argv[4].split(',')]
im = Image.open(sheet).convert('RGB')
W, H = im.size
work = im.copy()
KEY = (255, 0, 255)
for x in range(0, W, 8):
    for y in (0, H - 1):
        if work.getpixel((x, y)) != KEY: ImageDraw.floodfill(work, (x, y), KEY, thresh=38)
for y in range(0, H, 8):
    for x in (0, W - 1):
        if work.getpixel((x, y)) != KEY: ImageDraw.floodfill(work, (x, y), KEY, thresh=38)
bg = Image.new('RGB', (W, H), KEY)
alpha = ImageChops.difference(work, bg).convert('L').point(lambda v: 255 if v else 0)
white = im.convert('L').point(lambda v: 0 if v > 250 else 255)  # white holes inside a crown
alpha = ImageChops.multiply(alpha, white)
alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
rgba = im.copy(); rgba.putalpha(alpha)
def bands(mask, axis):
    # runs of non-empty lines along one axis, short specks dropped
    w, h = mask.size
    line = mask.resize((1, h) if axis else (w, 1), Image.BOX).point(lambda v: 255 if v > 1 else 0)
    vals = list(line.tobytes()); runs = []; start = None
    for i, v in enumerate(vals + [0]):
        if v and start is None: start = i
        if not v and start is not None:
            if i - start > 40: runs.append((start, i))
            start = None
    return runs
solid = alpha.point(lambda v: 255 if v > 40 else 0)
boxes = []
for top, bottom in bands(solid, 1):
    for left, right in bands(solid.crop((0, top, W, bottom)), 0):
        boxes.append((left, top, right, bottom))
print(len(boxes), 'objects found')
for name, size, box in zip(names, sizes, boxes):
    if name == '-': continue
    cell = rgba.crop(box)
    cell = cell.crop(cell.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    cell.thumbnail((size, size), Image.LANCZOS)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    canvas.paste(cell, ((size - cell.width) // 2, size - cell.height))  # stands on the bottom edge
    canvas.save(f'{out}/{name}.webp', quality=88, method=6)
    print(name, cell.size, box)
