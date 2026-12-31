"""タトゥー向けの色味。肌の彩度を少し抑え、墨の黒を締め、写真ごとの色かぶりを軽くそろえる"""
import numpy as np
from PIL import Image,ImageFilter
def grade(im):
    a=np.asarray(im.convert('RGB'),float)/255
    m=a.reshape(-1,3).mean(0);a=a*(m.mean()/np.maximum(m,.02))**.3            # 色かぶりを3割だけ補正
    L=a@[.299,.587,.114];lo,hi=np.percentile(L,[.7,99.3]);k=min(1/(hi-lo+1e-6),1.35)
    a=np.clip((a-lo*.8)*k*.93,0,1)
    L=a@[.299,.587,.114]
    r=max(im.size)/28;B=np.asarray(Image.fromarray((L*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
    N=np.clip(L+(L-B)*.28,0,1)                                                  # 線をはっきり
    N=N*.7+(N*N*(3-2*N))*.3                                                   # S字カーブ
    c=a-L[...,None];o=N[...,None]+c*(.50+.32*np.clip(L*1.6,0,1))[...,None]      # 暗い所ほど色を抜く＝墨が黒く見える
    o+=(1-N[...,None])**3*np.array([.004,.010,.020])                            # 影をわずかに青黒く
    return Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
def bright(im,most=.48):
    """肌と背景を持ち上げて明るくする。暗い写真ほど強く、墨の黒と白飛びは守る"""
    a=np.asarray(im.convert('RGB'),float)/255;L=a@[.299,.587,.114]
    g=np.clip(np.log(.80)/np.log(np.clip(np.percentile(L,65),.05,.95)),most,.70)
    N=L**g;w=np.clip(L/.22,0,1);N=L+(N-L)*w*w*(3-2*w)                           # 0.22より暗い所（墨）は持ち上げない
    o=a*(N/np.maximum(L,.01))[...,None];over=np.maximum(o.max(-1),1)[...,None]
    o=o/over+(1-1/over)*N[...,None]*.6
    return Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
