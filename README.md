# CLFL website

Portfolio website of a Dutch ICT student (computer technology). Static multi-page site, **in Dutch**: plain HTML, one CSS file, two small JS files. No framework, no external libraries, no trackers.

> **Status (2026-12-16):** steps 1 to 3 of the plan are done and wait for the owner's OK. Many extra rounds were done on request (section 10). **Do not start step 4 without the owner's OK and a step list.**
> GitHub: `Tenqo/Website-` (currently public). `main` = current build, `Old-website-Build` = the old site, for reference only.
> This is the **only** README. `ToDoWeb/README.md` just points here.

## Contents
1. [Read this first](#1-read-this-first-for-any-ai) · 2. [Owner's rules](#2-the-owners-rules) · 3. [The site at a glance](#3-the-site-at-a-glance) · 4. [Files](#4-files) · 5. [How to work on it](#5-how-to-work-on-it) · 6. [How things work](#6-how-things-work) · 7. [Content rules](#7-content-rules) · 8. [Open items](#8-open-items-waiting-on-the-owner) · 9. [Plan](#9-plan-and-status) · 10. [Changelog](#10-changelog) · 11. [Old site](#11-old-site-reference) · 12. [Talking to the owner](#12-talking-to-the-owner)

---

## 1. Read this first (for any AI)
1. Read sections 2 and 8 before you do anything. **Do not redo a full analysis**; this file already has it.
2. Do only what the owner asks. Test it. Update this README. Report short.
3. The menu lives in **one** file: `ToDoWeb/build/sidebar.html`. After changing it (or any page head), run `python3 ToDoWeb/build/build.py`.
4. After every change run `python3 ToDoWeb/build/check.py`. It must print `PROBLEMS: none`.
5. After every owner message, hand over: a **new zip** of the folder `clfl-website` (including `ToDoWeb/`) and an **HTML preview artifact** (`single-file.py`).
6. **Never invent** personal info, experience, qualifications or project details (section 7).
7. Zip, build and check tools need: Python 3, Pillow, Playwright (Chromium). Demo script also needs python-docx, LibreOffice and poppler.

### Where do I change X?
| I want to change | Go to |
|---|---|
| Menu items | `ToDoWeb/build/sidebar.html`, then `build.py` |
| Text on a page | that page's `.html` (pages are written by hand, no templates) |
| Colors, radius, spacing | tokens at the top of `assets/style.css` |
| Photo title, text, category, Instagram link | `data-t`, `data-d`, `data-c`, `data-ig` on the `<img>` (section 6.3) |
| Instagram profile used when a photo has no own link | `IG_PROFILE` in `assets/app.js` |
| Add a photo | file in `assets/foto/`, a `<figure>` in `fotografie.html` (with `data-cat` and the data attributes), then `build.py` (adds width and height) |
| Add a page | copy a page, add it to `sidebar.html`, run `build.py` |
| Domain (canonical, sitemap) | `"site_url"` in `ToDoWeb/build/config.json`, then `build.py` |
| 404 page text | `ToDoWeb/build/build.py` (block `# 404`), then run it |
| Demo reports | `ToDoWeb/build/demo-verslagen.py` (section 6.4) |

---

## 2. The owner's rules
These apply to every step.
1. **Only the sidebar is navigation, on every device.** Never a top bar or bottom bar. Small screens use the same sidebar (section 6.1).
2. **Always light by default, no flashes** (epilepsy safe). Dark mode only if the visitor picks it. Animations are small and slow, never blinking or fast.
3. Fully responsive: iPhone, Android, iPad, tablets, laptop, desktop. Same look and functions everywhere.
4. Keep existing info and features. **Do not invent** anything personal.
5. **Reports: demo versions only** (max 2 chapters, first 2 parts of each). Never publish the full reports.
6. Work step by step: README first, one step, test, update README, short report, **wait for OK**.
7. After every message: new zip (with `ToDoWeb/`) and a preview artifact.
8. `ToDoWeb/` and `README.md` must **not** go to the live server (internal notes). `.htaccess` blocks both on STRATO; on Cloudflare Pages or Netlify just don't upload them.
9. The site language is Dutch. Chat with the owner is English (sometimes Dutch).

---

## 3. The site at a glance
13 pages + a generated 404. Sidebar items (same on all pages): Home, Over mij, CV, Werkplaats, Foto's, Contact.

| Page | What is on it |
|---|---|
| `index.html` Home | Hero (buttons incl. "CV"), "Wat ik oefen" (5 cards), "Mijn MS-DOS-verslagen" (4 of the 6), "Onderweg met de camera" (7 photos), "In het kort", "Ontdek de site" (5 cards), closing block with contact and CV |
| `over.html` Over mij | Who I am, field (ICT hardware), languages, outside work (photography, gaming, travel), internship Relim, own project NumCals (GitHub `Tenqo/NumCals`), certificate |
| `cv.html` CV | Timeline Opleiding and Werkervaring; side column with certificate (status: expired), languages, skills, interests. Print-friendly (Ctrl/Cmd+P) |
| `werkplaats.html` Werkplaats | Five check tabs (Beeld, Geluid, Netwerk, Updates, Opslag) + cards, tools, skills (5 cards), all 6 reports, "Zelf proberen" (Word Online, VirtualBox, FreeDOS). Anchors: `#controle #gereedschap #vaardigheden #verslagen #zelf-proberen` |
| `fotografie.html` Foto's | 16 photos, 3 categories with filter: Techniek en IT (3), Dieren (6), Gebouwen en verkeer (7). Lightbox with caption and Instagram button |
| `contact.html` Contact | 3 cards + form (name, e-mail, reason, message, honeypot). **No backend yet** (section 8) |
| `verslag-<name>.html` (6) | Document viewer for one demo report |
| `verslagen.html` | Only a redirect to `werkplaats.html#verslagen` |
| `404.html` | Generated by `build.py`, `noindex`, same sidebar, big 404, buttons to Home and Contact |

The six reports (demo versions):

| Name (file) | Pages | Kept parts |
|---|---|---|
| `msdos-installeren` | 8 | ch. 1 parts 1-2, ch. 2 parts 1-2 |
| `partities-maken` | 8 | ch. 1 parts 1-2, ch. 2 parts 1-2 |
| `doom-installeren` | 6 | ch. 1 parts 1-2, ch. 2 parts 1-2 |
| `mappen-maken` | 6 | ch. 1 parts 1-2 |
| `naam-veranderen` | 6 | ch. 1 parts 1-2 |
| `wachtwoord-instellen` | 6 | ch. 1 parts 1-2 |

Viewer features: previous/next, page number, zoom 50 to 300%, fit width/height, continuous reading, thumbnails, fullscreen, print, Word download, keyboard shortcuts, swipe, remembers the last page.

---

## 4. Files
```
index, over, cv, werkplaats, fotografie, contact .html     hand-written pages
verslag-<name>.html (6)    verslagen.html (redirect)    404.html (generated)
assets/style.css           all styling, 7 numbered sections, tokens at the top
assets/app.js              theme, sidebar, settings, lightbox, tabs, filter, reveal, contact form, photo columns
assets/viewer.js           the report viewer (only on verslag pages)
assets/icon.png            logo (192 px)
assets/foto/               16 photos
assets/img/verslagen/<name>/p-NN.jpg    report pages as images (1654x2339, 200 dpi)
documenten/ms-dos/<name>.docx           the 6 demo Word files (download buttons)
robots.txt  sitemap.xml  _headers (Cloudflare/Netlify)  .htaccess (STRATO)
ToDoWeb/build/             tools (section 5), never upload
ToDoWeb/README.md          pointer to this file
```
About 20 MB. No build step is needed to *run* the site; the tools only keep the pages consistent.

---

## 5. How to work on it
Run everything from the site root (the folder with `index.html`).

| Command | What it does |
|---|---|
| `python3 ToDoWeb/build/build.py` | Copies `sidebar.html` into every page and sets the active link; writes the managed head blocks (`<!--theme-->`, `<!--seo-->`); adds `width`/`height` to local images; regenerates `404.html` and `robots.txt`; writes `sitemap.xml` only when `site_url` is set. Safe to run many times. |
| `python3 ToDoWeb/build/check.py` | Opens every page at 320, 390, 820, 1180, 1440 px: sideways scroll, console errors, failed requests, sidebar present, no top/bottom bar. Also tests the lightbox on all photos at 3 sizes. Must say `PROBLEMS: none`. |
| `python3 ToDoWeb/build/single-file.py out.html [quality]` | Whole site as **one** HTML file (images embedded, navigation via `#home`, `#cv`, `#verslag-...`). For the preview artifact. Default JPEG quality 80, about 11 MB. The artifact limit is 16 MB, so pass `70` if it grows. In this version the Word downloads and the contact form do not work (no server). |
| `python3 ToDoWeb/build/demo-verslagen.py <originals> <out>` | Rebuilds the demo reports from the full `.docx` files (section 6.4). |
| `python3 ToDoWeb/build/redact.py` | Removes student name, student number, teacher and classmate names and the cover date in the report images and `.docx` files (section 6.4). Needs Tesseract and lxml. |

**Delivering:** `cp -r` the folder to `clfl-website`, remove `.git`, `zip -r clfl-website.zip clfl-website`. Publish the `single-file.py` output as the artifact (update the existing artifact, do not make a new one each time).

**Testing:** done with Chromium (Playwright). There are **no real-device tests**. Say so when you report.

**Deploying:** upload everything except `ToDoWeb/` and `README.md`. STRATO uses `.htaccess` (404 page, security headers, caching, blocks `/ToDoWeb` and `/README.md`). Cloudflare Pages/Netlify use `_headers` and `404.html`. Not tested on a real server. No CSP header is set on purpose (could block inline scripts and styles without a server test).

---

## 6. How things work

### 6.1 Sidebar
- One source: `ToDoWeb/build/sidebar.html`. Active page = `aria-current=page` on the link (report pages mark "Werkplaats").
- **Desktop (>900 px):** fixed, 264 px; collapses to a 72 px icon strip with the button top right (remembered in `clfl-rail`).
- **Small screens (<=900 px):** three states: icon strip (72 px) → tap the button → wide menu over the page with a dark scrim → tap again → **fully hidden** (content uses the full width). A small edge on the left brings it back (tap, hover, keyboard, or swipe from the left edge). Esc or tapping outside closes the wide menu back to the strip. Hidden state is remembered in `clfl-nav` = `h` and is correct from the first paint.
- Settings button (gear) at the bottom opens a pop-over: theme (Licht/Donker), text size 90 to 130%, less motion, "Standaard herstellen".

### 6.2 Theme and no flashes
- Default is **light**. There is no "Auto". Dark only if the visitor picks it (`clfl-theme` = `dark`). A stored old "auto" counts as light.
- `build.py` writes a `<!--theme-->` block at the start of every `<head>`: `meta color-scheme`, an inline background and the theme script, **before** the stylesheet. So the first paint is never dark, even with a dark phone and a slow connection. Do not remove it.
- Page entrance fade starts at 60% (not 0%). Class `np` on `<html>` switches transitions off for the first frames. `prefers-reduced-motion` and the "Minder beweging" switch turn motion off.

### 6.3 Photos and lightbox
- Photos: `assets/foto/`. Gallery columns are balanced by `app.js` so all columns end at the same height; photos are never cropped. Home: swipe row on phones (<640 px), column grid above.
- Click a photo → lightbox: previous/next, counter, arrow keys, swipe, Esc. Under the photo is a caption panel: category, title, description, then the counter and the Instagram button.
- Every photo `<img>` carries:
  - `data-c` category, `data-t` title, `data-d` description (no `data-t` → falls back to `alt`)
  - `data-ig` link to that photo's Instagram post (`https://www.instagram.com/p/...`). **Empty for now**, so every photo links to the profile in `IG_PROFILE` (`https://www.instagram.com/niet.colm/`, given by the owner). Only `instagram.com` links are accepted; if nothing is set the button hides.
- The Instagram link opens with `window.open` in a new tab. Instagram refuses to load inside another page (that is why it fails inside the preview artifact; on the real site it works).
- Each photo has a short, professional title (`data-t`) and one short quote line (`data-d`, shown in italics between quote marks). Keep titles to 2 to 4 words and the quote to one short line. They were **written by an AI from what is visible in each photo**, without place names or species that are not clearly visible. The owner should check them.

### 6.4 Reports and the demo rule
- Rule: max 2 chapters; per chapter only the first 2 parts. Cover, table of contents, sources and word index stay. Red arrows and boxes are part of the screenshots.
- `demo-verslagen.py` does it: removes the other parts from the `.docx`, fixes the table of contents (entries and page numbers), removes unused images, renders PDF (LibreOffice) and JPEGs (200 dpi). `wachtwoord-instellen` had a broken empty contents page; the script builds a real one.
- After running: copy the `.docx` to `documenten/ms-dos/`, the JPEGs to `assets/img/verslagen/<name>/`, then update `data-n`, the thumbnails and the "N pagina's" text in `verslag-<name>.html`, `werkplaats.html` and `index.html`.
- The full originals are not in the repo: git history (`git show e5ece8c:documenten/ms-dos/<name>.docx`) or ask the owner.

- **Privacy:** no student name, student number, teacher or classmate names in the reports. After rebuilding demo reports, copy them in (step above), then run `redact.py` and **look at every page**. It finds names by text recognition with a fixed list (`PAT` in the script), so add new names there.

### 6.5 Contact form
Validation before sending, button shows "Versturen…" and is disabled, status message under the button (read by screen readers), draft (name, e-mail, reason, message) kept on the device in `clfl-concept` until sent. Without JavaScript it is a plain form. It posts to `/api/contact`, which **does not exist yet**: the visitor sees an error message and nothing is lost. The old site had a Cloudflare Worker (Resend e-mail, KV rate limit, validation) in branch `Old-website-Build`, file `cloudflare/_worker.js`.

### 6.6 Accessibility and extras
Skip link ("Naar de inhoud"), back-to-top button, 44 px tap targets, focus rings, arrow keys in tabs, external links announce "(opent in een nieuw tabblad)", print stylesheet (hides sidebar and buttons), unique `<title>` and description per page, `decoding="async"` on lazy images.

### 6.7 Grids
Card grids use `.grid.g3/.g4/.g5/.g6` (match the number of cards) so the last row is never half empty: 1 column <560 px, 2 columns 560 to 899 px, 3 columns from 900 px, Home 4 from 1380 px.

### 6.8 Look
Light green `#f3f8f5`, accent `#0b7a52`; dark `#11221b` with `#4fd69c`. Headings Georgia (serif), text system font, no web fonts. Radius 18/12 px, content column max 1120 px.

### 6.9 localStorage keys
| Key | Meaning |
|---|---|
| `clfl-theme` | `dark` if the visitor chose dark, otherwise light |
| `clfl-rail` | desktop sidebar collapsed (`c`) or expanded (`e`) |
| `clfl-nav` | small screens: `h` = hidden |
| `fs` | text size (90 to 130) |
| `mo` | less motion on/off |
| `clfl-concept` | unsent contact form draft |
| `pg-<report>` and others in `viewer.js` | last page, view mode of the report viewer |

---

## 7. Content rules
- All text comes from: the first new build, the old site (branch `Old-website-Build`), or the owner. Where something was added, it was copied from the old site.
- CV schools "Brandenberg College" and "Yuverta College Heerlen" come from the new build; the old site did not name them.
- Photo captions are AI descriptions of what is visible (section 6.3).
- Not on the site on purpose or not yet: search, Steam page, separate Projects page (NumCals is on Over mij), status/maintenance/thank-you pages, cookie or privacy page, breadcrumbs.

---

## 8. Open items (waiting on the owner)
| # | Item | Notes |
|---|---|---|
| 1 | **Old files with names still online** | Removed in this build (see changelog). The old images and `.docx` are still in the GitHub history and `Old-website-Build` may have them too. Make the repo private or remove them from history. Replace the files on any server where the old ones were uploaded. |
| 2 | **Wrong cover titles (F3, F4)** | "Mappen maken" cover says *Msdos Naam Veranderen*; "Naam veranderen" says *Bewerken Msdos*; typos "Partitie s Maken", "Simpel en invoudig"; the info box on two covers is cut off. |
| 3 | **Domain** | Needed for `canonical`, `og:url`, a valid absolute `sitemap.xml` (the current one is relative, so invalid). Fill `site_url` in `config.json`, run `build.py`. |
| 4 | **Contact backend** | `/api/contact` does not exist (section 6.5). Where should it run (Cloudflare Worker + Resend as before)? Which fields? |
| 5 | **Instagram links per photo** | `data-ig` is empty; all photos go to the profile. |
| 6 | **Photo captions** | Owner to check the AI-written texts. |
| 7 | **GitHub** | The repo is public and contains `ToDoWeb/` and this README (internal notes). Make it private or remove those. `main` may be behind the latest zip: put the zip on `main`. |
| 8 | **Server test** | 404 page, `.htaccess` and `_headers` are untested on the real hosting. |
| 9 | **CV dates (F6)** | Check once: vmbo until May 2026, diploma July 2026, ICT study from Sept 2026, internship April 2025, Jumbo until Sept 2025 (old site said "summers 2024 and 2025"). |
| 10 | **Old questions** | Keep the light green style or bring back the dark lime one? Steam and Projects back? Certificate "Kleine blusmiddelen" (expired 7-5-2026) shown as expired (current) or removed? The owner also said there are six steps but never sent the list for steps 3 to 6. |
| 11 | **Two versions of the Word files (F5)** | Old and new `.docx` differed; unclear which is final. |

---

## 9. Plan and status
Done, waiting for formal OK: step 1 (inventory), step 2 (content, navigation), step 3 (foundation: one sidebar source, SEO tags, robots, 404). Provisional plan for the rest (until the owner sends the real list):
- **Step 4** navigation and responsive polish: breadcrumb or back link in reports.
- **Step 5** restore content: Projects page (NumCals), maybe Steam.
- **Step 6** contact and safety: working form, privacy statement, security headers on the real server.
- **Step 7** look: choose identity, self-hosted web font, WebP/AVIF and `srcset`, Lighthouse above 95.
- **Step 8** final check: real phones and tablets, keyboard, screen reader, 200% zoom, links, downloads, go live.

---

## 10. Changelog
All rounds happened between 2026-12-14 and 2026-12-16. Newest first.

- **Projects page:** new `projecten.html` (NumCals, screenshots from its repo, GitHub card), also on Home. License corrected to AGPL-3.0. Previous/next buttons at the bottom of main pages (`app.js`). GitHub card has a letter instead of the profile photo.
- **Dark mode reverted:** back to the original colors, backgrounds only slightly lighter. Replaces the softer version below.
- **Text removed, not barred:** name, student number, teacher and classmate names and the cover date are gone from images and `.docx` (no grey bars or block characters). Replaces the earlier bar version.
- **Softer dark mode:** lighter, greener colors; DOS window has its own border in dark mode.
- **Opening from disk:** `404.html` only sets its base path on a server. Always hand over the **full** site zip: a changed-files zip on its own shows broken report pages.
- **404 fits one screen:** no scrolling at 320 to 1920 px wide (tested in Chromium); the DOS window hides when the screen is under 700 px high. Preview has no extra buttons; open the 404 with `#404`.
- **404 cards removed:** the "Of kies een pagina" block is gone and `404-cards.html` is no longer used.
- **404 redesign:** big centered "404", text that the page is unavailable or moved, small DOS window like on Home, buttons centered. Text lives in `build.py`, styling at the end of `style.css`.
- **Names covered in all 6 reports (2026-12-16):** student name, student number and teacher on the covers; teacher and classmate names (and the classmate's number) in the source lists. Page images got grey bars (11 pages), `.docx` files got block characters. Also removed: personal links (mail and school SharePoint) and author info in the Word file properties. New tool `redact.py`. `check.py` passed; Word files checked in LibreOffice only, not in Microsoft Word.
- **Photo titles and quotes:** all 16 titles rewritten shorter and more professional (e.g. "Op verkenning", "Otter op de rug", "Plein in het zonlicht"), the long description became one short quote line.
- **Photo lightbox redesign:** caption panel (category, title, text), calmer Instagram button (small rounded rectangle with text, not a big circle), darker blurred backdrop, soft photo shadow, gentle crossfade. Instagram profile set as fallback link. Tested on all 16 photos at 1280, 390 and 360 px.
- **Tools and docs:** README rewritten into one file; new `check.py` and `demo-verslagen.py`; `single-file.py` JPEG quality raised from 58 to 80; `build.py` then kept the 404 cards (they used to be lost on every run); `.htaccess` also hides `README.md`.
- **Fill-in round:** Home sections ("In het kort", "Ontdek de site", closing block), all five Werkplaats checks as cards, Contact cards, 404 cards, photo columns of equal height.
- **Refresh round:** `width`/`height` on images (no layout jumps), `_headers` and `.htaccess`, `maxlength` on the contact form.
- **QOL round:** contact form checks and draft saving, "Standaard herstellen", swipe lightbox with preloading, external link notice, print style, equal grid rows, photos no longer cropped (iPad), sidebar three states on small screens, one-file build.
- **Light default and no flashes**, softer page entrance, new calm animations.
- **Demo reports redone** from the real `.docx` files at 200 dpi; Home trimmed to 4 reports and gained "Wat ik oefen".
- **Step 3:** one sidebar source (`sidebar.html` + `build.py`), Open Graph tags, `robots.txt`, `404.html`.
- **Step 2:** better CV, Werkplaats and Verslagen merged into one page, all 16 photos with filter, much more info from the old site, skip link, back-to-top, lightbox, no top bar (sidebar only).
- **Demo reports + unique descriptions** (before step 2), **step 1** inventory.

---

## 11. Old site reference
Branch `Old-website-Build` (about 40 pages): extra pages for experience, projects, Steam, search, status, maintenance, thank-you; components CSS per part; `cloudflare/_worker.js` (contact via Resend, rate limit via KV, Steam API, security headers, maintenance mode); 21 photos (16 are used now); dark green with lime accent, serif headings with slanted accent words. It also holds old clutter (`*.tmp.png`, four `shared-style-*.css` versions, a legacy worker). Use it as a source of text and ideas, not as code to copy.

Other findings from step 1 (still true): foto's have no `srcset`; report images could be WebP/AVIF; there is no privacy statement although there is a contact form.

---

## 12. Talking to the owner
The owner writes mostly English, sometimes Dutch. Preferred style: **casual, short, simple words**, laid-back American tone but kid-friendly, no long dashes, no over-politeness. Say what you did, what is still open, and ask at most one question. Always mention what you did **not** test (real devices, real server). If the owner writes Dutch, answer in Dutch.
