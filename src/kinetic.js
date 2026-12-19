// Une seule boucle de rendu. À l’arrêt ou hors écran, aucune image n’est demandée.
const SheetMotion=(()=>{
 const home={rx:.56,ry:-.52,rz:-.29,tw:2.65,dy:.148,size:[1.37,.948,.033,.077],view:2.41,bend:.17,logo:[-.841,-.58,.636,.69],shift:[-.065,.12]}
 const cap=(x,l,h)=>Math.max(l,Math.min(x,h))
 const blend=(v,to,gain,dt)=>Math.abs(v-to)<.0008?to:v+(to-v)*(1-Math.exp(-gain*dt))
 const smooth=x=>x*x*(3-2*x)
 function pose(phase=1,yaw=0,tilt=0,swipe=-6,pulse=0,t=0){
   const f=1-phase
   return {...home,
    rx:home.rx+tilt+.044*f,
    ry:home.ry+yaw+.15*f,
    rz:home.rz+.16*f-yaw*.02,
    dy:.07+(home.dy-.07)*phase,
    amount:phase,bend:home.bend*phase,
    spin:.05*f,
    stamp:swipe,ripple:pulse,offset:t,
    view:home.view-.18*f,
    shift:[home.shift[0],home.shift[1]*phase-.025*f]
   }
 }
 function mount(node,reduced){
   const canvas=node.querySelector('canvas'),poster=node.querySelector('img')
   const hero=node.closest('.hero'),gesture=hero.querySelector('.gesture-extra')
   let paint,compact=false,phase=0,startValue=0,to=1,visible=true,start=0,raf=0,wasDrag=false
   let length=1570,initial=true,before=0,drag=null,spin=0,dx=0,dy=0,wantX=0,wantY=0,resolution=1
   let px=0,py=0,lx=0,ly=0,night=document.documentElement.classList.contains('night')?1:0,dim=night
   let scroll=0,fold=0,scrollStart=0,scrollLength=600,scrollOverride=null,stopped=reduced(),dormant=false
   const capable=()=>typeof WebGL2RenderingContext!=='undefined'
   const drawFallback=()=>{
     gesture.hidden=true
     node.classList.remove('painted')
     const href=compact?node.dataset.closed:node.dataset.open
     if(href&&poster.getAttribute('src')!==href)poster.setAttribute('src',href)
   }
   node.dataset.open=poster.getAttribute('src')
   function request(){
     if(!raf&&visible&&!document.hidden&&!stopped&&!dormant&&paint)raf=requestAnimationFrame(run)
   }
   function onScroll(){
     if(!visible||stopped||!paint||dormant)return
     if(scrollOverride!==null&&Math.abs(scrollOverride-scrollY)>32)scrollOverride=null
     const value=scrollOverride===null?smooth(cap((scrollY-scrollStart)/scrollLength,0,1)):0
     if(value===scroll)return
     scroll=value
     request()
   }
   function resize(){
     const w=node.offsetWidth,h=hero.offsetHeight
     if(w<2)return
     scrollStart=h*(w<480?.2:.052)
     scrollLength=h*(w<480?.63:.61)
     resolution=Math.round(Math.min(w*Math.min(devicePixelRatio||1,2),1280))
     onScroll()
     request()
   }
   function run(now){
     raf=0
     if(stopped||!visible||document.hidden||dormant||!paint)return
     if(!start)start=now
     const delta=Math.min(48,Math.max(1,now-(before||now-16)))/1000
     before=now
     const t=cap((now-start)/length,0,1)
     const eased=t===1?1:(1-Math.exp(-7.3*t)*(Math.cos(t*6.05)+1.2*Math.sin(t*6.05)))
     phase=startValue+(to-startValue)*eased
     dx=blend(dx,wantX,drag?31:12,delta)
     dy=blend(dy,wantY,drag?27:12,delta)
     if(!drag&&Math.abs(spin)>.001){wantX=cap(wantX+spin*delta,-1.7,1.7);spin*=Math.exp(-delta*6)}
     else if(!drag)spin=0
     if(!drag){wantX=blend(wantX,0,4.6,delta);wantY=blend(wantY,0,4.6,delta)}
     lx=blend(lx,px,8.8,delta);ly=blend(ly,py,8.8,delta)
     dim=blend(dim,night,11.4,delta)
     fold=blend(fold,scroll,19.5,delta)
     const moving=t<1||Math.abs(dx-wantX)+Math.abs(dy-wantY)+Math.abs(spin)>.0015||(!drag&&Math.abs(dx)+Math.abs(dy)>.002)||lx!==px||ly!==py||dim!==night||fold!==scroll
     const size=moving?Math.min(resolution,(node.offsetWidth<410?600:850)):resolution
     if(canvas.width!==size)canvas.height=canvas.width=size
     const scan=t===1?-6:-4.7+10*t
     const open=phase*(1-.89*fold)
     const config=pose(open,dx+lx*.118+fold*.105,dy+ly*.056,scan,(initial?.081:.051)*Math.sin(t*Math.PI),t*5)
     config.studio=[lx,ly,dim]
     config.wind=(to-startValue)*Math.sin(t*Math.PI)*.21
     paint(config)
     node.style.setProperty('--stack',(1-open).toFixed(4))
     node.style.setProperty('--drift',(-4.5*dx+2*lx).toFixed(3)+'%')
     if(gesture.hidden)gesture.hidden=false
     node.classList.add('painted')
     if(moving)request()
   }
   function shift(){
     if(wasDrag){wasDrag=false;return}
     if(scroll>.28&&!compact){scrollOverride=scrollY;scroll=0;request();return}
     compact=!compact
     node.setAttribute('aria-pressed',String(compact))
     to=compact?0:1;startValue=phase;start=0;initial=false;length=compact?955:1210
     if(!paint||stopped){phase=to;node.style.setProperty('--stack',1-to);drawFallback();return}
     request()
   }
   const norm=e=>{
     const b=node.getBoundingClientRect()
     return [(e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5]
   }
   function centre(){px=py=0;request()}
   node.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     wasDrag=false
     if(stopped||!paint)return
     const [x,y]=norm(e)
     drag={id:e.pointerId,x,y,last:e.timeStamp,val:dx,tx:dx,ty:dy}
     spin=0;node.setPointerCapture(e.pointerId)
   })
   node.addEventListener('pointermove',e=>{
     if(stopped||!paint||!e.isPrimary)return
     const [x,y]=norm(e)
     if(!drag){
       if(e.pointerType==='mouse'){px=cap(x*2,-1,1);py=cap(y*2,-1,1);request()}
       return
     }
     if(drag.id!==e.pointerId)return
     if(Math.hypot(x-drag.x,y-drag.y)>.012)wasDrag=true
     if(!wasDrag)return
     px=cap(x*1.6,-1,1);py=cap(y*1.2,-1,1)
     wantX=cap(drag.tx+(x-drag.x)*3.94,-1.66,1.66)
     wantY=cap(drag.ty+(y-drag.y)*1.48,-.41,.32)
     spin=cap((wantX-drag.val)*1000/Math.max(7,e.timeStamp-drag.last),-3,3)
     drag.last=e.timeStamp;drag.val=wantX;request()
   })
   node.addEventListener('pointerleave',centre)
   const release=e=>{
     if(!drag||drag.id!==e.pointerId)return
     if(e.timeStamp-drag.last>100)spin=0
     drag=null
     if(e.pointerType!=='mouse')centre()
     request()
   }
   node.addEventListener('pointerup',release)
   node.addEventListener('pointercancel',e=>{release(e);wasDrag=false})
   node.addEventListener('lostpointercapture',release)
   node.addEventListener('click',e=>{if(e.detail===0)wasDrag=false;shift()})
   node.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key)||!paint||stopped)return
     e.preventDefault()
     spin=e.key==='ArrowRight'?2.4:-2.4;wantX=.34*spin;request()
   })
   function init(){
     if(!capable()||stopped){drawFallback();return}
     try{
       paint=KPages(canvas)
       resize()
     }catch{paint=undefined;drawFallback()}
   }
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paint=undefined;drawFallback()})
   canvas.addEventListener('webglcontextrestored',init)
   document.addEventListener('visibilitychange',request)
   const observer='IntersectionObserver'in window?new IntersectionObserver(es=>{
     visible=es[0].isIntersecting
     if(visible){onScroll();request()}
     else{px=py=lx=ly=0}
   }):null
   observer?.observe(node)
   if('ResizeObserver'in window){const ro=new ResizeObserver(resize);ro.observe(node);ro.observe(hero)}
   else window.addEventListener('resize',resize)
   document.addEventListener('appearance',()=>{night=document.documentElement.classList.contains('night')?1:0;request()})
   window.addEventListener('scroll',onScroll,{passive:true})
   new MutationObserver(()=>{
     dormant=!!document.querySelector('dialog[open]')
     if(!dormant){onScroll();request()}
   }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
   document.addEventListener('motionchange',()=>{
     dx=dy=wantX=wantY=spin=px=py=lx=ly=0;drag=null
     initial=false;phase=startValue=to;start=0
     stopped=reduced()
     if(stopped){node.style.setProperty('--stack',1-to);drawFallback()}
     else if(!paint)init()
     else{onScroll();request()}
   })
   init()
 }
 return {pose,mount}
})()
