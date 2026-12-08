// Visuels des fiches produits. Source de vérité : ce fichier + apps/web/public/products/ (pas la médiathèque Strapi).
// Procédure, provenance et écarts : docs/editorial/ASSETS.md.
// - scene() : mises en situation 1200 × 900 (4:3) générées ou retouchées par IA et vérifiées contre le produit réel.
//   Ce ne sont pas des photos de test : le crédit le dit.
// - ownPhoto() : photos personnelles de l'éditeur (carrées, 1000 px), conservées pour les fiches non remplacées.
// - visual() : rendus génériques DomoKlub (scripts/illustrations/build.mjs), sans marque : type d'appareil, pas le modèle.
// width/height : dimensions réelles du fichier (cadre des cartes et aperçu de partage).
const generic = 'Visuel générique DomoKlub, ce n’est pas une photo du produit'
const visual = (name, alt) => ({ src: `/products/illustrations/${name}.webp`, alt, credit: generic, generic: true, width: 800, height: 800 })
const ownPhoto = (slug, alt) => ({ src: `/products/${slug}.webp`, alt, credit: 'Photo : Gérald François, DomoKlub', width: 1000, height: 1000 })
const scene = (file, alt) => ({ src: `/products/scenes/${file}.webp`, alt, credit: 'Mise en situation retouchée par IA, vérifiée sur le produit réel ; ce n’est pas une photo de test', width: 1200, height: 900 })

const usbAntenna = visual('usb-antenna', 'Visuel générique d’une clé USB Zigbee avec antenne externe')
const usbCompact = visual('usb-compact', 'Visuel générique d’un adaptateur USB Zigbee et Thread compact')

// Affichage des photos produit (cartes, fiches, métadonnées). Désactivé à la demande de l'éditeur le 8 décembre 2026 :
// les fichiers et les associations ci-dessous restent en place ; passer à true pour tout restaurer.
export const showProductPhotos = false

export const productImages = {
  'home-assistant-green': scene('home-assistant-green', 'Boîtier Home Assistant Green transparent posé sur un meuble en bois, sa carte électronique verte visible'),
  'home-assistant-connect-zbt-2': usbCompact,
  'sonoff-dongle-pp10': usbAntenna,
  'sonoff-zbdongle-p': scene('sonoff-zbdongle-p', 'Clé SONOFF ZBDongle-P noire « Zigbee 3.0 USB Dongle Plus » et son antenne sur un bureau en bois'),
  'sonoff-zbminil2-e': visual('wall-switch', 'Visuel générique d’un interrupteur mural connecté'),
  'sonoff-orb-socket': scene('sonoff-orb-socket', 'Prise murale SONOFF Orb Socket de type E installée sur un mur beige'),
  'nodon-sin-4-1-20': {
    src: '/products/nodon-sin-4-1-20.webp', alt: 'Micromodule Zigbee NodOn SIN-4-1-20', credit: 'Photo du produit : NodOn (kit marketing officiel)',
    sourceUrl: 'https://support.nodon.fr/support/solutions/articles/150000207634-sin-4-1-20-zigbee-multifonction-module', width: 600, height: 600
  },
  'aqara-g410-select': scene('aqara-g410-select', 'Sonnette vidéo Aqara G410 Select fixée au mur près d’une porte d’entrée'),
  'sonoff-snzb-04p': scene('sonoff-snzb-04p', 'Capteur d’ouverture SONOFF SNZB-04P et son aimant posés sur le cadre d’une fenêtre'),
  'sonoff-mini-zbrbs': ownPhoto('sonoff-mini-zbrbs', 'Micromodule SONOFF MINI-ZBRBS pour volet roulant, bornier Up et Down, photographié avec une boîte et une notice ZBMINIR2'),
  'sonoff-zbmini-r2': scene('sonoff-zbminir2', 'Micromodule SONOFF ZBMINIR2 et ses six bornes N, N, L Out, L In, S1 et S2 sur un meuble en bois'),
  'lixee-zlinky-tic': visual('module-tic', 'Visuel générique d’un module pour la prise TIC d’un compteur électrique'),
  'nous-a7z': visual('plug', 'Visuel générique d’une prise connectée avec mesure de consommation'),
  'philips-hue-motion-sensor': scene('philips-hue-motion-sensor', 'Détecteur de mouvement Philips Hue Motion Sensor posé sur un meuble en bois'),
  'philips-hue-dimmer-switch': ownPhoto('philips-hue-dimmer-switch', 'Télécommande Philips Hue Dimmer Switch sur son support mural'),
  'philips-hue-white-color-e27': visual('bulb', 'Visuel générique d’une ampoule connectée à culot E27')
}

// Image au format 4:3 : remplit le cadre (object-fit: cover). Sinon, affichage entier sans recadrage.
export const fillsFrame = image => Boolean(image && image.width * 3 === image.height * 4)
