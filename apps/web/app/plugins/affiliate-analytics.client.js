// Mesure des clics vers les marchands (liens rel="sponsored"), uniquement après
// consentement. Un clic = un événement GA4 `affiliate_click`. Les URL marchandes
// ne sont ni lues en entier ni modifiées : seul le domaine du marchand est envoyé.
import { readStoredConsent, useAnalyticsConsent, STORAGE_KEY, clearAnalyticsCookies } from '~/composables/useAnalyticsConsent.js'

const MERCHANTS = { 'amazon.fr': 'amazon', 'domadoo.fr': 'domadoo' }

function merchantOf(href) {
  try {
    const host = new URL(href).hostname.replace(/^www\./, '')
    return MERCHANTS[host] || host
  } catch { return 'inconnu' }
}

function locationOf(link) {
  if (link.classList.contains('hero-affiliate-button')) return 'en_tete_fiche'
  if (link.closest('.offer-card')) return 'liste_offres'
  return 'autre'
}

// GA4 envoie sinon l’URL complète et le référent (paramètres, ancres) : on n’envoie que l’origine et le chemin.
const cleanUrl = url => { try { const u = new URL(url); return u.origin === location.origin ? u.origin + u.pathname : u.origin } catch { return '' } }

// Référent de la page vue en cours, repris par affiliate_click (sinon GA4 garde celui du premier chargement).
let currentReferrer = ''

function sendPageView(referrer) {
  currentReferrer = cleanUrl(referrer)
  window.gtag('event', 'page_view', { page_location: location.origin + location.pathname, page_referrer: currentReferrer, page_title: document.title })
}

function loadGa4(id) {
  if (window.__domoklubGaLoaded) return
  window.__domoklubGaLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() { window.dataLayer.push(arguments) }
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  window.gtag('js', new Date())
  // send_page_view: false + page_view manuel : aucune page vue automatique avec l’URL brute.
  window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false, send_page_view: false, page_location: location.origin + location.pathname, page_referrer: cleanUrl(document.referrer) })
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
  choice.value = readStoredConsent()
  bannerOpen.value = choice.value === null
  if (choice.value === true) loadGa4(id)
  watch(choice, value => { if (value === true) loadGa4(id) })
  // Navigation interne : page vue propre, référent = page précédente sans paramètres.
  let pendingReferrer = null
  useRouter().afterEach((to, from) => { if (from.matched.length && to.path !== from.path) pendingReferrer = location.origin + from.path })
  // Après l’affichage de la nouvelle page (titre à jour), jamais pendant la transition.
  nuxtApp.hook('page:finish', () => {
    const referrer = pendingReferrer
    pendingReferrer = null
    if (referrer && window.__domoklubGaLoaded && choice.value === true) setTimeout(() => sendPageView(referrer), 0)
  })
  // Choix fait dans un autre onglet : on l’applique ici aussi (retrait = arrêt de la mesure).
  window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY) return
    const value = readStoredConsent()
    if (value === choice.value) return
    choice.value = value
    bannerOpen.value = value === null
    // Refus ou accord effacé ailleurs : la mesure s’arrête aussi ici.
    if (value !== true) { clearAnalyticsCookies(); if (window.__domoklubGaLoaded) location.reload() }
  })

  // Un seul écouteur délégué pour tout le site (garde contre un double enregistrement).
  if (window.__domoklubAffiliateListener) return
  window.__domoklubAffiliateListener = true
  const track = event => {
    if (event.type === 'auxclick' && event.button !== 1) return // clic molette = ouverture dans un onglet
    const link = event.target instanceof Element ? event.target.closest('a[rel~="sponsored"]') : null
    if (!link || choice.value !== true || typeof window.gtag !== 'function') return
    const product = location.pathname.match(/^\/produits\/([a-z0-9-]+)/)?.[1]
    window.gtag('event', 'affiliate_click', {
      merchant: merchantOf(link.href),
      link_location: locationOf(link),
      page_path: location.pathname,
      page_location: location.origin + location.pathname,
      page_referrer: currentReferrer,
      ...(product ? { product_slug: product } : {}),
      transport_type: 'beacon'
    })
  }
  document.addEventListener('click', track, { capture: true })
  document.addEventListener('auxclick', track, { capture: true })
})
