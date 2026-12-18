<script setup>
import { sections, topics, canonicalPath, publicRobots, safeJsonLd, breadcrumbJsonLd, defaultOgImage, useAbsoluteUrl } from '~/data/site.js'

definePageMeta({ layout: 'default' })

const route = useRoute()
const section = sections[String(route.params.section)]
if (!section) throw createError({ statusCode: 404, statusMessage: 'Rubrique introuvable' })
const slug = String(route.params.slug)
const { data: article, pending, error } = await useAsyncData(
  `article-${section.type}-${slug}`,
  () => $fetch('/api/public/article', { query: { type: section.type, slug } })
)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Article introuvable' })

const paragraphs = computed(() => article.value?.body?.split(/\n\s*\n/).filter(Boolean) || [])
// Libellés et cartes résolus depuis le catalogue : aucun lien interne ne s'affiche avec un slug brut.
const { data: catalog } = await useAsyncData('catalog-all', () => $fetch('/api/public/products'))
const { data: guideList } = await useAsyncData('articles-all', () => $fetch('/api/public/articles', { query: { pageSize: 50 } }))
const articlePath = articleSlug => { const item = guideList.value?.items?.find(entry => entry.slug === articleSlug); return `/${item?.section || 'guides'}/${articleSlug}` }
const relatedProducts = computed(() => (article.value?.relatedProducts || []).map(productSlug => catalog.value?.items?.find(item => item.slug === productSlug)).filter(Boolean))
// Offres vérifiées de la fiche citée par le tableau : mêmes liens que sur la fiche, aucun prix.
const offerProduct = computed(() => catalog.value?.items?.find(item => item.slug === article.value?.decisionTable?.offerProduct))
const { data: tableOffers } = await useAsyncData(`table-offers-${slug}`, () => article.value?.decisionTable?.offerProduct ? $fetch('/api/public/offers', { query: { slug: article.value.decisionTable.offerProduct } }).catch(() => ({ items: [] })) : Promise.resolve({ items: [] }))
// FAQ placée dans une section du guide (bloc « faq ») : pas de second bloc en fin d'article.
const faqInSections = computed(() => Boolean(article.value?.sections?.some(part => part.blocks?.some(block => block.type === 'faq'))))
// Formulaire newsletter si les inscriptions sont ouvertes (même état que NewsletterForm), sinon lien vers /newsletter.
const { data: newsletterStatus } = await useAsyncData('newsletter-status', () => $fetch('/api/newsletter/status'))
const articleLabel = relatedSlug => guideList.value?.items?.find(item => item.slug === relatedSlug)?.title || relatedSlug.replaceAll('-', ' ')
// Image de partage : celle du guide si elle est déclarée, sinon le visuel par défaut du site.
const absoluteUrl = useAbsoluteUrl()
const socialImage = computed(() => article.value?.ogImage || {
  src: defaultOgImage.path, width: defaultOgImage.width, height: defaultOgImage.height, alt: defaultOgImage.alt
})
const schemaImages = computed(() => [socialImage.value.src].map(absoluteUrl))
const approvedRobots = publicRobots()
useSeoMeta({
  title: computed(() => article.value ? (article.value.seoTitle || `${article.value.title} · DomoKlub`) : `${section.title} · DomoKlub`),
  description: computed(() => article.value?.excerpt || section.description),
  ogTitle: computed(() => article.value?.title || section.title),
  ogDescription: computed(() => article.value?.excerpt || section.description),
  ogType: 'article',
  ogImage: computed(() => absoluteUrl(socialImage.value.src)),
  ogImageWidth: computed(() => socialImage.value.width),
  ogImageHeight: computed(() => socialImage.value.height),
  ogImageAlt: computed(() => socialImage.value.alt),
  articlePublishedTime: computed(() => article.value?.publishedAt || undefined),
  articleModifiedTime: computed(() => article.value?.updatedAt || undefined),
  robots: computed(() => article.value?.editorialStatus === 'review' ? 'noindex,follow' : approvedRobots)
})
const canonicalUrl = canonicalPath(route.path)
const articleTopic = computed(() => topics.find(item => item.slug === article.value?.topic))
const topicLinkLabel = {
  'home-assistant': 'Tous les guides sur Home Assistant',
  zigbee: 'Tous les guides sur Zigbee',
  matter: 'Tous les guides sur Matter et Thread',
  securite: 'Tous les guides sur la sécurité',
  eclairage: 'Tous les guides sur l’éclairage connecté',
  energie: 'Tous les guides sur l’énergie et Linky'
}
// Seul guide avec des liens Shelly, dont les conditions demandent un contenu IA clairement identifié.
const aiDisclosureInHero = computed(() => article.value?.slug === 'zlinky-ou-shelly-pro-3em')
const authorUrl = canonicalPath('/a-propos')
const authorId = canonicalPath('/a-propos#gerald-francois')
const publisherId = canonicalPath('/#organization')
const articleSchema = computed(() => article.value?.editorialStatus === 'approved' && article.value?.publishedAt ? safeJsonLd({
  '@context': 'https://schema.org',
  '@graph': [{
  '@type': 'Article',
  headline: article.value.title,
  image: schemaImages.value,
  inLanguage: 'fr-FR',
  description: article.value.excerpt,
  mainEntityOfPage: canonicalUrl,
  datePublished: article.value.publishedAt,
  dateModified: article.value.updatedAt || article.value.publishedAt,
  author: {
    '@type': 'Person', '@id': authorId, name: 'Gérald François', url: authorUrl,
    jobTitle: 'Éditeur de DomoKlub',
    description: "Gérald François documente la domotique qu'il installe chez lui : compteur Linky en mode historique, volets roulants, éclairage, capteurs, prises connectées et caméra Tapo, avec le suivi de consommation dans Home Assistant. Il publie ses relevés réels et signale ce qu'il n'a pas testé."
  },
  publisher: { '@id': publisherId }
  }, ...(article.value.faq?.length ? [{ '@type': 'FAQPage', mainEntity: article.value.faq.map(entry => ({ '@type': 'Question', name: entry.q, acceptedAnswer: { '@type': 'Answer', text: entry.a } })) }] : []), breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: section.title, path: `/${route.params.section}` }, { name: article.value.title, path: route.path }], absoluteUrl)]
}) : null)
useHead(() => ({ link: [{ rel: 'canonical', href: canonicalUrl }], script: articleSchema.value ? [{ type: 'application/ld+json', innerHTML: articleSchema.value }] : [] }))
</script>

<template>
  <div>
    <header class="page-hero"><div class="container"><nav class="breadcrumbs" aria-label="Fil d’Ariane"><NuxtLink to="/">Accueil</NuxtLink><span class="separator">/</span><NuxtLink :to="`/${route.params.section}`">{{ section.title }}</NuxtLink><span class="separator">/</span><span aria-current="page">{{ article?.title || 'Article' }}</span></nav><span class="eyebrow">{{ section.eyebrow }}</span><h1>{{ article?.title || 'Article' }}</h1><p>{{ article?.excerpt }}</p><p v-if="article?.disclosureInHero" class="affiliate-disclosure"><template v-if="article.heroDisclosure">{{ article.heroDisclosure }}</template><template v-else>Aucun lien affilié dans ce guide. La fiche DomoKlub vers laquelle il renvoie en contient : un achat depuis cette fiche peut rémunérer DomoKlub, sans surcoût pour vous.</template> <NuxtLink to="/affiliation">Politique d’affiliation</NuxtLink>.</p><AiDisclosure v-if="aiDisclosureInHero" class="affiliate-disclosure" /></div></header>
    <div class="container page-body detail-layout">
      <div v-if="pending" role="status">Chargement de l’article…</div>
      <div v-else-if="error" class="notice" role="alert">Cet article est temporairement indisponible.</div>
      <article v-else-if="article" class="article-content">
        <div v-if="article.editorialStatus === 'review'" class="notice">Brouillon éditorial en prévisualisation. Il doit être relu et approuvé avant l’ouverture à l’indexation.</div>
        <div v-else-if="!article.disclosureInHero" class="notice">Ce guide contient des liens vers des fiches qui proposent des liens affiliés. Un achat après un clic peut rémunérer DomoKlub. <NuxtLink to="/affiliation">Notre politique d’affiliation</NuxtLink>. Les faits techniques sont sourcés en bas de page.</div>
        <div class="article-meta"><span>Par <NuxtLink to="/a-propos">Gérald François</NuxtLink></span><span v-if="article.publishedAt">Publié le {{ new Date(article.publishedAt).toLocaleDateString('fr-FR') }}</span><span v-if="article.updatedAt">Vérifié le {{ new Date(article.updatedAt).toLocaleDateString('fr-FR') }}</span><span v-if="article.editorialStatus === 'review'">À valider</span></div>
        <p v-if="article.intro" class="lead"><RichText :parts="article.intro" /></p>
        <div v-if="article.editorialNote?.length" class="notice editorial-note"><RichText :parts="article.editorialNote" /></div>
        <section v-if="article.decisionTable?.rows?.length" class="decision-summary" aria-labelledby="decision-heading">
          <h2 id="decision-heading">{{ article.decisionTable.title }}</h2>
          <p v-if="article.decisionTable.columns.length > 2" class="mb-2 text-xs text-slate-300 sm:hidden">Faites défiler le tableau vers la droite pour voir les {{ article.decisionTable.columns.length }} colonnes.</p>
          <div class="comparison-scroll" tabindex="0" role="region" aria-labelledby="decision-heading">
            <table class="comparison-table decision-table" :style="{ '--column-count': article.decisionTable.columns.length }">
              <thead><tr><th v-for="column in article.decisionTable.columns" :key="column" scope="col">{{ column }}</th></tr></thead>
              <tbody>
                <tr v-for="(row, rowIndex) in article.decisionTable.rows" :key="rowIndex">
                  <td v-for="(cell, cellIndex) in row" :key="cellIndex">
                    <template v-if="cell?.to">{{ cell.prefix ? cell.prefix + ' ' : '' }}<NuxtLink :to="cell.to">{{ cell.text }}</NuxtLink></template>
                    <template v-else>{{ cell }}</template>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="table-source">Repères tirés des documentations citées en fin de guide. Compatibilité à vérifier pour votre modèle précis.</p>
          <p v-if="article.decisionTable.note?.length" class="mt-4 leading-relaxed"><RichText :parts="article.decisionTable.note" /></p>
          <div v-if="offerProduct && tableOffers?.items?.length" class="table-offers">
            <p><strong>Vous partez sur le {{ offerProduct.name }} ?</strong> Liens affiliés : un achat après un clic peut rémunérer DomoKlub, sans surcoût pour vous. Prix et disponibilité à confirmer chez le marchand.</p>
            <div class="table-offer-actions">
              <a v-for="(offer, offerIndex) in tableOffers.items" :key="offer.url" :class="['button', offerIndex ? 'button-outline' : 'button-primary']" :href="offer.url" target="_blank" rel="sponsored noopener noreferrer" :data-product-slug="offerProduct.slug">Voir le {{ offerProduct.name }} chez {{ offer.merchantName }} <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </section>
        <nav v-if="article.sections?.length" class="article-toc" aria-label="Sommaire"><strong>Dans ce guide</strong><ol><li v-for="part in article.sections" :key="part.id"><a :href="`#${part.id}`">{{ part.title }}</a></li></ol></nav>
        <div v-if="article.sections?.length" class="prose"><section v-for="part in article.sections" :id="part.id" :key="part.id" class="article-part"><h2>{{ part.title }}</h2><template v-if="part.blocks?.length"><template v-for="(block, blockIndex) in part.blocks" :key="blockIndex"><p v-if="block.type === 'p'"><RichText :parts="block.parts" /></p><h3 v-else-if="block.type === 'h3'">{{ block.text }}</h3><ul v-else-if="block.type === 'ul'"><li v-for="(item, index) in block.items" :key="index"><RichText :parts="item" /></li></ul><ol v-else-if="block.type === 'ol'"><li v-for="(item, index) in block.items" :key="index"><RichText :parts="item" /></li></ol><div v-else-if="block.type === 'table'" class="comparison-scroll"><table class="comparison-table"><thead><tr><th v-for="column in block.columns" :key="column" scope="col">{{ column }}</th></tr></thead><tbody><tr v-for="(row, rowIndex) in block.rows" :key="rowIndex"><td v-for="(cell, cellIndex) in row" :key="cellIndex"><RichText :parts="cell" /></td></tr></tbody></table></div><figure v-else-if="block.type === 'figure'" class="article-figure"><img :src="block.src" :alt="block.alt" :width="block.width" :height="block.height" :style="{ maxWidth: `min(100%, ${Math.round(900 * block.width / block.height)}px)` }" loading="lazy" decoding="async"><figcaption><RichText :parts="block.caption" /></figcaption></figure><pre v-else-if="block.type === 'code'"><code>{{ block.text }}</code></pre><div v-else-if="block.type === 'faq'" class="faq-inline"><div v-for="(entry, index) in article.faq" :key="index" class="faq-item"><h3>{{ entry.q }}</h3><p>{{ entry.a }}</p></div></div></template></template><template v-else><p v-for="(paragraph, index) in part.paragraphs" :key="index">{{ paragraph }}</p><ul v-if="part.bullets?.length"><li v-for="(point, index) in part.bullets" :key="index">{{ point }}</li></ul></template>
          <ul v-if="part.sources?.length" aria-label="Documentation de cette section"><li v-for="source in part.sources" :key="source.url"><a :href="source.url">{{ source.label }}</a></li></ul>
        </section></div>
        <div v-else class="prose"><p v-for="(paragraph, index) in paragraphs" :key="index" class="body-block">{{ paragraph }}</p></div>
        <section v-if="article.faq?.length && !faqInSections" class="related-block faq-block" aria-labelledby="faq-heading"><h2 id="faq-heading">Questions fréquentes</h2><div v-for="(entry, index) in article.faq" :key="index" class="faq-item"><h3>{{ entry.q }}</h3><p>{{ entry.a }}</p></div></section>
        <section v-if="relatedProducts.length" class="related-block" aria-labelledby="related-products"><h2 id="related-products">Produits à examiner</h2><p>Chaque fiche précise si elle repose sur un retour d’usage ou sur la documentation, avec ses limites et un lien marchand vérifié.</p><div class="product-grid related-product-grid"><ProductCard v-for="product in relatedProducts" :key="product.slug" :product="product" /></div></section>
        <section v-if="article.relatedArticles?.length" class="related-block" aria-labelledby="related-articles"><h2 id="related-articles">Continuer la lecture</h2><div class="related-links"><NuxtLink v-for="relatedSlug in article.relatedArticles" :key="relatedSlug" :to="articlePath(relatedSlug)">{{ articleLabel(relatedSlug) }} <span aria-hidden="true">↗</span></NuxtLink></div></section>
        <p v-if="article.finalNote?.length" class="final-note"><RichText :parts="article.finalNote" /></p>
        <section v-if="article.sources?.length" class="sources-block" aria-labelledby="sources-heading"><h2 id="sources-heading">Sources consultées</h2><p>{{ article.sourcesNote || 'Les faits techniques viennent de ces documentations. Leur contenu peut évoluer.' }}</p><ul><li v-for="source in article.sources" :key="source.url"><a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.label || source.url }}</a><template v-if="source.note"> : {{ source.note }}</template></li></ul><p v-if="article.closingNote?.length"><RichText :parts="article.closingNote" /></p></section>
        <AiDisclosure v-if="!aiDisclosureInHero" />
        <section class="related-block" aria-labelledby="newsletter-inline"><h2 id="newsletter-inline">Recevoir les prochains guides</h2><p>Un ou deux e-mails par mois avec les nouveaux guides et retours d’usage.</p><NewsletterForm v-if="newsletterStatus?.enabled" compact /><p v-else><NuxtLink to="/newsletter" class="text-link">S’inscrire à la newsletter</NuxtLink></p></section>
      </article>
      <aside v-if="article" class="detail-aside"><h2>À propos de cet article</h2><NuxtLink v-if="articleTopic" :to="`/themes/${articleTopic.slug}`">{{ topicLinkLabel[articleTopic.slug] || `Tous les guides ${articleTopic.name}` }}</NuxtLink><NuxtLink to="/methodologie">Comment nous travaillons</NuxtLink><NuxtLink to="/affiliation">Liens affiliés et indépendance</NuxtLink><NuxtLink :to="`/${route.params.section}`">Retour aux {{ section.title.toLowerCase() }}</NuxtLink></aside>
    </div>
  </div>
</template>
