// Comportement commun à la page publiée et au fichier autonome.
const q=(sel,root=document)=>root.querySelector(sel)
const qa=(sel,root=document)=>[...root.querySelectorAll(sel)]
const one=document.documentElement
const prefers=matchMedia('(prefers-reduced-motion: reduce)')
let systemReduced=prefers.matches
const reduced=()=>systemReduced||one.classList.contains('still')
const say=(fr,en)=>one.lang==='fr'?fr:en
const keep=(key,value)=>{try{localStorage.setItem('km:'+key,value)}catch{}}
const mast=q('.mast')
const mobileMenu=q('#mobile-nav'), menuToggle=q('.menutoggle')
const dossier=q('#detail'), stage=q('.story-area'), resume=q('.resume'), message=q('.message')
const motion=q('#movement'), filters=qa('[data-filter]'), cards=qa('.tile')
const pages=qa('[data-sheet]').map(node=>node.dataset.sheet)
const baseTitle=()=>say('Killian Moreau — Assistant coordinateur IT','Killian Moreau — Assistant IT coordinator')
const easing='cubic-bezier(.16,.88,.25,1)'
const fly=(node,frames,ms,delay=0,ease=easing)=>{
 if(!node||reduced()||typeof node.animate!=='function')return
 return node.animate(frames,{duration:ms,delay,easing:ease,fill:'backwards'})
}
function cascade(list,d=58,shift=14){
 list.forEach((item,i)=>fly(item,[{opacity:0,translate:'0 '+shift+'px'},{opacity:1,translate:'0 0'}],530,d*i))
}
function adaptLang(){
 document.title=baseTitle()
 for(const a of qa('.cv-link')){
   const eng=one.lang==='en'
   a.href=cvFiles[eng?1:0]
   a.download='Killian-Moreau-CV'+(eng?'-EN':'')+'.pdf'
 }
 for(const i of qa('[data-fr]'))i.setAttribute('aria-label',i.getAttribute('data-'+one.lang))
 q('#copy-result').textContent=''
 if(!q('#catalog').hidden)applyFilter(group,false)
 message.setAttribute('aria-label',say('Écrire un message','Write a message'))
 resume.setAttribute('aria-label',say('Curriculum vitæ','CV'))
}
for(const button of qa('button.lang')){
 button.addEventListener('click',()=>{
   one.lang=one.lang==='fr'?'en':'fr'
   keep('language',one.lang)
   adaptLang()
   queueSpy()
   fly(button,[{opacity:.33},{opacity:1}],220)
 })
}
function motionState(){
 motion.setAttribute('aria-pressed',String(!reduced()))
 motion.disabled=systemReduced
 if(reduced()&&document.getAnimations)for(const item of document.getAnimations())if(item.playState!=='finished')item.cancel()
 document.dispatchEvent(new Event('motionchange'))
}
motion.addEventListener('click',()=>{
 one.classList.toggle('still')
 keep('motion',reduced()?'0':'1')
 motionState()
})
function syncMotion(e){
 if(systemReduced===e.matches)return
 systemReduced=e.matches
 motionState()
}
prefers.addEventListener('change',syncMotion)
window.addEventListener('pageshow',()=>syncMotion(prefers))
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncMotion(prefers)})
adaptLang()
motionState()
function toggleMenu(show){
 mobileMenu.hidden=!show
 menuToggle.setAttribute('aria-expanded',String(show))
 if(show){
    fly(mobileMenu,[{opacity:0,clipPath:'inset(0 0 90% 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],360)
    cascade(qa('.shell>a',mobileMenu),28,9)
 }
}
menuToggle.addEventListener('click',()=>toggleMenu(mobileMenu.hidden))
document.addEventListener('click',e=>{if(!mobileMenu.hidden&&(!mast.contains(e.target)||e.target.closest('a')))toggleMenu(false)})
document.addEventListener('focusin',e=>{if(!mobileMenu.hidden&&!mast.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobileMenu.hidden){toggleMenu(false);menuToggle.focus()}})
const themes=qa('.lighting')
function syncTheme(){
 const dark=one.classList.contains('night')
 for(const button of themes)button.setAttribute('aria-pressed',String(dark))
 q('meta[name=theme-color]').setAttribute('content',dark?'#111216':'#f8f8f5')
 document.dispatchEvent(new Event('appearance'))
}
for(const button of themes)button.addEventListener('click',()=>{
   one.classList.toggle('night')
   keep('appearance',one.classList.contains('night')?'night':'day')
   const url=new URL(location.href)
   if(url.searchParams.has('theme')){
      url.searchParams.delete('theme')
      try{history.replaceState(history.state,'',url.href)}catch{}
   }
   syncTheme()
})
syncTheme()
const small=matchMedia('(max-width:760px)')
small.addEventListener('change',()=>toggleMenu(false))
// La navigation suit le chapitre lu sans modifier la barre d’adresse au défilement.
const anchors=qa('.site-nav a')
const nav=q('.site-nav')
const parts=anchors.map(a=>q(a.hash))
let queued=false
function spy(){
 queued=false
 const marker=innerHeight*.34
 let active=-1
 parts.forEach((p,i)=>{if(p.getBoundingClientRect().top<=marker)active=i})
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)active=-1
 anchors.forEach((item,i)=>{
   if(i===active)item.setAttribute('aria-current','location')
   else item.removeAttribute('aria-current')
 })
 nav.classList.toggle('reading',active!==-1)
 if(active!==-1){const a=anchors[active];nav.style.setProperty('--pin', (a.offsetLeft-13)+'px')}
 mast.classList.toggle('scrolled',scrollY>14)
}
function queueSpy(){if(!queued)requestAnimationFrame(spy);queued=true}
window.addEventListener('scroll',queueSpy,{passive:true})
window.addEventListener('resize',queueSpy)
if(document.fonts)document.fonts.ready.then(queueSpy)
spy()
if('IntersectionObserver'in window){
 const seen=new IntersectionObserver(entries=>{
   for(const hit of entries){
     if(!hit.isIntersecting)continue
     const item=hit.target
     seen.unobserve(item)
     if(reduced()||hit.boundingClientRect.top<innerHeight*.22)continue
     if(item.classList.contains('tile')){
       const i=cards.indexOf(item)
       const delay=innerWidth>=940&&i>0?(i-1)*65:0
       fly(q('.cover',item),[{opacity:.23,clipPath:'inset(0 0 22% 0 round 14px)',translate:'0 16px'},{opacity:1,clipPath:'inset(0 0 0 0 round 14px)',translate:'0 0'}],770,delay)
       fly(q('.tile-copy',item),[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],540,delay+80)
     }else{
       fly(item,[{opacity:.18,translate:'0 21px'},{opacity:1,translate:'0 0'}],620)
     }
   }
 },{rootMargin:'0px 0px -2% 0px',threshold:.016})
 qa('[data-reveal]').forEach(i=>seen.observe(i))
}
let all=false,group='all'
const listRows=qa('.project-list li')
function applyFilter(kind,animate=true){
 group=kind
 for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.filter===kind))
 for(const li of listRows)li.hidden=(kind!=='all'&&li.dataset.group!==kind)
 const visible=listRows.filter(e=>!e.hidden)
 const n=visible.length
 q('#count').textContent=n+' '+say(n>1?'projets':'projet',n>1?'projects':'project')
 if(animate)cascade(visible,28,12)
 queueSpy()
}
filters.forEach(b=>b.onclick=()=>applyFilter(b.dataset.filter))
function toggleWork(on,animate=true){
 all=on
 qa('[data-selection]').forEach(el=>el.hidden=all)
 qa('[data-all]').forEach(el=>el.hidden=!all)
 q('.switch-view').setAttribute('aria-expanded',String(all))
 if(all)applyFilter(group,animate)
 else if(animate)cascade(cards,31,20)
 queueSpy()
}
q('.switch-view').onclick=()=>{
 toggleWork(!all)
 history.replaceState(history.state,'',all?'#projets/tous':'#projets')
}
const historyButtons=qa('button[data-date]')
function timeline(id){
 for(const b of historyButtons){
   const current=b.dataset.date===id
   b.setAttribute('aria-pressed',String(current))
   const list=document.getElementById(b.dataset.date)
   list.hidden=!current
   if(current)cascade([...list.children],42,13)
 }
 queueSpy()
}
historyButtons.forEach(b=>b.onclick=()=>{
 timeline(b.dataset.date)
 history.replaceState(history.state,'',b.dataset.date==='education'?'#formation':'#parcours')
})
// Le dialogue garde sa propre couche jusqu’à la fin du déplacement de la couverture.
function openBox(box){
 if(!box.open)box.showModal()
 box.scrollTop=0
 fly(box,[{opacity:.12,translate:'0 20px',scale:.975},{opacity:1,translate:'0 0',scale:1}],box===dossier&&transition?680:390)
}
// Passage de la vignette à la grande illustration de la fiche.
let transition=null,opener=null,current='',pool=pages.slice(),depthChange=false
function shared(image,action,after){
 if(transition){transition.skipTransition();transition=null}
 if(reduced()||!document.startViewTransition||!image){
   action()
   return
 }
 const box=image.getBoundingClientRect()
 if(box.bottom<1||box.top>innerHeight){action();return}
 image.style.viewTransitionName='km-work'
 let target
 const swap=document.startViewTransition(()=>{
   image.style.viewTransitionName=''
   action()
   target=after()
   if(target)target.style.viewTransitionName='km-work'
 })
 transition=swap
 swap.finished.finally(()=>{
   if(target)target.style.viewTransitionName=''
   image.style.viewTransitionName=''
   if(transition===swap)transition=null
 })
}
const asNum=n=>String(n).padStart(2,'0')
const projectUrl=(id,scene)=>'#projets/'+id+(scene&&scene!=='main'?'/'+scene:'')
function story(id,step=0,scene=null){
 const template=q('template[data-sheet="'+id+'"]')
 if(!template)return
 stopExample()
 current=id
 stage.replaceChildren(template.content.cloneNode(true))
 const figure=q('.showcase',stage)
 // Un lien identifie un écran, jamais les choix ou les valeurs saisis dans la démo.
 const updateLink=view=>{
    if(current===id&&figure.isConnected)history.replaceState(history.state,'',projectUrl(id,view))
 }
 stopExample=runExample(figure,scene,updateLink)
 if(scene&&!qa('[data-scene]',figure).some(el=>el.dataset.scene===scene))updateLink(null)
 const title=q('.story h2',stage)
 const name=q('.'+one.lang,title)?.textContent||title.textContent
 dossier.setAttribute('aria-labelledby',title.id)
 document.title=name+' — Killian Moreau'
 const k=pool.indexOf(id)
 q('.story-number').innerHTML='<b>'+asNum(k+1)+'</b><i>/</i>'+asNum(pool.length)
 qa('.story-controls button').forEach(b=>b.disabled=pool.length<2)
 const fresh=!dossier.open
 if(fresh)openBox(dossier)
 dossier.scrollTop=0
 title.focus({preventScroll:true})
 if(!fresh||!transition)fly(q('.story .cover'),[{opacity:.2,scale:.98,translate:(step*16)+'px 0'},{opacity:1,scale:1,translate:'0 0'}],470)
 cascade(qa('.story-main>*'),36,11)
 if(fresh&&!step)dossier.scrollTop=0
}
function showCase(id,trigger,driveHistory=true,scene=null){
 if(!pages.includes(id))return
 pool=all&&trigger?.closest('#catalog')?listRows.filter(i=>!i.hidden).map(i=>q('[data-case]',i).dataset.case):pages.slice()
 opener=trigger||null
 const entryScene=trigger?.classList.contains('legend-link')?'inputs':scene
 if(driveHistory)history.pushState({km:true},'',projectUrl(id,entryScene))
 shared(trigger?.classList.contains('tile')&&q('.cover',trigger),()=>story(id,0,entryScene),()=>q('.story .cover'))
}
function turn(by){
 if(!current||pool.length<2)return
 const id=pool[(pool.indexOf(current)+by+pool.length)%pool.length]
 history.replaceState(history.state,'',projectUrl(id))
 story(id,by)
}
qa('[data-step]').forEach(b=>b.onclick=()=>turn(Number(b.dataset.step)))
document.addEventListener('keydown',e=>{
 if(!dossier.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
})
let startTouch=null
stage.addEventListener('touchstart',e=>{startTouch=e.touches.length===1&&e.target.closest('.cover')?e.touches[0]:null},{passive:true})
stage.addEventListener('touchcancel',()=>startTouch=null)
stage.addEventListener('touchend',e=>{
 if(!startTouch)return
 const dx=e.changedTouches[0].clientX-startTouch.clientX
 const dy=e.changedTouches[0].clientY-startTouch.clientY
 startTouch=null
 if(Math.abs(dx)>58&&Math.abs(dy)<Math.abs(dx)*.54)turn(dx>0?-1:1)
},{passive:true})
function closeBox(box){
 if(!box.open)return
 const from=opener
 const act=()=>{
    box.close()
    if(box===dossier){
      current=''
      stopExample();stopExample=()=>{}
      stage.replaceChildren()
      document.title=baseTitle()
      if(from&&from.isConnected)from.focus({preventScroll:true})
      opener=null
    }
 }
 const image=box===dossier&&from?.classList.contains('tile')&&from.dataset.case===current&&q('.scene:not([hidden]) .cover',stage)?q('.cover',from):null
 if(!image){act();return}
 shared(q('.cover',stage),act,()=>image)
}
function closeRequest(box){
 if(box===message){closeBox(box);return}
 if(history.state?.km&&history.length>1){
    if(depthChange)return
    depthChange=true
    history.back()
 }else{
    const target=box===dossier?'#projets':'#parcours'
    history.replaceState(null,'',target)
    closeBox(box)
    q(target).scrollIntoView({behavior:'instant'})
 }
}
for(const modal of [dossier,resume,message]){
 modal.addEventListener('cancel',e=>{e.preventDefault();closeRequest(modal)})
 q('[data-close]',modal).onclick=()=>closeRequest(modal)
 modal.addEventListener('click',e=>{
   if(e.target!==modal)return
   const b=modal.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeRequest(modal)
 })
}
for(const a of qa('a[data-case]')){
 a.onclick=e=>{
   if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
   e.preventDefault()
   showCase(a.dataset.case,a)
 }
}
q('.print-resume').onclick=()=>window.print()
q('.read-resume').onclick=e=>{
 if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
 e.preventDefault()
 history.pushState({km:true},'','#recruteur')
 openBox(resume)
}
function route(){
 depthChange=false
 const returning=dossier.open||resume.open
 const [,id,scene]=location.hash.match(/^#projets\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/)||[]
 if(location.hash!=='#recruteur'&&resume.open)closeBox(resume)
 if(pages.includes(id)){
    if(current!==id)showCase(id,null,false,scene)
    else if(dossier.open){
       const btn=qa('[data-visual]',stage).find(el=>el.dataset.visual===(scene||'main'))
       if(btn)btn.click()
       else story(id)
    }
    return
 }
 if(dossier.open)closeBox(dossier)
 if(location.hash==='#recruteur'&&!resume.open)openBox(resume)
 if(location.hash==='#formation'){
    if(q('#education').hidden)timeline('education')
    if(!returning)q('#parcours').scrollIntoView()
 }
 if(location.hash==='#projets/tous'){
    if(!all)toggleWork(true)
    if(!returning)q('#projets').scrollIntoView()
 }
}
addEventListener('hashchange',route)
route()
// Aucune requête au chargement. Le fichier autonome ouvre un brouillon local.
async function copyText(value){
 try{await navigator.clipboard.writeText(value);return true}catch{}
 const area=document.createElement('textarea')
 area.value=value
 area.style.cssText='position:fixed;opacity:0;inset:0 auto auto 0'
 document.body.append(area)
 area.focus({preventScroll:true});area.select()
 let ok=false
 try{ok=document.execCommand('copy')}catch{}
 area.remove()
 return ok
}
let timer
const copy=q('.copy')
copy.onclick=async()=>{
 const ok=await copyText(copy.dataset.copy)
 copy.focus({preventScroll:true})
 copy.classList.toggle('done',ok)
 q('#copy-result').textContent=ok?say('Adresse copiée','Address copied'):say('Sélectionnez l’adresse pour la copier.','Select the address to copy it.')
 clearTimeout(timer)
 timer=setTimeout(()=>{copy.classList.remove('done');q('#copy-result').textContent=''},2600)
}
const form=q('#contact-form')
const emailLink=q('.send-alt')
const address=emailLink.href
const statusLine=q('.form-status')
const send=q('button[type=submit]',form)
let offline=location.protocol==='file:'||!/^https?:$/.test(location.protocol)||window.self!==window.top
function formMode(){
 for(const el of qa('.online',form))el.hidden=offline
 for(const el of qa('.offline',form))el.hidden=!offline
}
formMode()
q('[data-write]').onclick=()=>{
 statusLine.textContent=''
 openBox(message)
 q('input',form).focus({preventScroll:true})
}
form.addEventListener('input',()=>{
 statusLine.textContent=''
 emailLink.href=address
})
form.addEventListener('submit',async e=>{
 e.preventDefault()
 if(send.disabled||!form.reportValidity())return
 const values=Object.fromEntries(new FormData(form))
 for(const k of ['name','email','message'])values[k]=values[k].trim()
 if(!values.name||values.message.length<2||values.website){
   statusLine.textContent=say('Merci de renseigner un nom et un message.','Enter a name and a message.')
   return
 }
 const topic=say('Portfolio — message de ','Portfolio — message from ')+values.name
 const mail=address+'?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(values.message+'\n\n'+values.name+'\n'+values.email)
 emailLink.href=mail
 if(offline){
   statusLine.textContent=say('Si la messagerie ne s’ouvre pas, votre texte reste ici. Vous pouvez utiliser l’adresse ci-dessous.','If your mail app does not open, your draft is still here. You can also use the address below.')
   location.href=mail
   return
 }
 send.disabled=true
 statusLine.textContent=say('Envoi en cours…','Sending…')
 const controller=new AbortController()
 const time=setTimeout(()=>controller.abort(),12500)
 try{
   const url=formService?'https://formspree.io/f/'+encodeURIComponent(formService):'/api/contact'
   const config={method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},signal:controller.signal}
   const data=formService?{...values,_subject:topic,_gotcha:values.website}:values
   const response=await fetch(url,{...config,body:JSON.stringify(data)})
   const result=await response.json().catch(()=>null)
   if(response.ok&&result&&result.ok!==false){
      form.reset()
      emailLink.href=address
      statusLine.textContent=say('Merci, votre message a bien été envoyé.','Thanks, your message was sent.')
   }else if(response.status===429)statusLine.textContent=say('Trop d’envois. Merci de réessayer un peu plus tard.','Too many requests. Please try again later.')
   else throw new Error('delivery')
 }catch{
   offline=true
   formMode()
   statusLine.textContent=say('Envoi non confirmé. Vous pouvez reprendre le message par e-mail.','Delivery not confirmed. You can continue in your email app.')
 }finally{
   clearTimeout(time)
   send.disabled=false
 }
})
SheetMotion.mount(q('#sheets'),reduced)
// Petits mouvements de matière avec le pointeur, sans capter le défilement.
function follow(node,move,reset){
 let frame=0
 const clear=()=>{if(frame)cancelAnimationFrame(frame);frame=0;reset()}
 node.addEventListener('pointermove',e=>{
   if(reduced()||e.pointerType!=='mouse'||frame)return
   frame=requestAnimationFrame(()=>{
    frame=0
    const box=node.getBoundingClientRect()
    move((e.clientX-box.left)/box.width-.5,(e.clientY-box.top)/box.height-.5)
   })
 })
 node.addEventListener('pointerleave',clear)
 node.addEventListener('pointercancel',clear)
 document.addEventListener('motionchange',clear)
}
const card=q('.contact-card')
const turnCard=()=>card.setAttribute('aria-pressed',String(card.getAttribute('aria-pressed')!=='true'))
q('[data-flip]').addEventListener('click',turnCard)
card.addEventListener('click',turnCard)
follow(card,(x,y)=>{
 card.style.setProperty('--ry',(-6+29*x)+'deg')
 card.style.setProperty('--rx',(6-27*y)+'deg')
 card.style.setProperty('--sheen',(50-x*84)+'%')
},()=>{for(const key of ['--ry','--rx','--sheen'])card.style.removeProperty(key)})
const featured=q('.tile[data-feature]')
follow(featured,(x,y)=>{
 featured.style.setProperty('--art-x',x*4.2+'%')
 featured.style.setProperty('--art-y',y*6.2+'%')
},()=>{featured.style.removeProperty('--art-x');featured.style.removeProperty('--art-y')})
