import fs from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {cvCss,cvContent} from './src/cv.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const folder='tmp/pdfs'
await fs.mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
for(const lang of ['fr','en']){
 const name=lang==='fr'?'Killian-Moreau-CV':'Killian-Moreau-CV-EN'
 const body=cvContent(lang)
 const src=path.join(folder,name+'.html')
 const page=await browser.newPage({locale:lang,viewport:{width:794,height:1122}})
 await fs.writeFile(src,`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Killian Moreau - CV</title>
 <style>@font-face{font-family:Manrope;font-weight:500;src:url(../../print/Manrope-500.ttf)}@font-face{font-family:Manrope;font-weight:700;src:url(../../print/Manrope-700.ttf)}@page{size:A4;margin:0}body{margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 ${cvCss}</style></head><body>${body}</body></html>`)
 await page.goto(pathToFileURL(src).href)
 await page.evaluate(()=>document.fonts.ready)
 await page.emulateMedia({media:'print'})
 console.log(lang,await page.evaluate(()=>{let a=document.querySelector('article');return [a.scrollHeight,a.offsetHeight,Math.round(a.lastElementChild.getBoundingClientRect().bottom),[...document.fonts].map(f=>f.status)]}))
 await page.pdf({path:path.join('media',name+'.pdf'),printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
 await page.close()
}
}finally{await browser.close()}
