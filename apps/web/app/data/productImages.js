// Visuels des fiches produits.
// La photo NodOn provient d'un kit marketing officiel public ; neuf fiches ont une photo personnelle de l'éditeur. Les autres utilisent
// des rendus génériques créés par DomoKlub (scripts/illustrations/build.mjs) : sans marque ni logo,
// ils représentent le type d'appareil, pas le modèle exact. Voir docs/editorial/ASSETS.md.
const generic = 'Visuel générique DomoKlub, ce n’est pas une photo du produit'
const visual = (name, alt) => ({ src: `/products/illustrations/${name}.webp`, alt, credit: generic, generic: true })

const usbAntenna = visual('usb-antenna', 'Visuel générique d’une clé USB Zigbee avec antenne externe')
const usbCompact = visual('usb-compact', 'Visuel générique d’un adaptateur USB Zigbee et Thread compact')
// Photos personnelles de l’éditeur (lot final approuvé le 8 décembre 2026), WebP carrés de 1000 px.
// size : côté réel du fichier, repris par l’aperçu de partage.
const ownPhoto = (slug, alt, size = 1000) => ({ src: `/products/${slug}.webp`, alt, credit: 'Photo : Gérald François, DomoKlub', size })

export const productImages = {
  'home-assistant-green': ownPhoto('home-assistant-green', 'Boîtier Home Assistant Green transparent, sa carte électronique verte visible à travers le capot'),
  'home-assistant-connect-zbt-2': usbCompact,
  'sonoff-dongle-pp10': usbAntenna,
  'sonoff-zbdongle-p': ownPhoto('sonoff-zbdongle-p', 'Clé SONOFF ZBDongle-P avec son antenne, sa notice et sa boîte'),
  'sonoff-zbminil2-e': visual('wall-switch', 'Visuel générique d’un interrupteur mural connecté'),
  'sonoff-orb-socket': ownPhoto('sonoff-orb-socket', 'Prise murale SONOFF Orb Socket de type E et sa boîte'),
  'nodon-sin-4-1-20': {
    src: '/products/nodon-sin-4-1-20.webp', alt: 'Micromodule Zigbee NodOn SIN-4-1-20', credit: 'Photo du produit : NodOn (kit marketing officiel)',
    sourceUrl: 'https://support.nodon.fr/support/solutions/articles/150000207634-sin-4-1-20-zigbee-multifonction-module'
  },
  'aqara-g410-select': ownPhoto('aqara-g410-select', 'Sonnette vidéo Aqara G410 Select, son carillon et son câble USB'),
  'sonoff-snzb-04p': ownPhoto('sonoff-snzb-04p', 'Capteur d’ouverture SONOFF SNZB-04P, son aimant et ses adhésifs'),
  'sonoff-mini-zbrbs': ownPhoto('sonoff-mini-zbrbs', 'Micromodule SONOFF MINI-ZBRBS pour volet roulant, bornier Up et Down, photographié avec une boîte et une notice ZBMINIR2'),
  'sonoff-zbmini-r2': ownPhoto('sonoff-zbmini-r2', 'Micromodule SONOFF ZBMINIR2 et sa boîte'),
  'lixee-zlinky-tic': visual('module-tic', 'Visuel générique d’un module pour la prise TIC d’un compteur électrique'),
  'nous-a7z': visual('plug', 'Visuel générique d’une prise connectée avec mesure de consommation'),
  'philips-hue-motion-sensor': ownPhoto('philips-hue-motion-sensor', 'Détecteur de mouvement Philips Hue Motion Sensor dans sa boîte'),
  'philips-hue-dimmer-switch': ownPhoto('philips-hue-dimmer-switch', 'Télécommande Philips Hue Dimmer Switch sur son support mural'),
  'philips-hue-white-color-e27': visual('bulb', 'Visuel générique d’une ampoule connectée à culot E27')
}
