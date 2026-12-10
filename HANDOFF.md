# Handoff — 2026-12-10 (speelstatistiek live; illustraties: batch 2 ingebouwd)

Beknopte stand voor een nieuwe sessie. Details staan in `WORKLIST.md` en `IMPLEMENTATION_PLAN.md`.

## Stand
- **Speelstatistiek** (losse fase, 2026-12-04): `src/presentation/playStats.ts` (zelfde module als in
  DozenDoolhof, Kleurenbus en LuMi2d) telt actieve speeltijd per missie/scherm, sessies en de tellers
  `ronde_klaar`/`gestopt`, en stuurt bij verbergen één `sendBeacon` naar de Home Assistant van de
  ouder (Nabu Casa-webhook). Alleen op de live site en niet onder `navigator.webdriver`. Koppeling
  alleen in `presentation/app.ts` (`playStats`-parameter van `startApp`) en `main.ts`. Oudertekst,
  CLAUDE.md, README, IMPLEMENTATION_PLAN en `reviewer.md` vermelden de uitzondering. Unit:
  `tests/playStats.test.ts`; e2e: `e2e/playstats.cjs` (geen verzoek naar de webhook, geen buffer).
  Fasereview goedgekeurd (2026-12-04); e2e alle acht scripts groen.
- **Illustraties** (`PLAN_ART.md`, sectie "Stand"): batch 0 (namen + `art()` met emoji-fallback)
  staat live. Batch 1 goedgekeurd: `art/stijlblad.webp` is de stijl. Rode appel en vos staan in
  Dropbox `/RekenWereld-art/inbox/` en halen `scripts/artcheck.py`. Batch 2-opdracht voor ChatGPT
  staat in Dropbox (`batch-2.md`). **Volgende stap:** verwerkscript (verkleinen naar WebP ≤ 40 KB
  in `src/assets/art/`, met de controle uit `artcheck.py`), SVG's voor ei/stip/poot/nest, appels
  als groep inbouwen, e2e + review per fase. Dropbox-bestanden ophalen: `download_link` + curl.
  **2026-12-09:** `scripts/art.mjs` (`npm run art -- [--out map] bestand.png`, sharp als
  devDependency) en getekende SVG's ei/stip/poot (`DRAWN_ART`) zijn klaar. **2026-12-10:** batch 2
  (appels, steen, weegschaal) ingebouwd. `art/batch-3.md` (kaart) is geschreven; volgende: de
  PNG's ophalen uit Dropbox `inbox/`, `npm run art`, inbouwen, e2e (`map.cjs`, `art.cjs`) + review.
- Fase 5 staat op `main`: voortgang per vaardigheid, adaptieve regels (`state/mastery.ts`),
  oudergedeelte (👪 op start → houden → keersom), opslag schema 2 met reservekopie en migratie.
- Fase 4: start → wereldkaart → missie (3 rondes per missie) → eindscherm → kaart.
- Lagen: `math/skills.ts` (vaardigheden + niveaus), `missions/` (leerlijnen, voorbeelden, kaart),
  `state/` (sessie, voortgang, wereld, hervatten, plaatsen, instellingen — alles puur),
  `presentation/` (schermen, bedieningsvormen, SVG-mascotte, geluid, spraak).
- `npm run check` (lint + typecheck + 129 unit-tests + build) groen.
- `e2e/nonreading.cjs` 17/17, `e2e/touch.cjs` 12/12, `e2e/progress.cjs` 11/11 groen (lokaal, headless Chromium);
  offline herladen werkt. GitHub Pages deploy slaagt; URL niet vanuit de container bereikbaar.

- Na feedback van de eerste test: pootjes zijn nu één eigen afdruk (SVG); opeenvolgende opdrachten
  en voorbeelden hebben nooit hetzelfde getal na elkaar.

- Voorlezen: app kiest de beste lokale NL-stem (verbeterd/premium eerst), tempo 1,0, korte pauze
  na afbreken; ouders kunnen stem en tempo kiezen (Voorlezen in het oudergedeelte). Niet zelf gehoord.

- Fase 6 (PWA): service worker in `prompt`-modus; `src/pwa.ts` activeert een nieuwe versie pas
  als de app uit beeld gaat en zoekt zelf naar updates (max. 1×/uur). `e2e/offline.cjs` 12/12:
  scope, precache, koude start met server+netwerk uit, voortgang offline en na update.
  Versie (commit-hash) staat in het oudergedeelte. Live Pages-URL is vanuit de container niet
  bereikbaar (netwerkbeleid); handmatige iPad-checklist staat in README.md.

- Fase 7 (bruikbaarheidscontrole, zonder kind): zie `BRUIKBAARHEID.md`. Opgelost: 🏠 tijdens het
  vieren van de laatste opdracht verloor de hele ronde; terugspringen (`jumpBack`) heeft nu een eigen
  voorbeeld; tik in de voorraad naast een voorwerp legt er één. `e2e/touch.cjs` 12/12.

- Thuisknop naar de spelletjesportal (https://hopeisdope.github.io/): SVG-huisje rechtsboven op het
  beginscherm en de wereldkaart (`[data-portal]`, `portalButton()` in `presentation/portal.ts`).
  Op de kaart is de oude 🏠 (terug naar begin) nu een SVG-tandwiel (`gearSvg()`). Navigatie in
  `presentation/portal.ts` met `location.assign(location.origin + '/')` — de enige uitzondering op de
  padregel (bewust geen `BASE_URL`). `app.ts` roept eerst `save()` aan. Korte indruk-animatie, niet
  bij "Beperk beweging". Tests: `tests/portal.test.ts`, `e2e/portal.cjs` 8/8.

- Tafels: vierde missie `kippenhok` (meteen open, `openFromStart` in `state/world.ts`), vaardigheden
  `multiply` en `skipCount` in `math/skills.ts`, tafels als ouderinstelling (`settings.tables`,
  standaard [2]; via `Adaptation.tables` naar `buildTask`). Nestjes in `presentation/visuals.ts`
  (`nests()`/`nestSvg()`). `SKILL_IDS` en `PROMPTS` worden nu van `SKILLS` afgeleid.
  Geen schema-ophoging (alleen nieuwe sleutels). Restrisico: een nog open oude versie wist bij
  opslaan de nieuwe statistieken en gezien-voorbeelden. Plan en review: `PLAN_TAFELS.md`.

## Nog te observeren met het kind
- Kippenhok: telt het kind per ei of in sprongen? Begrijpt het × na de plus-som?
- Huisje (alle spelletjes) vs. tandwiel (terug naar begin) vs. 🏠 in een opdracht: duidelijk?
- Terugspringen: begrijpelijk na het nieuwe voorbeeld? Vindt het kind ❓ als het vastzit?
- Getallenlijn tot 20: tikt het op de (smalle) stenen of gebruikt het ⬅️/➡️?
- Begrijpt het de kaart: slotje = nog dicht, ring/▶ = bezig, vinkje = klaar? Volgt het de uil?
- Herkent het de drie iconen (pootjes, mand, kikker) zonder uitleg?
- Slepen of tikken: wat doet het kind uit zichzelf? Lukt slepen op de iPad mini?
- Getallenlijn: snapt het ⬅️/➡️ + ✔, en de boogjes met nummers? Terugspringen?
- Ordenen (trap), splitshuis, tienveld, "meer" bij vergelijken: begrijpelijk na het voorbeeld?
- Zijn de voorbeelden niet te lang (ordenen ± 7 s)? Is 5 s wachten tot de hulphand goed?
- Motiveren sterren/dieren, of leiden ze af? Zijn geluidjes prettig of storend?
- Wordt 🏠 per ongeluk getikt? Is automatisch doorgaan na 1,4 s goed?
- Adaptief: voelt "makkelijker na 2 moeilijke opdrachten" goed, of te snel/te traag?
- Vindt het kind per ongeluk de ouderpoort (👪)? Is het oudergedeelte voor jou duidelijk?

## Let op
- Plaatjes: altijd via `art(id)` (`presentation/art.ts`), namen in `missions/art.ts`. Een bestand
  `src/assets/art/<id>.webp|svg` vervangt vanzelf de emoji-fallback. Werkwijze: `PLAN_ART.md`,
  prompts: `art/PROMPTS.md`, aanleveren in Dropbox `/RekenWereld-art/inbox`.
- Kaart: nieuwe of verplaatste missie → `node e2e/map.cjs` (overlap van missies, uil en hand).
- Elk plan en elke commit eerst langs de subagent `reviewer` (`.claude/agents/reviewer.md`);
  commitbericht krijgt `Reviewed-by: reviewer-agent`, anders weigert de commit-msg-hook.
- Push naar `main` = deploy. Afspraak: na elke commit direct naar `main` pushen.
- `npm run check` bouwt voor base `/`; voor de e2e-tests eerst `npm run preview:pages`.
- Pages-pad is hoofdlettergevoelig: `/RekenWereld/`.
- Hook activeren per clone: `git config core.hooksPath .githooks`.
