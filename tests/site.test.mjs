import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {projects} from '../src/projects.mjs'
import {skills} from '../src/journey.mjs'
import {vcard} from '../src/vcard.mjs'
import {data,side,path} from '../src/code.mjs'

const read=(file,enc)=>readFile(new URL('../'+file,import.meta.url),enc)
const page=await read('dist/index.html','utf8')
const demo=await read('portfolio.html','utf8')
test('Chaque projet a une fiche, un visuel et une entrée dans la liste',()=>{
 const ids=projects.map(p=>p.id)
 assert.equal(new Set(ids).size,ids.length)
 assert.ok(ids.length>=4)
 for(const id of ids){
  assert.ok(page.includes('data-sheet="'+id+'"'))
  assert.ok(page.includes('class="cover cover-'+id+'"'))
  assert.ok(page.includes('class="index-row" data-case="'+id+'"'))
 }
 assert.equal((page.match(/class="tile" href/g)||[]).length,4)
 for(const skill of skills)assert.ok(ids.includes(skill.id))
})
test('Les deux langues sont renseignées, les liens de démonstration sont en HTTPS',()=>{
 for(const project of projects){
  for(const name of ['title','summary','contribution','outcome','topic']){
   const value=project[name]
   assert.equal(value.length,2,project.id+' / '+name)
   assert.ok(value.every(s=>typeof s==='string'&&s.trim()))
  }
  if(project.url)assert.equal(new URL(project.url).protocol,'https:')
 }
})
test('La sculpture et la démonstration du parc ont un lien direct',()=>{
 assert.ok(page.includes('href="#projets/tablettes/inputs" data-case="tablettes"'))
 assert.equal((page.match(/class="leaf-file"/g)||[]).length,18)
 assert.ok(page.includes('data-visual="result"'))
})
test('Les informations du QR et du fichier contact restent identiques',()=>{
 assert.equal(data,vcard,'Recréer le QR avec npm run contact')
 assert.ok(side>0 && path.length>0)
 for(const s of [page,demo]){
   assert.ok(s.includes(encodeURIComponent(vcard)))
   assert.ok(s.includes(path))
 }
})
test('Les deux PDF sont autonomes et fournis avec le site',async()=>{
 for(const suffix of ['','-EN']){
  const name='Killian-Moreau-CV'+suffix+'.pdf'
  const pdf=await read('dist/media/'+name)
  assert.equal(pdf.subarray(0,5).toString(),'%PDF-')
  assert.ok(demo.includes('data:application/pdf;base64,'+pdf.toString('base64')))
 }
})
test('Le fichier autonome intègre les ressources nécessaires',async()=>{
 assert.ok(demo.includes('data:font/ttf;base64,'))
 assert.ok(!demo.includes('media/'))
 assert.equal((demo.match(/data:image\/png/g)||[]).length,1)
 assert.equal((demo.match(/data:image\/webp/g)||[]).length,2)
 assert.doesNotMatch(demo,/<(?:script|img|link)\b[^>]+(?:src|href)="https?:/i)
 for(const name of await readdir(new URL('../media/',import.meta.url))){
  assert.deepEqual(await read('media/'+name),await read('dist/media/'+name))
 }
})
test('Le visuel de partage mesure 1 200 × 630 pixels',async()=>{
 const og=await read('dist/og.png')
 assert.equal(og.readUInt32BE(16),1200)
 assert.equal(og.readUInt32BE(20),630)
})
test('Aucune clé privée dans le code servi',()=>{
 for(const s of [page,demo])assert.doesNotMatch(s,/RESEND_API_KEY|CONTACT_FROM|CONTACT_TO/)
})
