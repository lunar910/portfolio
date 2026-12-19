# Killian Moreau · Portfolio Signature

[Consulter le portfolio](https://killian-moreau.vercel.app/) · [Voir les neuf projets](https://killian-moreau.vercel.app/#projets/tous) · [Ouvrir le CV](https://killian-moreau.vercel.app/#recruteur)

Le portfolio est disponible en français et en anglais. La sculpture WebGL représente les 18 fichiers que j’ai regroupés pour le suivi du parc de tablettes. La sélection de projets commence par la migration de Jira vers GLPI. Le site s’ouvre en mode clair et mémorise le thème choisi.

## Ouvrir et construire

Après la construction, ouvrir `portfolio.html` dans un navigateur. Les deux CV, la police et les images y sont intégrés. Les liens externes nécessitent une connexion.

Pour reconstruire la page avec Node.js 20 ou plus récent, lancer ces commandes depuis le dossier contenant ce fichier.

```sh
node build.mjs
npm test
```

La construction et les tests de base utilisent uniquement les modules de Node.js. Le script crée deux versions.

- `portfolio.html` permet de partager un fichier unique.
- `dist/index.html`, `dist/media/` et `dist/og.png` forment la version à héberger.

La branche `main` est reliée au projet Vercel `killian-moreau`. Le fichier `vercel.json` configure la construction à la racine du dépôt avec `npm run build` et la publication du contenu de `dist/`. Les ressources nécessaires sont versionnées. Seuls les outils de développement et de régénération des ressources nécessitent `npm ci`. La fonction de contact se trouve dans `api/contact.js`. Les commandes exécutées localement ne publient rien.

## Modifier le contenu

| Fichier | Contenu |
| --- | --- |
| `src/front.mjs` | Présentation, monogramme, liens et coordonnées |
| `src/projects.mjs` | Textes français et anglais des neuf fiches. Les quatre premières forment la sélection |
| `src/showcase.mjs`, `src/showcase.css` et `src/exhibits.js` | Vues avant et après, exemples interactifs, jeux de données fictifs et minuteur de démonstration |
| `src/vcard.mjs`, `src/contactCard.mjs` et `src/contact.css` | Coordonnées, carte de visite recto verso et téléchargement vCard |
| `src/covers.mjs` | Illustrations vectorielles dessinées pour chaque projet |
| `src/journey.mjs` | Expériences, formations et compétences |
| `src/layouts.mjs` | Sections de la page, récit du parcours, formulaire et filtres |
| `src/cv.mjs` | Contenu et composition du CV à l’écran et sur papier |
| `src/style.css`, `body.css`, `detail.css`, `motion.css`, `signature.css` | Mise en page, styles adaptatifs et impression |
| `src/sheets.js` et `src/kinetic.js` | Géométrie, éclairage, rendu WebGL 2 et interactions des 18 feuilles |
| `src/ui.js` | Langue, fiches, clavier, historique, préférences d’animation et formulaire |
| `build.mjs` | Assemblage, titres, métadonnées et image de partage |

Les illustrations de projets sont des compositions graphiques. Les écrans représentent les usages avec des données d’exemple. La montre de La Grotte illustre une alerte simulée. La maquette RayNeo ne suppose pas de connexion matérielle opérationnelle.

## Mettre à jour les PDF et les visuels

Les fichiers nécessaires sont fournis. Pour les régénérer, installer les dépendances de développement avec `npm ci`. Les scripts pilotent Chrome installé localement via Playwright Core.

| Commande | Effet |
| --- | --- |
| `npm run contact` | Régénère le code QR à partir de la fiche de contact. Lancer cette commande si l’e-mail, LinkedIn ou GitHub changent |
| `npm run cv` | Crée les deux PDF A4 après modification du CV, du parcours ou des coordonnées |
| `npm run posters` | Recalcule les deux rendus de secours WebP à partir de la sculpture. Chrome doit disposer de WebGL 2 |
| `npm run social` | Recrée le visuel de partage au format 1 200 × 630 |
| `npm run test:ui` | Vérifie dans Chrome la navigation, le thème, les exemples interactifs, la réduction des animations, les téléchargements et le formulaire avec des réponses simulées |

Chaque commande reconstruit le site. La génération du code QR utilise `qrcode-generator`. Le fichier `src/code.mjs` est déjà fourni. La construction ne dépend donc pas de cet outil. Le code QR et le fichier `.vcf` contiennent les mêmes coordonnées publiques. Après une modification importante du contenu, contrôler la mise en page des deux PDF. Les tests de contact simulent les services distants.

## Liens directs et interactions

- `#projets` ouvre la sélection. `#projets/tous` affiche le catalogue. Chaque fiche dispose de son adresse, par exemple `#projets/tablettes`.
- Les vues d’une fiche ont des liens directs. Par exemple, `#projets/tablettes/inputs` ouvre les 18 fichiers, `#projets/glpi/test` le test de migration et `#projets/grotte/training` la séance. Un changement de vue remplace le lien courant, ce qui permet de quitter la fiche en une seule fois avec le bouton Retour du navigateur. Les valeurs choisies pendant les démonstrations restent privées et ne figurent jamais dans l’adresse.
- Pour montrer une version précise, ajouter `?theme=dark` ou `?theme=light` avant le fragment de l’adresse. Cette option ne modifie pas les préférences enregistrées du visiteur.
- `#parcours`, `#formation`, `#profil`, `#competences` et `#contact` permettent de rejoindre directement une rubrique.
- `#recruteur` ouvre la vue CV. Sur petit écran, son texte se redispose pour rester lisible. Le téléchargement conserve la mise en page A4.
- Sur la sculpture, un clic, un toucher ou la touche Entrée rassemble les feuilles. Répéter le geste les déplie. En mode animé, faire glisser le modèle ou utiliser les touches fléchées pour le tourner.
- Dans une fiche, les flèches du clavier changent de projet. Le balayage horizontal sur l’image fait de même. Échap ferme la fiche.
- Le lien sous la sculpture ouvre directement les 18 fichiers du projet. Les boutons placés sous les visuels des fiches changent le contenu de la démonstration. Les données d’exemple et le minuteur restent dans la page et sont réinitialisés à la fermeture de la fiche.
- La carte de visite se retourne au clic, au toucher ou avec Entrée. Le lien sous la carte permet d’enregistrer le contact même si le téléphone ne peut pas lire le QR code.
- Les préférences de thème, de langue et d’animation sont enregistrées localement. Le réglage de réduction des animations de l’appareil a priorité. Sans WebGL, deux vues fixes restent disponibles. Sans JavaScript, le parcours et les fiches restent lisibles en français.

## Contact et hébergement

Le fichier autonome prépare un brouillon dans la messagerie du visiteur. Il ne soumet aucun formulaire externe. La copie de l’adresse et le lien e-mail restent disponibles.

Sur un hébergement avec fonctions Vercel, conserver `api/contact.js`. Renseigner `RESEND_API_KEY` et `CONTACT_TO` uniquement côté serveur. Si nécessaire, définir `CONTACT_FROM` avec un expéditeur valide. En cas d’échec, la page conserve les champs du formulaire et propose de reprendre le message par e-mail.

Sur un hébergement statique, il est possible de configurer `VITE_FORMSPREE_ID` avant la construction pour utiliser Formspree. Laisser cette variable vide pour utiliser la fonction de contact. `VITE_SITE_URL` définit le domaine public pour l’image de partage. Le script lit les variables de l’environnement du processus et du service d’hébergement. Le fichier `.env.example` liste leurs noms.

## Typographie

Manrope est distribuée sous licence SIL Open Font License 1.1. La licence accompagne la police dans `media/Manrope-Licence.txt`. Les fichiers de graisse fixe dans `print/` servent à la génération des PDF. Les visuels, la typographie et les scripts sont chargés localement.

