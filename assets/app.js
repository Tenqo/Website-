/* CLFL — gedrag: thema, zijbalk, instellingen, lightbox, tabs, reveal. */
const R=document.documentElement,$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const mem={};
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return k in mem?mem[k]:d}};
const s=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){mem[k]=v}};
const mq=matchMedia('(prefers-color-scheme: dark)'),desk=matchMedia('(min-width:901px)');
const on=(m,f)=>m.addEventListener?m.addEventListener('change',f):m.addListener(f);

/* Thema: licht (standaard) of donker, alleen als de bezoeker dat zelf kiest. 'auto' bestaat niet meer. */
const meta=$('meta[name=theme-color]');
const paint=()=>{const t=R.dataset.theme,dark=t=='dark'||(t!='light'&&mq.matches);if(meta)meta.content=dark?'#11221b':'#f3f8f5'};
const theme=(t,save)=>{R.dataset.theme=t;const cs=$('meta[name=color-scheme]');if(cs)cs.content=t;if(save)s('clfl-theme',t);$$('[data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th==t));paint()};
theme(g('clfl-theme','light')=='dark'?'dark':'light');on(mq,paint);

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
 else{const t=isOpen()?'Menu verbergen':'Menu uitklappen';col.setAttribute('aria-label',t);col.title=t;col.setAttribute('aria-expanded',isOpen())}
 menu?.setAttribute('aria-expanded',isOpen())};
const openNav=()=>{R.dataset.nav='open';labels();setTimeout(()=>rail.querySelector('a.l[aria-current]')?.focus({preventScroll:true}),50)};
const closeNav=back=>{if(!isOpen())return;delete R.dataset.nav;labels();if(back)col?.focus()};
const closePop=()=>{pop?.classList.remove('on');setb?.setAttribute('aria-expanded','false')};
/* Kleine schermen: smal -> breed -> verborgen -> (randje tikken) -> smal */
const isHidden=()=>R.dataset.nav=='hidden';
const hideNav=()=>{closePop();R.dataset.nav='hidden';s('clfl-nav','h');labels();setTimeout(()=>$('#edge')?.focus({preventScroll:true}),50)};
const showSmall=()=>{delete R.dataset.nav;s('clfl-nav','');labels();setTimeout(()=>col?.focus({preventScroll:true}),50)};
const edge=document.createElement('button');edge.id='edge';edge.className='edge';edge.type='button';edge.setAttribute('aria-label','Zijbalk tonen');edge.title='Zijbalk tonen';
edge.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';document.body.append(edge);edge.addEventListener('click',showSmall);
let sx=null,sy=null;addEventListener('touchstart',e=>{const t=e.touches[0];sx=isHidden()&&e.touches.length==1&&t.clientX<28?t.clientX:null;sy=t.clientY},{passive:true});
addEventListener('touchend',e=>{if(sx===null)return;const t=e.changedTouches[0];if(t.clientX-sx>40&&Math.abs(t.clientY-sy)<60)showSmall();sx=null},{passive:true});
col?.addEventListener('click',()=>{if(desk.matches){if(collapsed()){delete R.dataset.rail;s('clfl-rail','e')}else{R.dataset.rail='c';s('clfl-rail','c')}closePop();labels()}else isOpen()?hideNav():openNav()});
menu?.addEventListener('click',()=>isOpen()?closeNav():openNav());
$('#scrim')?.addEventListener('click',()=>closeNav(true));
on(desk,()=>{delete R.dataset.nav;labels()});
labels();
requestAnimationFrame(()=>requestAnimationFrame(()=>R.classList.remove('np')));

/* Klikken */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-th]');if(t)theme(t.dataset.th,true);
 if(e.target.closest('#set')){const o=pop.classList.toggle('on');setb.setAttribute('aria-expanded',o);return}
 if(!e.target.closest('#pop'))closePop();
 const a=e.target.closest('a[href]');
 if(a&&/^[\w-]+\.html(#[\w-]+)?$/.test(a.getAttribute('href'))&&!a.target&&!a.hasAttribute('download')&&!(e.metaKey||e.ctrlKey||e.shiftKey)){e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.getAttribute('href'),180)}
 const ar=e.target.closest('[data-scroll]');if(ar){const r=$(ar.dataset.row);r.scrollBy({left:ar.dataset.scroll*r.clientWidth*.8})}
 const im=e.target.closest('.row img,.gal img');if(im)openLb(im);
 const nv=e.target.closest('[data-lb]');if(nv){lbStep(+nv.dataset.lb);return}
 const ig=e.target.closest('.lbig');if(ig){e.preventDefault();if(ig.href&&!window.open(ig.href,'_blank','noopener,noreferrer')){try{window.top.location.href=ig.href}catch(_){}}return}if(e.target.closest('#lb'))$('#lb').classList.remove('on')});
document.addEventListener('keydown',e=>{if($('#lb')?.classList.contains('on')){if(e.key=='ArrowLeft')lbStep(-1);if(e.key=='ArrowRight')lbStep(1)}if(e.key=='Escape'){$('#lb')?.classList.remove('on');closePop();closeNav(true)}});
window.addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

/* Lightbox met vorige/volgende (pijltjestoetsen werken ook) */
/* Instagram: zet per foto data-ig="https://www.instagram.com/p/..." in de HTML, of zet hieronder een profiel-link als terugval. Leeg = knop blijft verborgen. */
const IG_PROFILE='https://www.instagram.com/niet.colm/';
let lbList=[],lbI=0;
function openLb(im){const l=$('#lb');lbList=(im.closest('.gal')?$$('.gal img'):[...im.closest('.row').querySelectorAll('img')]).filter(i=>!i.closest('[hidden]'));lbI=Math.max(0,lbList.indexOf(im));
 if(lbList.length>1&&!l.querySelector('.arr')){const mk=(c,d,t,p)=>{const b=document.createElement('button');b.className='ib arr '+c;b.dataset.lb=d;b.type='button';b.setAttribute('aria-label',t);b.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';l.append(b)};mk('l',-1,'Vorige foto','M15 5l-7 7 7 7');mk('r',1,'Volgende foto','M9 5l7 7-7 7');}
 if(!l.querySelector('.lbcap')){const c=document.createElement('div');c.className='lbcap';c.innerHTML='<span class="lbc" hidden></span><h3 class="lbt"></h3><p class="lbd" hidden></p><div class="lbm"><span class="lbn"></span><a class="lbig" target="_blank" rel="noopener noreferrer" hidden aria-label="Bekijk deze foto op Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></svg><span>Bekijk op Instagram</span></a></div>';l.append(c)}
 l.querySelectorAll('.arr,.lbn').forEach(x=>x.hidden=lbList.length<2);showLb();l.classList.add('on')}
function showLb(){const l=$('#lb'),im=lbList[lbI],pic=l.querySelector('img');pic.classList.remove('sw');void pic.offsetWidth;pic.src=im.src;pic.alt=im.alt;pic.classList.add('sw');[1,-1].forEach(d=>{const n=lbList[(lbI+d+lbList.length)%lbList.length];if(n&&n!=im)new Image().src=n.src});
 const set=(s,v)=>{const e=l.querySelector(s);if(e){e.textContent=v||'';e.hidden=!v}};set('.lbc',im.dataset.c);set('.lbt',im.dataset.t||im.alt);set('.lbd',im.dataset.d);
 const n=l.querySelector('.lbn');if(n)n.textContent=(lbI+1)+' / '+lbList.length;const g=l.querySelector('.lbig'),u=im.dataset.ig||IG_PROFILE;if(g){const ok=/^https:\/\/(www\.)?instagram\.com\//i.test(u||'');g.hidden=!ok;if(ok)g.href=u}}
function lbStep(d){if(lbList.length<2)return;lbI=(lbI+d+lbList.length)%lbList.length;showLb()}

/* Terug naar boven (alleen op lange pagina's, niet in de verslagviewer) */
(()=>{const b=document.createElement('button');b.className='ib totop';b.type='button';b.setAttribute('aria-label','Terug naar boven');b.title='Terug naar boven';
 b.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 12l6-6 6 6"/></svg>';document.body.append(b);
 const upd=()=>b.classList.toggle('on',scrollY>600&&!$('.vw')&&document.documentElement.scrollHeight>innerHeight*1.8);addEventListener('scroll',upd,{passive:true});upd();
 b.addEventListener('click',()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches||R.dataset.motion=='off'?'auto':'smooth'});$('#main')?.focus({preventScroll:true})})})();

/* Lightbox: swipe links/rechts op touchscreens */
(()=>{const l=$('#lb');if(!l)return;let x0=null;
 l.addEventListener('touchstart',e=>{x0=e.touches.length==1?e.touches[0].clientX:null},{passive:true});
 l.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50){lbStep(dx<0?1:-1);l.dataset.swiped=1;setTimeout(()=>delete l.dataset.swiped,350)}},{passive:true});
 l.addEventListener('click',e=>{if(l.dataset.swiped){e.stopPropagation();e.preventDefault()}},true)})();

/* Instellingen: alles terugzetten naar standaard */
$('#reset')?.addEventListener('click',()=>{theme('light',true);R.style.setProperty('--fs','1');s('fs','1');if($('#fs'))$('#fs').value='1';delete R.dataset.motion;s('mo','');if($('#mo'))$('#mo').checked=false});

/* Per pagina opnieuw uit te voeren (ook als de inhoud wisselt zonder herladen) */
function pager(){
 const m=document.getElementById('main'),a=[...document.querySelectorAll('#rail nav a.l')],i=a.findIndex(x=>x.hasAttribute('aria-current'));
 if(!m||i<0||document.getElementById('stage')||m.querySelector('.pager'))return;
 const n=document.createElement('nav');n.className='pager';n.setAttribute('aria-label','Vorige en volgende pagina');
 [[a[i-1],'← ','',''],[a[i+1],'',' →',' next']].forEach(([l,pre,post,c])=>{if(!l)return;const b=document.createElement('a');b.className='btn'+c;b.href=l.getAttribute('href');b.textContent=pre+l.title+post;n.append(b)});
 m.append(n)}
function initPage(){
 pager();
/* Werkplaats-tabs */
$$('[data-tab]').forEach(b=>b.onclick=()=>{$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x==b));$('#tabtxt').textContent=b.dataset.tab});


/* Foto's filteren op soort */
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.filter;$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x==b));$$('[data-group]').forEach(s=>s.hidden=f!='alle'&&s.dataset.group!=f)}));

/* Tabs: pijltjestoetsen + juiste tabindex */
(()=>{const tabs=$$('[role=tab]');if(!tabs.length)return;const sync=()=>tabs.forEach(t=>t.tabIndex=t.getAttribute('aria-selected')=='true'?0:-1);sync();
 tabs.forEach(t=>t.addEventListener('click',sync));
 tabs.forEach((t,i)=>t.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();const n=tabs[(i+k+tabs.length)%tabs.length];n.focus();n.click()}))})();

/* Zacht verschijnen bij scrollen (uit bij 'minder beweging') */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&R.dataset.motion!='off'){
 R.classList.add('js');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 $$('main section>*:not(.grid):not(.tl), main .grid>*, main .tl>div').forEach(el=>{
  const p=el.parentElement,list=p.matches('.grid,.tl');
  el.classList.add('rv');el.style.setProperty('--d',(list?[...p.children].indexOf(el)*.06:0)+'s');io.observe(el)})}

/* Links die in een nieuw tabblad openen: dit ook voor schermlezers melden */
$$('a[target=_blank]').forEach(a=>{if(a.querySelector('.sr'))return;const x=document.createElement('span');x.className='sr';x.textContent=' (opent in een nieuw tabblad)';a.append(x)});

/* Contactformulier: controle, status, laadstand en concept bewaren op dit apparaat */
(()=>{const f=$('form[action="/api/contact"]');if(!f)return;
 const msg=$('#fmsg'),btn=f.querySelector('button[type=submit]'),K='clfl-concept',F=['name','email','reason','message'];
 const say=(t,ok)=>{msg.textContent=t;msg.dataset.s=ok?'ok':'err'};
 try{const d=JSON.parse(g(K,'{}'));F.forEach(k=>{if(d[k]&&f.elements[k])f.elements[k].value=d[k]})}catch(e){}
 f.addEventListener('input',()=>{const d={};F.forEach(k=>d[k]=f.elements[k].value);s(K,JSON.stringify(d))});
 f.addEventListener('submit',async e=>{e.preventDefault();say('');
  if(!f.checkValidity()){f.reportValidity();return}
  const old=btn.textContent;btn.disabled=true;btn.textContent='Versturen…';
  try{const r=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw 0;
   f.reset();s(K,'');say('Bedankt! Je bericht is verstuurd.',1)}
  catch(_){say('Versturen lukt nu niet. Je tekst is bewaard op dit apparaat; probeer het later opnieuw.',0)}
  btn.disabled=false;btn.textContent=old;msg.focus()})})();
}
initPage();

/* Foto's: kolommen even hoog (geen leeg veld onderaan), foto's blijven bijna volledig zichtbaar */
(()=>{const best=(r,n)=>{let bd=1e9,ba=null;const a=[],s=Array(n).fill(0);(function go(i,u){if(i==r.length){const d=Math.max(...s)-Math.min(...s);if(d<bd){bd=d;ba=a.slice()}return}
 for(let c=0;c<Math.min(n,u+1);c++){a[i]=c;s[c]+=r[i];go(i+1,Math.max(u,c+1));s[c]-=r[i]}})(0,0);return ba};
 const bal=c=>{c._o=c._o||[...c.children];const it=c._o.filter(f=>!f.hidden),W=c.clientWidth;if(!W)return;
  const n=Math.min(it.length,Math.floor((W+16)/246)),off=n<2||(c.classList.contains('ph')&&innerWidth<640),key=off?'off':n+'|'+it.length+'|'+W;
  if(c._k==key)return;c._k=key;
  if(off){c.classList.remove('bal');c.replaceChildren(...c._o);return}
  const r=it.map(f=>{const i=f.querySelector('img');return i.getAttribute('height')/i.getAttribute('width')}),a=best(r,n),cols=Array.from({length:n},()=>{const d=document.createElement('div');d.className='col';return d});
  it.forEach((f,i)=>{f.style.flexGrow=r[i];cols[a[i]].append(f)});c.classList.add('bal');c.replaceChildren(...cols)};
 const ro=new ResizeObserver(e=>e.forEach(x=>bal(x.target)));document.querySelectorAll('.gal,.row.ph').forEach(c=>ro.observe(c));
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>document.querySelectorAll('.gal').forEach(c=>{c._k=0;bal(c)}),0)))})();
