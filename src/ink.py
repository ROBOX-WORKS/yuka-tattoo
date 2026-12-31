import numpy as np, base64, json
from PIL import Image, ImageFilter, ImageDraw
rng=np.random.default_rng(3); N=30000
S={'frog':('frog',(375,85,805,965)),'lily':(10,(370,110,800,915)),'lotus':(23,(230,370,700,825)),'rose':(16,(280,350,735,860))}
FROG=[(735,88),(775,95),(797,170),(797,290),(774,335),(766,400),(764,480),(764,560),(776,640),(776,740),(755,800),(705,865),(672,957),(622,957),(556,925),(556,880),(480,850),(468,790),(408,745),(386,665),(384,580),(388,480),(408,400),(440,370),(445,275),(540,252),(600,243),(668,248),(672,180),(700,125)]
out={};prev=[]
for k,(i,b) in S.items():
    g=Image.open(f'shots/{i:02}.jpg' if k!='frog' else 'shots/frog.jpg').convert('L').crop(b);w,h=g.size
    a=np.asarray(g.filter(ImageFilter.GaussianBlur(.5 if k=='frog' else 1)),float)
    # local skin brightness: high percentile approximated by max-filter then blur
    s=g.resize((w//6,h//6)).filter(ImageFilter.MaxFilter(5 if k in('lily','frog') else 15)).filter(ImageFilter.GaussianBlur(3 if k in('lily','frog') else 9)).resize((w,h))
    d=np.clip(1-a/np.maximum(np.asarray(s,float),1)-.24,0,.6)/.6
    yy,xx=np.mgrid[0:h,0:w]
    r=np.sqrt(((xx-w/2)/(w/2))**2+((yy-h/2)/(h/2))**2) if k!='x' else 0
    d*=np.clip(((1.12 if k!='frog' else 9)-r)/.1,0,1)
    m=max(w,h);cx=350+(xx-w/2)/m*680;cy=350+(yy-h/2)/m*680
    if k=='frog':
        M=Image.new('L',(w,h),0);ImageDraw.Draw(M).polygon([(x-b[0],y-b[1]) for x,y in FROG],fill=1);d=d*np.asarray(M)
    if k=='lily': 
        M=Image.new('L',(700,700),0);ImageDraw.Draw(M).polygon([(500,440),(700,430),(700,700),(300,700),(330,655),(408,646),(458,590),(496,520)],fill=1)
        d[np.asarray(M)[cy.astype(int).clip(0,699),cx.astype(int).clip(0,699)]>0]=0
    if k=='rose': d[(cx<102)|((cx>588)&(cy>345))]=0
    if k=='frog': d=d**1.35
    p=(d**1.1).ravel();idx=rng.choice(w*h,N,p=p/p.sum(),replace=True)
    x=idx%w+rng.random(N);y=idx//w+rng.random(N);m=max(w,h)
    P=np.stack([(x-w/2)/m*2,-(y-h/2)/m*2,d.ravel()[idx]],1)
    out[k]=base64.b64encode((P*32000).clip(-32767,32767).astype('<i2').tobytes()).decode()
    im=Image.new('L',(700,700),255);dr=ImageDraw.Draw(im)
    for X,Y,D in P: dr.point((350+X*340,350-Y*340),0)
    prev.append(im)
sh=Image.new('L',(2100,1400),255)
for n,i in enumerate(prev): sh.paste(i,(n%3*700,n//3*700))
sh.save('ink.png')
open('ink.js','w').write('window.INK='+json.dumps(out)+';')
