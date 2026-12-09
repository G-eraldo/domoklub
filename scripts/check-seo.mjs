import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { launchArticles, launchProducts } from '../apps/web/server/content/launch.js'
import { productImages, showProductPhotos } from '../apps/web/app/data/productImages.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const serverFile = resolve(root, 'apps/web/.output/server/index.mjs')
const port = await new Promise((resolvePort, reject) => {
  const probe = createServer()
  probe.once('error', reject)
  probe.listen(0, '127.0.0.1', () => {
    const selected = probe.address().port
    probe.close(() => resolvePort(selected))
  })
})
const base = `http://127.0.0.1:${port}`
const server = spawn(process.execPath, [serverFile], {
  cwd: root,
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', NUXT_PUBLIC_SITE_LIVE: 'true' },
  stdio: ['ignore', 'pipe', 'pipe']
})
let serverLog = ''
for (const stream of [server.stdout, server.stderr]) stream.on('data', chunk => { serverLog += chunk.toString().slice(-2000) })

async function ready() {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) break
    try {
      if ((await fetch(`${base}/api/health`)).ok) return
    } catch { /* server is starting */ }
    await new Promise(resolveWait => setTimeout(resolveWait, 250))
  }
  throw new Error(`Serveur Nuxt indisponible : ${serverLog}`)
}
function tag(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b`, 'gi'))].length
}
function meta(html, name) {
  const element = html.match(new RegExp(`<meta\\s+name="${name}"[^>]*>`, 'i'))?.[0] || ''
  return element.match(/content="([^"]*)"/i)?.[1] || ''
}
async function page(path, expectedStatus = 200) {
  const response = await fetch(`${base}${path}`)
  assert.equal(response.status, expectedStatus, `${path}: code HTTP`)
  return response.text()
}

try {
  await ready()
  const contentPaths = [
    ...launchArticles.filter(item => item.editorialStatus === 'approved').map(item => `/${{ guide: 'guides', comparison: 'comparatifs', tutorial: 'tutoriels', test: 'tests', deal: 'bons-plans' }[item.type]}/${item.slug}`),
    ...launchProducts.filter(item => item.editorialStatus === 'approved').map(item => `/produits/${item.slug}`)
  ]
  for (const path of contentPaths) {
    const html = await page(path)
    assert.ok(!html.includes('des VA, pas des watts'), `${path}: VA et W cohérents avec le comparatif ZLinky`)
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] || ''
    assert.ok(title.length >= 25 && title.length <= 60, `${path}: title (${title.length})`)
    const description = meta(html, 'description')
    assert.ok(description.length >= 100 && description.length <= 180, `${path}: description (${description.length})`)
    assert.equal(meta(html, 'robots'), 'index,follow', `${path}: robots`)
    assert.ok(html.includes(`href="https://domoklub.fr${path}"`), `${path}: canonical`)
    assert.equal(tag(html, 'h1'), 1, `${path}: un seul H1`)
    const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(match => JSON.parse(match[1]))
    assert.ok(scripts.some(schema => schema['@graph']?.some(entity => entity['@type'] === 'Organization')), `${path}: identité`)
    if (!path.startsWith('/produits/')) {
      assert.ok(tag(html, 'table') >= 1, `${path}: tableau de décision`)
      const graphTypes = scripts.flatMap(schema => schema['@graph'] || [schema]).map(entity => entity['@type'])
      assert.ok(graphTypes.includes('Article'), `${path}: Article JSON-LD`)
      assert.ok(graphTypes.includes('BreadcrumbList'), `${path}: fil d’Ariane JSON-LD`)
      assert.ok(html.includes('Par <a href="/a-propos"'), `${path}: auteur visible`)
      assert.ok(!graphTypes.some(type => ['Review', 'AggregateRating'].includes(type)) && !/"(reviewRating|aggregateRating|price|offers)"/.test(JSON.stringify(scripts)), `${path}: aucun avis ni prix balisé`)
      // Comparatif documenté (produit non testé) : ni vocabulaire de test, ni prix, ni lien marchand, divulgation avant le texte.
      const guide = launchArticles.find(item => path.endsWith(`/${item.slug}`))
      if (guide?.documentaryComparison) {
        const body = html.slice(html.indexOf('<article'), html.indexOf('</article>'))
        assert.ok(graphTypes.includes('FAQPage'), `${path}: FAQPage JSON-LD`)
        assert.ok(html.includes('Comparatif documenté : produit non testé par la rédaction.'), `${path}: encadré produit non testé`)
        assert.ok(!/notre test|nous avons testé|testé pendant|notre avis|on a testé/i.test(body), `${path}: aucun vocabulaire de test`)
        assert.ok(!/\d[\d\s.,]*\s?€|€\s?\d/.test(body), `${path}: aucun prix`)
        assert.ok(!/rel="[^"]*sponsored/i.test(html) && !/href="https?:\/\/[^/"]*(domadoo|amazon|amzn|awin|shelly)/i.test(html), `${path}: aucun lien marchand`)
        assert.ok(html.indexOf('peut rémunérer DomoKlub') > -1 && html.indexOf('peut rémunérer DomoKlub') < html.indexOf('class="prose"'), `${path}: divulgation avant le premier lien du texte`)
      }
    } else {
      if (showProductPhotos) assert.ok(html.includes('/products/'), `${path}: photo produit`)
      else {
        // Photos masquées : aucune image produit dans la page, visuel de partage générique.
        assert.ok(!/<img[^>]+\/products\//.test(html), `${path}: aucune photo produit affichée`)
        assert.ok(html.includes('og:image" content="https://domoklub.fr/og-default.jpg'), `${path}: visuel de partage générique`)
      }
      assert.ok(scripts.some(schema => schema['@graph']?.some(entity => entity['@type'] === 'BreadcrumbList')), `${path}: fil d’Ariane JSON-LD`)
      assert.ok(html.includes('Lien affilié'), `${path}: signalement affilié`)
      assert.ok(/rel="[^"]*sponsored[^"]*"/i.test(html), `${path}: rel sponsored`)
      const product = launchProducts.find(item => `/produits/${item.slug}` === path)
      const photo = productImages[product.slug]
      assert.ok(photo?.src, `${path}: image mappée`)
      const imageResponse = await fetch(`${base}${photo.src}`)
      assert.equal(imageResponse.status, 200, `${path}: photo servie (conservée pour restauration)`)
      assert.ok(imageResponse.headers.get('content-type')?.startsWith('image/'), `${path}: vrai fichier image`)
      if (product.personalReview) {
        if (product.personalReview.rating) {
          assert.ok(html.includes(`Note de ${product.personalReview.author} : ${product.personalReview.rating.value}/5`), `${path}: note visible`)
          assert.ok(scripts.some(schema => schema['@graph']?.some(entity => entity['@type'] === 'Product' && entity.review?.reviewRating?.ratingValue === product.personalReview.rating.value)), `${path}: Review JSON-LD`)
        }
        assert.ok(html.includes('Retour d’usage'), `${path}: contexte d’usage`)
        assert.ok(html.includes(product.personalReview.author), `${path}: auteur de l’avis`)
      } else {
        assert.ok(html.includes('Non testé par DomoKlub'), `${path}: statut documentaire`)
      }
    }
  }
  for (const [path, destination] of [
    ['/produits/', '/produits'],
    ['/produits/sonoff-zbdongle-p/?source=seo', '/produits/sonoff-zbdongle-p?source=seo']
  ]) {
    const response = await fetch(base + path, { redirect: 'manual' })
    assert.equal(response.status, 301, path + ': redirection permanente')
    assert.equal(response.headers.get('location'), destination, path + ': destination canonique')
  }
  assert.equal((await fetch(base + '/', { redirect: 'manual' })).status, 200, 'accueil sans redirection')
  assert.ok(!(await page('/')).includes('Tests expliqués'), 'accueil : promesse éditoriale exacte')
  const sitemap = await page('/sitemap.xml')
  for (const path of contentPaths) {
    assert.ok(sitemap.includes(`<loc>https://domoklub.fr${path}</loc><lastmod>`), `${path}: sitemap et lastmod`)
  }
  assert.ok(!sitemap.includes('/recherche') && !sitemap.includes('/comparer'), 'pages utilitaires hors sitemap')
  for (const path of ['/recherche', '/comparer']) assert.equal(meta(await page(path), 'robots'), 'noindex,follow', `${path}: noindex visible`)
  const robots = await page('/robots.txt')
  assert.ok(robots.includes('Sitemap: https://domoklub.fr/sitemap.xml'), 'robots et sitemap')
  assert.ok(!robots.includes('Disallow: /comparer'), 'comparateur accessible au crawl pour lire noindex')
  for (const path of ['/newsletter', '/llms.txt', '/comparatifs', '/themes/zigbee', '/mentions-legales', '/confidentialite']) await page(path)
  await page('/guides/page-inexistante', 404)
  const notFound = await (await fetch(base + '/page-inexistante', { headers: { accept: 'text/html' } })).text()
  assert.ok(notFound.includes('Cette page n’existe pas') && notFound.includes('href="/guides"'), '404 HTML avec navigation')
  if (!showProductPhotos) assert.ok(!/<img[^>]+\/products\//.test(await page('/')), 'accueil : aucun visuel produit affiché')
  assert.ok(meta(await page('/'), 'robots') === 'index,follow' && (await page('/')).includes('og:image" content="https://domoklub.fr/og-default.jpg'), 'accueil : image de partage')
  assert.ok(sitemap.includes('/themes/zigbee</loc>'), 'thème avec contenus dans le sitemap')
  console.log(`SEO SSR valide : ${contentPaths.length} pages de contenu, sitemap, robots et 404.`)
} finally {
  server.kill('SIGTERM')
}
