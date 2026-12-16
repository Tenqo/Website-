#!/usr/bin/env python3
"""CLFL build: houdt de zijbalk op een plek (sidebar.html) en maakt SEO-bestanden.
Gebruik (vanuit de siteroot):  python3 ToDoWeb/build/build.py
- Zijbalk: elke pagina krijgt dezelfde <aside class="rail">, actieve link wordt gezet.
- SEO: Open Graph in elke pagina; canonical, og:url, robots.txt-sitemap en sitemap.xml
  alleen als "site_url" in config.json is ingevuld (bijv. "https://voorbeeld.nl").
- Zet width/height op alle lokale <img> (minder verspringen tijdens het laden).
- Maakt 404.html. Veilig om vaker te draaien."""
import re, json, glob, os, html
from PIL import Image
root = os.getcwd()
cfg = json.load(open(os.path.join(root, 'ToDoWeb/build/config.json')))
site = cfg['site_url'].rstrip('/')
base = cfg.get('base_path', '/')
side = open(os.path.join(root, 'ToDoWeb/build/sidebar.html')).read()
SKIP = {'verslagen.html', '404.html'}
def active(f): return 'werkplaats.html' if f.startswith('verslag-') else f

def seo(t, f):
    title = html.unescape(re.search(r'<title>(.*?)</title>', t, re.S).group(1))
    m = re.search(r'<meta name="description" content="([^"]*)"', t)
    desc = m.group(1) if m else ''
    out = ['<meta property="og:type" content="website">', '<meta property="og:locale" content="nl_NL">',
           '<meta property="og:site_name" content="CLFL">',
           '<meta property="og:title" content="%s">' % html.escape(title),
           '<meta property="og:description" content="%s">' % desc,
           '<meta name="twitter:card" content="summary">']
    if site:
        url = site + '/' + ('' if f == 'index.html' else f)
        out += ['<link rel="canonical" href="%s">' % url, '<meta property="og:url" content="%s">' % url,
                '<meta property="og:image" content="%s/assets/icon.png">' % site]
    return '<!--seo-->' + ''.join(out) + '<!--/seo-->'

THEME = ('<!--theme--><meta name="color-scheme" content="light"><style>html{background:#f3f8f5;color-scheme:light}'
         'html[data-theme=dark]{background:#11221b;color-scheme:dark}</style>'
         '<script>try{var d=document.documentElement,l=localStorage,t=l.getItem("clfl-theme")=="dark"?"dark":"light";'
         'd.dataset.theme=t;document.querySelector("meta[name=color-scheme]").content=t;'
         'if(l.getItem("clfl-rail")=="c"&&innerWidth>900)d.dataset.rail="c";if(l.getItem("clfl-nav")=="h"&&innerWidth<=900)d.dataset.nav="hidden";d.classList.add("np")}catch(e){}</script><!--/theme-->')
def dims(t):
    def f(m):
        tag = m.group(0)
        if ' width=' in tag: return tag
        src = re.search(r'src="(assets/[^"]+\.(?:jpg|png))"', tag)
        if not src or not os.path.exists(src.group(1)): return tag
        w, h = Image.open(src.group(1)).size
        return tag[:-1] + ' width="%d" height="%d">' % (w, h)
    return re.sub(r'<img\b[^>]*>', f, t)
pages = sorted(f for f in map(os.path.basename, glob.glob('*.html')) if f not in SKIP)
for f in pages:
    t = open(f).read()
    t = re.sub(r'<!--theme-->.*?<!--/theme-->', '', t, flags=re.S)
    t = re.sub(r'<script>try\{var d=document\.documentElement,l=localStorage;.*?</script>', '', t, flags=re.S)
    t = t.replace('data-theme="auto"', 'data-theme="light"')
    t = t.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + THEME, 1)
    t = re.sub(r'<!--seo-->.*?<!--/seo-->', '', t, flags=re.S)
    t = t.replace('</head>', seo(t, f) + '</head>', 1)
    s = side.replace('<a class="l" href="%s"' % active(f), '<a class="l" href="%s" aria-current=page' % active(f), 1)
    t, n = re.subn(r'<aside class="rail".*?</aside>', lambda m: s, t, count=1, flags=re.S)
    assert n == 1, f
    t = dims(t)
    open(f, 'w').write(t)

# 404
idx = open('index.html').read()
head = re.search(r'^.*?<head>', idx, re.S).group(0)
head += '<meta charset="utf-8">' + THEME + '<script>if(location.protocol!="file:")document.write(\'<base href="%s">\')</script>' % base
rest = re.search(r'<meta name="viewport".*?<title>', idx, re.S).group(0)
rest = rest[:-len('<title>')]
tail = re.search(r'<meta name="theme-color".*?</head>', idx, re.S).group(0)
tail = re.sub(r'<!--seo-->.*?<!--/seo-->', '', tail, flags=re.S)
tail = tail.replace('</head>', '<meta name="robots" content="noindex"></head>')
body = ('<body>\n<a class="skip" href="#main">Naar de inhoud</a>\n<div class="scrim" id="scrim"></div>\n'
        + side.replace('<a class="l" href="index.html"', '<a class="l" href="index.html"', 1) +
        '\n<main id="main" tabindex="-1"><section class="e404"><p class="num" aria-hidden="true">404</p>'
        '<h1>Pagina niet gevonden</h1><p class="lead">Fout 404: deze pagina is niet beschikbaar of is verplaatst.</p>'
        '<div class="term"><div class="bar"><i></i><i></i><i></i></div><pre><b>C:\\&gt;</b> cd PAGINA\nOngeldige map\n<b>C:\\&gt;</b> _</pre></div>'
        '<div class="anchors"><a class="btn p" href="index.html">Naar Home</a><a class="btn" href="contact.html">Contact</a></div></section></main>'
        '<footer>© 2026 CLFL · Gebouwd met zorg in Nederland</footer><script src="assets/app.js"></script></body></html>')
open('404.html', 'w').write(head + rest + '<title>Pagina niet gevonden · CLFL</title>'
     '<meta name="description" content="Deze pagina bestaat niet.">' + tail + body)

# robots + sitemap
robots = 'User-agent: *\nAllow: /\nDisallow: /ToDoWeb/\n'
if site:
    robots += 'Sitemap: %s/sitemap.xml\n' % site
    urls = ['' if f == 'index.html' else f for f in pages]
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join('<url><loc>%s/%s</loc></url>\n' % (site, u) for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write(robots)
print('klaar:', len(pages), 'pagina\'s, site_url =', site or '(leeg)')
