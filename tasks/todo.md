# DomoKlub — tâches en cours

Remis à plat le 15 décembre 2026. L'historique détaillé (17 nov. → 15 déc.) est dans
[`archive/todo-2026-11-17-au-2026-12-15.md`](archive/todo-2026-11-17-au-2026-12-15.md),
les audits dans [`docs/seo/audits/`](../docs/seo/audits/).

## État au 15 décembre

- Site en ligne sur domoklub.fr (Dokploy, `www` → apex en 308, HTML compressé en Brotli).
- 44 URL dans le sitemap : 13 guides, 1 comparatif, 16 fiches produits, 6 thèmes (compté le 15/12 après le guide volets).
- Search Console et GA4 (`G-HLR7Q9F5RZ`) branchés ; GA4 chargé après consentement, `affiliate_click` envoyé avec `merchant`, `link_location`, `product_slug`.
- Newsletter Resend opérationnelle.
- Offres : Domadoo, Amazon (identifiant via `AMAZON_PARTNER_TAG`), Shelly via Awin. Domadoo ne vend plus Philips Hue : les 3 fiches Hue passent par Amazon (15/12).
- Photos produits masquées (`showProductPhotos = false`) : visuels génériques en attendant photos personnelles ou kits officiels.

## Maintenant

- [x] GA4 : `affiliate_click` événement clé + dimensions Marchand, Emplacement du lien, Produit (portée événement), vérifié le 15/12. Premier clic marchand pas encore reçu.
- [x] Guide publié : `/guides/volets-roulants-zigbee-home-assistant` (15/12), deux captures Zigbee2MQTT de Gérald ; fiche MINI-ZBRBS corrigée (souci du mode pulse). Fin décembre : confirmer qu'aucun volet ne repasse « indisponible », sinon mettre le guide à jour.
  - Notes de Gérald (15/12) : depuis juillet 2026 ; moteurs d'origine, marque inconnue ; modules dans une boîte à côté du coffre, câblés par lui sans souci ; inters muraux à position fixe tous conservés ; étalonnage Z2M facile et fiable ; pilotage HomeKit/Siri via HomeKit Bridge ; scène « tout ouvrir / tout fermer ».
  - Souci : 2 volets sur 12 (Petite fenêtre, Chambre) réagissent mal à l'inter, passent indisponibles, à réappairer parfois. Ce sont les 2 seuls en `external_trigger_mode: pulse` (les 10 autres en `edge`). Hypothèse : `pulse` attend un poussoir. 15/12 : les 2 passés en `edge` par Gérald, les volets répondent nettement mieux. À confirmer sur quelques jours (plus de passage « indisponible » ?).
  - Photos : pas celles des avis Amazon (droits). Attendre des photos personnelles (module en place, réglage Z2M, carte réseau).
  - Mettre à jour la fiche MINI-ZBRBS (« aucun problème ») une fois le test fait.
- [x] ASIN G410 : la commande de Gérald est B0F6CJF9M9 (« G410 » gris), et non B0F6CJ93GS ; lien Amazon corrigé (branche `fix/g410-asin-and-notes`).
- [x] G410 : Aqara Home indique « G410 » ; la page officielle Aqara liste les modèles CH-C09D / CH-C09E, et la « G410 Select » de Domadoo est la CH-C09D. Fiche renommée G410, offre Domadoo gardée (URL inchangée).

- [x] Guide `/guides/smart-life-tuya-home-assistant` publié le 16/12 (PR #41). Cible « smart life home assistant » (390/mois), « tuya home assistant » (210), « tuya local home assistant » (140), mots-clés enregistrés dans OpenSEO (tag `competitor-review-seo`). Documentaire : seul retour d'usage cité = prises NOUS A7Z sous Z2M. Lien entrant depuis la fiche NOUS A7Z.
- [ ] Après déploiement : demander l'indexation du guide Tuya dans Search Console et l'envoyer via IndexNow. Mesure : mi-février.

## Mesure mi-janvier (ne pas retoucher ces pages avant)

| Modifié le | Pages | Changement |
|---|---|---|
| 13/12 | suivre-consommation, interrupteur sans neutre, portée Zigbee, Dongle-PP10 | titres et descriptions |
| 14/12 | ZBDongle-P ; guide Green / Raspberry Pi / mini PC | titre + section P ou E ; retour Mac mini 2012 |
| 15/12 | zlinky-ou-shelly-pro-3em, camera-tapo, aqara-g410-select | titres et descriptions (PR #35, indexation demandée) |
| 16/12 | zha-ou-zigbee2mqtt | title, meta, section « qui fait quoi », migration en 5 étapes, FAQ (PR #39) ; mesurer à partir du 10/01 |
| 18/12 | guides et comparatif (toutes les pages), fiches produits sans autre produit de leur catégorie, dont aqara-g410-select | liens internes seulement (thème, produits et guides associés) ; titres et descriptions des pages ci-dessus inchangés |

- [ ] Mi-janvier : comparer clics, CTR et position de chaque lot à la période avant modification (données GSC jusqu'au 12/12 comme référence).
- [ ] Après cette mesure : photos de Gérald dans `zlinky-ou-shelly-pro-3em`, `suivre-consommation-electrique-home-assistant` et `interrupteur-zigbee-avec-ou-sans-neutre` (adapter le nombre d’illustrations dans `check-seo.mjs`).
- [ ] Ensuite seulement : le trio « home assistant green » (choisir la page principale), pages thèmes (Matter, Home Assistant) à enrichir.

## En attente d'un tiers ou d'un seuil

- [ ] Programme SONOFF (7 produits) et demandes de `docs/editorial/DEMANDES_VISUELS.md`, puis réactiver les photos produits.
- [ ] Après les premières ventes Amazon : identifiants Creators API pour images et liens via l'API.
- [ ] Renouveler le contrôle des offres avant le 27 avril 2027 (expiration le 27 mai, `pnpm check:offers`).
