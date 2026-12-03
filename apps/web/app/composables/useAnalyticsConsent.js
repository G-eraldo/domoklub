// Consentement à la mesure d'audience (GA4). Le choix est gardé dans le navigateur
// (localStorage, pas de cookie) et redemandé après 6 mois. Sans identifiant GA4
// configuré, rien n'est demandé ni chargé.
export const STORAGE_KEY = 'domoklub-consent'
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000

export function readStoredConsent() {
  if (!import.meta.client) return null
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    // Horodatage obligatoire : nombre fini, ni futur, ni plus vieux que 6 mois. Sinon, choix à refaire.
    const at = saved?.at
    if (!saved || typeof saved.analytics !== 'boolean' || typeof at !== 'number' || !Number.isFinite(at) || at > Date.now() || Date.now() - at > MAX_AGE_MS) return null
    return saved.analytics
  } catch { return null }
}

export function clearAnalyticsCookies() {
  // Retrait du consentement : supprime les cookies _ga* posés par GA4 sur le domaine.
  const host = location.hostname
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`]
  for (const entry of document.cookie.split(';')) {
    const name = entry.split('=')[0].trim()
    if (!name.startsWith('_ga')) continue
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`
  }
}

export function useAnalyticsConsent() {
  const config = useRuntimeConfig()
  const enabled = Boolean(config.public.ga4Id)
  // null = pas encore de choix ; true / false = choix enregistré.
  const choice = useState('analytics-consent', () => null)
  const bannerOpen = useState('analytics-consent-banner', () => false)

  function save(analytics) {
    choice.value = analytics
    bannerOpen.value = false
    if (!analytics) {
      // Collecte coupée tout de suite, et ancien accord effacé AVANT d’écrire le refus :
      // si l’écriture échoue (stockage plein), aucun accord ne peut revenir au rechargement.
      if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: 'denied' })
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* rien à effacer */ }
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics, at: Date.now() })) } catch { /* stockage indisponible : choix valable pour la page */ }
    if (!analytics) {
      clearAnalyticsCookies()
      // Un script GA déjà chargé ne se décharge pas : on recharge pour repartir sans lui.
      if (window.__domoklubGaLoaded) location.reload()
    }
  }

  return { enabled, choice, bannerOpen, accept: () => save(true), refuse: () => save(false), reopen: () => { bannerOpen.value = true } }
}
