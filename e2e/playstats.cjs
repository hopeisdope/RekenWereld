// Speelstatistiek: lokaal en onder automatisering doet de module niets. Na een gespeelde
// missie en het verbergen van de pagina is er geen verzoek naar de Home Assistant-webhook
// (hooks.nabu.casa) of naar een andere origin, en geen buffer in localStorage.
//
//   npm run preview:pages            (in een tweede terminal)
//   node e2e/playstats.cjs
const h = require('./helpers.cjs');
const { tap } = h;

(async () => {
  const r = h.reporter();
  const { browser, page, errors, foreign } = await h.launch();
  try {
    await tap(page, '.play-button');
    await page.waitForSelector('.map');
    await tap(page, '.mission-tile.suggested');
    await h.waitReady(page);
    await h.playMission(page, 'playstats-voetstappen');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new PageTransitionEvent('pagehide'));
    });
    await h.sleep(300);
    const webhook = foreign.filter((url) => url.includes('hooks.nabu.casa'));
    r.step(1, `Geen verzoek naar de webhook (${webhook.length})`, webhook.length === 0);
    r.step(2, `Geen verzoek naar een andere origin (${foreign.length})`, foreign.length === 0);
    const buffer = await page.evaluate(() => localStorage.getItem('rekenwereld:playstats'));
    r.step(3, 'Geen speelstatistiek-buffer in localStorage', buffer === null);
    r.step(4, `Geen JS-fouten (${errors.length})`, errors.length === 0);
  } catch (e) {
    r.step('x', `Fout: ${e.message}`, false);
  } finally {
    r.print();
    await browser.close();
  }
})();
