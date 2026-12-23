# xuất hình cho trang: node k/render.js ... rồi python3 k/export.py <thư mục hình cắt> <thư mục lá 680px>
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as P
import os,sys
kc,kf=sys.argv[1:3];S=os.path.dirname(os.path.abspath(__file__))+'/../../docs';o=S+'/art';D=S+'/cards';os.makedirs(o,exist_ok=True)
for n,w in dict(girl=640,garland=1600,fan=1480,petal0=150,petal1=150,petal2=150,oh=260).items():
    m=Image.open(f'{kc}/{n}.png');m=m.resize((w,m.height*w//m.width),Image.LANCZOS);m.save(f'{o}/{n}.webp',quality=86,method=6)
def f(n):
    m=Image.open(f'{kf}/{n}.png').convert('RGB');assert m.size==(680,1088),n
    m.save(f'{D}/{n}.webp',quality=82,method=5);m.resize((220,352),Image.LANCZOS).save(f'{D}/s{n}.webp',quality=80,method=5);return os.path.getsize(f'{D}/{n}.webp')
with P(4) as p: print('bài',sum(p.map(f,[*map(str,range(1,37)),'back']))//1024,'KB')
s=Image.new('RGB',(1900,1500),'#fffaf3')
for n,x,y,w in [('garland',0,0,1600),('fan',0,400,1200),('girl',1250,400,560),('petal0',100,1150,120),('petal1',260,1150,120),('petal2',420,1150,120),('oh',600,1120,240)]:
    m=Image.open(f'{o}/{n}.webp').convert('RGBA');m=m.resize((w,m.height*w//m.width));s.paste(m,(x,y),m)
for i,n in enumerate([3,17,35]): s.paste(Image.open(f'{D}/{n}.webp').resize((220,352)),(900+i*230,1130))
s.save(kc+'/look.png')
