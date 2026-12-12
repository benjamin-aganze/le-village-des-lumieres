import {check,fields,freeze,integer,checkChallenge,checkSelection,MAX_HISTORY,MAX_SAVE} from './model.mjs';
import {evaluate} from './evaluate.mjs';
import {validate} from './validate.mjs';
import {canonical} from './canonical.mjs';
import {solve} from './solve.mjs';
import {lessons} from './levels.mjs';
import {generate,qualifiedProposal as regenerate} from './generate.mjs';

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function equal(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
}
function reject(code,message){
  throw Object.assign(new Error(message),{code});
}
function exactReceipt(d,id,active){
  const verdict=validate(d,active);
  check(verdict.ok,'Le réseau ne satisfait pas les maisons.');
  const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
  const edges=d.edges.filter(e=>active.includes(e.id))
    .map(({id,from,to,capacity})=>({id,from,to,units:capacity}));
  const used=new Set(edges.flatMap(e=>[e.from,e.to]));
  const nodes=d.nodes.filter(n=>used.has(n.id)).map(({id,type})=>({id,type}));
  const key=canonical(d,active);
  const exact=JSON.stringify([2,d.version,d.generator,d.id,d.seed,id,verdict.units,key,[...edges].sort(byId)]);
  return freeze({type:'victory',version:2,attemptId:id,challengeId:d.id,units:verdict.units,key,exact,
    drawing:{layoutVersion:1,palette:'winter-amber',seed:d.seed,nodes,edges}});
}
export class Attempt {
  #checkpoint=null;
  #active; #past=[]; #future=[]; #log=[]; #state='ready'; #receipt=null; #result;
  constructor(challenge,id){
    check(typeof id==='string' && uuid.test(id),'Identifiant de tentative invalide.');
    checkChallenge(challenge);
    Object.defineProperties(this,{challenge:{value:freeze(structuredClone(challenge)),enumerable:true},id:{value:id,enumerable:true}});
    this.#active=[...challenge.initial].sort();
    this.#result=freeze(evaluate(this.challenge,this.#active));
  }
  get phase(){return this.#state;}
  get active(){return [...this.#active];}
  get revision(){return (this.#checkpoint?.revision || 0)+this.#log.length;}
  get result(){return this.#result;}
  get receipt(){return this.#receipt;}
  get canUndo(){return this.#past.length>0;}
  get canRedo(){return this.#future.length>0;}
  act(command){
    check(command&&typeof command==='object','Commande invalide.');
    const {type}=command;
    fields(command,type==='switch'?['type','edge','on']:['type']);
    if(type==='finish'&&this.phase==='finished')return this.#receipt;

    if(type==='start'){check(this.phase==='ready','Départ impossible.');this.#state='running';}
    else if(type==='resume'){check(this.phase==='paused','Reprise impossible.');this.#state='running';}
    else{
      check(this.phase==='running','Cette tentative est en pause ou terminée.');
      if(type==='pause')this.#state='paused';
      else if(type==='finish'){
        this.#receipt=exactReceipt(this.challenge,this.id,this.#active);
        this.#state='finished';
      }else{
        if(type==='switch'){
          const edge=this.challenge.edges.find(e=>e.id===command.edge);
          check(edge&&!edge.locked,'Conduit inconnu ou condamné.');
          check(typeof command.on==='boolean'&&this.#active.includes(edge.id)!==command.on,'Changement de vanne invalide.');
          this.#past.push(this.#active);this.#future=[];
          this.#active=command.on?[...this.#active,edge.id].sort():this.#active.filter(id=>id!==edge.id);
        }else if(type==='undo'){
          check(this.canUndo,'Aucun geste à annuler.');this.#future.push(this.#active);this.#active=this.#past.pop();
        }else if(type==='redo'){
          check(this.canRedo,'Aucun geste à rétablir.');this.#past.push(this.#active);this.#active=this.#future.pop();
        }else throw new Error('Action inconnue.');
        this.#result=freeze(evaluate(this.challenge,this.#active));
      }
    }
    this.#log.push({...command});
    if(this.#log.length===MAX_HISTORY && this.phase!=='finished'){
      this.#checkpoint={revision:this.revision,active:this.active,phase:this.phase};
      this.#log=[];this.#past=[];this.#future=[];
    }
    return type==='finish'?this.#receipt:{type,revision:this.revision,result:this.result};
  }
  serialize(){
    check(this.phase!=='disposed','Tentative libérée.');
    return JSON.stringify({schema:2,engine:2,checkpoint:this.#checkpoint,receipt:this.receipt,id:this.id,challenge:this.challenge,log:this.#log,revision:this.revision,phase:this.phase,active:this.#active});
  }
  static fromCheckpoint(challenge,id,checkpoint){
    const a=new Attempt(challenge,id);
    if(checkpoint===null)return a;
    fields(checkpoint,['revision','phase','active']);
    check(integer(checkpoint.revision,MAX_HISTORY,Number.MAX_SAFE_INTEGER-MAX_HISTORY) &&
      checkpoint.revision%MAX_HISTORY===0,'Révision du point de reprise invalide.');
    check(['running','paused'].includes(checkpoint.phase),'Phase du point de reprise invalide.');
    checkSelection(challenge,checkpoint.active);
    check(equal(checkpoint.active,[...checkpoint.active].sort()),'Conduits non ordonnés.');
    a.#checkpoint=structuredClone(checkpoint);
    a.#active=[...checkpoint.active];a.#state=checkpoint.phase;
    a.#result=freeze(evaluate(challenge,a.#active));
    return a;
  }
  dispose(){this.#checkpoint=null;this.#state='disposed';this.#log=[];this.#past=[];this.#future=[];this.#active=[];this.#result=null;this.#receipt=null;}
}
export function restore(text){
  try{return readSave(text);}
  catch(error){if(error.code)throw error;reject('INVALID_SAVE',error.message);}
}
function readSave(text){
  check(typeof text==='string'&&text.length<=MAX_SAVE,'Sauvegarde trop grande.');
  let s;try{s=JSON.parse(text);}catch{throw new Error('JSON illisible.');}
  const legacy=s?.schema===1 && s.engine===1;
  if(!legacy && !(s?.schema===2 && s.engine===2))reject('SAVE_VERSION','Version de sauvegarde incompatible.');
  const required=['schema','engine','id','challenge','log','revision','phase','active'];
  fields(s,legacy?required:[...required,'checkpoint','receipt']);
  const checkpoint=legacy?null:s.checkpoint;
  check(Array.isArray(s.log)&&s.log.length<=MAX_HISTORY,'Historique invalide.');
  const d=checkChallenge(s.challenge);
  let known;
  if(d.id.startsWith('lesson-'))known=lessons[d.tier-1];
  else if(d.id.endsWith('-f'))known=generate(d.seed,d.tier,{attempts:0}).challenge;
  else {
    // Reconstruct the indexed proposal, including a later qualified retry.
    known=regenerate(d);
  }
  check(equal(known,d),'Le plan ne correspond pas à sa référence.');
  const attempt=Attempt.fromCheckpoint(known,s.id,checkpoint);
  for(const c of s.log){const revision=attempt.revision;attempt.act(c);check(attempt.revision===revision+1,'Événement redondant.');}
  check(attempt.revision===s.revision && attempt.phase===s.phase&&equal(attempt.active,s.active),'La reprise contredit le journal.');
  if(!legacy && !equal(attempt.receipt,s.receipt))reject('CERTIFICATE_MISMATCH','Certificat incompatible avec la victoire recalculée.');
  return attempt;
}


export function hint(attempt,degree){
  check(attempt.phase==='running' && integer(degree,1,3),'Indice indisponible.');
  const current=attempt.result;
  if(current.win)return {code:'ready'};
  const issue=current.issues[0];
  if(degree===1)return {code:'observe',issue};
  const proof=solve(attempt.challenge,{limit:1,prefer:attempt.active,budget:20000});
  if(!proof.solutions.length)return {code:'observe',issue};
  const target=proof.solutions[0].active;
  const edge=attempt.challenge.edges.find(e=>attempt.active.includes(e.id)&&!target.includes(e.id))||
    attempt.challenge.edges.find(e=>!attempt.active.includes(e.id)&&target.includes(e.id));
  return degree===2?{code:'area',id:edge.from}:{code:'action',edge:edge.id,on:target.includes(edge.id)};
}
export function imprint(attempt){
  check(attempt.phase==='finished' && attempt.receipt,'Validez d’abord la tentative.');
  const r=attempt.receipt;
  return freeze({schema:2,engine:2,id:JSON.stringify(['print',2,r.exact,r.drawing]),challengeId:r.challengeId,
    attemptId:r.attemptId,victory:r.exact,useful:r.key,result:{units:r.units,homes:r.drawing.nodes.filter(n=>n.type==='home').length},
    drawing:r.drawing});
}
export function verifyImprint(attempt,data){
  let expected=imprint(attempt);
  if(data?.schema===1 && data.engine===1){
    const {challengeId,attemptId,useful,result,drawing}=expected;
    expected=freeze({schema:1,engine:1,id:'print-'+attemptId,challengeId,attemptId,useful,result,drawing});
  }
  if(!equal(expected,data))reject('IMPRINT_MISMATCH','Empreinte incompatible avec la victoire.');
  return expected;
}
export class Ledger {
  #wins=new Map(); #discoveries=new Set();
  constructor(limit=Infinity){this.limit=limit;}
  #admit(receipt){
    const prior=this.#wins.get(receipt.attemptId);
    if(prior && !equal(prior,receipt))reject('VICTORY_CONFLICT','Conflit de victoire pour cette tentative.');
    if(!prior && this.victories>=this.limit)reject('LEDGER_FULL','Carnet plein. Exportez la partie avant de changer de session.');
    return !prior;
  }
  admitImport(a){
    if(a.phase==='finished')this.#admit(a.receipt);
    else if(this.#wins.has(a.id))reject('ATTEMPT_FINALIZED','Cette tentative a déjà été finalisée.');
  }
  finalize(a){
    if(a.phase!=='finished')this.#admit(exactReceipt(a.challenge,a.id,a.active));
    a.act({type:'finish'});
    return this.record(a);
  }
  record(attempt){
    check(attempt instanceof Attempt && attempt.phase==='finished','Victoire non certifiée.');
    const receipt=attempt.receipt;
    if(!this.#admit(receipt))return {added:false,discovery:false};
    const discovery=!this.#discoveries.has(receipt.challengeId);
    this.#wins.set(receipt.attemptId,receipt);this.#discoveries.add(receipt.challengeId);
    return {added:true,discovery};
  }
  get victories(){return this.#wins.size;}
  get discoveries(){return this.#discoveries.size;}
}
