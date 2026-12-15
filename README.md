# DomoKlub

Site Nuxt 4 d’affiliation éditoriale sur la maison connectée (Home Assistant,
Zigbee, énergie), en ligne sur https://domoklub.fr. Éditeur et responsable de
publication : Gérald François. Les avis s’appuient sur le matériel qu’il
utilise chez lui ; les photos de fiches produits sont masquées tant que les
droits ne sont pas obtenus (`docs/editorial/ASSETS.md`).

## Démarrer localement

Prérequis : Node.js 24 et pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Vérifications (lancées aussi par GitHub Actions à chaque push)

```sh
pnpm check:offers     # offres datées et complètes
pnpm build
pnpm check:seo        # HTML SSR, métas, sitemap, liens affiliés déclarés
pnpm check:tracking   # clics affiliés et consentement (Playwright)
```

## Où sont les choses

- `apps/web/server/content/` : tout le contenu publié, en modules JS
  (`choiceGuides.js`, `installationGuides.js`, `experiencedProducts.js`,
  `amazonOffers.js`, `faqs.js`, assemblés par `launch.js`).
- `apps/web/server/utils/affiliateLinks.js` : registre des liens affiliés
  autorisés dans le texte des guides.
- `apps/web/public/guides/<slug>/` : captures et photos de chaque guide.
- `apps/web/app/` : pages, composants, données d’affichage.
- `tasks/todo.md` : **le seul plan de travail à jour.**
  Leçons apprises dans `tasks/lessons.md`.
- `docs/seo/audits/` : audits datés. `docs/archive/` : plans de lancement
  dépassés, gardés pour l’historique.
- `docs/deploy/DOKPLOY.md` : déploiement ; `docs/editorial/` : relecture et droits
  des visuels.

## Publier

Branche, PR, vérifications vertes, fusion dans `main` : Dokploy déploie
automatiquement. Aucun secret dans le dépôt ; les variables sont dans Dokploy
et listées dans `.env.example`. Les offres Amazon n’apparaissent que si
`AMAZON_PARTNER_TAG` est défini.
