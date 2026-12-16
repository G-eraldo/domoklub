# Leçons durables

- Quand des photos produit sont demandées, utiliser des visuels authentiques des références exactes et vérifier leur provenance et leur droit de réutilisation avant intégration.
- Aligner le guide de déploiement sur le flux GitHub choisi par l’utilisateur dès que ce choix est connu.
- Ne jamais supposer qu’un accord donné pour un lot d’images couvre un nouveau lot : demander explicitement, et distinguer « image trouvable en ligne » de « droit de réutilisation ».
- Nuxt : ne jamais appeler `useRuntimeConfig()` (donc `canonicalPath`, `publicRobots`, `isSiteLive`) dans un `computed` ou un `useHead(() => …)` ; précalculer la valeur dans le setup, sinon erreur 500 « nuxt instance unavailable ».
- Visuels de remplacement : l’éditeur veut des rendus réalistes type photo studio, pas des pictogrammes plats ; rester générique (sans marque) et le signaler en légende.
- Avant toute recommandation SEO tirée de Search Console : lire `git log` des derniers jours et noter la date de fin des données GSC (≈ J-3). Ne pas reproposer ce qui a déjà été livré, et ne pas retoucher une page modifiée depuis moins de 3-4 semaines (sinon l'effet n'est plus mesurable).
- Pour savoir si une page a été retouchée récemment, chercher son slug dans le diff de chaque commit (`git log -p --since=… | grep <slug>`), sans déduire la page d'un contexte de diff approximatif : la fiche SNZB-04P (title et meta du 13/12) avait été annoncée à tort comme intacte.
