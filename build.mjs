import {writeFile,readFile,mkdir,copyFile,readdir,stat} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {header,hero,mark} from './src/front.mjs'
import {work,journey,profile,footer,form,stories} from './src/layouts.mjs'
import {artwork} from './src/covers.mjs'
import {projects} from './src/projects.mjs'
import {cvCss,cvContent} from './src/cv.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const source=async name=>readFile('src/'+name,'utf8')
const join=async names=>(await Promise.all(names.map(source))).join('\n')
const website=process.env.VITE_SITE_URL||(process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'https://killian-moreau.vercel.app')
const site=website.replace(/\/$/,'')
const icon='<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><rect fill="#233dfa" width="96" height="96" rx="19"/><path transform="translate(9.8 28)" fill="white" d="'+mark+'"/></svg>'
const css=await join(['style.css','body.css','detail.css','motion.css','signature.css','showcase.css','contact.css'])
const app=await join(['sheets.js','kinetic.js','exhibits.js','ui.js'])
const language=`try{if(localStorage.getItem('km:language')==='en')document.documentElement.lang='en';if(localStorage.getItem('km:appearance')==='night')document.documentElement.classList.add('night');if(localStorage.getItem('km:motion')==='0')document.documentElement.classList.add('still')}catch{};{const theme=new URLSearchParams(location.search).get('theme');if(theme==='dark'||theme==='light')document.documentElement.classList.toggle('night',theme==='dark')}`
const recruiter=`<dialog class="resume"><div class="frame-bar"><a href="media/Killian-Moreau-CV.pdf" class="cv-link" download="Killian-Moreau-CV.pdf"><span class="fr">Télécharger le CV</span><span class="en">Download CV</span></a><button type="button" class="print-resume"><span class="fr">Imprimer</span><span class="en">Print</span></button><button type="button" class="close" aria-label="Fermer" data-fr="Fermer" data-en="Close" data-close>×</button></div><div class="resume-scroll"><div class="resume-scale"><div class="fr">${cvContent('fr')}</div><div class="en">${cvContent('en')}</div></div></div></dialog>`
const title='Killian Moreau — Assistant coordinateur IT'
const summary='Killian Moreau, assistant coordinateur IT chez Hexafret et étudiant à l’ESGI Paris. Migration vers GLPI, gestion de parc et projets numériques.'
const meta=`<meta property="og:title" content="${title}">
<meta property="og:description" content="${summary}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:image" content="${site}/og.png">
<meta property="og:image:alt" content="Killian Moreau, assistant coordinateur IT. Une sculpture de 18 feuilles bleues.">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`
const fileName='media/Killian-Moreau-CV.pdf', nameEn='media/Killian-Moreau-CV-EN.pdf'
if(new Set(projects.map(p=>p.id)).size!==projects.length)throw Error('Identifiant de projet en double')
const main=`<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${summary}">
<meta name="author" content="Killian Moreau">
<meta name="theme-color" content="#f8f8f5">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">
${meta}
<script>${language}</script>
<style>${cvCss}
${css}</style>
<noscript><style>.js,.lang,.menutoggle,.resume{display:none!important}.sculpture{cursor:default}#education[hidden]{display:block!important;margin-top:3em}html{scroll-behavior:auto}*,*::before,*::after{animation:none!important}</style></noscript>
</head><body id="accueil">
${artwork()}
${header}
<main id="contenu">${hero}${work}${journey}${profile}</main>
${footer}${stories}${form}${recruiter}
<script>(()=>{'use strict'
const cvFiles=['${fileName}','${nameEn}']
const formService=${JSON.stringify(process.env.VITE_FORMSPREE_ID||'')}
${app}
})()</script>
</body></html>`
await mkdir('dist/media',{recursive:true})
const mimes={'.png':'image/png','.webp':'image/webp','.ttf':'font/ttf','.pdf':'application/pdf'}
const files=await readdir('media')
let standalone=main.replace(meta,'').replace('<noscript><style>','<noscript><style>.cv-link{display:none!important}')
for(const name of files){
 const rel='media/'+name
 await copyFile(rel,'dist/'+rel)
 const mime=mimes[path.extname(name)]
 if(!mime||!standalone.includes(rel))continue
 const uri='data:'+mime+';base64,'+(await readFile(rel)).toString('base64')
 if(name.endsWith('.pdf')){
    standalone=standalone.replaceAll('href="'+rel+'"','href="#recruteur"')
    standalone=standalone.replaceAll("'"+rel+"'","'"+uri+"'")
 }else standalone=standalone.replaceAll(rel,uri)
}
if(await stat('og.png').catch(()=>false))await copyFile('og.png','dist/og.png')
await writeFile('dist/index.html',main)
await writeFile('portfolio.html',standalone)
console.log('Page',Math.round(main.length/1024),'ko. Aperçu autonome',Math.round(standalone.length/1024),'ko.')
