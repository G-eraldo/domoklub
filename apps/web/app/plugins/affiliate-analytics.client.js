// Mesure des clics vers les marchands (liens rel="sponsored"), uniquement après
// consentement. Un clic = un événement GA4 `affiliate_click`. Les URL marchandes
// et les identifiants partenaires ne sont jamais envoyés à Google.
import { readStoredConsent, useAnalyticsConsent, STORAGE_KEY, clearAnalyticsCookies } from '~/composables/useAnalyticsConsent.js'

const MERCHANTS = { 'amazon.fr': 'amazon', 'link.amazon': 'amazon', 'domadoo.fr': 'domadoo' }
const AWIN_MERCHANTS = { 121790: 'shelly' }

function merchantOf(href) {
  try {
    const url = new URL(href)
    const host = url.hostname.replace(/^www\./, '')
    // Réseau Awin : le marchand se lit dans awinmid (seul le nom du marchand est envoyé).
    if (host === 'awin1.com') return AWIN_MERCHANTS[url.searchParams.get('awinmid')] || 'awin'
    return MERCHANTS[host] || host
  } catch { return 'inconnu' }
}

function locationOf(link) {
  if (link.classList.contains('hero-affiliate-button')) return 'en_tete_fiche'
  if (link.closest('.offer-card')) return 'liste_offres'
  if (link.closest('.table-offers')) return 'tableau_guide'
  if (link.closest('.prose') || link.closest('.lead')) return 'texte_guide'
  return 'autre'
}

// Seuls des chemins de routes connues partent chez Google : forme des routes du site (1 à 3 segments en minuscules,
// chiffres et tirets) ET page rendue sans erreur (un slug inconnu donne une 404). Sinon : /404, titre générique.
const SAFE_PATH = /^\/(?:[a-z0-9-]{1,80}(?:\/[a-z0-9-]{1,80}){0,2})?$/
const GENERIC_PATH = '/404'
let pageError = null
const currentPath = () => (!pageError?.value && SAFE_PATH.test(location.pathname)) ? location.pathname : null
// Ni paramètres ni ancre ; référent externe réduit à son origine, interne à un chemin éditorial.
const cleanUrl = url => { try { const u = new URL(url); return u.origin === location.origin ? u.origin + (SAFE_PATH.test(u.pathname) ? u.pathname : GENERIC_PATH) : u.origin } catch { return '' } }

// Page vue en cours (déjà nettoyée) : reprise par affiliate_click et comme référent de la navigation suivante.
let currentLocation = ''
let currentReferrer = ''

function sendPageView(referrer) {
  const path = currentPath()
  currentLocation = location.origin + (path ?? GENERIC_PATH)
  currentReferrer = cleanUrl(referrer)
  window.gtag('event', 'page_view', { page_location: currentLocation, page_referrer: currentReferrer, page_title: path ? document.title : 'Page introuvable' })
}

function loadGa4(id) {
  if (window.__domoklubGaLoaded) return
  window.__domoklubGaLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() { window.dataLayer.push(arguments) }
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  window.gtag('js', new Date())
  // send_page_view: false + page_view manuel : aucune page vue automatique avec l’URL brute.
  window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false, send_page_view: false, page_location: location.origin + (currentPath() ?? GENERIC_PATH), page_referrer: cleanUrl(document.referrer) })
  sendPageView(document.referrer)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

export default defineNuxtPlugin(nuxtApp => {
  const { enabled, choice, bannerOpen } = useAnalyticsConsent()
  if (!enabled) return
  const id = useRuntimeConfig().public.ga4Id
  pageError = useError()
  // Coupe la collecte d’abord, puis nettoie et recharge (seul moyen de décharger gtag.js).
  const cut = () => {
    if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: 'denied' })
    clearAnalyticsCookies()
    if (window.__domoklubGaLoaded) location.reload()
  }
  // Accord relu au moment d’envoyer : expiré, effacé ou refusé (ici ou ailleurs) => on coupe, rien ne part.
  const granted = () => {
    const value = readStoredConsent()
    if (value === true && choice.value === true) return true
    if (choice.value === true || window.__domoklubGaLoaded) { choice.value = value; bannerOpen.value = value === null; cut() }
    return false
  }
  choice.value = readStoredConsent()
  bannerOpen.value = choice.value === null
  if (choice.value === true) loadGa4(id)
  watch(choice, value => { if (value === true) loadGa4(id) })
  // Navigation interne : page vue propre, référent = page précédente sans paramètres.
  let pendingReferrer = null
  useRouter().afterEach((to, from) => { if (from.matched.length && to.path !== from.path) pendingReferrer = currentLocation })
  // Après l’affichage de la nouvelle page (titre à jour), jamais pendant la transition.
  nuxtApp.hook('page:finish', () => {
    const referrer = pendingReferrer
    pendingReferrer = null
    if (referrer && window.__domoklubGaLoaded && choice.value === true) setTimeout(() => { if (granted()) sendPageView(referrer) }, 0)
  })
  // Choix fait dans un autre onglet : on l’applique ici aussi (retrait = arrêt de la mesure).
  // key === null : localStorage.clear() dans un autre onglet. Relecture seule, jamais de réécriture : pas de boucle.
  window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    const value = readStoredConsent()
    if (value === true) { if (choice.value !== true) { choice.value = true; bannerOpen.value = false } return }
    if (choice.value === value && !window.__domoklubGaLoaded) return
    choice.value = value
    bannerOpen.value = value === null
    cut()
  })

  // Un seul écouteur délégué pour tout le site (garde contre un double enregistrement).
  if (window.__domoklubAffiliateListener) return
  window.__domoklubAffiliateListener = true
  const track = event => {
    if (event.type === 'auxclick' && event.button !== 1) return // clic molette = ouverture dans un onglet
    const link = event.target instanceof Element ? event.target.closest('a[rel~="sponsored"]') : null
    if (!link || choice.value !== true || typeof window.gtag !== 'function' || !granted()) return
    const path = currentPath()
    const product = path?.match(/^\/produits\/([a-z0-9-]+)$/)?.[1] || link.dataset.productSlug
    window.gtag('event', 'affiliate_click', {
      merchant: merchantOf(link.href),
      link_location: locationOf(link),
      page_path: path ?? GENERIC_PATH,
      page_location: location.origin + (path ?? GENERIC_PATH),
      page_referrer: currentReferrer,
      ...(product && /^[a-z0-9-]{1,80}$/.test(product) ? { product_slug: product } : {}),
      transport_type: 'beacon'
    })
  }
  document.addEventListener('click', track, { capture: true })
  document.addEventListener('auxclick', track, { capture: true })
})
