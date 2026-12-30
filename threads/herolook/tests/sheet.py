import sys
from PIL import Image
# sheet.py out.png cols cropw croph name1 name2 ...   (crop centred)
out, cols, cw, ch = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); names = sys.argv[5:]
ims = []
for n in names:
    im = Image.open('out/' + n + '.png').convert('RGB'); W, H = im.size
    ims.append(im.crop(((W - cw) // 2, (H - ch) // 2, (W + cw) // 2, (H + ch) // 2)))
rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * cw, rows * ch), 'white')
for i, im in enumerate(ims): sh.paste(im, ((i % cols) * cw, (i // cols) * ch))
sh.save(out)
