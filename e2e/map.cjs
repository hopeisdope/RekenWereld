// Kaartindeling: missies (ring, sterren, badge), de uil en de wijzende hand overlappen
// elkaar niet en blijven binnen de kaart, op iPad en iPad mini, staand en liggend,
// aan het begin, later (kippenhok aangewezen) en met een aangewezen missie die bezig is
// (▶-badge onder de hand), die laatste ook met "Beperk beweging" (dan staat de hand stil).
//
//   npm run preview:pages            (in een tweede terminal)
//   node e2e/map.cjs
const h = require('./helpers.cjs');
(async () => {
  const r = h.reporter();
  let n = 0;
  const done = (k) => ({ roundsDone: k, completed: k >= 3, bestStars: 2, timesPlayed: k });
  const PROGRESS = {
    begin: null, // voetstappen aangewezen, geen badge
    later: { voetstappen: done(1), appelmand: done(1), rivier: done(1) }, // kippenhok aangewezen
    // Aangewezen missie mét ▶-badge (bezig): hier kan de hand over het badge vallen.
    bezig: { voetstappen: done(3), appelmand: done(1), rivier: done(3), kippenhok: done(3) },
  };
  const VIEWPORTS = [['mini', { width: 744, height: 1133 }], ['ipad', { width: 820, height: 1180 }], ['land', { width: 1180, height: 820 }], ['minil', { width: 1133, height: 744 }], ['pro', { width: 1366, height: 1024 }]];
  for (const [tag, vp] of VIEWPORTS) {
    for (const [state, prog] of Object.entries(PROGRESS)) {
      for (const motion of state === 'bezig' ? ['no-preference', 'reduce'] : ['no-preference']) {
        const { browser, page } = await h.launch(vp, { reducedMotion: motion });
        if (prog) { await page.evaluate((p) => localStorage.setItem('rekenwereld:v1', JSON.stringify({ schemaVersion: 2, progress: p, settings: {}, skills: {}, updatedAt: 'x' })), prog); await page.reload(); }
        await h.tap(page, '.play-button');
        await page.waitForSelector('.map');
        await h.sleep(600);
        const res = await page.evaluate(() => {
          const r = (e) => e.getBoundingClientRect();
          const hit = (a, b, pad = 0) => a.left < b.right - pad && b.left < a.right - pad && a.top < b.bottom - pad && b.top < a.bottom - pad;
          const nodes = [...document.querySelectorAll('.mission-tile')].map((n) => ({ id: n.dataset.mission, box: r(n), ring: r(n.querySelector('.node-ring')), stars: r(n.querySelector('.stars')), badge: n.querySelector('.node-badge') && r(n.querySelector('.node-badge')), hand: n.querySelector('.point-down') && r(n.querySelector('.point-down')) }));
          const owl = r(document.querySelector('.map-owl'));
          const out = [];
          for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
            const A = nodes[i], B = nodes[j];
            for (const pa of ['ring', 'stars', 'badge']) for (const pb of ['ring', 'stars', 'badge']) if (A[pa] && B[pb] && hit(A[pa], B[pb])) out.push(`${A.id}.${pa} x ${B.id}.${pb}`);
          }
          for (const n of nodes) for (const p of ['ring', 'stars', 'badge']) if (n[p] && hit(owl, n[p], 6)) out.push(`uil x ${n.id}.${p}`);
          for (const n of nodes) if (n.hand) { if (n.badge && hit(n.hand, n.badge)) out.push(`hand x ${n.id}.badge`); for (const m of nodes) if (m !== n && (hit(n.hand, m.ring) || hit(n.hand, m.stars))) out.push(`hand x ${m.id}`); }
          const map = r(document.querySelector('.map'));
          for (const n of nodes) if (n.box.left < map.left - 4 || n.box.right > map.right + 4 || n.box.top < map.top - 4 || n.box.bottom > map.bottom + 4) out.push(`${n.id} buiten kaart`);
          if (owl.left < map.left - 4 || owl.right > map.right + 4 || owl.top < map.top - 4 || owl.bottom > map.bottom + 4) out.push('uil buiten kaart');
          const suggested = nodes.find((n) => n.hand);
          if (!suggested) out.push('geen wijzende hand');
          return out;
        });
        r.step(++n, `${tag} ${vp.width}×${vp.height}, ${state}${motion === 'reduce' ? ', beperk beweging' : ''}: ${res.length ? res.join('; ') : 'niets overlapt'}`, res.length === 0);
        await page.screenshot({ path: `${h.SP}/map-${tag}-${state}-${motion}.png` });
        await browser.close();
      }
    }
  }
  r.print();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
