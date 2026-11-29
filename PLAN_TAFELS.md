# Plan: vermenigvuldigen (tafel van 2) in RekenWereld

Status: **voorstel, nog niet gebouwd**. Eerst akkoord op de open vragen onderaan.

## Doel

Het kind leert in groep 3 de eerste keersommen, te beginnen met de tafel van 2. In RekenWereld
komt daarvoor een nieuwe missie die opbouwt van concreet naar abstract:

1. **Groepjes tellen**: 3 nestjes met elk 2 eieren → hoeveel eieren samen?
2. **Tellen met sprongen van 2**: 2, 4, 6, ?, 10 (de telrij van de tafel)
3. **Keersom**: `3 × 2 = ?`, alleen getallen; bij een fout komen de nestjes terug als hint

Zoals in de rest van het spel: geen tijdsdruk, altijd minstens één ster, te spelen zonder lezen
(beeld + getallen + wijzende hand), voorbeeld vóór elke nieuwe soort opdracht.

## Didactische keuzes

- **Notatie**: `3 × 2` = "3 groepjes van 2" (vermenigvuldiger eerst, zoals op de meeste
  Nederlandse scholen). Het ×-teken wordt in het voorbeeld geïntroduceerd: eerst de nestjes,
  dan verschijnt de som eronder.
- **Getallen blijven ≤ 20** (het getalbereik van groep 3). Tafel van 2 gaat tot `10 × 2 = 20`.
- **Telbare voorwerpen** zijn één ding per plaatje (🥚). Het nestje/doosje is een eigen SVG/CSS-vorm,
  géén emoji met eieren erin (🪺 toont al eieren → dubbel tellen).
- **Hint bij een fout**: onder elk nestje verschijnt het tussentotaal (2, 4, 6 …): zo ziet het
  kind de sprongen van 2 in plaats van één voor één te tellen.
- **Afleiders** (veelgemaakte fouten): één groepje te veel/te weinig (antwoord ± 2), optellen in
  plaats van keer (`3 + 2`), ± 1 (tel-fout).

## Niveaus (alleen in `src/math/skills.ts`)

| Vaardigheid | Niveau 0 | Niveau 1 | Niveau 2 |
|---|---|---|---|
| `multiply` (groepjes / keersom) | tafel van 2, × 1–5 | tafel van 2, × 1–10 | tafels 2, 5 en 10 met uitkomst ≤ 20 |
| `skipCount` (telrij met sprongen) | sprongen van 2, rij van 4, tot 10 | sprongen van 2, rij van 5, tot 20 | sprongen van 2, 5 of 10, tot 20 |

`SkillLevel` krijgt twee optionele velden: `tables?: readonly number[]` (welke tafels) en
`step?: number` (sprong in de telrij). Niveau 2 is alleen bereikbaar via de adaptieve regels of
de ouderinstelling ("Moeilijker"); de leerlijn zelf blijft bij de tafel van 2.

## Lagen en bestanden

### 1. `src/math` (puur, volledig unit-getest)
- `types.ts`: `Operation` + `'multiply' | 'skipCount'`.
  Operands: multiply `[groepen, grootte]`, skipCount `[start, gatIndex, lengte, stap]`.
- `generate.ts`: `makeMultiplication(rng, { tables, minFactor, maxFactor, max })` en
  `makeSkipCount(rng, { step, length, max })` (rij begint op een veelvoud van de stap; gat
  niet altijd aan het eind, net als `makeMissing`).
- `skills.ts`: `SkillId` + `multiply`, `skipCount`; niveaus; `generateExercise`;
  `didacticDistractors` (± stap, ± 1, a + b); `choicesFor` blijft binnen 0–20.
- `check.ts`: `solveSteps` voor beide bewerkingen (voor `isConsistent`).

### 2. `src/missions` (puur)
- `getallenbos.ts`: vierde missie **`kippenhok`** ("Het kippenhok", thema `'eggs'`, kaarticoon 🐔).
  - Ronde 1 – Groepjes van 2 (concreet): `multiply` niveau 0 ×4, `skipCount` niveau 0 ×2
  - Ronde 2 – Sprongen van 2: `skipCount` 0/1 concreet + abstract, `multiply` niveau 1 concreet
  - Ronde 3 – Keersommen: `multiply` niveau 0/1 abstract (nestjes alleen als hint)
  - Beloningen: drie nieuwe dieren die nog niet in de verzameling staan (bv. 🐓 🐣 🦉 — 🦉 kan
    verwarren met de mascotte, dus liever 🐥/🦢/🐇; zie open vragen).
- `types.ts`: `Theme` + `'eggs'`.
- `map.ts`: node voor `kippenhok` (rechtsboven, over de rivier) + het pad verlengd.
- `demos.ts`: `EXAMPLES` voor `multiply` en `skipCount` (drie elk, verschillende antwoorden,
  bv. `2×2=4`, `3×2=6`, `1×2=2`; rij `2,4,?,8`) + `SKILL_FOR`/`answerOf`.
- Ontgrendelen: zoals de andere missies, na ronde 1 van `rivier` (regel in `state/world.ts`
  hoeft niet te veranderen). **Zie open vraag 2** voor eerder vrijgeven.

### 3. `src/state`
- `report.ts`: `SKILL_ORDER` + `skipCount`, `multiply` (na `makeTen`).
- Opslag: nieuwe vaardigheden en missie zijn alleen nieuwe sleutels; `parseSkillStats` loopt al
  over `SKILL_IDS`, oude data blijft geldig → **geen** `SCHEMA_VERSION`-ophoging nodig.
  Wel een unit-test die een opgeslagen v2-bestand van vóór deze wijziging laadt.

### 4. `src/presentation`
- `visuals.ts`:
  - `multiply`: rij nestjes (SVG-vormpje), in elk `grootte` × 🥚; max 10 nestjes →
    2 rijen van 5 op iPad mini staand. Bij hint: tussentotaal onder elk nestje.
    Abstract: alleen `3 × 2 = ?`.
  - `skipCount`: hergebruikt de `number-path` van `missing`, met `+2` i.p.v. `+1` als hint.
- `texts.ts`: korte teksten/spraak ("Hoeveel eieren zijn het samen?", "Welk getal mist?").
- `screens/parent.ts`: niets extra; de rijen komen uit `parentReport`.
- Bediening: alleen bestaande `choice` (geen nieuwe `Interaction`). Sprongen van 2 op de
  getallenlijn en eieren in nestjes slepen zijn een latere fase (zie onder).
- CSS: nestjes, ≥ 88 px antwoordknoppen (bestaand), `reducedMotion()` gerespecteerd.

### 5. Tests
- Unit: generators (bereik, tafels, nooit > 20, consistent), afleiders, demos (geen
  herhaling van getallen, ook voorbeeld → zelf → eerste opdracht), `buildRoundTasks` voor
  `kippenhok`, world-status met 4 missies, rapport, laden van oude opslag.
- e2e `helpers.cjs` → `visualAnswer`: nestjes tellen; `×` in de vergelijking; skipCount-rij
  (tegels met stap).
- e2e verwachtingen bijwerken: `available,locked,locked` → `…,locked` (4 missies) in
  `nonreading.cjs` en `progress.cjs`; "9/9 sterren/dieren" → 12/12; lijsten met missie-ids
  in `nonreading.cjs` en `touch.cjs` uitbreiden.
- Screenshots iPad (744×1133) en iPad mini, staand en liggend: 10 nestjes passen zonder
  zijwaarts scrollen.

### 6. Documentatie
`WORKLIST.md`, `HANDOFF.md`, `IMPLEMENTATION_PLAN.md` (nieuwe fase), `README.md` (leerdoelen).

## Volgorde van werken (elk een eigen commit, `npm run check` + e2e groen, dan push)

1. math + unit-tests (nog niets zichtbaar)
2. missie, voorbeelden, kaart, visuals → speelbaar
3. e2e bijwerken + screenshots controleren
4. documentatie

Elke push = live op GitHub Pages; stap 1 is onzichtbaar voor het kind.

## Later (niet in deze stap)
- Sprongen van 2 op de getallenlijn (getallenlijn-bediening met stapgrootte).
- Zelf groepjes maken door eieren in nestjes te slepen (nieuwe `drag`-variant).
- Verdelen/halveren als omkering.
- Een eigen gebied ("Het Tafeleiland") met kaartkeuze, als er meer tafels bijkomen.

## Risico's
- **Eén voor één tellen** i.p.v. sprongen: daarom tussentotalen als hint en de telrij-opdrachten.
- **×-teken onbekend**: introduceren in het voorbeeld; abstract pas in ronde 3.
- **Te veel voorwerpen op iPad mini** (20 eieren): 2 rijen van 5 nestjes, kleinere eieren.
- **e2e-tests leunen op 3 missies**: bijwerken in dezelfde commit als de missie.
- `e2e/nonreading.cjs` heeft al een bekende flake bij ordenen (WORKLIST); niet verwarren met
  nieuwe fouten.

## Open vragen voor jou
1. Alleen de tafel van 2, of ook al 5 en 10 (binnen 20) in de leerlijn zelf?
2. Missie pas open na de rivier (zoals nu), of meteen open omdat het al op school gebeurt
   (bv. een schakelaar in het oudergedeelte)?
3. Klopt de notatie op school: `3 × 2` = 3 groepjes van 2? (Sommige methodes lezen het andersom.)
4. Vierde missie in Het Getallenbos (aanbevolen, weinig werk) of meteen een nieuw gebied?
