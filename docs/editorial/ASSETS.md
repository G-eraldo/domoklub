# Photos produits

## Situation actuelle : photos Domadoo (18 décembre 2026)

**Accord écrit :** ticket Domadoo n° 99204613, demande du 27 novembre 2026, réponse de Bruno (Domadoo) le 18 décembre 2026 :
« Nos fabricants actuellement n'ont pas de restriction à notre connaissance, sur l'usage des photos. Vous pouvez donc les
utiliser. » Cette section remplace les statuts « non confirmé » plus bas pour les produits cités dans la demande.

Engagements pris dans la demande, à respecter : photos réservées à la présentation de ces produits sur DomoKlub, avec un lien
affilié vers Domadoo ; aucune retouche hors redimensionnement ; retrait immédiat sur demande. Un nouveau produit, ou une
fiche qui perd son lien Domadoo, sort de cet accord.

Douze fiches et le visuel d’accueil (Home Assistant Green) utilisent les photos des fiches Domadoo,
WebP 800 × 800 dans `apps/web/public/products/domadoo/`, crédit « Photo du produit : Domadoo ». Fichiers repris de
l’historique Git (commits `f15da51` et `0742677`), sauf `nous-a7z`, téléchargée le 18 décembre 2026 (fond transparent mis en blanc) ; URL sources dans les tableaux « Historique » plus bas, et :

| Fiche | Source Domadoo |
| --- | --- |
| `lixee-zlinky-tic` | https://www.domadoo.fr/30796-large_default/lixee-module-tic-vers-zigbee-30-pour-compteur-linky-v2-zlinky-v4000-0014.jpg |
| `nous-a7z` | https://www.domadoo.fr/34739-large_default/nous-a7z-prise-zigbee-tuya-16a-avec-mesure-de-consommation.jpg |

Fiches hors accord :

- `nodon-sin-4-1-20` : absent de la demande, garde le visuel du kit marketing officiel NodOn ;
- `philips-hue-motion-sensor` et `philips-hue-dimmer-switch` : plus de lien Domadoo (offres Amazon), gardent les photos personnelles ;
- `philips-hue-white-e27` : même raison, et la photo Domadoo montre la White and Color ; garde la photo personnelle.

**Règle de l’éditeur (18 décembre 2026) :** couverture = photo Domadoo du produit ; avis et guides = photos personnelles.
Les photos des avis sont déclarées dans `reviewPhotos` (`productImages.js`). Celles des guides sont copiées dans le dossier
de chaque guide (règle de `server/utils/figures.js`) : `modules-zigbee-pour-debuter`, `choisir-coordinateur-zigbee-home-assistant`.
À ajouter après la mesure SEO de mi-janvier (voir `tasks/todo.md`) : `zlinky-ou-shelly-pro-3em`,
`suivre-consommation-electrique-home-assistant` et `interrupteur-zigbee-avec-ou-sans-neutre`.

Les photos personnelles, scènes et visuels génériques remplacés restent dans le dépôt.

## Situation au 27 novembre 2026 : visuels génériques

Les quinze photos Domadoo ont été retirées du site faute d’accord écrit
(elles restent dans l’historique Git). Elles sont remplacées par des rendus
génériques « studio » créés par DomoKlub :

- source : `scripts/illustrations/build.mjs` (SVG dans `scripts/illustrations/svg/`),
  rendus WebP 800 × 800 dans `apps/web/public/products/illustrations/` ;
- aucune marque, aucun logo, aucun calque d’une photo existante : chaque visuel
  représente un type d’appareil (box, clé USB, micromodule, prise, ampoule…),
  pas le modèle exact ;
- la légende et le texte alternatif l’indiquent (« Visuel générique DomoKlub,
  ce n’est pas une photo du produit ») ;
- ces visuels sont exclus de `og:image` et du balisage `Product`/`Article` : ils
  ne doivent jamais passer pour la photo du produit.

Seule la photo NodOn SIN-4-1-20 (kit marketing officiel) reste une photo réelle.
Pour remplacer un visuel générique par une photo, ajouter le fichier dans
`apps/web/public/products/`, puis l’entrée correspondante dans
`apps/web/app/data/productImages.js` avec `credit` et `sourceUrl` (sans `generic`).
Ordre de préférence : photo personnelle de l’éditeur, kit officiel aux conditions
claires, autorisation écrite. Amazon : uniquement via l’API Creators.

## Photos personnelles de l’éditeur (8 décembre 2026)

Photos prises par Gérald François, recadrées en carré sans retouche du produit (bandes de capture retirées,
fond d’origine conservé), WebP 800 × 800 (Orb Socket : 335 × 335, résolution de la source) :
`home-assistant-green`, `sonoff-zbdongle-p`, `sonoff-orb-socket`, `sonoff-zbmini-r2`,
`philips-hue-motion-sensor`, `philips-hue-dimmer-switch`. Crédit affiché : « Photo : Gérald François, DomoKlub ».

## Nouvelles photos personnelles (18 décembre 2026)

Photos prises par Gérald François, recadrées sans retouche du produit, WebP 1000 × 1000 (G410 : 750 × 1000, portrait) :
`sonoff-zbmini-r2`, `lixee-zlinky-tic`, `sonoff-orb-socket`, `aqara-g410-select`, `philips-hue-motion-sensor`,
`philips-hue-dimmer-switch`, `philips-hue-white-e27`. Elles remplacent les mises en situation IA et les visuels génériques
de ces fiches ; les fichiers du même nom dans `apps/web/public/products/` ont été écrasés (versions précédentes dans
l’historique git, commit `339a7b9`). Guide volets roulants : `guides/volets-roulants-zigbee-home-assistant/mini-zbrbs-boite-encastrement.webp`
(module câblé dans sa boîte, 1200 × 1200). Affichage des photos réactivé (`showProductPhotos = true`).

La photo de l’ampoule a montré une Hue White (étiquette 9290024692A, Zigbee2MQTT 929002469202), pas une White and Color :
la fiche est devenue `philips-hue-white-e27` (301 depuis l’ancienne URL, `server/middleware/legacy-redirects.js`) et l’offre
Amazon de la White and Color a été retirée.

Non utilisées pour l’instant : prise Matter Wi-Fi « Smart Socket A8M » (aucune fiche), interrupteur mural (module non
identifié), deux vues supplémentaires du ZBMINIR2 (règle, étiquette).

## Source de vérité des images produit

> **8 décembre 2026 : photos produit masquées** à la demande de l’éditeur (réaffichées le 18 décembre). `showProductPhotos = false` dans
> `apps/web/app/data/productImages.js` retire les photos (réelles, synthétiques, génériques) des cartes produit, des fiches,
> de l’`og:image` et du JSON-LD des fiches et des guides ; le visuel de partage générique `/og-default.jpg` s’applique.
> Fichiers et associations conservés : remettre `true` restaure l’affichage précédent. Les illustrations des guides ne
> dépendent pas de ce réglage.

Les images principales des fiches ne viennent **pas** de la médiathèque Strapi : elles sont déclarées dans
`apps/web/app/data/productImages.js` (chemin, texte alternatif, crédit, largeur et hauteur réelles) et servies depuis
`apps/web/public/products/`. Une image remplacée n’est jamais supprimée : elle reste dans le dépôt pour les contenus
éditoriaux (déballage, tests).

Affichage (cartes, fiche, produits associés, accueil, guides) : composant `ProductCard.vue` et cadre `.product-card-photo`
de `main.css`, réutilisé par la fiche produit. Cadre 4:3 sur fond `#F0F1F3`. Une image 4:3 remplit le cadre
(`object-fit: cover`) ; une image d’un autre format (anciens visuels carrés) reste entière (`contain`) et son fond blanc
prend la couleur du cadre (`mix-blend-mode: multiply`), sans recadrage. Image principale de la fiche sans lazy loading
(`fetchpriority="high"`) ; cartes en `loading="lazy"` et `decoding="async"` ; `width`/`height` réels contre le CLS.

## Procédure pour une nouvelle image produit

1. Identifier la référence exacte (modèle, génération, variante) sur la fiche et chez le fabricant.
2. Choisir une photo originale ou un visuel officiel autorisé ; noter la provenance.
3. Style : studio (micromodules, relais, coordinateurs, antennes, adaptateurs, passerelles) ou mise en situation
   (sonnettes, caméras, ampoules, interrupteurs, prises, capteurs).
4. Retirer les éléments inutiles (emballage, notice, sachet) sans toucher au produit.
5. Harmoniser cadrage et lumière ; produit centré, net, ni coupé ni déformé.
6. Exporter en WebP 1200 × 900 (4:3), qualité 80–90, 40–150 Ko (200 Ko maximum), sans métadonnées,
   nom `marque-reference.webp` dans `apps/web/public/products/scenes/`.
7. Vérifier la fidélité contre la référence : marque, logo, couleurs, boutons, nombre de bornes, inscriptions.
   Aucun logo DomoKlub ni inscription inventée sur le matériel. Doute = image écartée.
8. Déclarer l’image dans `productImages.js` (`scene(fichier, alt)`), avec un texte alternatif descriptif et naturel.
   Une image générée ou retouchée par IA porte le crédit « Mise en situation retouchée par IA… », jamais
   un crédit de photo personnelle.
9. Lancer `check:offers`, `build`, `check:seo`, `check:tracking`.
10. Vérifier le rendu à 375, 390, 768, 1024 et 1440 px (cadre 4:3, image chargée, pas de défilement horizontal).

## Refonte des visuels (8 décembre 2026, `domoklub-15-photos-v2.zip`)

Images synthétiques (mises en situation générées ou retouchées par IA) fournies par l’éditeur, contrôlées une à une
contre ses photos du produit et les visuels fabricants. Les sept fichiers retenus sont repris à l’identique.

| Fichier du ZIP | Fiche | Décision |
| --- | --- | --- |
| `01-sonoff-zbminir2` | `sonoff-zbmini-r2` | Retenu : 6 bornes N, N, L Out, L In, S1, S2 conformes |
| `02-sonoff-zbdongle-p` | `sonoff-zbdongle-p` | Retenu : boîtier rainuré, étiquette « Zigbee 3.0 USB Dongle Plus », SMA doré |
| `03-aqara-g410` | `aqara-g410-select` | Retenu : façade, caméra, bouton et logo Aqara conformes aux photos de l’éditeur |
| `04-sonoff-snzb-04p` | `sonoff-snzb-04p` | Retenu : capteur et aimant ; pas d’inscription visible, comme sur la photo de l’éditeur |
| `07-sonoff-orb-socket` | `sonoff-orb-socket` | Retenu : prise type E et touche marche/arrêt |
| `08-box-domotique` | `home-assistant-green` | Retenu : boîtier transparent de la photo IMG_3260 intégré à un décor ; contour un peu dentelé |
| `11-philips-hue-motion-sensor` | `philips-hue-motion-sensor` | Retenu : forme, lentille et capteur de luminosité conformes |
| `05-sonoff-mini-zbrbs` | — | Écarté : logo SONOFF déformé, flèches Up/Down inventées (deux flèches vers le bas au lieu de ▲ ▼) |
| `06-sonoff-zbminil2` | — | Écarté : ZBMINIL2, la fiche est le ZBMINIL2-E |
| `10-philips-hue-dimmer-switch` | — | Écarté à la revue : trait sous la touche Marche absent, symboles de luminosité presque identiques, bande de mur étirée ; la photo personnelle `philips-hue-dimmer-switch.webp` reste l’image de la fiche |
| `09-philips-hue-white` | — | Écarté : Hue White 1100, la fiche est la White and Color Ambiance |
| `12-antenne-blanche` | — | Écarté : ne correspond pas au Connect ZBT-2 (antenne fine sur socle rond, visuel officiel) ni à un autre produit du catalogue ; dérivé d’un rendu inventé |
| `13-module-compteur-linky` | — | Écarté : provenance non documentée, image floue |
| `14-philips-hue-white-and-color-1100` | — | Écarté : génération 1100 lm (modèle de remplacement), la fiche décrit la White and Color Ambiance de l’éditeur ; dérivé d’un rendu |
| `15-antenne-usb-noire` | — | Écarté : logo DomoKlub sur la clé, halo de détourage |

Les photos personnelles remplacées (`apps/web/public/products/<fiche>.webp`) restent dans le dépôt.

### Impact LCP (mesure de laboratoire)

Commande : `node scripts/measure-lcp.mjs avant=<build main> apres=<build branche> --runs=5 --paths=/produits,/produits/aqara-g410-select,/produits/philips-hue-dimmer-switch`
(builds de production servis en local ; conditions dans l’en-tête du script : Chromium, cache désactivé, 150 ms / 1,6 Mbit/s,
processeur ×4, mobile 390 px et bureau 1440 px, médiane de 5 chargements alternés).

| Page | Profil | Avant (ms) | Après (ms) | Élément LCP |
| --- | --- | --- | --- | --- |
| `/produits` | mobile | 988 | 980 | paragraphe d’introduction |
| `/produits` | bureau | 1032 | 1040 | paragraphe |
| `/produits/aqara-g410-select` | mobile | 1156 | 1140 | titre `h1` |
| `/produits/aqara-g410-select` | bureau | 1240 | 1252 | titre `h1` |
| `/produits/philips-hue-dimmer-switch` | mobile | 1152 | 1156 | paragraphe |
| `/produits/philips-hue-dimmer-switch` | bureau | 1248 | 1268 | titre `h1` |

Écarts de ± 20 ms, dans la dispersion des mesures : pas d’impact mesurable. L’élément LCP reste du texte ; l’image de fiche
est chargée sans lazy loading avec `fetchpriority="high"`. Limites : une seule machine, sans données terrain (CrUX)
ni cache CDN de production.

## Lot final approuvé par l’éditeur (8 décembre 2026)

Source unique : `domoklub-photos.zip` (11 WebP 1000 × 1000, sans EXIF, ICC ni XMP), fichiers repris **à l’identique** (octets inchangés),
crédit « Photo : Gérald François, DomoKlub ». Il remplace les photos du lot précédent.

| Fichier du ZIP | Fiche | Statut |
| --- | --- | --- |
| `box-domotique.webp` | `home-assistant-green` | Boîtier Green transparent (contrôle visuel) |
| `sonoff-zbdongle-p.webp` | `sonoff-zbdongle-p` | Clé, antenne, notice ZBDongle-P et boîte |
| `sonoff-orb-socket.webp` | `sonoff-orb-socket` | Prise et boîte « Orb Socket Type E » |
| `sonoff-zbminir2.webp` | `sonoff-zbmini-r2` | Module et boîte ZBMINIR2 |
| `philips-hue-motion-sensor.webp` | `philips-hue-motion-sensor` | Détecteur dans sa boîte |
| `philips-hue-dimmer-switch.webp` | `philips-hue-dimmer-switch` | Télécommande sur son support |
| `aqara-sonnette-video.webp` | `aqara-g410-select` | Confirmé par l’éditeur |
| `capteur-ouverture.webp` | `sonoff-snzb-04p` | Confirmé par l’éditeur ; aucune inscription de modèle lisible |
| `sonoff-module-rouge.webp` | `sonoff-mini-zbrbs` | Confirmé par l’éditeur ; la photo montre aussi une boîte et une notice ZBMINIR2 |
| `sonoff-zbminil2.webp` | — | Non utilisé : boîte ZBMINIL2 sans suffixe E, la fiche est le ZBMINIL2-E |
| `philips-hue-white-ampoules.webp` | — | Non utilisé : ampoules Hue White 1100, la fiche est la White and Color |

## Historique

Les photos ci-dessous (retirées le 27 novembre 2026) avaient été prises sur les fiches Domadoo envoyées
par l’éditeur. Elles montrent les produits exacts ; elles ne sont pas des
preuves d’un test DomoKlub.

**Statut des droits (27 novembre 2026) : NON CONFIRMÉ.** L’éditeur a précisé
qu’il n’a pas d’accord écrit établi. La mention du 17 novembre est donc
remplacée. Une photo visible en ligne n’est pas libre de droits : elle
appartient à Domadoo ou au fabricant. Pour régulariser, une des voies suivantes :

1. Vérifier les conditions du programme d’affiliation Domadoo (clause sur
   l’usage des visuels produits) ou obtenir une autorisation écrite par e-mail.
2. Utiliser les kits presse des fabricants (SONOFF, Philips Hue, NodOn,
   LiXee, Aqara, Nabu Casa) en respectant leurs conditions.
3. Remplacer progressivement par des photos personnelles des produits installés
   (solution recommandée : droits acquis et preuve d’usage réel).

Amazon : ne jamais télécharger d’images Amazon ; seules l’API Partenaires ou
SiteStripe autorisent leur affichage.

| Fiche DomoKlub | Fichier local | Source Domadoo |
| --- | --- | --- |
| Home Assistant Green | `apps/web/public/products/home-assistant-green.jpg` | https://www.domadoo.fr/29007-large_default/nabu-casa-box-domotique-home-assistant-green.jpg |
| Home Assistant Connect ZBT-2 | `apps/web/public/products/home-assistant-connect-zbt-2.jpg` | https://www.domadoo.fr/40253-large_default/nabu-casa-home-assistant-connect-zbt-2-adaptateur-usb-zigbee-ou-matter-thread.jpg |
| SONOFF Dongle-PP10 | `apps/web/public/products/sonoff-dongle-pp10.jpg` | https://www.domadoo.fr/47827-large_default/sonoff-dongle-pp10-dongle-usb-zigbee-ou-matter-thread-cc2674p10.jpg |
| SONOFF ZBDongle-P | `apps/web/public/products/sonoff-zbdongle-p.webp` | https://www.domadoo.fr/44584-large_default/sonoff-dongle-plus-zigbee-30-antenne-externe-zbdongle-p-cc2652p.jpg |
| SONOFF Orb-ZBW1L / ZBMINIL2-E | `apps/web/public/products/sonoff-zbminil2-e.jpg` | https://www.domadoo.fr/38438-large_default/sonoff-module-zigbee-sans-neutre-interrupteur-zbminil2-e-orb-zbw1l.jpg |
| SONOFF Orb Socket | `apps/web/public/products/sonoff-orb-socket.jpg` | https://www.domadoo.fr/41293-large_default/sonoff-prise-encastree-matter-over-wifi-serie-fusion-orb-socket.jpg |
| NodOn SIN-4-1-20 | `apps/web/public/products/nodon-sin-4-1-20.webp` | Kit marketing officiel NodOn (public) : https://support.nodon.fr/support/solutions/articles/150000207634-sin-4-1-20-zigbee-multifonction-module — fichier `SIN-4-1-20_A.png` |
| Aqara G410 Select | `apps/web/public/products/aqara-g410-select.webp` | https://www.domadoo.fr/35663-large_default/aqara-sonnette-video-intelligente-wi-fi-aqara-doorbell-camera-hub-g410-select-noir.jpg |
| SONOFF SNZB-04P | `apps/web/public/products/sonoff-snzb-04p.jpg` | https://www.domadoo.fr/30332-large_default/sonoff-capteur-de-porte-ou-fenetre-zigbee-30-snzb-04p.jpg |
| SONOFF MINI-ZBRBS | `apps/web/public/products/sonoff-mini-zbrbs.webp` | https://www.domadoo.fr/38256-large_default/sonoff-mini-zbrbs-module-volet-roulant-zigbee-compatible-home-assistant.jpg |
| SONOFF ZBMINIR2 | `apps/web/public/products/sonoff-zbmini-r2.jpg` | https://www.domadoo.fr/40264-large_default/sonoff-zbmini-r2-module-zigbee-commutateur-onoff-10a-zigbee2mqtt-et-home-assistant.jpg |

Les huit dernières images ont été récupérées le 17 novembre 2026 depuis les fiches
Domadoo communiquées par l’éditeur. Celui-ci n’a pas de photos personnelles à
publier ; ces visuels marchands ne prouvent pas les retours d’usage.

## Ajout du 27 novembre 2026

Cinq photos issues des fiches Domadoo fournies par l’éditeur (même programme partenaire que les onze premières),
converties en WebP 800 × 800 : `lixee-zlinky-tic`, `nous-a7z`, `philips-hue-motion-sensor`,
`philips-hue-dimmer-switch`, `philips-hue-white-color-e27`. URLs sources dans `apps/web/app/data/productImages.js`.

## Recherche des kits presse — 27 novembre 2026

| Fabricant | Produits | Kit public trouvé | Statut |
| --- | --- | --- | --- |
| NodOn | SIN-4-1-20 | Oui, « Marketing Kit » du support NodOn | **Remplacé** par le visuel officiel |
| SONOFF | 7 produits | Visuels réservés aux affiliés SONOFF (FAQ du programme : « Vous êtes invité à utiliser les supports médias officiels SONOFF pour la promotion », kits dans « Outils Marketing ») | Rejoindre le programme SONOFF : https://sonoff.tech/fr-fr/pages/affiliate |
| Philips Hue (Signify) | 3 produits | Non : images jointes aux communiqués récents seulement | Demande à Signify Corporate Communications |
| Aqara | G410 | Non | Demande à media@aqara.com |
| Nabu Casa | Green, ZBT-2 | Non (seulement datasheets et logos) | Demande via le support Nabu Casa |
| LiXee, NOUS | ZLinky, A7Z | Non | Demande directe au fabricant |

Les modèles de demande sont dans `docs/editorial/DEMANDES_VISUELS.md`. Jusqu’à réponse écrite,
les photos Domadoo restantes gardent le statut « droits non confirmés ».
