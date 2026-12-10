# Prompts voor ChatGPT — RekenWereld-illustraties

Werkwijze en achtergrond: `PLAN_ART.md` (zie daar ook "Stand"). De versies die ChatGPT zelf
leest staan in Dropbox `/RekenWereld-art/` (`PROMPTS-voor-ChatGPT.md`, `batch-N.md`,
`terugkoppeling-batch-N.md`); dit bestand is de bron. Claude schrijft de prompts; jij maakt de
beelden in ChatGPT en zet ze in Dropbox; Claude haalt ze op, controleert, verkleint en bouwt ze in.

## Zo werk je

1. Begin per batch een **nieuwe chat** in ChatGPT.
2. Vanaf batch 2: upload eerst het gekozen **stijlblad** (staat in Dropbox in
   `/RekenWereld-art/`) en zeg: *"Gebruik voor alle afbeeldingen in deze chat precies deze stijl."*
3. Plak **één prompt per keer** en vraag één afbeelding per keer, geen rasters.
4. Controleer met het lijstje onder de prompt. Klopt iets niet: *"Nog een keer, maar …"*.
5. Download als **PNG** (niet als screenshot!) en zet hem in Dropbox in
   **`/RekenWereld-art/inbox`** met precies de **bestandsnaam** die erbij staat.
   - **Op iPad/iPhone**: tik op de afbeelding → deel → *Bewaar in Bestanden* → Dropbox →
     `RekenWereld-art` → `inbox`. **Niet** via Foto's: dan kan de doorzichtige achtergrond
     verloren gaan.
   - **Op de computer**: downloaden en in de Dropbox-map slepen.
6. Zeg in de Claude-sessie dat de batch klaarstaat.

Algemeen voor elke afbeelding: transparante achtergrond, vierkant 1024×1024, één onderwerp in
het midden dat ±85% van het beeld vult, niets afgesneden, **geen tekst, letters of cijfers**,
middeldikke contour en weinig kleine details (de plaatjes worden soms maar 40 px groot).

---

## Batch 1 — stijlblad en proef

### 1a. Stijlblad (moodboard) — `stijlblad.png`

Dit beeld hoeft niet transparant te zijn: het is de stijlreferentie voor alle volgende batches.
Laat er gerust 3–4 versies van maken en kies de mooiste. Begin daarna een **nieuwe chat**,
upload alleen het gekozen stijlblad en maak daarin 1b en 1c.

> Maak een stijlblad voor een kinderspel dat zich afspeelt in een vriendelijk bos. Toon zes losse objecten netjes naast elkaar in twee rijen
> op een effen crèmekleurige achtergrond, met ruimte ertussen: een rode appel, een vos die
> zit, een groene kikker, een gevlochten mand, een dennenboom en een gele ster.
> Stijl: zachte prentenboek-vectorstijl, ronde vriendelijke vormen, egale kleuren met één zachte
> schaduwtint per vlak, een duidelijke, middeldikke contourlijn in een donkere tint van de eigen
> kleur (geen zwarte lijnen), weinig kleine details, geen glans, geen textuur, geen fotorealisme. Warm bospalet: bosgroen, appelrood,
> zonnegeel, hemelsblauw, warm bruin en crème. Geen tekst, letters of cijfers.

Zet de gekozen versie als `stijlblad.png` in `/RekenWereld-art/inbox`.

Controle: zes losse objecten · geen zwarte omlijning · geen tekst of titel · geen glans · rustig en warm · zou je
kind de vos, kikker en appel meteen herkennen?

### 1b. Proef: rode appel — `apple-red.png`

> Gebruik precies de stijl van het bijgevoegde stijlblad. Teken precies één rode appel met een klein
> steeltje en één groen blaadje, licht 3/4-aanzicht. Transparante achtergrond, gecentreerd,
> vult 85% van het beeld, niets afgesneden. Geen tekst, geen tweede appel, geen schaduw op de
> grond.

Controle: één appel · transparant (geen wit of geblokt vlak) · blad en steel goed zichtbaar

### 1c. Proef: vos — `fox.png`

> Gebruik precies de stijl van het bijgevoegde stijlblad. Teken één vriendelijke jonge vos die rechtop
> zit en de kijker aankijkt, hele vos zichtbaar inclusief staart. Transparante achtergrond,
> gecentreerd, vult 85% van het beeld, niets afgesneden. Geen tekst, geen schaduw op de grond.

Controle: hele vos · transparant · vriendelijk, niet eng · past bij de appel

**Na batch 1:** Claude haalt de drie bestanden op, controleert of de transparantie Dropbox
heeft overleefd (de proef uit `PLAN_ART.md`), en laat je de appel en de vos in de app zien
naast de huidige emoji. Daarna kies je definitief en volgt batch 2. *(Uitgevoerd, zie hieronder.)*

**Uitkomst batch 1 (2026-12-02):** stijlblad goedgekeurd (`art/stijlblad.webp`). Appel en vos
moesten opnieuw: eerst aquarel met glans en een geschilderd schaakbord (bij de appel in het gaatje
tussen steel en blad); de tweede poging is vlak en echt transparant. Lessen, voortaan in elke
prompt: "vlakke vectorstijl, geen aquarel, geen glanslicht" en "echt transparant, ook in
ingesloten gaatjes; controleer op magenta".

---

## Batch 2 — telbare voorwerpen en hint

Staat voor ChatGPT in Dropbox als `/RekenWereld-art/batch-2.md`:
- `apple-green.png`: lichter geelgroen met **twee** blaadjes (kleurenblind-proof naast de rode).
- `stone.png`: één ronde, platte grijze stapsteen, niet te donker.
- `scale.png`: balansweegschaal, één kant lager, lege schaaltjes.

Ei, stip, pootafdruk en nestje tekent Claude als SVG (besluit 1: kleinste telbare dingen).

---

## Batch 3 — kaart

Volledige opdracht: `art/batch-3.md` (staat voor ChatGPT in Dropbox als
`/RekenWereld-art/batch-3.md`): mand met appels, kikker (recht van voren: ook het figuurtje op de
getallenlijn), kip, loofboom, dennenboom, paddenstoel, bloem. Pootjes (SVG) en steen zijn er al.
