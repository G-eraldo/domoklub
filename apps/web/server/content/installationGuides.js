// Guides pratiques fondés sur les documentations officielles consultées le 18 novembre 2026.
const publishedAt = '2026-11-18T12:00:00+01:00'

export const installationGuides = [
  {
    documentId: 'local-guide-installer-home-assistant', editorialStatus: 'approved',
    publishedAt, updatedAt: publishedAt, type: 'guide', topic: 'home-assistant', slug: 'installer-home-assistant',
    title: 'Installer Home Assistant : Green, Raspberry Pi, mini PC, VM ou Docker',
    seoTitle: 'Installer Home Assistant : toutes les méthodes · DomoKlub',
    excerpt: 'Home Assistant OS ou Container ? Choisissez selon votre matériel, suivez les étapes de la bonne installation et terminez la configuration commune.',
    intro: 'Il existe plusieurs façons de faire tourner Home Assistant. Le choix décisif est entre Home Assistant OS, conseillé pour la plupart des foyers, et Home Assistant Container, destiné aux personnes qui gèrent déjà un hôte Docker. Une fois le système lancé, la création du compte, les intégrations et les sauvegardes suivent le même parcours.',
    decisionTable: { title: 'Quelle installation choisir ?', columns: ['Votre situation', 'Méthode', 'Ce que vous gérez'], note: [
      'Vous hésitez encore sur le matériel ? ',
      { text: 'Comparez la Green, le Raspberry Pi et le mini PC', to: '/guides/home-assistant-green-raspberry-pi-ou-mini-pc' },
      ' avant de choisir votre méthode d’installation.'
    ], rows: [
      ['Vous voulez une box prête à l’emploi', 'Home Assistant Green avec OS préinstallé', 'Branchement réseau et configuration initiale'],
      ['Vous avez un Raspberry Pi, un Odroid ou un mini PC dédié', 'Home Assistant OS installé sur ce matériel', 'Image système, stockage et démarrage'],
      ['Vous avez un Mac, un PC Windows ou un serveur de virtualisation', 'Home Assistant OS dans une machine virtuelle', 'VM, réseau et éventuel passage USB'],
      ['Vous administrez déjà Docker sur Linux ou un NAS', 'Home Assistant Container', 'Hôte, mises à jour et services annexes']
    ] },
    sections: [
      { id: 'os-ou-container', title: 'Comprendre les deux types d’installation', paragraphs: [
        'Home Assistant OS comprend le système, Home Assistant et le Supervisor. Il propose les applications complémentaires depuis son interface, notamment celles utiles à MQTT. Green arrive avec OS installé ; sur Raspberry Pi, Odroid ou mini PC, vous installez une image adaptée ; sur Mac ou Windows, vous utilisez une machine virtuelle.',
        'Home Assistant Container exécute Home Assistant dans un conteneur sur un système que vous administrez. Il n’a pas de magasin d’applications Home Assistant. Si vous voulez Mosquitto ou Zigbee2MQTT, installez et maintenez ces services séparément. Les anciens guides « Core » ou « Supervised » ne décrivent plus les deux méthodes d’installation proposées par Home Assistant.'
      ] },
      { id: 'green', title: 'Avec Home Assistant Green ou Yellow', paragraphs: [
        'Sur Green, reliez le port Ethernet à votre réseau, puis branchez l’alimentation. Home Assistant OS est préinstallé : attendez la préparation et passez directement au premier accès décrit plus bas. Aucun ordinateur dédié ni image à écrire n’est nécessaire.',
        'Home Assistant Yellow Kit demande un module Compute Module 4 et un montage selon sa notice ; l’ancien Yellow Standard arrivait avec OS préinstallé. Une fois OS démarré, le parcours dans le navigateur est le même. Yellow intègre une radio Zigbee : vérifiez son usage avant d’acheter un autre coordinateur.'
      ] },
      { id: 'materiel-dedie', title: 'Sur Raspberry Pi, Odroid ou mini PC dédié', paragraphs: [
        'Raspberry Pi : prenez un Pi 4 ou 5 avec alimentation adaptée et stockage suffisant. Dans Raspberry Pi Imager, choisissez l’image Home Assistant OS correspondant exactement au modèle, écrivez-la sur le support, insérez-le, branchez Ethernet puis démarrez. L’écriture efface le support choisi.',
        'Odroid : téléchargez l’image destinée à votre modèle, écrivez-la sur microSD ou eMMC selon la notice officielle, puis démarrez avec réseau et alimentation. Mini PC x86-64 : vérifiez le démarrage UEFI, écrivez l’image Generic x86-64 sur le disque cible et redémarrez. Cette opération efface le disque cible : identifiez-le avant l’écriture.',
        'Dans ces trois cas, laissez l’appareil alimenté en permanence et suivez ensuite la même configuration initiale. Si le premier démarrage échoue, contrôlez d’abord l’image choisie, le support, l’alimentation et la connexion réseau.'
      ] },
      { id: 'machine-virtuelle', title: 'Dans une machine virtuelle sur Mac, Windows ou Linux', paragraphs: [
        'Téléchargez le disque Home Assistant OS au format prévu par votre hyperviseur, créez une VM 64 bits avec démarrage UEFI, au moins 2 Go de RAM et 2 processeurs virtuels, puis attachez ce disque. Configurez un réseau qui permette au navigateur de joindre la VM, démarrez-la et relevez son adresse locale.',
        'Sur Mac ou Windows, suivez la page officielle propre à votre système pour choisir le format et l’hyperviseur. Si vous prévoyez une clé Zigbee USB, vérifiez que l’hyperviseur sait la transmettre à la VM : elle doit être visible dans Home Assistant OS, pas seulement sur l’ordinateur hôte.'
      ] },
      { id: 'container', title: 'Avec Home Assistant Container sur Linux ou un NAS', paragraphs: [
        'Installez Docker sur l’hôte et suivez le fichier Compose de la documentation Home Assistant correspondant à votre plateforme. Préparez un dossier persistant pour la configuration, choisissez le fuseau horaire et un mode réseau adapté à la découverte de vos appareils. Démarrez le service, puis ouvrez l’adresse de l’hôte sur le port 8123.',
        'Conservez la configuration hors du conteneur et prévoyez les mises à jour de l’image, du système hôte et de vos autres services. Pour un dongle USB, la documentation explique comment exposer le périphérique au conteneur. Les applications Home Assistant OS ne sont pas disponibles sur cette méthode.'
      ] },
      { id: 'premiere-configuration', title: 'Premier accès et mise en route commune', paragraphs: [
        'Après un démarrage Home Assistant OS, ouvrez généralement http://homeassistant.local/ puis, si nécessaire, http://homeassistant.local:8123/ ou l’adresse IP locale de l’appareil. Pour Container, ouvrez http://ADRESSE-DE-L-HOTE:8123. La préparation initiale d’OS peut prendre plusieurs minutes.',
        'Dans l’écran d’accueil, créez le compte propriétaire ou restaurez une sauvegarde existante. Enregistrez les identifiants dans un endroit sûr. Renseignez ensuite l’emplacement, le pays et le fuseau horaire : ils servent notamment aux automatisations et aux unités affichées.'
      ], bullets: [
        'Ouvrez Paramètres → Appareils et services : examinez les intégrations détectées, puis ajoutez le modèle exact de votre premier appareil.',
        'Créez un premier tableau de bord simple et vérifiez qu’une commande ou une mesure remonte réellement avant d’ajouter d’autres équipements.',
        'Configurez une sauvegarde depuis Paramètres → Système → Sauvegardes et gardez une copie hors de l’appareil ; conservez la clé de chiffrement si elle est demandée.'
      ] },
      { id: 'zigbee-suite', title: 'Si vos appareils utilisent Zigbee', paragraphs: [
        'Home Assistant ne crée pas un réseau Zigbee direct sans coordinateur compatible, sauf si le matériel qui l’héberge en fournit déjà un. Choisissez ensuite ZHA ou Zigbee2MQTT pour ce réseau : les deux ne pilotent pas simultanément le même coordinateur.',
        'ZHA s’ajoute comme intégration Home Assistant. Zigbee2MQTT demande aussi un broker MQTT ; il peut être installé comme application sur Home Assistant OS ou séparément avec Container. Notre guide Zigbee2MQTT détaille ces parcours.'
      ] },
      { id: 'depannage', title: 'Vérifier que tout fonctionne', paragraphs: [
        'Si l’interface ne répond pas, vérifiez que l’appareil ou la VM a terminé son démarrage, qu’il est sur le même réseau local et que le port 8123 est accessible. Sur VM, vérifiez le mode réseau ; sur Container, contrôlez l’état du conteneur, ses journaux et son port.',
        'Si une intégration ne découvre aucun appareil, vérifiez sa fiche officielle et la connectivité locale de l’appareil. N’ouvrez pas le port 8123 sur Internet pour résoudre un problème local. Terminez par une sauvegarde et notez la méthode d’installation utilisée avant de passer à Zigbee ou Matter.'
      ] }
    ],
    relatedProducts: ['home-assistant-green'],
    relatedArticles: ['demarrer-home-assistant-green', 'installer-zigbee2mqtt', 'choisir-coordinateur-zigbee-home-assistant'],
    sources: [
      { label: 'Home Assistant — choisir une méthode d’installation', url: 'https://www.home-assistant.io/installation/' },
      { label: 'Home Assistant — Yellow et ses variantes', url: 'https://www.home-assistant.io/yellow/' },
      { label: 'Home Assistant — Raspberry Pi', url: 'https://www.home-assistant.io/installation/raspberrypi/' },
      { label: 'Home Assistant — mini PC x86-64 et Container', url: 'https://www.home-assistant.io/installation/generic-x86-64/' },
      { label: 'Home Assistant — machine virtuelle sur macOS', url: 'https://www.home-assistant.io/installation/macos/' },
      { label: 'Home Assistant — machine virtuelle sur Windows', url: 'https://www.home-assistant.io/installation/windows/' },
      { label: 'Home Assistant — première configuration', url: 'https://www.home-assistant.io/getting-started/onboarding/' },
      { label: 'Home Assistant — sauvegardes', url: 'https://www.home-assistant.io/common-tasks/general/backups/' }
    ]
  },
  {
    documentId: 'local-guide-installer-zigbee2mqtt', editorialStatus: 'approved',
    publishedAt, updatedAt: '2026-12-10T14:12:00+01:00', type: 'guide', topic: 'zigbee', slug: 'installer-zigbee2mqtt',
    ogImage: { src: '/guides/installer-zigbee2mqtt/z2m-parametres-mqtt.webp', width: 776, height: 374, alt: 'Paramètres MQTT de Zigbee2MQTT : sujet de base et serveur mqtt://core-mosquitto:1883.' },
    title: 'Installer Zigbee2MQTT : Home Assistant OS, Docker, Linux ou Windows',
    seoTitle: 'Installer Zigbee2MQTT : les méthodes · DomoKlub',
    excerpt: 'Application Home Assistant, Docker ou installation directe : choisissez le bon parcours, reliez MQTT et le coordinateur, puis associez un premier appareil.',
    intro: 'Zigbee2MQTT peut tourner sur le même appareil que Home Assistant ou sur une autre machine. Dans tous les cas, il lui faut un coordinateur Zigbee compatible et un broker MQTT accessible. L’installation change selon l’hôte ; la configuration du réseau Zigbee et son lien avec Home Assistant restent communs.',
    decisionTable: { title: 'Où installer Zigbee2MQTT ?', columns: ['Votre installation', 'Méthode', 'À prévoir'], rows: [
      ['Home Assistant OS, y compris Green ou VM', 'Application Zigbee2MQTT', 'Broker MQTT et accès au coordinateur'],
      ['Home Assistant Container ou serveur Docker', 'Conteneur Zigbee2MQTT séparé', 'Broker, stockage persistant, port web et périphérique USB'],
      ['Machine Linux sans Docker', 'Installation native Linux', 'Node.js, service au démarrage, broker et droits série'],
      ['PC Windows dédié', 'Installation native Windows', 'Broker, port COM et démarrage automatique']
    ] },
    sections: [
      { id: 'prerequis', title: 'Préparer les trois éléments indispensables', paragraphs: [
        'Choisissez un coordinateur dans la liste officielle Zigbee2MQTT et vérifiez son firmware ainsi que son type de pilote, par exemple zstack ou ember. Une clé déjà utilisée par ZHA doit être libérée : un seul logiciel peut ouvrir le même port série à la fois. Un câble prolongateur USB aide à éloigner la radio des interférences.',
        'Installez un broker MQTT, par exemple Mosquitto, puis vérifiez son adresse et ses identifiants. Home Assistant et Zigbee2MQTT doivent pouvoir joindre ce broker. Notez aussi où sera conservé le dossier de données Zigbee2MQTT : il contient la configuration et les informations du réseau.'
      ] },
      { id: 'application-ha', title: 'Méthode 1 : application sur Home Assistant OS', paragraphs: [
        'Dans Paramètres → Applications → Boutique d’applications, installez et démarrez d’abord Mosquitto broker si aucun broker MQTT n’existe. Ajoutez ensuite le dépôt officiel https://github.com/zigbee2mqtt/hassio-zigbee2mqtt dans les dépôts de la boutique. Installez l’application Zigbee2MQTT stable, démarrez-la et ouvrez son interface web.',
        'L’écran de démarrage propose normalement le coordinateur détecté. Sélectionnez le bon port et le bon type d’adaptateur, puis renseignez MQTT et validez. Si l’interface affiche 502 juste après le démarrage, patientez et rechargez ; si l’erreur persiste, consultez les journaux de l’application. Ce parcours n’existe pas dans Home Assistant Container, qui ne gère pas les applications.'
      ] },
      { id: 'docker', title: 'Méthode 2 : conteneur Docker', paragraphs: [
        'Sur un hôte Docker, lancez l’image officielle Zigbee2MQTT dans un conteneur séparé de Home Assistant et du broker MQTT. Dans votre configuration Docker, montez un dossier persistant sur /app/data, exposez le port de l’interface web 8080 et transmettez le coordinateur USB au conteneur. Utilisez le chemin stable /dev/serial/by-id/ sur l’hôte lorsque Linux le fournit.',
        'Démarrez le broker avant Zigbee2MQTT, ouvrez l’interface d’initialisation sur le port 8080 et renseignez l’adresse MQTT joignable depuis le conteneur. « localhost » à l’intérieur du conteneur désigne ce conteneur, pas forcément l’hôte ni le broker. Si le coordinateur est relié par Ethernet, utilisez son adresse réseau selon la documentation de l’adaptateur.'
      ] },
      { id: 'natif', title: 'Méthodes 3 et 4 : Linux ou Windows sans conteneur', paragraphs: [
        'Sous Linux, suivez le guide natif officiel pour installer Node.js et les dépendances, puis Zigbee2MQTT. Assurez l’accès de l’utilisateur au port série, démarrez une première fois pour ouvrir l’assistant et configurez ensuite un service qui le relance au démarrage. Le projet recommande Docker si vous pouvez l’utiliser, car il évite une partie de la maintenance Node.js.',
        'Sous Windows, installez d’abord le broker MQTT et, si nécessaire, le pilote du port COM de la clé. Suivez le guide Windows pour installer et démarrer Zigbee2MQTT, puis choisissez le port COM dans l’assistant. Prévoyez un démarrage automatique et une sauvegarde du dossier de données. D’autres voies officielles existent pour openHABian, FreeBSD jail et Kubernetes : utilisez leurs guides spécialisés.'
      ] },
      { id: 'assistant-initial', title: 'Configuration commune dans l’assistant initial', blocks: [
        { type: 'p', parts: 'Au premier lancement, l’assistant Zigbee2MQTT s’ouvre dans l’interface web, généralement sur le port 8080 hors application Home Assistant. Il peut détecter le coordinateur ; sinon, indiquez son chemin et le type d’adaptateur selon la fiche officielle. Sur Linux, privilégiez /dev/serial/by-id/ pour éviter qu’un changement de numéro ttyUSB ou ttyACM casse le démarrage.' },
        { type: 'p', parts: 'Renseignez l’adresse du broker MQTT et ses identifiants, activez l’interface web si vous voulez l’utiliser, puis activez l’intégration Home Assistant. Validez et attendez que les journaux confirment la connexion au coordinateur et au broker. La configuration est enregistrée dans configuration.yaml ; arrêtez Zigbee2MQTT avant toute modification manuelle de ce fichier.' },
        { type: 'figure', src: '/guides/installer-zigbee2mqtt/z2m-parametres-mqtt.webp', alt: 'Paramètres MQTT de Zigbee2MQTT : sujet de base et serveur mqtt://core-mosquitto:1883.', width: 776, height: 374, caption: ['Extrait de Zigbee2MQTT → Paramètres → MQTT, application sur Home Assistant OS : sujet de base laissé à sa valeur par défaut, ', { text: 'zigbee2mqtt', code: true }, ', et serveur ', { text: 'mqtt://core-mosquitto:1883', code: true }, ' (l’interface affiche les chiffres espacés). L’utilisateur et le mot de passe MQTT ne figurent pas dans la capture. Capture du 10 décembre 2026, 14 h 12, heure de Paris.'] },
        { type: 'ul', items: [
          'Si le broker tourne dans l’application Mosquitto de Home Assistant OS, la documentation Zigbee2MQTT donne core-mosquitto comme nom de serveur ; dans un autre montage, utilisez l’adresse réellement joignable depuis Zigbee2MQTT.',
          'Le port et le pilote dépendent de la référence exacte du coordinateur. Ne recopiez pas les valeurs d’un autre modèle.',
          'Gardez le réseau Zigbee fermé après les associations ; ouvrez-le seulement pendant l’ajout d’un appareil.'
        ] }
      ] },
      { id: 'home-assistant', title: 'Faire apparaître les appareils dans Home Assistant', blocks: [
        { type: 'p', parts: 'Dans Home Assistant, ajoutez ou vérifiez l’intégration MQTT et connectez-la au même broker. Dans Zigbee2MQTT, activez la découverte Home Assistant. Une fois les deux connectés, les appareils associés à Zigbee2MQTT apparaissent automatiquement dans Home Assistant via MQTT discovery.' },
        { type: 'figure', src: '/guides/installer-zigbee2mqtt/ha-appareil-zigbee2mqtt.webp', alt: 'Appareil Zigbee2MQTT dans Home Assistant : module SONOFF ZBMINIR2 connecté via Zigbee2MQTT Bridge, intégration MQTT et interrupteur dans Contrôles.', width: 848, height: 978, caption: ['Le module « Cuisine » (SONOFF ZBMINIR2) vu dans Home Assistant : « Connecté via Zigbee2MQTT Bridge », intégration MQTT et interrupteur dans Contrôles. Extrait de la page de l’appareil, sans les automatisations ni le journal d’activité. Capture du 10 décembre 2026, 14 h 12, heure de Paris.'] },
        { type: 'p', parts: 'Ouvrez temporairement « Autoriser l’appairage » dans Zigbee2MQTT, mettez un appareil compatible en mode association selon sa fiche, puis attendez l’entretien réussi dans les journaux. Renommez-le, fermez l’appairage et vérifiez qu’une entité réagit dans Home Assistant. Les fonctions disponibles dépendent du modèle exact.' }
      ] },
      { id: 'maintenance', title: 'Sauvegarder et résoudre les pannes courantes', paragraphs: [
        'Sauvegardez le dossier de données Zigbee2MQTT ainsi que la configuration du broker. Pour une application Home Assistant OS, incluez ses données dans la sauvegarde Home Assistant et conservez une copie externe. Avant de remplacer le coordinateur, lisez la procédure de migration : certains changements imposent de réassocier les appareils.',
        'Si Zigbee2MQTT ne démarre pas, lisez les journaux dans cet ordre : accès au port série, modèle et pilote, puis connexion MQTT. Si le port est occupé, arrêtez ZHA ou l’autre processus qui utilise la clé. Si les appareils s’associent puis décrochent, vérifiez la position de la clé, les interférences USB et Wi-Fi, ainsi que les routeurs Zigbee alimentés sur secteur.'
      ] }
    ],
    relatedProducts: ['sonoff-zbdongle-p', 'home-assistant-connect-zbt-2'],
    relatedArticles: ['installer-home-assistant', 'choisir-coordinateur-zigbee-home-assistant', 'demarrer-home-assistant-green'],
    sources: [
      { label: 'Zigbee2MQTT — démarrer et configurer le premier lancement', url: 'https://www.zigbee2mqtt.io/guide/getting-started/' },
      { label: 'Zigbee2MQTT — méthodes d’installation', url: 'https://www.zigbee2mqtt.io/guide/installation/' },
      { label: 'Zigbee2MQTT — application Home Assistant', url: 'https://www.zigbee2mqtt.io/guide/installation/03_ha_addon.html' },
      { label: 'Zigbee2MQTT — dépôt officiel de l’application', url: 'https://github.com/zigbee2mqtt/hassio-zigbee2mqtt' },
      { label: 'Zigbee2MQTT — installation Docker', url: 'https://www.zigbee2mqtt.io/guide/installation/02_docker.html' },
      { label: 'Zigbee2MQTT — installation Linux', url: 'https://www.zigbee2mqtt.io/guide/installation/01_linux.html' },
      { label: 'Zigbee2MQTT — installation Windows', url: 'https://www.zigbee2mqtt.io/guide/installation/05_windows.html' },
      { label: 'Zigbee2MQTT — adaptateurs compatibles', url: 'https://www.zigbee2mqtt.io/guide/adapters/' },
      { label: 'Zigbee2MQTT — paramètres de l’adaptateur', url: 'https://www.zigbee2mqtt.io/guide/configuration/adapter-settings.html' },
      { label: 'Zigbee2MQTT — découverte Home Assistant', url: 'https://www.zigbee2mqtt.io/guide/usage/integrations/home_assistant.html' },
      { label: 'Zigbee2MQTT — autoriser l’association', url: 'https://www.zigbee2mqtt.io/guide/usage/pairing_devices.html' },
      { label: 'Zigbee2MQTT — FAQ et migration', url: 'https://www.zigbee2mqtt.io/guide/faq/' }
    ]
  },
  {
    // Retour d'usage de Gérald (12 MINI-ZBRBS depuis juillet 2026), recueilli le 15/12/2026 ; captures de son Zigbee2MQTT.
    documentId: 'local-guide-volets-roulants-zigbee-home-assistant', editorialStatus: 'approved',
    publishedAt: '2026-12-15T14:00:00+01:00', updatedAt: '2026-12-15T14:00:00+01:00', type: 'guide', topic: 'zigbee', slug: 'volets-roulants-zigbee-home-assistant',
    ogImage: { src: '/guides/volets-roulants-zigbee-home-assistant/mini-zbrbs-boite-encastrement.webp', width: 1200, height: 1200, alt: 'Micromodule SONOFF MINI-ZBRBS câblé dans une boîte d’encastrement murale, voyant bleu allumé.' },
    title: 'Volets roulants Zigbee dans Home Assistant : 12 modules SONOFF chez moi',
    seoTitle: 'Volet roulant Zigbee et Home Assistant · DomoKlub',
    excerpt: 'Câblage, appairage, étalonnage et le réglage d’interrupteur qui faisait décrocher deux volets : retour sur 12 modules SONOFF MINI-ZBRBS sous Zigbee2MQTT.',
    intro: 'Tous les volets roulants de la maison de Gérald passent par un module SONOFF MINI-ZBRBS piloté par Zigbee2MQTT : douze modules, en service depuis juillet 2026. Les interrupteurs muraux sont restés en place, l’étalonnage s’est fait sans difficulté et les volets répondent à Siri. Un seul vrai piège est apparu : le mode d’interrupteur réglé dans le module. Mal choisi, il rend le volet capricieux, jusqu’à le faire disparaître de Home Assistant.',
    decisionTable: { title: 'Ce module convient-il à votre volet ?', columns: ['Votre volet', 'Solution', 'À vérifier'], rows: [
      ['Motorisé, commandé par un interrupteur montée/descente filaire', 'Un module MINI-ZBRBS par volet', 'Neutre disponible, moteur de 1 A maximum, place dans la boîte'],
      ['Motorisé, commandé uniquement par une télécommande radio', 'Le module filaire ne s’applique pas', 'Protocole du moteur et intégration Home Assistant correspondante'],
      ['Manuel (sangle ou manivelle)', 'Motoriser d’abord le volet', 'Le moteur choisi et son câblage']
    ] },
    sections: [
      { id: 'materiel', title: 'Ce qu’il faut avant de commencer', paragraphs: [
        'Il faut un réseau Zigbee déjà en place : un coordinateur, comme le SONOFF ZBDongle-P utilisé chez Gérald, et Zigbee2MQTT ou ZHA dans Home Assistant. Le MINI-ZBRBS figure dans la liste des appareils pris en charge par Zigbee2MQTT. Ce guide s’appuie sur Zigbee2MQTT, le logiciel utilisé ici.',
        'Comptez un module par volet. Selon SONOFF, il accepte des moteurs de 100 à 240 V jusqu’à 1 A, demande un neutre et mesure 39,5 × 33 × 16,8 mm. Chez Gérald, les moteurs sont ceux d’origine de la maison, dont la marque n’a pas été relevée : les douze ont fonctionné avec le module.'
      ] },
      { id: 'cablage', title: 'Le câblage, interrupteur mural conservé', blocks: [
        { type: 'p', parts: 'Le module a six bornes : N (neutre), L (phase), L out1 et L out2 vers les deux fils de commande du moteur, puis S1 (montée) et S2 (descente) pour l’interrupteur mural. L’interrupteur existant reste donc utilisable en plus de Home Assistant. Chez Gérald, les douze interrupteurs ont été gardés, et chaque module est logé dans une boîte à côté du coffre du volet.' },
        { type: 'p', parts: 'Si le volet descend quand on appuie sur « montée », SONOFF indique de couper le courant puis d’inverser les fils L out1 et L out2. Coupez toujours le circuit au tableau avant d’intervenir : SONOFF recommande une pose par un électricien. Gérald a câblé lui-même ses modules, sans difficulté particulière.' },
        { type: 'figure', src: '/guides/volets-roulants-zigbee-home-assistant/mini-zbrbs-boite-encastrement.webp', width: 1200, height: 1200,
          alt: 'Module SONOFF MINI-ZBRBS câblé dans une boîte d’encastrement ouverte, bornes N, L, L out1, L out2, S1 et S2, témoin bleu allumé.',
          caption: 'Un des douze MINI-ZBRBS de Gérald dans sa boîte, avant la pose de l’interrupteur : neutre, phase, les deux sorties moteur et l’interrupteur sur S1 et S2. Photo : Gérald François.' }
      ] },
      { id: 'appairage-etalonnage', title: 'Appairage et étalonnage dans Zigbee2MQTT', blocks: [
        { type: 'p', parts: 'Ouvrez l’appairage dans Zigbee2MQTT, puis maintenez le bouton du module environ 5 secondes. Une fois le module en place, la documentation de Zigbee2MQTT indique aussi qu’on peut l’appairer depuis l’interrupteur mural, en l’actionnant rapidement plusieurs fois. Le volet apparaît ensuite dans Home Assistant comme un volet avec ouverture, fermeture, arrêt et position.' },
        { type: 'p', parts: 'La position en pourcentage n’est disponible qu’après l’étalonnage de la course du moteur. Dans l’onglet Exposes du module, l’action « Motor travel calibration » propose start_automatic : le module fait faire au volet une course complète et mesure le temps. Le mode manuel (start_manual) demande d’ouvrir entièrement le volet, de valider, puis de valider à nouveau une fois le volet fermé. Chez Gérald, l’étalonnage a été simple et la position reste juste depuis.' },
        { type: 'figure', src: '/guides/volets-roulants-zigbee-home-assistant/z2m-reglages-volet-salon.webp', width: 1200, height: 1191,
          alt: 'Onglet Exposes du volet du salon dans Zigbee2MQTT : boutons OPEN, CLOSE, STOP, position à 100 %, étalonnage « Calibrated », mode de déclenchement externe sur edge et qualité de liaison de 224.',
          caption: 'Le volet du salon de Gérald dans Zigbee2MQTT : étalonnage terminé, mode « edge » adapté à un interrupteur à position fixe. Capture : Gérald François.' }
      ] },
      { id: 'mode-interrupteur', title: 'Le piège : le mode d’interrupteur du module', paragraphs: [
        'Le module doit savoir quel type d’interrupteur est branché sur S1 et S2. Zigbee2MQTT l’affiche sous le nom « External trigger mode », avec quatre valeurs : edge, pulse, following(off) et following(on). Selon la notice SONOFF, edge correspond à l’interrupteur de volet à trois positions, qui reste enfoncé en haut ou en bas ; c’est le réglage d’usine. Pulse correspond au bouton poussoir, qui revient au centre quand on le lâche.',
        'Chez Gérald, dix modules étaient en edge et deux en pulse, alors que tous ses interrupteurs sont à position fixe. Ce sont précisément les deux volets qui posaient problème : réaction aléatoire à l’interrupteur, volet indisponible dans Home Assistant, et parfois un nouvel appairage nécessaire. La notice explique une cause probable : trois appuis courts sur le bouton du module font passer au mode suivant, ce qui peut arriver pendant la pose.',
        'Le 15 décembre, les deux modules ont été repassés en edge depuis l’onglet Exposes de Zigbee2MQTT. Les volets ont aussitôt répondu nettement mieux ; l’absence de nouvelle déconnexion reste à confirmer sur la durée. Avant d’accuser le réseau ou le moteur, vérifiez donc ce réglage sur chaque module.'
      ] },
      { id: 'reseau', title: 'Douze modules qui renforcent le réseau Zigbee', blocks: [
        { type: 'p', parts: 'Alimenté sur secteur, chaque MINI-ZBRBS relaie aussi le signal Zigbee : SONOFF le présente comme un répéteur. Avec un module par fenêtre, le maillage couvre toute la maison. La carte du réseau de Zigbee2MQTT le montre : plusieurs volets communiquent entre eux avant de rejoindre le coordinateur.' },
        { type: 'figure', src: '/guides/volets-roulants-zigbee-home-assistant/z2m-carte-reseau-volets.webp', width: 1200, height: 1488,
          alt: 'Carte du réseau Zigbee2MQTT de Gérald : le coordinateur en jaune, les volets et autres routeurs en bleu, les capteurs à pile en vert, reliés par des liens annotés de leur qualité de signal.',
          caption: 'Carte du réseau Zigbee de Gérald dans Zigbee2MQTT. En bleu, les routeurs, dont les douze volets ; en vert, les appareils à pile ; en jaune, le coordinateur. Capture : Gérald François.' },
        { type: 'p', parts: [ 'Si un volet éloigné répond mal, regardez d’abord la qualité de liaison (linkquality) dans Zigbee2MQTT, puis suivez notre guide pour ', { text: 'améliorer la portée du réseau Zigbee', to: '/guides/ameliorer-portee-reseau-zigbee' }, '.' ] }
      ] },
      { id: 'usage', title: 'Au quotidien : Siri et une scène « tout fermer »', paragraphs: [
        'Zigbee2MQTT crée automatiquement une entité volet dans Home Assistant pour chaque module. Gérald les expose à l’application Maison d’Apple avec l’intégration HomeKit Bridge de Home Assistant : chaque volet se commande alors par Siri ou depuis l’iPhone.',
        'Son usage principal est une scène qui ouvre ou ferme tous les volets d’un coup. Les interrupteurs muraux restent disponibles pour une commande pièce par pièce. Avec la position étalonnée, d’autres automatisations restent possibles, comme une fermeture partielle aux heures chaudes ou une ouverture au lever du soleil.'
      ] },
      { id: 'limites', title: 'Ce que ce retour ne couvre pas', paragraphs: [
        'Ce retour porte sur cinq mois d’usage et douze volets d’une même maison. La marque des moteurs n’a pas été relevée et la précision de la position n’a pas été mesurée. La charge maximale de 1 A est celle annoncée par SONOFF : vérifiez la plaque de votre moteur avant l’achat.'
      ] }
    ],
    relatedProducts: ['sonoff-mini-zbrbs', 'sonoff-zbdongle-p'],
    relatedArticles: ['installer-zigbee2mqtt', 'interrupteur-zigbee-avec-ou-sans-neutre', 'ameliorer-portee-reseau-zigbee', 'zha-ou-zigbee2mqtt'],
    sources: [
      { label: 'SONOFF — manuel du MINI-ZBRBS (bornes, types d’interrupteur, sens du moteur)', url: 'https://support.sonoff.tech/mini-zbrbs-usermanual/' },
      { label: 'Zigbee2MQTT — MINI-ZBRBS (appairage, étalonnage, mode de déclenchement)', url: 'https://www.zigbee2mqtt.io/devices/MINI-ZBRBS.html' },
      { label: 'Zigbee2MQTT — découverte Home Assistant', url: 'https://www.zigbee2mqtt.io/guide/usage/integrations/home_assistant.html' },
      { label: 'Home Assistant — HomeKit Bridge', url: 'https://www.home-assistant.io/integrations/homekit/' }
    ]
  },
  {
    // Guide documentaire : l'éditeur n'utilise ni Smart Life ni Tuya Local. Seul retour d'usage cité :
    // les prises NOUS A7Z (base Tuya, Zigbee) sous Zigbee2MQTT, déjà documentées dans experiencedProducts.js.
    // Plaintes résumées d'après les avis Google Play de Smart Life (com.tuya.smartlife), oct. à déc. 2026.
    documentId: 'local-guide-smart-life-tuya-home-assistant', editorialStatus: 'approved',
    publishedAt: '2026-12-16T18:00:00+01:00', updatedAt: '2026-12-16T18:00:00+01:00', type: 'guide', topic: 'home-assistant', slug: 'smart-life-tuya-home-assistant',
    title: 'Smart Life et Tuya dans Home Assistant : cloud, local ou Zigbee',
    seoTitle: 'Smart Life et Tuya dans Home Assistant · DomoKlub',
    excerpt: 'Reprendre vos appareils Smart Life ou Tuya dans Home Assistant : intégration officielle (cloud), Tuya Local sans cloud, ou passage au Zigbee, avec les limites de chacun.',
    intro: 'Vos prises, ampoules ou radiateurs Smart Life peuvent passer dans Home Assistant sans être jetés. Trois chemins existent. L’intégration officielle Tuya est la plus simple, mais tout passe encore par le cloud de Tuya. Tuya Local commande les appareils Wi-Fi sur votre réseau, au prix d’une configuration plus fragile. Pour les appareils Zigbee, un coordinateur Zigbee remplace la passerelle Tuya et supprime le cloud. Le bon chemin dépend de la radio de chaque appareil.',
    decisionTable: { title: 'Quel chemin pour vos appareils Tuya ?', columns: ['Votre situation', 'Chemin', 'À accepter'], rows: [
      ['Appareils Wi-Fi, vous voulez tout récupérer en dix minutes', 'Intégration officielle Tuya de Home Assistant', 'Internet obligatoire ; quelques fonctions de l’application absentes'],
      ['Appareils Wi-Fi, vous voulez qu’ils répondent sans Internet', 'Tuya Local, intégration communautaire', 'Clé locale à récupérer ; une seule connexion locale par appareil sur beaucoup de modèles'],
      ['Appareils Zigbee reliés à une passerelle Tuya', 'Coordinateur Zigbee avec Zigbee2MQTT ou ZHA', 'Réappairer chaque appareil ; la passerelle Tuya ne sert plus'],
      ['Vous rachetez du matériel', 'Zigbee ou Matter plutôt que Wi-Fi Tuya', 'Vérifier le modèle exact sur la liste de Zigbee2MQTT']
    ] },
    sections: [
      { id: 'pourquoi', title: 'Pourquoi tant d’utilisateurs veulent quitter Smart Life', paragraphs: [
        'Sur Google Play, les avis récents sur l’application Smart Life, d’octobre à décembre 2026, reviennent souvent sur les mêmes points : un assistant à intelligence artificielle mis en avant, des publicités sur l’écran d’accueil, des routines déplacées ou introuvables après une mise à jour, un compte obligatoire. D’autres avis décrivent une latence ou une programmation qui s’arrête quand le Wi-Fi ou Internet tombe.',
        'Home Assistant ne règle pas tout d’un coup. Il rassemble les appareils dans une seule interface, sans publicité, et les automatisations restent celles que vous écrivez. Quant au cloud, tout dépend du chemin choisi ci-dessous.'
      ] },
      { id: 'identifier', title: 'Avant tout : Wi-Fi ou Zigbee ?', paragraphs: [
        'Smart Life mélange plusieurs radios. Une prise ou une ampoule qui se connecte directement à votre box est un appareil Wi-Fi. Un capteur ou un interrupteur qui a demandé une passerelle Tuya pour être ajouté est le plus souvent un appareil Zigbee, parfois Bluetooth. La fiche du produit ou son emballage l’indique en général.',
        'Le README de Tuya Local le rappelle : les appareils Zigbee de Tuya sont le plus souvent des appareils Zigbee standard, qui peuvent rejoindre ZHA ou Zigbee2MQTT à la place de la passerelle Tuya. C’est le chemin le plus propre pour eux. Les appareils Wi-Fi, eux, restent sur l’un des deux premiers chemins.'
      ] },
      { id: 'officielle', title: 'Chemin 1 : l’intégration officielle Tuya (cloud)', blocks: [
        { type: 'p', parts: 'L’intégration Tuya fait partie de Home Assistant. Elle reprend les appareils déjà ajoutés aux applications Smart Life ou Tuya Smart. Il faut l’application, un compte et au moins un appareil.' },
        { type: 'ol', items: [
          'Dans l’application, ouvrez l’onglet « Moi », la roue crantée, puis « Compte et sécurité » : notez le « Code d’utilisateur ».',
          'Dans Home Assistant, allez dans Paramètres, Appareils et services, puis ajoutez l’intégration Tuya et saisissez ce code.',
          'Home Assistant affiche un QR code. Dans l’application, touchez « + », choisissez « Scanner » et scannez-le.',
          'Les appareils apparaissent. Si vous en ajoutez plus tard dans l’application, rechargez l’intégration Tuya.'
        ] },
        { type: 'p', parts: 'La documentation de Home Assistant classe cette intégration en connectivité « Cloud » : Home Assistant parle au cloud de Tuya, pas aux appareils. Sans Internet, plus de commande. Elle s’appuie sur le kit officiel de Tuya, qui n’expose pas toutes les fonctions de Smart Life ; les serrures et les télécommandes ne sont pas prises en charge, et les appareils Bluetooth appairés au téléphone restent indisponibles sans passerelle Tuya. Une nouvelle authentification peut être demandée quand Tuya change ses conditions d’utilisation.' },
        { type: 'p', parts: 'Gardez l’application installée : elle sert à ajouter de nouveaux appareils. Le quotidien, en revanche, peut se faire entièrement dans Home Assistant.' }
      ] },
      { id: 'local', title: 'Chemin 2 : Tuya Local, les appareils Wi-Fi sans cloud', blocks: [
        { type: 'p', parts: 'Tuya Local est une intégration communautaire, à ajouter en plus de Home Assistant (procédure dans son README). Elle commande les appareils Wi-Fi à firmware Tuya directement sur votre réseau local. Son README annonce plus de mille modèles reconnus, listés dans le fichier DEVICES.md du projet.' },
        { type: 'p', parts: 'Chaque appareil demande quatre informations : son adresse IP, son identifiant, sa clé locale et la version du protocole Tuya. Le plus simple est de laisser l’intégration se connecter une fois au cloud avec le compte Smart Life : elle récupère la liste des appareils, l’identifiant et la clé, puis cherche l’adresse sur votre réseau. La saisie manuelle reste possible.' },
        { type: 'p', parts: 'Les limites, d’après le README :' },
        { type: 'ul', items: [
          'Beaucoup d’appareils Tuya n’acceptent qu’une connexion locale à la fois : une autre application locale sur le réseau peut provoquer des décrochages.',
          'La clé locale change à chaque nouvel appairage dans l’application du fabricant : il faut alors la récupérer de nouveau.',
          'Des appareils cessent de répondre s’ils ne joignent plus les serveurs de Tuya pendant longtemps, et les appareils continuent d’envoyer leur état au cloud.',
          'Une mise à jour du firmware, ou une variante vendue sous le même nom, peut casser la prise en charge d’un modèle.',
          'Si un appareil répond de façon irrégulière, fixez la version du protocole à la main plutôt qu’en détection automatique.'
        ] },
        { type: 'p', parts: 'Tuya Local sait aussi passer par une passerelle Tuya pour ses sous-appareils, mais le README parle d’une prise en charge limitée : une passerelle n’accepte souvent qu’une à trois connexions. Pour des appareils Zigbee, le chemin suivant est plus solide.' }
      ] },
      { id: 'zigbee', title: 'Chemin 3 : les appareils Zigbee sur votre propre coordinateur', blocks: [
        { type: 'p', parts: [ 'Un coordinateur Zigbee branché sur Home Assistant remplace la passerelle Tuya. Avec ', { text: 'Zigbee2MQTT ou ZHA', to: '/guides/zha-ou-zigbee2mqtt' }, ', les appareils sont commandés localement, sans compte ni application. Il faut les réappairer un par un : remise à zéro de l’appareil, puis appairage depuis Home Assistant. Leurs routines Smart Life ne suivent pas.' ] },
        { type: 'p', parts: [ 'Chez Gérald, plusieurs prises NOUS A7Z, fabriquées sur une base Tuya, fonctionnent ainsi sous Zigbee2MQTT avec un SONOFF ZBDongle-P : marche, arrêt et mesure de consommation dans Home Assistant, sans l’application NOUS et sans problème rencontré. Pour choisir le matériel, voir ', { text: 'quel coordinateur Zigbee pour Home Assistant', to: '/guides/choisir-coordinateur-zigbee-home-assistant' }, '.' ] },
        { type: 'p', parts: 'Avant d’acheter ou de migrer, cherchez le modèle exact dans la liste des appareils de Zigbee2MQTT. Chez Tuya, un même aspect peut cacher plusieurs versions internes, et les fonctions exposées dépendent de la version du logiciel.' }
      ] },
      { id: 'routines', title: 'Recréer vos routines en automatisations', paragraphs: [
        'Quel que soit le chemin, les scénarios Smart Life ne sont pas importés. Faites la liste de ceux que vous utilisez vraiment avant de migrer : un horaire de radiateur, une lumière au coucher du soleil, une alerte d’ouverture de porte.',
        'Dans Home Assistant, chacun devient une automatisation : un déclencheur (une heure, le soleil, un état), d’éventuelles conditions, puis une action. Avec Tuya Local ou le Zigbee, ces automatisations tournent sur votre machine Home Assistant : une coupure d’Internet ne les arrête pas. Avec l’intégration officielle, elles tournent aussi chez vous, mais les commandes vers les appareils passent toujours par le cloud.'
      ] },
      { id: 'limites', title: 'Ce que ce guide ne couvre pas', paragraphs: [
        'Ce guide s’appuie sur la documentation de Home Assistant et sur le README de Tuya Local, consultés le 16 décembre 2026. Gérald n’utilise ni l’application Smart Life ni Tuya Local : les deux premiers chemins n’ont pas été testés ici. Le seul retour d’usage concerne des prises Tuya en Zigbee sous Zigbee2MQTT. Les avis Google Play cités sont un échantillon récent, pas une mesure de satisfaction.'
      ] }
    ],
    relatedProducts: ['nous-a7z', 'sonoff-zbdongle-p'],
    relatedArticles: ['zha-ou-zigbee2mqtt', 'installer-zigbee2mqtt', 'choisir-coordinateur-zigbee-home-assistant', 'modules-zigbee-pour-debuter'],
    sources: [
      { label: 'Home Assistant — intégration Tuya (code utilisateur, QR code, limites)', url: 'https://www.home-assistant.io/integrations/tuya/' },
      { label: 'Tuya Local — README (clé locale, protocoles, limites)', url: 'https://github.com/make-all/tuya-local' },
      { label: 'Zigbee2MQTT — appareils pris en charge', url: 'https://www.zigbee2mqtt.io/supported-devices/' },
      { label: 'Zigbee2MQTT — NOUS A7Z', url: 'https://www.zigbee2mqtt.io/devices/A7Z.html' },
      { label: 'Google Play — avis sur l’application Smart Life', url: 'https://play.google.com/store/apps/details?id=com.tuya.smartlife&hl=fr' }
    ]
  }
]
