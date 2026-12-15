# Audit SEO de DomoKlub

**9 décembre 2026 · Production · 85/100**

DomoKlub est un média francophone de domotique qui publie des guides Home Assistant, des comparatifs et des fiches avec affiliation. L’exploration a trouvé **54 URL HTML**, dont **41 indexables**. Toutes les URL du sitemap répondent en HTTP 200, déclarent leur propre canonique et fournissent leur contenu dans le HTML initial. Aucun blocage critique d’indexabilité détecté. L’indexation effective, les positions et le trafic restent à vérifier dans Search Console.

### Les cinq interventions les plus utiles

| Ordre | Observation | Première action |
|---|---|---|
| 1 | La rubrique Éclairage a pour seul lien entrant un lien sur elle-même. | La relier depuis le guide sur le neutre et une fiche de module. |
| 2 | La photo officielle NodOn répond en 200 mais sa fiche ne contient aucune balise image. | Rétablir cette photo dans le HTML public, avec sa légende. |
| 3 | Les onze avis notés affichent tous 5/5. Les conditions d’usage donnent plus d’information que la note seule. | Sur une première fiche, rapprocher la note des critères, de la durée et d’une observation vérifiable. |
| 4 | Le guide sur le suivi de consommation nomme ses sources sans lien externe dans son contenu. | Rendre cliquables les références Home Assistant, LiXee et Zigbee2MQTT près des passages concernés. |
| 5 | Les douze articles déclarent la même image de marque. | Choisir un guide pour lequel une capture originale explique concrètement une étape et la publier aussi dans ses métadonnées. |

### Calcul du score

Grille d’appréciation de cet audit, avec notes arrondies par catégorie. La note de performance est provisoire et repose sur l’accueil en laboratoire. Le score de citabilité apprécie la structure des contenus, sans mesure de leur reprise effective par un assistant.

| Catégorie | Poids | Note /100 | Motif déterminant |
|---|---:|---:|---|
| Technique | 25 % | 95 | Sitemap et directives cohérents, redirections vérifiées |
| Qualité du contenu | 25 % | 82 | Expérience attribuée et limites explicites, preuves originales inégales |
| SEO sur la page | 20 % | 90 | Titres et descriptions distincts, un thème isolé |
| Données structurées | 10 % | 84 | Graphes cohérents, image Article identique sur chaque sujet |
| Performance | 10 % | 85 | Affichage initial rapide sur les deux profils testés, données terrain indisponibles |
| Images | 5 % | 35 | Fichier produit utilisable, aucune image HTML sur les fiches publiques |
| Citabilité IA | 5 % | 82 | Réponses courtes et sources identifiables, traçabilité variable selon le passage |
| **Total pondéré** | **100 %** | **85** | |

## Exploration, indexabilité et sitemap

L’exploration a suivi les liens HTML internes et les entrées du sitemap, après lecture de robots.txt, avec une requête à la fois, une seconde de pause, un délai maximal de 30 secondes et trois redirections autorisées. La file s’est épuisée avant la limite de 500 URL. Le calcul de profondeur a ensuite été refait depuis l’accueil seul, en excluant le sitemap des chemins possibles. Les liens externes et les soumissions de formulaire sont hors de ce périmètre. [Robots](https://domoklub.fr/robots.txt) · [Sitemap](https://domoklub.fr/sitemap.xml)

- **41 URL distinctes dans le sitemap**, toutes en HTTPS, en français, avec une directive index,follow et une canonique identique à l’URL servie. Aucune URL indexable supplémentaire découverte. Le sitemap fournit notamment une date de modification pour le guide ZLinky/Shelly.
- **13 URL en noindex,follow**, toutes hors sitemap. Elles comprennent six pages utilitaires et sept variantes du comparateur avec paramètres. Les huit versions du comparateur partagent titre et description. Cette duplication porte exclusivement sur des URL exclues de l’index.
- **40 des 41 URL indexables accessibles depuis l’accueil**. Seize sont à un lien, vingt-trois à deux liens, en plus de l’accueil lui-même. Éclairage manque dans ce parcours, même si sa propre page renvoie bien au guide pertinent. [Rubrique Éclairage](https://domoklub.fr/themes/eclairage) · [Guide avec ou sans neutre](https://domoklub.fr/guides/interrupteur-zigbee-avec-ou-sans-neutre)
- **54 réponses 200** sur les URL découvertes. Les variantes testées en HTTP et en HTTPS avec www redirigent en 301 vers l’accueil canonique. Le chemin /guides/ redirige en 301 vers /guides. Une URL inventée répond en 404, y compris avec un en-tête demandant du HTML.
- HTTPS fonctionne sur les variantes testées. Les réponses HTML indexables présentent une compression gzip sur le parcours observé. Les en-têtes collectés ne contiennent ni HSTS, ni CSP, ni X-Content-Type-Options. Le durcissement des en-têtes relève de l’exploitation et présente une priorité SEO faible.

## Contenu, lisibilité et liens

Les **11 guides et le comparatif** présentent de 873 à 3 185 mots dans leur zone principale, avec une médiane de 1 177 mots, éléments de navigation éditoriale inclus. Les douze contiennent un tableau et une hiérarchie de sections. Sur 261 paragraphes HTML de ces pages, la longueur médiane est de 35 mots et le maximum de 110. Ces indicateurs décrivent le découpage du texte. Le vocabulaire technique reste le principal effort de lecture pour un débutant. Le guide ZLinky/Shelly facilite la décision en distinguant les usages et le matériel réellement utilisé par l’auteur. [Guide ZLinky ou Shelly Pro 3EM](https://domoklub.fr/guides/zlinky-ou-shelly-pro-3em)

Les **16 fiches produit** comptent entre 378 et 702 mots dans leur zone principale. Les onze fiches notées distinguent l’avis personnel, les caractéristiques documentées et les conditions d’usage. Le SONOFF MINI-ZBRBS bénéficie d’un retour portant sur douze modules installés. Sur la prise NOUS A7Z, le bon fonctionnement rapporté et la précision de la mesure de consommation sont deux critères distincts. Préciser le premier et documenter le second lorsqu’une mesure existe rendrait le 5/5 plus interprétable. Les 50 occurrences de liens portant les identifiants d’affiliation Amazon ou Domadoo ont toutes la relation sponsored. [SONOFF MINI-ZBRBS](https://domoklub.fr/produits/sonoff-mini-zbrbs) · [NOUS A7Z](https://domoklub.fr/produits/nous-a7z) · [Recommandations Google sur les avis](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews)

La signature de Gérald François, la page auteur/éditeur, la méthode et la politique d’affiliation sont accessibles. Les enrichissements les plus crédibles seraient des observations datées, des versions et des captures associées à des installations réelles. La rubrique Comparatifs présente un seul dossier sur 95 mots de contenu principal. Sa prochaine amélioration dépend de la disponibilité d’un deuxième dossier utile. Les pages courtes de service, comme l’inscription à la newsletter, répondent déjà à une intention précise. [À propos](https://domoklub.fr/a-propos) · [Méthodologie](https://domoklub.fr/methodologie) · [Comparatifs](https://domoklub.fr/comparatifs)

### Balises et contenu dupliqué

Sur les **41 pages indexables**, chaque page a un titre, une meta description et un H1 unique dans la page. Aucun doublon exact de titre, description ou texte principal entre ces pages. Aucun saut de niveau détecté parmi les titres H1 à H4 du contenu principal, ni cible manquante pour les liens locaux commençant par #. Certaines descriptions de rubrique sont très générales. Celle de la rubrique Énergie peut annoncer directement le suivi Linky dans Home Assistant si les contenus proposés continuent de couvrir cet usage. [Thème Énergie](https://domoklub.fr/themes/energie)

## Données structurées et images

Tous les blocs JSON-LD collectés se décodent. Les 54 pages identifient le site, l’organisation et la personne. Les douze articles déclarent Article, onze déclarent aussi FAQPage. Les 28 pages de détail ont un BreadcrumbList. Onze fiches comportent Product et Review avec la note personnelle de 5/5. Les cinq autres fiches n’émettent pas d’avis structuré. Le contrôle a porté sur la syntaxe, les types et la concordance des exemples avec le texte visible. L’éligibilité aux résultats enrichis reste à valider dans l’outil Google après modification.

Les **54 pages** utilisent la même image Open Graph et les **12 articles** la reprennent dans Article.image. Ce JPEG répond en 200 et pèse 85 149 octets. Les pages explorées ne contiennent aucune balise img dans leur HTML initial. Le navigateur confirme cette absence sur l’accueil après exécution JavaScript. Il n’y a donc aucune balise img à évaluer pour le texte alternatif, les dimensions ou le poids transféré. Le problème concret est l’absence d’illustration informative sur les pages de détail. Google recommande une image représentative du contenu pour Article. [Image de partage](https://domoklub.fr/og-default.jpg) · [Documentation Article](https://developers.google.com/search/docs/appearance/structured-data/article)

**La fiche NodOn permet une correction vérifiable immédiatement.** Le WebP officiel indiqué par le dépôt est accessible en production, au format image/webp et pour 20 940 octets. La fiche publique ne le référence pas dans une balise img et partage encore le JPEG générique. Le composant local de fiche prévoit déjà une figure avec légende. Vérifier la révision réellement servie et son rendu avant de modifier le composant. L’exploration établit l’écart, pas sa cause. Réserver les photos de modèles exacts et les captures éditoriales pertinentes aux métadonnées correspondantes. [Fiche NodOn](https://domoklub.fr/produits/nodon-sin-4-1-20) · [Photo publique](https://domoklub.fr/products/nodon-sin-4-1-20.webp)

## Performance et affichage mobile

Un chargement de l’accueil par profil, dans Chromium headless, sans limitation du réseau ou du processeur. Les deux profils ont un viewport adapté, un H1 visible et aucune largeur excédentaire détectée. Sur mobile, le bouton « Lire les guides » reste visible, mais le panneau de consentement recouvre la zone de l’action secondaire au premier affichage. Un essai avec un panneau plus compact permettrait de vérifier que les deux actions restent accessibles avant le choix du visiteur. [Capture mobile](screenshots/mobile-above-fold.png) · [Capture ordinateur](screenshots/desktop-above-fold.png)

| Profil | FCP | LCP | CLS observé | INP terrain |
|---|---:|---:|---:|---|
| Ordinateur, 1440 × 900 | 308 ms | 308 ms | 0 | Indisponible |
| Mobile émulé, 390 × 844 | 236 ms | 236 ms | 0 | Indisponible |

Le bundle JavaScript principal représente environ 197 Ko transférés et la feuille de style environ 35 Ko dans le relevé navigateur. L’accueil référence un script d’entrée servi par le site. L’impact de scripts tiers après consentement reste non quantifié. PageSpeed Insights a renvoyé HTTP 429 sur le quota de son API. Aucune conclusion sur les Core Web Vitals des visiteurs ne peut être tirée de ces deux chargements. En terrain, examiner au 75e percentile le LCP (objectif ≤ 2,5 s), l’INP (≤ 200 ms) et le CLS (≤ 0,1). [Relevé navigateur](screenshots/seo-browser-results.json) · [Définition des Web Vitals](https://web.dev/articles/vitals)

## Citabilité et recherche assistée par IA

**82/100 sur la grille éditoriale.** Les réponses en tête de guide, tableaux de décision, sources identifiées, dates et distinctions entre usage réel et documentation facilitent l’attribution d’un passage à son auteur. Le fichier llms.txt est accessible en HTTP 200. La principale lacune est vérifiable sur le guide du suivi de consommation : sa section Sources nomme LiXee, Zigbee2MQTT et Home Assistant, mais aucun lien externe n’apparaît dans le contenu principal. Relier la première affirmation sur les unités kW/kWh ou le mode TIC à la documentation concernée donnerait au lecteur un moyen direct de la contrôler. Le guide ZLinky/Shelly fournit déjà des références externes exploitables. [Guide du suivi de consommation](https://domoklub.fr/guides/suivre-consommation-electrique-home-assistant) · [Référence éditoriale](https://domoklub.fr/guides/zlinky-ou-shelly-pro-3em) · [llms.txt](https://domoklub.fr/llms.txt)

Les données privées de Search Console, les conversions affiliées, les liens entrants externes et une mesure d’audience réelle ne font pas partie des observations. Le [plan d’action](ACTION-PLAN.md) indique comment vérifier chaque correction en production.
