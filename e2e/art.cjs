// Plaatjes (PLAN_ART.md): in het kinderdeel staat nergens een plaatjesnaam ('fox', 'check' …)
// als tekst of in CSS ::before/::after, alle <img class="art"> laden, de vervangen plekken
// gebruiken art() (data-art), en elk goed antwoord (knop of steen) houdt zijn vinkje.
// Bezoekt start, kaart, voetstappen ronde 3 (vergelijken), rivier ronde 1 (getallenlijn),
// kippenhok ronde 1 (groepjes) en de eindschermen.
//
//   npm run preview:pages            (in een tweede terminal)
//   node e2e/art.cjs
const fs = require('node:fs');
const path = require('node:path');
const h = require('./helpers.cjs');
const { tap } = h;

const source = fs.readFileSync(path.join(__dirname, '../src/missions/art.ts'), 'utf8');
const list = source.slice(source.indexOf('ART_IDS = ['), source.indexOf('] as const'));
const IDS = [...list.matchAll(/'([a-z][a-z0-9-]*)'/g)].map((m) => m[1]);
// Zelfde schemaversie als de app, zodat de vooraf gezette voortgang niet wordt weggegooid.
const SCHEMA = Number(fs.readFileSync(path.join(__dirname, '../src/storage/storage.ts'), 'utf8').match(/SCHEMA_VERSION\s*=\s*(\d+)/)[1]);

async function inspect(page) {
  return page.evaluate((ids) => {
    const shown = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode.textContent.trim();
      if (ids.includes(t)) shown.push(t);
    }
    for (const e of document.querySelectorAll('body *')) {
      for (const pseudo of ['::before', '::after']) {
        const c = getComputedStyle(e, pseudo).content;
        if (!c || c === 'none' || c === 'normal') continue;
        const v = c.replace(/^["']|["']$/g, '');
        if (ids.includes(v) || /[✔🔓]/u.test(v)) shown.push(`${pseudo} ${v}`);
      }
    }
    const broken = [...document.querySelectorAll('img.art')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.dataset.art);
    return { shown, broken, arts: document.querySelectorAll('[data-art]').length, imgs: document.querySelectorAll('img.art').length };
  }, IDS);
}

(async () => {
  const r = h.reporter();
  const { browser, ctx, page, errors, foreign } = await h.launch();
  // Elke groene knop of steen moet een vinkje hebben; een MutationObserver ziet het als het
  // vinkje (ook maar even) ontbreekt nadat de knop goed is gemarkeerd.
  await ctx.addInitScript(() => {
    window.__right = { seen: 0, missing: [] };
    new MutationObserver(() => {
      for (const e of document.querySelectorAll('.choice.right, .stone.right')) {
        if (!e.__counted) { e.__counted = true; window.__right.seen++; }
        if (!e.querySelector(':scope > .check-badge')) window.__right.missing.push(e.className);
      }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  });
  // Startpunt: voetstappen 2 rondes en appelmand 1 ronde klaar, zodat ronde 3 (vergelijken) en
  // de rivier (getallenlijn) meteen te spelen zijn.
  const done = (k) => ({ roundsDone: k, completed: false, bestStars: 2, timesPlayed: k });
  await page.evaluate(([p, v]) => localStorage.setItem('rekenwereld:v1', JSON.stringify({ schemaVersion: v, progress: p, settings: {}, skills: {}, updatedAt: 'x' })), [{ voetstappen: done(2), appelmand: done(1) }, SCHEMA]);
  await page.reload();
  const problems = [];
  let screens = 0;
  let imgs = 0;
  const check = async (where) => {
    await h.sleep(150);
    const res = await inspect(page);
    screens++;
    imgs = Math.max(imgs, res.imgs);
    if (res.shown.length) problems.push(`${where}: naam als tekst ${res.shown.join(', ')}`);
    if (res.broken.length) problems.push(`${where}: niet geladen ${res.broken.join(', ')}`);
    if (res.arts === 0) problems.push(`${where}: geen enkel plaatje via art()`);
  };
  try {
    r.step(0, `${IDS.length} plaatjesnamen gelezen uit src/missions/art.ts`, IDS.length > 40);
    await check('start');
    await tap(page, '.play-button');
    await page.waitForSelector('.map');
    await check('kaart');
    const mapArt = await page.evaluate(() => ({
      icons: document.querySelectorAll('.node-icon [data-art]').length,
      decor: document.querySelectorAll('.map-decor [data-art]').length,
      animals: document.querySelectorAll('.collection .animal [data-art]').length,
      title: !!document.querySelector('.topbar h1 [data-art]'),
    }));
    r.step(1, `Kaart via art(): ${mapArt.icons} missie-iconen, ${mapArt.decor} versieringen, ${mapArt.animals} dieren, titel ${mapArt.title}`, mapArt.icons === 4 && mapArt.decor >= 5 && mapArt.animals === 12 && mapArt.title);

    for (const id of ['voetstappen', 'rivier', 'kippenhok']) {
      await tap(page, `.mission-tile[data-mission="${id}"]`);
      await h.playMission(page, `art-${id}`, async (p, idx) => {
        await check(`${id} opdracht ${idx}`);
      });
      await check(`${id} eindscherm`);
      const reward = await page.evaluate(() => !!document.querySelector('.result .reward [data-art]'));
      if (!reward) problems.push(`${id} eindscherm: beloning niet via art()`);
      await tap(page, '.result .play-button.next');
      await page.waitForSelector('.map');
    }
    await check('kaart na spelen');
    r.step(2, `${screens} schermen bekeken: ${problems.length ? problems.slice(0, 4).join(' | ') : 'geen plaatjesnaam als tekst, alles geladen'} (${imgs} img.art)`, problems.length === 0);
    const right = await page.evaluate(() => window.__right);
    r.step(3, `Goede antwoorden met vinkje: ${right.seen} gezien, ${right.missing.length} zonder vinkje${right.missing.length ? ` (${[...new Set(right.missing)].join(', ')})` : ''}`, right.seen >= 10 && right.missing.length === 0);
    r.step(4, `Geen JS-fouten (${errors.length}), geen externe verzoeken (${foreign.length})`, errors.length === 0 && foreign.length === 0);
  } catch (e) {
    r.step('!', `Afgebroken: ${e.message.split('\n')[0]}`, false);
  } finally {
    await browser.close();
  }
  r.print();
})();
