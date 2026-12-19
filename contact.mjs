// Préparation facultative du QR après modification des coordonnées.
import QRCode from 'qrcode-generator'
import {writeFile} from 'node:fs/promises'
import {vcard} from './src/vcard.mjs'
const qr=QRCode(0,'M')
qr.addData(vcard)
qr.make()
const n=qr.getModuleCount()
let path=''
for(let y=0;y<n;y++){
 for(let x=0;x<n;x++){
   if(!qr.isDark(y,x))continue
   const first=x
   while(x<n&&qr.isDark(y,x))x++
   path+='M'+(first+4)+' '+(y+4)+'h'+(x-first)+'v1h-'+(x-first)+'Z'
 }
}
const data='// Fichier généré par contact.mjs\nexport const data='+JSON.stringify(vcard)+'\nexport const side='+(n+8)+'\nexport const path='+JSON.stringify(path)+'\n'
await writeFile(new URL('./src/code.mjs',import.meta.url),data)

