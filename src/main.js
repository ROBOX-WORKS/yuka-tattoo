import {WebGLRenderer,Scene,PerspectiveCamera,BufferGeometry,BufferAttribute,ShaderMaterial,Points,Color} from 'three';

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
function moveWorks(){
  const r=works.getBoundingClientRect();
  if(r.bottom<-200||r.top>innerHeight+200)return;
  const x=clamp(-r.top/(r.height-innerHeight),0,1)*travel(),d=x-trackX;
  trackX+=d*.12;skew+=(clamp(d*.03,-9,9)-skew)*.12;
  track.style.transform=`translate3d(${-trackX}px,0,0)`;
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
const art={};
for(const k in window.INK){
  const b=Uint8Array.from(atob(window.INK[k]),c=>c.charCodeAt(0));
  art[k]=new Int16Array(b.buffer);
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
const U={t:{value:0},drift:{value:0},size:{value:1},camZ:{value:1},rot:{value:[0,0]},c:{value:[0,0]},col:{value:new Color(0x0a0a0a)}};
const mat=new ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,
vertexShader:`attribute float ink,seed;uniform float t,drift,size,camZ;uniform vec2 rot,c;varying float a;
void main(){vec3 p=position;float s=seed*6.283;
p+=vec3(sin(t*.7+s*3.),cos(t*.6+s*5.),sin(t*.5+s*7.))*(.5+drift*(12.+30.*seed));
p.xy-=c;float x=cos(rot.y),y=sin(rot.y);p.xz=mat2(x,-y,y,x)*p.xz;x=cos(rot.x);y=sin(rot.x);p.yz=mat2(x,y,-y,x)*p.yz;p.xy+=c;
vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*(.75+seed*.8)*camZ/-m.z;a=ink;}`,
fragmentShader:`uniform vec3 col;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,a*smoothstep(.5,.3,d));}`});
const pts=new Points(geo,mat);pts.frustumCulled=false;scene.add(pts);

let W,H,cx=0,cy=0,drift=0,name='',size=0,lastSwap=0;
const mobile=()=>W<=760;
const set=(i,x,y,z,a)=>{tgt[i*3]=x;tgt[i*3+1]=y;tgt[i*3+2]=z;inkT[i]=a};
const scatter=(i,a)=>set(i,(rnd()-.5)*W*1.25,(rnd()-.5)*H*1.25,(rnd()-.5)*500,a);

function drawArt(k,x,y,s){
  const d=art[k];cx=x;cy=y;
  for(let i=0;i<N;i++){const v=d[i*3+2]/32000;set(i,x+d[i*3]/32000*s,y+d[i*3+1]/32000*s,(v-.4)*s*.09,.85+v*.15)}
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
    }else if(i<line*4+fill){const s=Math.min(b.w,b.h)*.43;set(i,b.x+d[i*3]/32000*s,b.y+d[i*3+1]/32000*s,0,.9)}
    else scatter(i,i%30?0:.3);
  }
}
/* スマホは、文字の上に空いている高さに合わせて絵の大きさと位置を決める */
function room(){
  const e=$(`section[data-scene=${name}] :is(h1,h2)`),top=66,end=e.offsetTop-14;
  return{h:Math.max(0,end-top),y:H/2-(top+end)/2};
}
const faint=()=>{cx=cy=0;for(let i=0;i<N;i++)scatter(i,i%30?0:.3)};
/* 絵を文字と一緒にスクロールさせる。欄が切り替わるときは、点の見た目の位置を保ってからつなぐ */
let follow=null;
function ride(){
  const y=follow?-follow.getBoundingClientRect().top:0,d=pts.position.y-y;
  if(ride.on!==follow){for(let i=1;i<N*3;i+=3)pos[i]+=d;U.c.value[1]+=d;ride.on=follow}
  pts.position.y=y;
}
function compose(){
  drift=0;follow=/works|artist/.test(name)?null:$(`section[data-scene=${name}] .copy`)||$('.hero');
  if(name==='artist')return faint();
  if(name==='works'){drift=1;cx=cy=0;for(let i=0;i<N;i++)scatter(i,i%4?0:.35);return}
  const m=mobile(),r=m?room():null;
  if(m&&r.h<110)return faint();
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
  if(name==='hero'&&now-lastSwap>7000){lastSwap=now;kick(70)} // 散って、また絵に戻る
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
  ride();pos.set(tgt);ink.set(inkT);U.c.value=[cx,cy];
  geo.attributes.position.needsUpdate=geo.attributes.ink.needsUpdate=true;
  U.col.value.copy(name==='contact'?white:black);renderer.render(scene,cam);
}
resize();
const spread=()=>{for(let i=0;i<N;i++){pos[i*3]=(rnd()-.5)*W*1.6;pos[i*3+1]=(rnd()-.5)*H*1.6;pos[i*3+2]=(rnd()-.5)*900;ink[i]=0}vel.fill(0);lastSwap=performance.now()};
spread();addEventListener('inkopen',spread);
if(still){
  mouse.nx=mouse.ny=0;
  for(const e of ['scroll','resize','click'])addEventListener(e,()=>{resize();requestAnimationFrame(frozen)},{passive:true});
  frozen();
}else{addEventListener('resize',resize);requestAnimationFrame(frame)}
document.fonts.ready.then(()=>{if(renderer&&name&&mobile()){compose();if(still)frozen()}});
