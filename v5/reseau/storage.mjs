// One transactional revision covers the active attempt and its certified victories.
export async function connect(){
 const db=await new Promise((resolve,reject)=>{
  const r=indexedDB.open('vdl-v5-reseau',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('parties');
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 });
 db.onversionchange=()=>db.close();
 function transact(write,rev,data){
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('parties',write?'readwrite':'readonly'),store=tx.objectStore('parties');
   let result,conflict=false;
   const req=store.get('etabli');req.onsuccess=()=>{
    result=req.result??{revision:0,data:null};
    if(!write)return;
    if(result.revision!==rev){conflict=true;tx.abort();return;}
    result={revision:rev+1,data};store.put(result,'etabli');
   };
   tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(conflict?Object.assign(Error('Une autre fenêtre a enregistré cette partie.'),{code:'CONFLICT'}):tx.error||Error('Écriture interrompue.'));
  });
 }
 return {load:()=>transact(false),save:(rev,data)=>transact(true,rev,data),close:()=>db.close()};
}
