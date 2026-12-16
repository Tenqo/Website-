#!/usr/bin/env python3
"""Quick health check of the whole site in Chromium (run from the site root):
  python3 ToDoWeb/build/check.py
Checks every page at 5 widths: sideways scrolling, console errors, failed (404) requests,
sidebar present, no top/bottom bar. Also opens the photo lightbox for all photos on 3 widths
and checks that the caption never overlaps the photo or leaves the screen.
Needs: playwright (+ `playwright install chromium`). Prints PROBLEMS: none when all is fine."""
import glob,os,functools,http.server,threading,sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.getcwd()))
threading.Thread(target=srv.serve_forever,daemon=True).start(); base='http://127.0.0.1:%d/'%srv.server_port
pages=sorted(f for f in glob.glob('*.html') if f!='verslagen.html'); bad=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (320,390,820,1180,1440):
        pg=b.new_page(viewport={'width':w,'height':850}); errs=[]
        pg.on('console',lambda m: errs.append(m.text[:80]) if m.type=='error' else None)
        pg.on('response',lambda r: errs.append('%s %s'%(r.status,r.url[len(base):][:60])) if r.status>=400 and not r.url.endswith('favicon.ico') else None)
        for f in pages:
            pg.goto(base+f); pg.wait_for_timeout(200)
            if pg.evaluate('document.documentElement.scrollWidth-innerWidth')>1: bad.append((w,f,'sideways scroll'))
            if f!='404.html' and not pg.query_selector('aside.rail'): bad.append((w,f,'no sidebar'))
            if pg.query_selector('.topbar,.bottombar,nav.tabbar'): bad.append((w,f,'top/bottom bar found'))
        if errs: bad.append((w,'errors',sorted(set(errs))[:4]))
    for w,h in ((1280,800),(390,780),(360,640)):
        pg=b.new_page(viewport={'width':w,'height':h}); pg.goto(base+'fotografie.html'); pg.wait_for_timeout(300)
        n=pg.locator('.gal img').count(); pg.locator('.gal img').first.click(); pg.wait_for_timeout(350)
        for i in range(n):
            im=pg.locator('#lb img').bounding_box(); cp=pg.locator('.lbcap').bounding_box()
            if not(im['y']+im['height']<=cp['y']+1 and cp['y']+cp['height']<=h): bad.append((w,'lightbox overlap on photo',i+1))
            pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(90)
    b.close()
print('PROBLEMS:',bad or 'none')
