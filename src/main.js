import {WebGLRenderer,Scene,PerspectiveCamera,BufferGeometry,BufferAttribute,ShaderMaterial,Points,Color,Mesh,PlaneGeometry,Texture,CanvasTexture,LinearMipmapLinearFilter} from 'three';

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
/* 彫るマシン。針先を画面の(x,y)に合わせ、動いているあいだは細かく震える */
const gun=$('#gun'),gun2=$('.pin').insertBefore(gun.cloneNode(true),track);gun2.removeAttribute('id');
function hold(g,on,x,y,buzz){
  g.classList.toggle('on',on);if(!on)return;
  const k=innerWidth<760?.7:1,j=()=>(rnd()-.5)*buzz;
  g.style.transform=`translate(${x-10*k+j()}px,${y-200*k+j()}px)`;
}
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
  const start=innerWidth<760?.88:.37,come=clamp(1.15-r.top/innerHeight,0,1); // 最初は写真の手前の空いた所で彫る
  const go=((come*start+(.84-start)*clamp(trackX/vw,0,1))*vw+trackX*SPEED-tip)*.05;
  tip+=go;drawVine(trackX*SPEED,tip);
  hold(gun2,true,tip-trackX*SPEED,wave(tip),1+Math.min(Math.abs(go),4)*.7);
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

/* ---------- 墨の点（three.js） ---------- */
const N=innerWidth<760?17000:30000;
const art={},img={}; // 線画（白=墨）と、そこから拾った点の位置
async function loadArt(){
  await Promise.all(Object.keys(window.INK).map(async k=>{
    const im=img[k]=new Image();im.src=window.INK[k];await im.decode();
    const m=Math.max(im.width,im.height),w=Math.round(im.width/m*600),h=Math.round(im.height/m*600),c=document.createElement('canvas');
    c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
    const p=x.getImageData(0,0,w,h).data,on=[];for(let i=0;i<w*h;i++)if(p[i*4]>120)on.push(i);
    const d=art[k]=new Float32Array(N*2);
    for(let i=0;i<N;i++){const q=on[rnd()*on.length|0];d[i*2]=(q%w+rnd()-w/2)/300;d[i*2+1]=(h/2-(q/w|0)-rnd())/300}
  }));
}
let renderer;
try{renderer=new WebGLRenderer({canvas:$('#ink'),alpha:true,antialias:false})}catch(e){console.warn('WebGLが使えないため、点の表示を省略します',e)}

const scene=new Scene(),cam=new PerspectiveCamera(35,1,10,6000);
const pos=new Float32Array(N*3),tgt=new Float32Array(N*3),vel=new Float32Array(N*3),ink=new Float32Array(N),inkT=new Float32Array(N),seed=new Float32Array(N);
for(let i=0;i<N;i++)seed[i]=rnd();
const geo=new BufferGeometry();
geo.setAttribute('position',new BufferAttribute(pos,3));
geo.setAttribute('ink',new BufferAttribute(ink,1));
geo.setAttribute('seed',new BufferAttribute(seed,1));
const U={t:{value:0},drift:{value:0},size:{value:1},camZ:{value:1},rot:{value:[0,0]},c:{value:[0,0]},col:{value:new Color(0x0a0a0a)},line:{value:0},show:{value:0},at:{value:[0,0,1,1]},mouse:{value:[1e5,1e5]}};
/* マシンがなぞる順番（左右に往復しながら上から下へ）。0〜1 */
const ROWS=7,ORD=`const float R=7.;float ord(vec2 u){float y=clamp((1.-u.y)*R+sin(u.x*11.)*.13,0.,R-.001),r=floor(y);return (r+clamp(mod(r,2.)<.5?u.x:1.-u.x,0.,1.))/R;}
`;
const mat=new ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,
vertexShader:ORD+`attribute float ink,seed;uniform float t,drift,size,camZ,line,show;uniform vec4 at;uniform vec2 rot,c,mouse;varying float a;
void main(){vec3 p=position;float s=seed*6.283;
p+=vec3(sin(t*.7+s*3.),cos(t*.6+s*5.),sin(t*.5+s*7.))*(.5+drift*(12.+30.*seed));
p.xy-=c;float x=cos(rot.y),y=sin(rot.y);p.xz=mat2(x,-y,y,x)*p.xz;x=cos(rot.x);y=sin(rot.x);p.yz=mat2(x,y,-y,x)*p.yz;p.xy+=c;
vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*(.75+seed*.8)*camZ/-m.z;
a=ink*mix(1.,1.-smoothstep(60.,115.,distance(position.xy,mouse)),show*smoothstep(0.,.012,line*1.02-ord((position.xy-at.xy)/at.zw*.5+.5)));}`,
fragmentShader:`uniform vec3 col;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,a*smoothstep(.5,.3,d));}`});
const pts=new Points(geo,mat);pts.frustumCulled=false;scene.add(pts);

/* 点が集まったあとに浮き出る線画。触れた所だけ線が消えて、下の点が見える */
const LU={...U,map:{value:null},raw:{value:0}};
const lines=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({uniforms:LU,transparent:true,depthTest:false,depthWrite:false,
vertexShader:`uniform vec2 rot;uniform vec4 at;varying vec2 u,w;
void main(){u=uv;vec3 p=vec3(position.xy*at.zw,0.);w=p.xy+at.xy;
float x=cos(rot.y),y=sin(rot.y);p.xz=mat2(x,-y,y,x)*p.xz;x=cos(rot.x);y=sin(rot.x);p.yz=mat2(x,y,-y,x)*p.yz;p.xy+=at.xy;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
fragmentShader:ORD+`uniform sampler2D map;uniform vec3 col;uniform float line,raw,show;uniform vec2 mouse;varying vec2 u,w;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float v=texture2D(map,u).r,e=clamp(fwidth(v)*.8,.06,.3);
v=mix(smoothstep(.4-e,.4+e,v),v,raw);
float g=n(w*.035)*.6+n(w*.16)*.4;
v*=smoothstep(0.,.012,line*1.02-ord(u))*smoothstep(g*.7,g*.7+.3,show);
v*=smoothstep(60.,95.,distance(w,mouse)+(g-.5)*50.);
gl_FragColor=vec4(col,v);}`}));
lines.frustumCulled=false;lines.visible=false;scene.add(lines);
const tex={};
const mip=t=>{t.minFilter=LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return t};
/* next=次に出す線画。欄が変わったときは、前の線画が消えてから差しかえる */
let next=null,shown=null;
function adopt(){shown=next;if(next){LU.map.value=next.map;LU.at.value=next.at;LU.raw.value=next.raw?1:0}else U.line.value=0}
function plan(o){next=o&&{...o,scene:name};if(!shown||U.line.value<=0||(next&&shown.scene===name))adopt()}

let W,H,cx=0,cy=0,drift=0,name='',size=0,lastSwap=0;
const mobile=()=>W<=760;
const set=(i,x,y,z,a)=>{tgt[i*3]=x;tgt[i*3+1]=y;tgt[i*3+2]=z;inkT[i]=a};
const scatter=(i,a)=>set(i,(rnd()-.5)*W*1.25,(rnd()-.5)*H*1.25,(rnd()-.5)*500,a);

function drawArt(k,x,y,s){
  const d=art[k],m=Math.max(img[k].width,img[k].height);cx=x;cy=y;
  for(let i=0;i<N;i++)set(i,x+d[i*2]*s,y+d[i*2+1]*s,0,1);
  plan({map:tex[k]||=mip(new Texture(img[k])),at:[x,y,s*img[k].width/m,s*img[k].height/m]});
}
/* 実物の寸法（mm）。500円玉、タバコの箱、スマホ、ハガキ */
const MM=[[26.5,26.5],[55,88],[71,147],[100,148]],GAP=13;
function drawSizes(x,y,w){
  const k=w/(MM.reduce((s,m)=>s+m[0],0)+GAP*3),base=y-74*k;cx=x;cy=y;
  let left=x-w/2;
  const box=MM.map(([a,b])=>{const o={x:left+a*k/2,y:base+b*k/2,w:a*k,h:b*k};left+=(a+GAP)*k;return o});
  const line=Math.floor(N*.05),b=box[size],fill=Math.min(N-line*4,Math.floor(b.w*b.h*.32)),d=art.rose;
  for(let i=0;i<N;i++){
    if(i<line*4){
      const n=i%4,o=box[n],a=n===size?1:.42;
      if(!n){const t=rnd()*6.2832;set(i,o.x+Math.cos(t)*o.w/2,o.y+Math.sin(t)*o.h/2,0,a);continue}
      const p=rnd()*(o.w+o.h)*2,h=p<o.w*2,s=h?(p<o.w?1:-1):(p<o.w*2+o.h?1:-1);
      set(i,o.x+(h?p%o.w-o.w/2:s*o.w/2),o.y+(h?s*o.h/2:(p-o.w*2)%o.h-o.h/2),0,a);
    }else if(i<line*4+fill){const s=Math.min(b.w,b.h)*.43;set(i,b.x+d[i*2]*s,b.y+d[i*2+1]*s,0,.9)}
    else scatter(i,0);
  }
  /* 枠と薔薇を1枚の絵にして、線として重ねる */
  const D=Math.min(devicePixelRatio,2),P=6,hh=148*k,c=document.createElement('canvas'),g=c.getContext('2d'),im=img.rose,rs=Math.min(b.w,b.h)*.43*2/Math.max(im.width,im.height);
  c.width=(w+P*2)*D;c.height=(hh+P*2)*D;g.scale(D,D);g.fillRect(0,0,w+P*2,hh+P*2);g.translate(P+w/2-x,P+hh+base);
  g.imageSmoothingQuality='high';g.filter='contrast(1.6)';g.drawImage(im,b.x-im.width*rs/2,-b.y-im.height*rs/2,im.width*rs,im.height*rs);g.filter='none';
  box.forEach((o,n)=>{g.lineWidth=n===size?3:1.5;g.strokeStyle=n===size?'#fff':'#808080';g.beginPath();n?g.rect(o.x-o.w/2,-o.y-o.h/2,o.w,o.h):g.arc(o.x,-o.y,o.w/2,0,7);g.stroke()});
  if(shown?.raw)shown.map.dispose();
  plan({map:mip(new CanvasTexture(c)),at:[x,base+hh/2,w/2+P,hh/2+P],raw:1});
}
/* スマホは、文字の上に空いている高さに合わせて絵の大きさと位置を決める */
function room(){
  const e=$(`section[data-scene=${name}] :is(h1,h2)`),top=66,end=e.offsetTop-14;
  return{h:Math.max(0,end-top),y:H/2-(top+end)/2};
}
const faint=()=>{cx=cy=0;for(let i=0;i<N;i++)scatter(i,0)};
/* 絵を文字と一緒にスクロールさせる。欄が切り替わるときは、点の見た目の位置を保ってからつなぐ */
let follow=null;
function ride(){
  const y=follow?-follow.getBoundingClientRect().top:0,d=pts.position.y-y;
  if(ride.on!==follow){for(let i=1;i<N*3;i+=3)pos[i]+=d;U.c.value[1]+=d;if(shown)shown.at[1]+=d;ride.on=follow}
  pts.position.y=lines.position.y=y;
}
function compose(){
  drift=0;follow=/works|artist/.test(name)?null:$(`section[data-scene=${name}] .copy`)||$('.hero');
  if(!art.frog||name==='artist'){plan(null);return faint()}
  if(name==='works'){plan(null);drift=1;cx=cy=0;for(let i=0;i<N;i++)scatter(i,0);return}
  const m=mobile(),r=m?room():null;
  if(m&&r.h<110){plan(null);return faint()}
  const s=m?Math.min(W*.46,r.h/2):Math.min(H*.43,W*(name==='about'?.21:.25)),x=m?0:W*.24,y=m?r.y:-H*.02;
  if(name==='hero')drawArt('frog',x,y,m?s:Math.min(H*.45,W*.32));
  else if(name==='about')drawArt('lotus',-x,y,s);
  else if(name==='first')drawArt('lily',x,y,s);
  else if(name==='price')drawSizes(m?0:W*.23,y,m?Math.min(W*.88,r.h*1.96):W*.42);
  else drawArt('rose',x,y,s);
}
function kick(f){for(let i=0;i<N;i++){const a=rnd()*6.283,v=rnd()*f;vel[i*3]+=Math.cos(a)*v;vel[i*3+1]+=Math.sin(a)*v;vel[i*3+2]+=(rnd()-.5)*v*2}}
function go(n){if(n===name)return;name=n;root.dataset.scene=n;lastSwap=performance.now();if(renderer){compose();kick(9)}}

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
function pickSize(k){if(k===size)return;size=k;btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(renderer&&name==='price'){compose();kick(3)}}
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
  const dpr=Math.min(devicePixelRatio,2);renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);
  cam.aspect=W/H;cam.position.z=U.camZ.value=H/2/Math.tan(35*Math.PI/360);cam.updateProjectionMatrix();
  U.size.value=dpr*(mobile()?1.62:2.3);
  if(name)compose();
}
/* 絵の上のマシン。ORD と同じ順番で動かし、絵の傾きも合わせる */
function engrave(on,now){
  if(!on)return hold(gun,false);
  const[ax,ay,aw,ah]=U.at.value,q=U.line.value*ROWS,r=Math.floor(q),f=q-r,[rx,ry]=U.rot.value;
  let x=((r%2?1-f:f)*2-1)*aw,y=(1-(r+.5+Math.sin(now/22)*.38)/ROWS*2)*ah,z=Math.sin(ry)*x;x*=Math.cos(ry);
  const y2=Math.cos(rx)*y-Math.sin(rx)*z;z=Math.sin(rx)*y+Math.cos(rx)*z;
  const k=U.camZ.value/(U.camZ.value-z);
  hold(gun,true,W/2+(x+ax)*k,H/2-(y2+ay+pts.position.y)*k,2);
}
function step(){
  const R=95,mx=mouse.x,my=mouse.y-pts.position.y;
  for(let i=0,j=0;i<N;i++,j+=3){
    const k=.012+seed[i]*.03;
    const dx=pos[j]-mx,dy=pos[j+1]-my,q=dx*dx+dy*dy;
    if(q<R*R){const l=Math.sqrt(q)||1,f=(1-l/R)*2.6;vel[j]+=dx/l*f;vel[j+1]+=dy/l*f;vel[j+2]+=f*seed[i]}
    for(let n=0;n<3;n++){vel[j+n]=(vel[j+n]+(tgt[j+n]-pos[j+n])*k)*.84;pos[j+n]+=vel[j+n]}
    ink[i]+=(inkT[i]-ink[i])*.06;
  }
}
const white=new Color(0xffffff),black=new Color(0x0a0a0a);
let last=0,acc=0;
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(now-last,50);last=now;
  pickScene();moveWorks();
  if(!renderer)return;
  ride();
  const age=now-lastSwap,on=next&&shown===next&&age>1300&&!(name==='hero'&&age>12600);
  U.show.value=clamp(U.show.value+(on?dt/250:-dt/380),0,1);
  if(on)U.line.value=Math.min(1,U.line.value+dt/3600);else if(U.show.value<=0)U.line.value=0;
  if(shown!==next&&U.line.value<=0)adopt();
  lines.visible=U.line.value>0&&!!shown;U.mouse.value=[mouse.x,mouse.y-pts.position.y];
  engrave(on&&U.line.value<1,now);
  if(name==='hero'&&age>13000){lastSwap=now;kick(70)} // 線がほどけて点が散り、また絵に戻る
  for(acc+=dt;acc>=16;acc-=16)step();
  geo.attributes.position.needsUpdate=geo.attributes.ink.needsUpdate=true;
  U.t.value=now/1000;U.drift.value+=(drift-U.drift.value)*.04;
  const flat=name==='price'?.25:1,r=U.rot.value;
  r[1]+=((Math.sin(now/2600)*.2+mouse.nx*.5)*flat-r[1])*.05;r[0]+=(-mouse.ny*.35*flat-r[0])*.05;
  U.c.value[0]+=(cx-U.c.value[0])*.08;U.c.value[1]+=(cy-U.c.value[1])*.08;
  U.col.value.lerp(name==='contact'?white:black,.06);
  renderer.render(scene,cam);
}
function frozen(){
  pickScene();
  if(!renderer)return;
  adopt();U.line.value=U.show.value=next?1:0;lines.visible=!!next;ride();pos.set(tgt);ink.set(inkT);U.c.value=[cx,cy];
  geo.attributes.position.needsUpdate=geo.attributes.ink.needsUpdate=true;
  U.col.value.copy(name==='contact'?white:black);renderer.render(scene,cam);
}
resize();
const spread=()=>{for(let i=0;i<N;i++){pos[i*3]=(rnd()-.5)*W*1.6;pos[i*3+1]=(rnd()-.5)*H*1.6;pos[i*3+2]=(rnd()-.5)*900;ink[i]=0}vel.fill(0);lastSwap=performance.now()};
spread();addEventListener('inkopen',spread);
if(still){
  const all=()=>{sizeVine();drawVine(0,1e6)};all();addEventListener('resize',all);
  mouse.nx=mouse.ny=0;
  for(const e of ['scroll','resize','click'])addEventListener(e,()=>{resize();requestAnimationFrame(frozen)},{passive:true});
  frozen();
}else{addEventListener('resize',resize);requestAnimationFrame(frame)}
document.fonts.ready.then(()=>{if(renderer&&name&&mobile()){compose();if(still)frozen()}});
if(renderer)loadArt().then(()=>{if(!name)return;compose();lastSwap=performance.now();if(still)frozen()});
