# Run by hand after a repaint in gen-art.mjs (entries with REPAINT): python scripts/match-colours.py <old> <new> <out> [far_from far_to]
# Needs Pillow. The repaint keeps its drawing and takes its colours from the old picture:
# brightness matched in mean and spread, colour taken mostly from the old picture's soft colour layer.
# With far_from and far_to (parts of the height, e.g. 0.36 0.50) the old, line-free picture shows through above far_from and
# fades out by far_to: sky, clouds and far hills carry no lines, near things keep theirs.
import sys
from PIL import Image, ImageStat, ImageFilter
old = Image.open(sys.argv[1]).convert('YCbCr'); new = Image.open(sys.argv[2]).convert('YCbCr').resize(old.size, Image.LANCZOS)
oy, ocb, ocr = old.split(); ny, ncb, ncr = new.split()
so, sn = ImageStat.Stat(oy), ImageStat.Stat(ny)
k = 1 + (so.stddev[0] / max(1e-6, sn.stddev[0]) - 1) * .85
y = ny.point(lambda v: max(0, min(255, int((v - sn.mean[0]) * k + so.mean[0]))))
soft = lambda c: c.filter(ImageFilter.GaussianBlur(10))
cb = Image.blend(ncb, soft(ocb), .75); cr = Image.blend(ncr, soft(ocr), .75)
out = Image.merge('YCbCr', (y, cb, cr)).convert('RGB')
if len(sys.argv) > 5:
    a, b = float(sys.argv[4]), float(sys.argv[5]); w, h = out.size
    ramp = Image.new('L', (1, h)); ramp.putdata([int(255 * max(0, min(1, (b - row / h) / (b - a)))) for row in range(h)])
    out = Image.composite(old.convert('RGB'), out, ramp.resize((w, h)))
out.save(sys.argv[3], quality=84, method=6)
