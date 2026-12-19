import {experience,education} from './journey.mjs'
import {mark,linkedin,github,contact} from './front.mjs'
// Mise en page de la fiche imprimable et des deux fichiers à télécharger.
export function cvContent(lang){
 const l=lang==='fr'?0:1, t=(fr,en)=>l?en:fr
 const loc=x=>typeof x==='string'?x:x[l]
 const role=t('Assistant coordinateur IT','Assistant IT coordinator')
 const content=[
  [
    t('J’ai animé les ateliers et piloté les tests pour le passage de Jira à GLPI. Tous les tickets ont été repris et l’équipe peut désormais modifier ses formulaires en interne.','I facilitated workshops and led testing for the move from Jira to GLPI. Every ticket was transferred and the team can now manage forms in-house.'),
    t('J’ai regroupé 18 fichiers dans un seul tableau Excel pour préparer le renouvellement des tablettes. Je suis aussi la facturation mobile et les objectifs du pôle en matière de numérique responsable.','I combined 18 files into one Excel report for the tablet replacement programme. I also track mobile billing and follow up on the IT department’s sustainability targets.')
  ],
  [loc(experience[1].note)],[t('J’ai réalisé le site marchand du restaurant en HTML, CSS et JavaScript.','I built the restaurant’s e-commerce site in HTML, CSS and JavaScript.')]
 ]
 const dates=s=>loc(s).replace(' – ',' - ')
 const section=(name,body,cls='')=>'<section class="cv-block '+cls+'"><h2>'+name+'</h2>'+body+'</section>'
 const row=(date,title,desc,org='')=>'<div class="cv-row"><div class="cv-date">'+date+'</div><div><h3>'+title+(org?'<span> / '+org+'</span>':'')+'</h3>'+desc.map(x=>'<p>'+x+'</p>').join('')+'</div></div>'
 const jobs=experience.map(({period,company,role},i)=>row(dates(period),loc(role),content[i],company)).join('')
 const edu=education.map(({period,company,role})=>row(dates(period),loc(role),[],company)).join('')
 const projects=row('2026','<a href="https://mindecarre.vercel.app">MindCare</a>',[t('Chef de projet en binôme. Du maquettage dans Figma au prototype en ligne, j’ai travaillé sur le suivi de l’humeur, le journal et la respiration guidée.','As project lead in a two-person team, I helped build a wellbeing app from the Figma mockups to a working prototype with mood tracking, journalling and breathing exercises.')],t('Projet de bachelor','Bachelor’s project'))+
 row('2026','<a href="https://github.com/lunar910/la-grotte">La Grotte</a>',[t('Je développe et teste un carnet de musculation pour guider mes séances et suivre mes progrès.','I build and test a workout log that guides my training and tracks my progress.')],t('Projet personnel','Personal project'))
 return `<article class="cv-paper" lang="${lang}">
 <div class="cv-top">
 <div><h1>Killian Moreau<i>.</i></h1><p>${role}</p></div><svg aria-hidden="true" viewBox="0 0 76.4 40"><path fill="currentColor" d="${mark}"/></svg>
 </div>
 <div class="cv-intro">${t('En alternance chez Hexafret, je prépare un mastère à l’ESGI Paris. Je souhaite rejoindre une équipe comme chef de projet digital en septembre 2028.','I combine an apprenticeship at Hexafret with a master’s at ESGI Paris. I am looking for a digital project management role starting in September 2028.')}</div>
 <div class="cv-address"><span>${t('Évry (91)','Évry, France')}</span><a href="mailto:${contact}">${contact}</a><a href="${linkedin}">LinkedIn</a><a href="${github}">GitHub / lunar910</a></div>
 ${section(t('Expérience','Experience'),jobs)}
 ${section(t('Formation','Education'),edu,'cv-edu')}
 ${section(t('Projets','Projects'),projects)}
 ${section(t('Compétences','Skills'),`<div class="cv-notes">
 <p><b>${t('Outils','Tools')}</b>Excel, GLPI, Jira, Teams, Figma, GitHub, Vercel, Claude Code</p>
 <p><b>Cisco</b>Introduction to Cybersecurity, Cybersecurity Essentials</p>
 <p><b>${t('Langues','Languages')}</b>${t('Français (langue maternelle), anglais (intermédiaire)','French (native), English (intermediate)')}</p>
 </div>`)}
 </article>`
}
export const cvCss=`
.cv-paper{--cv:#162ee7;display:flex;flex-direction:column;justify-content:space-between;width:210mm;height:296.55mm;padding:13mm 15mm 12mm;color:#131415;background:white;font:500 9.5pt/1.35 Manrope,Arial,sans-serif;letter-spacing:-.014em;text-align:left;overflow:visible}
.cv-paper *{box-sizing:border-box}
.cv-paper :is(h1,h2,h3,p){margin:0;padding:0;text-wrap:pretty}
.cv-top,.cv-address{display:flex;align-items:center;justify-content:space-between}
.cv-top{align-items:flex-start}
.cv-top h1{font-size:34pt;font-weight:700;letter-spacing:-.064em;line-height:1.04;margin-left:-.07em}
.cv-top h1 i{font-style:normal;color:var(--cv)}
.cv-top svg{margin-top:5px;width:16mm}
.cv-top p{font-size:15.5pt;letter-spacing:-.038em;font-weight:680;line-height:1.3;margin-top:3mm}
.cv-intro{font-size:10.4pt;line-height:1.35;color:#363940;text-wrap:pretty;max-width:176mm}
.cv-paper a{color:var(--cv);text-underline-offset:2px;text-decoration:underline;text-decoration-thickness:.55pt;font-weight:680}
.cv-address{font-size:9.55pt;justify-content:flex-start;gap:8mm}
.cv-block{border-top:.65pt solid #c9cac9;padding-top:3.3mm}
.cv-block h2{color:var(--cv);font-size:14.5pt;line-height:1.15;font-weight:730;letter-spacing:-.05em}
.cv-row{display:grid;grid-template-columns:32mm 1fr;gap:2mm;margin-top:3.2mm}
.cv-date{font-size:9.15pt;padding-top:.45mm;font-weight:670;color:#414449}
.cv-block h3{font-size:10.48pt;font-weight:740;letter-spacing:-.026em}
.cv-block h3 span{color:#45484d;font-size:9.75pt;font-weight:560}
.cv-row p{margin-top:1mm}
.cv-paper .cv-edu .cv-row{margin-top:1.6mm}
.cv-paper .cv-edu h3{font-size:9.64pt;letter-spacing:-.025em}
.cv-paper .cv-edu h3 span{font-size:9.2pt;letter-spacing:-.025em}
.cv-notes{margin-top:2.5mm}
.cv-notes b{display:inline-block;width:34mm;font-weight:720}
.cv-notes p+p{margin-top:1.4mm}
`
