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
  'nous-a7z': domadoo('nous-a7z', 'Prise Zigbee NOUS A7Z blanche à bandeau vert, bouton marche/arrêt en façade'),
  // Hue : fiches sans lien Domadoo, donc hors de l'accord photo (docs/editorial/ASSETS.md).
  'philips-hue-motion-sensor': ownPhoto('philips-hue-motion-sensor', 'Détecteur de mouvement Philips Hue Motion Sensor fixé sur un rail au plafond du garage de Gérald'),
  'philips-hue-dimmer-switch': ownPhoto('philips-hue-dimmer-switch', 'Télécommande Philips Hue Dimmer Switch de deuxième génération posée sur une table en bois'),
  'philips-hue-white-e27': ownPhoto('philips-hue-white-e27', 'Ampoule Philips Hue White 1100 à culot E27 posée sur une table en bois')
}

// Photos de l'éditeur affichées dans le bloc « avis » quand la couverture vient de Domadoo.
const usagePhoto = (src, alt, caption, width, height) => ({ src, alt, caption: `${caption} Photo : Gérald François.`, width, height })
export const reviewPhotos = {
  'sonoff-zbdongle-p': usagePhoto('/guides/home-assistant-green-raspberry-pi-ou-mini-pc/mac-mini-arriere-zbdongle-p.webp', 'Clé SONOFF ZBDongle-P branchée sur un port USB à l’arrière du Mac mini de Gérald', 'Le ZBDongle-P de Gérald, branché à l’arrière du Mac mini qui fait tourner Home Assistant.', 1200, 900),
  'sonoff-orb-socket': usagePhoto('/products/sonoff-orb-socket.webp', 'Prise murale SONOFF Orb Socket de type E installée chez Gérald, témoin rouge allumé et touche marche/arrêt en haut à droite', 'L’Orb Socket installée chez Gérald.', 1000, 1000),
  'aqara-g410-select': usagePhoto('/products/aqara-g410-select.webp', 'Sonnette vidéo Aqara G410 grise fixée sur le mur extérieur de Gérald, caméra ronde en haut et bouton d’appel en bas', 'La G410 de Gérald, en version grise, sur son mur extérieur.', 750, 1000),
  'sonoff-snzb-04p': usagePhoto('/products/sonoff-snzb-04p.webp', 'Capteur d’ouverture SONOFF SNZB-04P blanc et son aimant, posés à plat avec leurs sachets', 'Le capteur et son aimant, sortis de leur emballage.', 1000, 1000),
  'sonoff-mini-zbrbs': usagePhoto('/guides/volets-roulants-zigbee-home-assistant/mini-zbrbs-boite-encastrement.webp', 'Micromodule SONOFF MINI-ZBRBS câblé dans une boîte d’encastrement murale, voyant bleu allumé', 'Un des douze MINI-ZBRBS de Gérald, câblé dans sa boîte.', 1200, 1200),
  'sonoff-zbmini-r2': usagePhoto('/products/sonoff-zbmini-r2.webp', 'Micromodule SONOFF ZBMINIR2 vu de face, avec ses six bornes N, N, L Out, L In, S1 et S2', 'Un ZBMINIR2 de Gérald, avant la pose.', 1000, 1000),
  'lixee-zlinky-tic': usagePhoto('/products/lixee-zlinky-tic.webp', 'Module LiXee ZLinky branché sur les bornes I1, I2 et A de la prise TIC du compteur Linky de Gérald', 'Le ZLinky branché sur le compteur Linky de Gérald.', 1000, 1000)
}

// Image au format 4:3 : remplit le cadre (object-fit: cover). Sinon, affichage entier sans recadrage.
export const fillsFrame = image => Boolean(image && image.width * 3 === image.height * 4)
