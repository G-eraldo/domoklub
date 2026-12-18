// Visuels des fiches produits. Source de vérité : ce fichier + apps/web/public/products/ (pas la médiathèque Strapi).
// Procédure, provenance (URL sources) et écarts : docs/editorial/ASSETS.md.
// - domadoo() : photos des fiches Domadoo, utilisées avec leur accord (18 décembre 2026), 800 × 800.
// - ownPhoto() : photos personnelles de l'éditeur (carrées 1000 px).
// width/height : dimensions réelles du fichier (cadre des cartes et aperçu de partage).
const domadoo = (slug, alt) => ({ src: `/products/domadoo/${slug}.webp`, alt, credit: 'Photo du produit : Domadoo', width: 800, height: 800 })
const ownPhoto = (slug, alt) => ({ src: `/products/${slug}.webp`, alt, credit: 'Photo : Gérald François, DomoKlub', width: 1000, height: 1000 })

// Affichage des photos produit (cartes, fiches, métadonnées) ; passer à false pour tout masquer.
export const showProductPhotos = true

export const productImages = {
  'home-assistant-green': domadoo('home-assistant-green', 'Box domotique Home Assistant Green transparente devant sa boîte'),
  'home-assistant-connect-zbt-2': domadoo('home-assistant-connect-zbt-2', 'Adaptateur Home Assistant Connect ZBT-2 blanc, antenne verticale sur socle, devant sa boîte'),
  'sonoff-dongle-pp10': domadoo('sonoff-dongle-pp10', 'Adaptateur USB SONOFF Dongle-PP10 avec sa grande antenne'),
  'sonoff-zbdongle-p': domadoo('sonoff-zbdongle-p', 'Clé USB SONOFF ZBDongle-P noire avec antenne externe'),
  'sonoff-zbminil2-e': domadoo('sonoff-zbminil2-e', 'Interrupteur mural SONOFF Orb-ZBW1L blanc et sa boîte'),
  'sonoff-orb-socket': domadoo('sonoff-orb-socket', 'Prise murale blanche SONOFF Orb Socket de type E'),
  'nodon-sin-4-1-20': {
    src: '/products/nodon-sin-4-1-20.webp', alt: 'Micromodule Zigbee NodOn SIN-4-1-20', credit: 'Photo du produit : NodOn (kit marketing officiel)',
    sourceUrl: 'https://support.nodon.fr/support/solutions/articles/150000207634-sin-4-1-20-zigbee-multifonction-module', width: 600, height: 600
  },
  'aqara-g410-select': domadoo('aqara-g410-select', 'Sonnette vidéo Aqara G410 Select noire et son carillon devant leur boîte'),
  'sonoff-snzb-04p': domadoo('sonoff-snzb-04p', 'Capteur d’ouverture SONOFF SNZB-04P, son aimant et sa boîte'),
  'sonoff-mini-zbrbs': domadoo('sonoff-mini-zbrbs', 'Micromodule SONOFF MINI-ZBRBS pour volet roulant, bornier rouge'),
  'sonoff-zbmini-r2': domadoo('sonoff-zbmini-r2', 'Micromodule SONOFF ZBMINIR2 et ses bornes N, N, L Out, L In, S1 et S2'),
  'lixee-zlinky-tic': domadoo('lixee-zlinky-tic', 'Module LiXee ZLinky blanc et ses trois broches pour la prise TIC du compteur Linky'),
  'nous-a7z': domadoo('nous-a7z', 'Prise Zigbee NOUS A7Z blanche entourée de ses fonctions'),
  // Hue : fiches sans lien Domadoo, donc hors de l'accord photo (docs/editorial/ASSETS.md).
  'philips-hue-motion-sensor': ownPhoto('philips-hue-motion-sensor', 'Détecteur de mouvement Philips Hue Motion Sensor fixé sur un rail au plafond du garage de Gérald'),
  'philips-hue-dimmer-switch': ownPhoto('philips-hue-dimmer-switch', 'Télécommande Philips Hue Dimmer Switch de deuxième génération posée sur une table en bois'),
  'philips-hue-white-e27': ownPhoto('philips-hue-white-e27', 'Ampoule Philips Hue White 1100 à culot E27 posée sur une table en bois')
}

// Image au format 4:3 : remplit le cadre (object-fit: cover). Sinon, affichage entier sans recadrage.
export const fillsFrame = image => Boolean(image && image.width * 3 === image.height * 4)
