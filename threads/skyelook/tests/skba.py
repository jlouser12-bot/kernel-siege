from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',28)
def sheet(out,names,cw,ch,title):
    n=len(names); pad=56; sh=Image.new('RGB',(n*cw,2*ch+2*pad),(24,22,30)); d=ImageDraw.Draw(sh)
    for r,tag in enumerate(['skoff','skon']):
        y0=r*(ch+pad); d.text((16,y0+12),('BEFORE (build 98)' if r==0 else 'AFTER')+'   '+title,fill=(255,255,255),font=f)
        for i,nm in enumerate(names):
            im=Image.open('out/%s_%s.png'%(tag,nm)).convert('RGB'); W,H=im.size
            sh.paste(im.crop(((W-cw)//2,(H-ch)//2,(W+cw)//2,(H+ch)//2)),(i*cw,y0+pad))
    sh.save(out)
P='/mnt/project-files/high-claim/pending/'
sheet(P+'skyelook-before-after-now.png',['st1_0','st1_1','st1_4','st1_5','st1_walk1'],480,520,'Skye as she is in his game now (same look, tail and hind legs in one piece)')
sheet(P+'skyelook-before-after-grown.png',['st3_0','st3_1','st3_4','st3_5','st3_walk1'],480,520,'Skye grown, with harness and saddle')
