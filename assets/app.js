/* CLFL — gedrag: thema, zijbalk, instellingen, lightbox, tabs, reveal. */
const R=document.documentElement,$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const mem={};
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return k in mem?mem[k]:d}};
const s=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){mem[k]=v}};
const mq=matchMedia('(prefers-color-scheme: dark)'),desk=matchMedia('(min-width:901px)');
const on=(m,f)=>m.addEventListener?m.addEventListener('change',f):m.addListener(f);

/* Thema: licht / donker / auto (volgt het apparaat en reageert live op wijzigingen) */
const meta=$('meta[name=theme-color]');
const paint=()=>{const t=R.dataset.theme,dark=t=='dark'||(t!='light'&&mq.matches);if(meta)meta.content=dark?'#0c1a14':'#f3f8f5'};
const theme=(t,save)=>{R.dataset.theme=t;if(save)s('clfl-theme',t);$$('[data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th==t));paint()};
theme(g('clfl-theme','auto'));on(mq,paint);

/* Tekstgrootte en beweging */
R.style.setProperty('--fs',g('fs','1'));if(g('mo','')=='off')R.dataset.motion='off';
$('#fs')?.addEventListener('input',e=>{R.style.setProperty('--fs',e.target.value);s('fs',e.target.value)});if($('#fs'))$('#fs').value=g('fs','1');
$('#mo')?.addEventListener('change',e=>{e.target.checked?R.dataset.motion='off':delete R.dataset.motion;s('mo',e.target.checked?'off':'')});if($('#mo'))$('#mo').checked=g('mo','')=='off';

/* Zijbalk: desktop in-/uitklappen, kleine schermen openen als lade met hetzelfde menu */
const rail=$('#rail'),menu=$('#menu'),col=$('#collapse'),pop=$('#pop'),setb=$('#set');
const collapsed=()=>R.dataset.rail=='c',isOpen=()=>R.dataset.nav=='open';
const labels=()=>{
 if(!col)return;
 if(desk.matches){col.setAttribute('aria-label',collapsed()?'Zijbalk uitklappen':'Zijbalk inklappen');col.title=col.getAttribute('aria-label');col.setAttribute('aria-expanded',!collapsed())}
 else{col.setAttribute('aria-label','Menu sluiten');col.title='Menu sluiten';col.setAttribute('aria-expanded',isOpen())}
 menu?.setAttribute('aria-expanded',isOpen())};
const openNav=()=>{R.dataset.nav='open';labels();setTimeout(()=>rail.querySelector('a.l[aria-current]')?.focus({preventScroll:true}),50)};
const closeNav=back=>{if(!isOpen())return;delete R.dataset.nav;labels();if(back)menu?.focus()};
const closePop=()=>{pop?.classList.remove('on');setb?.setAttribute('aria-expanded','false')};
col?.addEventListener('click',()=>{if(desk.matches){if(collapsed()){delete R.dataset.rail;s('clfl-rail','e')}else{R.dataset.rail='c';s('clfl-rail','c')}closePop();labels()}else closeNav(true)});
menu?.addEventListener('click',()=>isOpen()?closeNav():openNav());
$('#scrim')?.addEventListener('click',()=>closeNav(true));
on(desk,()=>{closeNav();labels()});
labels();
requestAnimationFrame(()=>requestAnimationFrame(()=>R.classList.remove('np')));

/* Klikken */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-th]');if(t)theme(t.dataset.th,true);
 if(e.target.closest('#set')){const o=pop.classList.toggle('on');setb.setAttribute('aria-expanded',o);return}
 if(!e.target.closest('#pop'))closePop();
 const a=e.target.closest('a[href]');
 if(a&&/^[\w-]+\.html$/.test(a.getAttribute('href'))&&!a.target&&!a.hasAttribute('download')&&!(e.metaKey||e.ctrlKey||e.shiftKey)){e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.getAttribute('href'),180)}
 const ar=e.target.closest('[data-scroll]');if(ar){const r=$(ar.dataset.row);r.scrollBy({left:ar.dataset.scroll*r.clientWidth*.8})}
 const im=e.target.closest('.row img');if(im){const l=$('#lb');l.querySelector('img').src=im.src;l.classList.add('on')}
 if(e.target.closest('#lb'))$('#lb').classList.remove('on')});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){$('#lb')?.classList.remove('on');closePop();closeNav(true)}});
window.addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* Werkplaats-tabs */
$$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x==b));$('#tabtxt').textContent=b.dataset.tab});

/* Zacht verschijnen bij scrollen (uit bij 'minder beweging') */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&R.dataset.motion!='off'){
 R.classList.add('js');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 $$('main section>*:not(.grid):not(.tl), main .grid>*, main .tl>div').forEach(el=>{
  const p=el.parentElement,list=p.matches('.grid,.tl');
  el.classList.add('rv');el.style.setProperty('--d',(list?[...p.children].indexOf(el)*.06:0)+'s');io.observe(el)})}
