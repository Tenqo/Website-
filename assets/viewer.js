(()=>{const $=q=>document.querySelector(q),V=$('#stage'),n=+V.dataset.n,d=V.dataset.dir,R=document.documentElement;
const st=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ss=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const src=k=>{try{if(parent.__imgs)return parent.__imgs[d+'/'+k]}catch(e){}return `assets/img/verslagen/${d}/p-${String(k).padStart(2,'0')}.jpg`};
let i=0,z=1,fit='w',cont=false,imgs=[];const th=[...document.querySelectorAll('.thumbs button')],inp=$('#pg'),bar=$('#bar');
const base=()=>fit=='w'?Math.min(860,V.clientWidth-48):(V.clientHeight-48)/1.4142;
V.addEventListener('error',e=>{if(e.target.tagName=='IMG')e.target.alt='Pagina niet geladen. Pak eerst de hele zip uit.'},true);
const size=()=>{V.style.setProperty('--w',Math.max(160,base()*z)+'px');$('#zl').textContent=Math.round(z*100)+'%'};
const mark=()=>{inp.value=i+1;bar.style.width=((i+1)/n*100)+'%';th.forEach((b,j)=>b.setAttribute('aria-current',j==i));th[i]?.scrollIntoView({block:'nearest'});ss('pg-'+d,i+1);try{history.replaceState(null,'','#'+(i+1))}catch(e){}};
const build=()=>{V.innerHTML='';V.classList.toggle('cont',cont);imgs=[];
 if(cont){for(let k=1;k<=n;k++){const m=new Image();m.alt='Pagina '+k;m.loading='lazy';m.src=src(k);m.dataset.k=k;V.append(m);imgs.push(m)}
  const o=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){i=+e.target.dataset.k-1;mark()}})},{root:V,threshold:.55});imgs.forEach(m=>o.observe(m))}
 else{const m=new Image();m.alt='Pagina';V.append(m);imgs=[m]}size()};
const go=k=>{i=Math.max(0,Math.min(n-1,k));if(cont){imgs[i].scrollIntoView({behavior:'smooth',block:'start'})}else{imgs[0].src=src(i+1);V.scrollTo({top:0})}mark()};
const zz=v=>{z=Math.max(.5,Math.min(3,Math.round(v*100)/100));size()};
$('#prev').onclick=()=>go(i-1);$('#next').onclick=()=>go(i+1);$('#zi').onclick=()=>zz(z+.25);$('#zo').onclick=()=>zz(z-.25);
$('#zf').onclick=function(){fit=fit=='w'?'p':'w';z=1;this.setAttribute('aria-label',fit=='w'?'Hele pagina tonen':'Paginabreedte');this.title=this.getAttribute('aria-label');size()};
$('#sm').onclick=function(){cont=!cont;this.setAttribute('aria-pressed',cont);build();go(i)};
$('#th').onclick=function(){const t=$('.thumbs');const h=getComputedStyle(t).display=='none';t.style.display=h?'grid':'none';this.setAttribute('aria-pressed',h)};
$('#fsb').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('#pr').onclick=()=>{const w=window.open('');if(!w)return;w.document.write('<style>img{width:100%;page-break-after:always}</style>');for(let k=1;k<=n;k++)w.document.write(`<img src="${new URL(src(k),location.href).href}">`);w.document.close();setTimeout(()=>w.print(),600)};
inp.onchange=()=>go((+inp.value||1)-1);inp.onfocus=()=>inp.select();
th.forEach((b,j)=>b.onclick=()=>go(j));
addEventListener('keydown',e=>{if(e.target==inp)return;const k=e.key;if(k=='ArrowRight'||k=='PageDown'||k==' '&&!cont){e.preventDefault();go(i+1)}if(k=='ArrowLeft'||k=='PageUp'){go(i-1)}if(k=='Home')go(0);if(k=='End')go(n-1);if(k=='+'||k=='=')zz(z+.25);if(k=='-')zz(z-.25);if(k=='0'){z=1;size()}if(k=='f')$('#fsb').click()});
V.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zz(z-e.deltaY/400)}},{passive:false});
V.addEventListener('dblclick',e=>{if(e.target.tagName=='IMG'){zz(z>1?1:2)}});
let x0,y0;V.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});V.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(!cont&&z<=1&&Math.abs(dx)>70&&Math.abs(dy)<50)go(i+(dx<0?1:-1))});
addEventListener('resize',size);
$('#tot').textContent=n;build();const h=+location.hash.slice(1)||+st('pg-'+d)||1;go(h-1)})();
