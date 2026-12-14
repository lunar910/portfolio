# Portfolio — Killian Moreau

Site une page en DA « Manifeste » (rouge / noir / blanc, univers Persona), avec deux thèmes bonus : Reload (bleu) et Dark Hour (vert). En français et en anglais.
React 18 + Vite + Tailwind CSS 3 + Framer Motion. Polices auto-hébergées (@fontsource). CV PDF avec jsPDF, QR code avec qrcode-generator.

## Lancer
    npm install
    npm run dev            # dev local
    npm run build          # dist/ pour la mise en ligne (Vercel, Netlify…)
    npm run build:single   # dist/index.html en un seul fichier (aperçu Claude)

## Mettre en ligne (Vercel)
1. Pousse le dossier sur GitHub, importe-le dans Vercel (preset Vite, rien à régler).
2. L'adresse du site est trouvée toute seule (domaine de production Vercel). Avec un autre hébergeur ou un domaine perso, crée un fichier `.env` :

       VITE_SITE_URL=https://ton-domaine.fr

   Elle sert à l'image de partage (aperçu LinkedIn, WhatsApp…), au QR code et au QR du CV PDF.

## Formulaire de contact (envoi réel)
Le formulaire envoie vraiment le message une fois le site en ligne. Deux façons, au choix :

**A. Formspree (le plus simple, marche partout)**
1. Crée un formulaire sur formspree.io, copie son identifiant (la fin de l'adresse `https://formspree.io/f/xxxxxxx`).
2. Ajoute dans `.env` (ou dans les variables d'environnement Vercel) : `VITE_FORMSPREE_ID=xxxxxxx`

**B. Resend, via la fonction Vercel `api/contact.js`**
1. Crée un compte sur resend.com et une clé API.
2. Dans Vercel → Settings → Environment Variables : `RESEND_API_KEY=re_…` et `CONTACT_TO=` l'adresse de ton compte Resend.
   Tant que tu n'as pas vérifié de domaine chez Resend, l'expéditeur est `onboarding@resend.dev` et il ne peut écrire qu'à l'adresse de ton compte : c'est justement ce qu'il faut ici.
3. Pour tester en local : `npx vercel dev` (avec `npm run dev`, la fonction n'existe pas).

Si rien n'est configuré (ou dans l'aperçu Claude), le formulaire ne fait pas semblant : il prépare le message à copier.
Protections : pot de miel anti-robots, vérification des champs côté serveur, 5 envois max par adresse IP toutes les 10 min.

## Série Nox & Pico (section Hors quête)
Dans `src/data.js`, objet `NOX_PICO` : pour chaque épisode, mets son lien TikTok (`tiktok`) et/ou un MP4 posé dans `public/videos/` (`src: '/videos/ep1.mp4'`, `poster` facultatif). Le MP4 passe en priorité ; sans rien, la télé affiche une mire « NO SIGNAL ». `profile` = lien du compte TikTok.
Le lecteur TikTok ne s'affiche que sur le site en ligne (pas dans l'aperçu Claude ni en fichier local).

## Modifier le contenu
- Français : `src/data.js`. Anglais : `src/data.en.js` (reprend la structure du français, seuls les textes changent).
- Textes de l'interface (boutons, titres) : écrits en français dans le code, traduits dans `src/i18n.en.js` (clé = texte français).
- Le texte en latin (lorem ipsum) = info manquante à remplacer.
- Lien vide ('') = bouton masqué ou ligne « À REMPLIR ».
- `CONTACT_EMAIL` = active le bouton « Ma messagerie » du formulaire.
- `SITE_URL` (dans `data.js`) = force l'adresse du site si besoin.

## Ce qui le rend unique
- **Visite guidée 30 s** : boîte de dialogue façon JRPG, 6 étapes de 5 s qui font défiler le site (pause au survol, ← → Échap). Proposée une fois à la première visite.
- **Version anglaise** : bouton FR / EN dans la barre (et dans la palette), avec la page qui se déchire. Langue du navigateur par défaut, choix mémorisé.
- **CV PDF automatique** : généré à partir du contenu du site (donc toujours à jour), dans la langue affichée, avec QR code vers le site.
- **QR code + image de partage** : QR vers la version recruteur (pied de page, mode recruteur, en grand pour un salon ou un entretien). Image de partage 1200 × 630 dans `public/og.png`, gabarit dans `scripts/og.html` (régénérer : `npx playwright screenshot --viewport-size=1200,630 scripts/og.html public/og.png`).
- **Sons d'interface** : sons originaux synthétisés en direct (Web Audio, aucun fichier, aucun son de jeu) : survol des menus, clic, retour, rideau, rang up, machine à écrire de la visite, attaque générale. Coupés par défaut ; bouton haut-parleur dans la barre, menu mobile, palette ou touche M.
- **Effets visuels** (coupés si le visiteur a demandé moins d'animations) :
  - l'écran se brise en éclats à l'ouverture d'une fiche projet (`Shatter.jsx`) ;
  - changement de thème par une vague diagonale (View Transitions, sinon changement direct) ;
  - chaque section arrive avec une tache d'encre de sa couleur qui s'étale depuis son titre (`Ink.jsx`) ;
  - cartes projets inclinables en 3D avec reflet (`Tilt.jsx`, ordinateur seulement) ;
  - la frise du parcours se dessine pendant le défilement ;
  - tampon « VU » sur chaque section explorée (lié au lien social) ;
  - éclats géométriques qui dérivent et fuient la souris ou le doigt (`Shards.jsx`, haut de page et sections sombres) ;
  - lampe : les ombres dures se tournent à l'opposé de la souris (`src/lamp.js` ; sur mobile, elles bougent au défilement) ;
  - projecteur : au survol d'un projet, le reste de la page s'assombrit (ordinateur) ;
  - changement de langue : la page se déchire comme du papier et ses deux moitiés s'envolent (`src/tear.js`) ;
  - caméra 3D : la section suivante monte des profondeurs, la précédente passe derrière la caméra (ordinateur et tablette) ;
  - changement de mode (recruteur, mode télé) : l'écran s'éteint comme une vieille télé puis se rallume (`src/tv.js`).
- **Plonger dans la télé** (façon Persona 4) : bouton sous la télé Nox & Pico (ou clic sur la mire) : la page fonce dans l'écran et on arrive dans le monde de la télé (série en plein écran, brouillard jaune). Échap ou « Sortir de la télé » pour ressortir (`src/dive.js`).
- **Passe de relais** (façon Persona 5 Royal) : à la fin de chaque section, « Passe à la suite » lance un tope-là (deux mains, éclat, flash) puis ouvre la section suivante (`BatonPass.jsx`, aussi dans Ctrl+K).
- **Shuffle Time** (façon Persona 3) : bouton dans Projets (ou Ctrl+K) : les cartes se battent en deux paquets puis tournent en manège ; on en tire une, elle se retourne et révèle un projet au hasard, avec « Voir le projet ». Cartes dessinées pour le site (`ShuffleTime.jsx`).
- **Roue de combat** (façon menu de combat de Persona 5) : les contacts sont des commandes autour d'une aiguille qui pointe celle qu'on vise ; le panneau du dessous dit ce qu'elle fait. Clavier : flèches ou chiffres 1 à 6, Entrée. Sur téléphone : on touche une commande, puis le bouton du panneau. Les liens vides restent grisés « À remplir » (`CommandWheel.jsx` ; nom court de chaque commande : champ `cmd` de `LINKS` dans `data.js`).
- **Parcours en plan de métro** (clin d'œil aux Mementos de Persona 5) : ligne KM avec coudes à 45°, stations qui s'allument au passage de la rame pendant le défilement, panneau « Prochain arrêt » en haut à gauche (`Metro.jsx`).
- **Tag KM à la bombe** (à tester) : en bas de page, la signature KM se bombe toute seule (traits, postillons, coulures, bruit de bombe si le son est actif) ; un clic la rebombe (`SprayTag.jsx`).
- **Écran de veille** : après 1 min sans bouger (1 min 30 sur téléphone), une carte KM tourne avec « Toujours là ? », la date façon calendrier de Persona, le moment de la journée et le temps de pause. Rien ne se lance si une fenêtre est ouverte, une vidéo joue ou un champ est en cours de saisie ; le moindre geste le referme. Ctrl+K : « Écran de veille (aperçu) » pour le voir tout de suite, et une commande pour le couper (`Screensaver.jsx`).
- **Mode vieille télé** : bouton télé dans la barre (ou menu, ou Ctrl+K) : lignes, grain, grille de couleurs, coins arrondis, couleurs qui bavent (`Crt.jsx`). Choix mémorisé.
- **Télé Nox & Pico** : la série jouable dans Hors quête, dans une télé rétro : mire pixel art animée, neige et effet d'allumage cathodique au changement de chaîne, lecture MP4 ou TikTok.
- **Secouer le téléphone** : 3 secousses fortes lancent l'attaque générale (avec vibration sur Android). Sur iPhone, le lien « Psst… secoue ton téléphone » en pied de page demande l'accès aux mouvements. Ne marche pas dans l'aperçu Claude.
- **Rideau de transition** : chaque lien interne déclenche un rideau rouge/noir avec le nom de la section.
- **Titres vivants** : les lettres découpées s'assemblent en arrivant à l'écran et se mélangent au survol (ou au tap).
- **Lien social** : le badge en bas à gauche monte de rang à chaque étape explorée. Au rang MAX, le thème Dark Hour se débloque.
- **Mode recruteur 30 s** : version CV sobre, une colonne, imprimable (lien direct : `#recruteur`).
- **Fit poste** : on colle une offre (FR ou EN), le site calcule un % de correspondance, liste les compétences qui collent (avec une preuve) et les points à creuser. Tout se fait dans le navigateur. Mots-clés dans `src/fit.js`.
- **Carte d'appel** : le formulaire de contact transforme le message en carte façon Persona, téléchargeable en PNG.
- **GitHub en direct** : repos, abonnés et derniers repos mis à jour (API publique GitHub, pseudo dans `PROFILE.github`).
- **Avant / après** : curseur dans les fiches projet (champ `compare` des projets ; sans `src`, une illustration s'affiche).
- **Palette Ctrl+K** (ou `/`) : sections, projets, visite, CV PDF, QR code, langue, thème, mode recruteur.
- **Dark Hour à minuit** : entre 00:00 et 00:59 (heure du visiteur), le site passe en Dark Hour avec un bandeau.
- **Code secret** : ↑↑↓↓←→←→BA (ou 7 taps rapides sur le logo KM, ou secouer le téléphone) lance l'« attaque générale » et débloque Dark Hour.

## Sections (ancres)
#profil · #parcours · #competences · #projets · #casquettes · #inventaire · #hors-quete · #fit · #contact · #recruteur

## Structure
- `src/App.jsx` — barre de navigation, langue, thèmes, palette, CV PDF, ordre des sections
- `src/Sections.jsx` — toutes les sections + fiche détail des projets
- `src/i18n.jsx` + `src/i18n.en.js` — langue (FR / EN)
- `src/cvpdf.js` — CV PDF ; `src/download.js` — enregistrement des fichiers
- `src/sound.js` — sons d'interface
- `src/contact.js` + `src/components/ContactForm.jsx` + `api/contact.js` — formulaire de contact et envoi
- `src/components/Tour.jsx` — visite guidée ; `QR.jsx` — QR code ; `NoxPico.jsx` — télé Nox & Pico
- `src/components/ui.jsx` — titres en lettres découpées (animés), cartes, puces, barres, apparition au défilement
- `src/components/Wipe.jsx` — rideau de transition ; `SocialLink.jsx` — lien social
- `src/Recruiter.jsx` — mode recruteur 30 s
- `src/fit.js` + `src/components/FitCheck.jsx` — Fit poste
- `src/components/CallingCard.jsx`, `GitHubLive.jsx`, `BeforeAfter.jsx`, `CommandPalette.jsx`, `Easter.jsx` — les bonus
- `src/components/ShuffleTime.jsx`, `CommandWheel.jsx`, `Metro.jsx`, `SprayTag.jsx`, `Screensaver.jsx` — Shuffle Time, roue de contact, plan de métro, tag, écran de veille
- `src/index.css` — couleurs des 3 thèmes, trames, animations
