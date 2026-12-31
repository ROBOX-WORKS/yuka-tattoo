"""作品一覧ページ（works.html）を作る。作品を足すときは C の行に「番号 名前」を足す"""
import json,sys,re
from PIL import Image
from grade import grade,bright
P=sys.argv[1]
C={'花':'13 赤い薔薇,9 百合,15 ハートの薔薇,22 蓮,38 野の花,49 桜と蝶,55 青い花,84 薔薇,90 花の首飾り,93 電球と向日葵,102 彼岸花,118 青い彼岸花,128 線の薔薇,132 ダリア,134 一輪の薔薇',
'生きもの':'4 蝶と言葉,10 狼と鎖,12 蝶の羽,33 蛾と髑髏,34 蛾と目,40 蟷螂,44 水母,48 蜂,51 水母,58 タツノオトシゴ,68 狼と森,83 梟,91 虎,94 虎と花,97 鳥とダイヤ,107 蝶と月,113 幾何学の梟,123 水母,138 オウムガイ',
'和柄':'11 達磨と蛙,19 鶴と富士,24 富士,26 狐面,28 般若と花,62 花と獣,64 和柄の文様',
'文字':'2 漢字と数珠,3 Carpe Diem,7 Family First,8 筆記体の言葉,27 一期一会,54 Still Image Love,56 言葉と花,59 指の文字,73 Trust your struggle,80 Infracta voluntas,87 ローマ数字,103 文字と薔薇,104 雅楽,124 聖,125 言葉,131 ドイツ語の言葉',
'神話・人物':'39 妖精,42 面と手,50 天使,76 女神,111 天使,117 天使,142 ピエロの仮面',
'モチーフ':'0 太陽の塔,16 星を抱くキャラクター,144 背中の月,5 時計と薔薇,17 トランプのエース,18 十字架と薔薇,29 ペアの輪,30 ラーメン,47 楽譜,66 十字架,67 ペアの渦,71 一筆書き,99 宇宙飛行士,108 十字架,119 UFO,120 三つの額縁,121 三つのハート,126 天秤,135 十字架,140 月と彼岸花,141 月の満ち欠け,143 剣'}
C['生きもの']=C['生きもの'].replace('83 梟','83 獣')
meta={m['i']:m for m in json.load(open('more.json',encoding='utf8'))}
W=sorted((int(x.split(' ',1)[0]),x.split(' ',1)[1],c) for c,v in C.items() for x in v.split(','))
F=[11,4,5,3,19,144,16,13,0,2]  # 自信作（先頭に並べ、トップにも出す）
W.sort(key=lambda w:F.index(w[0]) if w[0] in F else 99)
assert len({w[0] for w in W})==len(W)
li=[]
for n,(i,t,c) in enumerate(W):
    o=Image.open(f'more/{i:03}.jpg').convert('RGB');m=grade(o)
    if i in F: m=Image.blend(o,m,.5)  # 自信作は元から仕上がっているので半分だけ
    m=bright(m)
    k=re.search(r'/((?:p|reel)/[\w-]+)',meta[i]['k']);u='https://www.instagram.com/'+(k[1] if k else 'yukachu_lv.3x')+'/'
    m.save(f'{P}/site/works/l/{i:03}.jpg',quality=80,optimize=True,progressive=True)
    g=m.copy();g.thumbnail((640,560),Image.LANCZOS)
    g.save(f'{P}/site/works/s/{i:03}.jpg',quality=70,optimize=True,progressive=True)
    lazy=' loading="lazy"' if n>9 else ''
    li.append(f'    <li data-c="{c}" style="--r:{m.width/m.height:.3f}"><a href="works/l/{i:03}.jpg" data-ig="{u}"><img src="works/s/{i:03}.jpg" width="{g.width}" height="{g.height}" alt="{t}のタトゥー"{lazy}><span>{t}</span></a></li>')
top='\n'.join(f'        <li style="--r:{Image.open(f"more/{i:03}.jpg").width/Image.open(f"more/{i:03}.jpg").height:.3f}"><a href="works.html"><img src="works/l/{i:03}.jpg" alt="{t}のタトゥー"{" loading=lazy" if n>2 else ""}><span>{t}</span></a></li>' for n,(i,t,c) in enumerate(W[:len(F)]))
h=open(P+'/site/index.html',encoding='utf8').read()
h=re.sub(r'(<ul class="track">\n).*?(\n      </ul>)',lambda m:m[1]+top+m[2],h,flags=re.S)
open(P+'/site/index.html','w',encoding='utf8',newline='\n').write(h)
btn=f'<button type="button" aria-pressed="true" data-c="">すべて<small>{len(W)}</small></button>'+''.join(f'<button type="button" aria-pressed="false" data-c="{c}">{c}<small>{v.count(",")+1}</small></button>' for c,v in C.items())
still=re.search(r'<script>\n// 動きの設定.*?</script>',open(P+'/site/index.html',encoding='utf8').read(),re.S)[0]
open(P+'/site/works.html','w',encoding='utf8',newline='\n').write(f'''<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>タトゥー作品一覧｜大阪 梅田・なんば yuka_tattoo</title>
<meta name="description" content="大阪の梅田・なんばで活動するタトゥーアーティスト yuka_tattoo の作品一覧。花、生きもの、和柄、文字、ワンポイントなどの絵柄を種類から探せます。">
<link rel="canonical" href="https://robox-works.github.io/yuka-tattoo/works.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="yuka_tattoo">
<meta property="og:locale" content="ja_JP">
<meta property="og:title" content="タトゥー作品一覧｜大阪 梅田・なんば yuka_tattoo">
<meta property="og:description" content="大阪の梅田・なんばで活動するタトゥーアーティスト yuka_tattoo の作品一覧。花、生きもの、和柄、文字、ワンポイントなどの絵柄を種類から探せます。">
<meta property="og:url" content="https://robox-works.github.io/yuka-tattoo/works.html">
<meta property="og:image" content="https://robox-works.github.io/yuka-tattoo/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icon.png">
{still}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@400;600&family=Zen+Old+Mincho:wght@400;700;900&display=swap">
<link rel="stylesheet" href="style.css?v=13">
</head>
<body class="list">
<header>
  <a class="logo" href="index.html">yuka_tattoo</a>
  <nav aria-label="メニュー" lang="en">
    <a href="works.html" aria-current="page">Works</a><a href="index.html#artist">Profile</a><a href="index.html#first">Guide</a><a href="index.html#price">Price</a><a href="index.html#contact">Contact</a>
  </nav>
</header>
<main>
  <h1 lang="en">Works</h1>
  <div class="filter" role="group" aria-label="種類で絞り込む">{btn}</div>
  <ul class="grid">
{chr(10).join(li)}
  </ul>
  <div class="end">
    <p>似た雰囲気で入れたい作品があれば、DMで教えてください。</p>
    <a class="dm" href="https://ig.me/m/yukachu_lv.3x" target="_blank" rel="noopener">InstagramでDMを送る</a>
  </div>
</main>
<dialog aria-label="作品の拡大">
  <img alt="">
  <div class="bar"><b></b><a target="_blank" rel="noopener">Instagramで見る</a><button type="button" data-go="-1">前へ</button><button type="button" data-go="1">次へ</button><button type="button" data-go="0">閉じる</button></div>
</dialog>
<script src="works.js"></script>
</body>
</html>
''')
print(len(W))
