#!/usr/bin/env python3
"""Remove student name, student number, teacher names and cover date from the demo reports (no bars).
Run from the site root after demo-verslagen.py. Needs Pillow, lxml, pytesseract (Tesseract).
Edits the page images and .docx files in place. Always look at the pages afterwards."""
import glob, io, re, zipfile
import pytesseract
from PIL import Image, ImageDraw
from lxml import etree

PAT = re.compile(r"colin|lemmens|c\.l\.f|53429\d|lavi[cz]k|goo?s+en|goossens|min\s?shi|studentnummer|vistacollege", re.I)
MC = "{http://schemas.openxmlformats.org/markup-compatibility/2006}"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

def images():
    for f in sorted(glob.glob("assets/img/verslagen/*/p-*.jpg")):
        im = Image.open(f).convert("RGB")
        d = pytesseract.image_to_data(im, output_type=pytesseract.Output.DICT)
        lines = {}
        for i, t in enumerate(d["text"]):
            if t.strip():
                key = (d["block_num"][i], d["par_num"][i], d["line_num"][i])
                l, top = d["left"][i], d["top"][i]
                lines.setdefault(key, []).append((t, l, top, l + d["width"][i], top + d["height"][i]))
        boxes = [(min(w[1] for w in ws) - 8, min(w[2] for w in ws) - 8, max(w[3] for w in ws) + 8, max(w[4] for w in ws) + 10)
                 for ws in lines.values() if PAT.search(" ".join(w[0] for w in ws))]
        if not boxes:
            continue
        white = (255, 255, 255)
        if f.endswith("p-01.jpg"):  # cover: wipe the whole info block, its frame and the date
            ImageDraw.Draw(im).rectangle((0, min(x[1] for x in boxes) - 80, im.width, im.height), fill=white)
        else:  # other pages: cut the line out and move the text below it up
            end = 2150  # keeps the page number in place
            ink = im.crop((0, 0, im.width, end)).convert("L").point(lambda v: 255 if v < 235 else 0)
            bands = []  # [top, bottom] of every row of text
            for y in range(end):
                if ink.crop((0, y, im.width, y + 1)).getbbox():
                    if bands and y - bands[-1][1] <= 3:
                        bands[-1][1] = y + 1
                    else:
                        bands.append([y, y + 1])
            out = Image.new("RGB", (im.width, end), white)
            src = dst = 0
            for i, (top, bottom) in enumerate(bands):
                if any(top < x[3] - 10 and bottom > x[1] + 8 for x in boxes):
                    nxt = bands[i + 1][0] if i + 1 < len(bands) else end
                    out.paste(im.crop((0, src, im.width, top)), (0, dst))
                    dst += top - src
                    src = nxt
            out.paste(im.crop((0, src, im.width, end)), (0, dst))
            im.paste(out, (0, 0))
        im.save(f, quality=90, dpi=(200, 200))
        print(f, len(boxes), "lines removed")

def xml(data):
    return etree.tostring(data, xml_declaration=True, encoding="UTF-8", standalone=True)

def docx():
    for f in sorted(glob.glob("documenten/ms-dos/*.docx")):
        with zipfile.ZipFile(f) as z:
            parts = {n: z.read(n) for n in z.namelist()}
        bad = {}  # part name -> ids of links that point to a person
        for n, b in parts.items():
            if n.endswith(".rels"):
                root = etree.fromstring(b)
                for r in list(root):
                    if r.get("TargetMode") == "External" and PAT.search(r.get("Target")):
                        bad.setdefault(n.replace("_rels/", "").replace(".rels", ""), set()).add(r.get("Id"))
                        root.remove(r)
                parts[n] = xml(root)
        for n, b in list(parts.items()):
            if n.startswith("word/") and n.endswith(".xml"):
                root = etree.fromstring(b)
                for h in list(root.iter(W + "hyperlink")):
                    if h.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id") in bad.get(n, ()):
                        for child in list(h):
                            h.addprevious(child)
                        h.getparent().remove(h)
                # cover fields are linked to the file properties: unlink so Word cannot refill them
                for x in list(root.iter(W + "dataBinding")):
                    x.getparent().remove(x)
                # cover info boxes: remove the whole box
                for ac in list(root.iter(MC + "AlternateContent")):
                    if PAT.search("".join(t.text or "" for t in ac.iter(W + "t"))):
                        run = ac.getparent()
                        target = run if run.tag == W + "r" else ac
                        target.getparent().remove(target)
                # other text: remove the line, and the paragraph if nothing is left
                for p in list(root.iter(W + "p")):
                    segs = [[None, []]]
                    for el in p.iter(W + "t", W + "br"):
                        if next(el.iterancestors(W + "p")) is not p:
                            continue
                        if el.tag == W + "br":
                            segs.append([el, []])
                        else:
                            segs[-1][1].append(el)
                    hit = [g for g in segs if PAT.search("".join(t.text or "" for t in g[1]))]
                    for br, ts in hit:
                        for el in ts + ([br] if br is not None and br.get(W + "type") != "page" else []):
                            el.getparent().remove(el)
                    keep = list(p.iter(W + "t", W + "br", W + "drawing", W + "pict", W + "sectPr", W + "footnoteReference"))
                    if hit and not keep and p.getparent().tag == W + "body":
                        p.getparent().remove(p)
                for el in root.iter():
                    if el.get(W + "author"):
                        el.set(W + "author", "")
                parts[n] = xml(root)
            elif n.startswith(("docProps/", "customXml/")) and n.endswith(".xml"):
                root = etree.fromstring(b)
                for el in root.iter(etree.Element):
                    tag = etree.QName(el).localname
                    if tag in ("creator", "lastModifiedBy", "Company", "Manager", "created", "modified") or (el.text and PAT.search(el.text)):
                        el.text = ""
                for el in list(root.iter("{http://purl.org/dc/terms/}created", "{http://purl.org/dc/terms/}modified")):
                    el.getparent().remove(el)
                parts[n] = xml(root)
        with zipfile.ZipFile(f, "w", zipfile.ZIP_DEFLATED) as z:
            for n, b in parts.items():
                z.writestr(n, b)
        left = [n for n, b in parts.items() if n.endswith((".xml", ".rels")) and PAT.search(re.sub(r"<[^>]+>", "", b.decode("utf8", "ignore")))]
        print(f, "still found in:", left)

images()
docx()
