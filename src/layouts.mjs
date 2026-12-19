import {businessCard} from './contactCard.mjs'
import {showcase} from './showcase.mjs'
import {ic,tr,label,cv,ext,github,contact,linkedin,brand,languages} from './front.mjs'
import {projects} from './projects.mjs'
import {experience,education,skills} from './journey.mjs'
import {cover} from './covers.mjs'

const t=item=>typeof item==='string'?item:tr(...item)
const d=n=>String(n+1).padStart(2,'0')
const filters=[['all','Tous','All'],['work','Hexafret','Hexafret'],['school','Formation','Education'],['personal','Personnels','Personal']]
const lead=projects.slice(0,4)
const briefs={
 mindcare:['Avec mon binôme, j’ai conçu et mis en ligne une appli pour suivre son humeur.','My teammate and I designed and launched a mood tracking app.'],
 grotte:['J’ai développé le carnet qui me guide à la salle, série après série.','I built the workout log that guides my gym sessions, set by set.'],
 tablettes:['J’ai réuni 18 fichiers dans un seul tableau pour préparer le renouvellement du parc.','I combined 18 files into one spreadsheet to plan tablet replacements.']
}
function tile(p,i){
 if(i===0)return `<a class="tile" href="#projets/${p.id}" data-case="${p.id}" data-reveal data-feature>
   ${cover(p.id)}
   <div class="tile-copy">
     <p class="film-label">${t(p.org)} <span class="bull">·</span> ${t(p.date)}</p>
     <h3>${tr('Un seul outil pour le support','One home for IT support')}</h3>
     <p class="brief">${tr('J’ai piloté les tests avec l’équipe. Tous les tickets de Jira ont été repris dans GLPI.','I led testing for the move from Jira to GLPI. The team kept every ticket.')}</p>
     <span class="more-story">${tr('Voir l’étude de cas','Read the case study')}${ic('diagonal')}</span>
   </div>
 </a>`
 return `<a class="tile" href="#projets/${p.id}" data-case="${p.id}" data-reveal>
    ${cover(p.id)}
    <div class="tile-copy">
      <h3>${t(p.title)}</h3>
      <span class="tile-arrow">${ic('diagonal')}</span>
      <p>${t(briefs[p.id]||p.topic)}</p>
    </div>
   </a>`
}
function indexRow(p,i){
 return `<li data-group="${p.kind}"><a href="#projets/${p.id}" class="index-row" data-case="${p.id}">
   <div class="index-art">${cover(p.id)}</div>
   <span class="index-label">${t(p.title)}</span>
   <span class="index-topic">${t(p.topic)}</span>
   <span class="index-org">${t(p.org)}</span>
   <span class="index-year">${t(p.date)}</span>
   ${ic('diagonal')}
   </a></li>`
}
export const work=`<section class="work shell chapter" id="projets" aria-labelledby="titre-projets">
  <div class="section-top" data-reveal>
    <h2 class="display" id="titre-projets"><span data-selection>${tr('Projets choisis','Selected work')}</span><span data-all hidden>${tr('Tous les projets','All projects')}</span></h2>
    <button class="link switch-view js" type="button" aria-controls="catalog selection" aria-expanded="false">
      <span data-selection>${tr(`Tous les projets (${projects.length})`,`All projects (${projects.length})`)} ${ic('list')}</span>
      <span data-all hidden>${tr('Sélection','Selected work')} ${ic('grid')}</span>
    </button>
  </div>
  <div id="selection" class="selected" data-selection>${lead.map(tile).join('')}</div>
  <div class="catalog" id="catalog" data-all hidden>
    <div class="filters" role="group" ${label("Filtrer les projets","Filter projects")}>
      ${filters.map(([id,fr,en])=>`<button data-filter="${id}" type="button" aria-pressed="${id==='all'}">${tr(fr,en)}</button>`).join('')}
    </div>
    <ol class="project-list">${projects.map(indexRow).join('')}</ol>
    <p id="count" class="sr" aria-live="polite"></p>
  </div>
</section>`
function caseInner(p,illustrated=true){
 return `<article class="story" id="story-${p.id}" data-id="${p.id}">
   ${illustrated?showcase(p):''}
   <div class="story-main">
     <p class="story-tag">${t(p.org)} <span class="bull">·</span> ${t(p.date)}</p>
     <h2 id="story-title-${p.id}" tabindex="-1">${t(p.title)}</h2>
     <p class="outcome">${t(p.outcome)}</p>
     <div class="context"><h3>${tr('Le point de départ','The starting point')}</h3>
       <p>${t(p.summary)}</p>
     </div>
     <div><h3>${tr('Mon rôle','My role')}</h3>
       <p>${t(p.contribution)}</p>
     </div>
     ${p.url?`<a href="${p.url}" class="link external" ${ext}>${t(p.action)}${ic('diagonal')}</a>`:''}
   </div>
 </article>`
}
const closeButton=`<button class="close" type="button" data-close ${label('Fermer','Close')}>${ic('cross')}</button>`
export const stories=`<dialog class="dossier" id="detail">
   <div class="frame-bar">
     <div class="story-controls">
      <button type="button" data-step="-1" ${label("Projet précédent","Previous project")}>${ic('back')}</button>
      <span class="story-number" aria-live="polite"><b id="num">01</b><i>/</i>0${projects.length}</span>
      <button type="button" data-step="1" ${label("Projet suivant","Next project")}>${ic('arrow')}</button>
     </div>
     ${closeButton}
   </div>
   <div class="story-area"></div>
 </dialog>
 ${projects.map(p=>'<template data-sheet="'+p.id+'">'+caseInner(p)+'</template>').join('')}
 <noscript><section class="no-script-work shell">${projects.map(p=>'<div id="projets/'+p.id+'">'+caseInner(p,false)+'</div>').join('')}</section></noscript>`

const inlineCase=(id,fr,en)=>`<a class="inside-link" href="#projets/${id}" data-case="${id}">${tr(fr,en)}${ic('diagonal')}</a>`
const linkedJobs=[
 `${tr('Je prépare les changements d’outils avec le support et je suis le parc mobile. J’anime aussi les réunions du pôle sur le numérique responsable.','I coordinate changes to IT support tools and manage the mobile inventory. I also lead the department’s sustainable IT meetings.')}
 <span class="examples">${inlineCase('glpi','Migration GLPI','GLPI migration')}${inlineCase('tablettes','Parc de tablettes','Tablet inventory')}</span>`,
 null,
 `${tr('Lors de mon premier stage de BTS, j’ai construit le site marchand du restaurant avec HTML, CSS et JavaScript.','During my first internship, I built the restaurant’s e-commerce site using HTML, CSS and JavaScript.')}
 <span class="examples">${inlineCase('omeals','Site O’Meals','O’Meals website')}</span>`
]
function timeEntry(e,i,rows){
 const job=rows===experience
 const extra=job?linkedJobs[i]:i===1?'<span class="examples">'+inlineCase('mindcare','Projet MindCare','MindCare project')+'</span>':null
 const content=extra||(e.note?t(e.note):'')
 return `<li><div class="period">${t(e.period)}</div><div class="position"><h3>${t(e.role)}</h3><div class="company">${e.company}${job&&i<2?' · '+tr('Alternance','Apprenticeship'):''}</div>
   ${content?'<p>'+content+'</p>':''}</div>
   </li>`
}
export const journey=`<section id="parcours" class="chapter shell split" aria-labelledby="titre-parcours">
 <div class="left-column" data-reveal><h2 class="display" id="titre-parcours">${tr('Parcours','Background')}</h2>
 <div class="switch-range js" role="group" ${label('Partie du parcours','View background')}>
  <button type="button" aria-pressed="true" data-date="work-history" aria-controls="work-history">${tr('Expérience','Experience')}</button>
  <button type="button" aria-pressed="false" data-date="education" aria-controls="education">${tr('Formation','Education')}</button>
 </div>
 <a class="link read-resume js" href="#recruteur">${tr('Voir mon CV','View my CV')}${ic('diagonal')}</a>
 </div>
 <div class="timeline" data-reveal>
   <ul id="work-history">${experience.map(timeEntry).join('')}</ul>
   <ul id="education" hidden>${education.map(timeEntry).join('')}</ul>
 </div>
</section>`

export const profile=`<section id="profil" class="chapter shell split" aria-labelledby="titre-profil">
 <div class="left-column" data-reveal>
   <h2 class="display" id="titre-profil">${tr('À propos','About me')}</h2>
   <p class="place">${tr('Évry, Île-de-France','Évry, France')}</p>
   <div class="socials"><a class="link" href="${linkedin}" ${ext}>LinkedIn${ic('diagonal')}</a><a class="link" href="${github}" ${ext}>GitHub${ic('diagonal')}</a></div>
 </div>
 <div class="bio" data-reveal>
 <p class="lead">${tr('Pendant deux ans, j’ai traité les tickets du support. Puis j’ai piloté les tests pour changer l’outil que j’utilisais chaque jour.','I spent two years answering support tickets. Then I led testing for the migration away from the tool I used every day.')}</p>
 <p>${tr('Aujourd’hui, je suis assistant coordinateur IT chez Hexafret. En parallèle, je prépare un mastère en management et conseil en systèmes d’information à l’ESGI Paris.','At Hexafret, my work ranges from running support workshops to tracking mobile devices. I’m also studying information systems management and consulting at ESGI Paris.')}</p>
 <p>${tr('En dehors du travail, je fais du vélo, de la musculation et du montage vidéo. J’ai créé La Grotte pour retrouver le détail de ma dernière séance sans fouiller dans mes notes.','Outside work, I cycle, lift weights and edit videos. The idea for La Grotte came from my own gym sessions.')}</p>
 <div class="skills" id="competences">
   <h3>${tr('Mes compétences','Skills')}</h3>
   ${skills.map(s=>`<details class="skill"><summary>${t(s.label)}${ic('plus')}</summary><div><p>${t(s.desc)}</p>
   <a class="link" href="#projets/${s.id}" data-case="${s.id}">${t(projects.find(p=>p.id===s.id).title)}${ic('diagonal')}</a></div></details>`).join('')}
 </div>
 </div>
</section>`
export const footer=`<footer id="contact">
 <div class="shell">
  <div class="footer-inner"><div class="footer-body">
    <h2>${tr('Me contacter','Contact me')}</h2>
    <p>${tr('Je serai disponible en septembre 2028, à la fin de mon mastère, pour un poste de chef de projet digital.','I’ll be available for a digital project management role in September 2028, after my master’s.')}</p>
    <div class="mail-line">
      <a href="mailto:${contact}" class="mail">${contact}${ic('diagonal')}</a>
      <button class="copy js" data-copy="${contact}" ${label('Copier l’adresse e-mail','Copy email address')}>${ic('copy')}${ic('check')}</button>
      <span role="status" id="copy-result"></span>
    </div>
    <div class="contact-options">
      <button class="form-link js" type="button" data-write>${tr('Écrire un message','Write a message')}${ic('mail')}</button>
      <a class="link" href="${linkedin}" ${ext}>LinkedIn${ic('diagonal')}</a>
      <a class="link" href="${github}" ${ext}>GitHub${ic('diagonal')}</a>
      ${cv()}
    </div>
  </div>
  ${businessCard}</div>
  <div class="footer-nav"><span>© 2026 Killian Moreau</span>
   <button id="movement" class="js" type="button" aria-pressed="true" ${label('Animations','Animations')}>${ic('pause')}${ic('play')}<span>${tr('Animations','Motion')}</span></button>
   <a href="#accueil" class="top-link">${tr('Haut de page','Back to top')}${ic('up')}</a>
  </div>
 </div>
</footer>`
export const form=`<dialog class="message" aria-labelledby="msg-title">
 <div class="frame-bar"><h2 id="msg-title">${tr('Écrire un message','Write a message')}</h2>${closeButton}</div>
 <form id="contact-form">
   <label>${tr('Nom','Name')}<input name="name" autocomplete="name" maxlength="100" required></label>
   <label>E-mail<input name="email" type="email" maxlength="200" autocomplete="email" required></label>
   <label>Message<textarea name="message" rows="5" minlength="2" maxlength="5000" required></textarea></label>
   <label hidden>Site<input name="website" tabindex="-1" autocomplete="off"></label>
   <p class="offline">${tr('Le brouillon s’ouvrira dans votre messagerie. Vous pourrez le relire avant l’envoi.','Your email app will open with a draft for you to review before sending.')}</p>
   <p role="status" class="form-status"></p>
   <button type="submit" class="primary"><span class="offline">${tr('Préparer l’e-mail','Prepare email')}</span><span class="online" hidden>${tr('Envoyer','Send')}</span>${ic('diagonal')}</button>
   <a class="send-alt" href="mailto:${contact}">${contact}</a>
 </form>
 </dialog>`
