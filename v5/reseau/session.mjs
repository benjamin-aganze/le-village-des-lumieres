import {Attempt,Ledger,restore,imprint,hint} from '../light-network/engine/session.mjs';
import {lessons} from '../light-network/engine/levels.mjs';
import {generate} from '../light-network/engine/generate.mjs';
import {nodeName} from '../light-network/engine/model.mjs';
export {nodeName,lessons};
export function fresh(plan){const a=new Attempt(plan,crypto.randomUUID());a.act({type:'start'});return a;}
export function openPlan(seed,tier){return generate(seed,tier).challenge;}
export class Session{
 constructor(data){
  this.book=new Ledger(64);this.wins=new Map();
  if(data){
   if(data.schema!==1||!Array.isArray(data.wins)||data.wins.length>64)throw Error('Carnet incompatible.');
   for(const raw of data.wins){const a=restore(raw);if(!this.book.record(a).added)throw Error('Victoire dupliquée.');this.wins.set(a.id,raw);}
   this.current=restore(data.current);this.book.admitImport(this.current);
   if(this.current.phase==='finished'&&!this.wins.has(this.current.id))throw Error('Certificat absent du carnet.');
  }else this.current=fresh(lessons[0]);
 }
 pack(){return {schema:1,current:this.current.serialize(),wins:[...this.wins.values()]};}
 import(raw){const next=restore(raw);this.book.admitImport(next);if(next.phase==='finished'&&this.book.record(next).added)this.wins.set(next.id,next.serialize());this.replace(next);}
 replace(next){this.current.dispose();this.current=next;if(next.phase==='ready')next.act({type:'start'});}
 finish(){if(this.book.finalize(this.current).added)this.wins.set(this.current.id,this.current.serialize());return imprint(this.current);}
 prints(){return [...this.wins.values()].map(raw=>imprint(restore(raw)));}
}
const explanations={cycle:'Une boucle empêche la circulation.',disconnected:'Aucun chemin ouvert depuis une source.',under:'La maison reçoit moins que son besoin.',over:'La maison reçoit plus que son besoin.','source-over':'Les sorties demandent plus que la réserve de la source.','relay-over':'La capacité du relais est dépassée. Ses sorties sont suspendues.','relay-short':'Les sorties demandent plus que le débit reçu.','relay-surplus':'Une partie de la lumière reçue attend une sortie.'};
export const issue=i=>(i.id?nodeName(i.id)+' · ':'')+explanations[i.code];
export function guidance(a,degree){const h=hint(a,degree);if(h.code==='ready')return 'Chaque maison reçoit sa part. Validez le réseau.';if(h.code==='observe')return issue(h.issue);if(h.code==='area')return 'Examinez les sorties de '+nodeName(h.id)+'.';const e=a.challenge.edges.find(x=>x.id===h.edge);return (h.on?'Ouvrez':'Fermez')+' la liaison '+nodeName(e.from)+' → '+nodeName(e.to)+'.';}
