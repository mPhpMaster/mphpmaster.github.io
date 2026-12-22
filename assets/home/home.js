// Homepage behaviour: theme, menu, current section, copy button, pets.
{
const root=document.documentElement,$=s=>document.querySelector(s);
const store=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

// ---- Theme: follows the system until the visitor picks one.
const theme=$('.theme'),system=matchMedia('(prefers-color-scheme:dark)');
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':system.matches;
function showTheme(){
  root.classList.toggle('is-dark',dark());
  const label=dark()?theme.dataset.light:theme.dataset.dark;
  theme.setAttribute('aria-label',label);theme.title=label;
}
theme.onclick=()=>{root.dataset.theme=dark()?'light':'dark';store('theme',root.dataset.theme);showTheme()};
system.addEventListener('change',showTheme);showTheme();

// ---- Menu on small screens.
const nav=$('#nav'),menu=$('.menu');
function open(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>open(!nav.classList.contains('open'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))open(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){open(false);menu.focus()}});

// ---- Mark the section being read, and keep it when switching language.
const links=[...nav.querySelectorAll('a')],sections=links.map(a=>$(a.getAttribute('href')));
const lang=$('.lang'),langHref=lang.getAttribute('href');
let queued=false;
function current(){
  queued=false;
  let i=-1;const line=innerHeight*.35;
  sections.forEach((s,n)=>{if(s.getBoundingClientRect().top<=line)i=n});
  if(innerHeight+scrollY>=document.body.scrollHeight-4)i=sections.length-1;
  links.forEach((a,n)=>n===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  lang.setAttribute('href',langHref+(i<0?'':links[i].getAttribute('href')));
}
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(current)}};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);current();

// ---- Copy the email address.
const copy=$('#copy');
copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(copy.dataset.copy)}catch(e){return}
  const before=copy.textContent;copy.textContent=$('#status').textContent=copy.dataset.done;
  setTimeout(()=>{copy.textContent=before;$('#status').textContent=''},2500);
};

// ---- Pets. A decoration for the mouse: hidden from keyboards and screen readers, and can be turned off.
const stage=$('#stage'),toggle=$('#pets'),still=matchMedia('(prefers-reduced-motion:reduce)'),pets=[];
const ar=stage.dataset.lang==='ar',off=()=>root.classList.contains('no-pets');
stage.setAttribute('aria-hidden','true');
let last=0,visible=false,raf=0,loading=false;
const label=()=>{toggle.textContent=off()?toggle.dataset.show:toggle.dataset.hide};
function draw(p,frame){
  if(p.frame===frame)return;p.frame=frame;
  p.ctx.clearRect(0,0,16,16);
  p.d.sprites[frame].forEach((row,y)=>[...row].forEach((k,x)=>{if(p.d.pal[k]){p.ctx.fillStyle=p.d.pal[k];p.ctx.fillRect(x,y,1,1)}}));
}
const place=(p,w)=>{p.el.style.transform=`translateX(${Math.round(p.at*w)}px)`;p.cv.style.transform=p.dir<0?'scaleX(-1)':''};
function make(){
  const count=innerWidth<640?3:5;
  Object.values(window.PETS).slice(0,count).forEach((d,i)=>{
    const el=document.createElement('button'),cv=document.createElement('canvas'),say=document.createElement('span');
    el.className='pet';el.type='button';el.tabIndex=-1;cv.width=cv.height=16;say.className='say';el.append(cv,say);stage.append(el);
    const p={d,el,cv,say,ctx:cv.getContext('2d'),at:(i+.5)/count,dir:i%2?-1:1,rest:0,n:0};
    el.onclick=()=>{const l=d.say[ar?1:0];say.textContent=l[p.n++%l.length];p.rest=2.2;if(still.matches)setTimeout(()=>say.textContent='',2200)};
    pets.push(p);
  });
}
function tick(t){
  const dt=Math.min((t-last)/1000,.05),w=stage.clientWidth-64;last=t;
  for(const p of pets){
    if(p.rest>0){p.rest-=dt;draw(p,(t/300|0)%2?'bob':'idle');if(p.rest<=0)p.say.textContent=''}
    else{
      p.at+=p.dir*p.d.speed*24*dt/w;
      if(p.at<.05){p.at=.05;p.dir=1}if(p.at>.95){p.at=.95;p.dir=-1}
      if(Math.random()<dt*.15)p.rest=2+Math.random()*4;
      draw(p,(t/220|0)%2?'move1':'move2');
    }
    place(p,w);
  }
  raf=requestAnimationFrame(tick);
}
function run(){
  cancelAnimationFrame(raf);
  if(off()||!visible)return;
  if(!window.PETS){
    if(!loading){loading=true;const s=document.createElement('script');s.src='/assets/home/pets.js';s.onload=run;document.head.append(s)}
    return;
  }
  if(!pets.length)make();
  if(still.matches)for(const p of pets){draw(p,'idle');place(p,stage.clientWidth-64)}
  else raf=requestAnimationFrame(t=>{last=t;tick(t)});
}
toggle.onclick=()=>{root.classList.toggle('no-pets');store('pets',off()?'off':'on');label();run()};
label();
new IntersectionObserver(e=>{visible=e[0].isIntersecting;run()}).observe(stage);
still.addEventListener('change',run);addEventListener('resize',()=>{if(still.matches)run()});
}
