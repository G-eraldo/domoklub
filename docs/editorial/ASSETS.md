# Photos produits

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
