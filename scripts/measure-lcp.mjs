// Mesure reproductible du LCP (Largest Contentful Paint) de pages DomoKlub, avant/après un changement.
//
// Usage : node scripts/measure-lcp.mjs avant=http://127.0.0.1:4481 apres=http://127.0.0.1:4482 [--runs=7] [--paths=/produits,/produits/aqara-g410-select]
// Chaque base est un build de production servi localement (node apps/web/.output/server/index.mjs, PORT=...).
// Prérequis : Playwright et Chromium disponibles (non installés par le dépôt : `npm i --no-save playwright && npx playwright install chromium`).
//
// Conditions fixes, identiques pour chaque base :
// - Chromium sans tête, cache désactivé, nouveau contexte à chaque chargement ;
// - réseau limité par CDP (150 ms de latence, 1,6 Mbit/s descendant, 750 kbit/s montant, proche d'un « Slow 4G ») ;
// - processeur ralenti ×4 ; requêtes hors de l'origine testée bloquées (analytics, marchands) ;
// - profils mobile 390 × 844 et bureau 1440 × 900 ; médiane de --runs chargements, ordre avant/après alterné.
// Limites : mesure de laboratoire sur une seule machine, pas de données terrain (CrUX) ; le LCP réel dépend du réseau,
// de l'appareil et du cache CDN de production.
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright')) } catch { console.error('Playwright introuvable : npm i --no-save playwright && npx playwright install chromium'); process.exit(2) }

const args = process.argv.slice(2)
const bases = Object.fromEntries(args.filter(a => !a.startsWith('--') && a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1).replace(/\/$/, '')]))
const opt = name => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1]
const runs = Number(opt('runs') || 7)
const paths = (opt('paths') || '/produits,/produits/aqara-g410-select').split(',')
if (!Object.keys(bases).length) { console.error('Indiquer au moins une base : avant=http://… apres=http://…'); process.exit(2) }

const profiles = { mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, bureau: { viewport: { width: 1440, height: 900 } } }
const median = list => { const s = [...list].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

async function measure (browser, base, path, profile) {
  const ctx = await browser.newContext(profiles[profile])
  await ctx.route(url => !url.href.startsWith(base), r => r.abort())
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.goto(base + path, { waitUntil: 'load', timeout: 120000 })
  await page.waitForTimeout(1500)
  const r = await page.evaluate(() => new Promise(resolve => {
    new PerformanceObserver(list => {
      const e = list.getEntries().at(-1)
      const el = e.element
      resolve({ lcp: Math.round(e.startTime), tag: el ? el.tagName.toLowerCase() : null, src: el?.currentSrc || el?.getAttribute?.('src') || null, text: el && !el.currentSrc ? el.textContent.trim().slice(0, 40) : null, size: e.size })
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  }))
  await ctx.close()
  return r
}

const browser = await chromium.launch()
const results = []
try {
  for (const path of paths) for (const profile of Object.keys(profiles)) {
    const samples = Object.fromEntries(Object.keys(bases).map(k => [k, []]))
    for (let i = 0; i < runs; i++) {
      const order = i % 2 ? Object.keys(bases).reverse() : Object.keys(bases)
      for (const k of order) samples[k].push(await measure(browser, bases[k], path, profile))
    }
    for (const [k, list] of Object.entries(samples)) {
      const last = list.at(-1)
      results.push({ path, profile, base: k, medianLcpMs: median(list.map(s => s.lcp)), minMs: Math.min(...list.map(s => s.lcp)), maxMs: Math.max(...list.map(s => s.lcp)), element: last.tag, src: last.src, text: last.text })
    }
  }
} finally { await browser.close() }

console.log(JSON.stringify({ conditions: { runs, cpu: '×4', network: '150 ms, 1,6 Mbit/s ↓, 750 kbit/s ↑', cache: 'désactivé' }, results }, null, 1))
