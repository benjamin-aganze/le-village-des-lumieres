export const VERSION = 1;
export const MAX_EDGES = 16;
export const MAX_HISTORY = 256;
export const MAX_SAVE = 48000;
export const TYPES = ['source','relay','home'];
export function check(ok, message) { if (!ok) throw new Error(message); }
export const integer = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
export function fields(object, keys) {
  check(object && typeof object === 'object' && !Array.isArray(object) &&
    Object.keys(object).length === keys.length && keys.every(k => Object.hasOwn(object,k)), 'Champs inconnus ou manquants.');
}
export function freeze(object) {
  if (object && typeof object === 'object' && !Object.isFrozen(object)) {
    for (const value of Object.values(object)) freeze(value);
    Object.freeze(object);
  }
  return object;
}
export function checkSelection(d, active) {
  check(Array.isArray(active) && active.length <= d.edges.length, 'Liste des conduits invalide.');
  const seen = new Set();
  for (const id of active) {
    const edge = d.edges.find(e => e.id === id);
    check(edge, 'Conduit inconnu.');
    check(!edge.locked, 'Conduit condamné.');
    check(!seen.has(id), 'Conduit en double.');
    seen.add(id);
  }
}
export function checkChallenge(d) {
  fields(d,['version','generator','seed','tier','id','nodes','edges','initial']);
  check(d.version === VERSION && d.generator === VERSION, 'Version de défi incompatible.');
  check(integer(d.seed,0,0xffffffff) && integer(d.tier,1,3), 'Graine ou difficulté invalide.');
  check(typeof d.id === 'string' && /^(lesson-[1-3]|open-[1-3]-[0-9]{1,10}-(?:[0-2]|f))$/.test(d.id), 'Référence de défi invalide.');
  check(d.id === 'lesson-'+d.tier && d.seed === 0 || d.id.startsWith('open-'+d.tier+'-'+d.seed+'-'), 'Identité incohérente.');
  check(Array.isArray(d.nodes) && d.nodes.length >= 2 && d.nodes.length <= 9, 'Taille de graphe invalide.');
  check(Array.isArray(d.edges) && d.edges.length >= 1 && d.edges.length <= MAX_EDGES, 'Nombre de conduits invalide.');
  const nodes = new Map(), pairs = new Set(), ids = new Set();
  for (const n of d.nodes) {
    fields(n,['id','type','capacity','on']);
    const i = TYPES.indexOf(n.type);
    check(i >= 0 && typeof n.id === 'string' && ['s','r','h'][i] === n.id[0] && /^[srh][0-8]$/.test(n.id), 'Identifiant de lieu invalide.');
    check(!nodes.has(n.id) && integer(n.capacity,1,12) && typeof n.on === 'boolean' && (n.type==='source'||n.on), 'Lieu en double ou capacité invalide.');
    nodes.set(n.id,n);
  }
  const counts = TYPES.map(t => d.nodes.filter(n => n.type===t).length);
  check(counts[0]>=1 && counts[0]<=2 && counts[1]<=4 && counts[2]>=1 && counts[2]<=3, 'Nombre de lieux par rôle invalide.');
  for (const e of d.edges) {
    fields(e,['id','from','to','capacity','locked']);
    check(typeof e.id==='string' && /^e([0-9]|1[0-5])$/.test(e.id) && !ids.has(e.id), 'Identifiant de conduit invalide ou dupliqué.');
    const src=nodes.get(e.from), dst=nodes.get(e.to), pair=e.from+'>'+e.to;
    check(src && dst && src!==dst && src.type!=='home' && dst.type!=='source' && !pairs.has(pair), 'Extrémités interdites ou dupliquées.');
    check(integer(e.capacity,1,4) && typeof e.locked==='boolean','Calibre ou restriction invalide.');
    ids.add(e.id); pairs.add(pair);
  }
  checkSelection(d,d.initial);
  return d;
}
export function nodeName(id) {
  const names={s:['Moulin','Forge'],r:['Beffroi','Halle','Parvis','Passerelle'],h:['Poste','Chalet','Atelier']};
  return names[id[0]][Number(id.slice(1))] || id;
}
