import sys
from PIL import Image
o=sys.argv[1];n=int(sys.argv[2]);w=int(sys.argv[3]);f=sys.argv[4:]
h=w*9//16;r=-(-len(f)//n);S=Image.new('RGB',(n*w+4*(n-1),r*h+4*(r-1)))
for i,p in enumerate(f):S.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),((i%n)*(w+4),(i//n)*(h+4)))
S.save(o,quality=88)
