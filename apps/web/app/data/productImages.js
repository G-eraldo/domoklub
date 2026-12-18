// Visuels des fiches produits. Source de vérité : ce fichier + apps/web/public/products/ (pas la médiathèque Strapi).
// Procédure, provenance et écarts : docs/editorial/ASSETS.md.
// - scene() : mises en situation 1200 × 900 (4:3) générées ou retouchées par IA et vérifiées contre le produit réel.
//   Ce ne sont pas des photos de test : le crédit le dit.
// - ownPhoto() : photos personnelles de l'éditeur (carrées 1000 px par défaut ; sinon dimensions passées en argument).
// - visual() : rendus génériques DomoKlub (scripts/illustrations/build.mjs), sans marque : type d'appareil, pas le modèle.
// width/height : dimensions réelles du fichier (cadre des cartes et aperçu de partage).
const generic = 'Visuel générique DomoKlub, ce n’est pas une photo du produit'
const visual = (name, alt) => ({ src: `/products/illustrations/${name}.webp`, alt, credit: generic, generic: true, width: 800, height: 800 })
const ownPhoto = (slug, alt, width = 1000, height = 1000) => ({ src: `/products/${slug}.webp`, alt, credit: 'Photo : Gérald François, DomoKlub', width, height })
const scene = (file, alt) => ({ src: `/products/scenes/${file}.webp`, alt, credit: 'Mise en situation retouchée par IA, vérifiée sur le produit réel ; ce n’est pas une photo de test', width: 1200, height: 900 })

const usbAntenna = visual('usb-antenna', 'Visuel générique d’une clé USB Zigbee avec antenne externe')
const usbCompact = visual('usb-compact', 'Visuel générique d’un adaptateur USB Zigbee et Thread compact')

// Affichage des photos produit (cartes, fiches, métadonnées). Masqué du 8 au 18 décembre 2026, réactivé avec
// les nouvelles photos personnelles de l'éditeur ; passer à false pour tout masquer à nouveau.
export const showProductPhotos = true

export const productImages = {
  'home-assistant-green': scene('home-assistant-green', 'Boîtier Home Assistant Green transparent posé sur un meuble en bois, sa carte électronique verte visible'),
  'home-assistant-connect-zbt-2': usbCompact,
  'sonoff-dongle-pp10': usbAntenna,
  'sonoff-zbdongle-p': scene('sonoff-zbdongle-p', 'Clé SONOFF ZBDongle-P noire « Zigbee 3.0 USB Dongle Plus » et son antenne sur un bureau en bois'),
  'sonoff-zbminil2-e': visual('wall-switch', 'Visuel générique d’un interrupteur mural connecté'),
  'sonoff-orb-socket': ownPhoto('sonoff-orb-socket', 'Prise murale SONOFF Orb Socket de type E installée chez Gérald, témoin rouge allumé et touche marche/arrêt en haut à droite'),
  'nodon-sin-4-1-20': {
    src: '/products/nodon-sin-4-1-20.webp', alt: 'Micromodule Zigbee NodOn SIN-4-1-20', credit: 'Photo du produit : NodOn (kit marketing officiel)',
    sourceUrl: 'https://support.nodon.fr/support/solutions/articles/150000207634-sin-4-1-20-zigbee-multifonction-module', width: 600, height: 600
  },
  'aqara-g410-select': ownPhoto('aqara-g410-select', 'Sonnette vidéo Aqara G410 grise fixée sur le mur extérieur de Gérald, caméra ronde en haut et bouton d’appel en bas', 750, 1000),
  'sonoff-snzb-04p': scene('sonoff-snzb-04p', 'Capteur d’ouverture SONOFF SNZB-04P et son aimant posés sur le cadre d’une fenêtre'),
  'sonoff-mini-zbrbs': ownPhoto('sonoff-mini-zbrbs', 'Micromodule SONOFF MINI-ZBRBS pour volet roulant, bornier Up et Down, photographié avec une boîte et une notice ZBMINIR2'),
  'sonoff-zbmini-r2': ownPhoto('sonoff-zbmini-r2', 'Micromodule SONOFF ZBMINIR2 vu de face, avec ses six bornes N, N, L Out, L In, S1 et S2'),
  'lixee-zlinky-tic': ownPhoto('lixee-zlinky-tic', 'Module LiXee ZLinky branché sur les bornes I1, I2 et A de la prise TIC du compteur Linky de Gérald'),
  'nous-a7z': visual('plug', 'Visuel générique d’une prise connectée avec mesure de consommation'),
  'philips-hue-motion-sensor': ownPhoto('philips-hue-motion-sensor', 'Détecteur de mouvement Philips Hue Motion Sensor fixé sur un rail au plafond du garage de Gérald'),
  'philips-hue-dimmer-switch': ownPhoto('philips-hue-dimmer-switch', 'Télécommande Philips Hue Dimmer Switch de deuxième génération posée sur une table en bois'),
  'philips-hue-white-e27': ownPhoto('philips-hue-white-e27', 'Ampoule Philips Hue White 1100 à culot E27 posée sur une table en bois')
}

// Image au format 4:3 : remplit le cadre (object-fit: cover). Sinon, affichage entier sans recadrage.
export const fillsFrame = image => Boolean(image && image.width * 3 === image.height * 4)
