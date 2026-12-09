import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { launchArticles, launchProducts } from '../apps/web/server/content/launch.js'
import { productImages, showProductPhotos } from '../apps/web/app/data/productImages.js'
import { affiliatePrograms } from '../apps/web/app/data/affiliatePrograms.js'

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

function checkAiDisclosure(html, path) {
  const mentions = [...html.matchAll(/<p class="container ai-disclosure"[^>]*>([\s\S]*?)<\/p>/g)]
  assert.equal(mentions.length, 1, `${path}: une seule mention IA`)
  const [mention] = mentions
  assert.ok(mention.index < html.indexOf('<main id="main-content"'), `${path}: mention IA avant le contenu`)
  assert.match(mention[1], /Contenu rédigé avec une IA\.\s*<a[^>]*href="\/methodologie"[^>]*>Notre méthode<\/a>/, `${path}: texte et lien de la mention IA`)
}

// Garde-fou des comparatifs documentés : zone éditoriale = en-tête + article (note éditoriale comprise).
// Par défaut strict : AUCUN lien marchand (boutiques, réseaux d'affiliation dont Awin) et AUCUN rel « sponsored ».
// Exception par guide (affiliateTextLinks ci-dessous) : URL exactes et nombre exact de liens texte affiliés,
// en rel sponsored, dans le corps de l'article après la divulgation, hors tableau, sans classe ni image,
// suivis de « (lien affilié) ». Divulgation avant le premier lien éditorial vers une fiche produit. Ni vocabulaire de test, ni prix.
const shellyPro3emAwin = 'https://www.awin1.com/cread.php?awinmid=121790&awinaffid=3176953&ued=https%3A%2F%2Fwww.shelly.com%2Ffr%2Fproducts%2Fshelly-pro-3em-v2'
const zlinkyDomadoo = 'https://www.domadoo.fr/fr/eco-energie/7492-lixee-module-tic-vers-zigbee-30-pour-compteur-linky-v2-zlinky-v4000-0014-3770014375179.html?domid=159'
const affiliateTextLinks = {
  // Décision de Geraldo (09/12/2026) : 2 liens Shelly (fin §3, §7 liaison Zendure) et 1 lien Domadoo (fin §2), rien dans le tableau.
  'zlinky-ou-shelly-pro-3em': [{ href: shellyPro3emAwin, count: 2 }, { href: zlinkyDomadoo, count: 1 }]
}
function documentaryIssues(html, allowance = []) {
  const start = html.indexOf('<header class="page-hero')
  const end = html.indexOf('</article>')
  if (start < 0 || end < start) return ['zone éditoriale introuvable']
  const scope = html.slice(start, end)
  const issues = []
  if (!scope.includes('Comparatif documenté : produit non testé par la rédaction.')) issues.push('encadré produit non testé absent')
  if (/notre test|nous avons testé|testé pendant|notre avis|on a testé/i.test(scope)) issues.push('vocabulaire de test')
  if (/\d[\d\s.,]*\s?€|€\s?\d/.test(scope)) issues.push('prix')
  const disclosure = scope.indexOf('peut rémunérer DomoKlub')
  if (disclosure < 0) issues.push('divulgation absente')
  const expected = allowance.reduce((total, rule) => total + rule.count, 0)
  if (expected > 0 && scope.includes('Aucun lien affilié dans ce guide')) issues.push('divulgation contradictoire')
  const links = [...scope.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(match => ({ index: match.index, after: match.index + match[0].length, attrs: match[1], inner: match[2], href: (match[1].match(/href="([^"]*)"/i)?.[1] || '').replaceAll('&amp;', '&'), rel: match[1].match(/rel="([^"]*)"/i)?.[1] || '' }))
  const hostOf = href => { try { return /^https?:/.test(href) ? new URL(href).hostname : '' } catch { return '' } }
  // Boutiques et réseaux d'affiliation (les sources documentaires kb.shelly.cloud, shelly-api-docs, zendure.fr/blogs restent permises).
  const merchant = /(^|\.)(domadoo\.fr|amazon\.[a-z.]+|amzn\.to|awin1\.com|awin\.com|shelly\.com|cdiscount\.com|fnac\.com|leroymerlin\.fr)$/i
  const prose = scope.indexOf('class="prose"')
  const affiliate = links.filter(link => merchant.test(hostOf(link.href)) || /\bsponsored\b/i.test(link.rel))
  const allowed = new Set(allowance.map(rule => rule.href))
  for (const link of affiliate) {
    if (!allowed.has(link.href)) { issues.push(merchant.test(hostOf(link.href)) ? 'lien marchand' : 'lien sponsored'); continue }
    if (!/\bsponsored\b/i.test(link.rel)) issues.push('lien affilié sans rel sponsored')
    if (link.index < disclosure) issues.push('lien affilié avant la divulgation')
    if (prose < 0 || link.index < prose) issues.push('lien affilié hors du corps de l’article')
    const before = scope.slice(0, link.index)
    if (before.lastIndexOf('<table') > before.lastIndexOf('</table>')) issues.push('lien affilié dans un tableau')
    if (/\bclass=/i.test(link.attrs) || /</.test(link.inner.replace(/<!--[\s\S]*?-->/g, ''))) issues.push('lien affilié non textuel (bouton, logo ou image)')
    if (!scope.slice(link.after, link.after + 80).replace(/<!--[\s\S]*?-->/g, '').startsWith(' (lien affilié)')) issues.push('lien affilié non signalé « (lien affilié) »')
  }
  for (const rule of allowance) {
    const found = affiliate.filter(link => link.href === rule.href).length
    if (found !== rule.count) issues.push(`nombre de liens affiliés (${found} au lieu de ${rule.count})`)
  }
  const firstProduct = links.find(link => link.href.startsWith('/produits/'))
  if (firstProduct && firstProduct.index < disclosure) issues.push('lien produit avant la divulgation')
  if (prose > -1 && prose < disclosure) issues.push('texte avant la divulgation')
  return issues
}

try {
  await ready()
  const contentPaths = [
    ...launchArticles.filter(item => item.editorialStatus === 'approved').map(item => `/${{ guide: 'guides', comparison: 'comparatifs', tutorial: 'tutoriels', test: 'tests', deal: 'bons-plans' }[item.type]}/${item.slug}`),
    ...launchProducts.filter(item => item.editorialStatus === 'approved').map(item => `/produits/${item.slug}`)
  ]
  for (const path of contentPaths) {
    const html = await page(path)
    checkAiDisclosure(html, path)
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
      // Comparatif documenté (produit non testé) : garde-fou sur l'en-tête, la note éditoriale et le corps de l'article.
      const guide = launchArticles.find(item => path.endsWith(`/${item.slug}`))
      if (guide?.documentaryComparison) {
        assert.ok(graphTypes.includes('FAQPage'), `${path}: FAQPage JSON-LD`)
        const allowance = affiliateTextLinks[guide.slug] || []
        assert.deepEqual(documentaryIssues(html, allowance), [], `${path}: comparatif documenté`)
        const body = '<div class="prose"'
        assert.ok(html.includes(body), `${path}: corps de l’article repéré`)
        const refuse = (label, mutated, expectedIssue) => {
          const found = documentaryIssues(mutated, allowance)
          assert.ok(found.some(issue => issue.startsWith(expectedIssue)), `${path}: garde-fou aveugle au cas « ${label} » (${found.join(', ') || 'aucun défaut'})`)
          console.log(`  cas négatif refusé : ${label} → ${found.join(', ')}`)
        }
        if (allowance.length === 0) {
          // Divulgation exacte : aucun lien affilié direct (garde-fou ci-dessus).
          if (guide.disclosureInHero) assert.ok(html.includes('Aucun lien affilié dans ce guide.'), `${path}: divulgation exacte en tête`)
          const inject = a => html.replace(body, a + body)
          refuse('lien Awin vers Shelly', inject('<a href="https://www.awin1.com/cread.php?awinmid=121790&amp;awinaffid=1&amp;ued=https%3A%2F%2Fwww.shelly.com%2Ffr" rel="sponsored noopener">x</a>'), 'lien marchand')
          refuse('lien Awin sans rel', inject('<a href="https://www.awin1.com/cread.php?awinmid=121790">x</a>'), 'lien marchand')
          refuse('lien direct shelly.com', inject('<a href="https://www.shelly.com/fr/products/shelly-pro-3em-v2">x</a>'), 'lien marchand')
          refuse('lien Domadoo', inject('<a href="https://www.domadoo.fr/fr/x">x</a>'), 'lien marchand')
          refuse('rel sponsored quelconque', inject('<a href="https://kb.shelly.cloud/x" rel="sponsored">x</a>'), 'lien sponsored')
          refuse('prix dans le H1', html.replace('<h1>', '<h1>129,90 € '), 'prix')
          refuse('divulgation après un lien produit', html.replace('<h1>', '<a href="/produits/zlinky-tic">x</a><h1>'), 'lien produit avant la divulgation')
        } else {
          // Liens affiliés autorisés : divulgation propre au guide, cohérente avec les liens présents.
          assert.ok(guide.heroDisclosure && html.includes(guide.heroDisclosure), `${path}: divulgation propre au guide en tête`)
          assert.ok(documentaryIssues(html, []).includes('lien marchand'), `${path}: sans exception, le mode strict refuse ces liens`)
          const shelly = shellyPro3emAwin.replaceAll('&', '&amp;')
          const link = (href, extra = '') => `<a href="${href}" target="_blank" rel="sponsored noopener noreferrer"${extra}>x</a> (lien affilié).`
          const inProse = a => html.replace(/(<div class="prose"[^>]*>)/, `$1<p>${a}</p>`)
          const firstShelly = new RegExp(`<a href="${shelly.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`)
          refuse('3e lien Shelly', inProse(link(shelly)), 'nombre de liens affiliés')
          refuse('2e lien Domadoo', inProse(link(zlinkyDomadoo)), 'nombre de liens affiliés')
          refuse('lien Shelly retiré', html.replace(firstShelly, '<a href="/affiliation">'), 'nombre de liens affiliés')
          refuse('lien Shelly dans le tableau de décision', html.replace(/(<table[^>]*>)/, `$1<caption>${link(shelly)}</caption>`), 'lien affilié dans un tableau')
          refuse('rel sans sponsored', html.replace(firstShelly, m => m.replace('rel="sponsored noopener noreferrer"', 'rel="noopener noreferrer"')), 'lien affilié sans rel sponsored')
          refuse('bouton', html.replace(firstShelly, m => m.replace('<a ', '<a class="button" ')), 'lien affilié non textuel')
          refuse('logo dans le lien', html.replace(firstShelly, m => m + '<img src="/logo.svg" alt="">'), 'lien affilié non textuel')
          refuse('mention « (lien affilié) » absente', html.replace(/(<a href="https:\/\/www\.awin1[^>]*>[^<]*<\/a>)(<!--[\s\S]*?-->)* \(lien affilié\)/, '$1'), 'lien affilié non signalé')
          refuse('lien avant la divulgation', html.replace('<h1>', link(shelly) + '<h1>'), 'lien affilié avant la divulgation')
          refuse('lien Domadoo autre URL', inProse(link('https://www.domadoo.fr/fr/x.html?domid=159')), 'lien marchand')
          refuse('lien direct shelly.com', inProse(link('https://www.shelly.com/fr/products/shelly-pro-3em-v2')), 'lien marchand')
          refuse('lien Amazon', inProse(link('https://www.amazon.fr/dp/B000?tag=domoklub-21')), 'lien marchand')
          refuse('autre programme Awin', inProse(link('https://www.awin1.com/cread.php?awinmid=1&amp;awinaffid=3176953')), 'lien marchand')
          refuse('prix dans le texte', inProse('Shelly Pro 3EM : 129,90 €'), 'prix')
          refuse('ancienne divulgation « Aucun lien affilié »', html.replace('<h1>', '<h1>Aucun lien affilié dans ce guide. '), 'divulgation contradictoire')
          // Le lien Domadoo est celui de la fiche ZLinky (même URL, même identifiant partenaire).
          assert.ok((await page('/produits/lixee-zlinky-tic')).includes(`href="${zlinkyDomadoo}"`), `${path}: lien Domadoo identique à la fiche ZLinky`)
        }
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
  for (const path of ['/guides/interrupteur-zigbee-avec-ou-sans-neutre', '/produits/sonoff-zbmini-r2', '/produits/sonoff-zbminil2-e']) {
    assert.ok((await page(path)).includes('href="/themes/eclairage"'), path + ' : lien vers le thème éclairage')
  }
  await page('/themes/eclairage')
  const energyGuide = await page('/guides/suivre-consommation-electrique-home-assistant')
  for (const url of ['https://github.com/fairecasoimeme/Zlinky_TIC', 'https://www.zigbee2mqtt.io/devices/ZLinky_TIC.html', 'https://www.home-assistant.io/docs/energy/faq/']) {
    assert.ok(energyGuide.includes('href="' + url + '"'), 'Guide énergie : lien vers ' + url)
  }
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
  checkAiDisclosure(notFound, '/page-inexistante')
  assert.ok(notFound.includes('Cette page n’existe pas') && notFound.includes('href="/guides"'), '404 HTML avec navigation')
  if (!showProductPhotos) assert.ok(!/<img[^>]+\/products\//.test(await page('/')), 'accueil : aucun visuel produit affiché')
  assert.ok(meta(await page('/'), 'robots') === 'index,follow' && (await page('/')).includes('og:image" content="https://domoklub.fr/og-default.jpg'), 'accueil : image de partage')
  assert.ok(sitemap.includes('/themes/zigbee</loc>'), 'thème avec contenus dans le sitemap')
  for (const path of ['/', '/a-propos', '/confidentialite', '/affiliation', '/methodologie', '/guides', '/comparatifs', '/tutoriels', '/produits', '/themes/zigbee', '/recherche', '/comparer']) {
    checkAiDisclosure(await page(path), path)
  }
  const methodology = await page('/methodologie')
  assert.ok(methodology.includes('Usage de l’intelligence artificielle') && methodology.includes('Toutes les pages de DomoKlub sont rédigées avec l’aide d’une intelligence artificielle.'), '/methodologie : usage de l’IA expliqué')
  for (const path of ['/affiliation', '/confidentialite']) {
    const policy = await page(path)
    assert.ok(policy.includes('Tout lien affilié publié sur DomoKlub est signalé comme tel.'), `${path}: règle de signalement`)
    assert.ok(policy.includes(`DomoKlub participe à des programmes d’affiliation, notamment ${affiliatePrograms}.`), `${path}: programmes d’affiliation mentionnés`)
  }
  // Mesure d'audience : la page doit décrire GA4 réellement chargé après accord, et non le nier.
  const confidentiality = await page('/confidentialite')
  assert.ok(confidentiality.includes('Avec votre accord seulement, le site charge Google Analytics 4'), '/confidentialite : mesure d’audience décrite')
  assert.ok(!confidentiality.includes('ni outil tiers de mesure d’audience'), '/confidentialite : aucune négation de la mesure d’audience')
  console.log(`SEO SSR valide : ${contentPaths.length} pages de contenu, sitemap, robots et 404.`)
} finally {
  server.kill('SIGTERM')
}
