// Anciennes URLs de fiches renommées : redirection permanente vers la nouvelle adresse.
const moved = {
  // 18/12/2026 : l'ampoule de l'éditeur est une Hue White, pas une White and Color.
  '/produits/philips-hue-white-color-e27': '/produits/philips-hue-white-e27'
}

export default defineEventHandler(event => {
  const url = getRequestURL(event)
  const destination = moved[url.pathname.replace(/\/+$/, '')]
  if (destination) return sendRedirect(event, destination + url.search, 301)
})
