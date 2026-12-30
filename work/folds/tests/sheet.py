import sys
from PIL import Image
o,c,*F=sys.argv[1:]; c=int(c); w=1920//c; h=w*9//16
s=Image.new('RGB',(w*c,h*((len(F)+c-1)//c)))
for i,f in enumerate(F): s.paste(Image.open(f'/root/hc/tests/out/{f}.png').convert('RGB').resize((w,h)),((i%c)*w,i//c*h))
s.save(f'/root/hc/tests/out/{o}.png')
