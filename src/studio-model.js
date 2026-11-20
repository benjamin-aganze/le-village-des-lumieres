(function(root){
'use strict';
const KEY='village-des-lumieres-studio-v1';
const limits={recipient:80,salutation:80,message:600,signature:80,giftName:60,dedication:100};
function normalize(raw={}){if(!raw||typeof raw!=='object')raw={};const d={version:1};for(const [k,n] of Object.entries(limits))d[k]=typeof raw[k]==='string'?raw[k].slice(0,n):'';d.tone=['warm','poetic','joyful','funny'].includes(raw.tone)?raw.tone:'warm';d.style=['window','tree','river','newyear'].includes(raw.style)?raw.style:'window';d.collection=raw.collection==='newyear'?'newyear':'winter';d.gift=['lantern','globe','star'].includes(raw.gift)?raw.gift:'lantern';return d;}
function suggest(state,tone='warm',collection='winter',variant=0){
 const c=state.choices||{};
 const intent={comfort:'Que cette lumière te réchauffe, même dans les jours les plus froids.',wonder:'Que chaque fenêtre ouvre une place aux rêves et aux découvertes.',sharing:'Que cette lumière voyage de main en main et nous rapproche.'}[c.intention]||'Que cette lumière accompagne les personnes qui te sont chères.';
 const winter={gentle:'Une neige douce garde le chemin de nos retrouvailles.',sparkling:'Les flocons scintillants dessinent mille chemins possibles.'}[c.winterMethod]||'L’hiver nous invite à prendre soin des petits instants.';
 const gifts=['Une étoile veille sur tes rêves.','Une boule à neige garde nos rencontres.','Une lanterne éclaire les nouveaux départs.'];
 const theme={warm:'De nos fenêtres à la tienne, un peu de chaleur.',aurora:'Sous le ciel boréal, nos pensées se rejoignent.',golden:'Une lueur champagne pour les beaux commencements.'}[state.theme]||'';
 const ending={warm:'Je t’envoie toute ma tendresse.',poetic:'Que la nuit dépose un soleil au creux de tes mains.',joyful:'À nous les sourires, les fêtes et les belles surprises !',funny:'Même les chaussettes dépareillées méritent leur moment de gloire !'}[tone]||'';
 const v=((variant%3)+3)%3;
 const intros=['','Une pensée traverse la nuit pour te rejoindre.','À ta fenêtre, je dépose un peu de notre lumière.'];
 const closings={warm:['', 'Que les petits bonheurs trouvent le chemin de ta porte.','Je garde une place pour nos prochaines retrouvailles.'],poetic:['','Que les étoiles cousent un chemin entre nos maisons.','Un flocon emporte ma pensée jusqu’à toi.'],joyful:['','Que les rires illuminent nos prochaines aventures !','Des sourires et mille occasions de nous retrouver !'],funny:['','Que tes chaussettes retrouvent leur jumelle avant le printemps !','Plein de bonheur, même en chaussettes sur le parquet froid !']};
 return normalize({tone,collection,message:[collection==='newyear'?'Bonne année 2027 !':'',intros[v],intent,winter,gifts[c.giftChoice]||'Un cadeau de lumière pour toi.',theme,v?(closings[tone]||closings.warm)[v]:ending].filter(Boolean).join('\n\n'),salutation:['Pour toi,','À toi qui éclaires mes jours,','Une pensée pour toi,'][v],signature:['Avec toute ma lumière','Avec tendresse, sous les étoiles','À nos prochains instants ensemble'][v],gift:['star','globe','lantern'][c.giftChoice]||'lantern',giftName:['L’étoile des possibles','La boule des rencontres','La lanterne des départs'][c.giftChoice]||'Une lumière pour toi',dedication:'Un souvenir du Village des Lumières',style:collection==='newyear'?'newyear':({warm:'window',aurora:'river',golden:'tree'}[state.theme]||'window')});
}
function text(d){return [d.recipient&&'À '+d.recipient,d.salutation,d.message,d.signature,d.giftName,d.dedication].filter(Boolean).join('\n\n');}
function photoDimensions(b){
 if(b.length>=24&&b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71){const v=new DataView(b.buffer,b.byteOffset,b.byteLength);return[v.getUint32(16),v.getUint32(20)];}
 if(b[0]===255&&b[1]===216){let i=2;while(i+9<b.length){if(b[i++]!==255)continue;const m=b[i++];if(m===0xd9||m===0xda)break;const size=b[i]*256+b[i+1];if(size<2)break;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(m))return[b[i+5]*256+b[i+6],b[i+3]*256+b[i+4]];i+=size;}}
 if(b.length>=30&&String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'){
 const kind=String.fromCharCode(...b.slice(12,16));if(kind==='VP8X')return[1+b[24]+b[25]*256+b[26]*65536,1+b[27]+b[28]*256+b[29]*65536];
 if(kind==='VP8L'&&b[20]===47)return[1+b[21]+((b[22]&63)<<8),1+(b[22]>>6)+(b[23]<<2)+((b[24]&15)<<10)];
 if(kind==='VP8 '&&b[23]===157&&b[24]===1&&b[25]===42)return[(b[26]+b[27]*256)&16383,(b[28]+b[29]*256)&16383];
 }
 throw Error('Choisis une véritable photo JPEG, PNG ou WebP.');
}
function validatePhoto(bytes){if(bytes.length>8*1024*1024)throw Error('La photo dépasse 8 Mo.');const [w,h]=photoDimensions(bytes);if(!w||!h||w>6000||h>6000||w*h>24000000)throw Error('Photo trop grande : 6000 px par côté et 24 mégapixels maximum.');return[w,h];}
const api={KEY,limits,normalize,suggest,text,validatePhoto};if(typeof module!=='undefined')module.exports=api;else root.StudioModel=api;
})(globalThis);
