import { getArticles, getProducts } from '../utils/content.js'
import { topics } from '../../app/data/site.js'
import { affiliatePrograms } from '../../app/data/affiliatePrograms.js'

// Sommaire Markdown du site pour les assistants IA (proposition llms.txt), généré depuis les contenus publiés.
export default defineEventHandler(async event => {
  const config = useRuntimeConfig()
  setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  const url = path => new URL(path, config.public.siteUrl).toString()
  const [articles, products] = await Promise.all([getArticles({ pageSize: 100 }), getProducts({ pageSize: 100 })])
  const line = (title, path, text) => `- [${title}](${url(path)})${text ? ` : ${text}` : ''}`
  const guides = articles.items.filter(item => item.type === 'guide')
  const comparisons = articles.items.filter(item => item.type === 'comparison')
  const tutorials = articles.items.filter(item => item.type === 'tutorial')
  const tests = articles.items.filter(item => item.type === 'test')
  const activeTopics = topics.filter(topic => articles.items.some(item => item.topic === topic.slug))
  const lines = [
    '# DomoKlub',
    '',
    '> Média français sur la maison connectée : Home Assistant, Zigbee et Matter. Guides sourcés, avis d’usage personnels de l’éditeur (Gérald François) et fiches produits avec liens affiliés signalés.',
    '',
    '## Thèmes',
    ...activeTopics.map(topic => line(topic.name, `/themes/${topic.slug}`, topic.seoDescription || topic.description)),
    '',
    '## Guides',
    ...guides.map(item => line(item.title, `/${item.section}/${item.slug}`, item.excerpt)),
    ''
  ]
  if (comparisons.length) lines.push('## Comparatifs', ...comparisons.map(item => line(item.title, `/${item.section}/${item.slug}`, item.excerpt)), '')
  if (tutorials.length) lines.push('## Tutoriels', ...tutorials.map(item => line(item.title, `/${item.section}/${item.slug}`, item.excerpt)), '')
  if (tests.length) lines.push('## Tests', ...tests.map(item => line(item.title, `/${item.section}/${item.slug}`, item.excerpt)), '')
  lines.push(
    '## Produits',
    ...products.items.map(item => line(item.name, `/produits/${item.slug}`, item.summary)),
    '',
    '## À propos',
    line('Méthodologie', '/methodologie', 'niveaux de preuve, usage de l’IA et règles de publication'),
    line('Affiliation', '/affiliation', `programmes (${affiliatePrograms}) et indépendance éditoriale`),
    line('À propos', '/a-propos', 'l’éditeur et son installation'),
    line('Newsletter', '/newsletter', 'nouveaux guides et retours d’usage, un ou deux e-mails par mois'),
    ''
  )
  return lines.join('\n')
})
