// Les quatre premiers projets composent la sélection. Les identifiants servent aussi aux liens directs.
export const projects=[
 {
  id:'glpi', title:['Jira → GLPI','Jira → GLPI'], org:['Hexafret','Hexafret'], kind:'work', date:'2026',
  topic:['Migration du support','IT support migration'],
  summary:["Le support utilisait Jira pour le matériel et GLPI pour les applications. Chaque modification de Jira passait par un prestataire.","We used Jira for hardware requests and GLPI for applications. Changes to Jira had to go through an external vendor."],
  contribution:["J’ai animé les ateliers sur les formulaires, écrit le cahier de recette et organisé les tests avec les utilisateurs. Après la mise en service, j’ai suivi les demandes d’évolution avec le référent GLPI.","I led form design workshops, wrote the acceptance test plan and coordinated user testing. After launch, I worked with the GLPI lead to track change requests."],
  outcome:["Nous avons repris tous les tickets dans GLPI. L’équipe peut désormais modifier ses formulaires en interne.","Every ticket made it into GLPI. The support team can now update its own forms."],
  link:['Tous les tickets repris dans un seul outil.','Every ticket moved into one system.']
 },
 {
  id:'mindcare',title:['MindCare','MindCare'],org:['Ynov','Ynov'], kind:'school', date:'2026',
  topic:['Application de bien-être','Wellbeing app'],
  summary:["Pour notre projet de bachelor, mon binôme et moi devions livrer un produit en ligne et le présenter à un jury. Nous avons choisi un journal de bord pour le bien-être mental.","For our bachelor’s project, a teammate and I had to ship a working product and present it to a panel. We chose to build a wellbeing journal."],
  contribution:["J’ai cadré les fonctionnalités avec mon binôme et dessiné les écrans dans Figma. J’ai aussi participé au développement avec Claude Code et suivi les versions sur GitHub.","As project lead, I defined the scope with my teammate and designed the screens in Figma. I also helped build the app with Claude Code and tracked changes on GitHub."],
  outcome:["Notre prototype en ligne permet de noter son humeur, de tenir un journal et de suivre des exercices de respiration.","Our working prototype brings together mood tracking, journalling and guided breathing exercises."],
  caption:['Écran d’accueil reconstitué avec des données d’exemple.','Recreated home screen with sample data.'],
  url:'https://mindecarre.vercel.app', action:['Voir le prototype','View the prototype'],
  link:['Un prototype en ligne, réalisé en binôme.','A working prototype built by two students.']
 },
 {
  id:'grotte',title:['La Grotte','La Grotte'],org:['Projet personnel','Personal project'],kind:'personal',date:'2026',
  topic:['Carnet de musculation','Workout log'],
  summary:["En pleine séance, je voulais retrouver ma charge et mon temps de repos sans fouiller dans mes notes.","In the middle of a workout, I wanted to check weights and rest times without scrolling through my notes."],
  contribution:["J’ai défini les séances Push et Pull, les charges et les temps de repos. Je développe l’application avec l’aide de l’IA et je la teste pendant mes entraînements.","I designed the push and pull sessions, sets, weights and rest periods. I use AI to help with development and test new features at the gym."],
  outcome:["J’utilise ce carnet à la salle pour suivre mes séries, voir les muscles sollicités en 3D et retrouver ma progression.","I use this workout log to track my sets at the gym, see the muscles involved in 3D and review my progress."],
  caption:['Aperçu illustré. L’alerte sur la montre est simulée.','Illustrative preview. The watch alert is simulated.'],
  url:'https://github.com/lunar910/la-grotte',action:['Voir le code','View source'],
  link:['Le carnet que j’utilise à chaque séance.','The log I use for my own training.']
 },
 {
  id:'tablettes',title:['Parc de tablettes','Tablet inventory'],org:['Hexafret','Hexafret'],kind:'work',date:'2026',
  topic:['Gestion de parc','IT asset management'],
  summary:['Avant de remplacer les tablettes, la direction devait savoir quel agent utilisait quel appareil. Chaque site tenait son propre fichier.','Before replacing the tablets, management needed to know who was using each device. Every site kept a separate file.'],
  contribution:["J’ai rapproché les noms et les matricules de l’inventaire, puis reporté les données dans le modèle Excel de la campagne sans en modifier la structure. J’ai signalé les informations manquantes.","I checked names and employee IDs against the inventory, fitted the data into the existing Excel template and flagged incomplete records."],
  outcome:["J’ai regroupé 18 fichiers dans un seul tableau. L’équipe peut y repérer les dossiers incomplets avant de remplacer les tablettes.","I consolidated 18 files into a single spreadsheet. The team can now identify incomplete records before replacing the tablets."],
  caption:['Les 18 feuilles de l’accueil font référence à ces 18 fichiers.','The 18 sheets on the home page refer to these 18 files.'],
  link:['18 fichiers réunis dans un tableau de suivi.','18 files combined in a single spreadsheet.']
 },
 {
  id:'numresp',title:['Numérique responsable','Sustainable IT'],org:['Hexafret','Hexafret'],kind:'work',date:['En continu','Ongoing'],
  topic:['Animation de communauté','Community coordination'],
  summary:['Les services du pôle informatique travaillent ensemble sur l’empreinte carbone de leurs activités. J’anime leur communauté numérique responsable.','The IT teams work together on the carbon footprint of their activities. I coordinate their sustainable IT community.'],
  contribution:['Je prépare les réunions du pôle et j’anime les échanges autour du bilan carbone. Avec les services, nous fixons des objectifs dont je suis l’avancement.','I prepare meetings and lead discussions on carbon accounting. We set targets together and I follow up with each team.'],
  outcome:["Chaque service du pôle informatique suit ses propres objectifs de réduction de l’empreinte carbone.","Each IT team tracks its own carbon reduction targets."]
 },
 {
  id:'facturation',title:['Facturation mobile','Mobile billing'],org:['Hexafret','Hexafret'],kind:'work',date:['Chaque mois','Monthly'],
  topic:['Suivi de la flotte','Mobile device management'],
  summary:['Chez Hexafret, les règles de remboursement varient selon le type de ligne et l’appareil utilisé.','At Hexafret, reimbursement rules vary by line type and device.'],
  contribution:["Chaque mois, je distingue les lignes individuelles des lignes métier et j’applique les règles correspondant à chaque ligne et à chaque terminal.","Each month I separate individual and business lines, then apply the appropriate rules for each line and device."],
  outcome:["Je tiens à jour un classeur Excel qui réunit la facturation et les remboursements de la flotte mobile.","I maintain a single Excel workbook for mobile bills and reimbursements."]
 },
 {
  id:'rayneo',title:['RayNeo iO + bague','RayNeo iO + ring'],org:['Projet personnel','Personal project'],kind:'personal',date:['Maquette','Concept'],
  topic:['Interface connectée','Wearable interface'],
  summary:['Je cherche à piloter mes lunettes avec une bague sans sortir mon téléphone. Les deux accessoires ne peuvent pas communiquer directement.','I want to control my glasses with a ring without taking out my phone. The two accessories cannot communicate directly.'],
  contribution:['J’ai conçu une architecture où un téléphone Android sert de relais. J’ai aussi dessiné de petits écrans pour afficher les séries de musculation ou le prochain RER dans le verre.','I designed an architecture in which an Android phone acts as a bridge. I also mocked up tiny displays for workout sets and upcoming train times.'],
  outcome:['L’architecture et les maquettes sont prêtes. L’application Android et la connexion de la bague restent à développer.','The architecture and mockups are ready. The Android app and ring connection have yet to be built.'],
  url:'https://github.com/lunar910/rayneo-io-ring',action:['Voir le projet','View project']
 },
 {
  id:'noxpico',title:['Nox & Pico','Nox & Pico'],org:['Projet personnel','Personal project'],kind:'personal',date:'2026',
  topic:['Série en pixel art','Pixel art series'],
  summary:["À deux, nous avons imaginé une série de vidéos courtes en pixel art autour de deux personnages récurrents, Nox et Pico.","A collaborator and I created a short pixel art series centred on two recurring characters, Nox and Pico."],
  contribution:["Je coécris les épisodes, participe à la production des scènes et monte les vidéos au format vertical pour TikTok.","I co-write the episodes, help produce each scene and edit the vertical videos for TikTok."],
  outcome:['Nous avons lancé la chaîne TikTok en octobre 2026 et nous y publions les épisodes.','We launched the TikTok channel in October 2026 and publish the episodes there.'],
  url:'https://www.tiktok.com/@noxetpico',action:['Voir les épisodes','Watch the episodes']
 },
 {
  id:'omeals',title:['O’Meals','O’Meals'],org:['Stage','Internship'],kind:'school',date:'2023',
  topic:['Site marchand','E-commerce site'],
  summary:["En première année de BTS SIO, j’ai effectué mon stage chez O’Meals. Le restaurant souhaitait disposer de son propre site marchand.","In my first year of IT studies, I joined O’Meals as an intern. The restaurant wanted its own e-commerce site."],
  contribution:["J’ai construit les pages en HTML, réalisé la mise en forme en CSS et ajouté les interactions en JavaScript.","I built the pages in HTML, styled them with CSS and used JavaScript for the interactions."],
  outcome:["Pendant mon stage, j’ai développé et livré le site marchand du restaurant O’Meals.","I built and delivered the restaurant’s e-commerce website during my internship."]
 }
]
