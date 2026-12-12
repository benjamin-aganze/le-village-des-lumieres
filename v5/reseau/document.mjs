export const formats={portrait:[1200,1600],paysage:[1600,1200],carre:[1440,1440]};
export const palettes={nuit:['#172339','#f6ebd5','#d3a25d'],givre:['#163745','#eff8f6','#a9d6dc'],laiton:['#f2e6ce','#34261f','#88592d'],noel:['#492330','#fff2dc','#daae72']};
export const editions={
 hiver:['Une lumière pour Noël','Que chaque fenêtre accueille un peu de chaleur cet hiver.','noel'],
 annee:['Bonne année 2027','À toutes les lumières que nous allumerons ensemble.','nuit'],
 lettre:['Du comptoir de Mira','Quelques mots de notre village, glissés dans cette enveloppe.','laiton'],
 village:['Souvenir du Village','J’ai gardé une lumière pour vous.','givre']
};
export function createDocument(edition='hiver'){
 const [title,message,palette]=editions[edition];
 return {version:1,id:crypto.randomUUID(),edition,title,message,palette,recipient:'',signature:'',format:'portrait',align:'left',scale:1,engraving:1,offset:0,zoom:1,pan:0,photo:null,motif:null};
}
function check(ok){if(!ok)throw Error('Le document contient une valeur incompatible.');}
export function validate(value){
 check(value?.version===1&&typeof value.id==='string'&&/^[a-f0-9-]{36}$/i.test(value.id));
 for(const [key,limit] of Object.entries({title:80,message:600,recipient:80,signature:80}))check(typeof value[key]==='string'&&value[key].length<=limit);
 for(const [key,choices] of Object.entries({edition:editions,palette:palettes,format:formats}))check(Object.hasOwn(choices,value[key]));
 check(['left','center','right'].includes(value.align));
 for(const [key,min,max] of [['scale',.8,1.2],['engraving',.5,2],['offset',-.2,.2],['zoom',1,3],['pan',-1,1]])check(Number.isFinite(value[key])&&value[key]>=min&&value[key]<=max);
 check(value.photo===null||typeof value.photo==='string'&&value.photo.length<=80);
 if(value.motif!==null){
  const m=value.motif;
  check(m?.version===1&&['reseau','prisme','coffret','courrier'].includes(m.kind)&&typeof m.origin==='string'&&m.origin.length<=24000);
  check(Array.isArray(m.lines)&&m.lines.length<=100&&m.lines.every(l=>Array.isArray(l)&&l.length===5&&l.every(Number.isFinite)&&l.slice(0,4).every(n=>n>=0&&n<=1)&&l[4]>0&&l[4]<=32));
  check(typeof m.caption==='string'&&m.caption.length<=180);
 }
 const keys=['version','id','edition','title','message','palette','recipient','signature','format','align','scale','engraving','offset','zoom','pan','photo','motif'];
 check(Object.keys(value).every(k=>keys.includes(k)));
 if(value.motif)check(Object.keys(value.motif).every(k=>['kind','version','origin','lines','caption'].includes(k)));
 return structuredClone(value);
}
export function history(initial){
 let current=initial;const past=[],future=[];
 return {get value(){return current;},get canUndo(){return past.length>0;},get canRedo(){return future.length>0;},
 photoKeys(){return [...past,current,...future].map(d=>d.photo).filter(Boolean);},
 set(next,group=false){if(JSON.stringify(next)===JSON.stringify(current))return;if(!group||!past.length)past.push(current);if(past.length>32)past.shift();future.length=0;current=next;},
 undo(){if(past.length){future.push(current);current=past.pop();}},redo(){if(future.length){past.push(current);current=future.pop();}}};
}
