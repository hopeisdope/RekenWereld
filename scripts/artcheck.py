"""Controle van een aangeleverd plaatje (zie PLAN_ART.md): echte transparantie, ook in
ingesloten gaatjes (geschilderd schaakbord), lege rand, genoeg transparant.

Gebruik: python3 -I scripts/artcheck.py bestand.png ...   (exitcode 1 bij een fout)
Vereist Pillow en numpy (aanwezig in de cloud-sessie); hoort niet bij npm run check/CI.
Getoetst: keurt de eerste appel (schaakbord in het gaatje bij de steel) en vos van batch 1 af en
de tweede goed; een nagemaakt wit schaap en grijze steen met glimlicht geven geen vals alarm.
Het verwerkscript roept deze controle aan vóór het verkleinen (PLAN_ART.md, "Verwerken")."""
import sys
import numpy as np
from PIL import Image

def check(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(int)
    h, w, _ = im.shape
    a = im[..., 3]
    rgb = im[..., :3]
    problems = []
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    if border.max() > 0:
        problems.append(f'rand niet leeg (alfa max {border.max()})')
    clear = (a == 0).mean()
    if clear < 0.25:
        problems.append(f'maar {clear:.0%} volledig transparant')
    # Geschilderd schaakbord, ook in ingesloten gaatjes. ChatGPT tekent het (gemeten in
    # batch 1) als blokjes van ±8 px in twee bijna-witte tinten (±240 en ±252), of als grijze
    # blokjes afgewisseld met echt transparante. Per pixel een klasse: T (transparant),
    # G (neutraal grijs, 195–245), W (neutraal wit, ≥ 245); de rest (kleur, donker) telt niet.
    # Een rij is verdacht als er minstens 4 blokjes van 4–40 px in liggen die grenzen aan een
    # blokje van een andere klasse (T/G/W). Een wit of grijs onderwerp (schaap, steen,
    # glimlichtje) heeft lange of onregelmatige stukken en haalt dat niet.
    neutral = (a >= 128) & ((rgb.max(-1) - rgb.min(-1)) < 12)
    light = rgb.mean(-1)
    cls = np.zeros((h, w), dtype=np.int8)  # 0 = telt niet
    cls[a < 128] = 1  # T
    cls[neutral & (light >= 195) & (light < 245)] = 2  # G
    cls[neutral & (light >= 245)] = 3  # W
    pattern_rows = []
    for y in range(h):
        row = cls[y]
        if not ((row == 2) | (row == 3)).any():
            continue
        edges = np.flatnonzero(np.diff(row)) + 1
        starts = np.concatenate(([0], edges))
        ends = np.concatenate((edges, [w]))
        kinds = row[starts]
        lengths = ends - starts
        n = 0
        for i in range(len(kinds)):
            if kinds[i] in (2, 3) and 4 <= lengths[i] <= 40:
                nb = [kinds[j] for j in (i - 1, i + 1) if 0 <= j < len(kinds)]
                if any(o in (1, 2, 3) and o != kinds[i] for o in nb):
                    n += 1
        if n >= 4:
            pattern_rows.append(y)
    if len(pattern_rows) >= 10:
        problems.append(f'geschilderd schaakbordpatroon in {len(pattern_rows)} rijen (y {min(pattern_rows)}–{max(pattern_rows)})')
    ys, xs = np.nonzero(a > 0)
    box = (xs.min(), ys.min(), xs.max(), ys.max())
    fill = max(box[2] - box[0], box[3] - box[1]) / max(w, h)
    return problems, clear, fill

ok = True
for p in sys.argv[1:]:
    problems, clear, fill = check(p)
    ok &= not problems
    print(('OK  ' if not problems else 'FOUT') + f' {p.split("/")[-1]}: {clear:.0%} transparant, onderwerp {fill:.0%} breed' + (' — ' + '; '.join(problems) if problems else ''))
sys.exit(0 if ok else 1)
