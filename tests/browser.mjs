// Exercice local des interactions et du formulaire. Aucun accès à un vrai service.
import {chromium} from 'playwright-core'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {projects} from '../src/projects.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const file=pathToFileURL(path.resolve(root,'portfolio.html')).href
const chrome=await chromium.launch({channel:'chrome'})
const errors=[]
async function open(width,height,extra={}){
 const small=width<=760
 const p=await chrome.newPage({locale:'fr-FR',reducedMotion:'reduce',isMobile:small,hasTouch:small,viewport:{width,height},...extra})
 p.setDefaultTimeout(4500)
 p.on('pageerror',err=>errors.push(err.message))
 await p.route(/^https?:/,r=>{errors.push('Requête externe '+r.request().url().slice(0,100));return r.abort()})
 return p
}
const checkBounds=async p=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),p.viewportSize().width)
async function screen(width,height){
 const p=await open(width,height)
 const click=async selector=>width<=760?p.locator(selector).tap():p.locator(selector).click()
 try{
  await p.goto(file)
  await p.evaluate(()=>document.fonts.ready)
  await checkBounds(p)
  assert.equal(await p.locator('#movement').getAttribute('aria-pressed'),'false')
  await click('#sheets')
  assert.equal(await p.locator('#sheets').getAttribute('aria-pressed'),'true')
  if(width<=360)await click('.menutoggle')
  await click('.lighting:visible')
  assert.ok(await p.locator('html').evaluate(e=>e.classList.contains('night')))
  if(width<=360)await click('.menutoggle')
  await click('.legend-link')
  await p.waitForSelector('[data-scene=inputs]:visible')
  assert.ok(p.url().endsWith('#projets/tablettes/inputs'))
  assert.equal(await p.locator('.leaf-file').count(),18)
  await click('[data-visual=result]')
  assert.ok(await p.locator('.pending').isVisible())
  assert.ok(p.url().endsWith('#projets/tablettes/result'))
  await click('#detail [data-close]')
  await p.waitForSelector('dialog[open]',{state:'hidden'})
  await click('.hero-actions .primary')
  await click('.switch-view')
  assert.ok(p.url().endsWith('#projets/tous'))
  assert.equal(await p.locator('.index-row:visible').count(),projects.length)
  await checkBounds(p)
  await click('.index-row[data-case=glpi]')
  for(const item of projects){
    assert.equal(await p.locator('dialog[open] [data-id]').getAttribute('data-id'),item.id)
    assert.equal(await p.locator('dialog[open]').evaluate(el=>el.scrollWidth>el.clientWidth+1),false)
    if(item.id==='glpi'){
      await click('[data-visual=old]')
      assert.equal(await p.locator('.dual .to:visible').count(),2)
      await click('[data-visual=new]')
      assert.equal(await p.locator('.merge .to:visible').count(),1)
      assert.equal(await p.locator('.merge .to-b').innerText(),'GLPI')
      await click('[data-visual=test]')
      assert.ok(await p.locator('.sample-test dd').first().isVisible())
      assert.ok(p.url().endsWith('#projets/glpi/test'))
    }
    if(item.id==='mindcare'){
      await click('[data-visual=mood]')
      await click('[data-mood="4"]')
      await click('[data-play=journal]')
      assert.match(await p.locator('[data-entry]').innerText(),/Super/)
      assert.ok(p.url().endsWith('#projets/mindcare/journal'))
    }
    if(item.id==='grotte'){
      await click('[data-visual=training]')
      await click('[data-start]')
      await click('[data-extend]')
      assert.ok(await p.locator('[data-time]').isVisible())
      await click('[data-finish]')
      assert.equal(await p.locator('[data-set]').innerText(),'2')
    }
    await click('[data-step="1"]')
  }
  await p.keyboard.press('Escape')
  await p.waitForSelector('dialog[open]',{state:'hidden'})
  for(const k of ['personal','work','school']){
    await click('[data-filter='+k+']')
    assert.equal(await p.locator('.index-row:visible').count(),projects.filter(item=>item.kind===k).length)
  }
  await click('[data-date=education]')
  assert.ok(p.url().endsWith('#formation'))
  assert.ok(await p.locator('#education').isVisible())
  await click('.read-resume')
  assert.ok(await p.locator('.resume .fr .cv-paper').isVisible())
  const [cv]=await Promise.all([p.waitForEvent('download'),click('.resume .cv-link')])
  assert.equal(cv.suggestedFilename(),'Killian-Moreau-CV.pdf')
  assert.equal(await cv.failure(),null)
  await click('.resume [data-close]')
  await p.waitForSelector('dialog[open]',{state:'hidden'})
  if(width<=760){await click('.menutoggle');await click('#mobile-nav .lang');await click('.menutoggle')}
  else await click('.tools .lang')
  const [en]=await Promise.all([p.waitForEvent('download'),click('#contact .cv-link')])
  assert.equal(en.suggestedFilename(),'Killian-Moreau-CV-EN.pdf')
  assert.equal(await en.failure(),null)
  await click('.contact-card')
  assert.equal(await p.locator('.contact-card').getAttribute('aria-pressed'),'true')
  const [vcard]=await Promise.all([p.waitForEvent('download'),click('.save-contact')])
  assert.equal(vcard.suggestedFilename(),'Killian-Moreau.vcf')
  assert.equal(await vcard.failure(),null)
  await click('[data-write]')
  assert.ok(await p.locator('form .offline').first().isVisible())
  await click('.message [data-close]')
  await p.reload()
  assert.equal(await p.locator('html').getAttribute('lang'),'en')
  await checkBounds(p)
  assert.ok(await p.locator('html').evaluate(e=>e.classList.contains('night')))
  console.log('Navigation, thème, démonstrations, CV et carte de visite',width,height)
 }finally{await p.close()}
}
async function links(){
 const p=await open(390,844)
 try{
   const base=file+'?theme=dark'
   await p.goto(base+'#projets/tablettes/inputs')
   assert.ok(await p.locator('html').evaluate(e=>e.classList.contains('night')))
   assert.ok(await p.locator('[data-scene=inputs]').isVisible())
   await p.locator('[data-visual=result]').tap()
   assert.ok(p.url().endsWith('#projets/tablettes/result'))
   await p.reload()
   assert.ok(await p.locator('.pending').isVisible())
   await p.keyboard.press('Escape')
   await p.waitForSelector('dialog[open]',{state:'hidden'})
   assert.ok(p.url().endsWith('#projets'))
   await p.goto(base+'#projets/grotte/training')
   await p.waitForSelector('[data-scene=training]:visible')
   await p.goto(base+'#projets/glpi/test')
   await p.waitForSelector('[data-scene=test]:visible')
   await p.goto(base+'#projets/glpi/old')
   await p.waitForSelector('[data-scene=old]:visible')
   await p.goto(file+'#projets/tous')
   assert.ok(!await p.locator('html').evaluate(e=>e.classList.contains('night')))
   await p.waitForSelector('.index-row:visible')
   const entry=p.locator('.index-row').last()
   await entry.scrollIntoViewIfNeeded()
   const start=await p.evaluate(()=>scrollY)
   await entry.tap()
   await p.waitForSelector('#detail[open]')
   await p.goBack()
   await p.waitForSelector('dialog[open]',{state:'hidden'})
   await p.waitForFunction(y=>Math.abs(scrollY-y)<3,start)
   assert.equal(await p.locator('.index-row:visible').count(),projects.length)
   console.log('Adresses de démonstration, thème temporaire et position de retour dans le catalogue')
 }finally{await p.close()}
}
async function contact(){
 const p=await open(1200,850)
 const base='https://portfolio.test'
 const calls=[]
 const responses=[429,200,503]
 try{
  await p.route(base+'/**',async route=>{
   const request=route.request()
   const href=new URL(request.url())
   if(href.pathname==='/api/contact'){
      assert.equal(request.method(),'POST')
      calls.push(request.postDataJSON())
      const status=responses.shift()
      return route.fulfill({status,json:{ok:status===200}})
   }
   const name=href.pathname==='/'?'index.html':href.pathname.slice(1)
   const ok=/^(?:index\.html|og\.png|media\/[A-Za-z0-9._-]+)$/.test(name)
   if(!ok)return route.fulfill({status:404})
   return route.fulfill({path:path.resolve(root,'dist',name)})
  })
  // L'option Formspree est aussi simulée si elle est renseignée.
  await p.route('https://formspree.io/f/**',async r=>{
    calls.push(r.request().postDataJSON())
    const status=responses.shift()
    return r.fulfill({status,json:{ok:status===200}})
  })
  await p.goto(base+'/')
  await p.click('[data-write]')
  await p.click('#contact-form button')
  assert.equal(calls.length,0)
  async function fill(){
    await p.fill('[name=name]','Exemple')
    await p.fill('input[name=email]','test@example.invalid')
    await p.fill('[name=message]','Bonjour. Ceci est un essai local.')
  }
  await fill()
  await p.click('#contact-form button')
  await p.waitForFunction(()=>document.querySelector('.form-status').textContent.includes('Trop'))
  assert.equal(await p.inputValue('[name=name]'),'Exemple')
  await p.click('#contact-form button')
  await p.waitForFunction(()=>document.querySelector('.form-status').textContent.includes('Merci'))
  assert.equal(await p.inputValue('[name=name]'),'')
  await fill()
  await p.click('#contact-form button')
  await p.waitForFunction(()=>document.querySelector('.form-status').textContent.includes('non confirmé'))
  assert.equal(await p.inputValue('[name=name]'),'Exemple')
  assert.ok((await p.getAttribute('.send-alt','href')).startsWith('mailto:'))
  assert.equal(calls.length,3)
  console.log('Formulaire, réponses simulées',429,200,503)
 }finally{await p.close()}
}
async function fallback(){
 const p=await open(1366,768,{reducedMotion:'no-preference'})
 try{
   await p.addInitScript(()=>Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined}))
   await p.goto(file+'#projets/mindcare')
   await p.waitForSelector('#story-mindcare')
   await p.keyboard.press('Escape')
   await p.waitForSelector('#detail',{state:'hidden'})
   assert.ok(p.url().endsWith('#projets'))
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.waitForFunction(()=>document.querySelector('#movement').disabled)
   await p.emulateMedia({reducedMotion:'no-preference'})
   await p.waitForFunction(()=>!document.querySelector('#movement').disabled)
   await p.click('#movement')
   assert.equal(await p.locator('#movement').getAttribute('aria-pressed'),'false')
   const s=p.locator('#sheets')
   await s.click()
   assert.equal(await s.getAttribute('aria-pressed'),'true')
   assert.equal(await s.locator('img').evaluate(i=>i.naturalWidth>0),true)
   console.log('Liens directs, affichage de secours et arrêt des mouvements')
 }finally{await p.close()}
 const plain=await open(360,780,{javaScriptEnabled:false})
 try{
  await plain.goto(file)
  assert.equal(await plain.locator('.no-script-work .story').count(),projects.length)
  assert.ok(await plain.locator('.no-script-work #story-glpi').isVisible())
  assert.ok(await plain.locator('#education').isVisible())
  await checkBounds(plain)
  console.log('Contenu sans JavaScript')
 }finally{await plain.close()}
}
try{
 await Promise.all([[320,568],[390,844],[768,1024],[1440,900]].map(([w,h])=>screen(w,h)))
 await links()
 await contact()
 await fallback()
 assert.deepEqual(errors,[])
}finally{await chrome.close()}

