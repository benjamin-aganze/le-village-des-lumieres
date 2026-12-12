import {validate} from './document.mjs';
export async function portfolio(factory=indexedDB){
 const db=await new Promise((ok,no)=>{const req=factory.open('vdl-documents-creatifs',1);req.onupgradeneeded=()=>req.result.createObjectStore('documents',{keyPath:'id'});req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);});
 db.onversionchange=()=>db.close();
 function mutate(doc,expected,deleting=false){
  const value=validate(doc);
  return new Promise((ok,no)=>{
   const tx=db.transaction('documents','readwrite'),store=tx.objectStore('documents');let problem;
   const stop=message=>{problem=Error(message);tx.abort();};
   const req=store.get(value.id);req.onsuccess=()=>{
    if((req.result?.revision??0)!==expected)return stop('Conflit de révision. Exportez votre projet ou rouvrez la version conservée.');
    if(deleting){store.delete(value.id);return;}
    const count=store.count();count.onsuccess=()=>{if(!req.result&&count.result>=20)return stop('Le portefeuille contient vingt projets. Exportez votre document.');
     store.put({id:value.id,revision:expected+1,doc:value});};
   };
   tx.oncomplete=()=>ok(expected+1);tx.onabort=()=>no(problem||tx.error||Error('Écriture interrompue.'));
  });
 }
 return {save:mutate,remove:(doc,rev)=>mutate(doc,rev,true),close:()=>db.close(),list:()=>new Promise((ok,no)=>{const req=db.transaction('documents').objectStore('documents').getAll();req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);})};
}
