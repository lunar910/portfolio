// ─────────────────────────────────────────────────────────────
//  ENGLISH VERSION OF THE CONTENT (same structure as data.js).
// ─────────────────────────────────────────────────────────────
import * as FR from './data'

export const LOREM = FR.LOREM

export const PROFILE = {
  ...FR.PROFILE,
  title: 'Digital project manager',
  subtitle: 'IT coordination · Support · Project management',
  status: 'Work-study apprentice at Hexafret · Master’s student at ESGI',
  school: 'ESGI Paris · MCSI Master’s',
  availability: 'Available from September 2028',
  languages: [
    { name: 'French', level: 'Native' },
    { name: 'English', level: 'Intermediate' },
  ],
  bio: 'Work-study apprentice at Hexafret for 4 years, in the IT department (User Environment team): 2 years in IT support, then assistant coordinator. Alongside, I’m studying for the Master’s in Information Systems Management and Consulting at ESGI Paris (2026-2028).',
  bioLong: 'I’m motivated and I want to prove my worth in a company. I love tech and keep up with it: I build my personal projects with AI (a workout app, this portfolio), and I’m launching a TikTok channel, Nox & Pico. My studies run back to back with no break: vocational baccalaureate, BTS SIO, AIS professional title, bachelor’s, master’s.',
  interests: [
    { name: 'Cycling', note: 'Sport' },
    { name: 'Weight training', note: 'Sport · my app La Grotte' },
    { name: 'Video games', note: 'Leisure' },
    { name: 'Photo & editing', note: 'Creative' },
    { name: 'Travel', note: 'Discovery' },
    { name: 'Tech & AI', note: 'Keeping up every day' },
  ],
}

export const ABOUT_CARDS = [
  { title: 'Profile', text: 'IT assistant coordinator on a work-study contract: support, asset management, follow-up of the team’s tools and projects.' },
  { title: 'Education', text: 'Master’s in Information Systems Management and Consulting at ESGI Paris (2026-2028), after a digital project management bachelor’s at Ynov.' },
  { title: 'Goal', text: 'Finish my master’s and be available in September 2028 as a digital project manager.' },
]

export const BASE_STATS = FR.BASE_STATS.map((s) => ({ ...s, key: { GESTION: 'PM', 'CRÉA': 'CREA' }[s.key] ?? s.key }))

export const SOCIAL_STATS = [
  { key: 'RIGOR', rank: FR.SOCIAL_STATS[0].rank, ranks: ['Sloppy', 'Decent', 'Careful', 'Solid', 'Methodical', 'Surgical'] },
  { key: 'CREATIVITY', rank: FR.SOCIAL_STATS[1].rank, ranks: ['Bland', 'Curious', 'Inspired', 'Original', 'Inventive', 'Visionary'] },
  { key: 'COMMUNICATION', rank: FR.SOCIAL_STATS[2].rank, ranks: ['Quiet', 'Clear', 'Composed', 'Convincing', 'Unifying', 'Charismatic'] },
]

const AXIS_EN = { GESTION: 'PM', 'TECH & IA': 'TECH & AI', 'CRÉATIVITÉ': 'CREATIVITY', 'CAFÉINE': 'CAFFEINE' }
export const RADAR = FR.RADAR.map((r) => ({ ...r, axis: AXIS_EN[r.axis] ?? r.axis }))

const EL_EN = { GESTION: 'MANAGEMENT', HUMAIN: 'PEOPLE', IA: 'AI', 'CRÉA': 'CREATIVE' }
export const ELEMENTS = Object.fromEntries(Object.entries(FR.ELEMENTS).map(([k, v]) => [k, { ...v, label: EL_EN[v.label] ?? v.label }]))

const SKILL_EN = {
  'PILOTAGE DE PROJET': ['PROJECT MANAGEMENT', 'JIRA → GLPI migration: requirements, workshops, testing, go-live. Project lead on MindCare.'],
  'RECETTE & TESTS': ['ACCEPTANCE TESTING', 'Test plan and testing campaign with the team before switching to GLPI.'],
  'GESTION DE PARC & FLOTTE': ['ASSET & FLEET MANAGEMENT', 'Tablet renewal, follow-up of the agents’ devices and mobile lines.'],
  'SUPPORT UTILISATEURS': ['USER SUPPORT', '2 years in IT support at Hexafret: tickets, workstations, accounts, helping staff.'],
  'RÉSEAUX & SYSTÈMES': ['NETWORKS & SYSTEMS', 'BTS SIO (infrastructure track) and the Secure Infrastructure Administrator professional title.'],
  'CYBERSÉCURITÉ': ['CYBERSECURITY', 'Cisco certifications: Introduction to Cybersecurity and Cybersecurity Essentials.'],
  'SUIVI DE FACTURATION': ['BILLING FOLLOW-UP', 'Billing and reimbursement of mobile lines and devices, in Excel.'],
  'EXCEL': ['EXCEL', 'Tracking workbooks: billing, tablet renewal, inventories.'],
  'ANIMATION DE RÉUNIONS': ['RUNNING MEETINGS', 'Workshops to redesign the GLPI forms, meetings of the sustainable IT community.'],
  'NUMÉRIQUE RESPONSABLE': ['SUSTAINABLE IT', 'I run the department’s community: carbon footprint goals and follow-up with each team.'],
  'CONDUITE DU CHANGEMENT': ['CHANGE MANAGEMENT', 'Helping the team adopt GLPI and collecting change requests after go-live.'],
  'DEV ASSISTÉ PAR IA': ['AI-ASSISTED DEV', 'I build my projects with AI (Claude Code): MindCare, La Grotte, this portfolio. I describe, test and fix.'],
  'HTML / CSS': ['HTML / CSS', 'Light basics. First website during an internship: an online shop for a restaurant (O’Meals).'],
  'FIGMA': ['FIGMA', 'Mockups for the MindCare project.'],
  'VIDÉO & CONTENU': ['VIDEO & CONTENT', 'Nox & Pico TikTok channel, video editing, photo editing.'],
}
export const SKILLS = FR.SKILLS.map((s) => ({ ...s, name: SKILL_EN[s.name]?.[0] ?? s.name, desc: SKILL_EN[s.name]?.[1] ?? s.desc }))

const ITEM_EN = {
  'Formulaires GLPI': ['GLPI forms', 'Forms redesigned with the team during the JIRA → GLPI migration.'],
  'Cahier de recette GLPI': ['GLPI test plan', 'The basis of the tests before GLPI went live.'],
  'Fichier de renouvellement': ['Renewal file', 'Tablet renewal campaign: one file filled from 18 files sent by head office and the sites.'],
  'Classeur de facturation': ['Billing workbook', 'Billing and reimbursement follow-up for mobile lines and devices.'],
  'Objectifs numérique responsable': ['Sustainable IT goals', 'Carbon footprint goals, followed up with each team.'],
  'App MindCare': ['MindCare app', 'Live mental wellness app, with a demo account.'],
  'App La Grotte': ['La Grotte app', 'Workout log: guided sessions, animated exercises, muscles in 3D.'],
  'Site O’Meals': ['O’Meals website', 'Restaurant online shop built during an internship (HTML, CSS, JavaScript).'],
  'Certifications Cisco': ['Cisco certifications', 'Introduction to Cybersecurity · Cybersecurity Essentials.'],
}
export const ITEMS = FR.ITEMS.map((i) => ({ ...i, name: ITEM_EN[i.name]?.[0] ?? i.name, desc: ITEM_EN[i.name]?.[1] ?? i.desc, type: { OUTIL: 'TOOL' }[i.type] ?? i.type }))

export const EQUIP_SLOTS = FR.EQUIP_SLOTS

const CAT_EN = { 'OUTILS PRO': 'WORK TOOLS', 'SYSTÈMES': 'SYSTEMS', 'IA & WEB': 'AI & WEB', 'CRÉATION': 'CREATIVE' }
const SPEC_EN = {
  'Ticketing, formulaires, suivi': 'Ticketing, forms, follow-up',
  'Ancien outil du service, migré': 'The team’s former tool, migrated',
  'Réunions, échanges avec les services': 'Meetings, working with other teams',
  'Facturation, parc, renouvellements': 'Billing, assets, renewals',
  '2 ans de support utilisateurs': '2 years of user support',
  'BTS SIO SISR, titre pro AIS': 'BTS SIO (infrastructure), AIS title',
  '2 certifications Cisco': '2 Cisco certifications',
  'Mes projets construits avec l’IA': 'My projects built with AI',
  'Code et mise en ligne': 'Code and deployment',
  'Bases légères': 'Light basics',
  'Maquettes MindCare': 'MindCare mockups',
  'Photo perso': 'Personal photography',
}
const EQ_NAME_EN = { 'Support poste de travail': 'Workstation support', 'Réseaux': 'Networks', 'Cybersécurité': 'Cybersecurity', 'Montage vidéo': 'Video editing', 'Retouche photo': 'Photo editing' }
export const EQUIP = FR.EQUIP.map((c) => ({
  cat: CAT_EN[c.cat] ?? c.cat,
  items: c.items.map((i) => ({ ...i, name: EQ_NAME_EN[i.name] ?? i.name, spec: SPEC_EN[i.spec] ?? i.spec })),
}))

const PERSONA_EN = [
  { name: 'PROJECT LEAD', strong: 'Tools stepping on each other', weak: 'Meetings with no agenda', skills: ['Workshops', 'Testing', 'Business liaison', 'Go-live'],
    desc: 'I led the team’s switch from JIRA to GLPI: workshops, testing, go-live, then follow-up of change requests.' },
  { name: 'IT COORDINATOR', strong: 'Messy files', weak: 'Excel crashing', skills: ['Asset management', 'Billing', 'Renewals', 'Follow-up'],
    desc: 'Assistant coordinator in the User Environment team: mobile fleet, billing, tablet renewal.' },
  { name: 'SUPPORT', strong: 'Broken workstations', weak: '“It doesn’t work” tickets', skills: ['Tickets', 'Workstations', 'Accounts', 'Helping users'],
    desc: '2 years in IT support at Hexafret, after a BTS SIO (infrastructure track) and the AIS professional title.' },
  { name: 'GREEN IT', strong: 'Waste', weak: 'Pointless printing', skills: ['Meetings', 'Carbon footprint', 'Goals', 'Follow-up'],
    desc: 'I run the IT department’s sustainable IT community: carbon footprint goals and follow-up with each team.' },
  { name: 'AI BUILDER', strong: 'Blank page', weak: 'Hand-written code', skills: ['Claude Code', 'Prompts', 'Testing', 'Deployment'],
    desc: 'I build my projects with AI: MindCare, La Grotte, this portfolio, and the Nox & Pico channel.' },
]
export const PERSONAS = FR.PERSONAS.map((p, k) => ({ ...p, ...PERSONA_EN[k] }))
export const PERSONA_STAT_KEYS = FR.PERSONA_STAT_KEYS

const QUEST_EN = {
  glpi: {
    client: 'Hexafret — User Environment team', role: 'Workshops · Testing · Business liaison',
    summary: 'Move the whole team onto a single ticketing tool.',
    context: 'Two tools coexisted in the same team: JIRA for device support, GLPI for application support. JIRA did not fit the needs and every change was billed by the vendor.',
    mission: ['Run workshops with the team to redesign the forms.', 'Lead acceptance testing with a test plan.', 'Act as the link between the team and the in-house GLPI expert.', 'Follow up change requests after go-live.'],
    results: ['Every ticket migrated, nothing lost', 'Team trained on GLPI', 'Changes made in-house, without a vendor'],
    stack: ['GLPI', 'JIRA', 'Test plan', 'Change management'],
    compare: { before: { label: 'JIRA forms', mock: 'cluttered' }, after: { label: 'GLPI forms', mock: 'clean' } },
  },
  tablettes: {
    name: 'TABLET RENEWAL', client: 'Hexafret — User Environment team', role: 'Coordination · Data',
    summary: 'Prepare the renewal of the agents’ tablets.',
    context: 'A tablet replacement campaign to prepare from the files sent by each site.',
    mission: ['Gather the 18 files sent by head office and the sites.', 'Fill in the wave file without changing its structure.', 'Match agents with the inventory (ID, last name, first name) and list missing information.'],
    results: ['Wave file ready', 'List of missing values to complete'],
    stack: ['Excel', 'Inventory', 'Asset management'],
  },
  facturation: {
    name: 'BILLING', date: 'Ongoing', client: 'Hexafret — User Environment team', role: 'Follow-up · Excel',
    summary: 'Track billing and reimbursements for mobile lines and devices.',
    context: 'Every month, the agents’ mobile lines and devices must be billed and reimbursed according to specific rules.',
    mission: ['Keep the tracking workbook (settings, business lines, individual lines).', 'Apply the reimbursement rules by line or device type.'],
    results: ['Up-to-date tracking, month after month'],
    stack: ['Excel', 'Billing'],
  },
  numresp: {
    name: 'SUSTAINABLE IT', date: 'Ongoing', client: 'Hexafret — IT department', role: 'Community lead',
    summary: 'Reduce the carbon footprint of IT within the department.',
    context: 'The IT department has a sustainable IT community: I run it.',
    mission: ['Organise meetings and discussions on carbon footprint improvements.', 'Set goals.', 'Follow up these goals with the different teams.'],
    results: ['Goals set and tracked by team'],
    stack: ['Facilitation', 'Carbon footprint', 'Teams'],
  },
  mindcare: {
    client: 'Bachelor’s project — team of two', role: 'Project lead · Dev',
    summary: 'A mental wellness web app, designed and put online by two people.',
    context: 'School project: design a real product, put it online and defend it before a jury.',
    mission: ['Scope the features: daily mood, journal, breathing and meditation, emergency contact, progress.', 'Make the mockups in Figma.', 'Build it with AI (Claude Code) and track the project on GitHub.'],
    results: ['Live app with a demo account'],
    compare: { before: { label: 'Figma mockup', mock: 'figma' }, after: { label: 'Live app', mock: 'app' } },
  },
  grotte: {
    client: 'Personal project', role: 'Idea · Built with AI',
    summary: 'A workout log for home or the gym.',
    context: 'I wanted an app that guides me during my sessions and counts what I eat.',
    mission: ['Guide Push / Pull sessions: weights, rest timers, alert on the watch.', 'Show each exercise as an animation and the working muscles in 3D.', 'Count what I eat.'],
    results: ['An app I actually use', 'Public code on GitHub'],
  },
  rayneo: {
    name: 'RAYNEO iO GLASSES + RING', date: 'In preparation', client: 'Personal project', role: 'Idea · Architecture · Design',
    summary: 'Smart glasses + ring combo to control my own features without taking out my phone.',
    context: 'I use RayNeo iO glasses (green in-lens display, microphones, no camera). The glasses don’t accept other Bluetooth devices, so an Android phone acts as the bridge between a smart ring and the glasses. Inspired by Even Realities’ glasses + ring combo.',
    mission: ['Ring: 3 taps start audio recording on the glasses, with “REC ON” shown on the lens.', 'Android app (Kotlin): catch the ring in the background and drive the RayNeo AI app.', 'Widgets on the lens, 2–3 lines max: workout (sets, rest, set confirmed by voice and saved in La Grotte), cardio, next RER train automatically on weekdays.', 'Other ideas: ring-controlled teleprompter, voice assistant with short answers, hydration, evening recap.'],
    results: ['Architecture and features defined', 'Widgets mocked up', 'Ring not bought yet, Android app to build'],
    stack: ['RayNeo iO', 'Android · Kotlin', 'Bluetooth', 'AI'],
  },
  noxpico: {
    client: 'Personal project — TikTok, with a collaborator', role: 'Co-creator',
    summary: 'A pixel-art TikTok channel.',
    context: 'A channel launched at the end of October 2026 with two recurring characters, Nox and Pico.',
    mission: ['Write and produce the episodes.', 'Edit the videos in vertical format.', 'Publish on TikTok.'],
    results: ['Channel launched'],
    stack: ['Pixel art', 'Video editing', 'AI'],
  },
  omeals: {
    client: 'Internship — 1st year of BTS SIO', role: 'Website build',
    summary: 'A restaurant’s online shop.',
    context: 'My first-year BTS SIO internship: build the online shop of the O’Meals restaurant.',
    mission: ['Build the site’s pages.', 'Write the HTML, CSS and JavaScript.'],
    results: ['Online shop delivered'],
  },
}
export const QUESTS = FR.QUESTS.map((q) => ({ ...q, ...(QUEST_EN[q.id] || {}) }))

const KIND_EN = { ALTERNANCE: 'WORK-STUDY', FORMATION: 'EDUCATION', PERSO: 'PERSONAL', 'ÉCOLE': 'SCHOOL', STAGE: 'INTERNSHIP' }
const TL_EN = [
  ['Master’s in IS Management and Consulting — ESGI Paris', 'Work-study. IS governance, IT service management, digital transformation consulting.'],
  ['Assistant coordinator — Hexafret', 'IT department, User Environment team: GLPI migration, tablet renewal, billing, sustainable IT.'],
  ['Nox & Pico launch', 'Pixel-art TikTok channel, with a collaborator.'],
  ['Bachelor’s in digital project management — Ynov', 'MindCare project, team of two.'],
  ['AIS professional title — GRETA METEHOR Paris', 'Secure Infrastructure Administrator.'],
  ['IT support — Hexafret', 'User support in the User Environment team.'],
  ['BTS SIO (infrastructure track) — Lycée Parc des Loges', 'Two-year IT degree: systems, networks and infrastructure solutions.'],
  ['Internship — O’Meals website', 'A restaurant’s online shop in HTML, CSS and JavaScript.'],
  ['Vocational baccalaureate in digital systems — Lycée Georges Brassens', 'Option C: computer networks and communicating systems.'],
]
export const TIMELINE = FR.TIMELINE.map((e, k) => ({
  ...e, when: e.when.replace('AUJ.', 'NOW'), kind: KIND_EN[e.kind] ?? e.kind,
  label: TL_EN[k]?.[0] ?? e.label, note: TL_EN[k]?.[1] ?? e.note,
}))

const CMD_EN = { 'RÉSEAU': 'NETWORK', 'VIDÉOS': 'VIDEOS' }
export const LINKS = FR.LINKS.map((l) => ({
  ...l, cmd: CMD_EN[l.cmd] ?? l.cmd,
  ...(l.action === 'pdf' ? { value: 'Generated from the site, always up to date' } : {}),
  ...(l.value === 'À venir' ? { value: 'Coming soon' } : {}),
}))
export const NOX_PICO = { ...FR.NOX_PICO, episodes: FR.NOX_PICO.episodes.map((e) => ({ ...e, title: e.title.replace('Épisode', 'Episode'), topic: e.topic === 'Lien de l’épisode à ajouter' ? 'Episode link to add' : e.topic })) }
export const CONTACT_EMAIL = FR.CONTACT_EMAIL
export const SITE_URL = FR.SITE_URL

export const CREDITS = {
  ...FR.CREDITS,
  disclaimer: 'Fan-made portfolio. The style is inspired by the visual world of the Persona games (Atlus / SEGA), with no affiliation, and by the “Manifeste” theme of Antoine Benjamin Pierrot’s portfolio. No images, fonts or sounds from the games are used.',
  refs: FR.CREDITS.refs.map((r) => ({ ...r, name: r.name.replace('thème Manifeste', 'Manifeste theme') })),
}
