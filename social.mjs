import {chromium} from 'playwright-core'
import {fileURLToPath,pathToFileURL} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({locale:'fr-FR',reducedMotion:'reduce',viewport:{width:1200,height:630}})
 await page.goto(pathToFileURL('portfolio.html').href)
 await page.evaluate(()=>document.fonts.ready)
 await page.addStyleTag({content:`
 .mast,.chapter,footer,.hero-actions,.legend{display:none!important}
 .hero{width:calc(100% - 130px);height:630px;padding:0;grid-template-columns:48% 52%}
 .specimen{translate:0 0;transform:scale(1.05);transform-origin:center}
 .headline{padding:0 0 15px}
 .worktitle h2{font-size:29px}
 .worktitle p{display:none}
 h1{font-size:137px}
 `})
 await page.evaluate(()=>document.querySelector('.sculpture img').decode())
 await page.screenshot({path:'og.png'})
}finally{await browser.close()}
