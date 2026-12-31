"""作品写真から墨の線画（白=墨）を作る。XDoG で線を拾い、小さなゴミを消して輪郭をなめらかにする"""
import numpy as np,cv2,sys,io,base64,json
from PIL import Image
from scipy.ndimage import gaussian_filter as G,label,maximum_filter
# 煙と体の輪郭に沿った切り抜き（右端は脚の影を拾わないようにきつめ）
FROG=[(735,88),(762,90),(770,115),(758,140),(747,146),(760,160),(778,164),(792,185),(792,215),(788,235),(792,255),(789,290),(777,309),(768,318),(775,345),(769,380),(766,400),(764,480),(764,560),(776,640),(776,740),(755,800),(705,865),(672,957),(622,957),(556,925),(556,880),(480,850),(468,790),(408,745),(386,665),(384,580),(388,480),(408,400),(440,370),(445,275),(540,252),(600,243),(668,248),(672,180),(700,125)]
LILY=[(500,440),(700,430),(700,700),(300,700),(330,655),(408,646),(458,590),(496,520)]
A={'frog':('shots/frog.jpg',(375,85,805,965),dict(s=1.5,eps=.80,p=16,fill=.40)),
'lily':('shots/10.jpg',(370,110,800,915),dict(s=1.4,eps=.86,p=18,fill=.36)),
'lotus':('shots/23.jpg',(230,370,700,825),dict(s=2.6,eps=.80,p=16,fill=.42)),
'rose':('shots/16.jpg',(280,350,735,860),dict(s=2.4,eps=.80,p=16,fill=.42))}
def n_loc(a,Z):return G(a,1.2*Z)/G(a,9*Z)   # まわりとの明るさの比
def make(k):
    f,b,o=A[k];g=Image.open(f).convert('L').crop(b);w,h=g.size;Z=1300/max(w,h)
    a=cv2.resize(np.asarray(g),None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC);a=cv2.bilateralFilter(a,9,28,7).astype(float)
    H,W=a.shape;sk=G(maximum_filter(a[::6,::6],15),8);sk=cv2.resize(sk,(W,H));n=np.clip(a/np.maximum(sk,1),0,1.1)
    s=o['s']*Z/1.45;T=(1+o['p'])*G(n,s)-o['p']*G(n,s*1.6)
    ink=1-np.where(T>=o['eps'],1,1+np.tanh(9*(T-o['eps'])))
    ink=np.maximum(ink,np.clip((o['fill']-G(n,1.5))/.06,0,1))                 # 塗りつぶしの黒
    if k=='frog':
        px=np.arange(W)[None]/Z+b[0];py=np.arange(H)[:,None]/Z+b[1]
        soft=(px>672)&(py<330)&(px+.35*py>775)                                      # 煙のぼかしは拾わず、線だけ残す
        ink=np.where(soft,np.clip((.90-n_loc(a,Z))/.06,0,1),ink)
        d=np.abs((px-597)/66)**3+np.abs((py-786)/61)**3;kanji=d<1                                          # 「笑」は字だけを黒く、まわりを白く抜く
        ink=np.where(d<1,np.clip((.74-G(a,.8*Z)/G(a,14*Z))/.08+.5,0,1),ink)
    yy,xx=np.mgrid[0:H,0:W];m=np.ones((H,W),'uint8')
    c=lambda P:np.array([[(x-b[0])*Z,(y-b[1])*Z] for x,y in P],'int32')
    q=lambda P:np.array([[(x-350)/680*max(w,h)*Z+W/2,(y-350)/680*max(w,h)*Z+H/2] for x,y in P],'int32')
    if k=='frog':m[:]=0;cv2.fillPoly(m,[c(FROG)],1)
    if k=='lily':cv2.fillPoly(m,[q(LILY)],0)
    if k=='rose':cx=(xx-W/2)/max(W,H)*680+350;cy=(yy-H/2)/max(W,H)*680+350;m[(cx<102)|((cx>588)&(cy>345))]=0
    if k in('lotus','rose'):
        r=np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2));m[r>1.12]=0
    ink=ink*m;L,N=label(ink>.35);A_=np.bincount(L.ravel());A_[0]=0;big=A_[L]>2500;near=cv2.dilate(big.astype('uint8'),np.ones((25,25),'uint8'))>0;keep=big|((A_[L]>90)&near)
    if k=='frog':keep|=kanji&(A_[L]>150)
    e=np.zeros_like(keep);e[4:-4,4:-4]=1;ink=ink*keep*e
    ink=np.clip((G(ink,1.5)-.36)/.2,0,1)                                         # 輪郭をなめらかに
    return Image.fromarray((ink*255).astype('uint8'))
if __name__=='__main__':
    S=Image.new('L',(2400,700),255);x=0
    for k in A:
        i=make(k);i.save(f'line_{k}.png');S.paste(Image.eval(i,lambda v:255-v).resize((i.width//2,i.height//2)),(x,0));x+=i.width//2+10
    D={}
    for k in A:
        f=io.BytesIO();i=Image.open(f'line_{k}.png');i.convert('RGB').save(f,'WEBP',quality=70,method=6);D[k]='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
    open('ink.js','w').write('window.INK='+json.dumps(D));print({k:len(v)//1000 for k,v in D.items()})
    S.crop((0,0,x,660)).save('q.png')
