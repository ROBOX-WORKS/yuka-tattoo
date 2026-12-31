"""線画（line_*.png）から、線を引く順番の地図を作り、ink.js に書き出す"""
import numpy as np,cv2,io,base64,json
from PIL import Image
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree
LEAD=8500                                                   # 先に引く主な線の長さ（画素）
def walks(sk):
    """骨格を、なるべくまっすぐ進む一筆の線に分ける"""
    left={(y,x) for y,x in zip(*np.nonzero(sk))};N8=[(a,b) for a in(-1,0,1) for b in(-1,0,1) if a or b]
    nb=lambda p:[(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in left]
    ends=sorted((p for p in left if len(nb(p))==1));out=[]
    def go(p):
        w=[p];left.discard(p)
        while 1:
            c=nb(w[-1])
            if not c:return w
            q=w[max(0,len(w)-9)];d=(w[-1][0]-q[0],w[-1][1]-q[1]);y,x=w[-1]
            p=max(c,key=lambda c:((c[0]-y)*d[0]+(c[1]-x)*d[1])/np.hypot(c[0]-y,c[1]-x));w.append(p);left.discard(p)
    for p in ends:
        if p in left:out.append(go(p))
    while left:out.append(go(next(iter(left))))
    return [np.array(w,float) for w in out]
def order(ink):
    S=sorted(walks(skeletonize(ink>110)),key=len,reverse=True);lead=[];n=0
    while S and n<LEAD and len(S[0])>60:n+=len(S[0]);lead.append(S.pop(0))
    cur=np.array([0,ink.shape[1]/2]);clock=0;P=[];T=[]
    while lead:                                                    # 近い線から順に。離れた線へは素早く移る
        i,r=min(((i,r) for i in range(len(lead)) for r in(0,1)),key=lambda q:np.hypot(*(lead[q[0]][-q[1]]-cur)))
        w=lead.pop(i);w=w[::-1] if r else w;clock+=np.hypot(*(w[0]-cur))*.25
        t=clock+np.arange(len(w));P.append(w);T.append(t);clock=t[-1];cur=w[-1]
    end=clock;
    for _ in range(12):                                             # 残りは、引き終わった線に触れた所から伸ばす
        if not S:break
        tree=cKDTree(np.concatenate(P));at=np.concatenate(T);rest=[]
        for w in S:
            d,i=tree.query(w[[0,-1]]);r=int(d[1]<d[0])
            if d.min()>14 and _<11:rest.append(w);continue
            w=w[::-1] if r else w;s=at[i[r]];P.append(w);T.append(s+np.arange(len(w))*min(1,(end*1.12-s)/max(len(w),1)))
        S=rest
    P=np.concatenate(P).astype(int);T=np.concatenate(T)/(end*1.12);M=np.full(ink.shape,-1.);M[P[:,0],P[:,1]]=T
    i=distance_transform_edt(M<0,return_distances=False,return_indices=True);M=M[tuple(i)]
    return M
def uri(im,**k):f=io.BytesIO();im.save(f,'WEBP',method=6,**k);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
if __name__=='__main__':
    from multiprocessing import Pool
    K=['frog','lily','lotus','rose']
    with Pool(4) as p:R=p.map(order,[np.asarray(Image.open(f'line_{k}.png')) for k in K])
    D={};S=Image.new('L',(2300,720),255);x=0
    for k,M in zip(K,R):
        i=Image.open(f'line_{k}.png');a=np.asarray(i)
        m=Image.fromarray((np.clip(M,0,1)*255).astype('uint8')).resize((i.width//2,i.height//2),0)
        D[k]=dict(ink=uri(i.convert('RGB'),quality=70),ord=uri(m.convert('RGB'),lossless=True));print(k,len(D[k]['ink'])//1000,len(D[k]['ord'])//1000)
        for n,t in enumerate((.12,.4,.75)):
            v=255-a*(M<t);S.paste(Image.fromarray(v.astype('uint8')).resize((i.width//6,i.height//6)),(x,n*235))
        x+=i.width//6+20
    open('ink.js','w').write('window.INK='+json.dumps(D,separators=(',',':')));S.crop((0,0,x,720)).save('q.png')
