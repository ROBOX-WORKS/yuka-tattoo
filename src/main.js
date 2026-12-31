import {WebGLRenderer,Scene,PerspectiveCamera,ShaderMaterial,Color,Mesh,PlaneGeometry,Texture,CanvasTexture,LinearFilter,LinearMipmapLinearFilter} from 'three';

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,still=root.classList.contains('still');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=Math.random;
root.classList.add('js');
const mb=$('.motion');mb.hidden=false;mb.textContent=still?'動きをつける':'動きを止める';
mb.onclick=()=>{try{localStorage.setItem('motion',still?'on':'off')}catch(e){}location.reload()};
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{rootMargin:'0px 0px -25% 0px'});
$$('main>section').forEach(s=>io.observe(s));

/* ---------- 作品の横スクロール ---------- */
const works=$('.works'),track=$('.track'),items=$$('li',track);
let trackX=0,skew=0;
const travel=()=>track.offsetWidth-innerWidth;
/* 背景の唐草。スクロールで進んだ所まで墨の線を引き、山と谷から渦が伸びる */
const vine=$('#vine'),vx=vine.getContext('2d'),SPEED=.8; // SPEED=写真に対する背景の進み方
let vw=0,vh=0,vd=1,lam=0,curls=[],tip=0;
const wave=x=>vh*.6+Math.sin(x/lam*6.2832)*vh*.25;
function growCurl(x,dir,size,turns){ // 線の向きのまま出て、だんだんきつく巻く
  const p=[];let y=wave(x),a=Math.atan2(wave(x+1)-wave(x-1),2),s=0;const from=x,st=4,total=size*turns;
  while(s<total){p.push(x,y);a+=dir*st*(.75+3.4*(s/total)**1.6)/size;x+=Math.cos(a)*st;y+=Math.sin(a)*st;s+=st}
  return{from,p};
}
function sizeVine(){
  const w=still?track.offsetWidth:innerWidth,h=$('.pin').clientHeight;
  if(w===vw&&h===vh)return;
  vw=w;vh=h;vd=still?1:Math.min(devicePixelRatio,2);vine.width=w*vd;vine.height=h*vd;vine.style.width=w+'px';
  lam=clamp(h*1.15,560,1000);curls=[];
  const end=(still?w:travel()*SPEED+w)+lam;
  for(let i=0;i*lam/2<end;i++){
    const c=(i+.5)*lam/2,d=i%2?1:-1; // iが偶数のとき谷（下）
    curls.push(growCurl(c-lam*.13,d,h*.15,3.1),growCurl(c+lam*.2,-d,h*.075,3.3));
  }
}
function drawVine(off,to){
  const bold=innerWidth<760?2.6:4;
  vx.setTransform(vd,0,0,vd,-off*vd,0);vx.clearRect(off,0,vw,vh);
  vx.strokeStyle='#0a0a0a';vx.lineCap=vx.lineJoin='round';
  vx.lineWidth=bold;vx.beginPath();
  const a=Math.max(off-10,0),b=Math.min(to,off+vw+10);
  for(let x=a;x<b;x+=6)vx.lineTo(x,wave(x));
  if(b>a)vx.lineTo(b,wave(b));vx.stroke();
  for(const{from,p}of curls){
    if(from>to||from<off-lam||from>off+vw+lam)continue;
    const n=p.length/2,m=Math.floor(clamp((to-from)/(lam*.6),0,1)*n);
    for(let i=0;i<m-1;i+=3){ // 先に向かって細く
      const e=Math.min(i+3,m-1);vx.lineWidth=bold*(1-.72*i/n);vx.beginPath();vx.moveTo(p[i*2],p[i*2+1]);
      for(let j=i+1;j<=e;j++)vx.lineTo(p[j*2],p[j*2+1]);vx.stroke();
    }
  }
}
function moveWorks(){
  const r=works.getBoundingClientRect();
  if(r.bottom<-200||r.top>innerHeight+200)return;
  const x=clamp(-r.top/(r.height-innerHeight),0,1)*travel(),d=x-trackX;
  trackX+=d*.12;skew+=(clamp(d*.03,-9,9)-skew)*.12;
  track.style.transform=`translate3d(${-trackX}px,0,0)`;
  sizeVine();
  const start=innerWidth<760?.88:.37,come=clamp(1.15-r.top/innerHeight,0,1); // 最初は写真の手前の空いた所に引く
  tip+=((come*start+(.84-start)*clamp(trackX/vw,0,1))*vw+trackX*SPEED-tip)*.05;drawVine(trackX*SPEED,tip);
  for(const li of items){
    const c=(li.offsetLeft+li.offsetWidth/2-trackX)/innerWidth-.5;
    li.style.transform=`rotateY(${clamp(c*-38,-40,40)}deg) translateZ(${-Math.min(Math.abs(c),1.2)*170}px) skewX(${-skew}deg)`;
  }
}
if(!still)track.addEventListener('focusin',e=>{
  const li=e.target.closest('li');if(!e.target.matches(':focus-visible'))return;
  $('.pin').scrollLeft=0;
  const p=clamp((li.offsetLeft+li.offsetWidth/2-innerWidth/2)/travel(),0,1);
  scrollTo({top:works.offsetTop+p*(works.offsetHeight-innerHeight),behavior:'instant'});
});

/* ---------- 墨の線画（three.js） ---------- */
/* window.INK[名前] = { ink:線画, ord:画素ごとの「引かれる順番」 }（src/stroke.py が作る） */
let renderer;
try{renderer=new WebGLRenderer({canvas:$('#ink'),alpha:true,antialias:false})}catch(e){console.warn('WebGLが使えないため、線画の表示を省略します',e)}
const mip=t=>{t.minFilter=LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t};
const sharp=t=>{t.minFilter=t.magFilter=LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
const art={};
const load=async u=>{const i=new Image();i.src=u;await i.decode();return i};
const loadArt=()=>Promise.all(Object.entries(window.INK).map(async([k,o])=>{
  const[im,ord]=await Promise.all([load(o.ink),load(o.ord)]);
  art[k]={im,w:im.width/Math.max(im.width,im.height),h:im.height/Math.max(im.width,im.height),map:mip(new Texture(im)),ord:sharp(new Texture(ord))};
}));

const scene=new Scene(),cam=new PerspectiveCamera(35,1,10,6000);
/* line=ここまで引いた  gone=ここまで消えた（どちらも0〜1、引いた順に消える） */
const U={map:{value:null},ord:{value:null},raw:{value:0},at:{value:[0,0,1,1]},line:{value:0},gone:{value:0},rot:{value:[0,0]},mouse:{value:[1e5,1e5]},col:{value:new Color(0x0a0a0a)}};
const lines=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,
vertexShader:`uniform vec2 rot;uniform vec4 at;varying vec2 u,w;
void main(){u=uv;vec3 p=vec3(position.xy*at.zw,0.);w=p.xy+at.xy;
float x=cos(rot.y),y=sin(rot.y);p.xz=mat2(x,-y,y,x)*p.xz;x=cos(rot.x);y=sin(rot.x);p.yz=mat2(x,y,-y,x)*p.yz;p.xy+=at.xy;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform sampler2D map,ord;uniform vec3 col;uniform float line,gone,raw;uniform vec2 mouse;uniform vec4 at;varying vec2 u,w;
void main(){vec2 d=w-mouse;float l=length(d);vec2 q=u-d/max(l,1.)*14.*exp(-l*l/9000.)*sin(min(l,90.)*.035)/at.zw; // 触れた所の線がふくらむ
float v=texture2D(map,q).r,e=clamp(fwidth(v)*.8,.06,.3),k=texture2D(ord,q).r;
v=mix(smoothstep(.4-e,.4+e,v),v,raw);
v*=smoothstep(k-.004,k+.004,line*1.02-.008)*(1.-smoothstep(k-.004,k+.004,gone*1.02-.008));
gl_FragColor=vec4(col,v);}`}));
lines.frustumCulled=false;lines.visible=false;scene.add(lines);

let W,H,name='',size=0,lastSwap=0;
const mobile=()=>W<=760;
/* next=次に出す線画。欄が変わったときは、前の線画が消えてから差しかえる */
let next=null,shown=null;
function adopt(){shown=next;if(!next)return;U.map.value=next.map;U.ord.value=next.ord;U.at.value=next.at;U.raw.value=next.raw?1:0}
function plan(o){next=o&&{...o,scene:name};if(!shown||U.line.value<=0||(next&&shown.scene===name))adopt()}
const drawArt=(k,x,y,s)=>{const a=art[k];plan({...a,at:[x,y,s*a.w,s*a.h]})};

/* 実物の寸法（mm）。500円玉、タバコの箱、スマホ、ハガキ */
const MM=[[26.5,26.5],[55,88],[71,147],[100,148]],GAP=13;
function drawSizes(x,y,w){
  const k=w/(MM.reduce((s,m)=>s+m[0],0)+GAP*3),h=148*k,D=Math.min(devicePixelRatio,2),P=8,fw=w+P*2,fh=h+P*2;
  const sheet=()=>{const c=document.createElement('canvas');c.width=fw*D;c.height=fh*D;const g=c.getContext('2d');g.scale(D,D);g.fillRect(0,0,fw,fh);g.imageSmoothingQuality='high';return[c,g]};
  const[c,g]=sheet(),[o,t]=sheet();let left=P;
  const walk=(b,n,q)=>{ // 枠の上の位置（q=0〜1で一周）
    if(!n){const r=q*6.2832-1.5708;return[b.x+b.w/2+Math.cos(r)*b.w/2,b.y+b.h/2+Math.sin(r)*b.h/2]}
    let d=q*(b.w+b.h)*2;if(d<b.w)return[b.x+d,b.y];d-=b.w;if(d<b.h)return[b.x+b.w,b.y+d];d-=b.h;if(d<b.w)return[b.x+b.w-d,b.y+b.h];return[b.x,b.y+b.h-(d-b.w)]};
  MM.forEach(([a,b],n)=>{
    const f={x:left,y:P+h-b*k,w:a*k,h:b*k},on=n===size,M=70;left+=(a+GAP)*k;
    g.lineWidth=on?3:1.5;g.strokeStyle=on?'#fff':'#808080';g.beginPath();
    for(let i=0;i<=M;i++)g.lineTo(...walk(f,n,Math.min(i/M,.9999)));n?g.strokeRect(f.x,f.y,f.w,f.h):g.stroke();
    t.lineWidth=14;t.lineCap='butt';
    for(let i=0;i<M;i++){const v=(n+i/M)*.2,p=walk(f,n,i/M);t.strokeStyle=`rgb(${v*255},0,0)`;t.beginPath();t.moveTo(...p);t.lineTo(...walk(f,n,(i+1)/M-.0001));t.stroke()}
    if(on){ // 薔薇は枠のあとに引く
      const a=art.rose,s=Math.min(f.w,f.h)*.43,rx=f.x+f.w/2-s*a.w,ry=f.y+f.h/2-s*a.h,R=[rx,ry,s*a.w*2,s*a.h*2];
      g.filter='contrast(1.6)';g.drawImage(a.im,...R);g.filter='none';
      drawSizes.rose=()=>{t.fillStyle='#000';t.fillRect(...R);t.globalAlpha=.2;t.drawImage(a.ord.image,...R);t.globalAlpha=1;t.globalCompositeOperation='lighter';t.fillStyle='rgb(204,0,0)';t.fillRect(...R);t.globalCompositeOperation='source-over';};
    }
  });
  drawSizes.rose();
  if(shown?.raw){shown.map.dispose();shown.ord.dispose()}
  plan({map:mip(new CanvasTexture(c)),ord:sharp(new CanvasTexture(o)),at:[x,y,fw/2,fh/2],raw:1});
}
/* スマホは、文字の上に空いている高さに合わせて絵の大きさと位置を決める */
function room(){
  const e=$(`section[data-scene=${name}] :is(h1,h2)`),top=66,end=e.offsetTop-14;
  return{h:Math.max(0,end-top),y:H/2-(top+end)/2};
}
/* 絵を文字と一緒にスクロールさせる。欄が切り替わるときは、線の見た目の位置を保ってからつなぐ */
let follow=null;
function ride(){
  const y=follow?-follow.getBoundingClientRect().top:0,d=lines.position.y-y;
  if(ride.on!==follow){if(shown&&shown!==next)shown.at[1]+=d;ride.on=follow}
  lines.position.y=y;
}
function compose(){
  follow=/works|artist/.test(name)?null:$(`section[data-scene=${name}] .copy`)||$('.hero');
  if(!art.frog||name==='artist'||name==='works')return plan(null);
  const m=mobile(),r=m?room():null;
  if(m&&r.h<110)return plan(null);
  const s=m?Math.min(W*.46,r.h/2):Math.min(H*.43,W*(name==='about'?.21:.25)),x=m?0:W*.24,y=m?r.y:-H*.02;
  if(name==='hero')drawArt('frog',x,y,m?s:Math.min(H*.45,W*.32));
  else if(name==='about')drawArt('lotus',-x,y,s);
  else if(name==='first')drawArt('lily',x,y,s);
  else if(name==='price')drawSizes(m?0:W*.23,y,m?Math.min(W*.88,r.h*1.96):W*.42);
  else drawArt('rose',x,y,s);
}
function go(n){if(n===name)return;name=n;root.dataset.scene=n;lastSwap=performance.now();if(renderer)compose()}

function pickScene(){
  let n='hero';
  for(const s of $$('main>section'))if(s.getBoundingClientRect().top<innerHeight*.5)n=s.dataset.scene;
  go(n);
  if(n==='price'&&!still){
    const r=$('.price').getBoundingClientRect(),k=clamp(Math.floor((-r.top/(r.height-innerHeight))*4.4),0,3);
    if(k!==scrollSize){scrollSize=k;pickSize(k)}
  }
}
let scrollSize=0;
const btns=$$('.sizes button');
function pickSize(k){if(k===size)return;size=k;btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(renderer&&name==='price')compose()}
btns.forEach((b,i)=>{b.onclick=()=>pickSize(i);b.onpointerenter=e=>e.pointerType==='mouse'&&pickSize(i)});

const mouse={x:1e5,y:1e5,nx:0,ny:0};
addEventListener('pointermove',e=>{mouse.x=e.clientX-W/2;mouse.y=H/2-e.clientY;mouse.nx=mouse.x/W;mouse.ny=mouse.y/H});
root.addEventListener('pointerleave',()=>{mouse.x=mouse.y=1e5});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mouse.x=mouse.y=1e5});
addEventListener('pointercancel',()=>{mouse.x=mouse.y=1e5});

function resize(){
  const w=root.clientWidth,h=$('#ink').clientHeight;
  if(w===W&&h===H)return;
  W=w;H=h;if(!renderer)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(W,H,false);
  cam.aspect=W/H;cam.position.z=H/2/Math.tan(35*Math.PI/360);cam.updateProjectionMatrix();
  if(name)compose();
}
const white=new Color(0xffffff),black=new Color(0x0a0a0a),DRAW=5200;
let last=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(now-last,50);last=now;
  pickScene();moveWorks();
  if(!renderer)return;
  ride();
  const age=now-lastSwap,L=U.line,G=U.gone,on=next&&shown===next&&!(name==='hero'&&age>DRAW+9000);
  if(on&&G.value<=0){if(age>250)L.value=Math.min(1,L.value+dt/(name==='price'?3400:DRAW))}
  else if(L.value>0){ // 引いた順に消えて、次の絵へ
    G.value+=dt/(shown===next?1600:420);
    if(G.value>=1){L.value=G.value=0;lastSwap=now;if(shown!==next)adopt()}
  }else if(shown!==next)adopt();
  lines.visible=L.value>0&&!!shown;U.mouse.value=[mouse.x,mouse.y-lines.position.y];
  const flat=name==='price'?.25:1,r=U.rot.value;
  r[1]+=((Math.sin(now/2600)*.2+mouse.nx*.5)*flat-r[1])*.05;r[0]+=(-mouse.ny*.35*flat-r[0])*.05;
  U.col.value.lerp(name==='contact'?white:black,.06);
  renderer.render(scene,cam);
}
function frozen(){
  pickScene();
  if(!renderer)return;
  adopt();U.line.value=next?1:0;lines.visible=!!next;ride();
  U.col.value.copy(name==='contact'?white:black);renderer.render(scene,cam);
}
resize();
const restart=()=>{U.line.value=U.gone.value=0;lastSwap=performance.now()+500};
addEventListener('inkopen',restart);
if(still){
  const all=()=>{sizeVine();drawVine(0,1e6)};all();addEventListener('resize',all);
  mouse.nx=mouse.ny=0;
  for(const e of ['scroll','resize','click'])addEventListener(e,()=>{resize();requestAnimationFrame(frozen)},{passive:true});
  frozen();
}else{addEventListener('resize',resize);requestAnimationFrame(frame)}
document.fonts.ready.then(()=>{if(renderer&&name&&mobile()){compose();if(still)frozen()}});
if(renderer)loadArt().then(()=>{if(!name)return;compose();if(!root.classList.contains('loading'))lastSwap=performance.now();if(still)frozen()});
