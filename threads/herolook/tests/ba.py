import sys
from PIL import Image, ImageDraw, ImageFont
def font(s):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        try: return ImageFont.truetype(p, s)
        except Exception: pass
    return ImageFont.load_default()
def sheet(out, names, cw, ch, title):
    n = len(names); pad = 56
    sh = Image.new('RGB', (n * cw, 2 * ch + 2 * pad), (24, 22, 30)); d = ImageDraw.Draw(sh)
    for r, tag in enumerate(['before', 'after']):
        y0 = r * (ch + pad); d.text((16, y0 + 12), ('BEFORE (build 97)' if r == 0 else 'AFTER') + '   ' + title, fill=(255, 255, 255), font=font(28))
        for i, nm in enumerate(names):
            im = Image.open('out/%s_%s.png' % (tag, nm)).convert('RGB'); W, H = im.size
            sh.paste(im.crop(((W - cw) // 2, (H - ch) // 2, (W + cw) // 2, (H + ch) // 2)), (i * cw, y0 + pad))
    sh.save(out)
P = '/mnt/project-files/high-claim/pending/'
sheet(P + 'herolook-before-after-standing.png', ['stand_front', 'stand_back', 'stand_side', 'face', 'boots'], 500, 680, 'standing, face, boots')
sheet(P + 'herolook-before-after-running.png', ['run0', 'run2', 'run4', 'jump0', 'jump2', 'land1', 'land3'], 380, 600, 'running, take-off, landing')
sheet(P + 'herolook-before-after-gliding.png', ['glide_game', 'glide_back', 'glide_side', 'dive_side'], 640, 600, 'gliding and diving (wings, dive and banking unchanged)')
sheet('/tmp/strips.png', ['walk0','walk1','walk2','walk3','walk4','walk5','mine1','mine3','mine4','idle1','idle4'], 300, 520, 'strips')
