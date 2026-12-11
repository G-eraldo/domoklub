import { launchArticles, launchProducts, launchOffers } from '../content/launch.js'
import { isAllowedAffiliateHref } from './affiliateLinks.js'
import { figureAltMax, figureCaptionMax, isLocalFigureSrc } from './figures.js'

const articleTypes = new Set(['test', 'guide', 'tutorial', 'comparison', 'deal'])
const sectionByType = { test: 'tests', guide: 'guides', tutorial: 'tutoriels', comparison: 'comparatifs', deal: 'bons-plans' }
const launchProductOrder = ['sonoff-zbdongle-p', 'aqara-g410-select', 'sonoff-snzb-04p', 'sonoff-zbminil2-e', 'sonoff-orb-socket', 'nodon-sin-4-1-20', 'sonoff-mini-zbrbs', 'sonoff-zbmini-r2', 'lixee-zlinky-tic', 'nous-a7z', 'philips-hue-motion-sensor', 'philips-hue-dimmer-switch', 'philips-hue-white-color-e27', 'home-assistant-green', 'home-assistant-connect-zbt-2', 'sonoff-dongle-pp10']

const cleanSlug = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value || '')) ? String(value) : ''
function localVisible(item) {
  const live = useRuntimeConfig().public.siteLive
  return item.editorialStatus === 'approved' || (live !== true && live !== 'true' && item.editorialStatus === 'review')
}
function localPage(items, page, pageSize) {
  const total = items.length
  return { data: items.slice((page - 1) * pageSize, page * pageSize), meta: { pagination: { page, pageSize, pageCount: Math.ceil(total / pageSize), total } }, configured: true }
}
function safeSources(items) {
  return Array.isArray(items) ? items.filter(item => item && typeof item.url === 'string' && /^https:\/\//.test(item.url)).slice(0, 30).map(item => ({ label: cleanText(item.label, 120), url: item.url, note: cleanText(item.note, 400) })) : []
}
function safeSlugs(items) {
  return Array.isArray(items) ? items.map(cleanSlug).filter(Boolean).slice(0, 12) : []
}

function cleanText(value, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

// Texte enrichi d'un guide : chaîne, ou segments { text, to?, href?, strong?, em?, code? }. Liens internes, ou affiliés listés ci-dessous.
const internalPath = /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/
// Seuls liens externes admis dans le texte : les URL affiliées déclarées dans affiliateLinks.js,
// rendues en rel="sponsored" par RichText. Un lien non déclaré est retiré ici et fait échouer
// `check:seo` (auditAffiliateLinks) : il ne peut pas disparaître en silence.
function richText(value, max = 2000) {
  let budget = max
  return (typeof value === 'string' ? [value] : Array.isArray(value) ? value : []).slice(0, 40).map(part => {
    const text = (typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : '').slice(0, Math.max(budget, 0))
    budget -= text.length
    if (!text) return null
    if (typeof part === 'string') return { text }
    return { text, ...(typeof part.to === 'string' && internalPath.test(part.to) ? { to: part.to } : typeof part.href === 'string' && isAllowedAffiliateHref(part.href) ? { href: part.href } : {}), ...(part.strong ? { strong: true } : {}), ...(part.em ? { em: true } : {}), ...(part.code ? { code: true } : {}) }
  }).filter(Boolean)
}
// Illustration d'un guide : fichier du dépôt uniquement, jamais une URL distante, avec ses dimensions réelles.
// Les règles vivent dans figures.js, partagées avec l'audit de check:seo (auditFigures).
function articleFigure(block) {
  const src = cleanText(block?.src, 200)
  const alt = cleanText(block?.alt, figureAltMax)
  const caption = richText(block?.caption, figureCaptionMax)
  const width = Number(block?.width)
  const height = Number(block?.height)
  if (!isLocalFigureSrc(src) || !alt || !caption.length) return null
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || width > 4000 || height > 4000) return null
  return { type: 'figure', src, alt, width, height, caption }
}

// Blocs ordonnés d'une section : paragraphe, liste, tableau, illustration, ou emplacement de la FAQ du guide.
function articleBlocks(blocks) {
  return Array.isArray(blocks) ? blocks.slice(0, 40).map(block => {
    if (block?.type === 'p') { const parts = richText(block.parts); return parts.length ? { type: 'p', parts } : null }
    if (block?.type === 'ul' || block?.type === 'ol') { const items = (Array.isArray(block.items) ? block.items.slice(0, 12) : []).map(item => richText(item, 700)).filter(item => item.length); return items.length ? { type: block.type, items } : null }
    if (block?.type === 'table' && Array.isArray(block.columns) && Array.isArray(block.rows)) return { type: 'table', columns: block.columns.slice(0, 5).map(value => cleanText(value, 80)), rows: block.rows.slice(0, 12).map(row => Array.isArray(row) ? row.slice(0, 5).map(cell => richText(cell, 300)) : []) }
    if (block?.type === 'figure') return articleFigure(block)
    if (block?.type === 'faq') return { type: 'faq' }
    // Intertitre de niveau 3 (ex. questions d'une FAQ rédigée dans le corps, sans FAQPage).
    if (block?.type === 'h3') { const text = cleanText(block.text, 200); return text ? { type: 'h3', text } : null }
    if (block?.type === 'code') { const text = typeof block.text === 'string' ? block.text.slice(0, 4000) : ''; return text ? { type: 'code', text } : null }
    return null
  }).filter(Boolean) : []
}

function verifiedValues(values, compatibility = false) {
  const display = Object.create(null)
  const sources = Object.create(null)
  if (!values || typeof values !== 'object' || Array.isArray(values)) return { display, sources }
  for (const [rawKey, record] of Object.entries(values).slice(0, 60)) {
    const key = cleanText(rawKey, 80)
    if (!key || !record || typeof record !== 'object' || Array.isArray(record)) continue
    const sourceUrl = cleanText(record.sourceUrl, 1000)
    const checkedAt = cleanText(record.checkedAt, 40)
    let validSource = false
    try { validSource = new URL(sourceUrl).protocol === 'https:' && !Number.isNaN(Date.parse(checkedAt)) } catch { /* invalid source */ }
    if (!validSource) continue
    let value
    if (compatibility) {
      value = record.status === 'confirmed' ? 'Compatible confirmé' : record.status === 'incompatible' ? 'Incompatible confirmé' : null
    } else {
      value = typeof record.value === 'string' ? cleanText(record.value, 250) : typeof record.value === 'number' && Number.isFinite(record.value) ? record.value : null
    }
    if (value === null || value === '') continue
    display[key] = value
    sources[key] = { url: sourceUrl, checkedAt }
  }
  return { display, sources }
}

function asPublicArticle(item, detail = false) {
  if (!articleTypes.has(item.type)) return null
  const article = {
    id: cleanText(item.documentId, 100),
    title: cleanText(item.title, 180),
    seoTitle: cleanText(item.seoTitle, 100),
    slug: cleanText(item.slug, 160),
    type: item.type,
    topic: cleanText(item.topic, 100),
    excerpt: cleanText(item.excerpt, 320),
    updatedAt: item.updatedAt || null,
    publishedAt: item.publishedAt || null,
    editorialStatus: item.editorialStatus === 'review' ? 'review' : 'approved'
  }
  article.section = sectionByType[article.type]
  if (detail) {
    article.body = cleanText(item.body, 50000)
    // Introduction : texte simple ou segments avec liens affiliés, comme le reste du contenu.
    article.intro = richText(item.intro, 1200)
    article.sections = Array.isArray(item.sections) ? item.sections.slice(0, 16).map(section => ({
      sources: safeSources(section?.sources),
      id: cleanSlug(section?.id), title: cleanText(section?.title, 160),
      paragraphs: Array.isArray(section?.paragraphs) ? section.paragraphs.slice(0, 12).map(value => cleanText(value, 2000)).filter(Boolean) : [],
      bullets: Array.isArray(section?.bullets) ? section.bullets.slice(0, 12).map(value => cleanText(value, 400)).filter(Boolean) : [],
      blocks: articleBlocks(section?.blocks)
    })).filter(section => section.id && section.title) : []
    article.editorialNote = richText(item.editorialNote, 600)
    // Divulgation d'affiliation dans l'en-tête (visible sans défilement en mobile), à la place de l'encadré générique.
    article.disclosureInHero = item.disclosureInHero === true
    // Texte propre au guide pour cette divulgation (sinon : « Aucun lien affilié dans ce guide… »).
    article.heroDisclosure = cleanText(item.heroDisclosure, 400)
    // Image de partage propre au guide (og:image et image du schéma Article) : fichier du dépôt, dimensions et alt obligatoires.
    const ogSrc = cleanText(item.ogImage?.src, 200)
    const ogWidth = Number(item.ogImage?.width)
    const ogHeight = Number(item.ogImage?.height)
    const ogAlt = cleanText(item.ogImage?.alt, 300)
    article.ogImage = /^\/guides\/[a-z0-9-]+\/[a-z0-9._-]+\.(?:jpe?g|png|webp)$/.test(ogSrc) && Number.isInteger(ogWidth) && Number.isInteger(ogHeight) && ogWidth > 0 && ogHeight > 0 && ogWidth <= 4000 && ogHeight <= 4000 && ogAlt
      ? { src: ogSrc, width: ogWidth, height: ogHeight, alt: ogAlt }
      : null
    // Phrase d'introduction des sources et ligne de clôture propres au guide (sinon, texte par défaut du gabarit).
    article.sourcesNote = cleanText(item.sourcesNote, 300)
    article.closingNote = richText(item.closingNote, 400)
    // Paragraphe autonome affiché juste avant les sources, hors des sections (ex. renvoi vers une fiche).
    article.finalNote = richText(item.finalNote, 400)
    const table = item.decisionTable
    article.decisionTable = table && Array.isArray(table.columns) && Array.isArray(table.rows) ? {
      title: cleanText(table.title, 120),
      columns: table.columns.slice(0, 5).map(value => cleanText(value, 80)),
      // Fiche produit dont les offres vérifiées s'affichent sous le tableau (slug seulement).
      offerProduct: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(table.offerProduct || '') ? table.offerProduct : '',
      // Cellule texte, ou { prefix?, text, to } pour un lien interne (chemin du site uniquement).
      rows: table.rows.slice(0, 12).map(row => Array.isArray(row) ? row.slice(0, 5).map(value => value?.to && /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(value.to) ? { prefix: cleanText(value.prefix, 200), text: cleanText(value.text, 200), to: value.to } : cleanText(value, 200)) : [])
    } : null
    article.relatedProducts = safeSlugs(item.relatedProducts)
    article.relatedArticles = safeSlugs(item.relatedArticles)
    article.sources = safeSources(item.sources)
    article.faq = Array.isArray(item.faq) ? item.faq.slice(0, 8).map(entry => ({ q: cleanText(entry?.q, 200), a: cleanText(entry?.a, 800) })).filter(entry => entry.q && entry.a) : []
  }
  return article
}

// Une note n'est publiée que si elle est motivée et datée (voir la méthodologie).
function publicRating(rating) {
  if (!rating || typeof rating !== 'object') return null
  const value = Number(rating.value)
  const best = Number(rating.best) || 5
  const motivation = cleanText(rating.motivation, 300)
  const ratedAt = cleanText(rating.ratedAt, 40)
  if (!Number.isFinite(value) || value < 1 || value > best || !motivation || Number.isNaN(Date.parse(ratedAt))) return null
  return { value, best, motivation, ratedAt }
}

function asPublicProduct(item) {
  const specs = verifiedValues(item.specs)
  const compatibilities = verifiedValues(item.compatibilities, true)
  const experienced = item.evidenceLevel === 'experienced' && item.usageEvidenceApproved === true
  const review = experienced && item.personalReview ? {
    author: cleanText(item.personalReview.author, 100),
    context: cleanText(item.personalReview.context, 500),
    observations: Array.isArray(item.personalReview.observations) ? item.personalReview.observations.slice(0, 5).map(value => cleanText(value, 700)).filter(Boolean) : [],
    caveat: cleanText(item.personalReview.caveat, 500),
    rating: publicRating(item.personalReview.rating)
  } : null
  return {
    id: cleanText(item.documentId, 100),
    slug: cleanText(item.slug, 160),
    name: cleanText(item.name, 180),
    seoTitle: cleanText(item.seoTitle, 100),
    seoDescription: cleanText(item.seoDescription, 180),
    brand: cleanText(item.brand, 100),
    category: cleanText(item.category, 100),
    summary: cleanText(item.summary, 500),
    evidenceLevel: review ? 'experienced' : 'documentary',
    personalReview: review,
    specs: specs.display,
    specSources: specs.sources,
    compatibilities: compatibilities.display,
    compatibilitySources: compatibilities.sources,
    updatedAt: item.updatedAt || null,
    editorialStatus: item.editorialStatus === 'review' ? 'review' : 'approved',
    buyerNote: cleanText(item.buyerNote, 1000),
    limitations: Array.isArray(item.limitations) ? item.limitations.slice(0, 12).map(value => cleanText(value, 500)).filter(Boolean) : [],
    editorialSections: Array.isArray(item.editorialSections) ? item.editorialSections.slice(0, 8).map(section => ({
      title: cleanText(section?.title, 160),
      paragraphs: Array.isArray(section?.paragraphs) ? section.paragraphs.slice(0, 6).map(value => cleanText(value, 1400)).filter(Boolean) : []
    })).filter(section => section.title && section.paragraphs.length) : [],
    relatedArticles: safeSlugs(item.relatedArticles),
    sources: safeSources(item.sources)
  }
}

async function fetchCmsCollection(collection, { fields, filters = {}, page = 1, pageSize = 24, sort = 'publishedAt:desc' }) {
  const config = useRuntimeConfig()
  if (!config.strapiUrl) return { data: [], meta: { pagination: { page, pageSize, pageCount: 0, total: 0 } }, configured: false }
  const base = new URL(config.strapiUrl)
  if (!['http:', 'https:'].includes(base.protocol)) throw createError({ statusCode: 500, statusMessage: 'Configuration du CMS invalide' })
  const url = new URL(`/api/${collection}`, base)
  url.searchParams.set('status', 'published')
  url.searchParams.set('filters[approvalState][$eq]', 'approved')
  url.searchParams.set('pagination[page]', String(page))
  url.searchParams.set('pagination[pageSize]', String(pageSize))
  url.searchParams.set('sort[0]', sort)
  fields.forEach((field, index) => url.searchParams.set(`fields[${index}]`, field))
  Object.entries(filters).forEach(([key, value]) => url.searchParams.set(`filters[${key}][$eq]`, String(value)))
  try {
    const response = await $fetch(url.toString(), { timeout: 5000, headers: config.strapiToken ? { Authorization: `Bearer ${config.strapiToken}` } : undefined })
    return { data: Array.isArray(response.data) ? response.data : [], meta: response.meta || {}, configured: true }
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Les contenus sont temporairement indisponibles' })
  }
}

const articleListFields = ['title', 'seoTitle', 'slug', 'type', 'topic', 'excerpt', 'publishedAt', 'updatedAt']
const articleDetailFields = [...articleListFields, 'body', 'sources', 'decisionTable', 'faq']
const productFields = ['name', 'seoTitle', 'seoDescription', 'slug', 'brand', 'category', 'summary', 'evidenceLevel', 'usageEvidenceApproved', 'specs', 'compatibilities', 'updatedAt']

export async function getArticles({ type, topic, page = 1, pageSize = 12 } = {}) {
  const filters = { ...(type ? { type } : {}), ...(topic ? { topic } : {}) }
  const result = !useRuntimeConfig().strapiUrl
    ? localPage(launchArticles.filter(item => localVisible(item) && (!type || item.type === type) && (!topic || item.topic === topic)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), page, pageSize)
    : await fetchCmsCollection('articles', { fields: articleListFields, filters, page, pageSize })
  return { items: result.data.map(item => asPublicArticle(item)).filter(item => item?.slug && item.title), pagination: result.meta.pagination || {}, configured: result.configured }
}

export async function getArticle(slug, type) {
  const result = !useRuntimeConfig().strapiUrl
    ? localPage(launchArticles.filter(item => localVisible(item) && item.slug === slug && item.type === type), 1, 1)
    : await fetchCmsCollection('articles', { fields: articleDetailFields, filters: { slug, type }, pageSize: 1 })
  const item = result.data[0]
  return item ? asPublicArticle(item, true) : null
}

export async function getProducts({ page = 1, pageSize = 24 } = {}) {
  const result = !useRuntimeConfig().strapiUrl
    ? localPage(launchProducts.filter(localVisible).sort((a, b) => {
      const first = launchProductOrder.indexOf(a.slug)
      const second = launchProductOrder.indexOf(b.slug)
      return (first < 0 ? 999 : first) - (second < 0 ? 999 : second) || a.name.localeCompare(b.name, 'fr')
    }), page, pageSize)
    : await fetchCmsCollection('products', { fields: productFields, page, pageSize, sort: 'name:asc' })
  return { items: result.data.map(asPublicProduct).filter(item => item.slug && item.name), pagination: result.meta.pagination || {}, configured: result.configured }
}

export async function getProduct(slug) {
  const result = !useRuntimeConfig().strapiUrl
    ? localPage(launchProducts.filter(item => localVisible(item) && item.slug === slug), 1, 1)
    : await fetchCmsCollection('products', { fields: productFields, filters: { slug }, pageSize: 1 })
  return result.data[0] ? asPublicProduct(result.data[0]) : null
}

// Lien Amazon.fr construit à la demande : l'identifiant Partenaire reste une variable d'environnement.
// Sans identifiant valide, l'URL est invalide et l'offre est ignorée plus bas.
export function amazonUrl(asin) {
  const tag = String(process.env.AMAZON_PARTNER_TAG || '').trim()
  if (!/^[A-Z0-9]{10}$/.test(asin) || !/^[a-z0-9-]{2,40}-21$/.test(tag)) return 'invalid:'
  return `https://www.amazon.fr/dp/${asin}?tag=${tag}`
}

export async function getOffersForProduct(productDocumentId) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(productDocumentId)) return []
  const fields = ['merchantName', 'url', 'productDocumentId', 'active', 'checkedAt', 'expiresAt']
  const result = !useRuntimeConfig().strapiUrl
    ? localPage(launchOffers.filter(item => localVisible(item) && item.productDocumentId === productDocumentId && item.active === true), 1, 20)
    : await fetchCmsCollection('offers', { fields, filters: { productDocumentId, active: true }, pageSize: 20, sort: 'checkedAt:desc' })
  const now = Date.now()
  return result.data.flatMap(item => {
    const merchantName = cleanText(item.merchantName, 80)
    const checkedAt = cleanText(item.checkedAt, 40)
    const expiresAt = cleanText(item.expiresAt, 40)
    if (!merchantName || item.active !== true || Number.isNaN(Date.parse(checkedAt)) || Number.isNaN(Date.parse(expiresAt)) || Date.parse(expiresAt) <= now) return []
    try {
      const url = new URL(item.asin ? amazonUrl(item.asin) : item.url)
      if (url.protocol !== 'https:' || url.username || url.password) return []
      return [{ merchantName, url: url.toString(), checkedAt, expiresAt, note: cleanText(item.note, 300) }]
    } catch { return [] }
  })
}

export async function searchProducts(query, category = '') {
  const q = cleanText(query, 80)
  if (q.length < 2) return []
  const config = useRuntimeConfig()
  if (!config.strapiUrl) return launchProducts.filter(item => localVisible(item) && (!category || item.category.toLowerCase() === category.toLowerCase()) && `${item.name} ${item.brand} ${item.category}`.toLowerCase().includes(q.toLowerCase())).slice(0, 20).map(asPublicProduct)
  const base = new URL(config.strapiUrl)
  const url = new URL('/api/products', base)
  url.searchParams.set('status', 'published')
  url.searchParams.set('filters[approvalState][$eq]', 'approved')
  url.searchParams.set('filters[$or][0][name][$containsi]', q)
  url.searchParams.set('filters[$or][1][brand][$containsi]', q)
  if (category) url.searchParams.set('filters[category][$eq]', category)
  url.searchParams.set('pagination[pageSize]', '20')
  productFields.forEach((field, index) => url.searchParams.set(`fields[${index}]`, field))
  try {
    const result = await $fetch(url.toString(), { timeout: 5000, headers: config.strapiToken ? { Authorization: `Bearer ${config.strapiToken}` } : undefined })
    return (result.data || []).map(asPublicProduct).filter(item => item.slug && item.name)
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Recherche de produits indisponible' })
  }
}

export async function searchPublished(query) {
  const q = cleanText(query, 80)
  if (q.length < 2) return { articles: [], products: [] }
  const config = useRuntimeConfig()
  if (!config.strapiUrl) return {
    articles: launchArticles.filter(item => localVisible(item) && `${item.title} ${item.excerpt}`.toLowerCase().includes(q.toLowerCase())).slice(0, 24).map(asPublicArticle),
    products: launchProducts.filter(item => localVisible(item) && `${item.name} ${item.brand}`.toLowerCase().includes(q.toLowerCase())).slice(0, 24).map(asPublicProduct)
  }
  const base = new URL(config.strapiUrl)
  async function search(collection, fields, keys) {
    const url = new URL(`/api/${collection}`, base)
    url.searchParams.set('status', 'published')
    url.searchParams.set('filters[approvalState][$eq]', 'approved')
    url.searchParams.set('pagination[pageSize]', '24')
    fields.forEach((field, index) => url.searchParams.set(`fields[${index}]`, field))
    keys.forEach((key, index) => url.searchParams.set(`filters[$or][${index}][${key}][$containsi]`, q))
    try { return (await $fetch(url.toString(), { timeout: 5000, headers: config.strapiToken ? { Authorization: `Bearer ${config.strapiToken}` } : undefined })).data || [] } catch { throw createError({ statusCode: 503, statusMessage: 'La recherche est temporairement indisponible' }) }
  }
  const [articles, products] = await Promise.all([
    search('articles', articleListFields, ['title', 'excerpt']),
    search('products', productFields, ['name', 'brand'])
  ])
  return { articles: articles.map(item => asPublicArticle(item)).filter(item => item?.slug && item.title), products: products.map(asPublicProduct).filter(item => item.slug && item.name) }
}

export { articleTypes }
