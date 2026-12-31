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
