# CLFL website

Static multi-page website (Dutch).

- `main`: current build (clfl-website test build 1)
- `Old-website-Build`: previous website, kept for reference

The full project log from `ToDoWeb/README.md` is included below (the original file stays in `ToDoWeb/`).

---

# ToDoWeb — CLFL website: inventarisatie en verbeterplan

Status: **stap 1 (inventarisatie + plan) en stap 2 (ontwerp + navigatie, incl. herijking) afgerond** · laatst bijgewerkt: 14-12-2026
Wacht op akkoord van de opdrachtgever voor stap 3.

> **Voor een volgende AI:** lees eerst §8 (werkwijze, regels, technische notities en logboek). Doe geen nieuwe totaalanalyse; §1 t/m §7 beschrijven de situatie *vóór* stap 2 en blijven als achtergrond staan.

## 0. Afspraken

| Onderwerp | Afspraak |
|---|---|
| Nieuwe site | `clfl-website.zip` (statische HTML, 13 pagina's) |
| Oude site | `OldWebsiteClfl.zip` (statische HTML + Cloudflare Worker) |
| Werkwijze | Eerst inventariseren en plannen, daarna in kleine, afgesproken stappen bouwen |
| Taal van de site | Nederlands |
| Basisinstructie | Er is geen apart instructiebestand meegestuurd. Het bericht van de opdrachtgever is als basisinstructie gebruikt. **Graag aanleveren als er meer afspraken zijn.** |
| `ToDoWeb/README.md` | Bestond nog niet, is nu aangemaakt. Dit is het centrale logboek. |

## 1. Projectstructuur

### Nieuwe site (`clfl-website`) — 13 HTML-pagina's, 28 MB
```
index.html  over.html  cv.html  werkplaats.html  verslagen.html
fotografie.html  contact.html  sitemap.xml
verslag-{msdos-installeren, partities-maken, mappen-maken,
         naam-veranderen, wachtwoord-instellen, doom-installeren}.html
assets/style.css (10 KB, alles in één bestand)
assets/app.js (thema, instellingen, lightbox, tabs, paginaovergang)
assets/viewer.js (documentviewer: zoom, thumbnails, print, fullscreen)
assets/icon.png (192×192)   assets/foto/ (8 foto's, 2,6 MB)
assets/img/verslagen/<verslag>/p-NN.jpg (96 pagina-afbeeldingen, 6,7 MB)
documenten/ms-dos/*.docx (6 volledige Word-verslagen, 22 MB)
```
Geen build-stap, geen framework, geen externe bibliotheken. Elke pagina herhaalt zelf de volledige sidebar/header (geen include).

### Oude site (`OldWebsiteClfl`) — ± 40 pagina's
- Pagina's: index, over, cv, ervaring, projecten, werkplaats (+ vaardigheden, zelf-proberen, demo's), fotografie, contact, bedankt, steam, zoeken, status, maintenance, info, persoonlijke-website, github-style-preview.
- `assets/components/` (CSS per component), `assets/responsive/{desktop,tablet,mobile}.css`, `assets/shared/` (gehashte CSS/JS), `assets/vendor/{jszip,docx-preview}`.
- `cloudflare/_worker.js`: contactformulier (Resend e-mail, rate-limit via KV, validatie), Steam-API (`/api/steam/*`), beveiligingsheaders, onderhoudsmodus.
- `documenten/ms-dos/` (volledige verslagen) en `documenten/ms-dos/demo/` (ingekorte versies + 1 pdf).
- Foto's: 21 bestanden (dieren 6, gebouwen 7, techniek 3, e-mailafbeeldingen 4, merk 2).
- Bevat ook oude rommel: `*.tmp.png`, vier verschillende `shared-style-*.css`-versies, legacy worker, `github-style-preview.html`.

## 2. Inventarisatie nieuwe site

### 2.1 Pagina's en functionaliteiten
| Pagina | Inhoud | Functie |
|---|---|---|
| Home | Hero "Ik werk graag met computers", 3 chips, nep-DOS-venster, 6 verslagkaarten, fotorij (7 foto's) | Carrousel met pijlen, lightbox |
| Over mij | Korte tekst, 3 "wat ik graag doe"-blokken | — |
| CV | Tijdlijn: stage Relim, Jumbo, opleiding ICT (sept 2026–heden), vmbo Brandenberg, vmbo Yuverta | — |
| Werkplaats | Tabs Beeld/Geluid/Netwerk/Updates/Opslag + 3 gereedschapskaarten | Tabs wisselen één tekstregel |
| Verslagen | Overzicht van 6 MS-DOS-verslagen | Kaarten naar viewer |
| 6× verslag | Paginaviewer: vorige/volgende, paginanummer, zoom 50–300%, passen op breedte/hoogte, doorlopend lezen, thumbnails, fullscreen, print, Word-download, sneltoetsen, swipe, onthoudt laatste pagina | Sterkste onderdeel van de site |
| Foto's | 7 foto's in horizontale rij | Lightbox |
| Contact | Formulier (naam, e-mail, onderwerp, bericht, honeypot) | Post naar `/api/contact` |
| Overal | Instellingen: licht/donker/auto, tekstgrootte (90–130%), minder beweging | Opslag in localStorage |

### 2.2 Navigatie en sidebar
- Desktop (>900 px): vaste linkerzijbalk van 248 px met logo, 7 items (Home, Over mij, CV, Werkplaats, Verslagen, Foto's, Contact) met icoon, actieve staat in groen, instellingen-knop onderaan.
- ≤ 900 px: sidebar wordt een **onderbalk** met iconen + labels (ook op tablets).
- Verslagpagina's tonen de sidebar óók, naast een eigen werkbalk.
- Paginawissel met korte fade (180 ms) via JS; werkt via `window.__nav` of gewone link.
- Geen zoekfunctie, geen breadcrumbs, geen "terug naar boven", geen footer-navigatie.

### 2.3 Vormgeving
- **Kleur:** lichtgroen (`#f3f8f5`) met donkergroen accent `#0b7a52`; donker thema `#0c1a14` met `#4fd69c`. Verslagpagina's zijn blauw (Word-omslag). Frisse, rustige uitstraling.
- **Typografie:** koppen Georgia (serif), tekst Segoe UI/systeemfont; code in monospace. Geen webfonts, dus snel maar generiek.
- **Beeld:** weinig eigen merkbeeld; icoon 192 px; vrijwel geen illustraties behalve het DOS-venster. Foto's in vierkant/staand uitgesneden.
- **Oude site ter vergelijking:** donkergroen met limoengroene accenten (`#a6ff4d`), serif-koppen met schuine accentwoorden, wordmark-logo, techniek-illustratie, zoekbalk en thema-/instellingenknoppen rechtsboven. Veel karakter, maar zwaar (aparte CSS per component, 4 gedupliceerde stijlbestanden).

### 2.4 Projecten, documenten, verslagen, persoonlijke info
- **Verslagen (6):** MS-DOS installeren (24 p.), Partities maken (16), Mappen maken (8), Naam veranderen (10), Wachtwoord instellen (9), Doom installeren (18). Elk als paginabeelden + volledig `.docx`.
- **Projecten:** NumCals (Flutter-rekenmachine, GitHub Tenqo/NumCals) en Steam-bibliotheek stonden op de **oude** site; ze ontbreken nu volledig.
- **Persoonlijk:** werkgevers/opleidingen/periodes op CV; certificaat "Kleine blusmiddelen" (verlopen 7-5-2026), talen en vaardigheden stonden op de oude Over/CV-pagina en ontbreken nu.
- **Gevoelig:** alle verslag-omslagen (in de paginabeelden én de `.docx`) tonen **volledige naam, studentnummer en naam van de docent** met datum. Dat staat nu publiek.

### 2.5 Werking per apparaat (gemeten in Chromium: 1440×900, 820×1180, 390×844)
| Controle | Desktop | Tablet | Mobiel |
|---|---|---|---|
| Horizontaal scrollen | geen | geen | geen |
| Console-/laadfouten | geen | geen | geen |
| Aanraakdoelen < 40 px | geen | geen | geen |
| Navigatie | zijbalk | onderbalk | onderbalk |
| Aandachtspunt | — | zijbalk had hier kunnen blijven (820 px is breed genoeg) | labels "Werkplaats" en "Verslagen" lopen in elkaar |
Verder ziet het er netjes uit; de verslagviewer werkt goed met swipe en pinch.

## 3. Wat werkt goed
- Zeer snelle, lichte statische site; geen trackers, geen externe scripts.
- Documentviewer is volwaardig (zoom, thumbnails, print, sneltoetsen, laatste pagina onthouden).
- Thema, tekstgrootte en "minder beweging" (toegankelijkheid), `prefers-reduced-motion` gerespecteerd.
- Schone, consistente structuur en goede semantiek (`aria-current`, `aria-label`, alt-teksten, focus-stijlen).
- Responsief zonder horizontaal scrollen; safe-area-insets voor iPhone.
- Rustige kleur, goede leesbaarheid.

## 4. Wat ontbreekt (t.o.v. oude site en een complete portfolio) — stand na stap 1
1. **Contactformulier werkt niet lokaal/zonder backend:** post naar `/api/contact`, maar `_worker.js` zit niet in de nieuwe zip; geen verzendfeedback, geen foutmelding, geen bedankpagina. Zichtbare ontwikkeltekst "Het formulier werkt op de echte website (STRATO en Cloudflare)".
2. **Projecten/NumCals** en **Steam** zijn verdwenen.
3. **Over mij/CV zijn uitgekleed:** certificaat, talen, vaardigheden, omschrijvingen per baan/stage ontbreken.
4. **Werkplaats is dun:** vijf tabs met één zin; de oude pagina "ICT-vaardigheden" (koppeling met kwalificatiedossier ICT-medewerker) is weg.
5. **Fotografie:** 8 van 21 foto's; geen categorieën (techniek, dieren, gebouwen); `moederbord.jpg` staat in de map maar wordt nergens gebruikt; ontbrekend: makaak, dier-in-het-groen, otter-zwemmen, straatbeeld, straat-in-de-stad, gebouwen-en-lucht, besturingskast, industriële installatie.
6. **Zoeken, statuspagina, onderhoudspagina, bedankpagina, 404** ontbreken.
7. **Cookie-/privacyinformatie** ontbreekt (oude site had consent-component). Er is geen privacyverklaring, terwijl er een contactformulier is.
8. **SEO/meta:** geen `canonical`, Open Graph, `robots.txt`; sitemap gebruikt relatieve URL's (`/index.html`), ongeldig volgens de standaard; verslagpagina's niet in sitemap.
9. **Beveiligingsheaders** (Worker van oude site) zijn niet meegenomen.
10. Logo/wordmark van de oude site (768 px) vervangen door klein icoon van 192 px.

## 4b. Fouten en risico's gevonden
| # | Ernst | Bevinding |
|---|---|---|
| F1 | **Hoog (privacy)** | Naam, studentnummer en docent staan publiek op alle omslagen (afbeeldingen + `.docx`). |
| F2 | **Hoog (beleid)** | Nieuwe site biedt de **volledige** `.docx` voor iedereen aan; de oude site toonde ingekorte demo's en vroeg de volledige versie aan via contact. Bewuste keuze nodig. |
| F3 | Middel (inhoud) | Omslag van "Mappen maken" heet *Msdos Naam Veranderen*; omslag van "Naam veranderen" heet *Bewerken Msdos*; "Partitie s Maken" (typfout); "Simpel en invoudig" (typfout). Titel op de site komt dus niet overeen met het document. |
| F4 | Middel | Omslagbox met gegevens in "Mappen maken"/"Wachtwoord" wordt afgesneden (tekst onleesbaar). |
| F5 | Middel | Oud en nieuw `.docx` verschillen (andere bestanden); onduidelijk welke de definitieve versie is. |
| F6 | Laag | CV-data (vmbo tot mei 2026, diploma juli 2026, opleiding vanaf sept 2026, stage april 2025, Jumbo tot sept 2025) kort laten controleren; de oude site noemt Jumbo ook als "zomers 2024 en 2025". |
| F7 | Laag | Mobiele onderbalk: labels overlappen; 7 items op 390 px is krap. |
| F8 | Laag | Foto's alleen via horizontaal scrollen; geen raster, geen bijschriften, geen locatie/datum. |
| F9 | Laag | Foto's 1400 px zonder `srcset`; verslagafbeeldingen kunnen als WebP/AVIF kleiner. |
| F10 | Laag | Sidebar is in elke pagina gekopieerd: een menu-wijziging moet 13× gedaan worden. |
| F11 | Laag | `<title>` "Home · CLFL" is niet beschrijvend; verslagpagina's hebben geen eigen description. |

## 5. Verbeterplan (volgende stappen)

**Stap 2 — Besluiten en inhoud (geen code)**
1. Antwoorden vastleggen op de vragen in §6.
2. Inhoud per pagina definitief maken (teksten uit oude Over/CV/Ervaring/Projecten overnemen waar het nog klopt).
3. Titels van verslagen en omslagen rechtzetten (F3) en omslagen anonimiseren of vervangen (F1).

**Stap 3 — Fundament**
4. Gedeelde onderdelen (sidebar, footer, head) op één plek beheren (bijv. kleine include/buildscript of JS-injectie); doel: één menu-bron.
5. `style.css` opsplitsen in tokens/layout/componenten of netjes documenteren; CSS-variabelen houden.
6. `robots.txt`, geldige absolute sitemap, canonical, Open Graph, unieke titels/descriptions, 404-pagina.

**Stap 4 — Navigatie en responsive**
7. ~~Tablet/mobiel aparte navigatie~~ **Vervallen door nieuwe afspraak (zie §8):** de zijbalk is overal de enige navigatie. *(Uitgevoerd in stap 2.)*
8. Skip-link, duidelijke actieve staat, breadcrumb in verslagen, terugknop naar overzicht.

**Stap 5 — Inhoud herstellen**
9. Projecten-pagina (NumCals, met statische info; GitHub-gegevens optioneel).
10. CV en Over mij aanvullen (certificaat, talen, vaardigheden, korte omschrijving per stage/baan).
11. Werkplaats uitbreiden (controlelijst per onderdeel, vaardighedenpagina).
12. Fotografie: categorieën, raster, bijschrift, lightbox met toetsenbord, alle gewenste foto's.

**Stap 6 — Contact en veiligheid**
13. Formulier werkend maken (Worker/Resend uit oude site hergebruiken of vervangen), met validatie, laadstatus, succes- en foutmelding, bedankpagina.
14. Privacyverklaring + eventueel cookiemelding (alleen nodig als er trackers komen).
15. Beveiligingsheaders en rate-limiting overnemen.

**Stap 7 — Vormgeving verfijnen**
16. Eigen identiteit kiezen (zie vraag 3): nieuwe frisse stijl behouden of oude donkergroen/limoen terugbrengen; logo/wordmark in hoge resolutie.
17. Typografie: eigen webfont (self-hosted) overwegen; consistente schaal.
18. Prestaties: WebP/AVIF, `srcset`, lazy loading controleren, Lighthouse > 95.

**Stap 8 — Controle**
19. Test op echte telefoon/tablet, toetsenbordbediening, schermlezer, donker thema, 200% zoom.
20. Controle links, afbeeldingen, downloads; oplevering en implementatie op STRATO/Cloudflare.

## 6. Open vragen voor de opdrachtgever
1. **Volledige verslagen openbaar?** Alles downloadbaar (nu), of ingekorte demo's en volledig op aanvraag (zoals oud)?
2. **Persoonsgegevens op omslagen:** anonimiseren (alleen voornaam of initialen) of bewust zichtbaar laten?
3. **Stijl:** nieuwe lichtgroene stijl behouden, de oude donkere limoenstijl terugbrengen, of mengen?
4. **Projecten en Steam:** terug op de site? Alleen NumCals, ook Steam?
5. **Fotografie:** welke foto's zijn definitief (alle 21 of de huidige 8)? Bijschriften/locaties gewenst?
6. **Contactformulier:** gewenste velden (oude site: aanspreekvorm, naam optioneel, e-mail of 06-nummer, reden) en waar draait het (Cloudflare Worker + Resend)?
7. **Certificaat "Kleine blusmiddelen"** (verlopen): tonen als "verlopen" of weglaten?
8. **Basisinstructie:** is er een apart document met aanvullende afspraken dat nog moet worden aangeleverd?

## 7. Werkzaamheden — status
- [x] Zips uitgepakt en gelezen (nieuwe en oude site)
- [x] Pagina's, navigatie, vormgeving, verslagen en persoonlijke info geïnventariseerd
- [x] Desktop-, tablet- en mobielcontrole uitgevoerd (screenshots + metingen)
- [x] `ToDoWeb/README.md` aangemaakt
- [x] Stap 2 (ontwerp en navigatie) — zie §8.3
- [ ] Antwoorden op §6
- [ ] Stap 3 en verder — wachten op akkoord en stappenlijst


## 8. Werkwijze, regels en logboek

> Repo: GitHub `Tenqo/Website-` (privé). Branch `main` = huidige build; branch `Old-website-Build` = oude site ter referentie. De root-`README.md` bevat een kopie van dit bestand: werk beide bij.

### 8.1 Afspraken van de opdrachtgever (gelden voor alle stappen)
1. Elke stap: eerst deze README lezen, **geen** nieuwe totaalanalyse, alleen de huidige stap doen, testen, README bijwerken, kort rapporteren en **wachten op akkoord**.
2. **Alleen de zijbalk is navigatie, op elk apparaat.** Nooit een onderbalk of ander mobiel menu. Op kleine schermen mag dezelfde zijbalk inklappen of via een menu-icoon openen; zelfde structuur.
3. Volledig responsive: iPhone, Android-telefoon, iPad, Android-/andere tablets, desktop en laptop. Zelfde visuele identiteit en functionaliteit.
4. Bestaande functionaliteit en informatie behouden. **Geen** persoonlijke info, ervaring, kwalificaties of projectdetails verzinnen.
5. Na elk bericht een zip van de map `clfl-website` (inclusief `ToDoWeb/`) aanleveren.
6. `ToDoWeb/` staat bewust in `clfl-website/` zodat één map genoeg is bij een AI-wissel. **Niet uploaden naar de live server** (bevat interne bevindingen).
7. Staptelling: stap 1 = inventarisatie, stap 2 = ontwerp en navigatie (klaar). De opdrachtgever noemde zes stappen maar de lijst voor stap 3 t/m 6 is nog **niet aangeleverd**; de voorlopige indeling in §5 geldt tot die er is.

### 8.2 Technische notities (stand na stap 2)
**Bestanden:** `assets/style.css` (secties 1 tokens · 2 basis · 3 sidebar · 4 onderdelen · 5 pagina's · 6 viewer · 7 responsive), `assets/app.js` (thema, zijbalk, instellingen, lightbox, tabs, reveal), `assets/viewer.js` (ongewijzigd).

**Zijbalk-markup** staat nog in alle 13 pagina's (zelfde blok: `.topbar`, `.scrim`, `aside#rail`). Wijzig je het menu, pas het dan in alle pagina's aan (fundament-stap kan dit centraliseren). Actieve pagina = `aria-current=page` op `a.l`; verslagpagina's markeren "Verslagen".

**Gedrag zijbalk**
- Desktop (≥ 901 px): vaste zijbalk 264 px, inklapbaar naar een iconenbalk van 72 px met de knop rechtsboven (sidebar-icoon). Animatie via `width`/`margin-left` (0,3 s, `--ease`), labels vervagen. Keuze wordt onthouden (`localStorage` sleutel `clfl-rail` = `c`/`e`). Instellingen-knop (tandwiel) onderaan opent een pop-over.
- ≤ 900 px (telefoons, iPad staand, Android-tablets): zijbalk is een lade die van links inschuift met donkere achtergrond (scrim). Openen met menu-icoon in de vaste topbalk; sluiten met kruis/sidebar-knop, scrim, Esc of paginawissel. Houd `--top` aan voor de topbalk-hoogte (incl. safe area).
- iPad liggend (≥ 901 px) toont de gedokte zijbalk.
- Zijbalk blijft staan tijdens scrollen (`position:fixed`, eigen scroll als het scherm laag is).

**Thema:** standaard `auto` = volgt het apparaat en reageert live op wijzigingen (CSS `prefers-color-scheme` + `matchMedia`-listener voor `theme-color`). Handmatig Licht/Donker/Auto in Instellingen; sleutel `clfl-theme` (oude sleutel `th` genegeerd). Een klein inline script in `<head>` voorkomt flits; klasse `np` schakelt animaties de eerste frames uit. Tekstgrootte (`fs`) en minder beweging (`mo`) ongewijzigd.

**Ontwerp:** tokens bovenaan `style.css` (`--r`, `--r-s`, `--ease`, `--sh`, `--sh-up`, `--maxw`…). Knoppen/kaarten/tabs/formulieren delen radius, hoogte (min. 44 px), hover-lift en focusring. Inhoud staat in een gecentreerde kolom (max. 1120 px). Verschijn-animatie bij scrollen via `.rv`/`.in` (uit bij "minder beweging" en `prefers-reduced-motion`).

### 8.3 Logboek

**Stap 2 — Ontwerp en navigatie (klaar, 14-12-2026)**
- Nieuwe zijbalk (merk + inklapknop, menu, instellingen), geanimeerd in-/uitklappen, onthoudt keuze.
- Kleine schermen: dezelfde zijbalk als lade via menu-icoon; geen onderbalk meer.
- Automatisch licht/donker op basis van apparaat, live reagerend; handmatig overschrijfbaar.
- Stijlblad herschreven met tokens; consistente knoppen/kaarten/tabs/formulieren, subtiele hover- en scroll-animaties, betere spacing, typografie en gecentreerde inhoudskolom.
- Verslagviewer past in de nieuwe lay-out; werkbalk op mobiel op één rij (horizontaal scrollbaar).
- Alle 13 pagina's bijgewerkt (zijbalk, `data-theme=auto`, `theme-color`).
- **Getest (Chromium/Playwright, geen horizontaal scrollen, geen consolefouten):** iPhone 390×844, Android 412×915, iPad 820×1180 en 1180×820, Android-tablet 800×1280, laptop 1366×768, desktop 1920×1080; in-/uitklappen en onthouden na herladen; lade openen/sluiten (knop, Esc, scrim, link); instellingen openen/sluiten; auto-thema volgt OS live (licht↔donker), handmatig overschrijven, eerste bezoek met donker OS; scroll-animaties laten niets verborgen; `prefers-reduced-motion`.
- **Niet getest:** echte iOS Safari/Android Chrome-toestellen (alleen emulatie).
- **Bewust niet aangepast (hoort bij latere stappen):** inhoud, omslagen met persoonsgegevens (F1–F4), contactformulier, SEO, ontbrekende pagina's, foto's.
- Bekend: de zijbalk-markup staat nog 13× gekopieerd; in de verslagviewer staan twee "<"-knoppen (terug naar overzicht en vorige pagina) — kan bij een volgende stap duidelijker.


**Stap 2 — herijking (14-12-2026, na verhuizen naar GitHub)**
De opdrachtgever stuurde de ontwerp-/navigatieopdracht opnieuw. Alles uit de opdracht bleek al aanwezig (zijbalk met in-/uitklapknop en instellingen-icoon, animatie, vast bij scrollen, lade op kleine schermen, auto licht/donker, aparte pagina's). Daarom alleen getest en twee ontwerppunten verbeterd:
- Home: hero had `min-height:70vh` (grote lege band boven/onder). Nu `min-height:0` met kleine `padding-block`, zodat de verslagkaarten eerder in beeld komen (`.hero` in `style.css`).
- Home: twee knoppen stonden direct onder elkaar zonder tussenruimte op mobiel; nu in `<div class="btns">` (flex, gap .75rem). Nieuwe klasse `.btns` in sectie 4 van `style.css`.
- **Getest (Chromium/Playwright):** 13 pagina's × 7 viewports (iPhone 390, Android 412, iPad 820 en 1180 liggend, Android-tablet 800, laptop 1366, desktop 1920) × licht en donker: geen horizontaal scrollen, geen console-/laadfouten, geen aanraakdoelen < 40 px, zijbalk aanwezig, geen onderbalk. Interactie: inklappen 264→72 px, keuze onthouden na herladen, uitklappen, zijbalk blijft vast bij scrollen, instellingen-pop-over, thema volgt OS live (licht↔donker), lade openen/Esc/link, scroll-animaties tonen alles.
- **Niet getest:** echte iOS/Android-toestellen.
- Opmerking: `<main>` heeft `min-height:100vh`, daardoor staat de footer op korte pagina's onderaan het scherm; bewust gelaten.

**Volgende: stap 3 — wacht op akkoord en op de stappenlijst van de opdrachtgever.**
