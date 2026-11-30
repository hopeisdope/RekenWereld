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
- Opslag: alleen `localStorage` op het apparaat, geen backend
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
- Na elke commit direct naar `main` pushen (`git push origin main`). Werk op `main`;
  geen feature-branches tenzij daar expliciet om gevraagd wordt.
- Elke push naar `main` publiceert naar GitHub Pages: draai vooraf `npm run check`.

## Review (verplicht)
- De reviewer-agent (`.claude/agents/reviewer.md`, subagent `reviewer`) keurt **elk plan** en
  **elke commit** goed voordat er gebouwd, gecommit of gepusht wordt.
- Plan: na het schrijven van een plan (`PLAN_*.md` of een plan in de chat) eerst de reviewer;
  bevindingen verwerken; pas bouwen na `OORDEEL: GOEDGEKEURD`.
- Commit: eerst `git add`, `npm run check` en (bij wijzigingen in `src/`, `e2e/`, `public/`,
  `index.html`, `vite.config.ts` of afhankelijkheden in `package.json`) de e2e-tests. Dan de reviewer, met het geplande commitbericht en de
  e2e-uitkomsten. Bij `AFGEKEURD`: oplossen en opnieuw laten reviewen.
- Na goedkeuring een trailer in het commitbericht: `Reviewed-by: reviewer-agent`. De
  commit-msg-hook (`.githooks/commit-msg`) weigert commits zonder die regel, behalve merges,
  reverts en `fixup!`/`squash!`/`amend!`-commits. De hook werkt alleen als hij aan staat:
  `git config core.hooksPath .githooks` (per clone, ook in een nieuwe cloud-sessie).
- De reviewer wijzigt zelf niets; de hoofdagent past de oplossingen toe.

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
  voor pootjes `PAW`/`pawSvg()` uit `presentation/visuals.ts`.
- Nooit twee opdrachten na elkaar met hetzelfde getal (antwoord), ook niet voorbeeld → zelf
  proberen → eerste opdracht; geregeld in `missions/build.ts` en `missions/demos.ts`.
- Nieuwe bedieningsvorm = `Interaction` (`presentation/interactions/types.ts`) met `hintTarget()`;
  slepen altijd met tik-alternatief; respecteer `reducedMotion()`.
- Adaptiviteit: alle drempels in `ADAPTIVE_RULES` (`state/mastery.ts`); regels puur en
  deterministisch, nooit niveau of "beheerst" op basis van één antwoord. Ouderinstelling gaat voor.
- Oudergedeelte (`screens/parent.ts`) mag gewone tekst gebruiken; het kind heeft het nooit nodig.
- Geen externe netwerkverzoeken (geen CDN, fonts, analytics).
- Publieke repo: geen persoonsgegevens van het kind in code, commits of issues.
- Opslagschema wijzigen = `SCHEMA_VERSION` ophogen en migratie toevoegen in `src/storage/`.

## Debuggen
- Lokaal: browser-devtools; service worker is in `npm run dev` uitgeschakeld, gebruik
  `npm run preview:pages` om PWA/offline te testen.
- Opgeslagen voortgang: `localStorage.getItem('rekenwereld:v1')` in de console.
- iPad: Safari Web Inspector via een Mac (Instellingen → Safari → Geavanceerd → Webinspector).
- Deploy-fouten: tabblad Actions op GitHub.
