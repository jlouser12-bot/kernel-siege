import sys
from PIL import Image, ImageDraw, ImageFont
def pair(name, out, vertical=False):
    a=Image.open('out/iv-%s-a.png'%name).convert('RGB'); b=Image.open('out/iv-%s-b.png'%name).convert('RGB')
    w,h=a.size
    W=Image.new('RGB',(w*2+12,h),(20,18,30))
    W.paste(a,(0,0)); W.paste(b,(w+12,0))
    d=ImageDraw.Draw(W)
    try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
    except: f=None
    for x,t in((w-150,'Before'),(2*w+12-130,'After')):
        d.rectangle((x-14,h-58,x+126,h-14),fill=(20,18,30)); d.text((x,h-54),t,fill=(255,255,255),font=f)
    W.save(out)
for n,o in [l.split('=') for l in sys.argv[1:]]: pair(n,o)
