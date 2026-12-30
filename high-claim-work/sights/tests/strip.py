import sys,glob
from PIL import Image
out,cols,*fs=sys.argv[1:];cols=int(cols);w=960;h=540;r=-(-len(fs)//cols)
W=Image.new('RGB',(w*cols,h*r))
for i,f in enumerate(fs):W.paste(Image.open(f'out/{f}.png').convert('RGB').resize((w,h)),((i%cols)*w,i//cols*h))
W.save('/tmp/v/'+out+'.jpg',quality=88)
