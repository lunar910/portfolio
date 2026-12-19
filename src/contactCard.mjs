import {tr,ic,label,brand} from './front.mjs'
import {vcard} from './vcard.mjs'
import {data,side,path} from './code.mjs'
if(data!==vcard)throw Error('Coordonnées modifiées, relancer npm run contact.')
// Dix-huit courbes de gravure, dessinées avec le même angle que la pile de l’accueil.
const engraving=Array.from({length:18},(_,i)=>
 '<rect x="-104" y="-70" width="208" height="140" rx="8" transform="translate('+Math.round(-17*Math.sin(i/17*Math.PI*2))+' '+(i*10-85)+') rotate('+(i*4.8-39)+')" />'
).join('')
export const businessCard=`<div role="group" class="card-holder js" data-reveal ${label('Carte de visite','Business card')}>
 <button type="button" class="contact-card" aria-pressed="false" ${label('Retourner la carte de visite pour afficher le QR code','Turn the business card over to show the QR code')}>
  <span class="card-rig" aria-hidden="true"><span class="card-body">
   <span class="card-face recto">
    <svg class="engraving" viewBox="-177 -200 354 400" fill="none" stroke="currentColor" stroke-width="1.8">${engraving}</svg>
    <span class="card-monogram">${brand}</span>
    <span class="card-print">Killian Moreau<em>.</em><small>${tr('Assistant coordinateur IT','Assistant IT coordinator')}</small></span>
   </span>
   <span class="card-face verso">
     <span class="card-title">Killian<br>Moreau<em>.</em><small>${tr('Scanner pour ajouter le contact','Scan to add contact')}</small></span>
     <svg xmlns="http://www.w3.org/2000/svg" class="qr" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges">
      <rect width="${side}" height="${side}" fill="#fff"/><path d="${path}" fill="#0c1025"/>
     </svg>
   </span>
  </span></span>
 </button>
 <div class="card-actions">
  <button type="button" data-flip>${ic('turn')}${tr('Retourner','Flip card')}</button>
  <a class="save-contact" download="Killian-Moreau.vcf" href="data:text/vcard;charset=utf-8,${encodeURIComponent(vcard)}">${ic('download')}${tr('Ajouter aux contacts','Save contact')}</a>
 </div>
</div>`

