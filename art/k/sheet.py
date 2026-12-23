import sys
from PIL import Image
d,o,cols,*ids=sys.argv[1:];cols=int(cols);w=2000//cols;h=w*8//5
s=Image.new('RGB',(cols*w,(len(ids)+cols-1)//cols*h),'white')
for i,n in enumerate(ids):
    try: s.paste(Image.open(f'{d}/{n}.png').convert('RGB').resize((w-10,h-10)),(i%cols*w,i//cols*h))
    except Exception as e: print(n,e)
s.save(o)
