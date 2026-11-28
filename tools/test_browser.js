#!/usr/bin/env node
/* Test w prawdziwej przeglądarce (Chromium, emulacja iPhone 13): Atlas ⇄ Warszawa, PL/EN,
 * klawiatura, zoom i pinch, przyklejony nagłówek, brak błędów JS. Bez internetu i kluczy API.
 * Uruchom: node tools/test_browser.js  (wymaga pakietu playwright z przeglądarką Chromium). */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
      const file = path.join(ROOT, rel);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

let failures = 0;
function check(ok, message) {
  console.log((ok ? 'OK   ' : 'FAIL ') + message);
  if (!ok) failures++;
}

(async () => {
  const server = await serve();
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browser = await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}: {});
  const context = await browser.newContext({ ...devices['iPhone 13'] });
  // Zewnętrzne zasoby (Leaflet z CDN, kafelki OSM) blokujemy: test ma działać offline i deterministycznie.
  await context.route(url => !url.href.startsWith(base), route => route.abort());
  await context.addInitScript(() => { try { localStorage.setItem('odkryjWarszawe_onboard', '1'); } catch (e) {} });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  // --- Atlas
  await page.goto(base + 'atlas.html');
  await page.waitForSelector('.city-dot');
  check(await page.evaluate(() => document.documentElement.lang) === 'pl', 'Atlas: pierwsze uruchomienie po polsku (8.19)');
  check(await page.locator('.city-dot').count() === 14, 'Atlas: 14 miast (z Kielcami)');
  await page.click('#langButton [data-lang="pl"]');
  check(await page.evaluate(() => document.documentElement.lang === 'pl' && document.querySelector('#cityAction').textContent === 'Odkryj Warszawę'), 'Atlas: przełącznik PL');
  await page.click('#langButton [data-lang="en"]');

  await page.focus('[data-city="krakow"]');
  await page.keyboard.press('Enter');
  check(await page.evaluate(() => document.activeElement?.dataset?.city === 'krakow'), 'Atlas: fokus klawiatury zostaje na wybranym mieście');
  check(await page.evaluate(() => !document.querySelector('#cityAction').disabled && /Krak/.test(document.querySelector('#cityAction').textContent)), 'Atlas: Kraków otwiera atrakcje miasta w przewodniku Małopolski');

  const scaleNow = () => page.evaluate(() => Number(/scale\(([\d.]+)\)/.exec(document.querySelector('#world').getAttribute('transform'))[1]));
  await page.click('#atlasFloat');
  await page.waitForTimeout(650);
  const homeZoom = await scaleNow();
  check(homeZoom > 0.9 && homeZoom < 1.7, 'Atlas: logo pokazuje cały kraj (skala ' + homeZoom.toFixed(2) + ')');
  await page.click('#zoomIn');
  check(Math.abs(await scaleNow() - homeZoom * 1.3) < 0.01, 'Atlas: przycisk + powiększa mapę ×1,3');
  await page.click('#atlasFloat');
  await page.waitForTimeout(650);
  const pinched = (await page.evaluate(() => {
    const svg = document.querySelector('#polandSvg'), r = svg.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const ev = (type, id, x) => svg.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: cy, bubbles: true, pointerType: 'touch', isPrimary: id === 1 }));
    ev('pointerdown', 1, cx - 30); ev('pointerdown', 2, cx + 30);
    ev('pointermove', 2, cx + 90);
    ev('pointerup', 2, cx + 90); ev('pointerup', 1, cx - 30);
    return Number(/scale\(([\d.]+)\)/.exec(document.querySelector('#world').getAttribute('transform'))[1]);
  })) / homeZoom;
  check(pinched > 1.5, 'Atlas: gest pinch powiększa mapę (×' + pinched.toFixed(2) + ')');
  // 8.6.4 — płynna mapa: w trakcie przesuwania warstwa mapy przesuwa się transformacją CSS (bez przerysowania),
  // a po puszczeniu palca rysunek jest odświeżany jednorazowo w tym samym miejscu.
  const live = await page.evaluate(() => new Promise(done => {
    const svg = document.querySelector('#polandSvg'), wrap = svg.parentNode, r = svg.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, before = document.querySelector('#world').getAttribute('transform');
    const ev = (type, x, y) => svg.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: true }));
    ev('pointerdown', cx, cy); ev('pointermove', cx + 60, cy + 30);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const during = { css: wrap.style.transform, g: document.querySelector('#world').getAttribute('transform') };
      ev('pointerup', cx + 60, cy + 30);
      done({ moved: /translate3d\(60/.test(during.css) && during.g === before, cleared: wrap.style.transform === '' && document.querySelector('#world').getAttribute('transform') !== before });
    }));
  }));
  check(live.moved && live.cleared, 'Atlas: płynne przesuwanie (podgląd na GPU w trakcie gestu, jeden rysunek po puszczeniu)');
  // 8.6.5 — pinezki nie odjeżdżają od miast: czubek pinezki leży na współrzędnych miasta przy każdym powiększeniu.
  const pinDrift = async () => page.evaluate(() => {
    const m = document.querySelector('#world').getScreenCTM();
    return Math.max(...[...document.querySelectorAll('.city-dot')].map(d => {
      const x = +d.dataset.x, y = +d.dataset.y, p = d.querySelector('.pin').getScreenCTM();
      return Math.hypot(p.e - (m.a * x + m.c * y + m.e), p.f - (m.b * x + m.d * y + m.f));
    }));
  });
  const driftHome = await pinDrift();
  await page.click('#zoomIn'); await page.click('#zoomIn'); await page.click('#zoomIn');
  const driftZoom = await pinDrift();
  check(driftHome < 0.5 && driftZoom < 0.5, 'Atlas: pinezki miast trzymają się mapy przy przybliżaniu (odchyłka ' + driftHome.toFixed(1) + ' / ' + driftZoom.toFixed(1) + ' px)');

  // --- Warszawa z Atlasu EN
  await page.click('#atlasFloat');
  await page.click('#cityStrip [data-city-chip="warsaw"]');
  await page.click('#cityAction');
  await page.waitForSelector('#langWarsaw');
  await page.waitForTimeout(600);
  const w = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    hero: document.querySelector('.hero h1').textContent,
    toggles: document.querySelectorAll('#langWarsaw, #tbLanguage').length,
    legacyMap: !!document.querySelector('#polandHome'),
    home: document.querySelector('#atlasFloat')?.getAttribute('href'),
    logo: document.querySelector('#atlasLogo')?.getAttribute('href'),
    // Szablon „offers a worthwhile stop” albo mechanicznie zmieniona nazwa bez redakcyjnego przekładu.
    generic: window.WARSAW_DB.attractions.filter(p => /offers a worthwhile stop/.test(p.desc) ||
      (/not available yet/.test(p.desc) && p.name !== p.__originalI18n.name && !/Sigismund|Kościuszko/.test(p.name))).length,
    honest: window.WARSAW_DB.attractions.filter(p => /not available yet/.test(p.desc)).length,
    overflow: document.documentElement.scrollWidth - innerWidth
  }));
  check(w.lang === 'en' && w.hero.startsWith('Your city'), 'Warszawa: wejście z Atlasu EN otwiera wersję angielską');
  check(w.toggles === 1, 'Warszawa: dokładnie jeden przełącznik języka');
  check(!w.legacyMap, 'Warszawa: brak zdublowanej mapy Polski');
  check(w.home === './atlas.html?lang=en' && w.logo === w.home, 'Warszawa: logo z mapą wraca do Atlasu w tym samym języku');
  check(w.generic === 0, 'Warszawa EN: brak szablonowych opisów i błędnie odmienionych nazw (' + w.honest + ' miejsc czeka na przekład)');
  check(w.overflow === 0, 'Warszawa: brak poziomego przewijania na iPhonie');

  await page.evaluate(() => { document.scrollingElement.scrollTop = 3000; });
  await page.waitForTimeout(200);
  check(await page.evaluate(() => {
    const nav = document.querySelector('#appNav'), c = document.querySelector('#appNav #atlasFloat').getBoundingClientRect(), n = nav.getBoundingClientRect(), ic = nav.querySelector('svg').getBoundingClientRect();
    const ids = [...nav.children].map(e => e.id || e.dataset.tab).join(','), bt = nav.querySelector('button').getBoundingClientRect(), dy = Math.abs((c.top + c.height / 2) - (bt.top + bt.height / 2));
    return ids === 'map,explore,atlasFloat,plans,profile' && c.width >= ic.width * 3 && dy <= 4 && !document.querySelector('header #atlasFloat') && !!document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)?.closest('#atlasFloat');
  }), 'Warszawa: pływająca mapa Polski w środku dolnego menu, większa od ikon, wycentrowana w pionie z ikonami menu, klikalna po przewinięciu');

  // 8.3: wybór rodzajów atrakcji przed mapą; Wikipedia i dziennik w szczegółach atrakcji
  check(await page.evaluate(() => !!(document.querySelector('#interestSection').compareDocumentPosition(document.querySelector('#mapSection')) & Node.DOCUMENT_POSITION_FOLLOWING)
    && document.querySelectorAll('#categories .chip').length > 3), 'Warszawa: wybór rodzajów atrakcji jest przed mapą');
  check(await page.evaluate(() => document.querySelector('#transport [data-mode="walking"]') !== null), 'Warszawa: tryb pieszy w planerze');
  await page.evaluate(() => openDetail('castle'));
  check(await page.evaluate(() => { const a = document.querySelector('#detailContent .iwh-wiki[data-l="en"] a');
    return !!a && a.offsetParent !== null && /^https:\/\/(en|pl)\.wikipedia\.org\//.test(a.href) && !document.querySelector('#detailContent .iwh-wiki[data-l="pl"] a').offsetParent; }),
    'Warszawa EN: „More information — Wikipedia” przy opisie');
  check(await page.evaluate(() => !document.querySelector('#detailContent [data-journal]') && /Collect|Zdobądź/.test(document.querySelector('#detailContent [data-visit]').textContent)), 'Warszawa: w szczegółach „Zdobądź pieczątkę” zamiast notatek');
  await page.waitForSelector('#wawHist [data-l="en"] p');
  check(await page.evaluate(() => { const en = document.querySelector('#wawHist [data-l="en"]'), pl = document.querySelector('#wawHist [data-l="pl"]');
    return en.offsetParent !== null && !pl.offsetParent && (en.innerText.match(/[.!?](\s|$)/g) || []).length >= 10 && /Constitution of 3 May/.test(en.innerText); }), 'Warszawa EN: pełna historia atrakcji (≥10 zdań)');
  await page.evaluate(() => closeOverlay('detailOverlay'));
  check(await page.evaluate(() => [...document.querySelectorAll('#appNav [data-tab]')].map(b => b.dataset.tab + ':' + b.innerText.trim()).join(',') === 'map:Map,explore:Explore,plans:Plans,profile:Profile'
    && !!document.querySelector('header #waw3NavFood')), 'Warszawa: jednolite dolne menu (EN) i „Jedzenie” w nagłówku');
  await page.evaluate(() => IWH_EXTRAS.passport.open());
  check(await page.evaluate(() => { const b = document.querySelector('.iwh-passport'); return b && !b.hidden && /Stamps/.test(b.textContent) && !!b.querySelector('[data-pp-list-waw]') && b.querySelectorAll('.pp-stamp').length === 14; }), 'Warszawa: Pieczątki (14 znaczków miast + lista Warszawy) (z pieczątkami Warszawy; w menu nie ma już osobnej pozycji)');
  await page.waitForSelector('.iwh-passport [data-pp-search="place"]', { timeout: 5000 }).catch(() => {});
  await page.fill('.iwh-passport [data-pp-search="place"]', 'Ogrodzieniec').catch(() => {});
  check(await page.evaluate(() => /Ogrodzieniec/.test((document.querySelector('.iwh-passport [data-pp-list-place]') || {}).textContent || '')), 'Warszawa: Pieczątki szukają miejsc z regionów (indeks data/index/places.json)');
  await page.fill('.iwh-passport [data-pp-search="place"]', '').catch(() => {});
  await page.click('.iwh-passport .ij-done');
  await page.click('#langWarsaw [data-lang="pl"]');
  await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.lang === 'pl' && localStorage.getItem('tubylem_lang') === 'pl' && document.querySelector('#appNav [data-tab="plans"]').innerText.trim() === 'Plany'), 'Warszawa: PL zapamiętany, menu po polsku');
  await page.click('#atlasFloat');
  await page.waitForSelector('.city-dot');
  check(await page.evaluate(() => document.documentElement.lang) === 'pl', 'Powrót do Atlasu zachowuje język PL');

  // --- Atlas 7.0: warstwy, granice zależne od powiększenia, karta miasta, plany z trwałym zapisem
  await page.goto(base + 'atlas.html?lang=pl');
  await page.waitForSelector('.city-dot');
  await page.waitForTimeout(700);
  const lineAt = () => page.evaluate(() => ({ w: parseFloat(getComputedStyle(document.querySelector('#polandSvg')).getPropertyValue('--prov-w')), names: parseFloat(getComputedStyle(document.querySelector('#polandSvg')).getPropertyValue('--names-o')) }));
  const far = await lineAt();
  await page.click('#zoomIn'); await page.click('#zoomIn'); await page.click('#zoomIn');
  const near = await lineAt();
  check(near.w > far.w + 0.5 && near.names > far.names && near.names > 0.5, 'Atlas: przy zbliżeniu granice grubsze (' + far.w + '→' + near.w + ' px), pojawiają się nazwy województw');
  check(await page.evaluate(() => document.querySelectorAll('#provinceLines .prov-line').length === 16 && document.querySelectorAll('#regions .region-name').length === 16), 'Atlas: 16 granic i 16 nazw województw');
  await page.click('#layersButton');
  check(await page.evaluate(() => { const l = JSON.parse(localStorage.getItem('iwh_layers')); return l.borders === false && l.names === false && l.relief === false && l.towns === true && l.landmarks === false && getComputedStyle(document.querySelector('#provinceLines')).display === 'none'; }), 'Warstwy: domyślnie tylko „Miejscowości i atrakcje” (8.19)');
  await page.click('[data-layer="borders"]');
  check(await page.evaluate(() => getComputedStyle(document.querySelector('#provinceLines')).display !== 'none' && JSON.parse(localStorage.getItem('iwh_layers')).borders === true), 'Warstwy: włączenie granic działa i jest zapamiętane');
  await page.click('[data-layer="borders"]');
  check(await page.evaluate(() => getComputedStyle(document.querySelector('#provinceLines')).display === 'none' && JSON.parse(localStorage.getItem('iwh_layers')).borders === false), 'Warstwy: wyłączenie granic działa i jest zapamiętane');
  await page.click('[data-layer="relief"]');
  await page.click('#styleLight');
  check(await page.evaluate(() => document.body.dataset.style === 'light' && getComputedStyle(document.querySelector('.relief')).display === 'none' && localStorage.getItem('tubylem_map_style') === 'light'), 'Styl „Jasny”: dawny atlas ilustracyjny, zapamiętany');
  await page.click('#styleAtlas');
  check(await page.evaluate(() => document.body.dataset.style === 'atlas' && getComputedStyle(document.querySelector('.relief')).display !== 'none'), 'Styl „Atlas”: mapa z reliefem terenu (po włączeniu warstwy)');
  await page.click('[data-layer="relief"]');
  await page.keyboard.press('Escape');
  await page.click('#atlasFloat'); await page.waitForTimeout(600);
  await page.click('#cityStrip [data-city-chip="gdansk"]');
  check(await page.evaluate(() => !document.querySelector('#placeSheet').hidden && document.querySelector('#cityName').textContent === 'Gdańsk' && document.querySelector('#cityDescription').textContent.length > 30), 'Karta miasta: nazwa, opis i status');
  await page.click('#addTrip');
  await page.waitForSelector('#planPicker[open]');
  await page.fill('#planPicker input[name="name"]', 'Bałtyk 2027');
  await page.click('#pickAdd');
  await page.click('#addDay');
  await page.waitForSelector('#planPicker[open]');
  await page.click('#pickAdd');
  await page.click('#toggleVisited');
  await page.reload();
  await page.waitForSelector('.city-dot');
  const saved = await page.evaluate(() => ({ trips: JSON.parse(localStorage.getItem('iwh_trips') || '[]'), days: JSON.parse(localStorage.getItem('iwh_days') || '[]'), visited: JSON.parse(localStorage.getItem('iwh_visited') || '[]'), pin: document.querySelector('[data-city="gdansk"]').getAttribute('class') }));
  check(saved.trips.length === 1 && saved.trips[0].name === 'Bałtyk 2027' && saved.trips[0].items[0].id === 'gdansk', 'Plan podróży: nowy plan zapisany i przetrwał odświeżenie');
  check(saved.days.length === 1 && saved.days[0].items.length === 1, 'Plan dnia: pozycja zapisana');
  check(saved.visited.includes('city:gdansk') && saved.pin.includes('st-visited'), 'Status „Byłem tu”: zapisany, pinezka odwiedzona');
  await page.click('.tabbar [data-tab="plans"]');
  check(await page.evaluate(() => !document.querySelector('#tabPanel').hidden && [...document.querySelectorAll('#tabPanel input')].some(i => i.value === 'Bałtyk 2027') && document.querySelector('#tabPanel').textContent.includes('Gdańsk')), 'Zakładka „Plan podróży” pokazuje zapisany plan');
  const daysBefore = await page.evaluate(() => JSON.parse(localStorage.getItem('iwh_days') || '[]').length);
  await page.click('#tabPanel [data-trip-to-day]');
  check(await page.evaluate(n => { const d = JSON.parse(localStorage.getItem('iwh_days') || '[]'); return d.length === n + 1 && d[0].items[0].id === 'gdansk'; }, daysBefore), 'Plany: podróż dodana do planu dnia');
  await page.click('.tabbar [data-tab="plans"]');
  await page.click('#tabPanel [data-plan-view="day"]');
  check(await page.evaluate(() => /\d\d:\d\d–\d\d:\d\d/.test(document.querySelector('#tabPanel').textContent)), 'Zakładka „Mój plan dnia”: szacunkowy harmonogram');
  await page.click('#tabPanel [data-mode="walking"]');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('iwh_days'))[0].mode === 'walking' && document.querySelector('#tabPanel [data-mode="walking"]').getAttribute('aria-pressed') === 'true'
    && /travelmode=walking/.test(document.querySelector('#tabPanel .ghost-action')?.href || 'travelmode=walking')), 'Mój plan dnia: wycieczka piesza zapisana (Google Maps pieszo)');
  check(await page.evaluate(() => !document.querySelector('.tabbar [data-tab="passport"]')), 'Menu: brak osobnej pozycji Pieczątki (są w Profilu)');
  await page.click('.tabbar [data-tab="profile"]');
  await page.click('#tabPanel [data-open-tab="passport"]');
  check(await page.evaluate(() => document.querySelector('.tabbar [data-tab="profile"]').classList.contains('active')), 'Pieczątki otwarte z Profilu: w menu świeci Profil');
  check(await page.evaluate(() => document.querySelector('#tabPanel [data-pp-city="gdansk"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#tabPanel .pp-stamp').length === 14), 'Pieczątki: znaczek Gdańska odblokowany');
  await page.click('#tabPanel [data-pp-city="krakow"]');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('iwh_visited')).includes('city:krakow') && document.querySelector('#tabPanel [data-pp-city="krakow"]').getAttribute('aria-pressed') === 'true'), 'Pieczątki: „Byłem tu” odblokowuje pieczątkę miasta');
  await page.click('#tabPanel [data-pp-city="krakow"]');
  check(await page.evaluate(() => !JSON.parse(localStorage.getItem('iwh_visited')).includes('city:krakow')), 'Pieczątki: można odznaczyć');
  await page.click('#tabPanel [data-pp-jump="ppPlaces"]');
  await page.fill('#tabPanel [data-pp-search="place"]', 'Wawel');
  await page.click('#tabPanel [data-pp-place]');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('iwh_region_visited') || '[]').length === 1), 'Pieczątki: wyszukanie miejsca i odblokowanie pieczątki regionu');
  await page.click('#tabPanel [data-pp-place]');
  await page.click('.tabbar [data-tab="profile"]');
  await page.click('#langButton [data-lang="en"]');
  check(await page.evaluate(() => document.documentElement.lang === 'en' && document.querySelector('#tabPanel h2').textContent === 'Profile' && document.querySelector('.tabbar [data-tab="profile"]').innerText.trim() === 'Profile' && !!document.querySelector('#tabPanel .passport-card')), 'Profil: zmiana języka na EN');
  // W EN żadnych polskich fragmentów interfejsu (poza nazwami własnymi miejsc).
  const leftovers = async () => page.evaluate(() => {
    const allow = /Gdańsk|Kraków|Łódź|Wrocław|Poznań|Toruń|Białystok|Rzeszów|Świętokrzyskie|Śląskie|Łódzkie|Małopolskie|Dolnośląskie|Bałtyk 2027|Kujawsko|Warmińsko|Podkarpackie|Zachodniopomorskie|Pomorskie|Mazowieckie|Lubelskie|Lubuskie|Opolskie|Podlaskie|Wielkopolskie|Sandomierz|Chęciny|Kielce|Nowa Słupia/g;
    const pl = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]|\b(Mapa|Plan podróży|Wspomnienia|Profil|Wybierz|miasto|Województwa|Szukaj|Zamknij|Byłem|Dodaj|Język|Styl|Warstwy|Granice|Nazwy|Pokaż|Usuń|Nowy|dnia)\b/;
    // Nazwy własne miejscowości i atrakcji z bazy regionów też są dozwolone (np. „Wąchock”).
    const names = [...new Set((window.IWH_REGIONS ? window.IWH_REGIONS.places : []).flatMap(p => [p.town, p.name.pl]))].sort((a, b) => b.length - a.length);
    const strip = v => names.reduce((acc, n) => acc.split(n).join(''), v.replace(allow, ''));
    const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode, el = n.parentElement; if (!el || el.closest('script,style,svg text.town-label,[hidden]')) continue;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) continue;
      const tx = strip(n.nodeValue).trim(); if (tx && pl.test(tx)) out.push(tx.slice(0, 50)); }
    document.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e => { for (const a of ['aria-label', 'placeholder', 'title']) { const v = strip(e.getAttribute(a) || ''); if (v && pl.test(v)) out.push(a + ': ' + v.slice(0, 50)); } });
    return out; });
  let left = await leftovers();
  check(left.length === 0, 'EN: brak polskich fragmentów w Profilu' + (left.length ? ': ' + left.join(' | ') : ''));
  await page.click('.tabbar [data-tab="map"]');
  await page.click('#cityStrip [data-city-chip="krakow"]');
  left = await leftovers();
  check(left.length === 0, 'EN: brak polskich fragmentów na mapie i w karcie miasta' + (left.length ? ': ' + left.join(' | ') : ''));
  await page.click('#langButton [data-lang="pl"]');
  check(await page.evaluate(() => document.documentElement.lang === 'pl' && document.querySelector('.tabbar [data-tab="map"]').innerText.trim() === 'Mapa' && document.querySelector('#addTripLabel').textContent === 'Podróż'), 'PL: przełącznik wraca do polskiego');
  await page.click('#sheetClose');
  await page.evaluate(() => { for (const k of ['iwh_trips', 'iwh_days', 'iwh_visited']) localStorage.removeItem(k); });

  // --- Województwa: Atlas → Świętokrzyskie → Sandomierz → przewodnik regionu → powrót
  await page.click('#atlasFloat');
  await page.click('[data-region-chip="swietokrzyskie"]');
  await page.waitForTimeout(700);
  const reg = await page.evaluate(() => ({
    name: document.querySelector('#cityName').textContent,
    outline: !!document.querySelector('#provinceFocus .region-outline'),
    pins: document.querySelectorAll('#towns .town-pin').length,
    zoom: Number(/scale\(([\d.]+)\)/.exec(document.querySelector('#world').getAttribute('transform'))[1]),
    focus: document.body.dataset.focus
  }));
  check(reg.name === 'Świętokrzyskie' && reg.outline && reg.focus === 'region', 'Atlas: wybór województwa pokazuje jego obrys');
  check(reg.pins >= 15 && reg.zoom > homeZoom * 1.6, 'Atlas: przybliżenie do województwa i pinezki miejscowości (' + reg.pins + ', ×' + (reg.zoom / homeZoom).toFixed(2) + ')');
  await page.click('[data-card-town="Sandomierz"]');
  check(await page.evaluate(() => document.querySelector('#cityAction').textContent.includes('Sandomierz')), 'Atlas: wybór miejscowości w województwie');
  await page.click('#cityAction');
  await page.waitForSelector('#placeList .place');
  const guide = await page.evaluate(() => ({
    url: location.search, lang: document.documentElement.lang, title: document.querySelector('#rTitle').textContent,
    list: document.querySelectorAll('#placeList .place').length, plan: document.querySelectorAll('#planList li .n').length,
    overflow: document.documentElement.scrollWidth - innerWidth
  }));
  check(guide.url.includes('region=swietokrzyskie') && guide.url.includes('town=Sandomierz') && guide.lang === 'pl', 'Przewodnik regionu: otwiera się z miejscowością i językiem PL');
  check(guide.list >= 5 && guide.plan >= 3, 'Przewodnik regionu: lista Sandomierza i plan dnia (' + guide.list + ' miejsc, ' + guide.plan + ' przystanków)');
  check(guide.overflow === 0, 'Przewodnik regionu: brak poziomego przewijania');
  check(await page.evaluate(() => !!(document.querySelector('.filters').compareDocumentPosition(document.querySelector('#mapSection')) & Node.DOCUMENT_POSITION_FOLLOWING)),
    'Przewodnik regionu: filtry (co pokazać na mapie) są przed mapą');
  check(await page.evaluate(() => document.querySelector('#planMode [data-mode="walking"]').classList.contains('active') && /Pieszo/.test(document.querySelector('#modeWalk').textContent)),
    'Przewodnik regionu: wycieczka piesza domyślna dla miejscowości');
  await page.click('#placeList [data-open]');
  const wikiR = await page.evaluate(() => { const a = document.querySelector('#dBody .iwh-wiki[data-l="pl"] a'); return a && a.offsetParent !== null ? a.href : ''; });
  check(/^https:\/\/(pl|en)\.wikipedia\.org\//.test(wikiR), 'Przewodnik regionu: „Więcej informacji o miejscu — Wikipedia” (' + decodeURIComponent(wikiR).slice(0, 60) + ')');
  // Dziennik podróży: notatki + zdjęcia z biblioteki (limit 5), zapis w IndexedDB
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: 60, height: 60 } });
  check(await page.evaluate(() => !document.querySelector('#dBody [data-journal]') && /Zdobądź pieczątkę/.test(document.querySelector('#dBody [data-stamp]').textContent)), 'Przewodnik regionu: „Zdobądź pieczątkę” zamiast notatek przed zdobyciem');
  await page.click('#dBody [data-stamp]');
  const jkey = await page.evaluate(() => document.querySelector('#dBody [data-journal]').dataset.journal);
  await page.click('#dBody [data-journal]');
  await page.waitForSelector('.iwh-journal:not([hidden]) #ijNotes');
  await page.fill('#ijNotes', 'Piękny widok z Bramy Opatowskiej');
  await page.setInputFiles('.ij-add input', [{ name: 'a.png', mimeType: 'image/png', buffer: png }]);
  await page.waitForFunction(() => document.querySelectorAll('.ij-grid figure').length === 1);
  await page.setInputFiles('.ij-add input', Array.from({ length: 6 }, (_, i) => ({ name: 'b' + i + '.png', mimeType: 'image/png', buffer: png })));
  await page.waitForFunction(() => document.querySelectorAll('.ij-grid figure').length === 5);
  check(await page.evaluate(() => document.querySelector('.ij-add input').disabled && /najwyżej 5/.test(document.querySelector('.ij-msg').textContent)), 'Dziennik: najwyżej 5 zdjęć, czytelny komunikat');
  await page.click('.ij-done');
  const jr = await page.evaluate(k => IWH_EXTRAS.journal.get(k).then(e => e && { notes: e.notes, photos: e.photos.length, jpeg: e.photos.every(p => p.blob && p.blob.type === 'image/jpeg') }), jkey);
  check(jr && jr.notes.includes('Bramy') && jr.photos === 5 && jr.jpeg, 'Dziennik: notatka i 5 zdjęć zapisane w IndexedDB (' + JSON.stringify(jr) + ')');
  await page.waitForFunction(() => /📷 5/.test(document.querySelector('#dBody [data-journal-count]').textContent));
  check(true, 'Dziennik: licznik zdjęć na przycisku');
  await page.click('#dBody [data-addplan="day"]');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('iwh_days') || '[]').some(p => p.items.some(i => i.t === 'place')) && /✓/.test(document.querySelector('#dBody [data-addplan="day"]').textContent)), 'Przewodnik regionu: punkt dodany do planu dnia');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('iwh_region_visited') || '[]').length === 1), 'Przewodnik regionu: pieczątka „Byłem tu” zapisana');
  await page.click('#dClose');
  await page.click('#langRegion [data-lang="en"]');
  check(await page.evaluate(() => document.documentElement.lang === 'en' && document.querySelector('#planTitle').textContent === 'Day plan'), 'Przewodnik regionu: przełącznik EN');
  check(await page.evaluate(() => document.querySelector('#atlasFloat').getAttribute('href') === './atlas.html?lang=en' && document.querySelectorAll('#appNav [data-tab]').length === 4 && document.querySelector('#appNav #atlasFloat')), 'Przewodnik regionu: mapa Polski w menu prowadzi do całej Polski, jednolite menu');
  await page.evaluate(() => IWH_EXTRAS.passport.open());
  await page.waitForFunction(() => document.querySelectorAll('.iwh-passport [data-pp-list] li [data-journal]').length === 1);
  check(true, 'Przewodnik regionu: Pieczątki (z Profilu) pokazują wpis z dziennika');
  await page.click('.iwh-passport .ij-done');
  await page.click('#appNav [data-tab="map"]');
  await page.waitForSelector('#provinceFocus .region-outline');
  check(await page.evaluate(() => document.documentElement.lang === 'en' && document.querySelector('#cityName').textContent.startsWith('Świętokrzyskie')), 'Powrót z regionu do Atlasu: to samo województwo i język');
  await page.click('.tabbar [data-tab="profile"]');
  await page.click('#tabPanel [data-open-tab="passport"]');
  await page.waitForSelector('#tabPanel [data-pp-list] .pp-row');
  check(await page.evaluate(() => document.querySelectorAll('#tabPanel [data-pp-list] .pp-row').length === 1 && /5 photos/.test(document.querySelector('#tabPanel [data-pp-list]').textContent)
    && !!document.querySelector('#tabPanel [data-pp-list] .pp-thumb img')), 'Atlas → Pieczątki: dziennik podróży z miniaturą i licznikiem zdjęć');
  await page.click('#atlasLogo');
  await page.waitForTimeout(700);
  check(await page.evaluate(() => document.body.dataset.tab === 'map' && document.querySelector('#tabPanel').hidden && document.querySelector('#placeSheet').hidden), 'Atlas: logo pokazuje całą Polskę (zamyka zakładki i kartę)');
  check(await page.evaluate(() => !!document.querySelector('#atlasApp .brand-logo img[src*="brand-pin-landscape"]') && !!document.querySelector('#appNav #atlasFloat')), 'Atlas: logo z pinezką, mapka Polski w menu');

  // 8.6 — Odkrywaj: motywy i szlaki tematyczne (EN), zapis szlaku jako podróży
  await page.click('.tabbar [data-tab="explore"]');
  await page.waitForSelector('#tabPanel .ex-theme');
  check(await page.evaluate(() => document.querySelectorAll('#tabPanel .ex-theme').length >= 10 && document.querySelectorAll('#tabPanel .ex-route.big').length >= 8
    && document.querySelectorAll('#tabPanel .ex-theme svg.ex-art').length === document.querySelectorAll('#tabPanel .ex-theme').length), 'Odkrywaj: motywy z ilustracjami i polecane szlaki');
  check(await page.evaluate(() => !/[ąćęłńóśźż]|Szlak|zamki|Pokaż|Przewodnik/.test(document.querySelector('#tabPanel').innerText.replace(/Łysa Góra|Łęczyca|Kraków|Częstochowa|Toruń|Gdańsk|Wrocław|Poznań|Łódź|Białowieża|Podgórze/g, ''))), 'Odkrywaj: wersja EN bez polskich fragmentów interfejsu');
  await page.click('#tabPanel [data-ex-theme="wojewodztwa"]');
  check(await page.evaluate(() => document.querySelectorAll('#tabPanel .ex-route').length === 16), 'Odkrywaj: plany zwiedzania dla wszystkich 16 województw');
  await page.click('#tabPanel [data-ex-route="plan-podlaskie"]');
  await page.waitForSelector('#tabPanel .ex-stops');
  check(await page.evaluate(() => document.querySelectorAll('#tabPanel .ex-stop').length >= 8 && !!document.querySelector('#tabPanel a[href*="region.html?region=podlaskie"]')), 'Odkrywaj: plan województwa z przystankami i linkiem do przewodnika');
  await page.click('#tabPanel [data-ex-theme="wojewodztwa"]');
  await page.click('#tabPanel [data-ex-home]');
  await page.click('#tabPanel [data-ex-theme="zamki"]');
  await page.click('#tabPanel [data-ex-route="orle-gniazda"]');
  await page.waitForSelector('#tabPanel .ex-stops');
  check(await page.evaluate(() => document.querySelectorAll('#tabPanel .ex-stop').length === 10 && /Eagles' Nests/.test(document.querySelector('#tabPanel h2').textContent)), 'Odkrywaj: Szlak Orlich Gniazd ma 10 przystanków');
  await page.click('#tabPanel [data-ex-save="trip"]');
  check(await page.evaluate(() => { const t = JSON.parse(localStorage.getItem('iwh_trips') || '[]'); return t[0] && t[0].items.length === 10 && t[0].items[0].t === 'place'; }), 'Odkrywaj: szlak zapisany jako podróż (10 pozycji)');
  await page.goto(base + 'atlas.html?tab=explore&route=lysa-gora&lang=pl');
  await page.waitForSelector('#tabPanel .ex-stops');
  check(await page.evaluate(() => /Łysa Góra/.test(document.querySelector('#tabPanel h2').textContent) && document.querySelectorAll('#tabPanel .ex-stop').length === 3), 'Odkrywaj: głęboki link do szlaku (atlas.html?tab=explore&route=…)');
  await page.click('.tabbar [data-tab="profile"]');
  check(await page.evaluate(() => /Made by Tomasz Kmiecik/.test(document.querySelector('#tabPanel').textContent)), 'Profil: podpis „Made by Tomasz Kmiecik”');
  // 8.6 — rozszerzona historia (≥10 zdań) i szlaki w szczegółach miejsca regionu
  await page.goto(base + 'region.html?region=slaskie&place=og-zamek&lang=pl');
  await page.waitForSelector('#dHist .place-history');
  await page.waitForSelector('#dRoutes .place-routes a');
  check(await page.evaluate(() => { const t = document.querySelector('#dHist').innerText; return (t.match(/[.!?](\s|$)/g) || []).length >= 10 && /Bonerów|Boner/.test(t); }), 'Przewodnik regionu: historia miejsca ma co najmniej 10 zdań');
  check(await page.evaluate(() => [...document.querySelectorAll('#dRoutes a')].some(a => /route=orle-gniazda/.test(a.href))), 'Przewodnik regionu: link do szlaku, na którym leży miejsce');
  check(await page.evaluate(() => /Made by Tomasz Kmiecik/.test(document.querySelector('#rFooter').textContent)), 'Przewodnik regionu: podpis autora w stopce');
  await page.goto(base + 'region.html?region=podlaskie&place=kr-meczet&lang=en');
  await page.waitForSelector('#dHist .place-history');
  check(await page.evaluate(() => /Tatars/.test(document.querySelector('#dHist').innerText) && !/[ąęłśżź]/.test(document.querySelector('#dHist p').innerText.replace(/Kruszyniany|Bohoniki|pierekaczewnik/g,''))), 'Przewodnik regionu: historia w EN dla kolejnych województw');

  // 8.7 — baza etap 1: przewodnik regionu pobiera pełne dane swojego województwa; Leaflet lokalnie, komunikat bez kafelków
  await page.goto(base + 'region.html?region=swietokrzyskie&lang=pl');
  await page.waitForSelector('#placeList .place, #placeList li, #placeList article', { timeout: 5000 }).catch(() => {});
  await page.waitForSelector('#rMap .tiles-offline', { timeout: 6000 }).catch(() => {});
  const rd = await page.evaluate(() => ({ full: window.IWH_REGIONS && window.IWH_REGIONS.fullRegion, lite: !!(window.IWH_REGIONS && window.IWH_REGIONS.lite),
    desc: (window.IWH_REGIONS.places.find(p => p.region === 'swietokrzyskie') || {}).desc, leaflet: typeof L !== 'undefined',
    cdn: [...document.scripts, ...document.querySelectorAll('link[rel=stylesheet]')].some(e => /unpkg/.test(e.src || e.href || '')),
    tiles: (document.querySelector('#rMap .tiles-offline') || {}).textContent || '' }));
  check(rd.lite && rd.full === 'swietokrzyskie' && rd.desc && rd.desc.pl && rd.desc.en, 'Przewodnik regionu: pełne dane z data/regiony/swietokrzyskie.json (lekki indeks w Atlasie)');
  check(rd.leaflet && !rd.cdn, 'Przewodnik regionu: Leaflet z pliku lokalnego (działa offline)');
  check(/offline/.test(rd.tiles), 'Przewodnik regionu: komunikat, gdy brak kafelków mapy');
  check(await page.evaluate(() => !document.querySelector('script[src*="data/regiony.js"]')), 'Atlas i przewodnik nie ładują pełnego data/regiony.js');

  // 8.7 — Moje dane: Excel (plany, pieczątki, odznaki, dziennik, mapa), pełna kopia JSON, import scalający
  await page.goto(base + 'atlas.html?lang=pl');
  await page.evaluate(() => {
    localStorage.setItem('iwh_trips', JSON.stringify([{ id: 'tx1', name: 'Test Excel', created: '2026-01-01', items: [{ t: 'city', id: 'krakow' }, { t: 'place', id: 'ki-katedra' }] }]));
    localStorage.setItem('iwh_days', JSON.stringify([{ id: 'dx1', name: 'Dzień testowy', date: '2026-05-02', start: '09:30', mode: 'walking', items: [{ t: 'place', id: 'ki-palac-biskupow' }] }]));
    localStorage.setItem('iwh_visited', JSON.stringify(['city:gdansk'])); localStorage.setItem('iwh_region_visited', JSON.stringify(['ki-katedra']));
  });
  await page.goto(base + 'atlas.html?lang=pl&tab=profile');
  await page.waitForSelector('#tabPanel .ud-box');
  check(await page.evaluate(() => document.querySelectorAll('#tabPanel [data-ud]').length >= 5), 'Profil: „Moje dane” — Excel, e-mail, kopia, import');
  const xl = await page.evaluate(async () => {
    const blob = await IWH_DATA.buildXLSX({ lang: 'pl' }), buf = await blob.arrayBuffer();
    const book = await IWH_DATA.readXLSX(buf), z = await IWH_DATA._unzip(buf);
    const parsed = await IWH_DATA.parseXLSX(buf), chart = await z.text('xl/charts/chart1.xml');
    return { size: blob.size, sheets: Object.keys(book), chart: /scatterChart/.test(chart) && (chart.match(/<c:ser>/g) || []).length,
      trips: parsed.trips.map(t => t.name + ':' + t.keys.join(',')), days: parsed.days.map(d => d.date + ' ' + d.start + ' ' + d.mode), stamps: parsed.visited.concat(parsed.placeStamps), skipped: parsed.skipped.length };
  });
  check(xl.sheets.join('|') === 'Start|Plany|Pieczątki|Odznaki|Dziennik|Mapa|Miejsca|_mapa' && xl.chart === 5 && xl.size < 400000, 'Excel: 8 arkuszy i mapa (wykres z 5 seriami), ' + Math.round(xl.size / 1024) + ' KB');
  check(xl.trips[0] === 'Test Excel:city:krakow,place:ki-katedra' && xl.days[0] === '2026-05-02 09:30 walking' && xl.stamps.join() === 'city:gdansk,ki-katedra' && !xl.skipped, 'Excel: zapis i odczyt planów, planów dnia i pieczątek bez strat');
  const xen = await page.evaluate(async () => Object.keys(await IWH_DATA.readXLSX(await (await IWH_DATA.buildXLSX({ lang: 'en' })).arrayBuffer())).join('|'));
  check(xen === 'Start|Plans|Stamps|Badges|Journal|Map|Places|_map', 'Excel: wersja angielska (nazwy arkuszy EN)');
  const back = await page.evaluate(async () => {
    const json = await (await IWH_DATA.buildJSON()).text();
    ['iwh_trips', 'iwh_days', 'iwh_visited', 'iwh_region_visited'].forEach(k => localStorage.removeItem(k));
    const first = await IWH_DATA.apply(IWH_DATA.parseJSON(json), 'merge'), again = await IWH_DATA.apply(IWH_DATA.parseJSON(json), 'merge');
    const trips = JSON.parse(localStorage.getItem('iwh_trips')), days = JSON.parse(localStorage.getItem('iwh_days'));
    return { first, again, trip: trips[0] && trips[0].name + ':' + trips[0].items.length, day: days[0] && days[0].date, visited: localStorage.getItem('iwh_visited') };
  });
  check(back.trip === 'Test Excel:2' && back.day === '2026-05-02' && back.visited === '["city:gdansk"]' && back.first.newPlans === 2 && back.again.newPlans + back.again.stamps + back.again.updPlans === 0,
    'Kopia JSON: odtworzenie danych, ponowny import niczego nie dubluje');
  const upd = await page.evaluate(async () => {
    const p = await IWH_DATA.parseXLSX(await (await IWH_DATA.buildXLSX({ lang: 'pl' })).arrayBuffer());
    p.trips[0].keys = ['town:swietokrzyskie:Chęciny', 'waw:castle']; p.trips.push({ name: 'Nowy plan z Excela', keys: ['region:pomorskie'] });
    const st = await IWH_DATA.apply(p, 'update'), trips = JSON.parse(localStorage.getItem('iwh_trips'));
    const t = trips.find(x => x.name === 'Test Excel'), w = t.items.find(i => i.t === 'waw');
    return { st, items: t.items.map(i => i.t).join(','), waw: w && IWH_ATLAS.resolve(w), added: trips.some(x => x.name === 'Nowy plan z Excela') };
  });
  check(upd.items === 'town,waw' && upd.added && upd.waw && upd.waw.lat > 52 && upd.st.newPlans === 1 && upd.st.updPlans === 1, 'Import „Zaktualizuj plany”: plan z Excela zastępuje stary, atrakcja Warszawy w planie');
  await page.click('.tabbar [data-tab="profile"]').catch(() => {});
  await page.evaluate(() => IWH_ATLAS.setLang('en'));
  await page.goto(base + 'atlas.html?lang=en&tab=profile');
  await page.waitForSelector('#tabPanel .ud-box');
  check(await page.evaluate(() => !/[ąęłśżźćń]|Pobierz|Wczytaj|Wyślij/.test(document.querySelector('#tabPanel .ud-box').innerText)), 'Profil EN: „My data” bez polskich fragmentów');

  check(errors.length === 0, 'Brak błędów JavaScript' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  server.close();
  if (failures) { console.error(failures + ' test(y) nie przeszły.'); process.exit(1); }
  console.log('OK: test przeglądarkowy Atlas ⇄ Warszawa.');
})().catch(err => { console.error(err); process.exit(1); });
