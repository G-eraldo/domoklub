// Registre unique des liens affiliés autorisés dans le texte enrichi des guides.
// Chaque guide déclare ses URL exactes, le programme et le nombre de liens attendu.
// Le rendu (content.js) n'émet un `href` que si l'URL est dans ce registre : un lien
// absent est donc retiré du HTML. C'est `auditAffiliateLinks`, exécuté par `check:seo`,
// qui le refuse en amont avec un message explicite ; la garantie vaut quand la CI
// passe, pas pour une publication faite sans elle.
export const affiliateLinkRules = {
  // Décision de Geraldo (09/12/2026, revue le 09/12) : 2 liens Shelly (verdict en introduction, fin §3) et 2 liens Domadoo (verdict, fin §2), rien dans le tableau.
  'zlinky-ou-shelly-pro-3em': [
    {
      program: 'Shelly (Awin 121790)',
      productSlug: 'shelly-pro-3em-v2',
      href: 'https://www.awin1.com/cread.php?awinmid=121790&awinaffid=3176953&ued=https%3A%2F%2Fwww.shelly.com%2Ffr%2Fproducts%2Fshelly-pro-3em-v2',
      count: 2
    },
    {
      program: 'Domadoo',
      productSlug: 'lixee-zlinky-tic',
      href: 'https://www.domadoo.fr/fr/eco-energie/7492-lixee-module-tic-vers-zigbee-30-pour-compteur-linky-v2-zlinky-v4000-0014-3770014375179.html?domid=159',
      count: 2
    }
  ],
  // Article K : un lien Amazon (fiche Tapo C520WS), dans le corps, sous le tableau de décision. Reolink : aucun lien (Awin en attente).
  'camera-tapo-home-assistant-sans-abonnement': [
    { program: 'Amazon Partenaires', productSlug: 'tapo-c520ws', href: 'https://www.amazon.fr/dp/B0CCW8GHT8?tag=domoklub-21', count: 1 }
  ]
  // Zendure (Awin 68786) et ALLPOWERS FR (Awin 98667) : programmes actifs sur le site,
  // mais aucune URL affiliée exacte fournie à ce jour. D'ici là, tout lien de ces
  // programmes dans un guide fait échouer `check:seo` avec « lien marchand non déclaré ».
  // Pour les autoriser : ajouter ici { program, productSlug, href, count } avec l'URL exacte créée
  // dans Awin (awinmid, awinaffid=3176953, ued= la fiche produit) et le nombre attendu.
}

const rulesByHref = new Map(Object.values(affiliateLinkRules).flat().map(rule => [rule.href, rule]))

export function affiliateRuleFor(href) {
  return rulesByHref.get(href)
}

// Boutiques et réseaux d'affiliation : un lien de ces hôtes doit être déclaré ci-dessus.
const merchantHost = /(^|\.)(awin1\.com|awin\.com|domadoo\.fr|amazon\.[a-z.]+|link\.amazon|amzn\.to|amzn\.eu|a\.co|tidd\.ly|shelly\.com|zendure\.[a-z.]+|allpowers\.[a-z.]+|cdiscount\.com|fnac\.com|leroymerlin\.fr)$/i
// Exception documentaire : le blog Zendure est une source citée, pas une boutique (comme kb.shelly.cloud).
const documentationPath = /^\/(www\.)?blogs\//i

export function isMerchantHref(href) {
  try {
    if (typeof href !== 'string' || !/^https?:\/\//.test(href)) return false
    // URL normalisée : « /blogs/../acheter » devient « /acheter » et n'est plus une source.
    const url = new URL(href)
    if (url.hostname === 'zendure.fr' || url.hostname === 'www.zendure.fr') return !documentationPath.test(url.pathname)
    return merchantHost.test(url.hostname)
  } catch {
    return false
  }
}

// Nombre annoncé en tête (« trois liens affiliés », « 2 liens affiliés »).
const numberWords = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 }

export function announcedAffiliateCount(text) {
  if (typeof text !== 'string') return null
  // « aucun lien affilié » annonce zéro lien ; sans \b, « aucun » matcherait « un ».
  if (/\baucun\s+lien\s+affili/i.test(text)) return 0
  const match = /\b(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\s+liens?\s+affili/i.exec(text)
  if (!match) return null
  const value = match[1].toLowerCase()
  return /^\d+$/.test(value) ? Number(value) : numberWords[value]
}

// Tous les `href` présents dans le contenu d'un guide, quel que soit l'endroit (paragraphes, blocs, tableau, note, sources).
export function collectHrefs(content, found = []) {
  if (Array.isArray(content)) {
    for (const item of content) collectHrefs(item, found)
    return found
  }
  if (content && typeof content === 'object') {
    if (typeof content.href === 'string') found.push(content.href)
    for (const [key, value] of Object.entries(content)) if (key !== 'href') collectHrefs(value, found)
  }
  return found
}

// Contrôle de cohérence contenu ↔ registre ↔ divulgation, exécuté par `check:seo`.
export function auditAffiliateLinks(slug, disclosure, content) {
  const rules = affiliateLinkRules[slug] || []
  const allowed = new Set(rules.map(rule => rule.href))
  const hrefs = collectHrefs(content)
  const issues = []
  for (const href of new Set(hrefs)) {
    if (allowed.has(href)) continue
    issues.push(isMerchantHref(href)
      ? `lien marchand non déclaré : ${href} — ajouter l'URL exacte et son nombre dans apps/web/server/utils/affiliateLinks.js (guide ${slug})`
      : `lien externe retiré au rendu : ${href} — seuls les liens affiliés déclarés dans affiliateLinks.js sont rendus (guide ${slug})`)
  }
  for (const rule of rules) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rule.productSlug || '')) issues.push(`identifiant produit manquant ou invalide pour ${rule.program} (guide ${slug})`)
    const found = hrefs.filter(href => href === rule.href).length
    if (found !== rule.count) issues.push(`liens ${rule.program} : ${found} au lieu de ${rule.count} (guide ${slug})`)
  }
  if (hrefs.length > 0 && !disclosure) issues.push(`liens affiliés sans texte de divulgation propre en tête (guide ${slug})`)
  // Sans disclosureInHero, le gabarit affiche l'encadré générique et ce texte n'est jamais rendu.
  if (disclosure && content?.disclosureInHero !== true) issues.push(`texte de divulgation propre défini mais jamais affiché : disclosureInHero manquant (guide ${slug})`)
  const announced = announcedAffiliateCount(disclosure)
  if (announced !== null && announced !== hrefs.length) issues.push(`divulgation en tête : ${announced} lien(s) annoncé(s), ${hrefs.length} lien(s) dans le contenu (guide ${slug})`)
  return issues
}
