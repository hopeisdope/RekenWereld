# Worklist

Lees aan het begin van elke sessie; bijwerken wanneer iets klaar is of erbij komt.

## Nu

- [ ] Pages-URL openen op iPad: https://hopeisdope.github.io/RekenWereld/ (deploy slaagt; URL nog niet zelf in een browser bekeken)
- [ ] Observatie met het kind: zie lijst in HANDOFF.md
- [ ] Testen op fysieke iPad en iPad mini: checklist *Handmatige controles* in README.md
  (installatie vanaf Pages-URL, veilige randen, staand/liggend, slepen, koude offline start, update)

- [ ] Na een paar dagen spelen in Home Assistant (dashboard "Kinderspellen") nakijken of de
  speelstatistiek klopt (minuten per missie, rondes, gestopt)

## Volgende

- [ ] Grafiek vervangen: batch 0–2 live (telbare voorwerpen: appels, steen, weegschaal, en
  SVG's ei/stip/poot). Batch 3 (kaart: mand, kikker, kip, loofboom, den, paddenstoel, bloem):
  opdracht `art/batch-3.md` klaar; wacht op de PNG's in Dropbox `inbox/`. Zie `PLAN_ART.md` "Stand"
- [ ] Open punten uit BRUIKBAARHEID.md: sleep-voorwerpen/vakjes < 88 px (uitzondering vastleggen of
  indeling aanpassen), smalle stenen op de getallenlijn tot 20, lege vergelijk-knop bij 0
- [ ] `e2e/nonreading.cjs` faalt soms bij ordenen in ronde 3 ("antwoord 1,2,3 niet goed"), slaagt bij
  opnieuw draaien: test of ordenen-interactie robuuster maken (2026-11-14)
- [ ] `e2e/*.cjs` in CI draaien (Playwright als devDependency)
- [ ] Export/import van voortgang (Safari wist opslag na 7 dagen niet gebruiken, behalve op beginscherm)
- [ ] Hervatten bewaart nu één onderbroken ronde; bij starten van een andere missie vervalt die
- [ ] Opgenomen stem voor instructies (bv. eigen opnames van een ouder) als de iPad-stemmen niet goed genoeg klinken

## Open vragen

- Kippenhok: telt het kind de eieren één voor één, of gebruikt het de sprongen (2, 4, 6)?
  Tafels van 5/10 geven uitkomsten tot 50/100: past dat bij de klas?

- Kloppen de drempels in `ADAPTIVE_RULES` (5 op rij → moeilijker, 2 op rij moeilijk → makkelijker) bij echt gebruik?

- Getal zoeken is 'hetzelfde getal vinden'; hoor-naar-symbool alleen met spraak. Voldoende?
- Vergelijken vraagt alleen "meer"; "minder" vraagt een symbool dat zonder lezen werkt. Nodig?
- 🏠 stopt direct zonder bevestiging (voortgang wordt bewaard): per ongeluk tikken een probleem?
- Minimale iPadOS-versie van de doel-iPads? (nu uitgegaan van 15+)

## Klaar

- [x] Zuiniger reviewen: reviewer op Sonnet, één review per fase vóór de push naar `main` i.p.v.
  per commit, pre-push-hook bewaakt `main`, afspraken over korte sessies en schermafdrukken (CLAUDE.md)
- [x] Art batch 0: namen i.p.v. emoji (`missions/art.ts`), `art()` met emoji-fallback, vinkje en
  open slot als element, kaartversiering als HTML-laag; `tests/art.test.ts`, `e2e/art.cjs` (2026-11-30)
- [x] Kaart minder krap: vier missies als Z-pad, uil verder naast de missie, hand links van het
  badge; `e2e/map.cjs` controleert overlap op iPad/iPad mini staand en liggend (2026-11-30)
- [x] Reviewer-agent (`.claude/agents/reviewer.md`): elk plan en elke commit eerst goedgekeurd;
  commit-msg-hook eist `Reviewed-by: reviewer-agent` (2026-11-30)
- [x] Tafels: missie Het kippenhok (groepjes, sprongen, keersommen), tafels 2/5/10 kiesbaar voor
  ouders, meteen open; e2e bijgewerkt (4 missies, 12 rondes) (2026-11-29)
- [x] Kaart: 🏠 (terug naar begin) vervangen door SVG-tandwiel; portal-huisje ook rechtsboven op het
  beginscherm (geluidsknopje schuift ernaast); `e2e/portal.cjs` 8/8 (2026-11-14)
- [x] Thuisknop naar de spelletjesportal (root van de origin) op de wereldkaart: SVG-huisje,
  bewaart voortgang vóór het weggaan; `tests/portal.test.ts` + `e2e/portal.cjs` 6/6 (2026-11-14)

- [x] Fase 7: bruikbaarheidscontrole (zonder kind) — 🏠 tijdens vieren verloor de ronde, terugspringen
  zonder voorbeeld, voorraad als één tikdoel; bevindingen in BRUIKBAARHEID.md (2026-10-18)

- [x] Fase 6: PWA-publicatie gecontroleerd; updates pas als app uit beeld is, opslag-persist,
  versie in oudergedeelte, strengere build-controle in CI, e2e/offline.cjs (2026-10-18)

- [x] Voorlezen: beste lokale stem automatisch, tempo 1,0, pauze na afbreken; stem + tempo kiezen in oudergedeelte (2026-10-17)

- [x] Feedback test: één pootafdruk i.p.v. 🐾 (dubbel tellen); geen hetzelfde getal na elkaar (2026-10-17)

- [x] Fase 5: voortgang per vaardigheid, adaptieve regels, oudergedeelte, opslag v2 met herstel (2026-10-17)

- [x] Fase 4: wereldkaart, SVG-mascotte, statussen, ontgrendelen, verzameling, eindscherm, geluid (2026-10-16)
- [x] Fase 3: touch-interacties (knoppen, slepen/tikken, getallenlijn met stappen), hervatten (2026-10-16)
- [x] Fase 2: rekenengine (10 vaardigheden, niveaus, afleiders), rondes, ESLint (2026-10-16)
- [x] GitHub Pages actief: deploy-job van run #2 geslaagd (2026-10-16)
- [x] Fase 1.5: spelen zonder lezen — speelknop, plaatjes, voorbeelden, wijzende hand, ❓-hulp (2026-10-16)
- [x] Fase 1: startscherm, Getallenbos, 3 missies, complete missieflow (2026-10-16)
- [x] Projectwerkbestanden: CLAUDE.md, WORKLIST.md, HANDOFF.md, commit-msg-hook (2026-10-16)
- [x] Fase 0: inventarisatie, Vite/TS-skelet, PWA, Pages-workflow, README, IMPLEMENTATION_PLAN.md (2026-10-16)
