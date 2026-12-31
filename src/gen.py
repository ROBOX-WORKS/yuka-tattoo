import sys
W=[('11','DeYQQ7nhYuZ','狼と鎖',853,1000),('10','DelJ2mzhDwf','百合',1000,945),('29','Daq3OV4T1M7','般若と花',846,1000),('09','Denux2EN5mG','筆記体のレタリング',1000,906),('27','Dat1poxC5jy','狐面',863,1000),('06','Df1DTLjPDOv','時計と薔薇',750,1000),('18','Dc-F5WGik5k','トランプのエース',1000,1000),('20','Dciv72yipE4','鶴と富士',750,1000),('16','DdQIACegBT5','ハートの薔薇',857,1000),('28','Daq9mmTCC2B','一期一会',1000,1000),('12','DeQuxBSu4bL','達磨と蛙',989,1000),('23','DcWKO0-ic8n','蓮',831,1000),('19','Dc7jzBjKJhM','十字架と薔薇',1000,610),('31','Dajg0LxiGpu','ラーメン',896,1000)]
O='10 16 23 09 27 20 19 11 29 06 28 18 12 31'.split();W.sort(key=lambda w:O.index(w[0]))
items='\n'.join(f'''        <li style="--r:{w/h:.3f}"><a href="https://www.instagram.com/yukachu_lv.3x/p/{c}/" target="_blank" rel="noopener"><img src="img/{i}.jpg" width="{w}" height="{h}" alt="{t}のタトゥー" {'loading="lazy"' if n>3 else ''}><span>{t}</span></a></li>''' for n,(i,c,t,w,h) in enumerate(W))
html=f'''<!DOCTYPE html>
<html lang="ja" data-scene="hero">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>yuka_tattoo｜大阪・なんばと梅田のタトゥーアーティスト</title>
<meta name="description" content="大阪のなんばと梅田を拠点に活動するタトゥーアーティスト、yuka_tattooの作品と料金。ご予約・ご相談はInstagramのDMから。">
<meta name="robots" content="noindex"><!-- 確認用。正式公開のときに外す -->
<script>
// 動きの設定：ボタンで選んだ値を優先し、なければ端末の「視差効果を減らす」に従う
(function(){{var s=null;try{{s=localStorage.getItem('motion')}}catch(e){{}}
if(s?s==='off':matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('still')}})()
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@400;600&family=Zen+Old+Mincho:wght@400;700;900&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body>
<canvas id="ink" aria-hidden="true"></canvas>

<header>
  <a class="logo" href="#top">yuka_tattoo</a>
  <nav aria-label="メニュー">
    <a href="works.html">作品</a><a href="#artist">プロフィール</a><a href="#first">はじめて</a><a href="#price">料金</a><a href="#contact">予約</a>
  </nav>
</header>

<main>
  <section id="top" class="hero" data-scene="hero">
    <h1><span class="mask"><span>Yuka</span></span><span class="mask"><span>Tattoo</span></span></h1>
    <p>なんばと梅田を拠点に活動する<br>タトゥーアーティスト。</p>
    <p>はじめての方も、女性の方も、お気軽にご相談ください。</p>
  </section>

  <section id="works" class="works" data-scene="works">
    <div class="pin">
      <div class="head"><h2>作品</h2><a class="all" href="works.html">作品一覧を見る</a></div>
      <ul class="track">
{items}
      </ul>
    </div>
  </section>

  <section class="about" data-scene="about">
    <div class="copy">
      <h2>点が線になり、<br>絵になる。</h2>
      <p>このページで動いている点は、実際に彫った作品の写真から起こしたものです。</p>
    </div>
  </section>

  <section id="artist" class="artist" data-scene="artist">
    <img src="img/yuka.jpg" width="1189" height="1420" alt="腕にタトゥーを彫っているyuka" loading="lazy">
    <div class="copy">
      <h2 lang="en">Yuka</h2>
      <p>大阪のタトゥーアーティスト。なんばと梅田を拠点に活動しています。</p>
      <p>文字、花、動物、和柄。小さなワンポイントから、腕を覆う絵柄まで彫っています。</p>
      <div class="likes">
        <h3>好きなもの</h3>
        <dl>
          <dt>アニメ</dt><dd>ジョジョの奇妙な冒険、進撃の巨人、キングダム、ゴールデンカムイ、葬送のフリーレンなど</dd>
          <dt>趣味</dt><dd>御朱印集め</dd>
        </dl>
      </div>
    </div>
  </section>

  <section id="first" class="first" data-scene="first">
    <div class="copy">
      <h2>はじめての方へ</h2>
      <p>絵柄や大きさに迷っている段階で、相談だけのDMも歓迎です。一生残るものなので、納得してから決めてください。</p>
      <ol>
        <li><b>DMで相談</b>入れたい絵柄や雰囲気、気になることを送ってください。</li>
        <li><b>絵柄と大きさを決める</b>入れる場所に合わせて、デザインと料金を確認します。</li>
        <li><b>日にちを決める</b>当日の場所も、DMでご案内します。</li>
      </ol>
    </div>
  </section>

  <section id="price" class="price" data-scene="price">
    <div class="copy">
      <h2>料金</h2>
      <ul class="sizes">
        <li><button type="button" aria-pressed="true"><span>コインサイズ</span><b>10,000<small>円〜</small></b></button></li>
        <li><button type="button" aria-pressed="false"><span>タバコサイズ</span><b>18,000<small>円</small></b></button></li>
        <li><button type="button" aria-pressed="false"><span>スマホサイズ</span><b>25,000<small>円</small></b></button></li>
        <li><button type="button" aria-pressed="false"><span>ハガキサイズ</span><b>30,000<small>円</small></b></button></li>
      </ul>
      <p>ハガキサイズ以上は、ご相談ください。</p>
    </div>
  </section>

  <section id="contact" class="contact" data-scene="contact">
    <div class="copy">
      <h2>ご予約・ご相談は<br>DMで。</h2>
      <p>彫りたい絵柄、大きさ、体のどこに入れるか、希望の日を書いて送ってください。</p>
      <a class="dm" href="https://ig.me/m/yukachu_lv.3x" target="_blank" rel="noopener">InstagramでDMを送る</a>
      <a class="ig" href="https://www.instagram.com/yukachu_lv.3x/" target="_blank" rel="noopener">@yukachu_lv.3x</a>
    </div>
  </section>
</main>
<button class="motion" type="button" hidden></button>
<script src="ink.js"></script>
<script src="app.js"></script>
</body>
</html>
'''
open(sys.argv[1]+'/site/index.html','w',encoding='utf8',newline='\n').write(html)
