# RekenWereld

Nederlandstalige reken-PWA (avonturenwereld met gebieden en missies) voor een kind van 6 jaar
in groep 3, op iPad en iPad mini.

Algemene werkafspraken staan in `~/.claude/CLAUDE.md`. Dit bestand voegt toe wat specifiek is
voor dit project.

## Sessiestart
Lees eerst `WORKLIST.md`. Houd `HANDOFF.md` actueel aan het eind van lange sessies.
Architectuur, MVP en risico's: `IMPLEMENTATION_PLAN.md`.

## Stack
- TypeScript 5.9 (strict), Vite 8, Node 22 (`.nvmrc`)
- HTML5 Canvas voor de wereld, HTML/CSS voor bediening
- PWA via vite-plugin-pwa (Workbox `generateSW`)
- Opslag: voortgang alleen in `localStorage` op het apparaat, geen backend; enige uitzondering: de speelstatistiek-beacon (`presentation/playStats.ts`) naar de eigen Home Assistant van de ouder, alleen vanaf de live site
- Tests: Vitest
- Hosting: GitHub Pages via `.github/workflows/deploy.yml` (push naar `main`)

## Commando's

```bash
npm ci && npm run dev        # http://localhost:5173/
npm run preview:pages        # productiebuild op http://localhost:4173/RekenWereld/
npm test                     # unit-tests
npm run lint                 # ESLint
npm run check                # lint + typecheck + tests + build, zoals CI
```

## Git
- Werk op `main`; geen feature-branches tenzij daar expliciet om gevraagd wordt.
- Commit lokaal per stap. Push naar `main` pas na de review van de fase (elke push naar `main`
  publiceert naar GitHub Pages); draai vooraf `npm run check` en de e2e. De pre-push-hook
  (`.githooks/pre-push`) weigert een push naar `main` waarvan de laatste commit geen
  `Reviewed-by: reviewer-agent` heeft.
- Tussentijds veiligstellen (cloud-sessie kan verdwijnen) zonder te publiceren:
  `git push origin HEAD:wip` (de deploy draait alleen bij een push naar `main`).

## Review (verplicht, per fase)
- De reviewer-agent (`.claude/agents/reviewer.md`, subagent `reviewer`, draait op Sonnet) keurt
  **elk plan** en **elke fase** goed: één review vlak voor de push naar `main`, over alles wat nog
  niet op `origin/main` staat. Niet per commit.
- Plan: na het schrijven van een plan (`PLAN_*.md` of een plan in de chat) eerst de reviewer;
  bevindingen verwerken; pas bouwen na `OORDEEL: GOEDGEKEURD`.
- Fase: eerst `npm run check` en (bij wijzigingen in `src/`, `e2e/`, `public/`, `index.html`,
  `vite.config.ts` of afhankelijkheden in `package.json`) de e2e-tests. Dan de reviewer, met het
  bericht van de afsluitende commit en de e2e-uitkomsten.
- `AFGEKEURD`: de blokkerende punten oplossen, daarna een herreview van alleen die punten.
  Belangrijke en kleine punten die klein en duidelijk zijn, lost de hoofdagent op zonder nieuwe
  ronde en noemt ze in het commitbericht.
- De afsluitende commit krijgt de trailer `Reviewed-by: reviewer-agent`.
- Hooks aanzetten per clone (ook in een nieuwe cloud-sessie): `git config core.hooksPath .githooks`.
  `commit-msg` bewaakt de boekhouding, `pre-push` de review vóór `main`.
- De reviewer wijzigt zelf niets; de hoofdagent past de oplossingen toe.

## Zuinig werken (tokens)
- Korte sessies: na een afgeronde fase `HANDOFF.md` bijwerken en in een nieuwe sessie verder,
  in plaats van één steeds langer gesprek.
- Gericht lezen (`grep`, regelbereik) in plaats van hele bestanden of mappen; van lange
  uitvoer (tests, build) alleen de staart of de fouten tonen.
- Schermafdrukken alleen bekijken bij opmaakwijzigingen, hooguit 1–2 per wijziging; verder de
  e2e-uitkomsten (tekst) gebruiken.
- Geen subagents voor wat de hoofdagent zelf snel kan; de reviewer is de uitzondering.

## Conventies
- Code-identifiers in het Engels; teksten voor het kind, comments en documentatie in het Nederlands.
- `src/math` en `src/missions` blijven puur (geen DOM) en volledig unit-getest.
- Nooit hardgecodeerde paden naar `/RekenWereld/`: gebruik `import.meta.env.BASE_URL`,
  absolute `/…`-paden in `index.html` (Vite zet de base ervoor) of relatieve paden.
  Enige uitzondering: de thuisknop naar de spelletjesportal (`presentation/portal.ts`) gaat naar
  `location.origin + '/'`.
- Knoppen en sleepdoelen minimaal 88×88 CSS-px; niets mag alleen via tekst te begrijpen zijn.
  Uitzondering: stenen op de getallenlijn 0–10 (≥ 56 px breed, 112 px hoog, aansluitend).
- Lagen: `math` → `missions` → `state` (pure reducers) → `presentation` (DOM/canvas).
  Niveaus/grenzen per vaardigheid staan alleen in `src/math/skills.ts`; leerlijnen (rondes) in
  `src/missions/getallenbos.ts`.
  Presentatie bevat geen rekenlogica; teksten voor het kind staan in `presentation/texts.ts`.
- Geen tijdsdruk, geen strafpunten; altijd minstens één ster.
- **Spelen zonder lezen** (fase 1.5): elke stap moet te begrijpen zijn via beeld, getallen,
  beweging of de wijzende hand (👆/👉/👇). Tekst (`.caption`, titels) is alleen ondersteuning.
  Spraak is optioneel en alleen via lokale stemmen (`localService`). Nieuwe soort opdracht =
  voorbeeld in `missions/demos.ts` (voordoen → zelf proberen); acceptatietest `e2e/nonreading.cjs`
  leest nooit tekst en moet blijven slagen, net als `e2e/touch.cjs` en `e2e/progress.cjs`.
- Wereld: kaartindeling in `missions/map.ts`, regels (ontgrendelen, status, aanwijzen,
  verzameling) puur in `state/world.ts`, tekenen in `presentation/screens/map.ts`.
- Mascotte altijd via `mascot()`/`setPose()` (SVG), niet via emoji.
- Telbare voorwerpen moeten één ding per plaatje zijn: geen 🐾/👣 (twee afdrukken = dubbel tellen),
  geen 🪺 (nest met eieren);
  voor pootjes `art('paw')` (getekende SVG `src/assets/art/paw.svg`, zie `DRAWN_ART`).
- Nooit twee opdrachten na elkaar met hetzelfde getal (antwoord), ook niet voorbeeld → zelf
  proberen → eerste opdracht; geregeld in `missions/build.ts` en `missions/demos.ts`.
- Nieuwe bedieningsvorm = `Interaction` (`presentation/interactions/types.ts`) met `hintTarget()`;
  slepen altijd met tik-alternatief; respecteer `reducedMotion()`.
- Adaptiviteit: alle drempels in `ADAPTIVE_RULES` (`state/mastery.ts`); regels puur en
  deterministisch, nooit niveau of "beheerst" op basis van één antwoord. Ouderinstelling gaat voor.
- Oudergedeelte (`screens/parent.ts`) mag gewone tekst gebruiken; het kind heeft het nooit nodig.
- Geen externe netwerkverzoeken (geen CDN, fonts, analytics). Enige uitzondering: `presentation/playStats.ts`
  stuurt bij verbergen één `sendBeacon` met anonieme speeltijd per missie, sessies en de tellers
  `ronde_klaar`/`gestopt` naar de Home Assistant van de ouder (Nabu Casa-webhook). Alleen op
  `hopeisdope.github.io`, nooit onder `navigator.webdriver`; geen naam of ID (apparaat = schermmaat op
  10 px). Zelfde module als in DozenDoolhof, Kleurenbus en LuMi2d. De webhook-URL is noodgedwongen
  openbaar: bewust geaccepteerd risico, HA controleert spelnaam en begrenst waarden; bij misbruik
  webhook roteren en de URL in alle spellen vervangen.
- Publieke repo: geen persoonsgegevens van het kind in code, commits of issues.
- Opslagschema wijzigen = `SCHEMA_VERSION` ophogen en migratie toevoegen in `src/storage/`.

## Debuggen
- Lokaal: browser-devtools; service worker is in `npm run dev` uitgeschakeld, gebruik
  `npm run preview:pages` om PWA/offline te testen.
- Opgeslagen voortgang: `localStorage.getItem('rekenwereld:v1')` in de console.
- Speelstatistiek: buffer in `localStorage['rekenwereld:playstats']` (alleen op de live site; lokaal en in
  tests doet de module niets). Ontvangst in HA: automation "Kinderspellen - Speelstatistiek ontvangen"
  (traces), dashboard "Kinderspellen".
- iPad: Safari Web Inspector via een Mac (Instellingen → Safari → Geavanceerd → Webinspector).
- Deploy-fouten: tabblad Actions op GitHub.
