# DomoKlub — tâches en cours

Remis à plat le 15 décembre 2026. L'historique détaillé (17 nov. → 15 déc.) est dans
[`archive/todo-2026-11-17-au-2026-12-15.md`](archive/todo-2026-11-17-au-2026-12-15.md),
les audits dans [`docs/seo/audits/`](../docs/seo/audits/).

## État au 15 décembre

- Site en ligne sur domoklub.fr (Dokploy, `www` → apex en 308, HTML compressé en Brotli).
- 43 URL dans le sitemap : 12 guides, 1 comparatif, 16 fiches produits, 6 thèmes.
- Search Console et GA4 (`G-HLR7Q9F5RZ`) branchés ; GA4 chargé après consentement, `affiliate_click` envoyé avec `merchant`, `link_location`, `product_slug`.
- Newsletter Resend opérationnelle.
- Offres : Domadoo, Amazon (identifiant via `AMAZON_PARTNER_TAG`), Shelly via Awin. Domadoo ne vend plus Philips Hue : les 3 fiches Hue passent par Amazon (15/12).
- Photos produits masquées (`showProductPhotos = false`) : visuels génériques en attendant photos personnelles ou kits officiels.

## Maintenant

- [ ] GA4 (interface, côté éditeur) : marquer `affiliate_click` comme événement clé ; créer les dimensions personnalisées `merchant`, `link_location`, `product_slug` (portée événement).
- [ ] Nouveau guide : volets roulants Zigbee dans Home Assistant (retour d'usage des 12 MINI-ZBRBS). Besoin des notes et photos de Gérald.
- [ ] Vérifier que l'ASIN B0F6CJ93GS correspond bien à la variante « G410 Select » achetée.

## Mesure mi-janvier (ne pas retoucher ces pages avant)

| Modifié le | Pages | Changement |
|---|---|---|
| 13/12 | suivre-consommation, interrupteur sans neutre, portée Zigbee, Dongle-PP10 | titres et descriptions |
| 14/12 | ZBDongle-P ; guide Green / Raspberry Pi / mini PC | titre + section P ou E ; retour Mac mini 2012 |
| 15/12 | zlinky-ou-shelly-pro-3em, camera-tapo, aqara-g410-select | titres et descriptions (PR #35, indexation demandée) |

- [ ] Mi-janvier : comparer clics, CTR et position de chaque lot à la période avant modification (données GSC jusqu'au 12/12 comme référence).
- [ ] Ensuite seulement : zha-ou-zigbee2mqtt (tableau + FAQ), le trio « home assistant green » (choisir la page principale), pages thèmes (Matter, Home Assistant) à enrichir.

## En attente d'un tiers ou d'un seuil

- [ ] Programme SONOFF (7 produits) et demandes de `docs/editorial/DEMANDES_VISUELS.md`, puis réactiver les photos produits.
- [ ] Après les premières ventes Amazon : identifiants Creators API pour images et liens via l'API.
- [ ] Renouveler le contrôle des offres avant le 27 avril 2027 (expiration le 27 mai, `pnpm check:offers`).
