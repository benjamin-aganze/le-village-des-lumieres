(function(root) {
'use strict';
// Authored local dialogue; no request or generated conversation at runtime.
const intentions={
 comfort:{label:'Apporter du réconfort',reaction:'Mira : « Je glisse ton souhait dans une enveloppe chaude. Éloi saura en faire une neige accueillante. »',snow:'Mira m’a confié ton envie de réconfort. Nous allons déposer la neige sans couvrir les traces de ceux qui rentrent.',finale:'Tu as choisi le réconfort : les fenêtres resteront un repère pour les retours tardifs.'},
 wonder:{label:'Semer l’émerveillement',reaction:'Mira : « Une enveloppe pour les yeux curieux. À l’Atelier, Éloi lui donnera du relief. »',snow:'Mira m’a parlé de ton envie d’émerveillement. Cherchons des flocons qui donnent envie de lever les yeux.',finale:'Tu as choisi l’émerveillement : chaque fenêtre invite à regarder un peu plus loin.'},
 sharing:{label:'Faire circuler le partage',reaction:'Mira : « Je laisse l’enveloppe ouverte. Éloi pourra prolonger ton geste jusqu’au prochain chalet. »',snow:'Mira m’a transmis ton envie de partage. Réparons la machine pour que chaque maison reçoive sa part de neige.',finale:'Tu as choisi le partage : la lumière passe désormais d’une maison à l’autre.'}
};
const methods={
 gentle:{label:'Déposer une neige douce',reaction:'Éloi : « Je règle les rouages au ralenti. Cinq flocons suffiront pour border le chemin du Chalet. »',gifts:'Éloi a bordé le chemin d’une neige douce.',finale:'Avec Éloi, tu as réparé la machine en choisissant une neige douce.'},
 sparkling:{label:'Dessiner des flocons scintillants',reaction:'Éloi : « Je tourne les lentilles vers la place. Rapporte cinq flocons : leurs facettes guideront Alba. »',gifts:'Éloi a dessiné des flocons scintillants pour guider les pas.',finale:'Avec Éloi, tu as réparé la machine en choisissant des flocons scintillants.'}
};
const giftReactions=[
 'Alba : « L’étoile gardera une place pour les rêves encore fragiles. Porte son éclat au Sapin. »',
 'Alba : « Ce givre gardera la trace des rencontres. Le Sapin attend ta dernière lumière. »',
 'Alba : « Ce ruban doré marque un commencement. Confie maintenant tes trois éclats au Sapin. »'
];
function snowEntry(s){return intentions[s.choices.intention]?.snow||'La Poste a retrouvé sa lumière. Ton souhait a permis de remettre les rouages en route. Retrouvons maintenant cinq flocons.';}
function giftEntry(s){
 const intent={comfort:'Mira m’a dit que tu voulais réconforter.',wonder:'Mira m’a parlé de ta curiosité.',sharing:'Mira m’a confié ton envie de partager.'}[s.choices.intention]||'La Poste a gardé ton souhait.';
 return intent+' '+(methods[s.choices.winterMethod]?.gifts||'Éloi a réparé la machine à neige.')+' À mon tour de te confier une lumière.';
}
const themes={
 warm:{label:'Noël chaleureux',welcome:'Une fenêtre allumée, un chemin vers les autres.'},
 aurora:{label:'Aurore boréale',welcome:'Sous l’aurore, chaque geste laisse une trace.'},
 golden:{label:'Réveillon doré',welcome:'Une nuit pour préparer ce qui commence.'}
};
// Derived from stable codes, never stored as competing progression flags.
function finale(s) {
 const gift=s.choices.giftChoice;
 const endings=[
  {title:'Des rêves ont trouvé leur place.',accent:'#f4d79a',gift:'Tu as confié au Sapin le cadeau étoilé : une place reste ouverte aux rêves qui grandissent.'},
  {title:'Des rencontres éclairent la nuit.',accent:'#aee9ef',gift:'Tu as confié au Sapin le cadeau givré : les rencontres laissent une trace dans la lumière.'},
  {title:'Une année s’ouvre en lumière.',accent:'#ffbc73',gift:'Tu as confié au Sapin le cadeau doré : les trois maisons accueillent ensemble ce qui commence.'}
 ];
 const ending=endings[gift]||{title:'Le village retrouve ses lumières.',accent:'#f4d79a',gift:'Le Chalet a retrouvé sa lumière. Ton éclat rejoint ceux de la Poste et de l’Atelier.'};
 return {...ending,
  intention:intentions[s.choices.intention]?.finale||'À la Poste, tu as confié un souhait à la nuit. Mira en garde la lumière.',
  winter:methods[s.choices.winterMethod]?.finale||'À l’Atelier, tes cinq flocons ont rendu son souffle à la machine.',
  codes:{intention:s.choices.intention,winterMethod:s.choices.winterMethod,giftChoice:gift}
 };
}
function alternative(s,index=0){
 const endings=[
 'Mira garde le souhait, Éloi veille sur le chemin et Alba confie sa lumière à la place.',
 'De la Poste au Chalet, trois gestes ont donné un peu de chaleur à la nuit.',
 'Une enveloppe, cinq flocons, un cadeau : leurs lumières se répondent entre les maisons.'
 ];
 const f=finale(s);return endings[((index%3)+3)%3]+' '+f.intention+' '+f.winter+' '+f.gift;
}
function craftSummary(s){
 const g=s.recovery?.gift||{},intent=s.choices.intention||'comfort',sparkle=s.choices.winterMethod==='sparkling';
 const acts=s.adventure?.activities||{},details=[];if(acts['lantern-path']?.complete)details.push(['Le chemin des lanternes','la voie '+['des arcades','de la rivière','des fenêtres'][acts['lantern-path'].awardedVariant]]);if(acts.constellation?.complete)details.push(['La constellation d’hiver','la figure '+['du veilleur','de l’étoile polaire','du passage'][acts.constellation.awardedVariant]]);if(acts.collective?.complete)details.push(['L’illumination collective','la répartition '+['chaleureuse','argentée','partagée'][acts.collective.awardedVariant]]);
 return {name:{lantern:'Lanterne des fenêtres vivantes',globe:'Globe des retrouvailles',star:'Étoile des possibles'}[g.kind]||'Lanterne des vœux',material:{brass:'laiton doré',silver:'argent givré',copper:'cuivre rosé'}[g.finish]||'laiton doré',ribbon:{crimson:'velours rouge',ivory:'ruban ivoire',forest:'velours sapin'}[g.ribbon]||'velours rouge',accent:intent==='wonder'?'#d8d9ff':intent==='sharing'?'#f2c06c':'#e0ac80',message:{comfort:'Une lumière douce pour les soirs où l’on a besoin de se sentir chez soi.',wonder:'Une étoile pour les rêves qui n’ont pas encore trouvé leur chemin.',sharing:'Une lumière qui grandit chaque fois qu’elle passe de main en main.'}[intent],winter:sparkle?'Un faisceau cristallin traverse les facettes du cadeau.':'Un souffle de neige fine habite le cadeau.',intent,sparkle,discoveries:details.map(([name,detail])=>`${name} : ${detail}.`).join(' ')};
}
function santaWelcome(s){const r=root.VillageState?.rewards(s)||[],discoveries=craftSummary(s).discoveries;return [
 {title:'Ah, vous voilà.',text:s.chapters.wishes?'Mira a gardé votre souhait à l’abri. '+(intentions[s.choices.intention]?.label||'Votre geste a rendu sa lumière à la Poste.'):'Les lumières de votre ancienne aventure sont toujours ici. Installez-vous près du feu.'},
 {title:'Je reconnais votre chemin.',text:(s.chapters.snow?'Éloi m’a parlé de '+(methods[s.choices.winterMethod]?.label.toLowerCase()||'la lumière retrouvée')+'. ':'')+(s.chapters.gifts?'Alba m’a montré '+craftSummary(s).name.toLowerCase()+'. ':'')+(discoveries?discoveries+' ':'')+(r.length>3?'Et votre carnet contient d’autres trouvailles : nous pourrons les utiliser.':'Les matières de base suffisent déjà pour créer une merveille.')},
 {title:'Confectionnons quelque chose ensemble.',text:'À côté du feu, l’établi vous attend : une carte, une lettre, une lanterne, une boule à neige, un coffret-surprise, une constellation reliée ou un souvenir musical. Vous gardez vos mots, votre photo et le dernier geste. Revenez autant de fois que vous le souhaitez.'}
 ];}
function workshopReaction(step,draft,event='step'){
 const family={card:'carte',letter:'lettre',lantern:'lanterne',snowglobe:'boule à neige', 'surprise-box':'coffret-surprise',constellation:'constellation', 'musical-memory':'souvenir musical'}[draft.family]||'création';
 if(event==='remise')return 'Voilà votre '+family+'. Prenez-la : vous y avez laissé quelque chose de vous.';
 if(event==='personalization')return 'Prenez le temps de vos mots. Je garde la lumière pendant que vous écrivez.';
 if(event==='material')return draft.palette==='frost'?'Ce reflet de givre me rappelle la verrière d’Éloi. Posons-le doucement sur votre '+family+'.':'Le velours, le papier et le laiton aiment cette lumière. Regardez comme votre '+family+' prend sa place.';
 return ['Bienvenue dans mon atelier. La table est prête : choisissez ce que vos mains ont envie d’offrir.','Pour cette '+family+', approchez les matières de la lumière. Votre carnet apporte aussi ses trouvailles.','Une pensée, un prénom, une photo : gardez les mots qui vous ressemblent. Je reste ici, près de vous.','Un ruban se noue, un cachet se pose, une lumière s’allume. Essayons ce dernier détail ensemble.','Votre '+family+' est prête. Il reste un petit rituel : la préparer, l’ouvrir, puis décider comment l’offrir.'][step];
}
const api={workshopReaction,santaWelcome,craftSummary,alternative,finale,themes,intentions,methods,giftReactions,snowEntry,giftEntry};
if(typeof module!=='undefined')module.exports=api;else root.VillageStory=api;
})(globalThis);
