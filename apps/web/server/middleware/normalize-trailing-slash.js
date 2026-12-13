export default defineEventHandler(event => {
  // En dev, Vite redirige /guides/<slug> vers /guides/<slug>/ quand un dossier public du même nom existe : boucle infinie.
  if (import.meta.dev) return
  if (event.node.req.method !== 'GET' && event.node.req.method !== 'HEAD') return

  const url = getRequestURL(event)
  if (url.pathname.length <= 1 || !url.pathname.endsWith('/')) return

  const destination = url.pathname.replace(/\/+$/, '') + url.search
  if (destination.startsWith('//')) return
  return sendRedirect(event, destination, 301)
})
