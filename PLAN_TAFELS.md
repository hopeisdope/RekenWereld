# Plan: vermenigvuldigen (tafel van 2) in RekenWereld

Status: **gebouwd** (2026-11-29). Antwoorden op de open vragen: tafels 2, 5 en 10 kiesbaar in het
oudergedeelte (standaard 2); missie meteen open; notatie "groepjes"; vierde missie in het bos.
Afwijkingen van het plan: de tafels komen uit de ouderinstelling (niet uit een derde niveau), dus
uitkomsten kunnen boven 20 gaan als 5 of 10 aan staat; ronde 1 heeft tot 6 groepjes (zes
verschillende sommen); bij × met nestjes staat de plus-som er klein boven als brug.

## Doel

Het kind leert in groep 3 de eerste keersommen, te beginnen met de tafel van 2. Formeel
vermenigvuldigen hoort bij groep 4; in groep 3 is het informeel, dus licht houden. Een nieuwe
missie bouwt op van concreet naar abstract:

1. **Groepjes tellen**: 3 nestjes met elk 2 eieren → hoeveel eieren samen? Onder de nestjes
   `2 + 2 + 2` (herhaald optellen, `+` kent het kind al).
2. **Tellen met sprongen van 2**: 2, 4, 6, ?, 10 — met een nestje onder elke tegel.
3. **Keersom**: `3 × 2 = ?`, alleen getallen; bij een fout komen de nestjes terug als hint.

Zoals in de rest van het spel: geen tijdsdruk, altijd minstens één ster, te spelen zonder lezen
(beeld + getallen + wijzende hand), voorbeeld vóór elke nieuwe soort opdracht.

## Didactische keuzes

- **Notatie**: `3 × 2` = "3 groepjes van 2" (vermenigvuldiger eerst; zie open vraag 3).
  Het ×-teken komt pas in ronde 2/3; in ronde 1 staat `2 + 2 + 2` onder de nestjes.
- **Getallen blijven ≤ 20** (het getalbereik van groep 3). Tafel van 2 tot `10 × 2 = 20`.
- **Telbare voorwerpen** zijn één ding per plaatje (🥚). Het nestje is een eigen SVG-vorm,
  géén 🪺 (toont al eieren → dubbel tellen).
- **Eén beeld voor groepjes en telrij**: nestje met `stap` eieren, met het lopende totaal
  (2, 4, 6 …). Dat is de hint bij een keersom én het concrete beeld bij de telrij.
- **Afleiders keersom**: aantal groepjes (`a`, heel gangbare fout), de groepsgrootte (`b`),
  `a + b` (optellen i.p.v. keer), antwoord ± 2 (een groepje te veel/weinig), ± 1 (tel-fout).
- **Afleiders telrij**: ± 1 en ± stap. Níet de `missing`-afleider `a + b + 2` hergebruiken.
- **Voorbeelden**: `3 × 2`, `4 × 2`, `2 × 2` (eerste voorbeeld `3 × 2`: bij `2 × 2` zijn
  groepjes en grootte niet te onderscheiden). Telrij: `2,4,?,8` / `4,6,?,10` / `6,8,?,12`.

## Niveaus (alleen in `src/math/skills.ts`)

Bewust **twee** niveaus per vaardigheid. Een derde niveau (tafels 5 en 10) zou bereikbaar zijn via
`ADAPTIVE_RULES.maxShift = 1` en "Moeilijker" in het oudergedeelte, zonder voorbeeld of
introductie. Dat komt pas met een eigen ronde of missie.

| Vaardigheid | Niveau 0 | Niveau 1 |
|---|---|---|
| `multiply` | tafel van 2, × 1–5 (uitkomst ≤ 10), 3 keuzes | tafel van 2, × 1–10 (uitkomst ≤ 20), 4 keuzes |
| `skipCount` | sprongen van 2, rij van 4, ≤ 12, 3 keuzes | sprongen van 2, rij van 5, ≤ 20, 4 keuzes |

- `SkillLevel` krijgt `step?: number` en `maxFactor?: number`. `min`/`max` gaan voor beide over de
  **uitkomst** (dan valt de antwoordkeuze vanzelf binnen bereik); `choices` per niveau verplicht.
- Telrijen beginnen bij `step` (2, 4, 6 …), nooit bij 0, zodat er nooit "?, 2, 4" met antwoord 0
  staat. Grens: `start + (lengte − 1) · stap ≤ max`.

## Lagen en bestanden

### 1. `src/math` (puur, volledig unit-getest)
- `types.ts`: `Operation` + `'multiply' | 'skipCount'`. Eigen bewerkingen (niet `missing`),
  omdat `skillOf` terugvalt op `exercise.operation` (`missions/build.ts:22`).
  Operands: multiply `[groepen, grootte]`, skipCount `[start, gatIndex, lengte, stap]`.
- `generate.ts`: `makeMultiplication(rng, { table, maxFactor })`; telrij via een gedeelde
  generator met `makeMissing` (`step = 1` standaard) maar met de bewerking `skipCount`.
- `skills.ts`: `SkillId` + `multiply`, `skipCount`; niveaus; `generateExercise`;
  `didacticDistractors`; `choicesFor` binnen het niveaubereik.
- `check.ts`: `solve()` / `solveSteps()` voor beide bewerkingen.

### 2. Lijsten die TypeScript niet bewaakt (anders verdwijnen data stil)
- `state/mastery.ts:139` `SKILL_IDS` → afleiden van `Object.keys(SKILLS)`. Anders gaan de
  statistieken en ouderinstellingen van de nieuwe vaardigheden bij elke herstart verloren.
- `state/settings.ts:33` `PROMPTS` → afleiden van de vaardigheden + `jump`/`jumpBack`. Anders
  vergeet de app dat een voorbeeld al gezien is (voorbeeld bij elke start opnieuw).
- `state/report.ts:7` `SKILL_ORDER` → `skipCount`, `multiply` erbij, **pas in de missie-commit**
  (anders ziet de ouder twee lege rijen voor iets wat nog niet bestaat).
- Tests: per `SkillId` een round-trip door `parseSkillStats`, per `PromptKind` door `parseSettings`.

### 3. `src/missions` (puur)
- `types.ts`: `Theme` + `'eggs'`.
- `demos.ts`: `EXAMPLES` en `SKILL_FOR` voor beide; `answerOf` vervangen door `solve()` uit
  `math/check.ts` (nu valt een onbekende bewerking stil terug op `o[0]`).
- `getallenbos.ts`: vierde missie **`kippenhok`** ("Het kippenhok", thema `'eggs'`, kaarticoon 🐔).
  - Ronde 1 – Groepjes van 2: alleen `multiply` niveau 0, concreet, met `2 + 2 + 2` (één nieuw voorbeeld)
  - Ronde 2 – Sprongen van 2: `skipCount` 0/1 concreet + abstract, en `multiply` niveau 0/1 concreet
  - Ronde 3 – Keersommen: `multiply` niveau 0/1 abstract (nestjes alleen als hint)
  - Beloningen: 🐥 🐇 🐑 (niet 🐓 naast het kaarticoon 🐔, niet 🦢 naast 🦆)
- `map.ts`: node `kippenhok` op concrete coördinaten **rond (74, 24)**: de rivier (y ≈ 6–26 over de
  hele breedte) wordt aangepast of er komt een brug als decor; de 🌲 op (92, 34) schuift op. Pad
  verlengd vanaf `rivier` (32, 28). Controle op screenshots: node, sterren en uil niet in de rivier
  of buiten de kaart.
- Ontgrendelen: na ronde 1 van `rivier`, zoals nu (zie open vraag 2). Wie alles al klaar heeft,
  ziet de missie meteen open (zonder ontgrendel-animatie); acceptabel.

### 4. `src/presentation`
- `visuals.ts`: `THEME_EMOJI` + `eggs`; `nestSvg()`; cases `multiply` (nestjes, in ronde 1 met
  `2 + 2 + 2`, abstract `3 × 2 = ?`, hint = lopende totalen) en `skipCount` (de `number-path`,
  concreet met een nestje onder elke tegel; hint `+${stap}` i.p.v. de vaste `'+1'`).
  Tien nestjes = 2 rijen van 5 op iPad mini staand.
- `texts.ts`: `THING` + `eggs`; `promptText`/`hintText` voor beide ("3 groepjes van 2" of
  "3 keer 2", zie open vraag 3).
- `style.css`: nestjes; `.node[data-mission='kippenhok'] .node-icon`; de verzameling met 12 dieren
  (op 744 px staand twee regels → de kaartmaat `calc(100vh - 290px)` nakijken).
- Bediening: alleen de bestaande `choice` (geen nieuwe `Interaction`); `reducedMotion()` volgt.

### 5. Tests
- Unit (nieuw): generators (bereik, uitkomst ≤ max, telrij-grens, start ≥ stap), afleiders,
  `isConsistent`, demos (geen herhaling van getallen), `buildRoundTasks` voor `kippenhok`,
  round-trips uit punt 2, laden van een opgeslagen v2-bestand van vóór deze wijziging.
- Unit (bestaand, bijwerken): `missions.test.ts:9` (lijst met ids), `mastery.test.ts:165-166`
  (12 dieren, 12 rijen), `world.test.ts:62-64` + `prog()`-helper (4 missies),
  `guidance.test.ts:12` (`KINDS`), `skills.test.ts:20` (grenstest per vaardigheid, nu zonder default).
- e2e `helpers.cjs` → `visualAnswer`: nestjes tellen; `×` in de regex; telrij met de stap
  afgeleid uit twee zichtbare tegels (nu vorige + 1).
- e2e verwachtingen: `nonreading.cjs:34,80,123`, `progress.cjs:126,171` (4 statussen),
  9/9 → 12/12, missielijsten in `nonreading.cjs:104` en `touch.cjs:137`.
- Screenshots iPad (744×1133) en iPad mini, staand en liggend.

### 6. Documentatie
`WORKLIST.md`, `HANDOFF.md` (incl. restrisico hieronder), `IMPLEMENTATION_PLAN.md`, `README.md`.

## Opslag
Geen `SCHEMA_VERSION`-ophoging nodig: alleen nieuwe sleutels, `migrate` laat v2 ongemoeid.
**Restrisico**: een nog draaiende oude versie (oud tabblad of oude service worker) gooit bij de
volgende save de nieuwe statistieken en gezien-voorbeelden weg. Accepteren en noteren.

## Volgorde (elke commit: `npm run check` én de e2e-tests groen, dán pas pushen)

e2e zit niet in `npm run check`/CI, dus handmatig draaien vóór elke push.

1. **Fundament, onbereikbaar voor het kind**: math, lijsten uit punt 2, demos, visuals/texts,
   `Theme` `eggs` + unit-tests. Alles moet tegelijk mee, anders compileert het niet
   (`Record<PromptKind,…>` en de switches in `visual()`, `promptText()`, `hintText()`, `solve()`).
   Geen missie verwijst ernaar en `SKILL_ORDER` blijft gelijk.
2. **Missie zichtbaar**: `kippenhok`, kaart, `SKILL_ORDER`, CSS + e2e-helpers en -verwachtingen
   + bijgewerkte unit-tests, **in één commit** (anders breken de e2e-tests).
3. Documentatie.

Elke push = live op GitHub Pages.

## Later (niet in deze stap)
- Tafels van 5 en 10 (binnen 20) als eigen ronde of missie, met voorbeeld.
- Sprongen van 2 op de getallenlijn (getallenlijn-bediening met stapgrootte).
- Zelf groepjes maken door eieren in nestjes te slepen (nieuwe `drag`-variant).
- Verdelen/halveren; een eigen gebied ("Het Tafeleiland") als er meer bijkomen.

## Risico's
- **Eén voor één tellen** i.p.v. sprongen: daarom lopende totalen en de telrij.
- **×-teken onbekend**: eerst `2 + 2 + 2`, × pas in ronde 2/3 na een voorbeeld.
- **Te veel voorwerpen op iPad mini**: 2 rijen van 5 nestjes; screenshots controleren.
- **Kaart vol**: rivier/decor aanpassen; screenshots controleren.
- `e2e/nonreading.cjs` heeft een bekende flake bij ordenen (WORKLIST); niet verwarren met
  nieuwe fouten.

## Open vragen voor jou
1. Alleen de tafel van 2 nu, en 5/10 later (aanbevolen), of 5 en 10 er meteen bij?
2. Missie pas open na de rivier (zoals nu), of meteen open omdat het al op school gebeurt?
3. Hoe leest de school het: `3 × 2` = "3 groepjes van 2" of "3 keer 2" (of andersom)? Bepaalt
   ook wat de stem zegt.
4. Vierde missie in Het Getallenbos (aanbevolen) of meteen een nieuw gebied?
