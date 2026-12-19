/* Planches originales, sans données internes ni écrans personnels. */
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const path=(d,c,params='')=>'<path d="'+d+'" fill="'+c+'" '+params+'/>'
const rect=(x,y,w,h,fill,r=0,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+more+'/>'
const text=(x,y,s,size=16,fill='#13171f',weight=580,sp=-.025,more='')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" font-weight="'+weight+'" letter-spacing="'+sp+'em" '+more+'>'+s+'</text>'
const circ=(x,y,r,fill,other='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+other+'/>'
const lin=(id,colors,x=0,y=1)=>'<linearGradient id="'+id+'" x1="0" x2="'+x+'" y1="0" y2="'+y+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
const radial=(id,colors,x=.5,y=.5,r=.7)=>'<radialGradient id="'+id+'" cx="'+x+'" cy="'+y+'" r="'+r+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</radialGradient>'
const url=id=>'url(#'+id+')'
const line=(d,stroke,w=2,props='')=>path(d,'none','stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+props)
const shade=(d,n=23,x=0,y=46,opacity=.39)=>'<g opacity="'+opacity+'" transform="translate('+x+' '+y+')" filter="url(#shadow'+n+')">'+d+'</g>'
const shadowFx=[3,8,14,23,39].map(i=>'<filter id="shadow'+i+'" x="-80%" y="-85%" width="260%" height="290%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+i+'"/></filter>').join('')
function transfer(){
 const white='#fbfaf6', dark='#141523', blue='#253bfd'
 const ticket='M24 0H529a16 16 0 0 0 32 0H660q24 0 24 24V296q0 24-24 24H561a16 16 0 0 0-32 0H24Q0 320 0 296V24Q0 0 24 0Z'
 const barcode=repeat(83,i=>rect(0,i*2.85,59,[.8,1.3,1.7,.8,.9,2.1,1,1.8][(i*7+Math.floor(i*.25))%8],dark))
 const fill=lin('paper',['#fdfdfb','#fafaf6','#eae9e5'],.47,1)+lin('copy',['#c7cdeb','#a7b2c9','#7278a3'],1,.6)
 const sheet=path(ticket,'#030727')
 return `<defs>${fill}${radial('ticketbg',['#556fff','#2544f4','#1329c6'],.23,.02,1.17)}</defs>

 <g transform="translate(500 353)">
  <g class="back-page"><g transform="rotate(10) translate(-337 -132)">
    ${shade(sheet,39,12,56,.56)+shade(sheet,8,1,8,.35)+path(ticket,url('copy'))}
    ${repeat(10,i=>rect(34,31+i*25,480-i%3*52,11,'#67749c',2))}
    ${line('M545 23V298','#6d78b0',1.8,'stroke-dasharray="6 7"')}
    <g transform="translate(580 42)" opacity=".67">${barcode}</g>
  </g></g>
  <g class="face-page"><g transform="rotate(-11) translate(-342 -188)">
    ${shade(sheet,23,-7,34,.43)+shade(sheet,8,-2,12,.23)}
    ${path(ticket,'#b3b0a6','transform="translate(0 2)"')+path(ticket,url('paper'))}
    ${line('M545 23V298','#9295a3',1.7,'stroke-dasharray="6 7"')}
    <g transform="translate(44 41)"><path fill="${blue}" d="M0 26 12 0H22L10 26ZM15 26 27 0H37L25 26ZM30 26 42 0H52L40 26Z"/></g>
    ${text(109,62,'HEXAFRET',21,dark,770,.02)+text(497,62,'2026',18,dark,620,0,'text-anchor="end"')}
    ${line('M42 92H500','#bebfbc',1.4)}
    ${text(38,205,'Jira',100,dark,690,-.072)+line('M217 172H297M268 141 299 172 268 202',blue,10)+text(330,204,'GLPI',89,dark,695,-.078)}
    ${line('M42 240H500','#bebfbc',1.4)}
    ${text(44,280,'Migration du support',21,'#303341',610,-.02)+text(497,279,'IT',18,blue,800,.025,'text-anchor="end"')}
    <g transform="translate(590 42)">${barcode}</g>
  </g></g>
 </g>`
}
const commonMetal=lin('edge',['#4d515b','#fff','#666b75','#d7dde0','#1b1b20','#d2d7d9','#535661','#ebedec','#808590'],.38,1)+lin('rail',['#2c303a','#15171b','#68666a','#dfe1e6','#575b65','#282a32','#d3cfc5','#1f2229'],.16,.85)+lin('glass',['#ffffff21','#ffffff00','#ffffff00','#ffffff05','#ffffff16'],1,.45)
function mobile(screen,theme='mind'){
 const night=theme!=='mind'
 const body=rect(0,0,478,973,'#050813',80)
 return `
 ${shade(body,39,24,51,.46)+shade(body,14,10,19,.49)}
 ${rect(-6,204,12,76,url('rail'),5)+rect(-6,308,12,76,url('rail'),5)+rect(470,291,15,113,url('rail'),5)}
 ${rect(0,0,478,970,url('rail'),78)+rect(1,1,476,963,url('edge'),77)+rect(4,4,469,956,'#171a20',75)}
 ${rect(6,5,465,952,'#080810',74,'stroke="#737782" stroke-width="1.8"')}
 <g transform="translate(19 19)">
 <defs><clipPath id="mask-${theme}">${rect(0,0,439,923,'white',61)}</clipPath></defs>
 <g clip-path="url(#mask-${theme})">${screen}
 ${text(44,40,'9:41',18,'#fff',720)}
 <g transform="translate(316 25)">
 ${repeat(4,i=>rect(i*6,10-3*i,4,5+3*i,'#fff',1.1))}
 ${path('M29 5Q41-4 53 5L41 17Z','white')}
 ${rect(59,2,24,13,'none',3,'stroke="#ffffffb0" stroke-width="1.1"')+rect(61,4,19,9,'white',1)+rect(85,6,2.2,5,'#fff9',1)}
 </g>
 ${night?circ(219,31,10,'#000')+circ(219,31,5,'#151821')+circ(218,29,1.7,'#465966'):rect(155,12,127,37,'#05060a',20)+circ(260,30,7,'#0e111e')+circ(258,29,3.8,'#202947')+circ(259,29,1.8,'#55639d')}
 ${rect(0,0,439,923,url('glass'),60)}
 </g></g>`
}
function mind(){
 const navy='#193a59', sea='#2ec4a5',white='#ffffff',ink='#193854'
 const serif='font-family="Georgia,ui-serif,serif"'
 const moods=['Difficile','Bof','Ça va','Bien','Super'].map((m,i)=>{
   const mouth=['M-8 9Q0 0 8 9','M-7 6H7','M-7 4Q0 12 7 4','M-9 3Q0 17 9 3','M-10 2Q0 19 10 2'][i]
   return '<g transform="translate('+(24+80*i)+' 238)">'+rect(0,0,72,86,i===3?'white':'#ffffff21',17,i===3?'stroke="'+sea+'" stroke-width="2.7"':'')+'<g transform="translate(36 32)">'+circ(0,0,18,url('mood-face'))+circ(-6.3,-4.2,1.85,'#453019')+circ(6.3,-4.2,1.85,'#453019')+line(mouth,'#58341b',2.2)+'</g>'+text(36,70,m,12.6,i===3?navy:'white',650,-.025,'text-anchor="middle"')+'</g>'
 }).join('')
 const ui=`${rect(0,0,442,944,'#f3f6fa')}${rect(0,-95,439,454,url('mind-h'),33)}
 ${circ(401,23,130,'#50d3d415')}
 ${rect(26,79,141,42,'#ffffff28',14)}
 ${path('M45 95A7 7 0 0 1 57 93A7 7 0 0 1 69 98Q69 105 57 113Q44 105 45 95Z',sea)+line('M42 102H53L56 97 60 105 62 102H71',navy,1.55)}
 ${text(77,106,'MindCare',16.5,white,740,-.03)}
 ${rect(370,77,43,44,'#ffffff20',14)+line('M381 104Q384 102 384 96A8 8 0 0 1 400 96Q400 102 403 104ZM389 108Q392 111 395 108',white,2)}
 ${text(26,167,'Prends un instant pour toi',16,'#d4e5f4',500)}
 ${text(24,206,'Bonjour, Léa',35,white,700,-.04,serif)}
 ${moods}
 ${text(24,408,'Ta séance du jour',22,ink,740,-.03)}
 ${rect(24,432,391,217,url('teal'),27)}
 ${circ(366,478,77,'#ffffff19')+circ(306,625,52,'#ffffff22')}
 ${text(47,476,'RESPIRATION GUIDÉE  ·  5 MIN',13.5,white,700,.057)}
 ${text(47,521,'Cohérence cardiaque',29.5,white,700,-.034,serif)}
 ${rect(45,566,165,48,'#fff',29)}${text(87,596,'Commencer',16.5,navy,720)}
 ${path('M67 583 78 590 67 597Z',navy)}
 ${text(24,696,'Exercices',20,navy,735)}
 ${rect(24,721,187,115,'white',21)+rect(226,721,187,115,'white',21)}`
 return `<defs>${commonMetal}
 ${radial('mint',['#f1f8ed','#bedbd0','#99c3bb'],.2,.15,1.03)+lin('mind-h',['#1a3958','#245077'],.65,1)+lin('teal',['#2cbda9','#209f92'],.7,1)+radial('mood-face',['#fff29a','#ffc639','#ff9c26'],.32,.21,.78)}</defs>
 ${rect(0,0,1000,680,url('mint'))}
 <g opacity=".56" class="orb">${repeat(7,i=>circ(503,372,310+i*38,'none','stroke="#f6fff794" stroke-width="1.6"'))}</g>
 <g transform="translate(528 358) rotate(12) translate(-239 -307)"><g class="device">${mobile(ui)}</g></g>`
}
function grotte(){
 const hot='#ff7a45',white='#f6f7fa',gray='#9a9da7',pane='#1c2026',bold='font-stretch="condensed"'
 const weekly=repeat(7,i=>'<g transform="translate('+(25+57*i)+' 154)">'+rect(0,0,49,78,i===0?hot:pane,15)+text(24.5,27,'LMMJVSD'[i],15,i===0?'#110e0d':gray,700,0,'text-anchor="middle"')+text(24.5,56,i+9,20,i===0?'#110e0d':'white',670,-.02,'text-anchor="middle"')+'</g>')
 let ui=rect(0,0,439,940,'#101215')
 ui+=text(26,104,'LA GROTTE',21,white,790,.102,bold)+line('M362 96h47m-38-11v22m29-22v22m-35-18v14m41-14v14',hot,4)+weekly
 ui+=rect(24,260,391,254,pane,24)+text(50,302,'SÉANCE DU JOUR',14.3,gray,675,.12)
 ui+=text(45,375,'PUSH',68,hot,800,-.065,bold)+text(50,417,'Pectoraux, épaules, triceps',17.5,white,550)
 ui+=circ(353,333,32,hot)+path('M346 319 366 333 346 346Z','#131519')
 ui+=rect(53,455,328,5,'#3c3e45',3)+rect(53,455,134,5,hot,3)+text(53,488,'19 séries',15,gray,630)+text(330,488,'Maison',15,gray,620)
 ui+=text(27,566,'EXERCICES',16,gray,680,.08)
 ui+=rect(25,590,389,134,pane,21)+text(48,632,'Développé couché',22,white,690)+text(48,674,'Haltères',18,gray)
 ui+=rect(25,739,389,134,pane,21)
 let watch=circ(0,0,194,'#121315')+circ(0,0,188,url('edge'))+circ(0,0,183,'#25272b')+circ(0,0,168,'#07070a')
 watch+=circ(0,0,146,'none','stroke="#22252b" stroke-width="9"')+line('M0-146A146 146 0 1 1-142 33',hot,9)
 watch+=text(0,-54,'REPOS',20,hot,760,.153,'text-anchor="middle"')+text(0,22,'01:30',74,white,690,-.066,'text-anchor="middle"')
 watch+=rect(-61,48,122,52,'#202229',26)+text(0,83,'+30 s',24,white,650,0,'text-anchor="middle"')
 watch+=circ(0,0,175,url('glass'))
 const belt=rect(-112,-700,224,1420,'#18191d',54)+rect(-108,-700,216,1420,url('silicone'),33)+repeat(170,i=>rect(-103,i*8-680,206,2,'#0000001c',1))
 return `<defs>${commonMetal}${radial('orange',['#ffac72','#ff7a44','#f7581f','#e34914'],.2,.06,1.08)+lin('silicone',['#2d3237','#24252a','#0d0e10','#22242a','#0f1014'],1,0)}</defs>
 ${rect(0,0,1000,680,url('orange'))}
 <g transform="translate(793 316) rotate(15) scale(.93)"><g class="watch">
 ${shade(rect(-102,-585,224,1280,'#4e170c'),23,28,2,.61)+belt}
 ${rect(160,-99,36,64,url('rail'),12)+rect(163,24,40,67,url('rail'),12)}
 ${shade(circ(0,0,199,'#1e0604'),23,22,12,.57)+watch}</g></g>
 <g transform="translate(316 403) rotate(-13) translate(-239 -341)"><g class="device">${mobile(ui,'sports')}</g></g>`
}
function inventory(){
 const blue='#2840f3',white='#fcfcff',dark='#101117',grid='#d4dae4'
 const paper=rect(0,0,957,701,'#fff')
 const cols=[26,349,520,662,848,954]
 const rows=repeat(7,i=>line('M0 '+(321+54*i)+'H958',grid,1.42))
 const files=repeat(18,i=>{
   const dx=i*29
   return '<g transform="translate('+(53+dx)+' 510)">'+rect(0,0,121,160,'#cdd3e4',7)+rect(1,1,118,156,i===17?blue:'#fafbfe',6)+rect(13,17,28,25,i===17?'#ffffffdd':'#b9c1d9',4)+repeat(6,z=>rect(15,z*13+62,z===5?38:81,5,i===17?'#ffffff94':'#b9c1d9',3))+'</g>'
 })
 let screen=paper+rect(0,0,957,48,'#ecedf2')
 screen+=text(38,33,'9:41',16,dark,680)+text(853,33,'100 %',15,dark,680)+rect(908,18,22,13,dark,3)
 screen+=text(45,137,'Parc de tablettes',42,dark,700,-.043)+rect(731,84,169,61,blue,32)+text(815,123,'Inventaire',20,white,620,-.03,'text-anchor="middle"')
 screen+=line('M46 180H907',grid,1.8)
 screen+=text(39,350,'18',171,dark,610,-.084)+line('M280 286H377M327 239 377 286 327 332',blue,10)+text(452,350,'01',171,blue,625,-.081)
 screen+=text(49,407,'fichiers sources',26,'#56585b',600,-.034)+text(465,407,'tableau de suivi',26,'#56585b',600,-.034)+line('M46 456H907',grid,1.8)
 screen+=files+line('M706 545H874 M706 577H872 M706 609H833',grid,9)
 const shell=rect(0,0,1038,782,'#000212',59)
 const tab=shade(shell,39,54,49,.55)+shade(shell,8,7,10,.63)+rect(0,2,1037,786,url('rail'),58)+rect(0,0,1038,782,url('edge'),59)+rect(5,4,1027,773,'#090a0d',56,'stroke="#777b83" stroke-width="2"')+circ(520,25,6.8,'#171c34')+circ(522,24,2.4,'#405691')+
 '<clipPath id="screen"><rect x="41" y="41" width="957" height="701" rx="26"/></clipPath><g clip-path="url(#screen)"><g transform="translate(41 41)">'+screen+'</g></g>'+rect(8,9,1018,761,url('glass'),54)
 return `<defs>${commonMetal}${radial('stone',['#f0eeea','#dededa','#bdbebc'],.25,.25,1.12)}</defs>
 ${rect(0,0,1000,680,url('stone'))}
 <g transform="translate(107 170) rotate(-10) scale(.94)"><g class="device">${tab}</g></g>`
}
function ecology(){
 const mods=lin('leaf-skin',['#a8c987','#749957','#34492f'],.67,1)+lin('leaf-dark',['#c7e991','#3b6a33','#173e2c'],.42,.88)+lin('leaf-a',['#c2ffac','#489958','#11463b'],1,.4)+lin('leaf-b',['#92d28b','#367e55','#144137'],1,.44)
 const leaf=(light,dark)=>{
   const at=(i,t)=>{
     const x=.0001+i/24*.9998,s=Math.sin(Math.PI*x),u=x*710
     if(!t)return [u,Math.sin(2.4*x)*-19+2].join(' ')
     return [u-75*s,(Math.sin(2.4*x)*-19+2)+t*Math.pow(s,.87)*(175+Math.sin(x*5)*11)].join(' ')
   }
   const shape=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]
   const edge='M'+shape.map(i=>at(i,1)).join('L')+'L'+shape.slice().reverse().map(i=>at(i,-1)).join('L')+'Z'
   return shade(path(edge,'#192825'),23,-19,44,.39)+shade(path(edge,'#0e4425'),8,-4,12,.21)+path(edge,url(dark))+
    [-1,1].map(side=>repeat(24,i=>{
      const d='M'+at(i,0)+'L'+at(i,side)+'L'+at(i+1,side)+'L'+at(i+1,0)+'Z'
      return path(d,url(side===1?dark:light),'stroke="'+url(side===1?dark:light)+'" stroke-width=".7"')
       +path(d,(i+(side===1?1:0))%2?'#ffffff':'#031f19','opacity="'+(i%2?.13:.245)+'"')
       +line('M'+at(i,0)+'L'+at(i,side),i%2?'#d3ffb980':'#11281666',1.45)
    })).join('')+line('M-42 6Q300 -13 710 -13','#e5ffc9',3.3)
 }
 return `<defs>${mods}${radial('sage',['#f1f3df','#d4e4cd','#b2c8a9'],.16,.33,1.1)}</defs>${rect(0,0,1000,680,url('sage'))}
 <g transform="translate(285 507) rotate(-8) scale(.8 .78)">${leaf('leaf-skin','leaf-dark')}</g>
 <g transform="translate(145 493) rotate(-34) scale(1.02)">${leaf('leaf-a','leaf-b')}</g>`
}
function billing(){
 const charcoal='#142238',white='#eaf2ff'
 let teeth='M0 0H454V648'
 for(let i=0;i<24;i++)teeth+='l-9.458 -11 -9.458 11'
 teeth+='Z'
 const receipt=path(teeth,'#102843')
 let entries=repeat(3,i=>'<g transform="translate(40 '+(260+72*i)+')">'+rect(0,-14,294-i*11,12,'#adb8c8',3)+circ(364,-4,12,'#17355b')+line('M358-4l4 4 8-9',white,2.1)+line('M0 28H374','#b9bec5',1.45)+'</g>')
 let chip=rect(0,0,152,146,url('gold'),21,'stroke="#a57939" stroke-width="2"')+line('M0 44H46L66 59H91L108 38V0M41 0V34L65 51H90L90 0M0 103H39Q47 103 47 93V44M152 43H108V90H153M109 90V146M152 110H126V146M0 83H47M65 146V116L89 93V59','#8f6834',2.45)
 return `<defs>${radial('slate',['#8ca5c5','#5f7c9f','#335574'],.15,.06,1.05)+lin('paper',['#dee2ea','#fff','#fefefc','#e4e6ed'],.28,1)+lin('gold',['#cba54e','#ffe7a4','#c7a049','#fff2bc','#e6b959'],.74,.65)+lin('sim',['#24334b','#0e1931','#0d1729'],.72,1)}</defs>
 ${rect(0,0,1000,680,url('slate'))}
 <g transform="translate(356 11) rotate(12) scale(.927)"><g class="back-page">
 ${shade(receipt,39,13,17,.6)+shade(receipt,8,2,8,.35)+path(teeth,url('paper'))}
 ${text(38,77,'Flotte mobile',43,charcoal,745,-.047)}${text(40,128,'Suivi de facturation',26,charcoal,590,-.03)}
 ${line('M40 190H414',charcoal,2.35,'stroke-dasharray="6 8"')}${entries}
 <g transform="translate(39 522)">${repeat(118,i=>rect(3.2*i,0,1+((i*46)%21)*.084,48,charcoal))}</g>
 </g></g>
 <g transform="translate(132 255) rotate(-16)"><g class="face-page">
 ${shade(rect(0,0,276,360,'#0a1c2f',35),23,6,30,.59)}
 ${path('M39 0H206L274 68V314Q274 360 234 360H39Q0 360 0 319V45Q0 0 39 0Z',url('sim'),'stroke="#465569" stroke-width="3"')}
 ${repeat(4,i=>rect(41+i*18,91-(i+1)*11,11,(i+1)*11,white,2))}
 ${text(40,151,'SIM',33,white,710,.025)}
 <g transform="translate(61 184)">${chip}</g>
 </g></g>`
}
function glasses(){
 const lens='M64 223Q196 187 371 216C409 222 416 254 405 314L393 394Q378 462 307 469L171 467Q91 462 80 392Z'
 const left=path(lens,url('viewglass'),'stroke="#0b0c0e" stroke-width="26"')+line('M76 217Q234 182 376 213Q414 228 412 266','#c5c6cf',2)+line('M88 406Q104 470 181 471H300','#829598',2.4)
 const profile='M847 234Q785 109 616 72Q589 65 583 82L582 102Q641 109 676 129L810 256Z'
 return `<defs>${commonMetal}${radial('nightfd',['#46504e','#202824','#121714'],.33,.16,1.25)+lin('viewglass',['#070e10','#26423a','#101d20','#070d0c'],.69,.75)+lin('ring',['#131616','#96a1a1','#141917','#4a4b4d','#aeb6b0','#141414'],.88,.12)}</defs>
 ${rect(0,0,1000,680,url('nightfd'))}
 <g transform="translate(8 2) rotate(-9 500 350)">
 ${shade(rect(63,330,858,130,'#000',69),39,12,56,.79)}
 ${path(profile,url('rail'))+path(profile,url('rail'),'transform="translate(965 0) scale(-1 1)"')}
 ${left}<g transform="translate(965 0) scale(-1 1)">${left}</g>
 ${line('M60 224Q252 185 405 216Q440 223 483 224Q520 224 560 216Q721 187 904 224','#080c0f',46)}
 ${line('M54 208Q232 165 398 197Q471 210 573 196Q731 170 902 203','#babfb9',3)}
 ${line('M409 287Q483 243 555 287','#0b0c0d',19)}
 ${line('M123 303V273H155M354 359V389H323','#92efba',2)}
 ${text(150,326,'REPOS',17,'#90efac',620,.18)+text(146,375,'01 : 30',43,'#a9ffbf',615,.015)}
 ${path('M612 228 783 215 675 446H615Z','#f1fffe0c')}
 </g>
 <g transform="translate(739 503) rotate(-18)"><g class="device">
 ${shade(circ(0,0,115,'#000'),14,13,29,.63)}
 ${circ(0,13,112,'none','stroke="#171a19" stroke-width="48"')+circ(0,0,112,'none','stroke="url(#ring)" stroke-width="43"')+circ(0,1,108,'none','stroke="#191e1e" stroke-width="22"')+line('M-82-70A108 108 0 0 1-28-104','#8eefa4',4)}
 </g></g>`
}
function nocturne(){
 const dots={
  N:['10001','11001','11001','10101','10011','10011','10001'],
  O:['01110','11011','10001','10001','10001','11011','01110'],
  X:['10001','10001','01010','00100','01010','10001','10001'],
  '&':['01100','10010','10100','01001','10110','10010','01101'],
  P:['11110','10001','10001','11110','10000','10000','10000'],
  I:['111','010','010','010','010','010','111'],
  C:['01111','11000','10000','10000','10000','11000','01111']
 }
 let startX=100,word=''
 for(const s of 'NOX&PICO'){
  const glyph=dots[s]
  word+='<g transform="translate('+startX+' 272)">'+glyph.map((row,k)=>[...row].map((v,j)=>v==='1'?rect(j*17,k*17,17.4,17.4,s==='&'?'#ff8e58':'#ffeeca'):'').join('')).join('')+'</g>'
  startX+=17.3*(glyph[0].length+1)+(s==='&'?16:0)
 }
 function canopy(x,y,r,color){
    return '<g transform="translate('+x+' '+y+') scale('+r+')">'+path('M0 0H2V3H4V5H6V8H4V10H8V13H10V15H7V17H11V20H13V23H9V25H15V29H18V32H3V49H-1V32H-16V29H-13V25H-7V23H-11V20H-9V17H-5V15H-8V13H-6V10H-2V8H-4V5H-2V3H0Z',color)+'</g>'
 }
 const scene=(h,t,a,b,c)=>repeat(103,i=>{let y=h+Math.round((a*Math.cos(i*.04+3.1)+b*Math.sin(i*.235))*1.2)*6;return rect(i*10,y,10.2,740-y,c)})
 return `<g shape-rendering="crispEdges"><defs>${lin('sunset',['#171530','#38315e','#795190','#f68874','#ffb96a','#ffce84'])}</defs>
 ${rect(0,0,1000,680,url('sunset'))}
 ${repeat(90,i=>rect(((i*43)**2+15)%998,8+(i*43)%316,i%4?3:6,i%4?3:6,i%4?'#d7c3ec':'#fff4e6'))}
 ${repeat(24,i=>rect(812-6*Math.round(Math.sqrt(144-(i-12)**2)),56+i*6,12*Math.round(Math.sqrt(144-(i-12)**2)),6.1,'#ffecab'))}
 ${repeat(22,i=>rect(i*43-32,447-i*9,8,7,'#ffd7bc','0','opacity=".63"'))}
 ${repeat(8,i=>rect(i*191-133,198+(i*53)%65,114,10,'#edacc956'))}
 ${scene(489,10,5,0,'#84557a')}${scene(526,11,5,0,'#53385d')}
 ${repeat(37,i=>canopy(i*32,482+(i*637)%83,2.4+i%2,'#282344'))}
 ${scene(583,4,2,0,'#191a32')}
 ${canopy(56,307,7.3,'#151430')+canopy(917,395,6,'#151430')+canopy(999,271,8,'#151430')+canopy(158,426,5.1,'#151430')}
 ${path('M0 590H110V570H200V587H298V611H460V640H520V625H591V594H679V581H842V546H1000V680H0Z','#10122a')}
 <g transform="translate(0 11)" fill="#131528" stroke="#131528" stroke-width="9">${word}</g>${word}</g>`
}
function food(){
 const ink='#ad301e',white='#ffedcb'
 const waves=repeat(3,j=>repeat(19,i=>(i+j)%2===0?rect(3+i*24,384+j*24,24.3,24.3,ink):''))
 return `<defs>
 ${lin('tomato',['#ed6e3f','#dc4226','#a02112'],.35,.86)+lin('cream',['#fff5d5','#ffebc1','#f5d399'],.4,1)+lin('kraft',['#ad7e55','#c49869','#9f6b41'],1,0)}
 </defs>${rect(0,0,1000,680,url('tomato'))}
 <g transform="translate(226 45) rotate(5 242 295)">
 ${shade(rect(0,160,526,414,'#510b03'),39,24,52,.59)}
 ${line('M60 160V67C60-36 235-41 235 74V144','#74391d',22)+line('M60 160V67C60-36 235-41 235 74V144','#d5aa75',15)}
 ${line('M141 169V84C141-12 312-22 312 84V161','#91512f',22)+line('M141 169V84C141-12 312-22 312 84V161','#e0b778',16)}
 ${path('M456 121 559 92V513L456 555Z',url('kraft'))+path('M459 121 559 92L503 121 457 535Z','#7e462271')}
 ${path('M3 121 456 121V555H3Z',url('cream'))}
 ${line('M3 133H456','#d4b989',2)}
 ${text(227,340,'O’Meals',102,ink,740,-.076,'text-anchor="middle" font-family="Georgia,ui-serif,serif" font-style="italic"')}${waves}
 ${path('M180 228Q182 189 225 189Q270 189 272 228Z',ink)}
 ${rect(174,235,105,9,ink,3)+rect(181,251,91,9,ink,3)}
 ${circ(210,209,3.8,white)+circ(228,202,3.6,white)+circ(244,214,3,white)}
 ${path('M3 530 64 520H403L459 539V555H3Z','#96612811')}
 </g>`
}
const views={glpi:transfer,mindcare:mind,grotte,tablettes:inventory,numresp:ecology,facturation:billing,noxpico:nocturne,rayneo:glasses,omeals:food}
// Une seule définition vectorielle par projet, partagée entre sélection, index et fiche.
export function artwork(){
  const graphics=Object.keys(views).map(id=>{
    const ref='km-'+id+'-'
    const content=('<defs>'+shadowFx+'</defs>'+views[id]())
      .replaceAll('id="','id="'+ref).replaceAll('url(#','url(#'+ref)
      .replace(/class="(face-page|back-page|orb|device|watch)"/g,(match,layer)=>match+' style="transform-box:fill-box;transform-origin:center;transform:var(--km-'+layer+',none);transition:transform .95s cubic-bezier(.16,.88,.25,1)"')
    return '<g id="art-'+id+'">'+content+'</g>'
  })
  return '<svg aria-hidden="true" focusable="false" style="position:absolute;top:0;width:0;height:0;pointer-events:none" xmlns="http://www.w3.org/2000/svg"><defs>'+graphics.join('')+'</defs></svg>'
}
export function cover(id){
 return '<div class="cover cover-'+id+'" aria-hidden="true"><svg width="1000" height="680" viewBox="0 0 1000 680" xmlns="http://www.w3.org/2000/svg" focusable="false"><use href="#art-'+id+'"/></svg></div>'
}
