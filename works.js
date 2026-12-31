const $$=(s,r=document)=>[...r.querySelectorAll(s)],items=$$('.grid li'),dlg=document.querySelector('dialog');
const still=document.documentElement.classList.contains('still');
document.documentElement.classList.add('js');

/* 画面に入ったものから順に出す */
const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,n)=>{
  e.target.style.setProperty('--d',n*60+'ms');e.target.classList.add('in');io.unobserve(e.target);
}),{rootMargin:'0px 0px -6% 0px'});
items.forEach(li=>io.observe(li));

/* 絞り込み。見えている作品だけに名前を付けて、並び替わる動きを付ける */
const btns=$$('.filter button');
btns.forEach(b=>b.onclick=()=>{
  const apply=()=>{
    btns.forEach(x=>x.setAttribute('aria-pressed',x===b));
    items.forEach(li=>{li.hidden=!!b.dataset.c&&li.dataset.c!==b.dataset.c;if(!li.hidden)li.classList.add('in')});
  };
  if(still||!document.startViewTransition)return apply();
  items.forEach((li,i)=>{const r=li.getBoundingClientRect();li.style.viewTransitionName=!li.hidden&&r.bottom>0&&r.top<innerHeight?'w'+i:''});
  document.startViewTransition(apply).finished.finally(()=>items.forEach(li=>li.style.viewTransitionName=''));
});

/* 拡大（カラーの写真はここで初めて読み込む） */
let now;
function show(li){
  now=li;const a=li.querySelector('a'),t=li.querySelector('span').textContent,img=dlg.querySelector('img');
  img.src=a.href;img.alt=t+'のタトゥー';
  dlg.querySelector('b').textContent=t;dlg.querySelector('.bar a').href=a.dataset.ig;
  if(!dlg.open)dlg.showModal();
}
function go(d){const v=items.filter(li=>!li.hidden);show(v[(v.indexOf(now)+d+v.length)%v.length])}
items.forEach(li=>li.querySelector('a').onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(li)});
$$('[data-go]',dlg).forEach(b=>b.onclick=()=>+b.dataset.go?go(+b.dataset.go):dlg.close());
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
dlg.onkeydown=e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)};
