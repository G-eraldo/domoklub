// Contrôle de la mesure des clics marchands (sans réseau externe) :
//  - sans identifiant GA4 : ni bandeau ni script Google ;
//  - avec identifiant : rien n'est chargé avant le choix, rien après un refus ;
//  - après acceptation : un clic sur un lien sponsorisé = exactement un événement
//    `affiliate_click`, sans URL marchande ni donnée personnelle, et le lien est intact.
// Google et les marchands sont interceptés : aucun appel réel n'est émis.
// Usage : node scripts/check-affiliate-tracking.mjs  (après npm run build ; nécessite playwright)
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { chromium } from 'playwright'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const serverFile = resolve(root, 'apps/web/.output/server/index.mjs')
const freePort = () => new Promise((ok, ko) => { const s = createServer(); s.once('error', ko); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)) }) })

async function startServer(env) {
  const port = await freePort()
  const child = spawn(process.execPath, [serverFile], { cwd: root, env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NUXT_PUBLIC_SITE_LIVE: 'true', AMAZON_PARTNER_TAG: 'test-21', ...env }, stdio: 'ignore' })
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/api/health`)).ok) return { base: `http://127.0.0.1:${port}`, child } } catch { /* démarrage */ }
    await new Promise(r => setTimeout(r, 250))
  }
  child.kill(); throw new Error('serveur Nuxt indisponible')
}

// Faux gtag.js : enregistre ce que la page pousse dans dataLayer.
const fakeGtag = 'window.__gaLoads=(window.__gaLoads||0)+1;'

async function newPage(browser, base) {
  const context = await browser.newContext()
  const page = await context.newPage()
  const external = []
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => {
    const url = route.request().url()
    external.push(url)
    if (url.startsWith('https://www.googletagmanager.com/gtag/js')) return route.fulfill({ contentType: 'text/javascript', body: fakeGtag })
    return route.fulfill({ status: 204, body: '' }) // marchands, polices… : jamais contactés
  })
  context.on('page', p => { if (p !== page) p.close().catch(() => {}) }) // onglets marchands ouverts par target=_blank
  return { context, page, external, gaRequests: () => external.filter(u => u.includes('googletagmanager.com')) }
}

const events = page => page.evaluate(() => (window.dataLayer || []).map(a => Array.from(a)).filter(a => a[0] === 'event' && a[1] === 'affiliate_click').map(a => a[2]))

const product = process.env.CHECK_PRODUCT || '/produits/sonoff-zbdongle-p'
// En CI : Chrome déjà installé sur le runner (PLAYWRIGHT_CHANNEL=chrome), sans téléchargement ni apt.
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {})
const servers = []
try {
  // 1. Sans identifiant GA4 : rien.
  const off = await startServer({ NUXT_PUBLIC_GA4_ID: '' }); servers.push(off.child)
  let s = await newPage(browser, off.base)
  await s.page.goto(off.base + product, { waitUntil: 'networkidle' })
  assert.equal(await s.page.locator('.consent-banner').count(), 0, 'sans GA4 : aucun bandeau')
  await s.page.locator('a[rel~="sponsored"]').first().click()
  assert.equal(s.gaRequests().length, 0, 'sans GA4 : aucun appel Google')
  console.log('Sans identifiant GA4 : ni bandeau ni appel Google — OK')
  await s.context.close()

  const on = await startServer({ NUXT_PUBLIC_GA4_ID: 'G-TEST000000' }); servers.push(on.child)

  // 2. Avant choix puis refus : rien n'est chargé, aucun événement, aucun cookie.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  assert.equal(await s.page.locator('.consent-banner').count(), 1, 'bandeau affiché au premier passage')
  assert.equal(s.gaRequests().length, 0, 'avant choix : aucun appel Google')
  await s.page.getByRole('button', { name: 'Refuser' }).click()
  await s.page.locator('a[rel~="sponsored"]').first().click()
  await s.page.reload({ waitUntil: 'networkidle' })
  assert.equal(await s.page.locator('.consent-banner').count(), 0, 'refus mémorisé')
  assert.equal(s.gaRequests().length, 0, 'après refus : aucun appel Google')
  assert.equal((await s.context.cookies()).filter(c => c.name.startsWith('_ga')).length, 0, 'après refus : aucun cookie _ga')
  console.log('Avant choix et après refus : aucun chargement, aucun cookie — OK')
  await s.context.close()

  // 3. Acceptation : un clic = un événement, lien inchangé, aucune donnée personnelle.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Accepter' }).click()
  await s.page.waitForFunction(() => window.__gaLoads === 1)
  const links = s.page.locator('a[rel~="sponsored"]')
  const count = await links.count()
  assert.ok(count >= 1, 'au moins un lien sponsorisé sur la fiche')
  const hrefsBefore = await links.evaluateAll(list => list.map(a => a.getAttribute('href')))
  for (let i = 0; i < count; i++) await links.nth(i).click()
  await links.first().click({ button: 'middle' })
  await links.first().click({ button: 'right' }) // menu contextuel : pas un clic de sortie
  const sent = await events(s.page)
  assert.equal(sent.length, count + 1, `un événement par clic gauche ou molette (${sent.length} pour ${count + 1})`)
  const allowed = new Set(['merchant', 'link_location', 'page_path', 'page_location', 'page_referrer', 'product_slug', 'transport_type'])
  for (const e of sent) {
    assert.equal(e.product_slug, product.split('/').at(-1), 'produit de la fiche courante')
    assert.deepEqual(Object.keys(e).filter(k => !allowed.has(k)), [], 'aucun paramètre hors liste')
    assert.equal(e.page_location, on.base + product, 'page_location = fiche courante, sans paramètres')
    assert.ok(!JSON.stringify({ ...e, page_location: '', page_referrer: '' }).includes('http'), 'aucune autre URL transmise')
    assert.ok(!/@|tag=|domid=/.test(JSON.stringify(e)), 'ni e-mail ni identifiant partenaire transmis')
  }
  assert.deepEqual(await links.evaluateAll(list => list.map(a => a.getAttribute('href'))), hrefsBefore, 'URL marchandes inchangées')
  // Nouveau chargement de la fiche : toujours un seul écouteur et un seul gtag.js.
  await s.page.goto(on.base + '/produits', { waitUntil: 'networkidle' })
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.locator('a[rel~="sponsored"]').first().click()
  const after = await events(s.page)
  assert.equal(after.length, 1, 'après rechargement : un seul événement pour un clic')
  assert.equal(await s.page.evaluate(() => window.__gaLoads), 1, 'gtag.js chargé une seule fois')
  console.log(`Après acceptation : ${count + 1} clics → ${sent.length} événements ; exemple ${JSON.stringify(sent[0])} — OK`)

  // 4. Retrait du consentement depuis la page Cookies.
  await s.page.goto(on.base + '/cookies', { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Modifier mon choix' }).click()
  await Promise.all([s.page.waitForEvent('load'), s.page.getByRole('button', { name: 'Refuser' }).click()])
  const before = s.gaRequests().length
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.locator('a[rel~="sponsored"]').first().click()
  assert.equal(s.gaRequests().length, before, 'après retrait : plus aucun chargement Google')
  assert.equal((await events(s.page)).length, 0, 'après retrait : aucun événement')
  console.log('Retrait du consentement : arrêt de la mesure — OK')
  await s.context.close()

  // 5. Ventilation exacte sur la fiche : 3 liens (Domadoo en-tête, Domadoo offres, Amazon offres) + molette = 3 Domadoo, 1 Amazon ; clic droit 0.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Accepter' }).click()
  const all = s.page.locator('a[rel~="sponsored"]')
  const before5 = await all.evaluateAll(list => list.map(a => a.getAttribute('href')))
  for (let i = 0; i < await all.count(); i++) await all.nth(i).click()
  await all.first().click({ button: 'middle' })
  await all.first().click({ button: 'right' })
  const tally = {}
  for (const e of await events(s.page)) tally[`${e.merchant}/${e.link_location}`] = (tally[`${e.merchant}/${e.link_location}`] || 0) + 1
  assert.deepEqual(tally, { 'domadoo/en_tete_fiche': 2, 'domadoo/liste_offres': 1, 'amazon/liste_offres': 1 }, `ventilation ${JSON.stringify(tally)}`)
  const after5 = await all.evaluateAll(list => list.map(a => a.getAttribute('href')))
  assert.deepEqual(after5, before5, 'liens marchands identiques')
  assert.ok(after5.some(h => h.includes('?domid=')) && after5.some(h => h.includes('?tag=test-21')), 'identifiants partenaires intacts')
  console.log(`Ventilation : ${JSON.stringify(tally)} (3 Domadoo, 1 Amazon, clic droit 0) ; liens intacts — OK`)
  await s.context.close()

  // 6. URL envoyées à GA4 : ni paramètres, ni ancre, référent externe réduit à son origine, navigation interne propre.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + '/', { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Accepter' }).click()
  await s.page.goto(on.base + product + '?utm_source=test&email=a%40b.fr#offres', { waitUntil: 'networkidle', referer: 'https://www.google.com/search?q=secret' })
  const views = () => s.page.evaluate(() => (window.dataLayer || []).map(a => Array.from(a)).filter(a => a[1] === 'page_view' || a[0] === 'config').map(a => a[2] || {}))
  let pv = await views()
  for (const v of pv) assert.ok(!/[?#]|utm|email|secret/.test(JSON.stringify(v)), `paramètres ou ancre transmis : ${JSON.stringify(v)}`)
  const first = pv.find(v => v.page_location)
  assert.equal(first.page_location, on.base + product, 'page_location sans paramètres')
  assert.equal(first.page_referrer, 'https://www.google.com', 'référent externe réduit à son origine')
  assert.ok(pv.some(v => v.send_page_view === false), 'page vue automatique désactivée')
  const pageViews = () => s.page.evaluate(() => (window.dataLayer || []).filter(a => a[1] === 'page_view').length)
  const n6 = await pageViews()
  await s.page.locator('main a[href^="/"]:not([rel~="sponsored"])').first().click()
  await s.page.waitForFunction(n => (window.dataLayer || []).filter(a => a[1] === 'page_view').length > n, n6)
  await s.page.waitForTimeout(500)
  assert.equal(await pageViews(), n6 + 1, 'navigation interne : exactement une page vue de plus')
  pv = await views()
  const last = pv.filter(v => v.page_location).at(-1)
  assert.equal(last.page_referrer, on.base + product, 'navigation interne : référent = page précédente, sans paramètres')
  assert.ok(!/[?#]/.test(last.page_location), 'navigation interne : page_location propre')
  assert.equal(last.page_title, await s.page.title(), 'navigation interne : titre de la nouvelle page')
  console.log(`URL transmises : ${first.page_location} (réf. ${first.page_referrer}) puis ${last.page_location} (réf. ${last.page_referrer}) — OK`)
  await s.context.close()

  // 7. Deux onglets du même navigateur : un retrait dans A arrête la mesure dans B.
  const ctx = await browser.newContext()
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.request().url().startsWith('https://www.googletagmanager.com/gtag/js') ? route.fulfill({ contentType: 'text/javascript', body: fakeGtag }) : route.fulfill({ status: 204, body: '' }))
  const a = await ctx.newPage()
  await a.goto(on.base + product, { waitUntil: 'networkidle' })
  await a.getByRole('button', { name: 'Accepter' }).click()
  const b = await ctx.newPage()
  ctx.on('page', p => { if (p !== a && p !== b) p.close().catch(() => {}) })
  await b.goto(on.base + product, { waitUntil: 'networkidle' })
  assert.equal(await b.evaluate(() => window.__gaLoads), 1, 'onglet B : mesure active avant retrait')
  await a.goto(on.base + '/cookies', { waitUntil: 'networkidle' })
  await a.getByRole('button', { name: 'Modifier mon choix' }).click()
  await Promise.all([b.waitForEvent('load'), a.getByRole('button', { name: 'Refuser' }).click()])
  await b.waitForLoadState('networkidle')
  assert.equal(await b.evaluate(() => window.__gaLoads || 0), 0, 'onglet B : gtag.js non rechargé après retrait')
  await b.locator('a[rel~="sponsored"]').first().click()
  assert.equal((await events(b)).length, 0, 'onglet B : aucun événement après retrait')
  assert.equal((await ctx.cookies()).filter(c => c.name.startsWith('_ga')).length, 0, 'aucun cookie _ga')
  console.log('Deux onglets : retrait dans A → B rechargé sans mesure — OK')
  await ctx.close()

  // 8. Clic après navigation interne : l'événement porte la fiche courante et son référent, pas ceux du chargement.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Accepter' }).click()
  const other = await s.page.locator('main a[href^="/produits/"]:not([rel~="sponsored"])').evaluateAll(l => l.map(a => a.getAttribute('href')).find(h => h !== location.pathname))
  const n8 = await s.page.evaluate(() => (window.dataLayer || []).filter(a => a[1] === 'page_view').length)
  await s.page.locator(`main a[href="${other}"]`).first().click()
  await s.page.waitForFunction(n => (window.dataLayer || []).filter(a => a[1] === 'page_view').length > n, n8)
  await s.page.waitForTimeout(500)
  assert.equal(await s.page.evaluate(() => (window.dataLayer || []).filter(a => a[1] === 'page_view').length), n8 + 1, 'exactement une page vue de plus')
  await s.page.locator('a[rel~="sponsored"]').first().click()
  const ev8 = (await events(s.page)).at(-1)
  assert.equal(ev8.page_location, on.base + other, 'clic après navigation : page_location = nouvelle fiche')
  assert.equal(ev8.page_referrer, on.base + product, 'clic après navigation : référent = fiche précédente')
  assert.equal(ev8.page_path, other, 'clic après navigation : page_path cohérent')
  console.log(`Clic après navigation : ${ev8.page_location} (réf. ${ev8.page_referrer}) — OK`)
  await s.context.close()

  // 9. Refus avec écriture refusée (stockage plein) et accord préexistant : l'accord ne revient pas au rechargement.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Accepter' }).click()
  await s.page.goto(on.base + '/cookies', { waitUntil: 'networkidle' })
  assert.equal(await s.page.evaluate(() => window.__gaLoads), 1, 'accord préexistant actif')
  await s.page.evaluate(() => { Storage.prototype.setItem = function () { throw new DOMException('plein', 'QuotaExceededError') } })
  await s.page.getByRole('button', { name: 'Modifier mon choix' }).click()
  // Au déchargement, on relève si la collecte a été coupée (consent update denied) avant le rechargement.
  let cut = false
  s.page.on('console', m => { if (m.text() === 'collecte coupée') cut = true })
  await s.page.evaluate(() => addEventListener('beforeunload', () => { if (dataLayer.some(a => a[0] === 'consent' && a[1] === 'update' && a[2]?.analytics_storage === 'denied')) console.log('collecte coupée') }))
  await Promise.all([s.page.waitForEvent('load'), s.page.getByRole('button', { name: 'Refuser' }).click()])
  await s.page.waitForLoadState('networkidle')
  assert.ok(cut, 'collecte coupée (consent denied) avant le rechargement')
  assert.equal(await s.page.evaluate(() => localStorage.getItem('domoklub-consent')), null, 'ancien accord effacé malgré l’écriture refusée')
  assert.equal(await s.page.evaluate(() => window.__gaLoads || 0), 0, 'après rechargement : GA non réactivé')
  await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
  await s.page.locator('a[rel~="sponsored"]').first().click()
  assert.equal((await events(s.page)).length, 0, 'aucun événement après le refus')
  assert.equal((await s.context.cookies()).filter(c => c.name.startsWith('_ga')).length, 0, 'aucun cookie _ga')
  console.log('Refus avec écriture refusée et accord préexistant : accord effacé, GA non réactivé — OK')
  await s.context.close()

  // 10. Horodatages invalides : accord sans date, date non numérique, date future, accord de plus de 6 mois => refusés.
  for (const [label, at] of [['sans date', undefined], ['date non numérique', '"abc"'], ['date future', 'Date.now() + 86400000'], ['plus de 6 mois', 'Date.now() - 200 * 86400000']]) {
    s = await newPage(browser, on.base)
    await s.page.goto(on.base + product, { waitUntil: 'networkidle' })
    await s.page.evaluate(at => localStorage.setItem('domoklub-consent', at === undefined ? '{"analytics":true}' : `{"analytics":true,"at":${eval(at)}}`), at)
    await s.page.reload({ waitUntil: 'networkidle' })
    assert.equal(await s.page.evaluate(() => window.__gaLoads || 0), 0, `accord ${label} : GA non chargé`)
    assert.equal(await s.page.locator('.consent-banner').count(), 1, `accord ${label} : choix redemandé`)
    await s.context.close()
  }
  console.log('Horodatages invalides (absent, non numérique, futur, > 6 mois) : accord refusé, choix redemandé — OK')

  // Accord actif puis rendu invalide dans le même onglet (aucun événement storage dans cet onglet).
  async function acceptedThen(change) {
    const t = await newPage(browser, on.base)
    await t.page.goto(on.base + product, { waitUntil: 'networkidle' })
    await t.page.getByRole('button', { name: 'Accepter' }).click()
    await t.page.waitForFunction(() => window.__gaLoads === 1)
    let cut = false
    t.page.on('console', m => { if (m.text() === 'collecte coupée') cut = true })
    await t.page.evaluate(() => addEventListener('beforeunload', () => { if (dataLayer.some(a => a[0] === 'consent' && a[1] === 'update' && a[2]?.analytics_storage === 'denied')) console.log('collecte coupée') }))
    const before = (await events(t.page)).length
    const pvBefore = await t.page.evaluate(() => dataLayer.filter(a => a[1] === 'page_view').length)
    let sentAtUnload = null
    t.page.on('console', m => { if (m.text().startsWith('envois:')) sentAtUnload = m.text() })
    await t.page.evaluate(([b, p]) => addEventListener('beforeunload', () => console.log(`envois:${dataLayer.filter(a => a[1] === 'affiliate_click').length - b}/${dataLayer.filter(a => a[1] === 'page_view').length - p}`)), [before, pvBefore])
    await Promise.all([t.page.waitForEvent('load'), change(t.page)])
    await t.page.waitForLoadState('networkidle')
    return { t, cut, sentAtUnload }
  }

  // 11. Accord expiré dans un onglet ouvert : le clic marchand ne part pas, la collecte est coupée.
  let r = await acceptedThen(async p => { await p.evaluate(() => localStorage.setItem('domoklub-consent', JSON.stringify({ analytics: true, at: Date.now() - 200 * 86400000 }))); await p.locator('a[rel~="sponsored"]').first().click() })
  assert.ok(r.cut, 'expiration : collecte coupée avant rechargement'); assert.equal(r.sentAtUnload, 'envois:0/0', 'expiration : aucun clic ni page vue envoyés')
  assert.equal(await r.t.page.evaluate(() => window.__gaLoads || 0), 0, 'expiration : GA non rechargé')
  console.log('Accord expiré dans un onglet ouvert : clic non envoyé, collecte coupée, GA non rechargé — OK')
  await r.t.context.close()

  // 12. Envoi différé revérifié : accord expiré entre la navigation et l'envoi de la page vue.
  r = await acceptedThen(async p => { await p.evaluate(() => localStorage.setItem('domoklub-consent', JSON.stringify({ analytics: true, at: Date.now() - 200 * 86400000 }))); await p.locator('main a[href^="/"]:not([rel~="sponsored"])').first().click() })
  assert.ok(r.cut, 'envoi différé : collecte coupée'); assert.equal(r.sentAtUnload, 'envois:0/0', 'envoi différé : aucune page vue envoyée')
  console.log('Envoi différé : accord revérifié, aucune page vue après expiration — OK')
  await r.t.context.close()

  // 13. localStorage.clear() dans un autre onglet (événement storage avec key = null) : la mesure s'arrête ici aussi.
  {
    const ctx = await browser.newContext()
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.request().url().startsWith('https://www.googletagmanager.com/gtag/js') ? route.fulfill({ contentType: 'text/javascript', body: fakeGtag }) : route.fulfill({ status: 204, body: '' }))
    const a = await ctx.newPage(); await a.goto(on.base + product, { waitUntil: 'networkidle' }); await a.getByRole('button', { name: 'Accepter' }).click()
    const b = await ctx.newPage(); await b.goto(on.base + '/', { waitUntil: 'networkidle' })
    await Promise.all([a.waitForEvent('load'), b.evaluate(() => localStorage.clear())])
    await a.waitForLoadState('networkidle')
    assert.equal(await a.evaluate(() => window.__gaLoads || 0), 0, 'clear() ailleurs : GA déchargé')
    assert.equal(await a.locator('.consent-banner').count(), 1, 'clear() ailleurs : choix redemandé')
    console.log('localStorage.clear() dans un autre onglet : mesure coupée, choix redemandé — OK')
    await ctx.close()
  }

  // 14. Chemins non éditoriaux : jamais transmis, ni comme page, ni comme référent, ni comme titre.
  s = await newPage(browser, on.base)
  await s.page.goto(on.base + '/', { waitUntil: 'networkidle' })
  await s.page.getByRole('button', { name: 'Accepter' }).click()
  for (const path of ['/produits/Jean.Dupont@exemple.fr', '/produits/jean-dupont-0612345678']) {
    const resp = await s.page.goto(on.base + path, { waitUntil: 'networkidle' })
    // Slug bien formé mais inconnu : 404 (pageError). Chemin non conforme (majuscules, point, @) : rejeté par le filtre, quel que soit le statut.
    if (!/[A-Z@.]/.test(path)) assert.equal(resp.status(), 404, `${path} : 404`)
    const pv14 = (await s.page.evaluate(() => (window.dataLayer || []).filter(a => a[1] === 'page_view').map(a => a[2]))).at(-1)
    assert.equal(pv14.page_location, on.base + '/404', `${path} : chemin généralisé`)
    assert.equal(pv14.page_title, 'Page introuvable', `${path} : titre généralisé`)
    assert.ok(!/jean|dupont|0612|@/i.test(JSON.stringify(await s.page.evaluate(() => window.dataLayer))), `${path} : rien de personnel transmis`)
  }
  const n14 = await s.page.evaluate(() => dataLayer.filter(a => a[1] === 'page_view').length)
  await s.page.locator('a[href="/"]').first().click()
  await s.page.waitForFunction(n => dataLayer.filter(a => a[1] === 'page_view').length > n, n14)
  const after14 = (await s.page.evaluate(() => dataLayer.filter(a => a[1] === 'page_view').map(a => a[2]))).at(-1)
  assert.equal(after14.page_referrer, on.base + '/404', 'référent interne généralisé')
  console.log('Chemins non éditoriaux (e-mail, téléphone, 404) : page, titre et référent généralisés — OK')
  await s.context.close()

  // 15. Retrait par removeItem dans un autre onglet (valeur null) : gtag.js et cookies déchargés ici aussi.
  {
    const ctx = await browser.newContext()
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.request().url().startsWith('https://www.googletagmanager.com/gtag/js') ? route.fulfill({ contentType: 'text/javascript', body: fakeGtag }) : route.fulfill({ status: 204, body: '' }))
    const a = await ctx.newPage(); await a.goto(on.base + product, { waitUntil: 'networkidle' }); await a.getByRole('button', { name: 'Accepter' }).click()
    await a.waitForFunction(() => window.__gaLoads === 1)
    const b = await ctx.newPage(); await b.goto(on.base + '/', { waitUntil: 'networkidle' })
    await Promise.all([a.waitForEvent('load'), b.evaluate(() => localStorage.removeItem('domoklub-consent'))])
    await a.waitForLoadState('networkidle')
    assert.equal(await a.evaluate(() => window.__gaLoads || 0), 0, 'removeItem ailleurs : gtag.js déchargé')
    assert.equal((await ctx.cookies()).filter(c => c.name.startsWith('_ga')).length, 0, 'removeItem ailleurs : aucun cookie _ga')
    console.log('Retrait par removeItem dans un autre onglet : gtag.js déchargé, cookies effacés — OK')
    await ctx.close()
  }
  // 16. Guide « ZLinky ou Shelly Pro 3EM » : 4 liens texte affiliés (Shelly via Awin ×2, Domadoo ×2) mesurés,
  //     dont 2 dans l'introduction, marchand lu dans awinmid, emplacement « texte_guide », identifiants jamais transmis, liens intacts.
  {
    const guidePath = '/guides/zlinky-ou-shelly-pro-3em'
    s = await newPage(browser, on.base)
    await s.page.goto(on.base + guidePath, { waitUntil: 'networkidle' })
    await s.page.getByRole('button', { name: 'Accepter' }).click()
    await s.page.waitForFunction(() => window.__gaLoads === 1)
    const guideLinks = s.page.locator('.article-content a[rel~="sponsored"]')
    assert.equal(await guideLinks.count(), 4, 'guide : 4 liens affiliés dans le texte')
    assert.equal(await s.page.locator('a[rel~="sponsored"]').count(), 4, 'guide : aucun autre lien affilié sur la page')
    const inIntro = await s.page.locator('p.lead a[rel~="sponsored"]').count()
    assert.equal(inIntro, 2, 'guide : deux liens affiliés dans l’introduction')
    const hrefs16 = await guideLinks.evaluateAll(list => list.map(a => a.getAttribute('href')))
    for (let i = 0; i < 4; i++) await guideLinks.nth(i).click()
    const sent16 = await events(s.page)
    const tally16 = {}
    for (const e of sent16) tally16[`${e.merchant}/${e.link_location}`] = (tally16[`${e.merchant}/${e.link_location}`] || 0) + 1
    assert.deepEqual(tally16, { 'domadoo/texte_guide': 2, 'shelly/texte_guide': 2 }, `guide : ventilation ${JSON.stringify(tally16)}`)
    for (const e of sent16) {
      assert.equal(e.product_slug, e.merchant === 'shelly' ? 'shelly-pro-3em-v2' : 'lixee-zlinky-tic', 'guide : référence du lien cliqué')
      assert.equal(e.page_location, on.base + guidePath, 'guide : page_location propre')
      assert.ok(!/awin|cread|ued=|domid=|shelly\.com/.test(JSON.stringify(e)), 'guide : ni URL Awin ni identifiant partenaire transmis')
    }
    assert.deepEqual(await guideLinks.evaluateAll(list => list.map(a => a.getAttribute('href'))), hrefs16, 'guide : liens intacts')
    assert.ok(hrefs16.filter(h => h.includes('awinmid=121790&awinaffid=3176953')).length === 2 && hrefs16.filter(h => h.endsWith('?domid=159')).length === 2, 'guide : identifiants partenaires présents dans les liens')
    console.log(`Guide ZLinky/Shelly : 4 clics → ${JSON.stringify(tally16)} ; liens intacts — OK`)
    await s.context.close()
  }
  // Les offres de catalogue et le lien court Amazon ont le même format de mesure sur mobile.
  for (const [slug, model, placement, merchants] of [
    ['home-assistant-green-raspberry-pi-ou-mini-pc', 'home-assistant-green', 'tableau_guide', ['amazon', 'domadoo']],
    ['camera-tapo-home-assistant-sans-abonnement', 'tapo-c520ws', 'texte_guide', ['amazon']]
  ]) {
    const path = '/guides/' + slug
    s = await newPage(browser, on.base)
    await s.page.setViewportSize({ width: 375, height: 812 })
    await s.page.goto(on.base + path + '?utm_source=test#offres', { waitUntil: 'networkidle' })
    const offers = s.page.locator('.article-content a[rel~="sponsored"]')
    assert.equal(await offers.count(), merchants.length, path)
    const urls = await offers.evaluateAll(links => links.map(link => link.href))
    await offers.first().click()
    assert.deepEqual(await events(s.page), [], 'avant choix : pas de clic envoyé')
    await s.page.getByRole('button', { name: 'Accepter' }).click()
    await s.page.waitForFunction(() => window.__gaLoads === 1)
    for (const offer of await offers.all()) await offer.click()
    const clicks = await events(s.page)
    assert.deepEqual(clicks.map(e => e.merchant).sort(), merchants, path + ' : marchands')
    for (const click of clicks) {
      assert.equal(click.product_slug, model)
      assert.equal(click.link_location, placement)
      assert.equal(click.page_location, on.base + path)
      assert.doesNotMatch(JSON.stringify(click), /utm_source|#offres|domid=|tag=|link\.amazon/)
    }
    assert.deepEqual(await offers.evaluateAll(links => links.map(link => link.href)), urls)
    await s.context.close()
    console.log(`Guide ${model} sur mobile, suivi par produit et par emplacement OK`)
  }
  console.log('Mesure des clics marchands : contrôles OK.')
} finally {
  await browser.close()
  for (const c of servers) c.kill()
}
