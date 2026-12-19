// Régénération des deux vues de secours pour les navigateurs sans WebGL.
import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import {writeFile} from 'node:fs/promises'
import path from 'node:path'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const folder=process.argv[2]||'media'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:720,height:720}})
 await page.setContent('<canvas width="2180" height="2180"></canvas>')
 for(const name of ['sheets','kinetic'])await page.addScriptTag({path:'src/'+name+'.js'})
 await page.evaluate(()=>{window.paint=KPages(document.querySelector('canvas'))})
 for(const [phase,name] of [[1,'Plis'],[0,'Pile']]){
   const encoded=await page.evaluate(phase=>{
     window.paint(SheetMotion.pose(phase))
     const out=document.createElement('canvas')
     out.width=out.height=1280
     const ctx=out.getContext('2d')
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(document.querySelector('canvas'),0,0,1280,1280)
     return out.toDataURL('image/webp',.92)
   },phase)
   if(!encoded.startsWith('data:image/webp;base64,'))throw Error('Encodage WebP indisponible')
   const data=Buffer.from(encoded.split(',')[1],'base64')
   if(data.length<12000)throw Error('La vue '+name+' semble vide')
   await writeFile(path.join(folder,name+'.webp'),data)
 }
}finally{await browser.close()}
