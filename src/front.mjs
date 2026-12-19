export const mark="M0 0H10V15.8L23.8 0H36.3L19.6 18.9 36.6 40H23.3L10 23.1V40H0ZM35.2 0H44.2L55.8 20.7 67.1 0H76.4V40H66.7V18.8L56.8 36.1H54.5L44.9 18.8V40H35.2Z"
export const brand='<svg role="img" aria-label="Killian Moreau" viewBox="0 0 76.4 40" fill="currentColor"><path d="'+mark+'"/></svg>'
const iconPaths={
  archive:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  layers:'m2 8 10-5 10 5-10 5L2 8Zm0 4 10 5 10-5M2 16l10 5 10-5',
  half:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  up:'M12 20V4m-7 7 7-7 7 7',
  down:'M12 4v16m7-7-7 7-7-7',
  diagonal:'M5 19 19 5M6 5h13v13',
  download:'M12 3v12M6.5 9.5 12 15l5.5-5.5M4 16v4h16v-4',
  copy:'M9 5V3H3v13h2M8 8h13v13H8z',
  check:'M4 12l5 5L20 6',
  cross:'M5 5l14 14m0-14L5 19',
  plus:'M4 12h16M12 4v16',
  list:'M4 5h16M4 12h16M4 19h16',
  menu:'M2 8h20M2 16h20',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  back:'M20 12H4m7 7-7-7 7-7',
  turn:'M6 5a8.6 8.6 0 1 1-2.2 8.1M6 1.8v5H1.5',
  pause:'M8 4v16M16 4v16',
  play:'M6 3.5v17l13-8.5z',
  drag:'M4 12h16M8 8l-4 4 4 4m8-8 4 4-4 4',
  fold:'M3 5h18M3 19h18M8 10l4 4 4-4',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7',
  smallnext:'m8 5 7 7-7 7'
}
export function ic(key,cl=''){
 return '<svg class="icon '+cl+'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+iconPaths[key]+'"/></svg>'
}
export function tr(fr,en){
 return '<span class="fr">'+fr+'</span><span class="en" lang="en">'+en+'</span>'
}
export const label=(fr,en)=>'aria-label="'+fr+'" data-fr="'+fr+'" data-en="'+en+'"'
export const ext='target="_blank" rel="noopener noreferrer"'
export const cv=(cl='link')=>`<a class="${cl} cv-link" href="media/Killian-Moreau-CV.pdf" download="Killian-Moreau-CV.pdf">${tr('Mon CV','My CV')} ${ic('download')}</a>`
export const contact='moreaukillian91@gmail.com'
export const linkedin='https://www.linkedin.com/in/moreau-killian-2aba01222/'
export const github='https://github.com/lunar910'
export const languages=`<button class="lang" type="button" ${label("Passer en anglais","Switch to French")}><span lang="fr">FR</span><i>/</i><span lang="en">EN</span></button>`
export const lightSwitch=`<button class="lighting js" type="button" aria-pressed="false" ${label('Mode sombre','Dark mode')}><svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.7" stroke="currentColor" stroke-width="1.7"/><path d="M12 5.3A6.7 6.7 0 0 0 12 18.7Z" fill="currentColor"/></svg></button>`
export const nav=`<a href="#projets">${tr('Projets','Work')}</a>
  <a href="#parcours">${tr('Parcours','Experience')}</a>
  <a href="#profil">${tr('À propos','About')}</a>`
export const header=`<a href="#contenu" class="skip">${tr('Aller au contenu','Skip to content')}</a>
<header class="mast">
 <div class="shell mast-inner">
 <a href="#accueil" class="mark" ${label("Killian Moreau, accueil","Killian Moreau, home")}>${brand}</a>
 <nav class="site-nav" ${label("Navigation principale","Main navigation")}>${nav}</nav>
 <div class="tools">${languages}${lightSwitch}<a class="contact-link" href="#contact">${tr('Me contacter','Contact me')}${ic('diagonal')}</a>
 <button class="menutoggle" type="button" aria-expanded="false" aria-controls="mobile-nav" ${label("Menu","Menu")}>${ic('menu')}${ic('cross')}</button></div>
 </div>
 <nav id="mobile-nav" class="mobile-nav" hidden ${label("Navigation mobile","Mobile navigation")}>
  <div class="shell">${nav}<a href="#contact">Contact</a><div class="mob-row">${cv()}${lightSwitch}${languages}</div></div>
 </nav>
</header>`
export const hero=`<section class="hero shell" aria-labelledby="titre">
 <div class="headline">
   <h1 id="titre" aria-label="Killian Moreau"><span class="line"><span>Killian</span></span> <span class="line"><span>Moreau<i aria-hidden="true"></i></span></span></h1>
   <div class="worktitle">
     <h2>${tr('Assistant coordinateur IT','Assistant IT coordinator')}</h2>
     <p>${tr('En alternance chez <strong>Hexafret</strong>, j’organise les tests des outils du support et je suis le parc mobile.','As an apprentice at <strong>Hexafret</strong>, I coordinate testing for IT support tools and keep track of mobile devices.')}</p>
   </div>
   <div class="hero-actions"><a class="primary" href="#projets">${tr('Voir mes projets','Explore my work')}${ic('down')}</a>${cv('cv-inline')}</div>
 </div>
 <figure class="specimen">
   <button data-closed="media/Pile.webp" id="sheets" class="sculpture" type="button" aria-pressed="false" aria-describedby="gesture" ${label("Regrouper les 18 feuilles","Gather the 18 sheets")}>
    <span class="shadow"></span>
    <img src="media/Plis.webp" alt="" width="1280" height="1280" fetchpriority="high" draggable="false">
    <canvas width="840" height="840" aria-hidden="true"></canvas>
    <span class="handle">${ic('drag')}</span>
   </button>
   <figcaption class="legend"><a class="legend-link js" href="#projets/tablettes/inputs" data-case="tablettes"><span class="mini-stack" aria-hidden="true"><i></i><i></i><i></i></span>${tr("18 fichiers, un seul tableau","18 files, one spreadsheet")}${ic("diagonal")}</a><span class="sr" id="gesture">${tr('Ces 18 feuilles représentent les 18 fichiers du parc de tablettes. Activez ce bouton pour les empiler ou les déplier.','The 18 sheets represent the 18 files from the tablet inventory. Activate this button to stack or spread them.')}<span class="gesture-extra" hidden>${tr(" Faites-les glisser ou utilisez les flèches gauche et droite pour les tourner."," Drag or use the left and right arrow keys to rotate them.")}</span></span></figcaption>
 </figure>
</section>`

