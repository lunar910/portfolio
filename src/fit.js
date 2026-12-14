// Analyse "Fit poste" : tout se passe dans le navigateur, rien n'est envoyé.
// FIT_SKILLS = ce que je sais faire (avec une preuve) + les mots qui le signalent dans une offre.
// FIT_GAPS = des mots courants que je ne revendique pas : affichés honnêtement en "à creuser".
// Les mots sont écrits en minuscules et sans accents.

export const FIT_SKILLS = [
  { name: 'Gestion de projet', proof: 'Migration JIRA → GLPI, MindCare', en: ['Project management', 'JIRA → GLPI migration, MindCare'], terms: ['gestion de projet', 'gestion de projets', 'chef de projet', 'cheffe de projet', 'pilotage', 'piloter', 'coordination', 'coordonner', 'coordinateur', 'planning', 'project management', 'project manager', 'coordinator', 'deploiement', 'mise en production'] },
  { name: 'Recette & tests', proof: 'Cahier de recette GLPI', en: ['Acceptance testing', 'GLPI test plan'], terms: ['recette', 'cahier de recette', 'tests fonctionnels', 'test', 'tests', 'qualification', 'uat', 'acceptance testing', 'testing'] },
  { name: 'Ateliers & communication', proof: 'Ateliers GLPI, communauté numérique responsable', en: ['Workshops & communication', 'GLPI workshops, sustainable IT community'], terms: ['atelier', 'ateliers', 'animer', 'animation', 'reunion', 'reunions', 'communication', 'relationnel', 'workshop', 'workshops', 'meetings', 'stakeholders', 'metiers'] },
  { name: 'Conduite du changement', proof: 'Accompagnement de l’équipe sur GLPI', en: ['Change management', 'Helping the team adopt GLPI'], terms: ['conduite du changement', 'accompagnement', 'accompagner', 'formation des utilisateurs', 'change management', 'adoption'] },
  { name: 'Support utilisateurs', proof: '2 ans au support informatique chez Hexafret', en: ['User support', '2 years of IT support at Hexafret'], terms: ['support', 'support utilisateurs', 'helpdesk', 'help desk', 'assistance', 'service desk', 'n1', 'n2', 'niveau 1', 'niveau 2', 'incidents', 'ticket', 'tickets', 'ticketing', 'user support'] },
  { name: 'GLPI / JIRA', proof: 'Migration de l’outil de ticketing', en: ['GLPI / JIRA', 'Ticketing tool migration'], terms: ['glpi', 'jira', 'itsm'] },
  { name: 'Gestion de parc', proof: 'Renouvellement des tablettes, flotte mobile', en: ['Asset management', 'Tablet renewal, mobile fleet'], terms: ['gestion de parc', 'parc informatique', 'inventaire', 'flotte', 'flotte mobile', 'telephonie', 'materiel', 'equipements', 'asset management', 'inventory', 'fleet'] },
  { name: 'Réseaux & systèmes', proof: 'BTS SIO SISR, titre pro AIS', en: ['Networks & systems', 'BTS SIO infrastructure track, AIS title'], terms: ['reseau', 'reseaux', 'systemes', 'infrastructure', 'infrastructures', 'windows', 'active directory', 'tcp/ip', 'network', 'networks', 'systems'] },
  { name: 'Cybersécurité (bases)', proof: '2 certifications Cisco', en: ['Cybersecurity (basics)', '2 Cisco certifications'], terms: ['cybersecurite', 'cyber', 'securite informatique', 'cybersecurity', 'security'] },
  { name: 'Excel / suivi', proof: 'Facturation, renouvellements', en: ['Excel / tracking', 'Billing, renewals'], terms: ['excel', 'tableur', 'reporting', 'tableau de bord', 'tableaux de bord', 'kpi', 'indicateurs', 'facturation', 'budget', 'suivi budgetaire', 'dashboard', 'billing'] },
  { name: 'Numérique responsable', proof: 'Communauté du pôle, objectifs bilan carbone', en: ['Sustainable IT', 'Department community, carbon goals'], terms: ['numerique responsable', 'green it', 'rse', 'bilan carbone', 'sobriete', 'developpement durable', 'sustainable', 'sustainability', 'csr'] },
  { name: 'Outils collaboratifs', proof: 'Teams au quotidien', en: ['Collaboration tools', 'Teams every day'], terms: ['teams', 'microsoft 365', 'office 365', 'office', 'sharepoint', 'outlook'] },
  { name: 'IA générative', proof: 'MindCare, La Grotte, ce portfolio', en: ['Generative AI', 'MindCare, La Grotte, this portfolio'], terms: ['ia', 'intelligence artificielle', 'ia generative', 'chatgpt', 'claude', 'llm', 'ai', 'genai', 'prompt'] },
  { name: 'HTML / CSS (bases)', proof: 'Site O’Meals en stage', en: ['HTML / CSS (basics)', 'O’Meals website internship'], terms: ['html', 'css', 'site web', 'site internet', 'website'] },
  { name: 'Figma (bases)', proof: 'Maquettes MindCare', en: ['Figma (basics)', 'MindCare mockups'], terms: ['figma', 'maquette', 'maquettes', 'wireframe', 'wireframes', 'mockup', 'mockups'] },
  { name: 'Contenu & vidéo', proof: 'Chaîne Nox & Pico', en: ['Content & video', 'Nox & Pico channel'], terms: ['video', 'videos', 'montage', 'creation de contenu', 'reseaux sociaux', 'tiktok', 'content creation', 'social media'] },
]

export const FIT_GAPS = [
  { name: 'React / frameworks JS', en: 'React / JS frameworks', terms: ['react', 'reactjs', 'react.js', 'next.js', 'nextjs', 'angular', 'vue', 'vue.js', 'vuejs'] },
  { name: 'JavaScript / TypeScript', terms: ['javascript', 'typescript', 'es6'] },
  { name: 'Node.js / API', en: 'Node.js / APIs', terms: ['node', 'nodejs', 'node.js', 'express', 'api', 'api rest', 'back-end', 'backend'] },
  { name: 'SQL / bases de données', en: 'SQL / databases', terms: ['sql', 'postgresql', 'postgres', 'mysql', 'base de donnees', 'bases de donnees', 'database', 'databases'] },
  { name: 'Python', terms: ['python'] },
  { name: 'Java', terms: ['java'] }, { name: 'PHP / Symfony / Laravel', terms: ['php', 'symfony', 'laravel'] },
  { name: 'C# / .NET', terms: ['c#', '.net', 'dotnet'] },
  { name: 'Docker / Kubernetes', terms: ['docker', 'kubernetes', 'terraform', 'devops'] },
  { name: 'Cloud (AWS / Azure / GCP)', terms: ['aws', 'azure', 'gcp', 'google cloud'] },
  { name: 'Méthodes agiles / Scrum', en: 'Agile / Scrum', terms: ['agile', 'agiles', 'agilite', 'scrum', 'kanban', 'sprint', 'sprints'] },
  { name: 'ITIL', terms: ['itil'] },
  { name: 'Salesforce / SAP', terms: ['salesforce', 'sap'] }, { name: 'Power BI', terms: ['power bi', 'powerbi'] },
  { name: 'Data science / ML', en: 'Data science / ML', terms: ['machine learning', 'data science', 'deep learning'] },
]

export const SAMPLE_OFFER_EN = `Work-study — Digital Project Manager
Responsibilities: lead web projects from requirements to go-live, facilitate workshops with business teams, write specifications and run acceptance testing.
Tools: JIRA or GLPI, Excel, Teams. Nice to have: SQL basics.
Experience with Agile methods (Scrum) is a plus.`

export const SAMPLE_OFFER = `Alternance — Chef de projet digital (H/F)
Missions : piloter des projets web de l'expression du besoin à la mise en production, animer des ateliers avec les métiers, rédiger le cahier des charges et suivre la recette.
Environnement : JIRA ou GLPI, Excel, Teams. Un plus : notions de SQL.
La connaissance des méthodes agiles (Scrum) est appréciée.`

// Normalise caractère par caractère (même longueur que le texte d'origine)
export const norm1 = (str) => [...str].map((c) => {
  const n = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  return n.length ? n[0] : ' '
}).join('')

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/#]/g, '\\$&')
const termRe = (t) => new RegExp(`(?<![a-z0-9#+.])${esc(t)}(?![a-z0-9#+])`, 'g')

export function analyze(text) {
  const src = text || ''
  const n = norm1(src)
  const hits = [] // { start, end, kind, name }
  const scan = (list, kind) => list.map((entry) => {
    let found = false
    for (const t of entry.terms) {
      const re = termRe(t)
      let m
      while ((m = re.exec(n))) { found = true; hits.push({ start: m.index, end: m.index + m[0].length, kind, name: entry.name }) }
    }
    return found ? entry : null
  }).filter(Boolean)
  const matched = scan(FIT_SKILLS, 'skill')
  const gaps = scan(FIT_GAPS, 'gap')
  // segments sans chevauchement (on garde les plus longs d'abord)
  hits.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start))
  const segs = []
  let cur = 0
  for (const h of hits) {
    if (h.start < cur) continue
    if (h.start > cur) segs.push({ text: src.slice(cur, h.start) })
    segs.push({ text: src.slice(h.start, h.end), kind: h.kind })
    cur = h.end
  }
  if (cur < src.length) segs.push({ text: src.slice(cur) })
  const total = matched.length + gaps.length
  const score = total ? Math.round((matched.length / total) * 100) : 0
  const verdict = !total ? '' : score >= 75 ? 'ÇA COLLE !' : score >= 50 ? 'BON MATCH' : score >= 25 ? 'À DISCUTER' : 'PAS ENCORE MON PROFIL'
  return { matched, gaps, score, verdict, segs, total }
}
