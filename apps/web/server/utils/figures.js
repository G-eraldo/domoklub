// Règles des illustrations de guide, partagées par le rendu (content.js) et par check:seo.
// Un fichier du dépôt uniquement, avec ses dimensions réelles : une figure invalide ne doit
// pas disparaître en silence du rendu, elle doit être signalée par `auditFigures`.
// Formats volontairement limités à ceux dont check-seo sait lire les dimensions (PNG, WebP).
export const figureSrcPattern = /^\/guides\/[a-z0-9-]+\/[a-z0-9._-]+\.(?:webp|png)$/
export const figureAltMin = 20
// Budget d'alt : content.js tronque à cette longueur, l'audit refuse au-delà.
export const figureAltMax = 300
// Budget de légende : content.js tronque à cette longueur, l'audit refuse au-delà pour que
// jamais une légende ne soit coupée en silence à l'affichage.
export const figureCaptionMax = 600

export function isLocalFigureSrc(src) {
  return typeof src === 'string' && figureSrcPattern.test(src)
}

function figureIssue(slug, index, reason) {
  return `illustration ${index + 1} (guide ${slug}) : ${reason}`
}

// Contrôle du contenu source : chaque bloc figure doit être publiable tel quel.
export function auditFigures(slug, content) {
  const issues = []
  const sections = Array.isArray(content?.sections) ? content.sections : []
  let index = 0
  for (const section of sections) {
    const blocks = Array.isArray(section?.blocks) ? section.blocks : []
    for (const block of blocks) {
      if (block?.type !== 'figure') continue
      const position = index++
      const src = typeof block.src === 'string' ? block.src : ''
      const alt = typeof block.alt === 'string' ? block.alt.trim() : ''
      const caption = block.caption
      const captionText = Array.isArray(caption)
        ? caption.map(part => (typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : '')).join('')
        : typeof caption === 'string' ? caption : ''
      const width = Number(block.width)
      const height = Number(block.height)
      if (!isLocalFigureSrc(src)) issues.push(figureIssue(slug, position, `chemin local attendu sous /guides/${slug}/, reçu « ${src} »`))
      // Le fichier doit être dans le dossier du guide : un visuel emprunté à un autre guide est refusé.
      else if (!src.startsWith(`/guides/${slug}/`)) issues.push(figureIssue(slug, position, `illustration hors du dossier du guide : ${src}`))
      if (alt.length < figureAltMin) issues.push(figureIssue(slug, position, `alt de ${alt.length} caractères, ${figureAltMin} minimum`))
      if (alt.length > figureAltMax) issues.push(figureIssue(slug, position, `alt de ${alt.length} caractères, ${figureAltMax} maximum (il serait tronqué à l’affichage)`))
      if (!captionText.trim()) issues.push(figureIssue(slug, position, 'légende absente'))
      if (captionText.length > figureCaptionMax) issues.push(figureIssue(slug, position, `légende de ${captionText.length} caractères, ${figureCaptionMax} maximum (elle serait tronquée à l’affichage)`))
      if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || width > 4000 || height > 4000) {
        issues.push(figureIssue(slug, position, `dimensions invalides (${block.width} × ${block.height})`))
      }
    }
  }
  return issues
}
