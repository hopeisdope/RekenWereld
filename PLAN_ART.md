# Plan: emoji's en losse grafiek vervangen door eigen illustraties

Status: **voorstel v3, nog niet gebouwd** (twee reviewrondes verwerkt). Eerst akkoord op de open vragen.

## Doel

Alle emoji's en provisorische grafische elementen in het kinderdeel vervangen door één
consistente, mooie illustratiestijl. **Claude schrijft de prompts, de ouder laat ChatGPT de
afbeeldingen maken, Claude verwerkt ze en bouwt ze in.**

Hoe DozenDoolhof het deed: daar leverde ChatGPT alleen het **moodboard**. De onderdelen zelf
tekende Claude daarna als SVG met de hand. Dit plan stelt een **mix** voor (zie open vraag 1):

- **ChatGPT-raster (WebP)** voor illustraties: dieren, kaarticonen, decoratie, appels, stenen,
  het eindscherm.
- **Claude-SVG** in dezelfde stijl voor kleine, scherpe dingen: bedieningsiconen (slot, vinkje,
  pijlen, luidspreker, ster, ▶) en de kleinste telbare voorwerpen (ei, stip, pootafdruk,
  nestje). Die staan soms maar 9 px groot, en daar blijft een SVG scherp en eenduidig.

Waarom vervangen: emoji's zien er op elk apparaat anders uit, zijn soms dubbelzinnig om te
tellen (🐾, 🪺) en passen niet bij elkaar of bij de uil.

## Inventaris (2026-11-30, gecontroleerd door de reviewer)

| Groep | Huidig | Waar |
|---|---|---|
| Telbare voorwerpen | 🍎 🍏 🪨 🥚, poot-SVG, nest-SVG | `visuals.ts` (`THEME_EMOJI`, `items()`, `nests()`); `interactions/drag.ts:20` (eigen 🍎/🍏-lijst) |
| Hints in de opdracht | 🔵 (herkennen), ⚖️ (vergelijken), ➡️/⬅️ op de springkaart | `visuals.ts:125,128,216` |
| Getallenlijn | 🐸 als personage, ⬅️ ➡️ ✔ op de knoppen | `interactions/numberline.ts:48,52-54` |
| Kaart | missie-iconen (poot, 🧺 🐸 🐔), decoratie 🌲 🌳 🍄 🌼 🪨 (SVG-`<text>`), titel-emoji 🌳 (`Area.emoji`) | `missions/map.ts`, `screens/map.ts:125,143` |
| Verzameling | 12 dieren als tekst | `missions/getallenbos.ts` (`reward`), `screens/map.ts:105`, `screens/result.ts:51` |
| Status | 🔒 ✔ ▶ (badges), ⭐ (`starRow`), 🔓 (eindscherm en CSS) | `screens/map.ts`, `widgets.ts`, `result.ts:55`, `style.css:855` |
| CSS `content:` | '✔' bij goed antwoord/goede steen, '🔓' bij ontgrendelen | `style.css:380,855` |
| Wijzende hand | 👆 (hulp), 👇 (kaart), 👉 (start) | `interactions/hand.ts`, `screens/map.ts`, `screens/start.ts` |
| Bediening | 🔊/🔇 (via `textContent`), ❓ 🏠 🔁 👪 | `screens/start.ts:16`, `screens/mission.ts`, `screens/result.ts` |
| Badges/feest | 👀/🙋 (via `textContent`), 🎉 ✨ 🎈 💡 | `screens/mission.ts:328`, `screens/result.ts` |
| Al eigen SVG | uil (poses), huisje, tandwiel, poot, nest | `mascot.ts`, `portal.ts`, `visuals.ts` |
| Achtergronden | CSS-lucht/heuvels/bomen/zon; kaart-rivier en pad als SVG | `style.css`, `screens/map.ts` |
| Dood/opruimen | `Mission.emoji` (ongebruikt), `MASCOT.emoji`, `.pointer-hand` | `missions/types.ts:76`, `texts.ts:13`, `style.css:117-128` |

Het oudergedeelte (`screens/parent.ts`, `parentGate.ts`) valt erbuiten.

## Aanpak

1. **Fundament (batch 0)**: ids in plaats van emoji, `art()` met fallback, alle plekken uit
   de inventaris omgezet. Het kind ziet daarna precies hetzelfde.
2. **Stijl vastleggen (batch 1)**: stijlgids + prompt voor een **stijlblad** (moodboard).
   De ouder kiest. Het stijlblad gaat verkleind de repo in (`art/stijlblad.webp`, buiten `src/`
   en `public/`, dus niet in de precache), zodat een latere sessie het heeft.
3. **Per batch**: Claude levert prompts (ChatGPT) en/of tekent de SVG's. De ouder levert aan,
   Claude verwerkt, bouwt in en maakt screenshots. Daarna e2e, reviewer, commit en push.
4. **Per groep omzetten**: een groep gaat pas over als alle ids in die groep klaar zijn.
   Dus nooit een rode appel als plaatje naast een groene emoji in dezelfde som.

## Stijlgids (voorstel; wordt getoetst met het stijlblad)

- Kinderboek-cartoon, ronde vriendelijke vormen, passend bij de uil. Dikke donkerbruine
  contour (`#3b1d0e`), licht van linksboven, één zachte glans, egale kleuren, geen fijne textuur.
- **Transparante achtergrond**, object gecentreerd, vult ±85% van 1024×1024, niets afgesneden,
  geen grondschaduw. **Geen tekst, letters of cijfers.**
- Telbare voorwerpen: **precies één** per beeld. Rode en groene appel duidelijk verschillend:
  ze onderscheiden de twee getallen in een optelsom.
- Dieren: vriendelijk, heel zichtbaar, geen bestaande figuren of merken.

## Prompts

Bestand `art/PROMPTS.md`, één sectie per batch. Per afbeelding: id, bestandsnaam, formaat, de
prompt (met "gebruik de stijl van het bijgevoegde stijlblad") en een controlelijstje voor de
ouder (één voorwerp, transparant, niets afgesneden, geen tekst).

Tips bovenaan: één chat per batch, eerst het stijlblad uploaden, één afbeelding per prompt
(geen rasters), bij twijfel opnieuw genereren, en downloaden als PNG.

## Aanleveren (eerst bewijzen met één proefbestand, vóór batch 1)

De proef: één echte ChatGPT-PNG met transparante achtergrond via de gekozen route. Het
bestand op schijf moet dezelfde controle doorstaan als het script: randpixels alfa 0 en
≥ 25% volledig transparant. Pas daarna kiezen we de route; slaagt de chat niet, dan Dropbox.

| Route | Hoe | Plus | Min |
|---|---|---|---|
| Chat-bijlage | PNG in deze chat plakken | geen extra stappen; komt als PNG-bestand op schijf | **nog te bewijzen** of transparantie blijft (een eerdere screenshot kwam binnen als RGBA, maar had geen transparante pixels); verkleind tot ±670 px: genoeg voor 512 px, weinig speling als het object klein in beeld staat |
| Dropbox-map | ouder zet PNG's in een map; Claude haalt op via de Dropbox-koppeling | originelen in volle grootte | downloaden moet door de netwerkproxy; eerst testen |
| Branch `art-inbox` | upload via GitHub-website naar een aparte branch, nooit gemerged | volle grootte | originelen blijven in de geschiedenis van een publieke repo; extra deploy-/branchgedoe |

Niet via `main`: een upload daar is een commit zonder review, start een deploy en zet
originelen voorgoed in de publieke geschiedenis.

## Verwerken

- Script `scripts/art.mjs` met `sharp` als devDependency (prebuilt, geen netwerk tijdens het
  draaien). Het staat los van `npm run check` en CI: het draait alleen als er beelden
  binnenkomen. Wat het doet:
  - **controleert transparantie**: er moet een alfakanaal zijn, de randpixels moeten alfa 0
    hebben en ≥ 25% van het beeld moet volledig transparant zijn. Een geschilderd
    schaakbordpatroon wordt geweigerd met een duidelijke melding (geen automatisch wegknippen);
  - snijdt bij tot de inhoud, maakt het vierkant met 6% marge, verkleint naar 256 px (512 px
    voor kaart en eindscherm) en schrijft WebP naar `src/assets/art/`.
- **Budget**: per bestand ≤ 40 KB, alles samen ≤ 1,5 MB. Een unit-test zonder extra
  afhankelijkheden (`fs.statSync`) controleert dat, zodat CI het ook bewaakt. De test slaagt ook
  als `src/assets/art/` nog niet bestaat (batch 0).
- `assetsInlineLimit: 0` (geldt voor alle assets; er zijn nu geen andere geïmporteerde assets),
  zodat elk beeld een eigen bestand in de precache is en niet als base64 in de JS-bundel belandt.
- Silhouetten van "nog te vinden" dieren: het huidige `filter: brightness(0)` (`style.css:889`)
  werkt in Safari ook op `<img>`. Dat houden we; geen extra bestanden.
- PWA: `globPatterns` bevat `webp` en `svg` al (`vite.config.ts:44`). De precache groeit mee;
  `e2e/offline.cjs` bewaakt offline werken.

## Code

- **`ArtId`** als letterlijke unie (`as const`) in `src/missions/art.ts` (puur, geen DOM).
  `missions/` gebruikt ids. `Area.emoji` → `Area.icon: ArtId`; `Mission.emoji` vervalt.
- **`presentation/art.ts`**:
  - Laadt `import.meta.glob('../assets/art/*.{webp,svg}', { eager: true, query: '?url', import: 'default' })`.
    Vite zet de base ervoor, dus geen hardgecodeerde paden.
  - `FALLBACK: Record<ArtId, string>` is volledig, zodat de compiler ontbrekende ids vangt.
    Na de laatste batch verdwijnt `FALLBACK`.
  - `art(id, className?)` geeft `<img class="art" alt="" aria-hidden="true" draggable="false">`
    van `1em × 1em` (de lay-out leunt nu op `font-size`). Is er nog geen bestand, dan komt er een
    `<span class="art">` met de emoji.
  - Geen `decoding="async"` op kleine art, tegen flikkeren bij `replaceChildren`
    (`mission.ts:335`, `drag.ts:194`).
  - `preloadArt()` bij het starten: alle art één keer laden en decoderen (`new Image().decode()`),
    zodat de sleepkloon of het dier op het eindscherm niet de eerste keer een leeg frame toont.
    Niet `await`-en vóór het startscherm; ids met fallback overslaan; `decode()`-fouten afvangen.
- **Eén CSS-regel voor alle art**: `img.art { -webkit-touch-callout: none; -webkit-user-drag: none;
  user-select: none; pointer-events: none; }`. Zo opent lang indrukken op iOS geen
  "Bewaar afbeelding"-menu, en blijven slepen en tikken werken.
- **Plekken die nu tekst zetten** gaan via `art()` of `replaceChildren(art(...))`:
  - verzameling en eindscherm;
  - de `textContent`-toggles (`start.ts:16`, `mission.ts:328`);
  - getallenlijn, springkaart en hints.

  De pijl op de springkaart en op de springknoppen wordt **hetzelfde plaatje**.
- **CSS `content:`** ('✔' `style.css:380`, '🔓' `style.css:855`) → een echt element via `art()`.
  Geen `background-image: url(...)`: een url naar een bestand dat nog niet bestaat laat de build
  falen en heeft geen fallback.
- **Kaartdecoratie** gaat van SVG-`<text>` (vervormd door `preserveAspectRatio="none"`) naar
  een HTML-laag met `left/top` in %, net als de missies.
- **Wijzende hand**: draaien (👆 → 👇/👉) gebeurt op de binnenste `<img>`, niet op het
  geanimeerde element, want de `tap`/`nudge-*`-keyframes overschrijven `transform`. De positie
  in `hand.ts` (55% van het doel) wordt afgestemd op de vingertop van het nieuwe plaatje.
- **Sterren**: een niet-verdiende ster houdt `opacity < 0.5` (`e2e/nonreading.cjs:28` toetst dat).
- Dode code weg: `Mission.emoji`, `MASCOT.emoji`, `.pointer-hand`.

## Volgorde (elke batch: `npm run check` + e2e + reviewer, dan commit en push)

0. **Fundament**: alles uit "Code", alle plekken uit de inventaris, fallback, budgettest,
   `e2e/art.cjs`. Het kind ziet niets veranderen. `tests/world.test.ts:67` (controleert
   emoji-rewards) gaat bewust mee naar ids; dat is een gevolg van de nieuwe datavorm, geen
   versoepeling.
1. **Stijlblad** + proef (appel, ei) + proef van de aanleverroute → de ouder kiest.
2. **Telbare voorwerpen en hints**: appel rood/groen, steen (ChatGPT); ei, stip, pootafdruk,
   nestje (SVG); weegschaal-hint.
3. **Kaart**: 4 missie-iconen, gebiedsicoon, 5 decoratie-items, kikker op de getallenlijn.
4. **Verzameling**: 12 dieren.
5. **Status en hand**: slot, open slot, vinkje, ster aan/uit, ▶, wijzende hand (SVG of ChatGPT,
   zie open vraag 1).
6. **Bediening en feest**: luidspreker aan/uit, vraagteken, pijlen, opnieuw, ouders,
   ogen/hand-badge, feest, lampje. Vereist een antwoord op open vraag 5.
7. *(optioneel)* Achtergronden startscherm en kaart.
8. *(optioneel)* App-iconen; nieuwe uil (zie open vraag 2).

## Tests

- **Unit**:
  - elke `ArtId` die gebruikt wordt, heeft een bestand of (tot de laatste batch) een fallback;
  - budget per bestand en in totaal.
- **e2e `e2e/art.cjs`** (vanaf batch 0), op start, kaart, missie (elke soort opdracht),
  eindscherm en verzameling:
  - geen zichtbare tekst in het kinderdeel is een ArtId. Er wordt vergeleken met de echte lijst
    ids, die `art.cjs` met `fs` uit `src/missions/art.ts` leest (niet als global in de bundel). Dat geldt ook voor `::before`/`::after`
    via `getComputedStyle(el, '::after').content`, zonder de aanhalingstekens;
  - alle `img.art` zijn geladen (`naturalWidth > 0`);
  - na de laatste batch staat er geen emoji meer in het kinderdeel.
- **Maatvoering**: de bestaande regels blijven gelden. Knoppen die het kind nodig heeft zijn
  ≥ 88 px, met de bekende uitzonderingen: stenen op de getallenlijn, `.animal` (64 px, geen
  bediening nodig), `.drag-item` en de vakjes in het twintigveld (open punt in WORKLIST).
  `art.cjs` controleert alleen dat de maten niet kleiner worden dan nu.
- **Bestaand**: `nonreading`, `touch`, `progress`, `map`, `offline` en `portal` blijven groen.
  De helpers tellen klassen en lezen geen emoji (nagelopen door de reviewer).
- **Screenshots** per batch, op iPad mini en iPad, staand en liggend. Controle op 9 px
  (eieren in de telrij), op flikkeren en op het verschil tussen rode en groene appel.

## Risico's

- **De stijl loopt uiteen tussen batches**: altijd het stijlblad meesturen en één chat per
  batch gebruiken; afwijkende beelden opnieuw laten maken.
- **Te klein om te tellen** (eieren tot 9 px): daarom worden die als SVG getekend. Eventueel
  ook de tegels in de telrij groter maken.
- **Niet echt transparant** (geschilderd schaakbord): het script weigert zo'n beeld; de ouder
  genereert opnieuw.
- **Zwaardere app**: het budget, de unit-test en de offline-test bewaken dat.
- **Flikkeren of een leeg frame** bij het wisselen van opdracht: geen async-decode;
  controleren in de screenshots.
- **Rechten**: door ChatGPT gemaakte beelden mag de ouder gebruiken. Geen bestaande figuren of
  merken, en geen foto's van het kind.

## Open vragen voor jou

1. **Mix (advies) of alles via ChatGPT?** Bij de mix maakt ChatGPT de illustraties en tekent
   Claude de kleine iconen en de kleinste telbare voorwerpen als SVG in dezelfde stijl. Dat is
   scherper en kleiner. DozenDoolhof ging nog verder: daar was ChatGPT alleen het moodboard.
2. Moet de **uil** ook opnieuw? Die heeft vier poses die precies moeten passen. Advies: later.
3. **Aanleveren**: in de chat, via Dropbox of via een aparte branch? Zie de tabel. De chat is het
   makkelijkst, maar eerst bewijzen we met één proefbeeld dat de transparantie blijft. Lukt dat
   niet, dan Dropbox.
4. Dezelfde stijl als **DozenDoolhof** (glanzende cartoon, dikke bruine contour), zodat de
   spelletjes in de portal bij elkaar passen, of een eigen stijl?
5. Welk plaatje krijgt de knop **"stoppen, terug naar de kaart"** in een opdracht? Nu is dat 🏠,
   maar het huisje betekent op kaart en beginscherm "naar alle spelletjes". Voorstel: een
   kaartje of een pijl terug.
