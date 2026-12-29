import sys
from PIL import Image
t=sys.argv[1]; names=sys.argv[2].split(',')
ims=[Image.open(f'out/{t}_{n}.png').crop((200,150,700,750)) for n in names]
s=Image.new('RGB',(500*len(ims),600)); [s.paste(im,(i*500,0)) for i,im in enumerate(ims)]; s.save(f'/tmp/{t}.png')
