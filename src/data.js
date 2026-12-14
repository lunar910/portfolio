// ─────────────────────────────────────────────────────────────
//  TOUT LE CONTENU DU PORTFOLIO EST ICI.
//  Contenu refait le 14/12/2026 à partir des réponses de Killian.
//  Un lien vide ('') = bouton masqué / commande grisée « À remplir ».
//  Les niveaux et stats (sur 5, sur 99, rangs) sont des auto-évaluations : à ajuster.
// ─────────────────────────────────────────────────────────────

export const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'

export const PROFILE = {
  name: 'KILLIAN MOREAU',
  first: 'Killian',
  handle: 'lunar910',
  github: 'lunar910', // pseudo GitHub (stats en direct). Vide = section masquée.
  title: 'Chef de projet digital',
  subtitle: 'Coordination IT · Support · Gestion de projet',
  status: 'Alternant chez Hexafret · Mastère à l’ESGI',
  school: 'ESGI Paris · Mastère MCSI',
  level: 7, // niveau du diplôme visé
  location: 'Évry (91)',
  email: 'moreaukillian91@gmail.com',
  availability: 'Disponible en septembre 2028',
  languages: [
    { name: 'Français', level: 'Langue maternelle' },
    { name: 'Anglais', level: 'Intermédiaire' },
  ],
  bio: "Alternant depuis 4 ans chez Hexafret, au pôle informatique (service Environnement Utilisateurs) : 2 ans au support informatique, puis assistant coordinateur. En parallèle, je prépare le Mastère Management et Conseil en Systèmes d’Information à l’ESGI Paris (2026-2028).",
  bioLong: "Je suis motivé et j’ai envie de prouver mon utilité dans une entreprise. J’aime la tech et je me tiens à jour : je construis mes projets perso avec l’IA (cette app de muscu, ce portfolio), et je lance une chaîne TikTok, Nox & Pico. Mon parcours est enchaîné sans pause : bac pro, BTS SIO, titre pro AIS, bachelor, mastère.",
  interests: [
    { name: 'Vélo', note: 'Sport' },
    { name: 'Muscu', note: 'Sport · mon app La Grotte' },
    { name: 'Jeux vidéo', note: 'Loisir' },
    { name: 'Photo & montage', note: 'Création' },
    { name: 'Voyage', note: 'Découverte' },
    { name: 'Tech & IA', note: 'Veille au quotidien' },
  ],
  cv: '',
}

// Les 3 cartes de la section Profil
export const ABOUT_CARDS = [
  { title: 'Profil', text: 'Assistant coordinateur IT en alternance : support, gestion de parc, suivi des outils et des projets du service.' },
  { title: 'Formation', text: 'Mastère Management et Conseil en SI à l’ESGI Paris (2026-2028), après un bachelor chef de projet digital chez Ynov.' },
  { title: 'Objectif', text: 'Finir mon mastère et être disponible en septembre 2028 comme chef de projet digital.' },
]

// Stats de base façon Persona (sur 99) — auto-évaluation à ajuster
export const BASE_STATS = [
  { key: 'CODE', value: 25 },
  { key: 'DESIGN', value: 40 },
  { key: 'GESTION', value: 72 },
  { key: 'CRÉA', value: 65 },
  { key: 'COMM', value: 70 },
]

// Stats sociales (rang 1 → 6) — auto-évaluation à ajuster
export const SOCIAL_STATS = [
  { key: 'RIGUEUR', rank: 4, ranks: ['Brouillon', 'Correct', 'Appliqué', 'Carré', 'Méthodique', 'Chirurgical'] },
  { key: 'CRÉATIVITÉ', rank: 4, ranks: ['Banal', 'Curieux', 'Inspiré', 'Original', 'Inventif', 'Visionnaire'] },
  { key: 'COMMUNICATION', rank: 4, ranks: ['Discret', 'Clair', 'Posé', 'Convaincant', 'Fédérateur', 'Charismatique'] },
]

// Radar 5 axes (1 → 5) — auto-évaluation à ajuster
export const RADAR = [
  { axis: 'GESTION', value: 4 },
  { axis: 'SUPPORT', value: 4 },
  { axis: 'TECH & IA', value: 3 },
  { axis: 'CRÉATIVITÉ', value: 4 },
  { axis: 'CAFÉINE', value: 5 },
]

// element : catégories des compétences (affichées comme les affinités de Persona)
export const ELEMENTS = {
  phys: { label: 'GESTION', color: '#FFB0C8' },
  wind: { label: 'HUMAIN', color: '#6CFFB0' },
  fire: { label: 'INFRA', color: '#FF6A3D' },
  ice: { label: 'DATA', color: '#8FE9FF' },
  dark: { label: 'IA', color: '#B98CFF' },
  elec: { label: 'WEB', color: '#FFE14A' },
  light: { label: 'DESIGN', color: '#F4F8FF' },
  almighty: { label: 'CRÉA', color: '#00F0FF' },
}

// level : 1 débutant → 5 expert (auto-évaluation)
export const SKILLS = [
  { name: 'PILOTAGE DE PROJET', el: 'phys', level: 3, cost: 30, desc: 'Migration JIRA → GLPI : expression du besoin, ateliers, recette, mise en production. Chef de projet sur MindCare.' },
  { name: 'RECETTE & TESTS', el: 'phys', level: 3, cost: 16, desc: 'Cahier de recette et campagne de tests avec l’équipe avant la bascule vers GLPI.' },
  { name: 'GESTION DE PARC & FLOTTE', el: 'phys', level: 3, cost: 20, desc: 'Renouvellement des tablettes, suivi des équipements et des lignes mobiles des agents.' },
  { name: 'SUPPORT UTILISATEURS', el: 'fire', level: 4, cost: 14, desc: '2 ans au support informatique chez Hexafret : tickets, postes, comptes, accompagnement des agents.' },
  { name: 'RÉSEAUX & SYSTÈMES', el: 'fire', level: 3, cost: 22, desc: 'BTS SIO option SISR et titre pro Administrateur d’Infrastructures Sécurisées.' },
  { name: 'CYBERSÉCURITÉ', el: 'fire', level: 2, cost: 18, desc: 'Certifications Cisco : Introduction to Cybersecurity et Cybersecurity Essentials.' },
  { name: 'SUIVI DE FACTURATION', el: 'ice', level: 3, cost: 14, desc: 'Facturation et remboursement des lignes mobiles et des terminaux, dans Excel.' },
  { name: 'EXCEL', el: 'ice', level: 3, cost: 12, desc: 'Classeurs de suivi : facturation, renouvellement des tablettes, inventaires.' },
  { name: 'ANIMATION DE RÉUNIONS', el: 'wind', level: 3, cost: 14, desc: 'Ateliers pour refondre les formulaires GLPI, réunions de la communauté numérique responsable.' },
  { name: 'NUMÉRIQUE RESPONSABLE', el: 'wind', level: 3, cost: 20, desc: 'Je gère la communauté du pôle : objectifs liés au bilan carbone et suivi auprès des services.' },
  { name: 'CONDUITE DU CHANGEMENT', el: 'wind', level: 3, cost: 22, desc: 'Accompagner l’équipe sur GLPI et recueillir les demandes d’évolution après la mise en production.' },
  { name: 'DEV ASSISTÉ PAR IA', el: 'dark', level: 3, cost: 24, desc: 'Je construis mes projets avec l’IA (Claude Code) : MindCare, La Grotte, ce portfolio. Je décris, je teste, je corrige.' },
  { name: 'HTML / CSS', el: 'elec', level: 1, cost: 10, desc: 'Bases légères. Premier site en stage : un site marchand de restaurant (O’Meals).' },
  { name: 'FIGMA', el: 'light', level: 2, cost: 16, desc: 'Maquettes du projet MindCare.' },
  { name: 'VIDÉO & CONTENU', el: 'almighty', level: 3, cost: 20, desc: 'Chaîne TikTok Nox & Pico, montage vidéo, retouche photo.' },
]

// Inventaire : livrables concrets
export const ITEMS = [
  { name: 'Formulaires GLPI', type: 'OUTIL', qty: 1, key: true, desc: 'Formulaires refondus avec l’équipe pendant la migration JIRA → GLPI.' },
  { name: 'Cahier de recette GLPI', type: 'DOC', qty: 1, key: true, desc: 'Base des tests avant la mise en production de GLPI.' },
  { name: 'Fichier de renouvellement', type: 'DATA', qty: 1, desc: 'Campagne de renouvellement des tablettes : un fichier rempli à partir de 18 fichiers de la direction et des sites.' },
  { name: 'Classeur de facturation', type: 'DATA', qty: 1, desc: 'Suivi de la facturation et des remboursements des lignes mobiles et des terminaux.' },
  { name: 'Objectifs numérique responsable', type: 'DOC', qty: 1, desc: 'Objectifs liés au bilan carbone, suivis auprès des services.' },
  { name: 'App MindCare', type: 'CODE', qty: 1, desc: 'App de bien-être mental en ligne, avec un compte démo.' },
  { name: 'App La Grotte', type: 'CODE', qty: 1, desc: 'Carnet de muscu : séances guidées, exercices animés, muscles en 3D.' },
  { name: 'Site O’Meals', type: 'CODE', qty: 1, desc: 'Site marchand de restaurant fait en stage (HTML, CSS, JavaScript).' },
  { name: 'Certifications Cisco', type: 'KEY ITEM', qty: 2, key: true, desc: 'Introduction to Cybersecurity · Cybersecurity Essentials.' },
]

export const EQUIP_SLOTS = [
  { slot: 'WEAPON', name: 'GLPI', stat: 'ATK', value: 80 },
  { slot: 'ARMOR', name: 'Excel', stat: 'DEF', value: 70 },
  { slot: 'ACCESSORY', name: 'Claude Code', stat: 'LUK', value: 75 },
  { slot: 'OUTFIT', name: 'Teams', stat: 'CHA', value: 70 },
]

export const EQUIP = [
  { cat: 'OUTILS PRO', items: [
    { name: 'GLPI', type: 'Weapon', spec: 'Ticketing, formulaires, suivi', atk: 80 },
    { name: 'Jira', type: 'Item', spec: 'Ancien outil du service, migré', atk: 55 },
    { name: 'Teams', type: 'Accessory', spec: 'Réunions, échanges avec les services', atk: 70 },
    { name: 'Excel', type: 'Armor', spec: 'Facturation, parc, renouvellements', atk: 70 },
  ] },
  { cat: 'SYSTÈMES', items: [
    { name: 'Support poste de travail', type: 'Weapon', spec: '2 ans de support utilisateurs', atk: 75 },
    { name: 'Réseaux', type: 'Armor', spec: 'BTS SIO SISR, titre pro AIS', atk: 55 },
    { name: 'Cybersécurité', type: 'Accessory', spec: '2 certifications Cisco', atk: 45 },
  ] },
  { cat: 'IA & WEB', items: [
    { name: 'Claude Code', type: 'Weapon', spec: 'Mes projets construits avec l’IA', atk: 75 },
    { name: 'GitHub + Vercel', type: 'Item', spec: 'Code et mise en ligne', atk: 50 },
    { name: 'HTML / CSS', type: 'Accessory', spec: 'Bases légères', atk: 25 },
  ] },
  { cat: 'CRÉATION', items: [
    { name: 'Figma', type: 'Item', spec: 'Maquettes MindCare', atk: 40 },
    { name: 'Montage vidéo', type: 'Accessory', spec: 'Nox & Pico', atk: 60 },
    { name: 'Retouche photo', type: 'Accessory', spec: 'Photo perso', atk: 55 },
  ] },
]

// Mes "personas" = mes casquettes
export const PERSONAS = [
  { name: 'CHEF DE PROJET', arcana: 'EMPEROR', num: 'IV', level: 4, strong: 'Outils qui se marchent dessus', weak: 'Réunions sans ordre du jour',
    skills: ['Ateliers', 'Recette', 'Relais métier', 'Mise en prod'],
    stats: [62, 50, 70, 50, 58],
    desc: 'J’ai mené la bascule du service de JIRA vers GLPI : ateliers, recette, mise en production, puis suivi des évolutions.' },
  { name: 'COORDINATEUR IT', arcana: 'HIEROPHANT', num: 'V', level: 4, strong: 'Fichiers en vrac', weak: 'Excel qui plante',
    skills: ['Gestion de parc', 'Facturation', 'Renouvellements', 'Suivi'],
    stats: [58, 52, 72, 48, 55],
    desc: 'Assistant coordinateur au service Environnement Utilisateurs : flotte mobile, facturation, renouvellement des tablettes.' },
  { name: 'SUPPORT', arcana: 'STRENGTH', num: 'XI', level: 5, strong: 'Postes en panne', weak: 'Ticket « ça marche pas »',
    skills: ['Tickets', 'Postes', 'Comptes', 'Accompagnement'],
    stats: [66, 44, 74, 56, 50],
    desc: '2 ans au support informatique de Hexafret, après un BTS SIO option SISR et un titre pro AIS.' },
  { name: 'GREEN IT', arcana: 'TEMPERANCE', num: 'XIV', level: 3, strong: 'Gaspillage', weak: 'Impressions inutiles',
    skills: ['Réunions', 'Bilan carbone', 'Objectifs', 'Suivi'],
    stats: [48, 56, 60, 52, 62],
    desc: 'Je gère la communauté numérique responsable du pôle informatique : objectifs liés au bilan carbone et suivi auprès des services.' },
  { name: 'BUILDER IA', arcana: 'MAGICIAN', num: 'I', level: 3, strong: 'Page blanche', weak: 'Code écrit à la main',
    skills: ['Claude Code', 'Prompts', 'Tests', 'Mise en ligne'],
    stats: [50, 70, 52, 66, 64],
    desc: 'Je construis mes projets avec l’IA : MindCare, La Grotte, ce portfolio, et la chaîne Nox & Pico.' },
]
export const PERSONA_STAT_KEYS = ['St', 'Ma', 'En', 'Ag', 'Lu']

// status : 'CLEARED' | 'IN PROGRESS'
export const QUESTS = [
  {
    id: 'glpi', name: 'JIRA → GLPI', status: 'CLEARED', date: '2026', client: 'Hexafret — service Environnement Utilisateurs',
    role: 'Animation · Recette · Relais métier',
    summary: 'Faire passer tout le service sur un seul outil de ticketing.',
    context: 'Deux outils coexistaient dans le même service : JIRA côté support équipements, GLPI côté support applicatif. JIRA ne collait pas aux besoins et chaque modification était facturée par le prestataire.',
    mission: [
      'Animer des ateliers avec l’équipe pour refondre les formulaires.',
      'Piloter la recette avec un cahier de recette.',
      'Faire le relais entre l’équipe et le référent GLPI interne.',
      'Suivre les demandes d’évolution après la mise en production.',
    ],
    results: ['Tous les tickets récupérés, sans perte', 'Équipe formée sur GLPI', 'Évolutions faites en interne, sans prestataire'],
    stack: ['GLPI', 'JIRA', 'Cahier de recette', 'Conduite du changement'],
    live: '', source: '', hue: 1,
    compare: { before: { label: 'Formulaires JIRA', mock: 'cluttered' }, after: { label: 'Formulaires GLPI', mock: 'clean' } },
  },
  {
    id: 'tablettes', name: 'RENOUVELLEMENT TABLETTES', status: 'CLEARED', date: '2026', client: 'Hexafret — service Environnement Utilisateurs',
    role: 'Coordination · Données',
    summary: 'Préparer le renouvellement des tablettes des agents.',
    context: 'Une campagne de remplacement des tablettes à préparer à partir des fichiers envoyés par chaque site.',
    mission: [
      'Rassembler les 18 fichiers envoyés par la direction et les sites.',
      'Remplir le fichier de la vague sans toucher à sa structure.',
      'Rapprocher les agents avec l’inventaire (matricule, nom, prénom) et lister les infos manquantes.',
    ],
    results: ['Fichier de vague prêt', 'Liste des valeurs manquantes à compléter'],
    stack: ['Excel', 'Inventaire', 'Gestion de parc'],
    live: '', source: '', hue: 2,
  },
  {
    id: 'facturation', name: 'FACTURATION', status: 'IN PROGRESS', date: 'En continu', client: 'Hexafret — service Environnement Utilisateurs',
    role: 'Suivi · Excel',
    summary: 'Suivre la facturation et les remboursements des lignes mobiles et des terminaux.',
    context: 'Chaque mois, les lignes mobiles et les terminaux des agents doivent être facturés et remboursés selon des règles précises.',
    mission: [
      'Tenir le classeur de suivi (paramètres, lignes métier, lignes individuelles).',
      'Appliquer les règles de remboursement selon le type de ligne ou de terminal.',
    ],
    results: ['Suivi à jour, mois après mois'],
    stack: ['Excel', 'Facturation'],
    live: '', source: '', hue: 5,
  },
  {
    id: 'numresp', name: 'NUMÉRIQUE RESPONSABLE', status: 'IN PROGRESS', date: 'En continu', client: 'Hexafret — pôle informatique',
    role: 'Animation de la communauté',
    summary: 'Faire baisser l’empreinte carbone du numérique au sein du pôle.',
    context: 'Le pôle informatique a une communauté numérique responsable : je la gère.',
    mission: [
      'Organiser les réunions et les échanges sur les améliorations du bilan carbone.',
      'Mettre en place des objectifs.',
      'Suivre ces objectifs auprès des différents services.',
    ],
    results: ['Objectifs fixés et suivis par service'],
    stack: ['Animation', 'Bilan carbone', 'Teams'],
    live: '', source: '', hue: 4,
  },
  {
    id: 'mindcare', name: 'MINDCARE', status: 'CLEARED', date: '2026', client: 'Projet de bachelor — en binôme',
    role: 'Chef de projet · Dev',
    summary: 'App web de bien-être mental, conçue et mise en ligne à deux.',
    context: 'Projet d’école : concevoir un vrai produit, le mettre en ligne et le défendre devant un jury.',
    mission: [
      'Cadrer les fonctionnalités : humeur du jour, journal, respiration et méditation, contact d’urgence, progression.',
      'Faire les maquettes dans Figma.',
      'Développer avec l’IA (Claude Code) et suivre le projet sur GitHub.',
    ],
    results: ['App en ligne avec un compte démo'],
    stack: ['Figma', 'GitHub', 'Claude Code', 'Vercel'],
    live: 'https://mindecarre.vercel.app', source: 'https://github.com/gaappj/mindecarre', hue: 0,
    compare: { before: { label: 'Maquette Figma', mock: 'figma' }, after: { label: 'App en ligne', mock: 'app' } },
  },
  {
    id: 'grotte', name: 'LA GROTTE', status: 'IN PROGRESS', date: '2026', client: 'Projet perso',
    role: 'Idée · Dev avec l’IA',
    summary: 'Un carnet de muscu pour la maison ou la salle.',
    context: 'Je voulais une app qui me guide pendant mes séances et qui compte ce que je mange.',
    mission: [
      'Guider les séances Push / Pull : charges, temps de repos, alerte sur la montre.',
      'Montrer chaque exercice en animation et les muscles qui travaillent en 3D.',
      'Compter ce que je mange.',
    ],
    results: ['App que j’utilise', 'Code public sur GitHub'],
    stack: ['Claude', 'Web', '3D'],
    live: '', source: 'https://github.com/lunar910/la-grotte', hue: 3,
  },
  {
    id: 'rayneo', name: 'LUNETTES RAYNEO iO + BAGUE', status: 'IN PROGRESS', date: 'En préparation', client: 'Projet perso',
    role: 'Idée · Architecture · Conception',
    summary: 'Un duo lunettes connectées + bague pour piloter mes propres fonctions sans sortir le téléphone.',
    context: 'J’utilise des lunettes RayNeo iO (écran vert dans le verre, micros, pas de caméra). Les lunettes n’acceptent pas d’autre appareil Bluetooth : le téléphone Android sert donc de pont entre une bague connectée et les lunettes. Idée inspirée du duo lunettes + bague d’Even Realities.',
    mission: [
      'Bague : 3 tapotements lancent l’enregistrement audio sur les lunettes, avec « REC ON » affiché sur le verre.',
      'App Android (Kotlin) : capter la bague en arrière-plan et piloter l’app RayNeo AI.',
      'Widgets sur le verre, 2 ou 3 lignes max : muscu (séries, récup, série validée à la voix et enregistrée dans La Grotte), cardio, prochain RER automatique en semaine.',
      'Autres idées : téléprompteur piloté à la bague, assistant vocal à réponses courtes, hydratation, bilan du soir.',
    ],
    results: ['Architecture et fonctions définies', 'Widgets maquettés', 'Bague pas encore achetée, app Android à développer'],
    stack: ['RayNeo iO', 'Android · Kotlin', 'Bluetooth', 'IA'],
    live: '', source: 'https://github.com/lunar910/rayneo-io-ring', hue: 2,
  },
  {
    id: 'noxpico', name: 'NOX & PICO', status: 'IN PROGRESS', date: 'Oct. 2026', client: 'Projet perso — TikTok, avec un collaborateur',
    role: 'Co-créateur',
    summary: 'Une chaîne TikTok en pixel art.',
    context: 'Une chaîne lancée fin octobre 2026 avec deux personnages récurrents, Nox et Pico.',
    mission: ['Écrire et produire les épisodes.', 'Monter les vidéos au format vertical.', 'Publier sur TikTok.'],
    results: ['Chaîne lancée'],
    stack: ['Pixel art', 'Montage vidéo', 'IA'],
    live: 'https://www.tiktok.com/@noxetpico', source: '', hue: 6,
  },
  {
    id: 'omeals', name: 'O’MEALS', status: 'CLEARED', date: '2023', client: 'Stage — 1re année de BTS SIO',
    role: 'Création du site',
    summary: 'Le site marchand d’un restaurant.',
    context: 'Mon stage de première année de BTS SIO : créer le site marchand du restaurant O’Meals.',
    mission: ['Faire les pages du site.', 'Écrire le HTML, le CSS et le JavaScript.'],
    results: ['Site marchand livré'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    live: '', source: '', hue: 7,
  },
]

// when : texte libre ('2026 → 2028', 'EN COURS'…). Du plus récent au plus ancien.
export const TIMELINE = [
  { when: '2026 → 2028', label: 'Mastère Management et Conseil en SI — ESGI Paris', kind: 'FORMATION', note: 'En alternance. Gouvernance des SI, management des services IT, conseil en transformation numérique.' },
  { when: '2025 → AUJ.', label: 'Assistant coordinateur — Hexafret', kind: 'ALTERNANCE', note: 'Pôle informatique, service Environnement Utilisateurs : migration GLPI, renouvellement des tablettes, facturation, numérique responsable.' },
  { when: '10/2026', label: 'Lancement de Nox & Pico', kind: 'PERSO', note: 'Chaîne TikTok en pixel art, avec un collaborateur.' },
  { when: '2025 → 2026', label: 'Bachelor Chef de projet digital — Ynov', kind: 'FORMATION', note: 'Projet MindCare en binôme.' },
  { when: '2024 → 2025', label: 'Titre pro AIS — GRETA METEHOR Paris', kind: 'FORMATION', note: 'Administrateur d’Infrastructures Sécurisées.' },
  { when: '2023 → 2025', label: 'Support informatique — Hexafret', kind: 'ALTERNANCE', note: 'Support utilisateurs au service Environnement Utilisateurs.' },
  { when: '2022 → 2024', label: 'BTS SIO option SISR — Lycée Parc des Loges', kind: 'FORMATION', note: 'Services informatiques aux organisations, solutions d’infrastructure, systèmes et réseaux.' },
  { when: '2023', label: 'Stage — site O’Meals', kind: 'STAGE', note: 'Site marchand d’un restaurant en HTML, CSS et JavaScript.' },
  { when: '2018 → 2022', label: 'Bac pro Systèmes numériques — Lycée Georges Brassens', kind: 'FORMATION', note: 'Option C : réseaux informatiques et systèmes communicants.' },
]

// cmd : nom court de la commande dans la roue de contact (façon menu de combat)
export const LINKS = [
  { arcana: 'STAR', num: 'XVII', name: 'Email', cmd: 'MAIL', value: 'moreaukillian91@gmail.com', url: 'mailto:moreaukillian91@gmail.com', rank: 7 },
  { arcana: 'EMPEROR', num: 'IV', name: 'LinkedIn', cmd: 'RÉSEAU', value: 'linkedin.com/in/moreau-killian-2aba01222', url: 'https://www.linkedin.com/in/moreau-killian-2aba01222/', rank: 6 },
  { arcana: 'CHARIOT', num: 'VII', name: 'TikTok — Nox & Pico', cmd: 'VIDÉOS', value: '@noxetpico', url: 'https://www.tiktok.com/@noxetpico', rank: 4 },
  { arcana: 'MAGICIAN', num: 'I', name: 'GitHub', cmd: 'CODE', value: 'github.com/lunar910', url: 'https://github.com/lunar910', rank: 5 },
  { arcana: 'JUDGEMENT', num: 'XX', name: 'CV (PDF)', cmd: 'CV', value: 'Généré depuis le site, toujours à jour', action: 'pdf', rank: 10 },
]

// Série Nox & Pico (section Hors quête). Pour chaque épisode : son lien TikTok (tiktok)
// et/ou un fichier MP4 posé dans public/videos/ (src: '/videos/ep1.mp4', poster: image facultative).
export const NOX_PICO = {
  profile: 'https://www.tiktok.com/@noxetpico',
  episodes: [
    { num: 1, title: 'Épisode 1', topic: 'Lien de l’épisode à ajouter', tiktok: '', src: '', poster: '' },
  ],
}

export const CONTACT_EMAIL = 'moreaukillian91@gmail.com'

// Adresse publique de ton site (sert au QR code et à l'image de partage). Ex. 'https://killian-moreau.vercel.app'
export const SITE_URL = 'https://killian-moreau.vercel.app'

export const CREDITS = {
  disclaimer: "Portfolio fan-made. Le style s'inspire de l'univers graphique des jeux Persona (Atlus / SEGA), sans affiliation, et du thème « Manifeste » du portfolio d'Antoine Benjamin Pierrot. Aucune image, police ou son des jeux n'est utilisé.",
  refs: [
    { name: 'Antoine Benjamin Pierrot — thème Manifeste', url: 'https://portfolio-antoine-benjamin-pierrot.vercel.app/' },
  ],
  fonts: 'Anton, Barlow Semi Condensed, DM Serif Display, Space Mono — SIL Open Font License.',
}
