import sys,glob
from PIL import Image
d=sys.argv[1];out=sys.argv[2];cols=int(sys.argv[3]) if len(sys.argv)>3 else 4
fs=sorted(glob.glob(d+'/f*.jpg'))
if len(sys.argv)>4: fs=[f for f in fs if any(('f%04d'%int(x)) in f for x in sys.argv[4].split(','))]
w,h=360,640;rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(w*cols,h*rows))
for i,f in enumerate(fs):
    im.paste(Image.open(f).resize((w,h)),((i%cols)*w,(i//cols)*h))
im.save(out,quality=85);print(len(fs))
