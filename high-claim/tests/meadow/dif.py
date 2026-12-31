import sys
from PIL import Image,ImageChops
for n in sys.argv[1:]:
    a,b=[Image.open(f't/out/{n}_{i}.png').convert('RGB') for i in (0,1)]
    d=ImageChops.difference(a,b).point(lambda v:min(255,v*3))
    W=Image.new('RGB',(a.width,a.height*3)); [W.paste(x,(0,i*a.height)) for i,x in enumerate((a,b,d))]; W.save(f't/out/cmp_{n}.png')
