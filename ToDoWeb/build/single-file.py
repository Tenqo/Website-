#!/usr/bin/env python3
"""Maakt van de hele site EEN werkend HTML-bestand (alle pagina's, echte navigatie via #hash,
afbeeldingen ingebed). Gebruik (vanuit de siteroot):  python3 ToDoWeb/build/single-file.py uit.html
Bedoeld voor een gehoste preview/artifact. De gewone site (losse pagina's) blijft de echte versie."""
import re,sys,io,glob,os,json,base64
from PIL import Image
out=sys.argv[1] if len(sys.argv)>1 else 'clfl-website-live.html'
QUALITY=int(sys.argv[2]) if len(sys.argv)>2 else 80   # JPEG-kwaliteit; artifact-limiet is 16 MB, zakt het bestand erover: geef 70 mee
css=open('assets/style.css').read(); appjs=open('assets/app.js').read(); vjs=open('assets/viewer.js').read().strip().rstrip(';')
files=sorted(glob.glob('*.html'))
key=lambda f:'home' if f=='index.html' else f[:-5]
raw={key(f):open(f).read() for f in files if f!='verslagen.html'}
first=raw['home']
THEME=re.search(r'<!--theme-->.*?<!--/theme-->',first,re.S).group(0)
SIDE=re.search(r'<aside class="rail".*?</aside>',first,re.S).group(0)
LB=re.search(r'<div class="lb" id="lb">.*?</div>',first,re.S).group(0)
def link(m):
    f,sec=m.group(1),m.group(3)
    if f=='verslagen': return 'href="#werkplaats-verslagen"'
    k='home' if f=='index' else f
    return 'href="#%s%s"'%(k,'-'+sec if sec else '')
SIDE=re.sub(r'href="([\w-]+)\.html(#([\w-]+))?"',link,SIDE)
paths=set(); PAGES={}; META={}
for k,t in raw.items():
    META[k]=[re.search(r'<title>(.*?)</title>',t,re.S).group(1),(re.search(r'<meta name="description" content="([^"]*)"',t) or [0,''])[1]]
    b=re.search(r'</aside>(.*?)(?:<div class="lb" id="lb">|<script src)',t,re.S).group(1)
    b=re.sub(r'<a[^>]*href="documenten/[^"]*"[^>]*>.*?</a>','',b,flags=re.S)       # downloads werken niet in een gehoste pagina
    b=re.sub(r'href="#(?!main"|stage")([\w-]+)"',lambda m:'href="#%s-%s"'%(k,m.group(1)),b)
    b=re.sub(r'href="([\w-]+)\.html(#([\w-]+))?"',link,b)
    paths|=set(re.findall(r'assets/[\w./-]+\.(?:jpg|png)',b)); PAGES[k]=b
paths|=set(re.findall(r'assets/[\w./-]+\.(?:jpg|png)',SIDE))
IMG={}
for p in sorted(paths):
    im=Image.open(p).convert('RGB' if p.endswith('.jpg') else 'RGBA'); w=1500 if 'verslagen' in p else 1400
    if p.endswith('icon.png'): w=192
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    b=io.BytesIO()
    if p.endswith('.png'): im.save(b,'PNG',optimize=True)
    else: im.save(b,'JPEG',quality=QUALITY,optimize=True,progressive=True)
    IMG[p]=('data:image/png;base64,' if p.endswith('.png') else 'data:image/jpeg;base64,')+base64.b64encode(b.getvalue()).decode()
SIDE=re.sub(r'src="(assets/[^"]+)"',lambda m:'src="%s"'%IMG[m.group(1)],SIDE)
J=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
vjs=vjs.replace("try{history.replaceState(null,'','#'+(i+1))}catch(e){}","").replace("+location.hash.slice(1)||","")
viewer=("window.__viewer=()=>{const addEventListener=(t,f,o)=>window.addEventListener(t,f,{signal:window.__vsig.signal,passive:o&&o.passive});\n"
 "window.__imgs=new Proxy({},{get:(_,k)=>{const[d,n]=String(k).split('/');return IMG['assets/img/verslagen/'+d+'/p-'+String(n).padStart(2,'0')+'.jpg']}});\n"+vjs+";\n};")
router='''(()=>{const V=document.getElementById('view'),R=document.documentElement,rail=document.getElementById('rail'),md=document.querySelector('meta[name=description]');let cur=null;
const smooth=()=>!(matchMedia('(prefers-reduced-motion: reduce)').matches||R.dataset.motion=='off');
const parse=()=>{const h=decodeURIComponent(location.hash.slice(1))||'home';if(PAGES[h])return[h,null];let b=null;for(const k in PAGES)if(h.startsWith(k+'-')&&(!b||k.length>b.length))b=k;return b?[b,h.slice(b.length+1)]:['404',null]};
const fix=r=>r.querySelectorAll('img[src^="assets/"]').forEach(i=>{const d=IMG[i.getAttribute('src')];if(d)i.src=d});
function go(){const[p,sec]=parse();
 if(p!==cur){if(window.__vsig)window.__vsig.abort();window.__vsig=new AbortController();V.innerHTML=PAGES[p];fix(V);cur=p;
  document.title=META[p][0];if(md)md.content=META[p][1];
  const act='#'+(p.startsWith('verslag-')?'werkplaats':p);rail.querySelectorAll('a.l').forEach(a=>a.getAttribute('href')==act?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(R.dataset.nav=='open')delete R.dataset.nav;labels();scrollTo({top:0,behavior:'instant'});initPage();if(p.startsWith('verslag-'))window.__viewer();
  V.classList.remove('vin');void V.offsetWidth;V.classList.add('vin')}
 else if(!sec)scrollTo({top:0,behavior:smooth()?'smooth':'instant'});
 if(sec){const el=document.getElementById(sec);if(el)setTimeout(()=>el.scrollIntoView({behavior:smooth()?'smooth':'instant'}),40)}}
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();(document.getElementById('main')||document.getElementById('stage'))?.focus({preventScroll:false})});
addEventListener('hashchange',go);go()})();'''
html=('<!doctype html><html lang="nl" data-theme="light"><head><meta charset="utf-8">'+THEME+
 '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>CLFL · ICT en computertechniek</title>'
 '<meta name="claude:search" content="Nederlandstalige portfoliosite van CLFL over ICT en computertechniek: home, over mij, cv, werkplaats met MS-DOS-verslagen die je kunt doorbladeren, fotogalerij met filter en contactformulier. Eén bestand met alle pagina’s, zijbalknavigatie en lichte of donkere weergave.">'
 '<meta name="description" content=""><meta name="theme-color" content="#f3f8f5"><link rel="icon" href="'+IMG['assets/icon.png']+'">'
 '<style>'+css+'\n.vin{animation:in .3s var(--ease)}</style></head><body>\n<a class="skip" href="#main">Naar de inhoud</a>\n<div class="scrim" id="scrim"></div>\n'
 +SIDE+'\n<div id="view"></div>\n'+LB+'\n<script>const PAGES='+J(PAGES)+',META='+J(META)+',IMG='+J(IMG)+';</script>\n<script>'+appjs+'</script>\n<script>'+viewer+'</script>\n<script>'+router+'</script></body></html>')
open(out,'w').write(html); print(out,round(len(html)/1e6,1),'MB',len(PAGES),"pagina's",len(IMG),'afbeeldingen')
