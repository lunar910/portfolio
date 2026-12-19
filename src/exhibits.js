// Petites expériences intégrées aux fiches. Aucun envoi ni stockage des interactions.
let stopExample=()=>{}
function runExample(figure,initial,updateLink){
 const options=qa('[data-visual]',figure)
 if(!options.length)return ()=>{}
 const panes=qa('[data-scene]',figure)
 const notes=qa('[data-footnote]',figure)
 const moods=qa('[data-mood]',figure)
 const time=q('[data-time]',figure)
 const progress=q('.remaining',figure)
 const start=q('[data-start]',figure)
 let loop=null,deadline=0,duration=90,resting=false,set=1,active='main'
 function updateClock(){
    const remaining=Math.max(0,deadline-Date.now())
    const seconds=Math.ceil(remaining/1000)
    time.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
    progress.style.strokeDashoffset=String(100*(1-remaining/(duration*1000)))
    if(!remaining)finishBreak(false)
 }
 function stop(){
   clearInterval(loop)
   resting=false
 }
 function finishBreak(move){
   stop()
   set=set===3?1:set+1
   q('[data-set]',figure).textContent=set
   q('.progress-track span',figure).style.width=(set/3*100)+'%'
   if(active==='rest')select('training',move?'[data-start]':null)
 }
 function countdown(){
    if(resting)return
    resting=true;duration=90;deadline=Date.now()+duration*1000
    updateClock()
    loop=setInterval(updateClock,250)
 }
 function select(id,focus=null,animate=true){
   const next=panes.find(n=>n.dataset.scene===id)
   if(!next)return
   const prior=active
   active=id
   const old=panes.find(n=>n.dataset.scene===prior)
   const from=old&&q('.to-b',old)?.getBoundingClientRect()
   for(const btn of options)btn.setAttribute('aria-pressed',String(btn.dataset.visual===id))
   for(const pane of panes)pane.hidden=pane!==next
   for(const label of notes)label.hidden=label.dataset.footnote!==id
   if(animate&&prior!==id)updateLink(id)
   if(animate&&prior!==id){
     const into=q('.to-b',next)
     if(from&&into){
        const b=into.getBoundingClientRect()
        fly(into,[{translate:'0 '+(from.top-b.top)+'px'},{translate:'0 0'}],500)
        fly(q('.to-a',next),[{opacity:0,scale:.82},{opacity:1,scale:1}],330,118)
        fly(q('.routing',next),[{clipPath:'inset(0 60% 0 0)'},{clipPath:'inset(0)'}],590)
     }else{
        fly(next,[{opacity:.42,scale:.973},{opacity:1,scale:1}],380)
     }
     if(id==='result')fly(q('.sample-workbook',next),[{opacity:.25,scale:.61,rotate:'-6deg'},{opacity:1,scale:1,rotate:'0deg'}],565)
     if(id==='test')cascade(qa('dd',next),50,9)
   }
   if(id==='rest')countdown()
   else if(resting)stop()
   if(focus)q(focus,figure)?.focus({preventScroll:true})
 }
 options.forEach(btn=>btn.onclick=()=>select(btn.dataset.visual))
 for(const m of moods)m.onclick=()=>{
    for(const entry of moods)entry.setAttribute('aria-pressed',String(entry===m))
    const result=q('[data-entry]',figure)
    result.replaceChildren(...Array.from(m.childNodes,c=>c.cloneNode(true)))
    fly(q('svg',m),[{scale:.88},{scale:1.15,offset:.46},{scale:1}],370)
 }
 for(const button of qa('[data-play]',figure)){
    button.onclick=()=>{
       const scene=button.dataset.play
       select(scene,scene==='journal'?'[data-play=mood]':'[data-mood][aria-pressed=true]')
    }
 }
 if(start){
    start.onclick=()=>select('rest','[data-finish]')
    q('[data-finish]',figure).onclick=()=>finishBreak(true)
    q('[data-extend]',figure).onclick=()=>{if(duration<570){duration+=30;deadline+=30000;updateClock()}}
 }
 if(initial)select(initial,null,false)
 return stop
}
