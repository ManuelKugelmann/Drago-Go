"""The beach a treasure map lies on, seen from straight above as the map is: public/art/ground-beach.webp.
python scripts/beach-ground.py rough <folder>          -> <folder>/rough.png and jobs.json: sand, shallow water and what lies about, put together from painted pieces we have
python scripts/beach-ground.py out <folder> <seed>     the picture an image model (FLUX.2 klein 4B, Apache 2.0, on our own computer) painted over it, in calm colours
The middle stays plain sand: there lies the map."""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
W, H = 768, 1344
load = lambda name, size=None: np.asarray((lambda im: im.resize(size, Image.LANCZOS) if size else im)(Image.open(ART / f'{name}.webp').convert('RGBA'))).astype(np.float32) / 255
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s)
PROMPT = ('Paint this rough picture over as one finished hand-painted background painting in the style of a painterly Japanese animation film, seen from straight above, as a bird sees it: a quiet sandy beach. '
          'Everything stays exactly where it is, in the same size: pale sand with soft low ripples and a few small footprints, shallow clear turquoise water with a thin line of white foam in the upper right corner, a dark wet edge beside it, '
          'grey pebbles and mossy stones, small shells, a dry branch and tufts of beach grass along the edges, seen from above. Thin dark contour lines round the stones and the grass, visible gouache brush strokes, natural muted colours, soft shadows to the lower right. '
          'The middle stays empty plain sand. No horizon, no sky, no people, no animals, no text, no frame.')


def rough(folder):
    rng = np.random.default_rng(5); y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    noise = lambda s: (lambda n: n / n.std())(blur(rng.normal(size=(H, W)), s))
    sand = np.tile(load('adventure/ground-island-low', (300, 300))[..., :3], (5, 3, 1))[:H, :W]; grain = sand @ np.float32((.3, .59, .11)); grain = grain / blur(grain, 50)
    picture = np.float32((.80, .71, .54)) * grain[..., None] ** .7; hills = noise(60) * .5 + noise(26) * .25
    light = np.gradient(blur(hills, 4)); picture *= (1 - 2.2 * (light[0] + light[1]))[..., None].clip(.8, 1.2)
    shore = (x - W * .50) * .55 + (H * .115 - y) + 16 * noise(40) + 5 * noise(12)  # > 0: water
    wet = np.clip((shore + 46) / 40, 0, 1)[..., None]; picture = picture * (1 - wet * .34)
    water = np.tile(load('adventure/ground-desert-water', (420, 420))[..., :3], (4, 2, 1))[:H, :W] * np.float32((.95, 1.02, 1.0)); deep = np.clip(shore / 170, 0, 1)[..., None]; sea = np.clip(shore / 5, 0, 1)[..., None]
    picture = picture * (1 - sea) + (picture * .35 + water * .65) * (1 - deep) * sea + water * deep * sea
    for at, wide in ((2, 5), (34, 3)): foam = np.exp(-((shore - at + 3 * noise(9)) / wide) ** 2)[..., None]; picture = picture * (1 - foam * .8) + foam * .8 * np.float32((.97, .97, .94))
    canvas = Image.fromarray((picture.clip(0, 1) * 255).astype(np.uint8)).convert('RGBA')

    def put(name, at, wide, turn=0, tone=1.0):
        im = Image.open(ART / f'{name}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im = im.resize((wide, round(wide * im.height / im.width)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True)
        a = np.asarray(im).astype(np.float32); a[..., :3] *= tone; im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); shade = Image.new('RGBA', canvas.size); dark = Image.new('RGBA', im.size, (52, 38, 30, 255)); dark.putalpha(im.getchannel('A').point(lambda v: v * 110 // 255))
        place = (round(at[0] * W - im.width / 2), round(at[1] * H - im.height / 2)); shade.paste(dark, (place[0] + 9, place[1] + 11), dark); canvas.alpha_composite(Image.fromarray(np.asarray(shade.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(5)))))
        whole = Image.new('RGBA', canvas.size); whole.paste(im, place, im); canvas.alpha_composite(whole)
    for name, at, wide, turn, tone in (('encounter/rock', (.02, .20), 150, 30, .95), ('encounter/rock', (.12, .245), 62, 100, .95), ('encounter/rock-sand', (.99, .47), 130, 60, .95), ('encounter/rock', (.97, .90), 210, -40, .95), ('encounter/rock', (.80, .965), 92, 160, .95),
                                       ('encounter/rock-sand', (.03, .93), 190, -20, .95), ('encounter/rock', (.21, .975), 70, 10, .95), ('things/stone-2', (.05, .62), 46, 0, 1), ('things/stone-4', (.95, .60), 40, 0, 1), ('things/stone-1', (.36, .955), 34, 0, 1), ('things/stone-5', (.62, .975), 38, 0, 1)): put(name, at, wide, turn, tone)
    for at, wide, turn in (((.03, .30), 120, 60), ((.02, .84), 150, 40), ((.98, .81), 150, -50), ((.30, .99), 120, 8), ((.96, .53), 90, -70)): put('encounter/grass', at, wide, turn, .9)
    canvas.convert('RGB').save(folder / 'rough.png')
    (folder / 'jobs.json').write_text(json.dumps([dict(out=(folder / f'out/{seed}.png').as_posix(), prompt=PROMPT, images=[(folder / 'rough.png').as_posix()], seed=seed, width=W, height=H) for seed in (1, 2, 3)], indent=1))


def out(folder, seed):
    picture = np.asarray(Image.open(folder / f'out/{seed}.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    grey = picture @ np.float32((.3, .59, .11)); picture = picture * .88 + grey[..., None] * .12  # calm: the map in the middle is what one looks at
    Image.fromarray((picture.clip(0, 1) * 255).round().astype(np.uint8)).save(ART / 'ground-beach.webp', quality=82, method=6); print((ART / 'ground-beach.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    folder = Path(sys.argv[2]).resolve(); (folder / 'out').mkdir(parents=True, exist_ok=True)
    rough(folder) if sys.argv[1] == 'rough' else out(folder, sys.argv[3])
