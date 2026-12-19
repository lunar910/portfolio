import {ic,tr,label} from './front.mjs'
import {cover} from './covers.mjs'

// Les exemples illustrent une méthode. Les champs et données affichés sont fictifs.
const t=a=>typeof a==='string'?a:tr(...a)
const paperIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h4"/></svg>'
const hardware='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="12" rx="1.8"/><path d="M2 19h20"/></svg>'
const apps='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+[4,14].map(x=>[4,14].map(y=>'<rect x="'+x+'" y="'+y+'" width="6" height="6" rx="1.4"/>').join('')).join('')+'</svg>'
const flow=(after)=>`<div class="support-flow ${after?'merge':'dual'}">
 <div class="map-label">${tr(after?'Après la migration':'Avant la migration',after?'After the migration':'Before the migration')}</div>
 <svg class="routing" aria-hidden="true" viewBox="0 0 500 340" preserveAspectRatio="none">
   <g fill="none" stroke-width="2.4" stroke="currentColor" stroke-dasharray="4.3 5.2">
     <path d="${after?'M169 147H246Q260 147 260 161V174Q260 188 274 188H394':'M169 147H394'}"/>
     <path d="${after?'M169 230H246Q260 230 260 216V202Q260 188 274 188H394':'M169 230H394'}"/>
   </g>
   <g fill="currentColor">${after?'<circle cx="260" cy="188" r="5"/>':''}</g>
 </svg>
 <span class="map-item from from-a">${hardware}${tr('Matériel','Devices')}</span>
 <span class="map-item from from-b">${apps}Applications</span>
 ${after?'':'<span class="map-item to to-a">'+paperIcon+'Jira</span>'}
 <span class="map-item to to-b">${paperIcon}GLPI</span>
</div>`
const test=`<div class="sample-test">
 <div class="test-paper">
  <div class="sample-top">${tr('Cahier de recette','Acceptance test')}   ${ic('check')}</div>
  <h4>${tr('Retrouver un ticket','Find a ticket')}</h4>
  <dl>
   <dt>${tr('Départ','Start')}</dt><dd>${tr('Une demande ouverte dans Jira.','An open request in Jira.')}</dd>
   <dt>${tr('Action','Action')}</dt><dd>${tr('La rechercher dans GLPI.','Look it up in GLPI.')}</dd>
   <dt>${tr('Attendu','Expected')}</dt><dd>${tr('Même demandeur, même statut.','Same requester and status.')}</dd>
  </dl>
 </div>
</div>`
const files=Array.from({length:18},(_,i)=>{
 const col=i%6,row=Math.floor(i/6)
 return '<span class="leaf-file" style="--dx:'+(2.5-col)*146+'%;--dy:'+(1-row)*125+'%;--turn:'+((i*5)%9-4)*3+'deg;--wait:'+((i%6)*29+row*36)+'ms"><i></i><i></i><i></i><i></i></span>'
}).join('')
const sourceFiles=`<div class="input-grid">
 <div class="input-label">${tr('18 fichiers sources','18 source files')}</div>
 <div class="input-docs" aria-hidden="true">${files}</div>
</div>`
const outputSheet=`<div class="sample-data">
 <div class="sample-workbook">
 <h4>${tr('Renouvellement','Replacements')}${ic('check')}</h4>
 <table>
  <thead><tr><th>Agent</th><th>${tr('Tablette','Tablet')}</th><th>${tr('Contrôle','Check')}</th></tr></thead>
  <tbody>
   <tr><td>A-01</td><td>T-208</td><td>${tr('Vérifié','Verified')}</td></tr>
   <tr class="pending"><td>A-02</td><td>—</td><td>${tr('À compléter','Missing ID')}</td></tr>
   <tr><td>A-03</td><td>T-321</td><td>${tr('Vérifié','Verified')}</td></tr>
  </tbody>
 </table>
 </div>
</div>`
const moods=[['Difficile','Tough'],['Bof','Low'],['Ça va','Okay'],['Bien','Good'],['Super','Great']]
function smile(i){
 return '<svg class="feeling" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="20" fill="#ffd470"/><circle cx="14" cy="16" r="2" fill="#573624"/><circle cx="28" cy="16" r="2" fill="#573624"/><path d="M13 '+(29-1.6*i)+' Q21 '+(20+3.4*i)+' 29 '+(29-1.6*i)+'" stroke="#573624" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>'
}
const mood=`<div class="mind-lab">
 <div class="mind-panel">
  <span class="mc-mark"><i>♡</i> MindCare</span>
  <h4>${tr('Humeur du jour','Today’s mood')}</h4>
  <div class="mood-options" role="group" ${label('Choix d’une humeur fictive','Choose an example mood')}>
   ${moods.map((m,i)=>'<button data-mood="'+i+'" type="button" aria-pressed="'+(i===3)+'">'+smile(i)+t(m)+'</button>').join('')}
  </div>
  <button type="button" class="demo-link" data-play="journal">${tr('Voir le journal','View journal')}${ic('arrow')}</button>
 </div>
</div>`
const diary=`<div class="mind-lab">
 <div class="mind-panel journal">
   <span class="mc-mark"><i>♡</i> MindCare</span>
   <h4>${tr('Mon journal','My journal')}</h4>
   <div class="sample-entry"><span>${tr('Aujourd’hui','Today')}</span><strong data-entry>${smile(3)}${t(moods[3])}</strong></div>
   <div class="sample-entry"><span>${tr('Hier','Yesterday')}</span><strong>${smile(2)}${t(moods[2])}</strong></div>
   <button type="button" class="demo-link" data-play="mood">${tr('Changer l’humeur','Change mood')}${ic('arrow')}</button>
 </div>
</div>`
const workout=`<div class="training">
 <div class="routine">
  <div class="routine-mark">LA GROTTE</div>
  <h4>Push</h4>
  <span class="set-number">${tr('Série','Set')} <b data-set>1</b> / 3</span>
  <div class="progress-track"><span></span></div>
  <button type="button" class="demo-link" data-start>${ic('check')}${tr('Valider la série','Complete set')}</button>
 </div>
</div>`
const rest=`<div class="training timer">
 <div class="clockface">
   <svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="77"/><circle class="remaining" pathLength="100" stroke-dasharray="100" cx="80" cy="80" r="77"/></svg>
   <div class="routine-mark">${tr('Repos','Rest')}</div>
   <span class="digits" data-time>01:30</span>
   <button type="button" data-extend ${label('Ajouter 30 secondes','Add 30 seconds')}>+ 30 s</button>
 </div>
 <button type="button" class="demo-link" data-finish>${tr('Série suivante','Next set')}${ic('arrow')}</button>
</div>`
const lenses=`<div class="glass-lab">
   <div class="glass-view">
     <span>${tr('PROCHAIN RER','NEXT TRAIN')}</span>
     <b>Évry <i>→</i> Paris</b>
     <strong>04 min</strong>
   </div>
</div>`
const examples={
 glpi:[
   ['old',['Avant','Before'],flow(false),['Deux outils. Pour modifier Jira, l’équipe devait faire appel à un prestataire.','Two systems. A vendor handled changes in Jira.']],
   ['new',['Après','After'],flow(true),['Un point d’entrée pour toutes les demandes. Le support gère ses formulaires dans GLPI.','One place for every request. The support team manages its forms in GLPI.']],
   ['test',['Test','Test'],test,['Exemple de contrôle reconstitué, sans ticket interne.','Illustrative test case. No internal ticket data.']]
 ],
 tablettes:[
   ['inputs',['18 fichiers','18 files'],sourceFiles,['La direction et les sites ont fourni 18 fichiers à rapprocher de l’inventaire.','Head office and local teams supplied 18 files to match against the inventory.']],
   ['result',['1 tableau','1 report'],outputSheet,['Exemple fictif. La ligne signalée permet de repérer une tablette à identifier.','Fictional example. The highlighted row flags a missing tablet ID.']]
 ],
 mindcare:[
   ['mood',['Humeur','Mood'],mood,['Choisissez une humeur, puis ouvrez le journal. Ce test local ne conserve aucune donnée.','Pick a mood and open the journal. Nothing is saved.']],
   ['journal',['Journal','Journal'],diary,['Démonstration avec des données fictives. Les choix disparaissent à la fermeture de la fiche.','Demo with sample data. Your selection is cleared when you close the project.']]
 ],
 grotte:[
   ['training',['Séance','Workout'],workout,['Validez une série pour lancer le minuteur de cette séance fictive.','Complete a set to start the timer in this sample workout.']],
   ['rest',['Repos','Rest'],rest,['Minuteur de démonstration. La montre et ses alertes sont simulées.','Demo timer. The watch and its alerts are simulated.']]
 ],
 rayneo:[
   ['glass',['Dans le verre','Lens view'],lenses,['Maquette d’affichage dans le verre. Le trajet et l’horaire sont fictifs.','In-lens mockup with an illustrative route and time.']]
 ]
}
export function showcase(p){
 const views=[['main',['Aperçu','Overview'],cover(p.id),p.caption],...(examples[p.id]||[])]
 const segments=views.length>1?`<div class="view-tabs" role="group" ${label('Explorer les visuels','Explore the visuals')}>
 ${views.map(([name,caption],i)=>`<button data-visual="${name}" type="button" aria-pressed="${!i}">${t(caption)}</button>`).join('')}
 </div>`:''
 return `<figure class="showcase">
  <div class="viewport">
  ${views.map(([name,,art],i)=>`<div class="scene" data-scene="${name}" ${i?'hidden':''}>${art}</div>`).join('')}
  </div>
  ${segments}
  <figcaption aria-live="polite">${views.map(([name,,,msg],i)=>`<span data-footnote="${name}" ${i?'hidden':''}>${msg?t(msg):''}</span>`).join('')}</figcaption>
 </figure>`
}

