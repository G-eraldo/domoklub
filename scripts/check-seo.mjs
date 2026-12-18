import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { launchArticles, launchProducts, launchOffers } from '../apps/web/server/content/launch.js'
import { productImages, reviewPhotos, showProductPhotos } from '../apps/web/app/data/productImages.js'
import { affiliatePrograms } from '../apps/web/app/data/affiliatePrograms.js'
import { affiliateLinkRules, auditAffiliateLinks, announcedAffiliateCount, isMerchantHref } from '../apps/web/server/utils/affiliateLinks.js'
import { auditFigures } from '../apps/web/server/utils/figures.js'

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
  // Les balises Open Graph sont en property="…", les autres en name="…" : on accepte les deux.
  const element = html.match(new RegExp(`<meta\\s+(?:name|property)="${name}"[^>]*>`, 'i'))?.[0] || ''
  return element.match(/content="([^"]*)"/i)?.[1] || ''
}
async function page(path, expectedStatus = 200) {
  const response = await fetch(`${base}${path}`)
  assert.equal(response.status, expectedStatus, `${path}: code HTTP`)
  return response.text()
}

// Contrôle des figures du rendu : chemin local, dimensions déclarées = fichier réel, alt, légende,
// aucun lien, et image effectivement servie par le serveur (pas seulement présente dans les sources).
async function renderedFigureIssues(html) {
  const issues = []
  const figures = [...html.matchAll(/<figure class="article-figure">([\s\S]*?)<\/figure>/g)].map(match => match[1])
  for (const figure of figures) {
    const src = figure.match(/<img[^>]*src="([^"]+)"/)?.[1] || ''
    if (!/^\/guides\/[a-z0-9-]+\/[a-z0-9._-]+\.(?:webp|png)$/.test(src)) { issues.push(`illustration locale (${src || 'src absente'})`); continue }
    if (!/<img[^>]*alt="[^"]{20,}"/.test(figure)) issues.push(`alt renseigné (${src})`)
    if (!/<figcaption>[\s\S]*\S[\s\S]*<\/figcaption>/.test(figure)) issues.push(`légende (${src})`)
    if (/<a\b/i.test(figure)) issues.push(`aucun lien autour de l'illustration (${src})`)
    const declared = figure.match(/<img[^>]*width="(\d+)"[^>]*height="(\d+)"/)
    if (!declared) { issues.push(`dimensions déclarées (${src})`); continue }
    const file = resolve(root, `apps/web/public${src}`)
    if (!existsSync(file)) { issues.push(`fichier présent (${src})`); continue }
    const size = imageSize(file)
    if (!size || Number(declared[1]) !== size.width || Number(declared[2]) !== size.height) issues.push(`dimensions déclarées = fichier (${src})`)
    const response = await fetch(base + src)
    if (response.status !== 200) issues.push(`image servie (${src})`)
    if (!/^image\//.test(response.headers.get('content-type') || '')) issues.push(`type image (${src})`)
  }
  return issues
}

// Dimensions réelles du fichier, pour refuser une boîte déclarée qui ne correspond pas au visuel (CLS).
function imageSize(file) {
  const buffer = readFileSync(file)
  if (buffer.slice(1, 4).toString() === 'PNG') return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    // JPEG : parcours des segments jusqu'au marqueur SOF (0xC0–0xCF, hors C4 et C8).
    let offset = 2
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) { offset += 1; continue }
      const marker = buffer[offset + 1]
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) }
      offset += 2 + buffer.readUInt16BE(offset + 2)
    }
    return null
  }
  if (buffer.slice(0, 4).toString() !== 'RIFF') return null
  let offset = 12
  while (offset + 8 <= buffer.length) {
    const tag = buffer.slice(offset, offset + 4).toString()
    const length = buffer.readUInt32LE(offset + 4)
    if (tag === 'VP8X') return { width: 1 + buffer.readUIntLE(offset + 12, 3), height: 1 + buffer.readUIntLE(offset + 15, 3) }
    if (tag === 'VP8 ') return { width: buffer.readUInt16LE(offset + 14) & 0x3fff, height: buffer.readUInt16LE(offset + 16) & 0x3fff }
    if (tag === 'VP8L') { const bits = buffer.readUInt32LE(offset + 9); return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 } }
    offset += 8 + length + (length % 2)
  }
  return null
}

// Mention IA : une fois par contenu, en bas, sauf le guide aux liens Shelly qui l’affiche dès l’en-tête.
function checkAiDisclosure(html, path, expected = 1) {
  const main = html.slice(html.indexOf('<main id="main-content"'), html.indexOf('</main>'))
  assert.equal(html.split('Rédigé avec l’aide d’une IA').length - 1, expected, `${path}: ${expected} mention IA`)
  if (!expected) return
  assert.match(main, /Rédigé avec l’aide d’une IA, relu et validé par Gérald\.[^/]*(?:<!--[^>]*-->[^<]*)*<a[^>]*href="\/methodologie#ia"[^>]*>Notre méthode<\/a>/, `${path}: texte et lien de la mention IA`)
  assert.equal(main.indexOf('Rédigé avec l’aide d’une IA') < main.indexOf('</header>'), path === '/guides/zlinky-ou-shelly-pro-3em', `${path}: place de la mention IA`)
  assert.equal(main.includes('Le retour d’usage s’appuie sur ses notes.'), main.includes('id="personal-review-heading"'), `${path}: retour d’usage cité seulement s’il existe`)
}

// Le corps peut contenir des div imbriqués (tableaux, FAQ).
function divContentEnd(html, start) {
  let depth = 1
  const tags = /<!--[\s\S]*?-->|<div\b(?:[^>"']|"[^"]*"|'[^']*')*>|<\/div>/g
  tags.lastIndex = start
  for (let tag = tags.exec(html); tag; tag = tags.exec(html)) {
    if (tag[0].startsWith('<!--')) continue
    depth += tag[0] === '</div>' ? -1 : 1
    if (depth === 0) return tag.index
  }
  return -1
}

// Garde-fou des liens affiliés, sur tous les guides : la liste blanche, les URL exactes
// et les nombres attendus viennent de apps/web/server/utils/affiliateLinks.js.
// Un lien marchand non déclaré, un nombre différent, une divulgation absente ou
// contradictoire sont signalés ; le rendu ne les retire jamais en silence.
function affiliateIssues(html, allowance = []) {
  const start = html.indexOf('<header class="page-hero')
  const end = html.indexOf('</article>')
  if (start < 0 || end < start) return ['zone éditoriale introuvable']
  const scope = html.slice(start, end)
  const issues = []
  const disclosure = scope.indexOf('peut rémunérer DomoKlub')
  const expected = allowance.reduce((total, rule) => total + rule.count, 0)
  if (expected > 0 && disclosure < 0) issues.push('divulgation absente')
  if (expected > 0 && scope.includes('Aucun lien affilié dans ce guide')) issues.push('divulgation contradictoire')
  const links = [...scope.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(match => ({ index: match.index, after: match.index + match[0].length, attrs: match[1], inner: match[2], href: (match[1].match(/href="([^"]*)"/i)?.[1] || '').replaceAll('&amp;', '&'), rel: match[1].match(/rel="([^"]*)"/i)?.[1] || '' }))
  const prose = /<div class="prose"[^>]*>/.exec(scope)
  const proseStart = prose ? prose.index + prose[0].length : -1
  const proseEnd = prose ? divContentEnd(scope, proseStart) : -1
  const heroEnd = scope.indexOf('</header>')
  const isAffiliate = link => isMerchantHref(link.href) || /\bsponsored\b/i.test(link.rel)
  // Zone tableau : les liens y sont traités à part (tableaux d'achat et cartes d'offres).
  const inTable = index => { const before = scope.slice(0, index); return before.lastIndexOf('<table') > before.lastIndexOf('</table>') }
  // En-tête : aucun lien marchand ni sponsorisé, la divulgation vient après.
  for (const link of links) {
    if (link.index < heroEnd && isAffiliate(link)) issues.push('lien affilié avant la divulgation')
  }
  // Hors du texte rédigé (tableaux d'achat, cartes d'offres) : seules les offres vérifiées du catalogue
  // sont admises, et seulement si elles restent signalées. Tout autre lien marchand est refusé.
  const offerUrls = new Set(launchOffers.map(offer => offer.url))
  const lead = [...scope.matchAll(/<p class="lead"[^>]*>[\s\S]*?<\/p>/g)]
  const leadStart = lead.length === 1 ? lead[0].index : -1
  const leadEnd = leadStart > -1 ? leadStart + lead[0][0].length - '</p>'.length : -1
  const editorial = link => link.index >= heroEnd && (
    (leadStart > -1 && link.index > leadStart && link.after <= leadEnd) ||
    (proseStart > -1 && link.index >= proseStart && link.after <= proseEnd)
  )
  for (const link of links) {
    if (link.index < heroEnd || editorial(link) || !isAffiliate(link)) continue
    if (!isMerchantHref(link.href)) { issues.push('lien sponsored hors du texte'); continue }
    if (!offerUrls.has(link.href) || (proseEnd > -1 && link.index >= proseEnd)) { issues.push('lien marchand hors du texte'); continue }
    if (!/\bsponsored\b/i.test(link.rel)) issues.push('lien marchand hors du corps sans rel sponsored')
  }
  // Texte rédigé, introduction comprise : tout lien marchand vient du registre, en texte, signalé et compté.
  const affiliate = links.filter(link => editorial(link) && isAffiliate(link))
  const allowed = new Set(allowance.map(rule => rule.href))
  for (const link of affiliate) {
    // Un lien affilié dans un tableau est refusé : ces liens ne vont pas dans les comparatifs.
    if (inTable(link.index)) { issues.push(allowed.has(link.href) ? 'lien affilié dans un tableau' : (isMerchantHref(link.href) ? 'lien marchand' : 'lien sponsored')); continue }
    if (!allowed.has(link.href)) { issues.push(isMerchantHref(link.href) ? 'lien marchand' : 'lien sponsored'); continue }
    if (!/\bsponsored\b/i.test(link.rel)) issues.push('lien affilié sans rel sponsored')
    if (disclosure < 0 || link.index < disclosure) issues.push('lien affilié avant la divulgation')
    if (/\bclass=/i.test(link.attrs) || /</.test(link.inner.replace(/<!--[\s\S]*?-->/g, ''))) issues.push('lien affilié non textuel (bouton, logo ou image)')
    if (!scope.slice(link.after, link.after + 80).replace(/<!--[\s\S]*?-->/g, '').startsWith(' (lien affilié)')) issues.push('lien affilié non signalé « (lien affilié) »')
  }
  for (const rule of allowance) {
    const found = affiliate.filter(link => link.href === rule.href).length
    if (found !== rule.count) issues.push(`nombre de liens affiliés (${found} au lieu de ${rule.count})`)
  }
  if (disclosure > -1) {
    const firstProduct = links.find(link => link.href.startsWith('/produits/'))
    if (firstProduct && firstProduct.index < disclosure) issues.push('lien produit avant la divulgation')
    if (prose && prose.index < disclosure) issues.push('texte avant la divulgation')
  }
  return issues
}

// Garde-fou des comparatifs documentés : s'ajoute aux liens affiliés (encadré, vocabulaire, prix).
function documentaryIssues(html, allowance = []) {
  const issues = affiliateIssues(html, allowance)
  const start = html.indexOf('<header class="page-hero')
  const end = html.indexOf('</article>')
  if (start < 0 || end < start) return issues
  const scope = html.slice(start, end)
  if (!scope.includes('Comparatif documenté : produit non testé par la rédaction.')) issues.push('encadré produit non testé absent')
  if (/notre test|nous avons testé|testé pendant|notre avis|on a testé/i.test(scope)) issues.push('vocabulaire de test')
  if (/\d[\d\s.,]*\s?€|€\s?\d/.test(scope)) issues.push('prix')
  return issues
}

try {
  // Registre des liens affiliés : le contenu et la déclaration doivent concorder, et un lien
  // non déclaré doit produire un échec explicite, jamais un retrait silencieux.
  // Même périmètre que le rendu : content.js applique le registre à tout launchArticles, pas seulement aux guides de choiceGuides.
  for (const guide of launchArticles) {
    assert.deepEqual(auditAffiliateLinks(guide.slug, guide.heroDisclosure, guide), [], `guide ${guide.slug} : registre des liens affiliés`)
    assert.deepEqual(auditFigures(guide.slug, guide), [], `guide ${guide.slug} : illustrations`)
  }
  assert.equal(announcedAffiliateCount('Aucun lien affilié dans ce guide.'), 0, 'registre : « aucun lien affilié » annonce zéro')
  assert.equal(announcedAffiliateCount('Ce guide contient trois liens affiliés.'), 3, 'registre : nombre écrit en lettres')
  assert.ok(isMerchantHref('https://link.amazon/exemple'), 'le domaine court Amazon est marchand même sans rel sponsored')
  console.log(`  registre : ${launchArticles.length} guides audités (contenu source)`)
  const registrySlug = 'zlinky-ou-shelly-pro-3em'
  const registryShelly = affiliateLinkRules[registrySlug][0].href
  const registryAudit = (content, disclosure = 'Ce guide contient trois liens affiliés.') => auditAffiliateLinks(registrySlug, disclosure, content)
  const zendureHref = 'https://www.awin1.com/cread.php?awinmid=68786&awinaffid=3176953&ued=https%3A%2F%2Fzendure.fr%2F'
  const registryRule = (content, disclosure) => auditAffiliateLinks(registrySlug, disclosure, { ...content, disclosureInHero: true })
  for (const [label, issues, expected] of [
    ['lien Zendure non déclaré', registryAudit({ parts: [{ text: 'x', href: zendureHref }] }), 'lien marchand non déclaré'],
    ['nombre de liens Shelly', registryAudit({ parts: [{ text: 'x', href: registryShelly }] }), 'liens Shelly (Awin 121790) : 1 au lieu de 2'],
    ['divulgation incohérente', registryAudit({ parts: [{ text: 'x', href: registryShelly }] }, 'Ce guide contient deux liens affiliés.'), 'divulgation en tête'],
    ['lien externe hors registre', registryAudit({ parts: [{ text: 'x', href: 'https://example.com/page' }] }), 'lien externe retiré au rendu'],
    ['divulgation propre jamais affichée', auditAffiliateLinks(registrySlug, 'Ce guide contient trois liens affiliés.', { parts: [{ text: 'x', href: registryShelly }] }), 'texte de divulgation propre défini mais jamais affiché'],
    ['lien marchand déguisé en source', registryRule({ parts: [{ text: 'x', href: 'https://zendure.fr/blogs/../acheter' }] }, ''), 'lien marchand non déclaré']
  ]) {
    assert.ok(issues.some(issue => issue.startsWith(expected)), `registre : ${label} doit échouer (${issues.join(' | ') || 'aucun défaut'})`)
    console.log(`  registre : ${label} refusé`)
  }
  // Illustrations : l'audit du contenu refuse un bloc invalide, et le rendu refuse une dimension fausse.
  for (const [label, content, expected] of [
    ['alt trop court', { sections: [{ blocks: [{ type: 'figure', src: '/guides/x/y.webp', alt: 'court', caption: 'x', width: 10, height: 10 }] }] }, 'alt de 5 caractères'],
    ['chemin distant', { sections: [{ blocks: [{ type: 'figure', src: 'https://example.com/y.png', alt: 'Un texte assez long pour passer', caption: 'x', width: 10, height: 10 }] }] }, 'chemin local attendu'],
    ['dimensions nulles', { sections: [{ blocks: [{ type: 'figure', src: '/guides/x/y.webp', alt: 'Un texte assez long pour passer', caption: 'x', width: 0, height: 10 }] }] }, 'dimensions invalides'],
    ['légende absente', { sections: [{ blocks: [{ type: 'figure', src: '/guides/x/y.webp', alt: 'Un texte assez long pour passer', caption: [], width: 10, height: 10 }] }] }, 'légende absente'],
    ['visuel emprunté à un autre guide', { sections: [{ blocks: [{ type: 'figure', src: '/guides/autre-guide/y.webp', alt: 'Un texte assez long pour passer', caption: 'x', width: 10, height: 10 }] }] }, 'hors du dossier du guide'],
    ['légende trop longue', { sections: [{ blocks: [{ type: 'figure', src: '/guides/x/y.webp', alt: 'Un texte assez long pour passer', caption: 'a'.repeat(601), width: 10, height: 10 }] }] }, 'légende de 601 caractères'],
    ['alt trop long', { sections: [{ blocks: [{ type: 'figure', src: '/guides/x/y.webp', alt: 'a'.repeat(301), caption: 'x', width: 10, height: 10 }] }] }, 'alt de 301 caractères']
  ]) {
    const issues = auditFigures('x', content)
    assert.ok(issues.some(issue => issue.includes(expected)), `illustrations : ${label} doit échouer (${issues.join(' | ') || 'aucun défaut'})`)
    console.log(`  illustrations : ${label} refusé`)
  }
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
      // Liens affiliés : garde-fou sur tous les guides, avec la liste blanche du registre serveur.
      const guide = launchArticles.find(item => path.endsWith(`/${item.slug}`))
      const allowance = affiliateLinkRules[guide?.slug] || []
      assert.deepEqual(affiliateIssues(html, allowance), [], `${path}: liens affiliés`)
      // Illustrations : fichier du dépôt, dimensions réelles, alt et légende, aucun lien ni balise externe.
      const figures = [...html.matchAll(/<figure class="article-figure">([\s\S]*?)<\/figure>/g)].map(match => match[1])
      assert.deepEqual(await renderedFigureIssues(html), [], `${path}: illustrations`)
      if (guide?.slug === 'zlinky-ou-shelly-pro-3em') {
        assert.equal(figures.length, 5, `${path}: cinq illustrations (${figures.length})`)
        // « mode historique » ne concerne que les entités dont le nom dépend du mode (PTEC, ISOUSC/PAPP/OPTARIF, courbe PAPP) :
        // le linkquality est une qualité de lien radio, sans rapport avec le mode tarifaire.
        assert.equal(figures.filter(figure => /mode historique/.test(figure)).length, 3, `${path}: trois captures en « mode historique »`)
        assert.ok(!figures.some(figure => /linkquality/.test(figure) && /mode historique/.test(figure)), `${path}: linkquality sans mention de mode`)
        assert.ok(figures.some(figure => /ptec-periode-tarifaire\.webp/.test(figure) && /HPJW/.test(figure)), `${path}: capture PTEC HPJW`)
        assert.ok(figures.some(figure => /isousc-papp-optarif\.webp/.test(figure) && /800 VA/.test(figure) && /compteur_isousc/.test(figure)), `${path}: capture ISOUSC/PAPP/OPTARIF et le nom HA expliqué`)
        assert.ok(figures.some(figure => /papp-courbe-24h\.webp/.test(figure) && /24 heures/.test(figure)), `${path}: courbe PAPP 24 h`)
        assert.ok(figures.some(figure => /linkquality/.test(figure) && /200 et 255/.test(figure)), `${path}: relevé linkquality dans une légende`)
        assert.ok(figures.some(figure => /shelly-pro-3em-v2\.webp/.test(figure) && /programme d’affiliation/.test(figure)), `${path}: photo du Shelly Pro 3EM et son crédit`)
        assert.ok(html.includes('le compteur ne remonte que la puissance apparente en VA (PAPP)'), `${path}: PAPP en VA expliqué`)
        assert.ok(html.includes('"dateModified":"2026-12-09T18:35:00+01:00"'), `${path}: dateModified à jour`)
        // Image de partage propre au guide : absolue, dimensions déclarées, alt, et fichier servi.
        const ogImage = meta(html, 'og:image')
        assert.equal(ogImage, 'https://domoklub.fr/guides/zlinky-ou-shelly-pro-3em/og-papp-24h-1200x630.jpg', `${path}: og:image du guide`)
        assert.equal(meta(html, 'og:image:width'), '1200', `${path}: og:image:width`)
        assert.equal(meta(html, 'og:image:height'), '630', `${path}: og:image:height`)
        assert.match(meta(html, 'og:image:alt') || '', /Courbe de la puissance apparente relevée sur 24 heures/, `${path}: og:image:alt`)
        assert.ok(html.includes('"image":["https://domoklub.fr/guides/zlinky-ou-shelly-pro-3em/og-papp-24h-1200x630.jpg"]'), `${path}: image du schéma Article`)
        assert.ok(/"jobTitle":"Éditeur de DomoKlub"/.test(html), `${path}: jobTitle de la Person`)
        assert.ok(/"description":"Gérald François documente la domotique[^"]*volets roulants, éclairage, capteurs, prises connectées et caméra Tapo/.test(html), `${path}: description de la Person`)
        // L'URL publique n'existe qu'après déploiement : on interroge le serveur de contrôle sur le même chemin.
        // Dimensions déclarées de l'image de partage = dimensions réelles du fichier.
        const ogFile = resolve(root, `apps/web/public${new URL(ogImage).pathname}`)
        assert.ok(existsSync(ogFile), `${path}: fichier de partage présent`)
        assert.deepEqual({ width: 1200, height: 630 }, imageSize(ogFile), `${path}: dimensions de l'image de partage`)
        const ogResponse = await fetch(base + new URL(ogImage).pathname)
        assert.equal(ogResponse.status, 200, `${path}: image de partage servie`)
        assert.match(ogResponse.headers.get('content-type') || '', /^image\//, `${path}: type de l'image de partage`)
      }
      // Guide énergie : deux captures Home Assistant réelles (valeurs, puis courbe commentée) et image de partage dédiée.
      if (guide?.slug === 'suivre-consommation-electrique-home-assistant') {
        assert.equal(figures.length, 2, `${path}: deux illustrations (${figures.length})`)
        assert.ok(/isousc-papp-optarif\.webp/.test(figures[0]) && /800 VA/.test(figures[0]) && /compteur_isousc/.test(figures[0]), `${path}: capture des valeurs en premier`)
        assert.ok(/papp-courbe-24h\.webp/.test(figures[1]) && /24 heures/.test(figures[1]), `${path}: courbe PAPP en second`)
        assert.ok(html.indexOf('papp-courbe-24h.webp') < html.indexOf('Ce que la courbe montre'), `${path}: commentaire après la courbe`)
        const ogImage = meta(html, 'og:image')
        assert.equal(ogImage, 'https://domoklub.fr/guides/suivre-consommation-electrique-home-assistant/og-conso-ha-1200x630.jpg', `${path}: og:image du guide`)
        assert.equal(meta(html, 'og:image:width'), '1200', `${path}: og:image:width`)
        assert.equal(meta(html, 'og:image:height'), '630', `${path}: og:image:height`)
        assert.ok((meta(html, 'og:image:alt') || '').length >= 20, `${path}: og:image:alt`)
        assert.ok(html.includes(`"image":["${ogImage}"]`), `${path}: image du schéma Article`)
        const ogFile = resolve(root, `apps/web/public${new URL(ogImage).pathname}`)
        assert.deepEqual({ width: 1200, height: 630 }, imageSize(ogFile), `${path}: dimensions de l'image de partage`)
        const ogResponse = await fetch(base + new URL(ogImage).pathname)
        assert.equal(ogResponse.status, 200, `${path}: image de partage servie`)
        assert.match(ogResponse.headers.get('content-type') || '', /^image\//, `${path}: type de l'image de partage`)
      }
      // Guides Zigbee : captures réelles du 10/12/2026, dans l'ordre du parcours.
      const zigbeeFigures = {
        'installer-zigbee2mqtt': ['z2m-parametres-mqtt.webp', 'ha-appareil-zigbee2mqtt.webp'],
        'ameliorer-portee-reseau-zigbee': ['carte-reseau-annotee.webp']
      }[guide?.slug]
      if (zigbeeFigures) assert.deepEqual(figures.map(figure => figure.match(/\/([a-z0-9-]+\.webp)"/)?.[1]), zigbeeFigures, `${path}: captures Zigbee`)
      // Article K : photo d'installation puis cinq captures dans l'ordre, un seul lien Amazon dans le corps après le tableau, pas de FAQPage ni d'affilié Reolink.
      if (guide?.slug === 'camera-tapo-home-assistant-sans-abonnement') {
        assert.deepEqual(figures.map(figure => figure.match(/\/([a-z0-9-]+\.webp)"/)?.[1]), ['tapo-c520ws-avant-toit.webp', 'tapo-compte-camera.webp', 'vue-de-jour-home-assistant-anonymisee.webp', 'chronologie-microsd-10-12-anonymisee.webp', 'figure-2-trace-home-assistant.webp', 'tapo-stockage-local.webp'], `${path}: captures Tapo`)
        const prose = html.indexOf('<div class="prose"')
        const amazon = [...html.matchAll(/href="https:\/\/www\.amazon\.fr\/dp\/B0CCW8GHT8\?tag=domoklub-21"/g)].map(match => match.index)
        assert.ok(amazon.length === 1 && amazon[0] > html.indexOf('</table>', prose) && html.indexOf('</table>', prose) > prose, `${path}: lien Amazon unique, dans le corps, après le tableau`)
        assert.ok(!graphTypes.includes('FAQPage') && !/href="[^"]*(reolink|awin)[^"]*"[^>]*sponsored/i.test(html), `${path}: ni FAQPage ni lien Reolink affilié`)
        assert.ok(html.includes('<pre><code>triggers:') && !/meta_description|title_longueur|statut:|relecture finale/.test(html), `${path}: YAML rendu, notes internes absentes`)
        const finalNote = html.search(/<p class="final-note"[^>]*>(?:<!--[^>]*-->)*J’utilise aussi la (?:<!--[^>]*-->)*<a href="\/produits\/aqara-g410-select"/)
        const sourcesBlock = html.indexOf('<section class="sources-block"')
        assert.ok(!html.includes('editorial-note') && finalNote > html.indexOf('id="questions-frequentes"') && finalNote < sourcesBlock && !html.slice(finalNote, sourcesBlock).includes('<section'), `${path}: mention d'affiliation seulement sous le chapô, lien Aqara en paragraphe autonome juste avant les sources`)
        assert.ok(!html.includes('ouvrent très bientôt') && /id="newsletter-inline"(?:(?!<\/section>)[\s\S])*(?:id="newsletter-email"|href="\/newsletter")/.test(html), `${path}: bloc newsletter en fin d'article, formulaire ou lien`)
        assert.ok(html.indexOf('id="newsletter-inline"') > html.indexOf('<section class="sources-block"') && html.includes('Ce guide contient un lien affilié vers Amazon. Un achat par ce lien peut rémunérer DomoKlub'), `${path}: newsletter après les sources, mention exacte sous le chapô`)
        const faqHtml = html.slice(html.indexOf('id="questions-frequentes"'), html.indexOf('class="final-note"'))
        assert.equal((faqHtml.match(/<h3>[^<]+\?<\/h3>/g) || []).length, 6, `${path}: six questions de FAQ en h3, sans FAQPage`)
        // Corrections du 11/12 : meta exacte, 4 s toujours rapportées aux deux essais, plus d'« instantané », installation en 4 étapes, image de partage.
        assert.equal(meta(html, 'description'), "Ma Tapo C520WS tourne dans Home Assistant sans Tapo Care : flux local, ONVIF, clips sur microSD, mouvement reçu en 4 s environ (deux essais). Reolink en alternative.", `${path}: meta description exacte`)
        const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'")
        const fourSeconds = [...text.matchAll(/[^.]*\b4 (?:s|secondes)\b[^.]*\./g)].map(match => match[0])
        assert.ok(fourSeconds.length >= 3 && fourSeconds.every(sentence => /deux essais/.test(sentence)) && !/instantan/i.test(text), `${path}: 4 s rapportées aux deux essais, aucun « instantané »`)
        const steps = html.match(/id="installation-securite"[\s\S]*?<ol>([\s\S]*?)<\/ol>/)
        assert.equal((steps?.[1].match(/<li>/g) || []).length, 4, `${path}: installation en quatre étapes`)
        const share = 'https://domoklub.fr/guides/camera-tapo-home-assistant-sans-abonnement/vue-de-jour-home-assistant-anonymisee.webp'
        const articleNode = scripts.flatMap(schema => schema['@graph'] || [schema]).find(entity => entity['@type'] === 'Article')
        assert.ok(meta(html, 'og:image') === share && articleNode?.image?.includes(share) && /caméra Tapo/.test(articleNode?.author?.description || ''), `${path}: og:image, image Article et bio auteur`)
      }
      // Comparatif documenté (produit non testé) : garde-fou sur l'en-tête, la note éditoriale et le corps de l'article.
      if (guide?.documentaryComparison) {
        assert.ok(graphTypes.includes('FAQPage'), `${path}: FAQPage JSON-LD`)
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
          const [shellyRule, domadooRule] = affiliateLinkRules[guide.slug]
          const shelly = shellyRule.href.replaceAll('&', '&amp;')
          const zlinkyDomadoo = domadooRule.href
          const link = (href, extra = '') => `<a href="${href}" target="_blank" rel="sponsored noopener noreferrer"${extra}>x</a> (lien affilié).`
          const inProse = a => html.replace(/(<div class="prose"[^>]*>)/, `$1<p>${a}</p>`)
          const firstShelly = new RegExp(`<a href="${shelly.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`)
          refuse('3e lien Shelly', inProse(link(shelly)), 'nombre de liens affiliés')
          refuse('3e lien Domadoo', inProse(link(zlinkyDomadoo)), 'nombre de liens affiliés')
          refuse('lien Shelly retiré', html.replace(firstShelly, '<a href="/affiliation">'), 'nombre de liens affiliés')
          refuse('lien Shelly dans le tableau du §1', html.replace(/(<table[^>]*>)/, `$1<caption>${link(shelly)}</caption>`), 'lien affilié dans un tableau')
          refuse('rel sans sponsored', html.replace(firstShelly, m => m.replace('rel="sponsored noopener noreferrer"', 'rel="noopener noreferrer"')), 'lien affilié sans rel sponsored')
          refuse('bouton', html.replace(firstShelly, m => m.replace('<a ', '<a class="button" ')), 'lien affilié non textuel')
          refuse('logo dans le lien', html.replace(firstShelly, m => m + '<img src="/logo.svg" alt="">'), 'lien affilié non textuel')
          refuse('mention « (lien affilié) » absente', html.replace(/(<a href="https:\/\/www\.awin1[^>]*>[^<]*<\/a>)(<!--[\s\S]*?-->)* \(lien affilié\)/, '$1'), 'lien affilié non signalé')
          refuse('lien avant la divulgation', html.replace('<h1>', link(shelly) + '<h1>'), 'lien affilié avant la divulgation')
          // Exception « lead » : les liens du paragraphe de verdict passent, mais aux mêmes conditions que le corps.
          const leadOnly = mutate => html.replace(/(<p class="lead">[\s\S]*?<\/p>)/, lead => mutate(lead))
          const leadShelly = /<p class="lead">[\s\S]*?<\/p>/[Symbol.match](html)[0].match(/<a\b[^>]*href="https:\/\/www\.awin1[^>]*>/)[0]
          refuse('lien du verdict sans rel sponsored', leadOnly(lead => lead.replace(leadShelly, leadShelly.replace(/ rel="sponsored noopener noreferrer"/, ''))), 'lien affilié sans rel sponsored')
          refuse('lien du verdict sans « (lien affilié) »', leadOnly(lead => lead.replace(' (lien affilié)', '')), 'lien affilié non signalé')
          refuse('lien du verdict non déclaré', leadOnly(lead => lead.replace(/href="https:\/\/www\.awin1[^"]*"/, 'href="https://www.domadoo.fr/fr/produits-compatibles-home-assistant/7046-nabu-casa-box-domotique-home-assistant-green-0860011789703.html?domid=159"')), 'lien marchand')
          refuse('lien du verdict en bouton', leadOnly(lead => lead.replace(leadShelly, leadShelly.replace('<a ', '<a class="button" '))), 'lien affilié non textuel')
          refuse('lien marchand dans un autre paragraphe d’introduction', html.replace(/(<div class="notice editorial-note">)/, '$1<a href="https://www.domadoo.fr/fr/x.html?domid=159" rel="sponsored">x</a>'), 'lien marchand hors du texte')
          const declaredShelly = new RegExp(firstShelly.source + '[^<]*</a>(?:<!--[\\s\\S]*?-->)* \\(lien affilié\\)', 'g')
          const [, bodyShelly] = [...html.matchAll(declaredShelly)]
          assert.ok(bodyShelly && bodyShelly.index > html.indexOf(body), `${path}: lien Shelly du corps repéré`)
          const withoutBodyShelly = html.slice(0, bodyShelly.index) + html.slice(bodyShelly.index + bodyShelly[0].length)
          const movedToClosingNote = withoutBodyShelly.replace(/<section class="sources-block"[\s\S]*?<\/section>/, sources => sources.replace(/<\/p>(?=<\/section>$)/, ' ' + bodyShelly[0] + '</p>'))
          assert.notEqual(movedToClosingNote, withoutBodyShelly, `${path}: note de clôture repérée`)
          assert.equal([...movedToClosingNote.matchAll(declaredShelly)].length, shellyRule.count, `${path}: effectif Shelly conservé`)
          refuse('lien Shelly déplacé du corps vers la note de clôture', movedToClosingNote, 'lien marchand hors du texte')
          refuse('lien Domadoo autre URL', inProse(link('https://www.domadoo.fr/fr/x.html?domid=159')), 'lien marchand')
          refuse('lien direct shelly.com', inProse(link('https://www.shelly.com/fr/products/shelly-pro-3em-v2')), 'lien marchand')
          refuse('lien Amazon', inProse(link('https://www.amazon.fr/dp/B000?tag=domoklub-21')), 'lien marchand')
          refuse('autre programme Awin', inProse(link('https://www.awin1.com/cread.php?awinmid=1&amp;awinaffid=3176953')), 'lien marchand')
          refuse('lien Awin Zendure non déclaré', inProse(link('https://www.awin1.com/cread.php?awinmid=68786&amp;awinaffid=3176953&amp;ued=https%3A%2F%2Fzendure.fr%2F')), 'lien marchand')
          refuse('lien Awin ALLPOWERS non déclaré', inProse(link('https://www.awin1.com/cread.php?awinmid=98667&amp;awinaffid=3176953&amp;ued=https%3A%2F%2Fwww.allpowers.com%2F')), 'lien marchand')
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
      const product = launchProducts.find(item => `/produits/${item.slug}` === path)
      // Fiches Hue : offre Amazon seulement, absente ici faute d'AMAZON_PARTNER_TAG.
      if (launchOffers.some(offer => offer.productDocumentId === product.documentId && offer.merchantName !== 'Amazon')) {
        assert.ok(html.includes('Lien affilié'), `${path}: signalement affilié`)
        assert.ok(/rel="[^"]*sponsored[^"]*"/i.test(html), `${path}: rel sponsored`)
      }
      const photo = productImages[product.slug]
      assert.ok(photo?.src, `${path}: image mappée`)
      const imageResponse = await fetch(`${base}${photo.src}`)
      assert.equal(imageResponse.status, 200, `${path}: photo servie (conservée pour restauration)`)
      assert.ok(imageResponse.headers.get('content-type')?.startsWith('image/'), `${path}: vrai fichier image`)
      const usage = reviewPhotos[product.slug]
      if (usage && showProductPhotos) {
        assert.ok(html.includes(`src="${usage.src}"`), `${path}: photo de l’éditeur dans l’avis`)
        assert.deepEqual({ width: usage.width, height: usage.height }, imageSize(resolve(root, `apps/web/public${usage.src}`)), `${path}: dimensions de la photo de l’avis`)
      }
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
  // Les accès aux fiches doivent exister dans le HTML du tableau ou juste dessous, avant le sommaire.
  for (const [slug, destinations] of [
    ['suivre-consommation-electrique-home-assistant', ['/produits/lixee-zlinky-tic', '/produits/nous-a7z', '/guides/zlinky-ou-shelly-pro-3em']],
    ['zha-ou-zigbee2mqtt', ['/guides/choisir-coordinateur-zigbee-home-assistant', '/produits/sonoff-zbdongle-p']],
    ['choisir-coordinateur-zigbee-home-assistant', ['/produits/home-assistant-connect-zbt-2', '/produits/sonoff-dongle-pp10', '/produits/sonoff-zbdongle-p']],
    ['interrupteur-zigbee-avec-ou-sans-neutre', ['/produits/sonoff-zbmini-r2', '/produits/sonoff-zbminil2-e', '/produits/sonoff-mini-zbrbs', '/produits/nodon-sin-4-1-20']],
    ['installer-home-assistant', ['/guides/home-assistant-green-raspberry-pi-ou-mini-pc']]
  ]) {
    const html = await page('/guides/' + slug)
    const summary = html.match(/<section class="decision-summary"[^>]*>([\s\S]*?)<\/section>/)?.[1]
    assert.ok(summary, slug + ' : tableau présent')
    assert.doesNotMatch(summary, /rel="[^"]*sponsored/, slug + ' : uniquement des renvois internes')
    for (const path of destinations) {
      assert.ok(contentPaths.includes(path) && summary.includes('href="' + path + '"'), slug + ' : lien vers ' + path)
    }
  }
  const greenGuide = await page('/guides/home-assistant-green-raspberry-pi-ou-mini-pc')
  const disclosure = greenGuide.match(/<p class="affiliate-disclosure"[^>]*>([\s\S]*?)<\/p>/)?.[1] || ''
  assert.ok(disclosure.includes('Les liens vers Domadoo et Amazon sont affiliés'), 'Green : liens directs annoncés dans l’en-tête')
  assert.ok(greenGuide.includes('comme le <a href="/produits/home-assistant-connect-zbt-2"'), 'espace avant le lien du ZBT-2')
  for (const theme of ['energie', 'securite']) assert.doesNotMatch(await page('/themes/' + theme), /Les contenus de ce thème sont en préparation/)
  const energyGuide = await page('/guides/suivre-consommation-electrique-home-assistant')
  assert.equal(energyGuide.split('</article>')[0].match(/peut rémunérer DomoKlub/g)?.length, 1, 'une seule mention dans le guide énergie')
  for (const url of ['https://github.com/fairecasoimeme/Zlinky_TIC', 'https://www.zigbee2mqtt.io/devices/ZLinky_TIC.html', 'https://www.home-assistant.io/docs/energy/faq/']) {
    assert.ok(energyGuide.includes('href="' + url + '"'), 'Guide énergie : lien vers ' + url)
  }
  const sitemap = await page('/sitemap.xml')
  for (const path of contentPaths) {
    assert.ok(sitemap.includes(`<loc>https://domoklub.fr${path}</loc><lastmod>`), `${path}: sitemap et lastmod`)
  }
  // Pages de liste : lastmod = contenu listé le plus récent. Pages fixes : volontairement sans lastmod.
  for (const path of ['/', '/guides', '/comparatifs', '/produits', '/themes/eclairage', '/themes/zigbee', '/themes/energie', '/themes/securite', '/themes/home-assistant', '/themes/matter']) {
    const entry = sitemap.match(new RegExp(`<loc>https://domoklub\\.fr${path === '/' ? '/' : path}</loc>(<lastmod>[^<]+</lastmod>)?`))
    assert.ok(entry?.[1], `${path}: sitemap et lastmod de la page de liste`)
  }
  for (const path of ['/methodologie', '/a-propos', '/affiliation', '/newsletter']) {
    assert.ok(sitemap.includes(`<loc>https://domoklub.fr${path}</loc></url>`), `${path}: page fixe sans lastmod inventé`)
  }
  assert.ok(!sitemap.includes('/recherche') && !sitemap.includes('/comparer'), 'pages utilitaires hors sitemap')
  for (const path of ['/recherche', '/comparer']) assert.equal(meta(await page(path), 'robots'), 'noindex,follow', `${path}: noindex visible`)
  const robots = await page('/robots.txt')
  assert.ok(robots.includes('Sitemap: https://domoklub.fr/sitemap.xml'), 'robots et sitemap')
  assert.ok(!robots.includes('Disallow: /comparer'), 'comparateur accessible au crawl pour lire noindex')
  // Le garde des liens affiliés couvre aussi les guides non comparatifs, hors du champ de documentaryIssues.
  const plainGuide = contentPaths.find(item => !item.startsWith('/produits/') && !launchArticles.find(article => item.endsWith(`/${article.slug}`))?.documentaryComparison)
  const plainHtml = await page(plainGuide)
  const plainInjected = plainHtml.replace(/(<div class="prose"[^>]*>)/, '$1<p><a href="https://www.domadoo.fr/fr/x.html?domid=159" target="_blank" rel="sponsored noopener">x</a> (lien affilié).</p>')
  assert.ok(affiliateIssues(plainInjected, []).includes('lien marchand'), `${plainGuide}: garde appliqué hors comparatif documenté`)
  console.log(`  cas négatif refusé : lien marchand dans un guide non comparatif (${plainGuide})`)
  // Un guide sans image déclarée garde le visuel de partage par défaut du site.
  assert.equal(meta(await page('/guides/zha-ou-zigbee2mqtt'), 'og:image'), 'https://domoklub.fr/og-default.jpg', 'autre guide : og:image par défaut')
  for (const path of ['/newsletter', '/llms.txt', '/comparatifs', '/themes/zigbee', '/mentions-legales', '/confidentialite']) await page(path)
  // Pages indexables hors articles/produits : titres et descriptions calibrés, og:type présent.
  for (const path of ['/', '/guides', '/comparatifs', '/produits', '/themes/home-assistant', '/themes/zigbee', '/themes/matter', '/themes/securite', '/themes/eclairage', '/themes/energie', '/a-propos', '/methodologie', '/affiliation', '/newsletter']) {
    const html = await page(path)
    const hubTitle = html.match(/<title>([^<]+)<\/title>/i)?.[1] || ''
    const hubDesc = meta(html, 'description')
    assert.ok(hubTitle.length >= 25 && hubTitle.length <= 60, `${path}: title (${hubTitle.length})`)
    assert.ok(hubDesc.length >= 100 && hubDesc.length <= 180, `${path}: description (${hubDesc.length})`)
    assert.equal(meta(html, 'og:type'), 'website', `${path}: og:type website`)
  }
  await page('/guides/page-inexistante', 404)
  const notFound = await (await fetch(base + '/page-inexistante', { headers: { accept: 'text/html' } })).text()
  checkAiDisclosure(notFound, '/page-inexistante', 0)
  assert.ok(notFound.includes('Cette page n’existe pas') && notFound.includes('href="/guides"'), '404 HTML avec navigation')
  if (!showProductPhotos) assert.ok(!/<img[^>]+\/products\//.test(await page('/')), 'accueil : aucun visuel produit affiché')
  assert.ok(meta(await page('/'), 'robots') === 'index,follow' && (await page('/')).includes('og:image" content="https://domoklub.fr/og-default.jpg'), 'accueil : image de partage')
  assert.ok(sitemap.includes('/themes/zigbee</loc>'), 'thème avec contenus dans le sitemap')
  for (const path of ['/', '/a-propos', '/confidentialite', '/affiliation', '/methodologie', '/guides', '/comparatifs', '/tutoriels', '/produits', '/themes/zigbee', '/recherche', '/comparer']) {
    checkAiDisclosure(await page(path), path, 0)
  }
  const methodology = await page('/methodologie')
  assert.ok(methodology.includes('Usage de l’intelligence artificielle') && methodology.includes('Toutes les pages de DomoKlub sont rédigées avec l’aide d’une intelligence artificielle.'), '/methodologie : usage de l’IA expliqué')
  assert.ok(methodology.includes('id="ia"'), '/methodologie : ancre de la mention IA')
  for (const path of ['/affiliation', '/confidentialite']) {
    const policy = await page(path)
    assert.ok(policy.includes('Tout lien affilié publié sur DomoKlub est signalé comme tel.'), `${path}: règle de signalement`)
    assert.ok(policy.includes(`DomoKlub participe à des programmes d’affiliation, notamment ${affiliatePrograms}.`), `${path}: programmes d’affiliation mentionnés`)
  }
  // Mesure d'audience : la page doit décrire GA4 réellement chargé après accord, et non le nier.
  const confidentiality = await page('/confidentialite')
  assert.ok(confidentiality.includes('Avec votre accord seulement, le site charge Google Analytics 4'), '/confidentialite : mesure d’audience décrite')
  assert.ok(!confidentiality.includes('ni outil tiers de mesure d’audience'), '/confidentialite : aucune négation de la mesure d’audience')
  assert.ok(confidentiality.includes('réseau Awin'), '/confidentialite : intermédiaire Awin nommé')
  assert.ok(confidentiality.includes('<code>_ga</code>'), '/confidentialite : cookies d’analyse nommés')
  assert.ok((await page('/cookies')).includes('réseau Awin'), '/cookies : intermédiaire Awin nommé')
  console.log(`SEO SSR valide : ${contentPaths.length} pages de contenu, sitemap, robots et 404.`)
} finally {
  server.kill('SIGTERM')
}
