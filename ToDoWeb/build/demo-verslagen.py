#!/usr/bin/env python3
"""Make the short DEMO versions of the 6 MS-DOS reports from the full original .docx files.
Rule from the owner: max 2 chapters, and per chapter only the first 2 parts ("onderdelen").
The cover, table of contents, sources ("Bronvermelding") and word index stay.

Usage (from the site root):
  python3 ToDoWeb/build/demo-verslagen.py <folder-with-original-docx> <output-folder>
Needs: python-docx, lxml, LibreOffice (soffice), poppler (pdftoppm), Pillow.
Result per report <name>: <output>/<name>.docx (demo), <name>.pdf and <name>/p-NN.jpg (200 dpi).
Then copy:  <name>.docx -> documenten/ms-dos/<name>.docx   and   <name>/p-*.jpg -> assets/img/verslagen/<name>/
and update `data-n`, the thumbnails and the page counts in verslag-<name>.html, werkplaats.html and index.html.
The originals (full reports) are not in the repo; they are in git history (commit e5ece8c) or ask the owner.
Files are matched on a keyword in the file name (case-insensitive), see KEYS."""
import docx,re,subprocess,os,sys,shutil,copy,glob
from lxml import etree
from docx.oxml.ns import qn
if len(sys.argv)<3: sys.exit(__doc__)
SRC=sys.argv[1].rstrip('/')+'/'; OUT=sys.argv[2].rstrip('/')+'/'; os.makedirs(OUT,exist_ok=True)
KEYS=[('mappen','mappen-maken'),('doom','doom-installeren'),('wachtwoord','wachtwoord-instellen'),
      ('installerenmsdos','msdos-installeren'),('naamveranderen','naam-veranderen'),('fdisk','partities-maken')]
AFTER_SP=['ind','contextualSpacing','mirrorIndents','suppressOverlap','jc','textDirection','textAlignment','textboxTightWrap','outlineLvl','divId','cnfStyle','rPr','sectPr','pPrChange']
AFTER_SZ=['szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath']
def put(parent,el,after):
    names={qn('w:'+n) for n in after}
    for ch in parent:
        if ch.tag in names: ch.addprevious(el); return
    parent.append(el)
MK=re.compile(r'\s*Hoofd?stuk\s*(\d+)\s*onderdeel\s*(\d+)',re.I)
def txt(e): return ''.join(x.text or '' for x in e.iter(qn('w:t')))
def pdf(path):
    subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',os.path.dirname(path),path],capture_output=True)
    return path[:-5]+'.pdf'
def pages(p):
    n=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',p],capture_output=True,text=True).stdout).group(1))
    return [subprocess.run(['pdftotext','-f',str(i),'-l',str(i),'-layout',p,'-'],capture_output=True,text=True).stdout for i in range(1,n+1)]
def build(src,name):
    d=docx.Document(src); b=d.element.body
    # 1. keys
    cur=None; keys=[]; inside=set()
    for c in b:
        if c.tag==qn('w:p'):
            t=txt(c); m=MK.match(t)
            if m: cur=(int(m.group(1)),int(m.group(2)))
            elif re.match(r'\s*(Bronvermelding|Woorden)',t,re.I): cur=None
        elif c.tag in (qn('w:sdt'),qn('w:sectPr')):
            if c.tag==qn('w:sdt'):
                for q in c.iter(qn('w:p')):
                    mm=MK.match(txt(q))
                    if mm and 'PAGEREF' not in etree.tostring(q).decode(): inside.add((int(mm.group(1)),int(mm.group(2))))
            keys.append(None); continue
        keys.append(cur)
    allk=sorted({k for k in keys if k}|inside); chs=[]
    for k in allk:
        if k[0] not in chs: chs.append(k[0])
    chs=chs[:2]; keepk=set()
    for ch in chs:
        ons=sorted({k[1] for k in allk if k[0]==ch})[:2]
        keepk|={(ch,o) for o in ons}
    for c,k in zip(list(b),keys):
        if k is not None and k not in keepk: b.remove(c)
    # 2. TOC: drop entries of removed parts
    for sdt in b.findall(qn('w:sdt')):
        for p in list(sdt.iter(qn('w:p'))):
            m=MK.match(txt(p))
            if m and (int(m.group(1)),int(m.group(2))) not in keepk and 'PAGEREF' in etree.tostring(p).decode(): p.getparent().remove(p)
    for sdt in b.findall(qn('w:sdt')):
        for p in list(sdt.iter(qn('w:p'))):
            if 'Geen inhoudsopgavegegevens' in txt(p):
                for i,(ch,o) in enumerate(sorted(keepk)):
                    q=etree.Element(qn('w:p')); pPr=etree.SubElement(q,qn('w:pPr'))
                    tabs=etree.SubElement(pPr,qn('w:tabs')); tb=etree.SubElement(tabs,qn('w:tab')); tb.set(qn('w:val'),'right'); tb.set(qn('w:leader'),'dot'); tb.set(qn('w:pos'),'9060')
                    for part in ('Hoofdstuk %d Onderdeel %d: Wachtwoord op msdos'%(ch,o),None,str(i+2)):
                        r=etree.SubElement(q,qn('w:r'))
                        if part is None: etree.SubElement(r,qn('w:tab'))
                        else:
                            t=etree.SubElement(r,qn('w:t')); t.text=part
                    p.addprevious(q)
                p.getparent().remove(p)
    # lege alinea's vlak voor een paginawissel weghalen (voorkomt lege pagina door verschil Word/LibreOffice)
    def blank(e): return e.tag==qn('w:p') and not txt(e).strip() and '<w:drawing' not in etree.tostring(e).decode() and 'w:type="page"' not in etree.tostring(e).decode()
    def onlybreak(e): return e.tag==qn('w:p') and not txt(e).strip() and 'w:type="page"' in etree.tostring(e).decode() and '<w:drawing' not in etree.tostring(e).decode()
    for e in list(b):
        if onlybreak(e):
            pr=e.getprevious()
            while pr is not None and blank(pr):
                nxt=pr.getprevious(); pr.getparent().remove(pr); pr=nxt
            pPr=e.find(qn('w:pPr'))
            if pPr is None: pPr=etree.Element(qn('w:pPr')); e.insert(0,pPr)
            for old in pPr.findall(qn('w:spacing')): pPr.remove(old)
            sp=etree.Element(qn('w:spacing')); put(pPr,sp,AFTER_SP); sp.set(qn('w:before'),'0'); sp.set(qn('w:after'),'0'); sp.set(qn('w:line'),'20'); sp.set(qn('w:lineRule'),'exact')
            for r in e.findall(qn('w:r')):
                rp=r.find(qn('w:rPr'))
                if rp is None: rp=etree.Element(qn('w:rPr')); r.insert(0,rp)
                for old in rp.findall(qn('w:sz')): rp.remove(old)
                z=etree.Element(qn('w:sz')); put(rp,z,AFTER_SZ); z.set(qn('w:val'),'2')
    # 3. drop unused image rels
    body_xml=etree.tostring(d.element).decode()
    for rid,rel in list(d.part.rels.items()):
        if 'image' in rel.reltype and ('"%s"'%rid) not in body_xml: d.part.drop_rel(rid)
    path=OUT+name+'.docx'; d.save(path)
    return name,path,sorted(keepk)
def fix_toc(path):
    """zet paginanummers in de inhoudsopgave op de echte pagina (voettekst telt cover niet mee)"""
    p=pdf(path); pg=pages(p); d=docx.Document(path); changed=0
    for sdt in d.element.body.findall(qn('w:sdt')):
        for par in sdt.iter(qn('w:p')):
            m=MK.match(txt(par))
            if not m or not ('PAGEREF' in etree.tostring(par).decode() or (re.search(r'\d+$',txt(par)) and len(txt(par))<80)): continue
            pat=re.compile(r'Hoofd?stuk\s*%s\s*onderdeel\s*%s\b'%(m.group(1),m.group(2)),re.I)
            hit=[i for i,t in enumerate(pg) if i>=2 and pat.search(re.sub(r'\s+',' ',t))]
            if not hit: print('  geen pagina voor',m.group(0)); continue
            n=str(hit[0])   # fysieke pagina i+1, voettekst = i
            ts=[t for t in par.iter(qn('w:t'))]
            for t in reversed(ts):
                if (t.text or '').strip().isdigit():
                    if t.text!=n: t.text=n; changed+=1
                    break
    d.save(path); return changed
if __name__=='__main__':
    for f in sorted(glob.glob(SRC+'*.docx')):
        low=os.path.basename(f).lower().replace('_','')
        hit=[n for k,n in KEYS if k in low]
        if not hit: print('skip (no keyword match):',f); continue
        name,path,k=build(f,hit[0]); c=fix_toc(path); p=pdf(path); pg=pages(p)
        od=OUT+name; os.makedirs(od,exist_ok=True)
        for x in glob.glob(od+'/p-*'): os.remove(x)
        subprocess.run(['pdftoppm','-r','200','-jpeg','-jpegopt','quality=86,optimize=y',p,od+'/p'],check=True)
        for x in glob.glob(od+'/p-*.jpg'):
            n=int(x.rsplit('-',1)[1][:-4]); os.rename(x,'%s/p-%02d.jpg'%(od,n))
        print(name,'| kept parts',k,'| pages',len(pg),'| TOC numbers fixed',c)
