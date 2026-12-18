// Guides de choix rédigés le 27 novembre 2026 à partir des documentations officielles listées
// dans chaque contenu et des retours d'usage déjà transmis par Gérald François (experiencedProducts.js).
// Aucun essai comparatif ni mesure n'est revendiqué.
const publishedAt = '2026-11-27T12:00:00+01:00'
const haZha = 'https://www.home-assistant.io/integrations/zha/'
const z2mStart = 'https://www.zigbee2mqtt.io/guide/getting-started/'
const z2mAdapters = 'https://www.zigbee2mqtt.io/guide/adapters/'
const z2mFaq = 'https://www.zigbee2mqtt.io/guide/faq/'
const z2mRange = 'https://www.zigbee2mqtt.io/advanced/zigbee/02_improve_network_range_and_stability.html'
const haInstall = 'https://www.home-assistant.io/installation/'
const haGreen = 'https://www.home-assistant.io/green/'
const haRpi = 'https://www.home-assistant.io/installation/raspberrypi'
const haX86 = 'https://www.home-assistant.io/installation/generic-x86-64'
const appleMacMini2012 = 'https://support.apple.com/kb/SP659'
const orbManual = 'https://support.sonoff.tech/zbminil2-e-usermanual/'
const relayManual = 'https://support.sonoff.tech/zbminir2-usermanual/'
const blindManual = 'https://support.sonoff.tech/mini-zbrbs-usermanual/'
const sensorManual = 'https://support.sonoff.tech/snzb-04p-usermanual/'
const nodonDoc = 'https://support.nodon.fr/support/solutions/articles/150000192111-module-multifonction-zigbee-sin-4-1-20-'

const base = { editorialStatus: 'approved', publishedAt, updatedAt: publishedAt }

export const choiceGuides = [
  {
    "documentId": "local-guide-suivre-consommation-electrique-home-assistant",
    "editorialStatus": "approved",
    "type": "guide",
    "topic": "energie",
    "slug": "suivre-consommation-electrique-home-assistant",
    "title": "Suivre sa consommation électrique dans Home Assistant : Linky et prises",
    "seoTitle": "Linky et consommation dans Home Assistant · DomoKlub",
    "excerpt": "Suivre sa consommation électrique dans Home Assistant avec le compteur Linky ou une prise à mesure : ce que chaque méthode donne, et ce qu'elle ne dit pas.",
    "intro": "Pour suivre la consommation de tout le logement, le ZLinky TIC lit les index de votre compteur Linky. Pour connaître la part du sèche-linge dans ce total, utilisez une prise à mesure. Multipliez les kilowattheures relevés par le prix du kWh pour estimer le coût. Votre facture reste la référence.",
    "sections": [
      {
        "id": "section-1",
        "title": "1. Ce que chaque méthode mesure vraiment",
        "paragraphs": [
          "Le choix se joue sur la question que vous vous posez. « Combien coûte la maison ce mois-ci ? » → compteur. « Combien coûte le sèche-linge ? » → prise. « Combien coûte le chauffage ? » → prise par radiateur, ou pince sur le circuit dédié si vous en avez un.",
          "Une réserve sur la référence de prise citée : le catalogue du site associe le NOUS A7Z à un lot de deux, sans offre unitaire trouvée, et cette correspondance n'a pas pu être confirmée sur Amazon.fr. Lisez la ligne « prise à mesure » comme un moyen de mesure, pas comme le prix d'une prise seule : vérifiez le conditionnement sur la page du marchand avant de comparer."
        ]
      },
      {
        "id": "section-2",
        sources: [
          { label: "LiXee — fonctionnement du module TIC", url: "https://github.com/fairecasoimeme/Zlinky_TIC" },
          { label: "Zigbee2MQTT — modes TIC et valeurs exposées", url: "https://www.zigbee2mqtt.io/devices/ZLinky_TIC.html" }
        ],
        "title": "2. Le Linky : ce qu'il donne",
        "blocks": [
          { "type": "p", "parts": "Le compteur Linky expose une téléinformation client (TIC), une liaison série destinée à l'origine aux boîtiers des fournisseurs. Le ZLinky se clipse dessus et s'alimente par cette même liaison : pas de pile, pas de câblage, pas de coupure de courant à prévoir." },
          { "type": "p", "parts": "Les valeurs disponibles dépendent du mode TIC du compteur, historique ou standard. C'est le point à vérifier avant d'acheter : deux compteurs voisins peuvent ne pas exposer les mêmes informations." },
          { "type": "p", "parts": "Ce que Zigbee2MQTT publie, d'après la documentation du convertisseur ZLinky :" },
          {
            "type": "ul",
            "items": [
              "les index de consommation en kWh (par exemple l'index 01, EASF01)",
              "la puissance apparente en VA",
              "la période tarifaire en cours (PTEC), donc le repérage heures pleines / heures creuses quand le contrat en a."
            ]
          },
          {
            "type": "figure",
            "src": "/guides/suivre-consommation-electrique-home-assistant/isousc-papp-optarif.webp",
            "alt": "Carte Home Assistant d’un compteur Linky en mode historique : Compteur Courant 45 A, PAPP 800 VA et OPTARIF BBR(.",
            "width": 1476,
            "height": 651,
            "caption": [
              "Ce que Home Assistant affiche pour un Linky en mode historique, relevé par un ZLinky : ",
              { "text": "ISOUSC", "code": true },
              " 45 A (intensité souscrite), ",
              { "text": "PAPP", "code": true },
              " 800 VA (puissance apparente) et ",
              { "text": "OPTARIF", "code": true },
              " « ",
              { "text": "BBR(", "code": true },
              " » (option Tempo). « Compteur Courant » est le nom donné à ",
              { "text": "sensor.compteur_isousc", "code": true },
              " : ce n’est pas une intensité instantanée. Les index en kWh ne figurent pas sur cette carte. Capture Home Assistant de Gérald, 9 décembre 2026, vers 16 h 38, heure de Paris."
            ]
          }
        ]
      },
      {
        "id": "section-2-limites",
        "title": "3. Le Linky : ce qu'il ne donne pas",
        "blocks": [
          { "type": "p", "parts": "Trois limites à connaître avant d'acheter, et un dépannage utile :" },
          {
            "type": "ul",
            "items": [
              "Puissance apparente ≠ puissance réelle. Le compteur donne une puissance apparente instantanée en VA, sous le nom PAPP en mode historique et SINSTS en mode standard. En mode standard seulement, il expose aussi une puissance active en W (CCASN), qui est le dernier point complet de la courbe de charge, donc une moyenne (30 minutes pour un site BT ≤ 36 kVA) : ce n'est pas une puissance instantanée. L'écart entre VA et W dépend du facteur de puissance de vos appareils. Pour un suivi de facture, ce sont les index en kWh qui comptent.",
              "Pas de détail par appareil. Le compteur voit la maison entière. Un talon de 300 W à 3 h du matin est une information, pas une identification : il faut ensuite isoler.",
              "Le compteur doit être à portée du réseau Zigbee. En maison, le Linky est souvent en limite de propriété ou dans un coffret extérieur : c'est le principal échec d'installation. Un routeur Zigbee intermédiaire, ou un module alimenté plus proche, règle parfois le problème ; sinon la méthode ne vaut pas.",
              "Dépannage : après une mise à jour du Linky ou une coupure, si la LED du module reste éteinte, LiXee conseille de le débrancher au moins 30 minutes (point documenté sur la fiche produit)."
            ]
          },
          {
            "type": "figure",
            "src": "/guides/suivre-consommation-electrique-home-assistant/papp-courbe-24h.webp",
            "alt": "Courbe Home Assistant de la puissance apparente PAPP d’un compteur Linky sur 24 heures, entre 0 et 7 000 VA.",
            "width": 1476,
            "height": 993,
            "caption": [
              "Puissance apparente ",
              { "text": "PAPP", "code": true },
              " sur les dernières 24 heures, en mode historique : l’axe est gradué en VA, pas en watts. Capture Home Assistant de Gérald, 9 décembre 2026, vers 16 h 38, heure de Paris."
            ]
          },
          {
            "type": "p",
            "parts": [
              { "text": "Ce que la courbe montre, et ce qu'elle ne dit pas.", "strong": true },
              " Lecture approximative sur l'axe : un palier vers 5 800 à 6 000 VA d'environ 22 h à 2 h 30, un second vers 3 600 VA jusque vers 6 h, puis un creux de 200 à 400 VA en début de matinée ; en fin de matinée et l'après-midi, des pointes brèves montent jusqu'à environ 4 100 VA. Le compteur dit quand le logement consomme, pas quel appareil : pour attribuer un palier, il faut isoler l'appareil avec une prise à mesure (§6). Et ce sont des VA : pour la facture, ce sont les index en kWh qui comptent."
            ]
          }
        ]
      },
      {
        "id": "section-3",
        sources: [
          { label: "Home Assistant — utiliser un capteur de puissance dans le tableau Énergie", url: "https://www.home-assistant.io/docs/energy/faq/" }
        ],
        "title": "4. Brancher le compteur dans le tableau de bord Énergie",
        "paragraphs": [
          "Quatre étapes, dans l'ordre :"
        ],
        "bullets": [
          "Associer le module au réseau Zigbee, dans Zigbee2MQTT (la compatibilité confirmée est celle de Zigbee2MQTT ; pour ZHA, vérifiez votre version avant d'acheter).",
          "Vérifier les entités : les index doivent apparaître en kWh et évoluer. Un index figé est un problème de portée ou de mode TIC, pas un problème Home Assistant.",
          "Déclarer le capteur dans le tableau de bord Énergie, côté « consommation du réseau ». Home Assistant attend un capteur d'énergie en kWh ; la documentation officielle précise qu'un capteur de puissance en W doit d'abord être converti (intégrale).",
          "Laisser tourner quelques jours. Les statistiques long terme se construisent dans la durée : le premier graphe n'a aucune valeur de référence."
        ]
      },
      {
        "id": "section-4",
        "title": "5. Chiffrer en euros",
        "paragraphs": [
          "Home Assistant convertit des kWh en euros si vous lui donnez le prix du kWh, en prix fixe ou via une entité qui suit votre tarif. Sans ce prix, vous avez un compteur, pas un budget.",
          "Repère de calcul, à adapter à votre contrat : coût = énergie (kWh) × prix du kWh. Exemple : 2 000 W pendant 2 h = 4 kWh, et 4 kWh × 0,25 €/kWh = 1,00 € (0,25 € est un exemple, pas un tarif).",
          "En heures pleines / heures creuses, le prix change selon la période. Le module expose la période tarifaire, ce qui permet de séparer les deux dans les automatisations ; le tableau de bord Énergie, lui, reste juste si vous lui fournissez le bon prix au bon moment."
        ]
      },
      {
        "id": "section-5",
        "title": "6. Mesurer un appareil précis",
        "paragraphs": [
          "La prise à mesure donne la puissance, le courant, la tension et l'énergie de l'appareil branché dessus, et Zigbee2MQTT la reconnaît sans passer par l'application du fabricant. Elle complète le compteur : lui valide le total, les prises expliquent les postes. Trois usages typiques :"
        ],
        "bullets": [
          "Un radiateur d'appoint : la prise 16 A suffit pour un appareil de 2 000 W (environ 8,7 A). Un modèle de 2 500 W approche 11 A : la marge se réduit, et un chauffage qui consomme autant mérite une vérification de la prise et de la ligne.",
          "Un appareil à cycle (lave-linge, sèche-linge) : vous obtenez l'énergie du cycle, pas son coût exact si le tarif change en cours de route.",
          "Le talon de consommation : la somme des prises installées sur les veilles et le réseau, à comparer avec le chiffre du compteur."
        ]
      },
      {
        "id": "section-6",
        "title": "7. Trois erreurs qui faussent le suivi",
        "paragraphs": [],
        "bullets": [
          "Confondre VA et W. Un onduleur, un moteur ou une alimentation à découpage affichent une puissance apparente supérieure à la puissance réelle. Ne comparez pas une mesure en VA avec la puissance inscrite sur la plaque d'un appareil.",
          "Oublier le prix. Un tableau de bord en kWh ne dit rien de la facture. Le prix du kWh, l'abonnement et les taxes restent hors du calcul.",
          "Comparer un index à une facture sans tenir compte du décalage. Le relevé du fournisseur, la date de facturation et les estimations ne tombent pas au même moment. Un écart de quelques jours est normal ; un écart structurel mérite de vérifier le mode TIC."
        ]
      },
      {
        "id": "section-7",
        "title": "8. Questions fréquentes",
        "paragraphs": [
          "Faut-il un électricien pour le ZLinky ? Non : il se clipse sur la prise TIC, si le compteur est accessible. Le second point est la vraie contrainte, pas le raccordement.",
          "Mon compteur est en limite de propriété, est-ce rédhibitoire ? Souvent, oui, à cause de la portée Zigbee. Testez avec un routeur intermédiaire avant d'acheter, ou partez sur une prise à mesure pour les appareils qui vous intéressent.",
          "Le ZLinky fonctionne-t-il avec ZHA ? La compatibilité confirmée par la fiche est Zigbee2MQTT. Pour ZHA, vérifiez la version et le convertisseur avant l'achat : DomoKlub ne l'affirme pas pour ce module.",
          "Peut-on suivre le chauffage sans Linky ? Oui, avec une prise à mesure par appareil : voir la réserve sur le conditionnement de la référence citée en §1. Vous perdez la vue d'ensemble, vous gagnez le détail.",
          "Pourquoi mon total diffère de la facture ? Parce que la facture inclut l'abonnement et les taxes, et parce que les dates de relevé diffèrent. Le compteur mesure des kWh, pas des euros."
        ]
      },
      {
        "id": "section-8",
        "title": "Sources",
        "paragraphs": [
          "Fiche documentaire : DomoKlub n'a pas réalisé de mesure comparative pour ce guide. Les deux captures Home Assistant viennent du compteur de Gérald, relevé par un ZLinky le 9 décembre 2026 ; les autres valeurs de consommation citées sont des calculs, pas des relevés."
        ],
        "bullets": [
          "LiXee — documentation ZLinky TIC, reprise de la fiche produit DomoKlub vérifiée le 17/11/2026.",
          "Zigbee2MQTT — page du convertisseur ZLinky_TIC (index en kWh, PTEC, linky_mode historique/standard), consultée le 28/11/2026.",
          "Home Assistant — documentation « Home energy management » (capteur d'énergie en kWh, conversion d'un capteur de puissance), consultée le 28/11/2026.",
          "Fiches DomoKlub LiXee ZLinky TIC V2 et NOUS A7Z, vérifiées le 17/11/2026."
        ]
      }
    ],
    "relatedProducts": [
      "lixee-zlinky-tic",
      "nous-a7z"
    ],
    "relatedArticles": [
      "zlinky-ou-shelly-pro-3em"
    ],
    "publishedAt": "2026-11-28T12:00:00+01:00",
    "updatedAt": "2026-12-13T12:00:00+01:00",
    "ogImage": {"src": "/guides/suivre-consommation-electrique-home-assistant/og-conso-ha-1200x630.jpg", "width": 1200, "height": 630, "alt": "Cartes Home Assistant d’un compteur Linky relevé par un ZLinky : intensité, puissance apparente, option tarifaire, période en cours et courbe sur 24 heures."},
    "decisionTable": {
      "title": "1. Ce que chaque méthode mesure vraiment",
      "columns": [
        "Produit",
        "Données mesurées",
        "Méthode",
        "Installation",
        "Limites"
      ],
      "note": [
        "Vous voulez suivre la puissance par phase ? ",
        { "text": "Comparez le ZLinky et le Shelly Pro 3EM", "to": "/guides/zlinky-ou-shelly-pro-3em" },
        "."
      ],
      "rows": [
        [
          { "text": "LiXee ZLinky TIC V2", "to": "/produits/lixee-zlinky-tic" },
          "Index de consommation (kWh), puissance apparente, période tarifaire",
          "Module sur la prise TIC du Linky",
          "Se clipse sur le compteur, aucun câblage",
          "Le détail par appareil"
        ],
        [
          { "text": "NOUS A7Z", "to": "/produits/nous-a7z" },
          "Puissance, courant, tension, énergie d'un seul appareil",
          "Prise connectée à mesure",
          "Se branche entre la prise murale et l'appareil",
          "Rien de ce qui n'est pas branché dessus"
        ],
        [
          "Hors sélection DomoKlub",
          "Courant sur un circuit, souvent au tableau",
          "Pince ampèremétrique",
          "Ouverture du tableau, donc électricien",
          "La tension et le facteur de puissance sans second capteur"
        ]
      ]
    }
  },
  {
    ...base,
    documentId: 'local-guide-zha-ou-zigbee2mqtt', type: 'guide', topic: 'zigbee', slug: 'zha-ou-zigbee2mqtt',
    // Title, meta et chapeau réécrits le 07/12/2026 (lot SEO mois 1, GO Blaise) ; sources ZHA et Zigbee2MQTT relues le même jour.
    // 16/12/2026 : « vs » dans le title (70 recherches/mois contre 40 pour « ou », OpenSEO) ; sections Zigbee/Z2M et migration,
    // questions affichées par Google sur ces requêtes. Mesure de l'effet à partir du 10/01/2027.
    updatedAt: '2026-12-16T12:00:00+01:00',
    title: 'ZHA ou Zigbee2MQTT : lequel choisir pour Home Assistant ?',
    seoTitle: 'ZHA vs Zigbee2MQTT (Z2M) : lequel choisir ? · DomoKlub',
    excerpt: 'ZHA est intégré à Home Assistant, Zigbee2MQTT (Z2M) ajoute MQTT et une interface dédiée. Lequel choisir, avec quel dongle, et comment passer de l’un à l’autre.',
    intro: 'ZHA est intégré à Home Assistant : rien à installer, et c’est le choix le plus simple pour un premier réseau. Zigbee2MQTT ajoute un broker MQTT, une interface dédiée et davantage de réglages par appareil. La décision se prend avant l’achat du dongle : changer de logiciel ensuite oblige en général à réassocier tous les appareils.',
    decisionTable: { title: 'ZHA ou Zigbee2MQTT selon votre profil', columns: ['Votre situation', 'Logiciel conseillé', 'Pourquoi'], note: [
      'Vous créez votre premier réseau ? ',
      { text: 'Comparez les trois coordinateurs Zigbee', to: '/guides/choisir-coordinateur-zigbee-home-assistant' },
      '. Pour Zigbee2MQTT, consultez aussi ',
      { text: 'l’avis de Gérald sur le SONOFF ZBDongle-P', to: '/produits/sonoff-zbdongle-p' },
      ', utilisé chez lui avec une vingtaine d’appareils.'
    ], rows: [
      ['Première installation, peu d’appareils', 'ZHA', 'Intégré, aucun broker MQTT à installer'],
      ['Appareils Tuya, Aqara ou peu courants', 'Zigbee2MQTT', 'Base d’appareils et convertisseurs très fournie, à vérifier modèle par modèle'],
      ['Zigbee utilisé hors de Home Assistant', 'Zigbee2MQTT', 'Fonctionne avec tout système qui parle MQTT'],
      ['Envie de tout gérer dans une seule interface', 'ZHA', 'Appareils, groupes et migration de dongle dans Home Assistant'],
      ['Réglages fins par appareil, mises à jour OTA', 'Zigbee2MQTT', 'Interface web dédiée avec options détaillées']
    ] },
    sections: [
      { id: 'reponse-courte', title: 'La réponse courte', paragraphs: [
        'Les deux logiciels pilotent le même type de matériel : un coordinateur Zigbee branché sur la machine Home Assistant, et vos appareils Zigbee associés à ce coordinateur. La différence se situe dans la façon de gérer le réseau et la compatibilité des appareils.',
        'ZHA (Zigbee Home Automation) est l’intégration Zigbee native de Home Assistant. Zigbee2MQTT est un projet séparé qui traduit les messages Zigbee en messages MQTT ; Home Assistant les récupère ensuite grâce à son intégration MQTT. Un même dongle ne peut pas servir aux deux en même temps.'
      ] },
      { id: 'zigbee-zigbee2mqtt', title: 'Zigbee, ZHA, Zigbee2MQTT : qui fait quoi ?', paragraphs: [
        'Zigbee est le protocole radio : la langue que parlent vos capteurs, ampoules et modules. Il ne fait rien seul : il faut un coordinateur (le dongle USB) et un logiciel qui gère le réseau.',
        'ZHA et Zigbee2MQTT sont deux logiciels qui jouent ce rôle. ZHA vit à l’intérieur de Home Assistant. Zigbee2MQTT (souvent abrégé Z2M) tourne à côté et publie chaque appareil sur un broker MQTT, que Home Assistant ou un autre système lit ensuite. Choisir entre les deux, c’est choisir le logiciel de gestion du réseau, pas le matériel Zigbee lui-même.'
      ] },
      { id: 'zha', title: 'ZHA : l’option la plus simple à démarrer', paragraphs: [
        'ZHA s’ajoute comme n’importe quelle intégration. Home Assistant détecte en général le dongle, crée le réseau et vous propose d’associer les appareils depuis Paramètres, Appareils et services. Il n’y a ni broker MQTT ni second tableau de bord à maintenir.',
        'Pour les appareils qui ne respectent pas parfaitement le standard Zigbee, ZHA s’appuie sur des « quirks » (projet ZHA Device Handlers) qui corrigent leur comportement. Si un appareil n’est pas encore pris en charge, la documentation explique comment demander son ajout. ZHA propose aussi une procédure de migration vers un nouvel adaptateur, avec sauvegarde automatique, pour certains types de radio.'
      ], bullets: [
        'Points forts : installation intégrée, sauvegarde et migration de dongle depuis l’interface.',
        'Limites : moins de réglages avancés par appareil ; la prise en charge d’un modèle rare peut demander d’attendre un quirk.'
      ] },
      { id: 'zigbee2mqtt', title: 'Zigbee2MQTT : plus d’appareils et de réglages', paragraphs: [
        'Zigbee2MQTT nécessite trois éléments : le logiciel lui-même, un broker MQTT (Mosquitto est recommandé par le projet) et un adaptateur pris en charge. Sur Home Assistant OS, tout s’installe sous forme d’applications ; notre guide d’installation détaille les étapes.',
        'Son site publie une fiche par appareil supporté, avec les fonctions exposées : c’est le meilleur moyen de vérifier un modèle avant de l’acheter. Son interface web permet de gérer l’association, les mises à jour OTA et des options propres à chaque appareil. Comme il communique en MQTT, il peut aussi alimenter d’autres plateformes que Home Assistant.'
      ], bullets: [
        'Points forts : base d’appareils documentée, interface dédiée, indépendance vis-à-vis de Home Assistant.',
        'Limites : un composant de plus (broker MQTT) à maintenir et à sauvegarder.'
      ] },
      { id: 'materiel', title: 'Quel dongle pour chaque logiciel ?', paragraphs: [
        'Vérifiez la liste officielle du logiciel choisi avant tout achat. Home Assistant recommande son Connect ZBT-2 pour un nouveau réseau ZHA. Côté Zigbee2MQTT, les adaptateurs Texas Instruments de type zStack, comme le SONOFF ZBDongle-P, figurent dans la documentation des adaptateurs pris en charge.',
        'Chez l’éditeur, le ZBDongle-P fonctionne avec Zigbee2MQTT depuis juin 2025 sans problème signalé. Ce retour d’usage ne vaut pas test comparatif : il confirme seulement une configuration réelle qui fonctionne.'
      ] },
      { id: 'changer', title: 'Passer de ZHA à Zigbee2MQTT (ou l’inverse)', blocks: [
        { type: 'p', parts: [ 'C’est possible, mais ce n’est pas transparent. Aucune des deux documentations ne prévoit de bascule automatique entre les logiciels, et la FAQ de Zigbee2MQTT rappelle que changer la clé réseau ou l’identifiant de réseau (PAN ID) impose de réassocier tous les appareils. En pratique, on repart d’un nouveau réseau. La méthode la plus sûre :' ] },
        { type: 'ol', items: [
          [ 'Notez la liste de vos appareils et les automatisations qui utilisent leurs entités.' ],
          [ 'Supprimez l’intégration ZHA dans Paramètres, Appareils et services, pour libérer le dongle : un seul logiciel peut le piloter.' ],
          [ 'Installez le broker MQTT et Zigbee2MQTT en suivant ', { text: 'notre guide d’installation de Zigbee2MQTT', to: '/guides/installer-zigbee2mqtt' }, ', en indiquant le même dongle.' ],
          [ 'Réinitialisez puis réassociez chaque appareil, en commençant par ceux qui sont sur secteur et proches du coordinateur : ils serviront de relais aux capteurs à pile.' ],
          [ 'Redonnez aux entités leurs anciens noms pour que vos automatisations fonctionnent sans être réécrites.' ]
        ] },
        { type: 'p', parts: [ 'Le chemin inverse suit les mêmes étapes, en arrêtant Zigbee2MQTT avant d’ajouter ZHA. Avec une dizaine d’appareils, l’opération reste gérable en une soirée. Avec cinquante, mieux vaut bien choisir dès le départ.' ] }
      ] },
      { id: 'conseil', title: 'Notre conseil', blocks: [
        { type: 'p', parts: [ 'ZHA si vous débutez et utilisez des marques courantes. Zigbee2MQTT si vous savez déjà que vous aurez des appareils variés, ou si vous voulez un contrôle fin de chaque appareil.' ] },
        { type: 'p', parts: [ 'Chez l’éditeur, le réseau Zigbee tourne sous Zigbee2MQTT, y compris les douze modules de volets roulants décrits dans ', { text: 'notre guide des volets roulants Zigbee', to: '/guides/volets-roulants-zigbee-home-assistant' }, '.' ] }
      ] }
    ],
    relatedProducts: ['home-assistant-connect-zbt-2', 'sonoff-zbdongle-p', 'sonoff-dongle-pp10'],
    relatedArticles: ['installer-zigbee2mqtt', 'choisir-coordinateur-zigbee-home-assistant', 'ameliorer-portee-reseau-zigbee', 'matter-thread-zigbee-differences'],
    sources: [
      { label: 'Home Assistant — intégration ZHA', url: haZha },
      { label: 'Zigbee2MQTT — prise en main', url: z2mStart },
      { label: 'Zigbee2MQTT — adaptateurs pris en charge', url: z2mAdapters },
      { label: 'Zigbee2MQTT — FAQ, migration et réassociation', url: z2mFaq }
    ]
  },
  {
    ...base,
    documentId: 'local-guide-machine-home-assistant', type: 'guide', topic: 'home-assistant', slug: 'home-assistant-green-raspberry-pi-ou-mini-pc',
    // Titre et tableau d’achat du 07/12/2026 ; documentations Home Assistant (Green, Raspberry Pi, x86-64, machine virtuelle) relues ce jour.
    // 14/12/2026 : retour de Gérald sur son Mac mini 2012 sous Home Assistant OS (et non en machine virtuelle, erreur corrigée).
    updatedAt: '2026-12-14T12:00:00+01:00',
    title: 'Home Assistant Green, Raspberry Pi ou mini PC : quelle machine choisir ?',
    seoTitle: 'Home Assistant Green, Raspberry Pi ou mini-PC ? · DomoKlub',
    disclosureInHero: true,
    heroDisclosure: 'Les liens vers Domadoo et Amazon sont affiliés. Un achat après un clic peut rémunérer DomoKlub, sans surcoût pour vous.',
    excerpt: 'Box prête à l’emploi, Raspberry Pi à préparer ou mini PC plus puissant : comment choisir la machine qui fera tourner Home Assistant OS chez vous.',
    intro: 'Pour la plupart des foyers, Home Assistant Green est le choix le plus simple : le système est préinstallé et le matériel est conçu pour lui. Un Raspberry Pi 4 ou 5 convient si vous en avez déjà un. Un mini PC x86-64 se justifie si vous prévoyez des usages lourds, comme l’analyse vidéo locale ou de nombreuses applications. Un ancien ordinateur Intel peut aussi servir : l’éditeur utilise un Mac mini de 2012 depuis 2024.',
    // Tableau d'achat (lot ChatSEO du 07/12/2026, GO Nestor) : aucun prix ; liens vers les fiches existantes seulement.
    decisionTable: { title: 'Ce que chaque machine oblige à acheter en plus', offerProduct: 'home-assistant-green', columns: ['Machine', 'Ce qui est prévu', 'Ce qu’il reste à acheter', 'Pour qui c’est bloquant'], rows: [
      [{ text: 'Home Assistant Green', to: '/produits/home-assistant-green' }, 'Hub, câble Ethernet, alimentation 12 V 1 A avec adaptateurs, guide de démarrage', { prefix: 'Rien pour démarrer en filaire ; pour Zigbee ou Thread, un dongle USB comme le ', text: 'Home Assistant Connect ZBT-2', to: '/produits/home-assistant-connect-zbt-2' }, 'Ceux qui veulent du Zigbee sans dongle'],
      ['Raspberry Pi 4 ou 5 (2 Go de RAM minimum)', 'La carte seule', 'Alimentation adaptée, microSD 32 Go A2, lecteur de carte, câble Ethernet', 'Ceux qui comptent sur le Wi-Fi pendant l’installation : le câble est obligatoire'],
      ['Mini PC x86-64 ou ancien Mac Intel', 'La machine', 'Une clé USB d’au moins 8 Go pour l’installation', 'Ceux qui ne veulent pas toucher au BIOS (UEFI, Secure Boot désactivé) ; ceux dont le disque est en 4Kn'],
      ['Machine virtuelle', 'L’hôte déjà allumé et l’hyperviseur', 'Rien, si l’hôte réserve 2 Go de RAM et 2 processeurs virtuels', 'Ceux dont l’hôte ne transmet pas le port USB du dongle, ou s’éteint la nuit']
    ] },
    sections: [
      { id: 'green', title: 'Home Assistant Green : la voie la plus directe', paragraphs: [
        'La Green est fabriquée pour Home Assistant par Nabu Casa. Selon le fabricant, elle embarque un processeur Rockchip RK3566 quadricœur à 1,8 GHz, 4 Go de RAM et 32 Go de stockage eMMC. On la branche au réseau en Ethernet et sur secteur ; une connexion Internet est nécessaire pour la configuration initiale.',
        'Elle n’a pas de radio Zigbee ni Thread intégrée : prévoyez un coordinateur USB si vous utilisez ces protocoles. Son intérêt principal est l’absence de préparation : pas de carte à flasher, pas de boîtier ni d’alimentation à choisir.'
      ] },
      { id: 'raspberry', title: 'Raspberry Pi : intéressant si vous l’avez déjà', paragraphs: [
        'Home Assistant documente l’installation sur Raspberry Pi 5 ou 4, avec au moins 2 Go de RAM. Il faut flasher l’image du système sur une carte microSD, de préférence de classe A2, plus performante pour les petites lectures et écritures. Un câble Ethernet est requis pour l’installation.',
        'Acheté neuf avec son alimentation, son boîtier et un stockage de qualité, un Raspberry Pi n’est plus forcément moins cher que la Green. Il garde l’avantage de la polyvalence si vous l’avez déjà ou si vous aimez le matériel modulaire.'
      ] },
      { id: 'mini-pc', title: 'Mini PC x86-64 : pour les installations ambitieuses', paragraphs: [
        'Home Assistant OS s’installe sur la plupart des machines Intel ou AMD 64 bits capables de démarrer en UEFI, ce qui concerne la majorité des ordinateurs des dix dernières années selon la documentation. Certains SSD NVMe ou disques en secteurs natifs de 4K (4Kn) ne permettent pas le démarrage : évitez-les comme support système.',
        'Un mini PC apporte plus de puissance pour la vidéosurveillance locale, l’assistant vocal local ou de nombreuses applications. En contrepartie, l’installation demande de préparer le BIOS et d’écrire l’image du système sur le disque.'
      ] },
      { id: 'mac-mini', title: 'Chez Gérald : un Mac mini de 2012 reconverti', blocks: [
        { type: 'p', parts: 'Gérald fait tourner Home Assistant OS sur un Mac mini Intel de fin 2012, avec 8 Go de RAM et un disque de 320 Go. macOS a été effacé : la machine ne sert plus qu’à Home Assistant, avec le SONOFF ZBDongle-P branché directement sur l’un de ses ports USB 3, sans rallonge. Elle fonctionne ainsi depuis 2024 environ, sans problème rencontré. Pourquoi un Mac mini ? Pour l’esthétique : il est rangé dans le meuble télé, où son boîtier en aluminium s’intègre mieux qu’un mini PC ordinaire.' },
        { type: 'figure', src: '/guides/home-assistant-green-raspberry-pi-ou-mini-pc/mac-mini-meuble-tele.webp', width: 1200, height: 686,
          alt: 'Étagère en bois d’un meuble télé : le Mac mini argenté de 2012, l’antenne de la clé Zigbee qui dépasse derrière, et une petite plante dans un pot jaune.',
          caption: 'Le Mac mini de Gérald dans le meuble télé, où il fait tourner Home Assistant OS depuis 2024 environ. Photo : Gérald François.' },
        { type: 'p', parts: 'Il a suivi la méthode que la documentation de Home Assistant recommande pour les PC x86-64. On démarre Ubuntu en mode d’essai depuis une clé USB, on télécharge l’image generic-x86-64 de Home Assistant OS, puis on l’écrit sur le disque interne avec l’utilitaire Disques. Il n’y a pas d’installateur : l’image remplace tout le contenu du disque, donc sauvegardez d’abord ce que vous voulez garder.' },
        { type: 'figure', src: '/guides/home-assistant-green-raspberry-pi-ou-mini-pc/mac-mini-arriere-zbdongle-p.webp', width: 1200, height: 900,
          alt: 'Arrière du Mac mini : câble d’alimentation, ports HDMI et Thunderbolt libres, puis un câble USB et la clé SONOFF Zigbee 3.0 USB Dongle Plus avec son antenne.',
          caption: 'À l’arrière, la clé SONOFF ZBDongle-P est branchée directement sur un port USB 3, à côté d’un autre câble USB, sans rallonge. Le port Ethernet d’origine, hors service, reste vide : le réseau passe par un adaptateur USB. Photo : Gérald François.' },
        { type: 'p', parts: 'Prévoyez un câble Ethernet. Chez Gérald, le Mac mini doit être relié en filaire, et la documentation demande aussi un câble pour l’installation. Le port Ethernet d’origine de son Mac mini ne fonctionne plus : il passe par un adaptateur USB-Ethernet, sans souci. Sur une machine de cet âge, c’est une solution simple si un port est hors service. La consommation n’a pas été mesurée : Apple indique seulement une puissance continue maximale de 85 W pour ce modèle, une valeur de pointe et non de repos. Ce retour vaut pour cette machine ; vérifiez qu’un autre ordinateur démarre bien en UEFI avant de l’effacer.' }
      ] },
      { id: 'vm', title: 'Et une machine virtuelle ?', paragraphs: [
        'Si un serveur ou un ordinateur tourne déjà en permanence chez vous, Home Assistant OS peut fonctionner dans une machine virtuelle. Il faut alors transmettre le port USB du dongle à la machine virtuelle et s’assurer que l’ordinateur hôte reste allumé.'
      ] },
      { id: 'verdict', title: 'Notre recommandation', paragraphs: [
        'Vous débutez et voulez que ça marche : Home Assistant Green, plus un dongle Zigbee si vos appareils l’exigent. Vous avez un Raspberry Pi 4 ou 5 dans un tiroir : commencez avec lui, vous pourrez migrer plus tard grâce aux sauvegardes. Vous visez la vidéo locale ou un grand nombre d’intégrations : un mini PC x86-64.',
        'Dans tous les cas, Home Assistant OS reste le type d’installation recommandé par le projet pour la plupart des utilisateurs, car il gère les mises à jour et les applications.'
      ] }
    ],
    relatedProducts: ['home-assistant-green', 'home-assistant-connect-zbt-2', 'sonoff-zbdongle-p'],
    relatedArticles: ['installer-home-assistant', 'demarrer-home-assistant-green', 'zha-ou-zigbee2mqtt'],
    sources: [
      { label: 'Home Assistant — choisir son installation', url: haInstall },
      { label: 'Home Assistant — Green : caractéristiques', url: haGreen },
      { label: 'Home Assistant — installation sur Raspberry Pi', url: haRpi },
      { label: 'Home Assistant — installation sur x86-64', url: haX86 },
      { label: 'Home Assistant — installation dans une machine virtuelle', url: 'https://www.home-assistant.io/installation/linux/' },
      { label: 'Apple — caractéristiques du Mac mini (fin 2012)', url: appleMacMini2012 }
    ]
  },
  {
    ...base,
    documentId: 'local-guide-interrupteur-zigbee-neutre', type: 'guide', topic: 'eclairage', slug: 'interrupteur-zigbee-avec-ou-sans-neutre',
    // Title, meta et chapeau ajustés le 13/12/2026 d’après Search Console (page en position 10-25) ; faits inchangés.
    updatedAt: '2026-12-13T12:00:00+01:00',
    title: 'Interrupteur Zigbee sans neutre ou avec neutre : comment choisir ?',
    seoTitle: 'Interrupteur Zigbee sans neutre : quel module ? · DomoKlub',
    excerpt: 'Interrupteur Zigbee sans neutre : comment vérifier votre boîte d’encastrement et choisir entre SONOFF ZBMINIL2-E (sans neutre) et ZBMINIR2 (avec neutre).',
    intro: 'Pour un interrupteur Zigbee sans neutre, il faut un module conçu pour, comme le SONOFF ZBMINIL2-E, en tenant compte d’une charge minimale de 3 W. Si un fil neutre (en général bleu) est présent dans la boîte d’encastrement, un module avec neutre comme le SONOFF ZBMINIR2 est le plus polyvalent. Coupez toujours le courant au disjoncteur avant d’ouvrir, et faites appel à un électricien en cas de doute.',
    decisionTable: { title: 'Quel module selon votre boîtier ?', columns: ['Dans la boîte d’interrupteur', 'Module adapté', 'Point de vigilance'], rows: [
      ['Phase, retour lampe et neutre', { text: 'SONOFF ZBMINIR2 (neutre requis)', to: '/produits/sonoff-zbmini-r2' }, 'Charge maximale 10 A résistifs'],
      ['Phase et retour lampe uniquement', { text: 'SONOFF ZBMINIL2-E (sans neutre)', to: '/produits/sonoff-zbminil2-e' }, 'Charge minimale 3 W : attention aux petites LED'],
      ['Volet roulant motorisé', { text: 'SONOFF MINI-ZBRBS', to: '/produits/sonoff-mini-zbrbs' }, 'Moteur 1 A maximum, calibration du trajet'],
      ['Portail, chaudière, VMC (contact sec)', { text: 'NodOn SIN-4-1-20', to: '/produits/nodon-sin-4-1-20' }, 'Vérifier l’entrée de commande de l’équipement']
    ] },
    sections: [
      { id: 'pourquoi', title: 'Pourquoi le neutre change tout', paragraphs: [
        'Un module connecté doit rester alimenté en permanence pour écouter le réseau Zigbee, même lumière éteinte. Avec un neutre, il s’alimente directement entre phase et neutre. Sans neutre, il doit faire passer un très faible courant à travers l’ampoule : c’est pour cela que les modèles sans neutre imposent une charge minimale.',
        'Dans beaucoup de logements anciens, seuls la phase et le retour lampe arrivent à l’interrupteur ; le neutre est au plafond. Avant d’acheter, ouvrez le boîtier (courant coupé) ou consultez votre schéma électrique.'
      ] },
      { id: 'avec-neutre', title: 'Avec neutre : SONOFF ZBMINIR2', paragraphs: [
        'Le ZBMINIR2 est un micromodule Zigbee 3.0 qui se loge derrière l’interrupteur existant. SONOFF indique une charge maximale de 10 A résistifs et des dimensions de 39,5 × 33 × 16,8 mm. Le neutre est obligatoire.',
        'Alimenté en permanence, il agit aussi comme routeur Zigbee : comme la plupart des appareils Zigbee branchés sur secteur, il relaie le signal des autres appareils et renforce le maillage. Gérald l’utilise chez lui sans problème signalé.'
      ] },
      { id: 'sans-neutre', title: 'Sans neutre : SONOFF ZBMINIL2-E', paragraphs: [
        'Le ZBMINIL2-E (vendu aussi sous le nom Orb-ZBW1L) est un interrupteur Zigbee 3.0 qui ne nécessite pas de neutre. SONOFF annonce 6 A maximum en charge résistive et une charge minimale de 3 W. Sous ce seuil, de petites ampoules LED peuvent scintiller ou rester faiblement allumées.',
        'Gérald l’utilise également sans problème signalé, mais il n’a pas précisé la puissance des ampoules raccordées. Si votre point lumineux consomme très peu, vérifiez la notice avant d’acheter.'
      ] },
      { id: 'installation', title: 'Avant l’installation', paragraphs: [
        'Ces modules se raccordent au 230 V. Coupez le disjoncteur du circuit, vérifiez l’absence de tension et suivez la notice du fabricant. Si vous n’êtes pas à l’aise avec l’électricité, faites intervenir un professionnel : une erreur de câblage peut endommager le module ou créer un risque d’incendie.',
        'Côté domotique, il vous faut un coordinateur Zigbee et Home Assistant (avec ZHA ou Zigbee2MQTT). Les deux modules SONOFF sont documentés sur le site de Zigbee2MQTT.'
      ] }
    ],
    relatedProducts: ['sonoff-zbmini-r2', 'sonoff-zbminil2-e', 'philips-hue-dimmer-switch', 'sonoff-mini-zbrbs', 'philips-hue-white-e27'],
    relatedArticles: ['modules-zigbee-pour-debuter', 'zha-ou-zigbee2mqtt', 'ameliorer-portee-reseau-zigbee'],
    sources: [
      { label: 'SONOFF — manuel ZBMINIR2', url: relayManual },
      { label: 'SONOFF — manuel ZBMINIL2-E', url: orbManual },
      { label: 'SONOFF — manuel MINI-ZBRBS', url: blindManual },
      { label: 'NodOn — fiche technique SIN-4-1-20', url: nodonDoc }
    ]
  },
  {
    ...base,
    documentId: 'local-guide-portee-zigbee', type: 'guide', topic: 'zigbee', slug: 'ameliorer-portee-reseau-zigbee',
    // Title, meta et chapeau ajustés le 13/12/2026 d’après Search Console (page en position 10-25) ; faits inchangés.
    updatedAt: '2026-12-13T12:00:00+01:00',
    title: 'Étendre son réseau Zigbee : placement du dongle, routeurs et interférences',
    seoTitle: 'Étendre son réseau Zigbee et sa portée · DomoKlub',
    excerpt: 'Étendre un réseau Zigbee qui décroche : rallonge USB, ports USB 3, canal Wi-Fi et routeurs sur secteur. Les correctifs recommandés par ZHA et Zigbee2MQTT.',
    intro: 'Pour étendre un réseau Zigbee, commencez par le placement du coordinateur et le nombre de routeurs : c’est là que se jouent la plupart des problèmes de portée. Branchez le dongle sur une rallonge USB, loin des ports USB 3 et du routeur Wi-Fi, puis ajoutez des appareils Zigbee sur secteur, qui relaient le signal. Ce sont les deux premiers conseils des documentations ZHA et Zigbee2MQTT.',
    decisionTable: { title: 'Symptôme et premier correctif', columns: ['Symptôme', 'Cause fréquente', 'À essayer d’abord'], rows: [
      ['Appareils proches du dongle instables', 'Interférences USB 3 ou boîtier métallique', 'Rallonge USB blindée sur un port USB 2.0'],
      ['Appareils éloignés qui décrochent', 'Pas assez de routeurs', 'Ajouter un module ou une prise Zigbee sur secteur'],
      ['Coupures aux heures d’usage du Wi-Fi', 'Chevauchement Wi-Fi / Zigbee à 2,4 GHz', 'Fixer le canal Wi-Fi du routeur'],
      ['Appareil à pile qui ne répond plus', 'Pile faible ou routeur parent disparu', 'Remplacer la pile, réappairer près d’un routeur']
    ] },
    sections: [
      { id: 'dongle', title: 'Placer le dongle : la rallonge USB avant tout', paragraphs: [
        'La documentation de Home Assistant cite les ports USB 3.x, les périphériques et câbles USB 3 non blindés comme sources d’interférences bien connues pour les radios 2,4 GHz. Elle recommande d’éloigner l’adaptateur Zigbee avec une rallonge USB blindée suffisamment longue, branchée sur un port USB 2.0 ou un hub USB 2.0 alimenté.',
        'Zigbee2MQTT ajoute qu’orienter l’adaptateur tout en surveillant la valeur de qualité de liaison (linkquality) peut aider. Placez le dongle à l’écart des boîtiers métalliques, des disques durs et, si possible, à une position centrale du logement.'
      ] },
      { id: 'routeurs', title: 'Ajouter des routeurs : le maillage fait la portée', paragraphs: [
        'Zigbee est un réseau maillé : la plupart des appareils alimentés sur secteur jouent le rôle de routeurs et répètent le signal. Les capteurs à pile, eux, ne relaient rien. Un réseau composé surtout de capteurs à pile éloignés du coordinateur sera donc fragile.',
        'Un micromodule d’éclairage comme le SONOFF ZBMINIR2 ou une prise Zigbee comme la NOUS A7Z placée à mi-chemin suffit souvent à stabiliser une pièce difficile. Après l’ajout d’un routeur, il peut être utile de réappairer à proximité les appareils à pile qui décrochaient.'
      ] },
      { id: 'wifi', title: 'Cohabiter avec le Wi-Fi', paragraphs: [
        'Zigbee et le Wi-Fi 2,4 GHz partagent la même bande de fréquences. La documentation ZHA conseille de commencer par fixer un canal Wi-Fi statique sur votre box ou vos points d’accès, plutôt que de changer immédiatement le canal Zigbee.',
        'Changer le canal Zigbee est possible, mais Zigbee2MQTT prévient que cela peut obliger à réappairer certains appareils. Les autres équipements 2,4 GHz (Bluetooth, récepteurs de souris sans fil) peuvent aussi perturber le réseau.'
      ] },
      { id: 'diagnostic', title: 'Diagnostiquer avant d’acheter', blocks: [
        { type: 'p', parts: 'ZHA et Zigbee2MQTT proposent une carte du réseau qui montre les liaisons entre appareils et leur qualité. Repérez les appareils isolés ou reliés directement au coordinateur malgré la distance : c’est là qu’un routeur supplémentaire aura le plus d’effet.' },
        { type: 'figure', src: '/guides/ameliorer-portee-reseau-zigbee/carte-reseau-annotee.webp', alt: 'Carte du réseau Zigbee2MQTT annotée : le coordinateur, un routeur sur secteur et trois appareils terminaux rattachés à ce routeur, avec la qualité de chaque lien.', width: 1200, height: 795, caption: ['Carte du réseau Zigbee2MQTT de Gérald, recadrée et annotée : (1) le coordinateur ; (2) « Ilot », un routeur sur secteur, relié au coordinateur par un lien noté 216 / 255 ; (3) trois appareils terminaux rattachés à ce routeur, avec un ', { text: 'linkquality', code: true }, ' de 148, 207 et 116. Les autres noms d’appareils et de pièces sont masqués. Relevé unique du 10 décembre 2026, 14 h 18, heure de Paris : ce n’est pas une comparaison avant/après.'] },
        { type: 'p', parts: 'Si votre coordinateur est ancien, la documentation de Zigbee2MQTT recommande d’utiliser un adaptateur de la liste conseillée. Un dongle avec antenne externe, comme le SONOFF ZBDongle-P, est une option courante, mais le placement reste plus déterminant que la référence.' }
      ] }
    ],
    relatedProducts: ['sonoff-zbdongle-p', 'nous-a7z', 'sonoff-zbmini-r2', 'lixee-zlinky-tic'],
    relatedArticles: ['zha-ou-zigbee2mqtt', 'choisir-coordinateur-zigbee-home-assistant', 'modules-zigbee-pour-debuter'],
    sources: [
      { label: 'Home Assistant — ZHA : interférences et bonnes pratiques', url: haZha },
      { label: 'Zigbee2MQTT — améliorer la portée et la stabilité', url: z2mRange },
      { label: 'Zigbee2MQTT — adaptateurs pris en charge', url: z2mAdapters }
    ]
  },
  {
    ...base,
    documentId: 'local-comparatif-modules-zigbee', type: 'comparison', topic: 'zigbee', slug: 'modules-zigbee-pour-debuter',
    updatedAt: '2026-12-18T12:00:00+01:00',
    ogImage: { src: '/guides/modules-zigbee-pour-debuter/mini-zbrbs-boite-encastrement.webp', width: 1200, height: 1200, alt: 'Micromodule SONOFF MINI-ZBRBS câblé dans une boîte d’encastrement murale, voyant bleu allumé.' },
    title: 'Modules et capteurs Zigbee pour débuter avec Home Assistant : notre sélection',
    seoTitle: 'Modules Zigbee pour débuter : sélection · DomoKlub',
    excerpt: 'Éclairage, volets, portail, prises, compteur Linky, détecteurs : neuf appareils Zigbee utilisés chez l’éditeur, classés par usage, avec leurs limites.',
    intro: 'Pour équiper une maison en Zigbee, commencez par un bon coordinateur, puis choisissez chaque module selon l’usage et le câblage disponible. Les appareils ci-dessous sont utilisés par l’éditeur dans son installation Home Assistant et fonctionnent sans problème signalé. Il s’agit de retours d’usage, pas d’un banc d’essai comparatif : les caractéristiques citées viennent des fabricants.',
    decisionTable: { title: 'Quel appareil pour quel usage ?', columns: ['Usage', 'Appareil', 'Condition principale'], rows: [
      ['Réseau Zigbee (indispensable)', 'SONOFF ZBDongle-P', 'Compatible ZHA et Zigbee2MQTT ; rallonge USB conseillée'],
      ['Lumière avec neutre', 'SONOFF ZBMINIR2', 'Neutre requis, 10 A max.'],
      ['Lumière sans neutre', 'SONOFF ZBMINIL2-E', 'Charge minimale 3 W'],
      ['Volet roulant', 'SONOFF MINI-ZBRBS', 'Moteur 1 A max., calibration'],
      ['Portail, chaudière, VMC', 'NodOn SIN-4-1-20', 'Entrée contact sec sur l’équipement'],
      ['Ouverture de porte ou fenêtre', 'SONOFF SNZB-04P', 'Pile CR2477, écart de pose 20 mm max.'],
      ['Consommation d’un appareil', 'NOUS A7Z', '16 A max., sert aussi de routeur'],
      ['Consommation de la maison', 'LiXee ZLinky TIC', 'Compteur Linky à portée du réseau'],
      ['Présence et luminosité', 'Philips Hue Motion Sensor', 'Usage intérieur, 2 piles AAA']
    ] },
    sections: [
      { id: 'coordinateur', title: '1. Le coordinateur : SONOFF ZBDongle-P', paragraphs: [
        'Rien ne fonctionne sans coordinateur. Le ZBDongle-P (puce Texas Instruments CC2652P, antenne externe) est utilisé par l’éditeur avec Zigbee2MQTT depuis juin 2025, avec une mise en service jugée « plug and play ». Le Home Assistant Connect ZBT-2, recommandé par Home Assistant pour ZHA, est l’autre option à considérer.'
      ] },
      { id: 'eclairage', title: '2. L’éclairage : ZBMINIR2 ou ZBMINIL2-E', blocks: [
        { type: 'p', parts: 'Le choix dépend du fil neutre dans la boîte d’interrupteur. Avec neutre, le ZBMINIR2 (10 A résistifs) se glisse derrière l’interrupteur existant et sert aussi de routeur Zigbee. Sans neutre, le ZBMINIL2-E remplace l’interrupteur ; prévoyez au moins 3 W de charge pour éviter le scintillement des petites LED.' },
        { type: 'figure', src: '/guides/modules-zigbee-pour-debuter/zbminir2.webp', width: 1000, height: 1000,
          alt: 'Micromodule SONOFF ZBMINIR2 vu de face, avec ses six bornes N, N, L Out, L In, S1 et S2',
          caption: 'Un ZBMINIR2 de Gérald, avant la pose. Photo : Gérald François.' }
      ] },
      { id: 'volets', title: '3. Les volets : SONOFF MINI-ZBRBS', blocks: [
        { type: 'p', parts: 'Ce micromodule commande un moteur de volet roulant jusqu’à 1 A selon SONOFF. Dans Zigbee2MQTT, il expose ouverture, fermeture et position en pourcentage après une calibration du trajet. Vérifiez la place disponible derrière l’interrupteur de volet.' },
        { type: 'figure', src: '/guides/modules-zigbee-pour-debuter/mini-zbrbs-boite-encastrement.webp', width: 1200, height: 1200,
          alt: 'Micromodule SONOFF MINI-ZBRBS câblé dans une boîte d’encastrement murale, voyant bleu allumé',
          caption: 'Un des douze MINI-ZBRBS de Gérald, câblé dans sa boîte. Photo : Gérald François.' }
      ] },
      { id: 'contact-sec', title: '4. Portail, chaudière ou VMC : NodOn SIN-4-1-20', paragraphs: [
        'Ce module NodOn fournit un contact sec, c’est-à-dire un simple interrupteur sans tension que l’équipement interprète comme un ordre. Il convient aux portails, chaudières ou VMC qui disposent d’une entrée de commande prévue pour cela : vérifiez la notice de l’équipement avant d’acheter.'
      ] },
      { id: 'capteur', title: '5. Les ouvertures : SONOFF SNZB-04P', paragraphs: [
        'Ce capteur à pile CR2477 détecte l’ouverture d’une porte ou d’une fenêtre et signale aussi le sabotage selon Zigbee2MQTT. C’est la base d’automatisations simples : couper le chauffage fenêtre ouverte, allumer l’entrée, recevoir une alerte. Comme tout appareil à pile, il ne relaie pas le signal Zigbee.'
      ] },
      { id: 'prises', title: '6. Les prises et la consommation : NOUS A7Z et LiXee ZLinky', blocks: [
        { type: 'p', parts: 'La prise NOUS A7Z (16 A) mesure la consommation de l’appareil branché et renforce le maillage, comme tout appareil Zigbee sur secteur. Pour la consommation de toute la maison, le LiXee ZLinky se branche sur la téléinformation du compteur Linky et alimente le tableau de bord Énergie de Home Assistant. Gérald utilise les deux sans problème rencontré.' },
        { type: 'figure', src: '/guides/modules-zigbee-pour-debuter/zlinky-compteur-linky.webp', width: 1000, height: 1000,
          alt: 'Module LiXee ZLinky branché sur les bornes I1, I2 et A de la prise TIC du compteur Linky de Gérald',
          caption: 'Le ZLinky branché sur le compteur Linky de Gérald. Photo : Gérald François.' }
      ] },
      { id: 'presence', title: '7. La présence : Philips Hue Motion Sensor', blocks: [
        { type: 'p', parts: 'Les produits Hue sont des appareils Zigbee : le détecteur de mouvement Hue fonctionne avec Zigbee2MQTT sans pont Hue et remonte aussi luminosité et température. Gérald l’utilise pour éclairer son garage.' },
        { type: 'figure', src: '/guides/modules-zigbee-pour-debuter/hue-motion-sensor-garage.webp', width: 1000, height: 1000,
          alt: 'Détecteur Philips Hue Motion Sensor blanc fixé sur un rail au plafond du garage de Gérald',
          caption: 'Le détecteur Hue au plafond du garage de Gérald. Photo : Gérald François.' }
      ] },
      { id: 'ordre', title: 'Dans quel ordre équiper la maison ?', paragraphs: [
        'Commencez par le coordinateur et deux ou trois modules sur secteur répartis dans le logement : ils forment l’ossature du maillage. Ajoutez ensuite les capteurs à pile. Cet ordre évite la plupart des problèmes de portée décrits dans notre guide dédié.',
        'Pour les modules raccordés au 230 V, coupez le disjoncteur et suivez la notice ; en cas de doute, confiez l’installation à un électricien.'
      ] }
    ],
    relatedProducts: ['sonoff-zbdongle-p', 'sonoff-zbmini-r2', 'sonoff-zbminil2-e', 'sonoff-mini-zbrbs', 'nodon-sin-4-1-20', 'sonoff-snzb-04p', 'nous-a7z', 'philips-hue-motion-sensor', 'lixee-zlinky-tic', 'philips-hue-white-e27'],
    relatedArticles: ['interrupteur-zigbee-avec-ou-sans-neutre', 'ameliorer-portee-reseau-zigbee', 'zha-ou-zigbee2mqtt'],
    sources: [
      { label: 'SONOFF — manuel ZBMINIR2', url: relayManual },
      { label: 'SONOFF — manuel ZBMINIL2-E', url: orbManual },
      { label: 'SONOFF — manuel MINI-ZBRBS', url: blindManual },
      { label: 'SONOFF — manuel SNZB-04P', url: sensorManual },
      { label: 'NodOn — fiche technique SIN-4-1-20', url: nodonDoc },
      { label: 'Zigbee2MQTT — adaptateurs pris en charge', url: z2mAdapters }
    ]
  }
,
  // Comparatif documenté ZLinky / Shelly Pro 3EM (article A du plan J100 v5) : brouillon de Nestor, GO rédaction de Blaise
  // du 09/12/2026. Shelly Pro 3EM non testé par la rédaction : aucun lien marchand Shelly, aucun prix, aucun Review.
  // publishedAt / updatedAt : à aligner sur le jour réel de mise en ligne (jamais antérieur).
  {
    "documentId": "local-guide-zlinky-ou-shelly-pro-3em",
    "editorialStatus": "approved",
    "type": "guide",
    "topic": "energie",
    "slug": "zlinky-ou-shelly-pro-3em",
    "title": "ZLinky ou Shelly Pro 3EM : quel matériel pour suivre sa consommation ?",
    "seoTitle": "ZLinky ou Shelly Pro 3EM pour son Linky ? · DomoKlub",
    "excerpt": "ZLinky sans électricien ou Shelly Pro 3EM au tableau ? Ce que chacun mesure dans Home Assistant, Tempo, solaire et batterie : le bon choix selon votre Linky.",
    "intro": [
      "Le ",
      { "text": "ZLinky", "href": "https://www.domadoo.fr/fr/eco-energie/7492-lixee-module-tic-vers-zigbee-30-pour-compteur-linky-v2-zlinky-v4000-0014-3770014375179.html?domid=159" },
      " (lien affilié) suffit pour le total de la maison dans Home Assistant si le compteur est accessible et à portée Zigbee : il se clipse sur la prise TIC, sans électricien, et donne les index en kWh, la puissance apparente et la période tarifaire. Pour les watts par phase, le solaire ou une batterie Zendure, c’est le ",
      { "text": "Shelly Pro 3EM", "href": "https://www.awin1.com/cread.php?awinmid=121790&awinaffid=3176953&ued=https%3A%2F%2Fwww.shelly.com%2Ffr%2Fproducts%2Fshelly-pro-3em-v2" },
      " (lien affilié)."
    ],
    "editorialNote": [
      {
        "text": "Comparatif documenté : produit non testé par la rédaction.",
        "strong": true
      },
      " Le ZLinky est en service chez Gérald ; le Shelly Pro 3EM est décrit ici à partir de sa documentation officielle, sans mesure sur une installation. Les critères et les limites de cette comparaison sont écrits plus bas."
    ],
    "sections": [
      {
        "id": "mesures",
        "title": "1. Ce que chaque appareil mesure, et où",
        "blocks": [
          {
            "type": "table",
            "columns": [
              "Critère",
              "ZLinky TIC",
              "Shelly Pro 3EM"
            ],
            "rows": [
              [
                "Où il se branche",
                "Sur la prise de téléinformation (TIC) du Linky, se clipse ; aucun câblage",
                "Au tableau, sur rail DIN, avec trois pinces (transformateurs de courant) autour des conducteurs de phase"
              ],
              [
                "Ce qu'il voit",
                "Le logement entier, tel que le compteur le mesure",
                "Les trois phases, ou trois circuits distincts en monophasé"
              ],
              [
                "Grandeurs",
                "Index en kWh, puissance apparente instantanée en VA, dernier point de courbe de charge en W (mode standard), période tarifaire",
                "Puissance active et apparente en W et VA par phase, tension, courant, facteur de puissance, énergie"
              ],
              [
                "Cadence",
                "Puissance apparente remontée sur changement ; période tarifaire (lecture seule) interrogée toutes les 600 s ; en mode standard, puissance active en W = point de courbe de charge, moyenne de 30 min",
                "Remontée sur changement en local ; historique interne de 45 jours à la minute"
              ],
              [
                "Tarif",
                "La période tarifaire en cours, donc la couleur Tempo du jour",
                "Aucune notion de tarif"
              ],
              [
                "Injection solaire",
                "Oui, en mode TIC standard avec l'option production : VA injectée et index d'injection",
                "Oui, mesure dans les quatre quadrants, phase par phase"
              ],
              [
                "Dans Home Assistant",
                [
                  "Zigbee2MQTT (ZHA non confirmé par DomoKlub pour ce module ; voir ",
                  {
                    "text": "ZHA ou Zigbee2MQTT",
                    "to": "/guides/zha-ou-zigbee2mqtt"
                  },
                  ")"
                ],
                "Intégration Shelly officielle, en local, sans cloud"
              ],
              [
                "Électricien",
                "Non",
                "Oui, selon la notice Shelly"
              ]
            ]
          },
          {
            "type": "p",
            "parts": "Les prix du jour sont chez le marchand ; ce comparatif ne les reprend pas, parce qu'ils changent et qu'ils ne départagent pas ces deux matériels sur l'usage."
          }
        ]
      },
      {
        "id": "zlinky",
        "title": "2. Le ZLinky : la maison entière, sans toucher au tableau",
        "blocks": [
          {
            "type": "p",
            "parts": [
              "Le compteur Linky expose une ",
              {
                "text": "téléinformation client (TIC)",
                "strong": true
              },
              " : une liaison série filaire qui diffuse en continu les données du compteur, et qui alimente au passage le module. Le ZLinky se clipse sur cette prise, sans pile et sans coupure de courant à prévoir. C'est ce qui explique son intérêt : aucun électricien, aucun passage dans le tableau."
            ]
          },
          {
            "type": "p",
            "parts": [
              "Deux modes coexistent, et c'est le premier point à vérifier avant d'acheter. En ",
              {
                "text": "mode historique",
                "strong": true
              },
              ", le Linky restitue des trames proches des anciens compteurs ; en ",
              {
                "text": "mode standard",
                "strong": true
              },
              ", plus rapide, il expose davantage de données, dont les valeurs par phase. Les compteurs sortent d'usine en mode historique, et la bascule est réalisée par Enedis, pas depuis Home Assistant. Deux conséquences pratiques : les abonnements particuliers, comme les heures super creuses, exigent le mode standard, et la production solaire aussi."
            ]
          },
          {
            "type": "p",
            "parts": "Ce que le module remonte dans Zigbee2MQTT :"
          },
          {
            "type": "ul",
            "items": [
              [
                "les ",
                {
                  "text": "index de consommation en kWh",
                  "strong": true
                },
                " (par exemple ",
                {
                  "text": "EASF01",
                  "code": true
                },
                ", l'index 01) ;"
              ],
              [
                "la ",
                {
                  "text": "puissance apparente instantanée",
                  "strong": true
                },
                " en VA (",
                {
                  "text": "PAPP",
                  "code": true
                },
                " en mode historique, ",
                {
                  "text": "SINSTS",
                  "code": true
                },
                " en mode standard) ;"
              ],
              [
                "la ",
                {
                  "text": "période tarifaire",
                  "strong": true
                },
                " en cours (",
                {
                  "text": "PTEC",
                  "code": true
                },
                "), donc le repérage heures pleines / heures creuses et, en Tempo, la couleur du jour."
              ]
            ]
          },
          {
            "type": "p",
            "parts": [
              "En mode standard seulement, il expose aussi une puissance active en W (",
              {
                "text": "CCASN",
                "code": true
              },
              "), mais attention : ce n'est pas une mesure instantanée. C'est le dernier point complet de la courbe de charge, c'est-à-dire une moyenne sur la période d'enregistrement du compteur — 30 minutes pour un site BT ≤ 36 kVA dans la procédure Enedis. Un relevé en W qui bouge lentement, toutes les demi-heures, n'est pas un bug : c'est la nature de cette donnée. En mode historique, cette valeur n'existe pas : le module publie la même puissance apparente sous le nom PAPP, sans équivalent actif. C'est le cas du compteur de Gérald, dont les captures plus bas sont en mode historique."
            ]
          },
          {
            "type": "p",
            "parts": "Trois limites à connaître :"
          },
          {
            "type": "ul",
            "items": [
              [
                {
                  "text": "La portée Zigbee.",
                  "strong": true
                },
                " Le Linky est souvent en limite de propriété ou dans un coffret extérieur : c'est le principal échec d'installation. Testez avant d'acheter, ou prévoyez un routeur intermédiaire ; voir ",
                {
                  "text": "Améliorer la portée du réseau Zigbee",
                  "to": "/guides/ameliorer-portee-reseau-zigbee"
                },
                "."
              ],
              [
                {
                  "text": "Pas de détail par circuit.",
                  "strong": true
                },
                " Le compteur voit la maison entière. Pour isoler un appareil, il faut une prise à mesure ou une pince dédiée."
              ],
              [
                {
                  "text": "Le module route le Zigbee avec parcimonie.",
                  "strong": true
                },
                " À partir du firmware V7, il peut relayer jusqu'à cinq appareils, mais il est alimenté par le Linky avec très peu d'énergie : LiXee publie une version « Limited » pour les réseaux très maillés. Ce n'est pas un routeur à installer au fond du jardin."
              ]
            ]
          },
          {
            "type": "p",
            "parts": [
              {
                "text": "Ce que DomoKlub a réellement fait.",
                "strong": true
              },
              " Le module est branché sur le compteur de Gérald, intégré à Zigbee2MQTT sous le nom « Compteur » ; les données remontent dans Home Assistant sans incident signalé. Aucune comparaison avec les index d'une facture n'a été fournie, la fréquence de remontée n'a pas été mesurée, et aucune durée d'usage n'est documentée à ce jour. Pour le tutoriel d'intégration, voir ",
              {
                "text": "Suivre sa consommation électrique dans Home Assistant",
                "to": "/guides/suivre-consommation-electrique-home-assistant"
              },
              " et la fiche ",
              {
                "text": "LiXee ZLinky TIC V2",
                "to": "/produits/lixee-zlinky-tic"
              },
              "."
            ]
          },
{
            "type": "figure",
            "src": "/guides/zlinky-ou-shelly-pro-3em/ptec-periode-tarifaire.webp",
            "alt": "Carte Home Assistant en mode historique : entité PTEC à HPJW, période tarifaire en cours.",
            "width": 1476,
            "height": 363,
            "caption": [
              {
                "text": "Entité "
              },
              {
                "text": "PTEC",
                "code": true
              },
              " en mode historique, option Tempo : la période tarifaire du jour est HPJW. Capture Home Assistant du 9 décembre 2026, vers 16 h 38, heure de Paris."
            ]
          },
{
            "type": "figure",
            "src": "/guides/zlinky-ou-shelly-pro-3em/isousc-papp-optarif.webp",
            "alt": "Carte Home Assistant en mode historique : ISOUSC à 45 A, PAPP à 800 VA et OPTARIF à BBR(.",
            "width": 1476,
            "height": 651,
            "caption": [
              {
                "text": "ISOUSC",
                "code": true
              },
              " 45 A, ",
              {
                "text": "PAPP",
                "code": true
              },
              " 800 VA et ",
              {
                "text": "OPTARIF",
                "code": true
              },
              " « ",
              {
                "text": "BBR(",
                "code": true
              },
              " », en mode historique. La ligne « Compteur Courant » est l’entité ",
              {
                "text": "sensor.compteur_isousc",
                "code": true
              },
              " : l’intégration donne ce nom à plusieurs attributs de courant, ce n’est pas une intensité instantanée. PAPP est une mesure instantanée, 800 VA au moment de la capture ; hors pointes de la courbe, elle a varié entre 600 et 1 240 VA pendant la session. Capture Home Assistant du 9 décembre 2026, vers 16 h 38, heure de Paris."
            ]
          },
{
            "type": "figure",
            "src": "/guides/zlinky-ou-shelly-pro-3em/papp-courbe-24h.webp",
            "alt": "Courbe Home Assistant en mode historique de la puissance apparente PAPP sur 24 heures, entre 0 et 7 000 VA.",
            "width": 1476,
            "height": 993,
            "caption": [
              {
                "text": "Puissance apparente "
              },
              {
                "text": "PAPP",
                "code": true
              },
              " sur les dernières 24 heures, en mode historique : axe de 0 à 7 000 VA, avec les pointes de charge de la journée et la nuit précédente. Capture Home Assistant du 9 décembre 2026, vers 16 h 38, heure de Paris."
            ]
          },
{
            "type": "p",
            "parts": [
              {
                "text": "En mode historique, le compteur ne remonte que la puissance apparente en VA (PAPP), pas une puissance active en W :",
                "strong": true
              },
              " c’est pourquoi la courbe ci-dessus est graduée en VA, et pas en watts."
            ]
          },
{
            "type": "figure",
            "src": "/guides/zlinky-ou-shelly-pro-3em/linkquality.webp",
            "alt": "Entité linkquality de Zigbee2MQTT à 255 lqi.",
            "width": 1034,
            "height": 256,
            "caption": [
              {
                "text": "linkquality",
                "code": true
              },
              " : 255 lqi sur ce relevé, entre 200 et 255 le 9 décembre 2026, avec le module installé à l’extérieur. Capture de Gérald, depuis Zigbee2MQTT : l’entité linkquality n’a pas d’état dans Home Assistant."
            ]
          },
{
            "type": "p",
            "parts": [
              {
                "text": "Le lien radio tient à l’extérieur sur ce relevé : ",
                "strong": true
              },
              "le ",
              {
                "text": "linkquality",
                "code": true
              },
              " relevé le 9 décembre 2026 se situe entre 200 et 255 lqi, avec le module installé dehors, et les remontées continuent dans Home Assistant sans incident signalé."
            ]
          },
          {
            "type": "p",
            "parts": [
              {
                "text": "Voir le ZLinky sur la boutique Domadoo",
                "href": "https://www.domadoo.fr/fr/eco-energie/7492-lixee-module-tic-vers-zigbee-30-pour-compteur-linky-v2-zlinky-v4000-0014-3770014375179.html?domid=159"
              },
              " (lien affilié)."
            ]
          }
        ]
      },
      {
        "id": "shelly-pro-3em",
        "title": "3. Le Shelly Pro 3EM : les watts, phase par phase, au tableau",
        "blocks": [
          {
            "type": "p",
            "parts": [
              "Le Shelly Pro 3EM est un ",
              {
                "text": "compteur d'énergie triphasé",
                "strong": true
              },
              " au format rail DIN, qui mesure le courant de chaque phase avec des pinces (TC 120 A). Il mesure la puissance active et apparente, la tension, le courant, le facteur de puissance et l'énergie, par phase, et il stocke au moins 45 jours de données à la minute. Il communique en Wi-Fi ou en Ethernet, en local, avec une API, du MQTT et une intégration Home Assistant officielle. Ce n'est pas un relais : il mesure, il ne coupe rien."
            ]
          },
          {
            "type": "figure",
            "src": "/guides/zlinky-ou-shelly-pro-3em/shelly-pro-3em-v2.webp",
            "alt": "Shelly Pro 3EM v2 : module à rail DIN et trois pinces de mesure de courant.",
            "width": 1000,
            "height": 1000,
            "caption": "Shelly Pro 3EM v2 : le module au format rail DIN et ses trois pinces de mesure (TC 120 A). Visuel fourni par Shelly via le programme d’affiliation."
          },
          {
            "type": "p",
            "parts": "Deux usages distincts, selon le profil choisi :"
          },
          {
            "type": "ul",
            "items": [
              [
                "en ",
                {
                  "text": "triphasé",
                  "strong": true
                },
                ", il mesure les trois phases et donne un total ;"
              ],
              [
                "en ",
                {
                  "text": "monophasé",
                  "strong": true
                },
                ", il expose trois canaux séparés : de quoi suivre trois circuits différents, à condition que ces circuits passent par le tableau et que chacun porte au moins 500 W. Shelly indique un plancher de 500 W par canal pour la calibration entre canaux (« Channel-to-channel calibration minimum load 500 W per channel », base de connaissances, consultée le 09/12/2026). Un canal qui suivrait l'éclairage ou les veilles resterait sous ce seuil : mieux vaut viser chauffage, borne ou chauffe-eau qu'un « reste de la maison »."
              ]
            ]
          },
          {
            "type": "p",
            "parts": [
              "Sa précision est annoncée en ",
              {
                "text": "classe B",
                "strong": true
              },
              " pour l'énergie active, avec 1 % selon la validation interne de Shelly, et ±1 % entre 2 et 120 A. En dessous de 30 VA sur un canal, la puissance s'affiche mais l'énergie n'est plus cumulée : un appareil en veille n'est pas compté."
            ]
          },
          {
            "type": "p",
            "parts": "Les limites, dans l'ordre où elles se posent :"
          },
          {
            "type": "ul",
            "items": [
              [
                {
                  "text": "Il faut un neutre",
                  "strong": true
                },
                " et de la place pour un module de 19 mm dans le tableau, à proximité des conducteurs à mesurer."
              ],
              [
                {
                  "text": "L'installation est une intervention au tableau.",
                  "strong": true
                },
                " La notice Shelly demande un électricien qualifié, et DomoKlub ne donne aucune consigne de câblage au-delà de cette notice."
              ],
              [
                {
                  "text": "Il ne connaît pas le tarif.",
                  "strong": true
                },
                " Il mesure des watts et des kilowattheures, pas des euros ni des couleurs Tempo."
              ],
              [
                {
                  "text": "Il ne remplace pas le compteur Enedis.",
                  "strong": true
                },
                " C'est un appareil de mesure, pas un compteur de facturation."
              ]
            ]
          },
          {
            "type": "p",
            "parts": [
              "La boutique Shelly France vend ce modèle sous le nom « Shelly PRO 3EM 120A v2 » (même référence SPEM-003CEBEU). Le document Zendure cité en section 7, daté du 18 octobre 2024, parle du « Pro 3EM » sans mentionner cette version : vérifiez la compatibilité sur la fiche Zendure avant de vous décider."
            ]
          },
          {
            "type": "p",
            "parts": [
              {
                "text": "Voir le Shelly Pro 3EM sur la boutique Shelly",
                "href": "https://www.awin1.com/cread.php?awinmid=121790&awinaffid=3176953&ued=https%3A%2F%2Fwww.shelly.com%2Ffr%2Fproducts%2Fshelly-pro-3em-v2"
              },
              " (lien affilié)."
            ]
          }
        ]
      },
      {
        "id": "va-w-courbe-de-charge",
        "title": "4. VA, W et courbe de charge : le point qui change l'usage",
        "blocks": [
          {
            "type": "p",
            "parts": "Trois mots, trois usages :"
          },
          {
            "type": "ul",
            "items": [
              [
                "le ",
                {
                  "text": "watt (W)",
                  "strong": true
                },
                " est la puissance réelle, celle qui chauffe, éclaire ou fait tourner ;"
              ],
              [
                "le ",
                {
                  "text": "voltampère (VA)",
                  "strong": true
                },
                " est la puissance apparente, toujours supérieure ou égale au W ; le rapport entre les deux est le facteur de puissance ;"
              ],
              [
                "le ",
                {
                  "text": "kilowattheure (kWh)",
                  "strong": true
                },
                " est l'énergie, et c'est lui qui figure sur la facture."
              ]
            ]
          },
          {
            "type": "p",
            "parts": "La souscription, elle, est en kVA : c'est pour cela que le VA n'est pas une donnée inutile, il dit à quelle distance vous êtes de votre abonnement."
          },
          {
            "type": "p",
            "parts": "Exemple de calcul, reproductible : un appareil de 2 000 W avec un facteur de puissance de 0,9 appelle 2 000 ÷ 0,9 ≈ 2 222 VA. Un relevé en VA paraîtra donc supérieur à la plaque de l'appareil, sans que personne ne consomme davantage."
          },
          {
            "type": "p",
            "parts": "C'est ici que les deux matériels divergent vraiment :"
          },
          {
            "type": "ul",
            "items": [
              [
                "le ",
                {
                  "text": "ZLinky",
                  "strong": true
                },
                " donne le VA instantané, et le W seulement comme moyenne du dernier point de courbe de charge, en mode standard ;"
              ],
              [
                "le ",
                {
                  "text": "Shelly",
                  "strong": true
                },
                " donne le W et le VA instantanés, phase par phase, avec le facteur de puissance."
              ]
            ]
          },
          {
            "type": "p",
            "parts": "Pour comprendre une facture, les index en kWh suffisent. Pour savoir ce qui tourne à 19 h, ou ce que produit le solaire à midi, il faut des W instantanés. Pour vérifier la marge sous l'abonnement, le VA est la bonne unité — et les deux appareils le fournissent."
          }
        ]
      },
      {
        "id": "cadence",
        "title": "5. La cadence : ce que chacun peut attraper",
        "blocks": [
          {
            "type": "p",
            "parts": [
              "Le Linky calcule ses valeurs efficaces de tension et de courant toutes les secondes, puis diffuse ses trames en continu. Le ZLinky lit ces trames ; Zigbee2MQTT remonte la puissance apparente (",
              {
                "text": "PAPP",
                "code": true
              },
              " en mode historique, ",
              {
                "text": "SINSTS",
                "code": true
              },
              " en mode standard) sur changement et interroge la période tarifaire (",
              {
                "text": "PTEC",
                "code": true
              },
              "), en lecture seule, toutes les 600 secondes par défaut. La cadence utile dépend donc de la configuration du module et du compteur, pas d'une promesse de « temps réel »."
            ]
          },
          {
            "type": "p",
            "parts": [
              "Le Shelly remonte les changements en local et garde un historique à la minute. Un pic de deux minutes, four et borne de recharge en même temps, sera visible dans l'historique du Shelly. Sur le ZLinky en mode standard, la puissance en W est un point de courbe de charge, donc une moyenne sur 30 minutes pour un site BT ≤ 36 kVA : le pic y est lissé, pas manqué à l'interrogation. La puissance apparente (VA), elle, est remontée sur changement ; les valeurs en lecture seule, dont la période tarifaire (",
              {
                "text": "PTEC",
                "code": true
              },
              "), sont interrogées toutes les 600 s par défaut."
            ]
          },
          {
            "type": "p",
            "parts": "Est-ce grave ? Pour piloter Tempo, non : un changement de période tarifaire n'a pas besoin d'une résolution à la seconde, et un total de 30 minutes suffit à décider. Pour chasser un pic de puissance, oui : c'est un usage de compteur à pinces."
          }
        ]
      },
      {
        "id": "tempo",
        "title": "6. Tempo : qui connaît la couleur",
        "blocks": [
          {
            "type": "p",
            "parts": [
              "C'est l'argument le plus simple en faveur du ZLinky. La TIC transporte la ",
              {
                "text": "période tarifaire en cours",
                "strong": true
              },
              " (",
              {
                "text": "PTEC",
                "code": true
              },
              ") : heures pleines ou creuses, et en Tempo les six périodes (bleu, blanc, rouge, en HP et HC). Le module la remonte telle quelle, sans dépendance à un service extérieur. ",
              {
                "text": "PTEC",
                "code": true
              },
              " étant en lecture seule, Zigbee2MQTT l'interroge toutes les 600 s par défaut : la bascule peut apparaître avec quelques minutes de retard, sans conséquence à l'échelle d'une heure creuse. Selon le mode et le compteur, la couleur du lendemain est aussi disponible, mais elle n'est pas garantie partout : à vérifier chez vous avant d'en faire une automatisation critique."
            ]
          },
          {
            "type": "p",
            "parts": "Le Shelly, lui, ne sait rien du tarif. Pour connaître la couleur Tempo dans Home Assistant, il faut une intégration qui interroge RTE, par exemple l'intégration communautaire RTE Tempo, ou les données d'un fournisseur. Cela fonctionne, mais ajoute une dépendance et une configuration là où le ZLinky lit l'information sur le compteur."
          },
          {
            "type": "p",
            "parts": "Pour un foyer en Tempo qui veut décaler le lave-linge ou la recharge, le ZLinky est donc le chemin le plus court. Le Shelly reste le bon outil pour mesurer ce que ces décalages changent, en watts."
          }
        ]
      },
      {
        "id": "solaire-zendure",
        "title": "7. Solaire et batterie Zendure",
        "blocks": [
          {
            "type": "p",
            "parts": "Les deux appareils peuvent voir l'injection, mais pas au même niveau."
          },
          {
            "type": "p",
            "parts": [
              "Le ZLinky le fait en ",
              {
                "text": "mode standard",
                "strong": true
              },
              ", avec l'option production de Zigbee2MQTT : il expose alors la puissance apparente injectée et l'index d'injection, pour la maison entière. C'est suffisant pour suivre la production d'un kit et vérifier qu'elle est autoconsommée, pas pour savoir quelle phase produit."
            ]
          },
          {
            "type": "p",
            "parts": [
              "Le Shelly mesure l'injection par phase, dans les quatre quadrants. C'est aussi lui que Zendure documente comme compteur pour la ",
              {
                "text": "communication locale",
                "strong": true
              },
              " de la batterie Hyper 2000 : application au moins 5.3.0, firmware Master au moins 2.1.14, et uniquement le Pro 3EM — l'ancien Shelly 3EM ne fait que du cloud. Un seul Pro 3EM peut établir une liaison locale avec un Hyper 2000 ; le second passe par le cloud. La même liaison fonctionne avec Zenlink."
            ]
          },
          {
            "type": "p",
            "parts": "La boutique Shelly vend ce modèle en version v2, même code modèle SPEM-003CEBEU : vérifiez sa compatibilité avec la liaison locale Zendure, comme indiqué en section 3."
          },
          {
            "type": "p",
            "parts": "Autrement dit : si le projet est de piloter une batterie Zendure en local, le ZLinky n'entre pas dans la boucle, et le choix est vite fait. Sans batterie, l'argument tombe."
          }
        ]
      },
      {
        "id": "donnees-enedis",
        "title": "8. La troisième voie : les données Enedis, sans matériel",
        "blocks": [
          {
            "type": "p",
            "parts": "Il existe une option sans rien acheter : les données de comptage collectées par Enedis. La courbe de charge est enregistrée au pas de 30 minutes pour un site BT ≤ 36 kVA, avec une remontée quotidienne dans le système d'Enedis, après consentement du client. Vous obtenez l'historique, pas le direct : ni pilotage, ni détail par circuit, ni automatisation sur un pic."
          },
          {
            "type": "p",
            "parts": "C'est utile pour analyser un mois, comparer deux hivers ou vérifier une facture. Ce n'est pas un capteur Home Assistant."
          },
          {
            "type": "p",
            "parts": [
              "Pour replacer ce choix dans l'ensemble du sujet, voir le thème ",
              {
                "text": "Énergie",
                "to": "/themes/energie"
              },
              "."
            ]
          }
        ]
      },
      {
        "id": "tableau-de-decision",
        "title": "9. Tableau de décision",
        "blocks": [
          {
            "type": "table",
            "columns": [
              "Votre question",
              "Le bon matériel",
              "Pourquoi"
            ],
            "rows": [
              [
                "« Combien consomme la maison, sans électricien ? »",
                "ZLinky",
                "Se clipse sur la TIC, donne les index en kWh"
              ],
              [
                "« Je suis en Tempo et je veux automatiser »",
                "ZLinky",
                "La période tarifaire vient du compteur, sans intégration RTE"
              ],
              [
                "« Quelle phase produit, à midi ? »",
                "Shelly Pro 3EM",
                "W et VA par phase, dans les quatre quadrants"
              ],
              [
                "« Je veux piloter une batterie Zendure en local »",
                "Shelly Pro 3EM",
                "Seul Shelly pris en charge pour la liaison locale"
              ],
              [
                "« Je veux séparer chauffage, borne et maison »",
                "Shelly Pro 3EM",
                "Trois canaux en profil monophasé"
              ],
              [
                "« Je veux juste analyser ma consommation d'hier »",
                "Données Enedis",
                "Pas de matériel, mais pas de temps réel"
              ],
              [
                "« Mon Linky est loin, sans Zigbee »",
                "Shelly ou Enedis",
                "La portée est le point faible du ZLinky"
              ],
              [
                "« Je veux les deux »",
                "ZLinky + Shelly",
                "Rôles distincts : tarif et index d'un côté, puissance par phase de l'autre"
              ]
            ]
          }
        ]
      },
      {
        "id": "installation-securite",
        "title": "10. Installation et sécurité",
        "blocks": [
          {
            "type": "p",
            "parts": [
              {
                "text": "ZLinky.",
                "strong": true
              },
              " Pas d'électricien : le module se clipse sur la prise TIC, si le compteur est accessible. Le geste se limite à cette prise : on retire le cache prévu, on ne touche pas aux bornes de puissance. Si la LED reste éteinte après une mise à jour du compteur ou une coupure, LiXee conseille de débrancher le module au moins 30 minutes."
            ]
          },
          {
            "type": "p",
            "parts": [
              {
                "text": "Shelly Pro 3EM.",
                "strong": true
              },
              " La notice est explicite : le montage et le raccordement au réseau doivent être réalisés par un électricien qualifié, hors tension. Le module demande un neutre, trois pinces autour des conducteurs de phase, et ne doit pas être installé dans un endroit humide. Aucune consigne de câblage n'est donnée ici au-delà de cette notice : c'est le rôle de l'électricien qui intervient."
            ]
          },
          {
            "type": "p",
            "parts": [
              {
                "text": "Les deux.",
                "strong": true
              },
              " Dans un logement loué ou un immeuble collectif, le tableau et le compteur ne sont pas toujours accessibles. Vérifiez ce point avant de commander : c'est le seul blocage qui ne se règle pas avec un logiciel."
            ]
          }
        ]
      },
      {
        "id": "questions-frequentes",
        "title": "11. Questions fréquentes",
        "blocks": [
          {
            "type": "faq"
          }
        ]
      }
    ],
    "faq": [
      {
        "q": "Le Shelly Pro 3EM peut-il remplacer le Linky ?",
        "a": "Non. Il mesure, mais il ne facture pas : la facturation reste établie par le Linky posé par Enedis, seul compteur de référence du logement. Le ZLinky ne facture pas davantage."
      },
      {
        "q": "Quelle différence entre le Shelly 3EM et le 3EM Pro ?",
        "a": "Le Pro est au format rail DIN, avec Ethernet et une communication locale ; l'ancien 3EM, lui, ne fait que du cloud avec Zendure. Vérifiez la référence exacte sur la fiche du marchand."
      },
      {
        "q": "Le ZLinky donne-t-il des watts ?",
        "a": "En mode standard, oui : il donne le VA instantané et un W qui correspond au dernier point complet de la courbe de charge, donc une moyenne. En mode historique, seul le VA remonte (PAPP), sans puissance active. Dans les deux cas, ce n'est pas une puissance instantanée."
      },
      {
        "q": "Faut-il changer de compteur ou de contrat ?",
        "a": "Non. En revanche, le mode TIC (historique ou standard) peut devoir être changé par Enedis, notamment pour les heures super creuses ou la production solaire."
      },
      {
        "q": "Le ZLinky fonctionne-t-il en triphasé ?",
        "a": "Oui, en mode historique comme en mode standard, avec les valeurs par phase en standard. La production n'est disponible qu'en standard."
      },
      {
        "q": "Le Shelly fonctionne-t-il sans cloud ?",
        "a": "Oui : Wi-Fi ou Ethernet, API locale, MQTT, et intégration Home Assistant en local. Le cloud Shelly est une option, pas une obligation."
      },
      {
        "q": "Le Shelly est-il précis ?",
        "a": "Shelly annonce la classe B pour l'énergie active et 1 % selon sa validation interne, avec ±1 % entre 2 et 120 A. Ce n'est pas un instrument de laboratoire, c'est suffisant pour un suivi domestique."
      }
    ],
    "publishedAt": "2026-12-09T11:22:00+01:00",
    "updatedAt": "2026-12-09T18:35:00+01:00",
    "relatedArticles": ["suivre-consommation-electrique-home-assistant"],
    "documentaryComparison": true,
    "disclosureInHero": true,
    "heroDisclosure": "Ce guide contient quatre liens affiliés : deux vers la boutique Shelly (via Awin), deux vers Domadoo. Un achat par l’un d’eux, ou par la fiche DomoKlub liée, peut rémunérer DomoKlub, sans surcoût pour vous.",
    "ogImage": {"src": "/guides/zlinky-ou-shelly-pro-3em/og-papp-24h-1200x630.jpg", "width": 1200, "height": 630, "alt": "Courbe de la puissance apparente relevée sur 24 heures par un compteur Linky dans Home Assistant."},
    "sources": [
      {
        "label": "Enedis — sorties de télé-information client des compteurs Linky (Enedis-MOP-CPT_002E v1, 15/09/2025)",
        "url": "https://www.enedis.fr/media/2035/download"
      },
      {
        "label": "Shelly — base de connaissances « Shelly Pro 3EM » (SPEM-003CEBEU)",
        "url": "https://kb.shelly.cloud/knowledge-base/shelly-pro-3em"
      },
      {
        "label": "Shelly — documentation API Gen 2, « Shelly Pro 3 EM (400) »",
        "url": "https://shelly-api-docs.shelly.cloud/gen2/Devices/Gen2/ShellyPro3EM/"
      },
      {
        "label": "Shelly — « User and safety guide, Shelly Pro 3EM », version 2.0 (PDF)",
        "url": "https://kb.shelly.cloud/__attachments/a_86bf4e57c4a4c4ae040460c1ee19b9399a3baa2b5ca4e4929f709c374074814f/Shelly%20Pro%203EM%20multilingual%20printed%20user%20and%20safety%20guide.pdf"
      },
      {
        "label": "LiXee — README du projet Zlinky_TIC (GitHub)",
        "url": "https://github.com/fairecasoimeme/Zlinky_TIC"
      },
      {
        "label": "Zigbee2MQTT — page du convertisseur ZLinky_TIC",
        "url": "https://www.zigbee2mqtt.io/devices/ZLinky_TIC.html"
      },
      {
        "label": "Home Assistant — intégration Shelly",
        "url": "https://www.home-assistant.io/integrations/shelly/"
      },
      {
        "label": "Enedis — accès aux données des sites BT ≤ 36 kVA à compteur communicant (Enedis-NMO-CF_016E v2, 15/09/2025)",
        "url": "https://www.enedis.fr/media/2127/download"
      },
      {
        "label": "Zendure — « Communication locale Zendure Hyper 2000 et Shelly » (18 octobre 2024)",
        "url": "https://zendure.fr/blogs/news/communication-locale-zendure-hyper-2000-et-shelly"
      },
      {
        "label": "DomoKlub — fiche LiXee ZLinky TIC V2, retour d’usage de Gérald (vérifiée le 09/12/2026)",
        "url": "https://domoklub.fr/produits/lixee-zlinky-tic"
      }
    ],
    "sourcesNote": "Toutes consultées le 9 décembre 2026. Aucune page marchande n'a servi de source à un chiffre.",
    "closingNote": [
      {
        "text": "Comparatif documenté : le Shelly Pro 3EM n'a pas été testé par la rédaction. Les chiffres cités viennent des documents listés ci-dessus, pas d'une mesure.",
        "em": true
      }
    ]
  },
  // Article K (11/12/2026) : texte humanisé de Geraldo repris tel quel ; publishedAt à aligner sur le jour réel de mise en ligne.
  {
    "documentId": "local-guide-camera-tapo-home-assistant-sans-abonnement",
    "editorialStatus": "approved",
    "type": "guide",
    "topic": "securite",
    "slug": "camera-tapo-home-assistant-sans-abonnement",
    "disclosureInHero": true,
    "heroDisclosure": "Ce guide contient un lien affilié vers Amazon. Un achat par ce lien peut rémunérer DomoKlub, sans surcoût pour vous.",
    "title": "Caméra Tapo dans Home Assistant, sans abonnement : mon test",
    "seoTitle": "Tapo dans Home Assistant sans abonnement · DomoKlub",
    "ogImage": {"src": "/guides/camera-tapo-home-assistant-sans-abonnement/vue-de-jour-home-assistant-anonymisee.webp", "width": 1200, "height": 1026, "alt": "Vue en direct depuis la fiche de la caméra dans Home Assistant, avec le flux anonymisé."},
    "excerpt": "Ma Tapo C520WS tourne dans Home Assistant sans Tapo Care : flux local, ONVIF, clips sur microSD, mouvement reçu en 4 s environ (deux essais). Reolink en alternative.",
    "intro": "Ma Tapo C520WS V2 fonctionne dans Home Assistant sans Tapo Care. Le direct dans Home Assistant passe par le réseau local, les événements arrivent par ONVIF et les clips sont stockés sur la carte microSD. Sur deux essais, Home Assistant a reçu le mouvement environ 4 secondes après la détection par la caméra. Home Assistant envoie la commande d'allumage dès la réception de l'événement. Si vous voulez un enregistreur séparé, Reolink est l'alternative documentée, mais je ne l'ai pas testée.",
    "sections": [
      {
        "id": "tableau-de-decision",
        "title": "Tableau de décision",
        "blocks": [
          {
            "type": "table",
            "columns": [
              "Votre besoin",
              "Ce qu'il faut",
              "Pourquoi"
            ],
            "rows": [
              [
                "Voir la caméra dans Home Assistant, sans abonnement",
                "Tapo C520WS + compte caméra + intégration TP-Link Smart Home",
                "Testé : direct en local"
              ],
              [
                "Enregistrer sur détection sans payer",
                "Carte microSD, sans Tapo Care",
                "Testé : la boucle tourne avec les événements ONVIF"
              ],
              [
                "Déclencher une lumière la nuit",
                "Événement Cell Motion (intégration ONVIF) + condition nuit",
                "Testé : réception dans HA environ 4 s après la détection sur deux essais, commande d'allumage envoyée dès la réception ; extinction automatique après 2 min sans mouvement"
              ],
              [
                "Parler à travers la caméra",
                "L'appli Tapo",
                "Testé : la parole passe par l'appli. Depuis Home Assistant, le son arrive mais pas la parole (ONVIF Profile S)"
              ],
              [
                "Plusieurs caméras, historique long",
                "Enregistreur NVR, Reolink ou autre",
                "Documenté, non testé ici"
              ],
              [
                "Détection avancée locale",
                "Frigate",
                "Cité, non testé ici"
              ]
            ]
          },
          {
            "type": "p",
            "parts": "D'après TP-Link, les modèles sur batterie C410, C420 et C425 ne prennent pas en charge le flux RTSP."
          },
          {
            "type": "p",
            "parts": [
              {
                "text": "Voir la Tapo C520WS sur Amazon",
                "href": "https://www.amazon.fr/dp/B0CCW8GHT8?tag=domoklub-21"
              },
              " (lien affilié). La fiche Amazon ne précise pas la version matérielle livrée."
            ]
          }
        ]
      },
      {
        "id": "sans-abonnement",
        "title": "1. Ce que « sans abonnement » veut dire",
        "blocks": [
          {
            "type": "p",
            "parts": "Sans Tapo Care, je regarde le direct dans Home Assistant sur mon réseau local et la caméra enregistre les clips sur sa carte microSD. Pour faire pareil, il vous faut :"
          },
          {
            "type": "ul",
            "items": [
              "RTSP pour l'image en direct ;",
              "ONVIF pour les événements (mouvement, personne, véhicule) et parfois le contrôle ;",
              "un stockage local : une carte microSD dans la caméra ou un enregistreur NVR."
            ]
          },
          {
            "type": "p",
            "parts": "Tapo Care est une option payante de TP-Link. Chez moi, la caméra fonctionne sans, avec la carte microSD."
          }
        ]
      },
      {
        "id": "rtsp-onvif-profile-s",
        "title": "2. RTSP, ONVIF et Profile S en clair",
        "blocks": [
          {
            "type": "p",
            "parts": "RTSP transporte la vidéo : c'est l'adresse que Home Assistant utilise pour afficher l'image."
          },
          {
            "type": "p",
            "parts": "ONVIF est le protocole avec lequel la caméra annonce ses événements et ses capacités. C'est grâce à lui qu'un capteur de mouvement apparaît dans Home Assistant."
          },
          {
            "type": "p",
            "parts": "Profile S est le niveau d'ONVIF que les caméras Tapo implémentent. Il couvre la vidéo, l'audio entrant, la configuration réseau, les événements et l'orientation, mais pas la communication bidirectionnelle : depuis Home Assistant, vous entendez la caméra sans pouvoir lui parler."
          }
        ]
      },
      {
        "id": "tapo-care-microsd-onvif",
        "title": "3. Tapo Care, microSD et ONVIF : deux sur trois",
        "blocks": [
          {
            "type": "p",
            "parts": "D'après la FAQ TP-Link, Tapo Care (le nuage), la carte microSD et un logiciel tiers (NVR, NAS ou ONVIF) ne peuvent pas servir tous les trois en même temps, ni pour le direct ni pour l'enregistrement. Deux seulement fonctionnent ensemble."
          },
          {
            "type": "p",
            "parts": "Si la carte microSD et Tapo Care enregistrent déjà, l'enregistrement par le logiciel tiers est désactivé automatiquement. Souscrire l'abonnement peut donc couper ce que vous avez mis en place dans Home Assistant."
          },
          {
            "type": "p",
            "parts": "J'utilise la combinaison microSD + ONVIF, sans Tapo Care. Dans mon essai, la carte enregistre pendant que Home Assistant reçoit les événements et affiche le direct."
          }
        ]
      },
      {
        "id": "deux-integrations",
        "title": "4. Les deux intégrations de la Tapo C520WS V2",
        "blocks": [
          {
            "type": "figure",
            "src": "/guides/camera-tapo-home-assistant-sans-abonnement/tapo-c520ws-avant-toit.webp",
            "alt": "Tapo C520WS fixée sous l'avant-toit, à côté de la gouttière.",
            "width": 800,
            "height": 1067,
            "caption": "Ma Tapo C520WS V2, installée sous l'avant-toit."
          },
          {
            "type": "p",
            "parts": "J'ai testé une Tapo C520WS V2, firmware 1.2.7. TP-Link a publié la version 1.3.2 le 27 novembre 2026 (compatibilité avec les plateformes tierces améliorée) ; je ne l'ai pas encore testée. Dans mon installation, j'utilise deux intégrations : TP-Link Smart Home pour le direct et les réglages, et ONVIF pour les événements."
          },
          {
            "type": "p",
            "parts": "L'intégration officielle TP-Link Smart Home donne le direct avec le son, les commandes, l'orientation, la LED, le niveau de signal et les réglages de détection (mouvement, personnes, sabotage)."
          },
          {
            "type": "p",
            "parts": "L'intégration ONVIF apporte les événements Cell Motion, Person, Vehicle et Motion Alarm. Ce sont ces capteurs qui déclenchent les automatisations. ONVIF peut aussi afficher le direct, puisque la caméra y expose un flux HD et un flux SD, mais les réglages de la caméra passent par l'intégration TP-Link."
          },
          {
            "type": "p",
            "parts": "Vérifiez que l'entrée ONVIF est active (Paramètres → Appareils et services → ONVIF) : dans mon installation, le capteur Cell Motion utilisé par l'automatisation vient de l'intégration ONVIF."
          },
          {
            "type": "p",
            "parts": "Il y a deux identifiants. Votre compte TP-Link est celui de l'application Tapo ; le compte caméra se crée à part, dans la même application (menu Réglages avancés), avec son propre identifiant et son propre mot de passe. RTSP et ONVIF utilisent le compte caméra. L'intégration TP-Link Smart Home, elle, m'a demandé les deux."
          },
          {
            "type": "figure",
            "src": "/guides/camera-tapo-home-assistant-sans-abonnement/tapo-compte-camera.webp",
            "alt": "Écran Compte de la caméra dans l'application Tapo, avec le compte activé.",
            "width": 800,
            "height": 746,
            "caption": "Écran Compte de la caméra dans l'application Tapo, avec le compte activé."
          },
          {
            "type": "figure",
            "src": "/guides/camera-tapo-home-assistant-sans-abonnement/vue-de-jour-home-assistant-anonymisee.webp",
            "alt": "Vue en direct depuis la fiche de la caméra dans Home Assistant, avec le flux anonymisé.",
            "width": 1200,
            "height": 1026,
            "caption": "Vue en direct depuis la fiche de la caméra dans Home Assistant, avec le flux anonymisé."
          }
        ]
      },
      {
        "id": "mesures",
        "title": "5. Ce que j'ai mesuré",
        "blocks": [
          {
            "type": "p",
            "parts": "Le 10 décembre 2026, la carte microSD a enregistré 11 événements sur détection. J'en ai recoupé trois (22 h 56, 23 h 00 et 23 h 04) avec les mouvements que Home Assistant recevait au même moment par ONVIF. La carte tourne en boucle, sur détection, sans Tapo Care."
          },
          {
            "type": "figure",
            "src": "/guides/camera-tapo-home-assistant-sans-abonnement/chronologie-microsd-10-12-anonymisee.webp",
            "alt": "Chronologie microSD du 10 décembre avec les heures lisibles et les aperçus masqués.",
            "width": 800,
            "height": 1614,
            "caption": "Chronologie microSD du 10 décembre avec les heures lisibles et les aperçus masqués."
          },
          {
            "type": "p",
            "parts": "Sur deux essais, Home Assistant a reçu le mouvement environ 4 secondes après l'heure de détection enregistrée par la caméra (22 h 56 min 02 s puis 06 s, et 23 h 00 min 40 s puis 44 s). L'écart compare l'heure affichée par la caméra et celle de Home Assistant ; je n'ai pas vérifié que leurs horloges étaient synchronisées. Home Assistant envoie la commande d'allumage dès la réception de l'événement. La lumière s'éteint seule quand le capteur est resté au repos pendant 2 minutes ; je l'ai testé."
          },
          {
            "type": "p",
            "parts": "L'automatisation allume la lumière sur un mouvement Cell Motion, si la détection est activée et qu'il fait nuit. En mode restart, chaque nouveau mouvement relance l'attente. Cell Motion réagit aussi aux animaux et aux véhicules : à l'extérieur, Person Detection devrait limiter les fausses alertes (non testé)."
          },
          {
            "type": "p",
            "parts": "Voici le YAML de mon automatisation. Remplacez les noms d'entités par les vôtres."
          },
          {
            "type": "code",
            "text": "triggers:\n  - trigger: state\n    entity_id: binary_sensor.camera_mouvement\n    to: 'on'\nconditions:\n  - condition: state\n    entity_id: switch.camera_detection_mouvement\n    state: 'on'\n  - condition: state\n    entity_id: sun.sun\n    state: below_horizon\nactions:\n  - action: switch.turn_on\n    target:\n      entity_id: switch.eclairage_exterieur\n  - wait_for_trigger:\n      - trigger: state\n        entity_id: binary_sensor.camera_mouvement\n        to: 'off'\n        for: '00:02:00'\n  - action: switch.turn_off\n    target:\n      entity_id: switch.eclairage_exterieur\nmode: restart"
          },
          {
            "type": "figure",
            "src": "/guides/camera-tapo-home-assistant-sans-abonnement/figure-2-trace-home-assistant.webp",
            "alt": "Chronologie Home Assistant montrant l'allumage, l'attente et l'extinction automatique de la lumière.",
            "width": 1200,
            "height": 966,
            "caption": "Trace Home Assistant du 10 décembre 2026 à 23 h 27 min 49 s : la lumière s'allume, puis s'éteint seule après deux minutes sans mouvement."
          },
          {
            "type": "p",
            "parts": "Depuis Home Assistant, j'entends le son de la caméra mais je ne peux pas lui parler : ONVIF Profile S ne transporte pas la voix. Depuis l'appli Tapo, la parole fonctionne."
          }
        ]
      },
      {
        "id": "non-mesure",
        "title": "6. Ce que je n'ai pas mesuré",
        "blocks": [
          {
            "type": "ul",
            "items": [
              "La portée Wi-Fi : aucun test de distance ni d'obstacle.",
              "La vision de nuit, ni en portée ni en qualité d'image.",
              "Le taux de détection : faux positifs et faux négatifs ne sont pas chiffrés, et trois événements recoupés ne suffisent pas à juger la fiabilité.",
              "Le direct par ONVIF seul, sans l'intégration TP-Link.",
              "Tapo: Cameras Control, l'intégration communautaire disponible via HACS : je ne l'ai pas installée et je ne peux pas la comparer aux deux intégrations officielles."
            ]
          }
        ]
      },
      {
        "id": "reolink",
        "title": "7. Reolink, alternative documentée mais non testée",
        "sources": [
          {
            "label": "Documentation officielle de Home Assistant : intégration Reolink",
            "url": "https://www.home-assistant.io/integrations/reolink/"
          }
        ],
        "blocks": [
          {
            "type": "p",
            "parts": "Reolink figure dans la documentation officielle de Home Assistant, avec découverte automatique, et la marque a rejoint le programme « Works with Home Assistant » le 17 avril 2025. Ses caméras enregistrent sur carte microSD ou sur un enregistreur NVR. Je n'en ai pas testé. Reolink peut convenir si vous voulez un enregistreur séparé."
          }
        ]
      },
      {
        "id": "stockage-frigate",
        "title": "8. Stockage local et Frigate",
        "blocks": [
          {
            "type": "p",
            "parts": "Pendant le test, la carte microSD occupait 20,9 Go sur 55,3 Go, en boucle sur détection. Pour un historique plus long ou plusieurs caméras, un enregistreur NVR prend le relais."
          },
          {
            "type": "figure",
            "src": "/guides/camera-tapo-home-assistant-sans-abonnement/tapo-stockage-local.webp",
            "alt": "Écran Tapo montrant l'enregistrement local en boucle et le stockage utilisé.",
            "width": 800,
            "height": 835,
            "caption": "Écran Tapo montrant l'enregistrement local en boucle et le stockage utilisé."
          },
          {
            "type": "p",
            "parts": "Frigate est souvent cité pour la détection locale avancée dans Home Assistant. Je ne l'ai pas installé, et ce guide n'en explique pas la mise en place."
          }
        ]
      },
      {
        "id": "installation-securite",
        "title": "9. Installation et sécurité",
        "sources": [
          {
            "label": "Documentation officielle de Home Assistant : intégration ONVIF",
            "url": "https://www.home-assistant.io/integrations/onvif/"
          },
          {
            "label": "Documentation officielle de Home Assistant : intégration TP-Link Smart Home",
            "url": "https://www.home-assistant.io/integrations/tplink/"
          }
        ],
        "blocks": [
          {
            "type": "p",
            "parts": "J'ai suivi ces quatre étapes avec Home Assistant Core 2026.12.0 lors des essais du 10 décembre 2026 :"
          },
          {
            "type": "ol",
            "items": [
              "Créez le compte caméra dans l'application Tapo.",
              "Ajoutez l'intégration TP-Link Smart Home dans Home Assistant et contrôlez que le direct s'affiche.",
              "Ajoutez l'intégration ONVIF avec le compte caméra.",
              "Provoquez un mouvement devant la caméra et vérifiez que le capteur Cell Motion passe à l'état détecté."
            ]
          },
          {
            "type": "p",
            "parts": "Un compte caméra dédié isole la caméra de vos autres comptes, et vous pouvez le révoquer sans toucher au reste."
          },
          {
            "type": "p",
            "parts": "N'exposez pas le flux sur Internet par une redirection de port. Pour l'accès à distance, la FAQ TP-Link recommande un réseau privé virtuel (VPN) chiffré et déconseille d'exposer la caméra sur une IP publique pendant de longues périodes."
          }
        ]
      },
      {
        "id": "questions-frequentes",
        "title": "10. Questions fréquentes",
        "blocks": [
          {
            "type": "h3",
            "text": "Faut-il Tapo Care pour utiliser la caméra dans Home Assistant ?"
          },
          {
            "type": "p",
            "parts": "Non. La caméra fonctionne en local, avec la carte microSD, sans abonnement. Tapo Care ajoute le nuage, et peut désactiver l'enregistrement NVR ou ONVIF si la carte est aussi active."
          },
          {
            "type": "h3",
            "text": "Peut-on parler dans la caméra depuis Home Assistant ?"
          },
          {
            "type": "p",
            "parts": "Non, pas en ONVIF : le Profile S ne transporte pas la communication bidirectionnelle. Le son de la caméra arrive dans Home Assistant, mais pas la parole dans l'autre sens. Depuis l'appli Tapo, oui."
          },
          {
            "type": "h3",
            "text": "Pourquoi aucun capteur de mouvement n'apparaît dans Home Assistant ?"
          },
          {
            "type": "p",
            "parts": "Vérifiez que l'entrée ONVIF est active dans Paramètres → Appareils et services → ONVIF. Dans mon installation, le capteur Cell Motion utilisé par l'automatisation vient de l'intégration ONVIF."
          },
          {
            "type": "h3",
            "text": "Le flux vidéo est-il en haute définition dans Home Assistant ?"
          },
          {
            "type": "p",
            "parts": "La caméra expose deux flux, un HD et un SD. Le HD consomme plus de bande passante ; le SD suffit souvent pour une vignette de surveillance."
          },
          {
            "type": "h3",
            "text": "Quelle différence entre l'intégration TP-Link et ONVIF ?"
          },
          {
            "type": "p",
            "parts": "L'intégration TP-Link donne le direct, le son et les réglages. ONVIF donne les événements et peut aussi afficher le direct. Dans mon installation, j'utilise les deux."
          },
          {
            "type": "h3",
            "text": "Peut-on enregistrer sans carte microSD ?"
          },
          {
            "type": "p",
            "parts": "Oui, vers un enregistreur NVR ou un logiciel comme Frigate, mais l'enregistrement dépend alors de cette machine. Je n'ai pas testé cette configuration. La carte microSD reste le moyen le plus simple."
          }
        ]
      }
    ],
    "relatedProducts": [],
    "relatedArticles": [],
    "sources": [
      {
        "label": "TP-Link, « Comment visualiser le flux vidéo d'une caméra Tapo sur un PC, un NAS ou un NVR via RTSP/ONVIF », FAQ 2680",
        "url": "https://www.tp-link.com/fr/support/faq/2680/",
        "note": "port RTSP 554, flux stream1 en haute définition et stream2 en qualité standard, port de service ONVIF 2020, compte appareil photo obligatoire, absence de communication bidirectionnelle en Profile S ; modèles sur batterie C410, C420 et C425 sans flux RTSP."
      },
      {
        "label": "TP-Link, « Questions générales sur la visualisation des caméras Tapo via les protocoles RTSP/ONVIF », FAQ 4465",
        "url": "https://www.tp-link.com/fr/support/faq/4465/",
        "note": "Q2 (Tapo Care, carte SD et logiciel tiers, deux sur trois pour le direct comme pour l'enregistrement), Q6 (ports 2020 et 554), Q9 (accès à distance : VPN chiffré recommandé)."
      },
      {
        "label": "Home Assistant, intégration Reolink",
        "url": "https://www.home-assistant.io/integrations/reolink/",
        "note": "découverte automatique, entités, flux."
      },
      {
        "label": "Home Assistant, Reolink joins Works with Home Assistant, 17 avril 2025.",
        "url": "https://www.home-assistant.io/blog/2025/04/17/reolink-joins-works-with-home-assistant/",
        "note": ""
      },
      {
        "label": "Reolink, documentation des caméras RTSP",
        "url": "https://store.reolink.com/rtsp-camera/",
        "note": ""
      },
      {
        "label": "Reolink, compatibilité par modèle",
        "url": "https://support.reolink.com/articles/900000617826-Which-Reolink-Products-Support-CGI-RTSP-ONVIF/",
        "note": "stockage local, NVR, RTSP."
      },
      {
        "label": "TP-Link, téléchargements de la Tapo C520WS V2 (notes de version du firmware)",
        "url": "https://www.tp-link.com/fr/support/download/tapo-c520ws/v2/",
        "note": "version 1.3.2 Build 261029 publiée le 27 novembre 2026 : compatibilité avec les plateformes tierces améliorée."
      }
    ],
    "finalNote": [
      "J’utilise aussi la ",
      {
        "text": "sonnette vidéo Aqara G410",
        "to": "/produits/aqara-g410-select"
      },
      "."
    ],
    "sourcesNote": "Toutes consultées le 10 décembre 2026, FAQ 4465 relue le 11 décembre 2026.",
    "closingNote": [
      {
        "text": "Les mesures de latence, d'enregistrement simultané et de déclenchement viennent du relevé sur la Tapo C520WS V2 de Gérald, firmware 1.2.7. Reolink n'a pas été testée. Aucune page marchande ne sert de source à un chiffre.",
        "em": true
      }
    ],
    "publishedAt": "2026-12-11T12:00:00+01:00",
    "updatedAt": "2026-12-11T12:00:00+01:00"
  }
  
]
