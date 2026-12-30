import sys,os
from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sys.argv[4:]
h=int(w*9/16);R=-(-len(f)//c);S=Image.new('RGB',(c*w,R*h),(60,0,60))
for i,x in enumerate(f):
    if os.path.exists(x):S.paste(Image.open(x).convert('RGB').resize((w,h)),(i%c*w,i//c*h))
S.save(o,quality=88)
