# CLFL website

Static multi-page website (Dutch).

- `main`: current build (clfl-website test build 1)
- `Old-website-Build`: previous website, kept for reference

The full project log from `ToDoWeb/README.md` is included below (the original file stays in `ToDoWeb/`).

---

# ToDoWeb — CLFL website: inventarisatie en verbeterplan

Status: **stap 1 afgerond. Stap 2 is uitgevoerd op 15-12-2026 en wacht op akkoord van de opdrachtgever (zie §0b). Niet doorgaan met stap 3 zonder akkoord en zonder stappenlijst.** · laatst bijgewerkt: 15-12-2026

> **Voor een volgende AI:** lees eerst §8 (werkwijze, regels, technische notities en logboek). Doe geen nieuwe totaalanalyse; §1 t/m §7 beschrijven de situatie *vóór* stap 2 en blijven als achtergrond staan.

## 0b. STAP 2 — UITGEVOERD (15-12-2026), WACHT OP AKKOORD

> De opdrachtgever vond eerder dat stap 2 niet in de site te zien was; daarom is alles hieronder opnieuw en zichtbaar gebouwd en getest. Wacht op akkoord/feedback.

- [x] **Beter CV (`cv.html`):** kop + knoppen, tijdlijn Opleiding en Werkervaring met volledige teksten uit de oude CV-pagina, zijkolom met Certificaat (T&T Kisters, status Verlopen), Talen, Vaardigheden en Interesses. Tweekoloms op desktop (zijkolom blijft staan bij scrollen), één kolom op telefoon. Schoolnamen (Brandenberg College, Yuverta College Heerlen) komen uit de nieuwe build; de oude site noemde ze niet.
- [x] **Home-hero:** knop "Bekijk mijn verslagen" is nu **"CV"** (link `cv.html`). Op Home staat de tekst "Bekijk mijn verslagen" niet meer.
- [x] **Werkplaats + Verslagen = één pagina** (`werkplaats.html`, secties met anker: `#controle`, `#gereedschap`, `#vaardigheden`, `#verslagen`, `#zelf-proberen`). Zijbalk heeft nog maar 6 items (Home, Over mij, CV, Werkplaats, Foto's, Contact) op alle pagina's. `verslagen.html` blijft bestaan als doorverwijspagina naar `werkplaats.html#verslagen`; verslagviewers markeren "Werkplaats" als actief en hun terugknop gaat naar `#verslagen`. Sitemap bijgewerkt. Nieuw op de pagina, uit de oude site: "Mijn ICT-vaardigheden" (5 kaarten), "Zelf proberen" (Word Online, VirtualBox, FreeDOS) en de melding dat het demo's zijn met link naar Contact.
- [x] **Alle foto's van de oude site:** 16 foto's (de oude galerij had er 16, niet 21 zoals eerder in §4 stond) in 3 categorieën: Techniek en IT (3), Dieren (6), Gebouwen en verkeer (7), met filterknoppen. 8 nieuwe bestanden in `assets/foto/`. `moederbord.jpg` wordt nu gebruikt.
- [x] **Veel meer info van de oude site:** Over mij uitgebreid (vakgebied ICT-hardware, talen, Naast mijn werk: fotografie/gamen/reizen met Steam-link, stage Relim, eigen project **NumCals** met GitHub-link `Tenqo/NumCals`, certificaat). Alleen tekst uit de oude site gebruikt; niets verzonnen.
- [x] **QOL:** skip-link "Naar de inhoud" (alle pagina's), knop "Terug naar boven" (lange pagina's), lightbox met vorige/volgende + teller + pijltjestoetsen (foto's en Home-rij), fotofilter, pijltjestoetsen in de Werkplaats-tabs, ankerknoppen op Werkplaats, nieuwe terugknop-icoon in de verslagviewer (was gelijk aan "vorige pagina"), grotere tikdoelen (≥44 px), unieke beschrijving per pagina.
- [x] **Kleine schermen: geen bovenbalk meer (15-12-2026, na opmerking opdrachtgever).** Onder 900 px staat de zijbalk altijd zichtbaar als smalle icoonstrook (72 px, zelfde menu, zelfde actieve staat). De knop bovenaan de zijbalk klapt hem uit tot de volledige zijbalk met labels (lade over de pagina met donkere sluier; sluiten met dezelfde knop, Esc of tik naast het menu). De `<header class="topbar">` is uit alle pagina's en uit de CSS verwijderd. Inhoud heeft vanaf 900 px en kleiner `margin-left` = zijbalkbreedte. Getest op 320, 390, 600, 820 en 900 px (geen horizontaal scrollen, instellingen-pop-over past). *Aanname:* de opdrachtgever bedoelde "zijbalk blijven tonen i.p.v. bovenbalk" (zijn antwoord was afgekapt). Alternatieven (zwevende menuknop, bovenbalk die wegschuift) zijn niet gebouwd.
- **Niet gedaan (bewust of later):** zoekfunctie, Steam-pagina, aparte Projecten-pagina (NumCals staat op Over mij), contactformulier-backend (§4 punt 1), statuspagina/404/bedankpagina, cookie-/privacypagina, breadcrumbs, F1/F3 (covers met naam/titelfout), F10 (zijbalk 13× gekopieerd).
- **Getest (Chromium/Playwright, geen echte toestellen):** 13 pagina's × 7 viewports × licht/donker: geen horizontaal scrollen, geen console- of 404-fouten, zijbalk op elke pagina, geen onderbalk, tikdoelen ≥40 px. Interactie: hero-knop, 6 zijbalkitems, `verslagen.html`-doorverwijzing, ankers, tabs met pijltjes, terug-naar-boven, skip-link, 16 foto's, filter, lightbox (open, volgende, vorige, sluiten, filter-bewust), viewer-terugknop en actief item.

## 0c. AFGEROND (na stap 1, op verzoek van de opdrachtgever; 14-12-2026)

**Demo-verslagen (F2 opgelost):** de site toont en biedt nu alleen ingekorte demo's van de 6 verslagen. Regel van de opdrachtgever: **maximaal 2 hoofdstukken, en per hoofdstuk alleen de eerste 2 onderdelen** (een verslag met 1 hoofdstuk toont de eerste 2 onderdelen). Voorblad, inhoudsopgave, bronvermelding en woordenindex blijven staan; de rode pijlen en kaders zitten in de screenshots zelf en zijn ongewijzigd.

| Verslag | Bewaard | Pagina's (was) |
|---|---|---|
| MS-DOS installeren | Hfdst 1 ond. 1-2, Hfdst 2 ond. 1-2 | 8 (24) |
| Partities maken | Hfdst 1 ond. 1-2, Hfdst 2 ond. 1-2 | 8 (16) |
| Doom installeren | Hfdst 1 ond. 1-2, Hfdst 2 ond. 1-2 | 6 (18) |
| Mappen maken | Hfdst 1 ond. 1-2 | 6 (8) |
| Naam veranderen | Hfdst 1 ond. 1-2 | 6 (10) |
| Wachtwoord instellen | Hfdst 1 ond. 1-2 | 5 (9) |

- Aangepast: `documenten/ms-dos/*.docx` (nu demo, zelfde bestandsnamen), `assets/img/verslagen/<verslag>/p-NN.jpg` (opnieuw gerenderd, 993×1404), `verslag-*.html` (`data-n` en miniaturen), kaarten in `verslagen.html` en `index.html` (aantal pagina's).
- Opschoning in de demo's: inhoudsopgave bijgewerkt (verwijderde onderdelen weg, paginanummers kloppen; bij Doom installeren toont de inhoudsopgave alle 4 bewaarde onderdelen: Hfdst 1 ond. 1-2 en Hfdst 2 ond. 1-2), losse lege "1." op de MS-DOS-inhoudsopgavepagina verwijderd, kapotte lege inhoudsopgave ("Geen inhoudsopgavegegevens gevonden") bij Wachtwoord instellen verwijderd, ongebruikte afbeeldingen uit de `.docx` gehaald.
- **Niet aangepast:** woordenindex en bronvermelding zijn ongewijzigd (kunnen termen bevatten uit weggelaten onderdelen), covers met naam/studentnummer/docent (F1) en cover-titelfouten (F3).
- **Originelen (volledige verslagen):** staan in de git-geschiedenis, bijv. `git show e5ece8c:documenten/ms-dos/<naam>.docx` en `git show e5ece8c:assets/img/verslagen/<naam>/p-NN.jpg`.
- **Getest:** alle 6 verslagpagina's openen, alle paginabeelden laden (geen 404), teller klopt (bijv. 5 / 8), kaarten tonen het nieuwe aantal pagina's.

**F11 opgelost:** elke pagina heeft nu een eigen `<meta name="description">` (voorheen 13× dezelfde); Home heeft een beschrijvende titel ("CLFL · ICT en computertechniek").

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
2. **Projecten/NumCals** en **Steam** zijn verdwenen. *(NumCals staat sinds stap 2 op Over mij; Steam-pagina nog niet.)*
3. ~~**Over mij/CV zijn uitgekleed:**~~ *(opgelost in stap 2)* certificaat, talen, vaardigheden, omschrijvingen per baan/stage ontbreken.
4. ~~**Werkplaats is dun:**~~ *(opgelost in stap 2; samengevoegd met Verslagen)* vijf tabs met één zin; de oude pagina "ICT-vaardigheden" (koppeling met kwalificatiedossier ICT-medewerker) is weg.
5. ~~**Fotografie:** 8 van 21 foto's;~~ *(opgelost in stap 2: alle 16 foto's van de oude site staan erop)* Oude tekst: geen categorieën (techniek, dieren, gebouwen); `moederbord.jpg` staat in de map maar wordt nergens gebruikt; ontbrekend: makaak, dier-in-het-groen, otter-zwemmen, straatbeeld, straat-in-de-stad, gebouwen-en-lucht, besturingskast, industriële installatie.
6. **Zoeken, statuspagina, onderhoudspagina, bedankpagina, 404** ontbreken.
7. **Cookie-/privacyinformatie** ontbreekt (oude site had consent-component). Er is geen privacyverklaring, terwijl er een contactformulier is.
8. **SEO/meta:** geen `canonical`, Open Graph, `robots.txt`; sitemap gebruikt relatieve URL's (`/index.html`), ongeldig volgens de standaard; verslagpagina's niet in sitemap.
9. **Beveiligingsheaders** (Worker van oude site) zijn niet meegenomen.
10. Logo/wordmark van de oude site (768 px) vervangen door klein icoon van 192 px.

## 4b. Fouten en risico's gevonden (F2 en F11 zijn opgelost en hier verwijderd, zie §0c)
| # | Ernst | Bevinding |
|---|---|---|
| F1 | **Hoog (privacy)** | Naam, studentnummer en docent staan publiek op alle omslagen (afbeeldingen + `.docx`). |
| F3 | Middel (inhoud) | Omslag van "Mappen maken" heet *Msdos Naam Veranderen*; omslag van "Naam veranderen" heet *Bewerken Msdos*; "Partitie s Maken" (typfout); "Simpel en invoudig" (typfout). Titel op de site komt dus niet overeen met het document. |
| F4 | Middel | Omslagbox met gegevens in "Mappen maken"/"Wachtwoord" wordt afgesneden (tekst onleesbaar). |
| F5 | Middel | Oud en nieuw `.docx` verschillen (andere bestanden); onduidelijk welke de definitieve versie is. |
| F6 | Laag | CV-data (vmbo tot mei 2026, diploma juli 2026, opleiding vanaf sept 2026, stage april 2025, Jumbo tot sept 2025) kort laten controleren; de oude site noemt Jumbo ook als "zomers 2024 en 2025". |
| F7 | Laag | Mobiele onderbalk: labels overlappen; 7 items op 390 px is krap. |
| F8 | Laag | Foto's alleen via horizontaal scrollen; geen raster, geen bijschriften, geen locatie/datum. |
| F9 | Laag | Foto's 1400 px zonder `srcset`; verslagafbeeldingen kunnen als WebP/AVIF kleiner. |
| F10 | Laag | Sidebar is in elke pagina gekopieerd: een menu-wijziging moet 13× gedaan worden. |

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
7. ~~Tablet/mobiel aparte navigatie~~ **Vervallen door nieuwe afspraak (zie §8):** de zijbalk is overal de enige navigatie. *(Alleen in code aanwezig; stap 2 is niet goedgekeurd, zie §0b.)*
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
1. ~~Volledige verslagen openbaar?~~ **Beantwoord:** alleen demo-versies (ingekort) op de site, zie §0c.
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
- [x] Stap 2 — uitgevoerd 15-12-2026, wacht op akkoord (zie §0b)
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
7. Staptelling: stap 1 = inventarisatie, stap 2 = ontwerp, navigatie en inhoud, **uitgevoerd, wacht op akkoord** (zie §0b). De opdrachtgever noemde zes stappen maar de lijst voor stap 3 t/m 6 is nog **niet aangeleverd**; de voorlopige indeling in §5 geldt tot die er is.

### 8.2 Technische notities (huidige stand van de code; niet goedgekeurd door de opdrachtgever)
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

**Stap 2 (15-12-2026): uitgevoerd, wacht op akkoord.** Zie §0b voor wat er is gedaan en wat niet. Bestanden aangepast: `cv.html`, `over.html`, `werkplaats.html` (nieuw: samengevoegd), `fotografie.html`, `index.html`, `verslagen.html` (nu doorverwijzing), `verslag-*.html` (terugknop, skip-link), alle zijbalken, `sitemap.xml`, `assets/style.css` (sectie 4c), `assets/app.js` (lightbox, filter, tabs, terug-naar-boven, hash-links).

Technische notities stap 2: pagina's `cv`, `over`, `werkplaats`, `fotografie` hebben bovenaan een `section.cvhead` (eyebrow, h1, lead). Nieuwe klassen: `.skip`, `.eyebrow`, `.lead`, `.anchors`, `.tag`, `.cv` (+ `.cvmain`, `.side`), `.meta`, `.kv`, `.more`, `.note`, `.gal`, `.totop`; lightbox-knoppen worden door `app.js` aangemaakt. Foto's: `data-cat` op `figure`, `data-group` op de sectie, filter via `[data-filter]`. De zijbalk-markup staat nog steeds in elke pagina gekopieerd (F10): wijzig je het menu, pas dan alle 13 bestanden aan.

**Demo-verslagen + F11 (14-12-2026):** uitgevoerd op verzoek, zie §0c. Stap 2 (§0b) is hiermee niet gedaan.

**Repo:** GitHub `Tenqo/Website-` (privé). `main` = huidige build, `Old-website-Build` = oude site. De root-`README.md` bevat een kopie van dit bestand: werk beide bij.

**Volgende: feedback/akkoord van de opdrachtgever op stap 2. Stap 3 en verder pas na akkoord en na ontvangst van de stappenlijst.**
