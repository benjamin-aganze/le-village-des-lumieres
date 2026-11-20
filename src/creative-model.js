(function(root){
'use strict';
// Shared, closed vocabulary. Free text and photos never enter the remote context.
const choices=Object.freeze({intention:['legacy','comfort','wonder','sharing'],winter:['legacy','gentle','sparkling'],alba:['legacy','star','globe','lantern'],theme:['warm','aurora','golden'],tone:['warm','poetic','joyful','funny'],gift:['lantern','globe','star'],style:['window','tree','river','newyear'],collection:['winter','newyear'],relationship:['general','mother','father','friend','family'],occasion:['winter','newyear','birthday','thanks']});
const pick=(key,value,fallback)=>choices[key].includes(value)?value:fallback;
function validate(c){
 if(!c||typeof c!=='object'||Array.isArray(c))throw Error('INVALID_CONTEXT');
 const keys=['version','progress',...Object.keys(choices)];
 if(Object.keys(c).length!==keys.length||Object.keys(c).some(k=>!keys.includes(k))||c.version!==1||!Number.isInteger(c.progress)||c.progress<0||c.progress>4)throw Error('INVALID_CONTEXT');
 for(const [key,values] of Object.entries(choices))if(!values.includes(c[key]))throw Error('INVALID_CONTEXT');
 return Object.freeze({...c});
}
function context(state={},draft={},preferences={}){
 const c=state.choices||{},request=String(preferences.request||'').slice(0,160).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const inferred=/\b(mere|maman)\b/.test(request)?'mother':/\b(pere|papa)\b/.test(request)?'father':/\b(amie?|ami[es]+)\b/.test(request)?'friend':/\bfamille\b/.test(request)?'family':'general';
 const occasion=/anniversaire/.test(request)?'birthday':/remerci|merci/.test(request)?'thanks':draft.collection==='newyear'?'newyear':'winter';
 return validate({version:1,progress:['wishes','snow','gifts','tree'].filter(k=>state.chapters?.[k]===true).length,intention:pick('intention',c.intention,'legacy'),winter:pick('winter',c.winterMethod,'legacy'),alba:['star','globe','lantern'][c.giftChoice]||'legacy',theme:pick('theme',state.theme,'warm'),tone:pick('tone',draft.tone,'warm'),gift:pick('gift',draft.gift,'lantern'),style:pick('style',draft.style,'window'),collection:pick('collection',draft.collection,'winter'),relationship:pick('relationship',preferences.relationship==='general'?inferred:preferences.relationship,inferred),occasion:pick('occasion',preferences.occasion==='auto'?occasion:preferences.occasion,occasion)});
}
function compose(raw,index=0){
 const c=validate(raw),n=((Math.trunc(index)||0)%36+36)%36,a=n%4,b=Math.floor(n/4)%3,d=Math.floor(n/12)%3;
 const opening={winter:['Une pensée de lumière traverse cette nuit d’hiver.','Depuis le village, une douce pensée vient à toi.','Voici un peu de chaleur à garder près de toi.','Une fenêtre reste allumée pour nos retrouvailles.'],newyear:['Bonne année 2027 ! Que nos chemins se retrouvent.','Bonne année 2027 ! Une nouvelle page s’éclaire.','Bonne année 2027 ! À nos petits et grands bonheurs.','Bonne année 2027 ! Gardons une place aux possibles.'],birthday:['Joyeux anniversaire ! Cette lumière est pour toi.','Pour ton anniversaire, une pensée toute particulière.','Une nouvelle bougie, mille occasions de sourire.','Aujourd’hui, le village garde une lumière pour ta fête.'],thanks:['Merci pour ces gestes qui changent les jours.','Une lumière pour te dire merci, simplement.','Ta présence rend les petites choses plus belles.','Pour tout ce que tu donnes, voici un peu de lumière.']}[c.occasion][a];
 const relation={general:'',mother:['Maman, ta tendresse éclaire tant de souvenirs.','Pour toi, maman, qui sais rendre les jours plus doux.','Maman, je garde au chaud nos moments partagés.'][b],father:['Papa, merci pour les chemins parcourus ensemble.','Pour toi, papa, et nos prochains moments partagés.','Papa, cette pensée garde la chaleur de nos souvenirs.'][b],friend:['Notre amitié réchauffe les jours les plus froids.','À nos conversations et aux aventures à venir.','Je garde une place pour nos prochaines retrouvailles.'][b],family:['Nos souvenirs de famille brillent dans cette lumière.','Que nos retrouvailles gardent leur chaleur familière.','Une pensée pour les liens qui nous rassemblent.'][b]}[c.relationship];
 const intention={legacy:'Une pensée rejoint les lumières du village.',comfort:['Mira garde une lumière de réconfort pour toi.','Avec Mira, chaque fenêtre devient un refuge.','Le souhait confié à Mira garde sa chaleur.'][b],wonder:['Mira laisse une fenêtre ouverte aux rêves.','Avec Mira, gardons notre regard curieux.','Le souhait de Mira invite à l’émerveillement.'][b],sharing:['Mira fait voyager la lumière de main en main.','Avec Mira, chaque pensée devient un geste de partage.','Le souhait confié à Mira rapproche nos maisons.'][b]}[c.intention];
 const winter={legacy:'Le chemin du village reste ouvert.',gentle:['Éloi borde le chemin d’une neige douce.','La neige douce d’Éloi garde nos pas au chaud.','Éloi dépose une neige légère sur nos souvenirs.'][d],sparkling:['Les flocons d’Éloi scintillent sur le chemin.','Éloi dessine des flocons qui invitent à lever les yeux.','Un scintillement d’Éloi accompagne cette pensée.'][d]}[c.winter];
 const alba={legacy:'Alba garde une place pour ton cadeau.',star:'Alba veille sur les rêves avec son étoile.',globe:'Alba garde la trace de nos rencontres dans le givre.',lantern:'Alba éclaire les nouveaux départs de sa lanterne.'}[c.alba];
 const endings={warm:['Avec toute ma tendresse.','Que cette lumière accompagne tes jours.','À nos prochains moments de douceur.'],poetic:['Que la nuit dépose un soleil au creux de tes mains.','Les étoiles cousent un chemin entre nos fenêtres.','Un flocon emporte ma pensée jusqu’à toi.'],joyful:['À nous les sourires et les belles surprises !','Que les beaux jours commencent par un sourire !','Des rires et des retrouvailles pour les jours à venir !'],funny:['Même les chaussettes dépareillées ont droit à leur étoile !','Que tes chaussettes retrouvent leur jumelle avant le printemps !','Plein de bonheur, même en chaussettes sur le parquet froid !']}[c.tone][d];
 const names={lantern:['La lanterne des présences','La lanterne du réconfort','La lanterne des retrouvailles'],globe:['La boule des souvenirs','La boule des rencontres','La boule des petits bonheurs'],star:['L’étoile des possibles','L’étoile des liens','L’étoile des beaux jours']};
 const plural=text=>c.relationship==='family'?text.replace(/\btoi\b/g,'vous').replace(/\btes\b/g,'vos').replace(/\bta\b/g,'votre').replace(/\bton\b/g,'votre').replace(/\bte\b/g,'vous').replace('qui éclaires','qui éclairez'):text;
 return {message:plural([opening,relation,intention,winter,alba,endings].filter(Boolean).join('\n\n')),salutation:plural(['Pour toi,','Une pensée pour toi,','À toi qui éclaires mes jours,','À ta fenêtre,'][a]),signature:['Avec toute ma lumière','Sous les étoiles, avec tendresse','À nos prochains instants ensemble'][d],giftName:names[c.gift][b],dedication:['Un souvenir à garder au chaud','Une lumière née de notre village','Un petit éclat pour les jours à venir'][d],gift:c.gift,style:c.style};
}
function instructions(raw,kind='card'){
 const c=validate(raw);if(!['card','gift','image','text'].includes(kind))throw Error('INVALID_KIND');
 const bible='A single credible Alpine winter village, cinematic photographic realism, weathered timber, wet stone, textured snow, warm tungsten windows against restrained midnight blue. No cartoon, no generic fantasy, no lettering, no names, no logos, no people. This is a card illustration, never a replacement for the interactive panorama.';
 const task={card:'Editorial greeting-card photographic plate, generous clean space for Canvas text overlay.',gift:'Intimate photographic still life of one symbolic gift; physically credible glass, metal or paper.',image:'Quiet cinematic village detail with natural depth of field.',text:'Write a short French greeting in plain text, no markup, no claims of completing a mission.'}[kind];
 return {system:kind==='text'?'You write authored French greetings for Mira, Éloi and Alba. Use only supplied categories. Do not ask questions or act as a chatbot.':bible,user:task+' Context: '+JSON.stringify(c)};
}
// No arbitrary SVG/HTML/URL is accepted as generated art.
function imageData(value){
 if(typeof value!=='string'||value.length>2800000||!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(value))throw Error('INVALID_IMAGE');
 const [header,data]=value.split(','),bytes=Uint8Array.from(atob(data),x=>x.charCodeAt(0));
 if(bytes.length>2000000)throw Error('INVALID_IMAGE');
 let width=0,height=0;
 if(header.includes('png')&&bytes.length>=24&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71){const v=new DataView(bytes.buffer);width=v.getUint32(16);height=v.getUint32(20);}
 else if(header.includes('jpeg')&&bytes[0]===255&&bytes[1]===216){let i=2;while(i+9<bytes.length){if(bytes[i++]!==255)continue;const marker=bytes[i++];if(marker===218||marker===217)break;const size=bytes[i]*256+bytes[i+1];if(size<2)break;if([192,193,194].includes(marker)){height=bytes[i+3]*256+bytes[i+4];width=bytes[i+5]*256+bytes[i+6];break;}i+=size;}}
 if(!width||!height||width>2048||height>2048||width*height>4194304)throw Error('INVALID_IMAGE');
 return {width,height,bytes};
}
const api=Object.freeze({choices,validate,context,compose,instructions,imageData});root.VillageCreativeModel=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
