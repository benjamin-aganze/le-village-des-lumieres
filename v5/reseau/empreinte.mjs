import {openCreative} from './studio-final.mjs';
import {keep} from './carnet.mjs';
import {nodeName} from './session.mjs';

const palettes = {
  nuit: ['#101b39','#f4ce85','#f4f0de'],
  givre: ['#102d39','#9ee8f2','#eef7ef'],
  noel: ['#401a28','#ffd495','#fff1da']
};

// The axes belong to the plan. Changing valves never reassigns a station.
export function project(print) {
  const groups = ['source','relay','home'];
  const points = print.drawing.nodes.map(node => {
    const peers = print.drawing.nodes.filter(n => n.type === node.type);
    return {id:node.id, x:100 + 250 * groups.indexOf(node.type),
      y:75 + 250 * (peers.indexOf(node) + 0.5) / peers.length};
  });
  return {version:1, points, edges:print.drawing.edges.map(({id,from,to,units})=>({id,from,to,units}))};
}

export function draw(canvas, print, options = {}, other) {
  const ctx = canvas.getContext('2d');
  const {points,edges} = project(print);
  const [paper,metal,ink] = palettes[options.palette] || palettes.nuit;
  ctx.save();
  ctx.fillStyle = paper;
  ctx.fillRect(0,0,700,430);
  ctx.strokeStyle=metal;ctx.globalAlpha=.55;ctx.lineWidth=1;
  ctx.strokeRect(12.5,12.5,675,405);ctx.strokeRect(19.5,19.5,661,391);
  for(const x of [34,666])for(const y of [34,396]){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillStyle=metal;ctx.fillRect(-3,-3,6,6);ctx.restore();
  }
  ctx.globalAlpha=1;
  ctx.translate(options.reverse ? 700 : 0,0);
  ctx.scale(options.reverse ? -1 : 1,1);
  for (const e of edges) {
    const a = points.find(p=>p.id===e.from), b = points.find(p=>p.id===e.to);
    const common = other?.drawing.edges.some(v=>v.id===e.id && v.units===e.units);
    ctx.strokeStyle = common ? ink : metal;
    ctx.setLineDash(other && !common ? [11,6] : []);
    ctx.lineWidth = 2 + 2 * e.units;
    const bend = (Number(e.id.slice(1)) % 7 - 3) * 12;
    ctx.beginPath(); ctx.moveTo(a.x,a.y);
    ctx.bezierCurveTo(a.x+65,a.y+bend,b.x-65,b.y+bend,b.x,b.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const p of points) {
    const halo=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,26);halo.addColorStop(0,metal);halo.addColorStop(1,paper);
    ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.24;ctx.fillStyle=halo;ctx.beginPath();ctx.arc(p.x,p.y,26,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.fillStyle = metal;
    ctx.beginPath();
    if(options.stars) {for(let i=0;i<8;i++){const r=i%2?5:14,t=i*Math.PI/4;ctx.lineTo(p.x+Math.cos(t)*r,p.y+Math.sin(t)*r);}ctx.closePath();}
    else ctx.arc(p.x,p.y,10,0,Math.PI*2);
    ctx.fill();
    ctx.save();ctx.translate(p.x,p.y+34);if(options.reverse)ctx.scale(-1,1);
    ctx.font='18px Georgia';ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText(nodeName(p.id),0,0,145);ctx.restore();
  }
  ctx.restore();ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='28px Georgia';
  ctx.fillText(options.recipient || 'Empreinte des Lumières',350,52,options.photo?480:620);
  if(options.photo){
    ctx.save();ctx.beginPath();ctx.arc(635,55,28,0,2*Math.PI);ctx.clip();ctx.drawImage(options.photo,607,27,56,56);ctx.restore();
    ctx.beginPath();ctx.arc(635,55,29,0,2*Math.PI);ctx.strokeStyle=metal;ctx.lineWidth=2;ctx.stroke();
  }
  ctx.font='23px Georgia';ctx.fillText(options.message || 'Les fenêtres veillent.',350,386,650);
  canvas.setAttribute('aria-label', [options.recipient,options.message,...edges.map(e=>nodeName(e.from)+' vers '+nodeName(e.to)+' : '+e.units)].filter(Boolean).join(' · '));
}
export function preview(print, options, other) {
  const canvas=document.createElement('canvas'); canvas.width=700;canvas.height=430;canvas.setAttribute('role','img');
  draw(canvas,print,options,other);return canvas;
}

const drafts = new Map();
export function edit(host, print) {
  const key=print.attemptId, options=drafts.get(key) || {};
  const section=host.querySelector('#creation');
  section.hidden=false;
  section.innerHTML='<h3 tabindex="-1">Composer mon souvenir</h3><p>Brouillon dans cet onglet. Téléchargez le PNG pour le conserver.</p><label>Destinataire <input name="recipient" maxlength="60"></label><label>Dédicace <input name="message" maxlength="100"></label><label>Couleurs <select name="palette"><option value="nuit">Nuit céleste</option><option value="givre">Givre boréal</option><option value="noel">Noël chaleureux</option></select></label><label><input type="checkbox" name="reverse"> Inverser la composition</label><label><input type="checkbox" name="stars"> Graver des étoiles</label><label>Photo du médaillon (facultative, locale)<input type="file" data-photo accept="image/jpeg,image/png,image/webp"></label><button type="button" data-remove hidden>Retirer le médaillon</button><span data-photo-status role="status"></span><button type="button" data-keep>Garder dans ma galerie de cet onglet</button><span data-saved role="status"></span><button type="button" data-png>Télécharger le souvenir PNG</button><p>Dans le Studio des souhaits, choisissez ce PNG comme photo de carte. Vous pourrez le recadrer et composer le message.</p>';
  const canvas=preview(print,options);
  section.querySelector('[data-png]').before(canvas);
  for(const field of section.querySelectorAll('[name]')){
    if(field.type==='checkbox')field.checked=Boolean(options[field.name]);
    else if(options[field.name])field.value=options[field.name];
    field.oninput=()=>{options[field.name]=field.type==='checkbox'?field.checked:field.value;drafts.set(key,options);draw(canvas,print,options);};
  }
  let photoTicket=0;
  const field=section.querySelector('[data-photo]'),remove=section.querySelector('[data-remove]'),notice=section.querySelector('[data-photo-status]');
  remove.hidden=!options.photo;
  field.onchange=async()=>{
    const ticket=++photoTicket,file=field.files[0];field.value='';if(!file)return;
    try{
      if(file.size>8*1024*1024)throw Error('La photo dépasse 8 Mo.');
      StudioModel.validatePhoto(new Uint8Array(await file.arrayBuffer()));
      const image=await createImageBitmap(file);
      try{
        if(!field.isConnected||ticket!==photoTicket)return;
        const thumb=document.createElement('canvas');thumb.width=thumb.height=72;
        const side=Math.min(image.width,image.height);
        thumb.getContext('2d').drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,72,72);
        options.photo=thumb;drafts.set(key,options);remove.hidden=false;draw(canvas,print,options);notice.textContent='Médaillon ajouté sur cet appareil.';
      }finally{image.close();}
    }catch(err){if(field.isConnected&&ticket===photoTicket)notice.textContent=err.message;}
  };
  remove.onclick=()=>{photoTicket++;delete options.photo;remove.hidden=true;draw(canvas,print,options);notice.textContent='Médaillon retiré.';};
  section.querySelector('[data-keep]').onclick=()=>{section.querySelector('[data-saved]').textContent=keep(print,canvas,options.message);};
  section.querySelector('[data-png]').onclick=()=>{
    const link=document.createElement('a');link.download='empreinte-'+key+'.png';link.href=canvas.toDataURL('image/png');link.click();
  };
  const native=document.createElement('button');native.type='button';native.textContent='Graver ce trajet dans une édition';native.dataset.nativeMotif='';
  native.onclick=()=>{const geometry=project(print),byId=new Map(geometry.points.map(p=>[p.id,p]));
    const lines=geometry.edges.map(e=>{const a=byId.get(e.from),b=byId.get(e.to);return [a.x/700,a.y/430,b.x/700,b.y/430,e.units];});
    openCreative({kind:'reseau',version:geometry.version,origin:print.id,lines,caption:'Les chemins de lumière'}, {recipient:options.recipient||'',message:options.message||'Chaque maison reçoit sa lumière.'});
  };section.append(native);
  if(typeof state!=='undefined' && state.chapters.tree){
    const studio=document.createElement('button');studio.textContent='Utiliser le motif comme photo dans le Studio';
    studio.onclick=async()=>{
      const file=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!file||!section.isConnected||!host.open)return;
      if(!confirm('Placer ce motif dans le cadre photo du Studio ? Il remplacera la photo temporaire de cette carte.'))return;
      const opened=await VillageStudio.open(state);if(!opened)return;
      const field=document.querySelector('#studio-photo'),transfer=new DataTransfer();
      transfer.items.add(new File([file],'empreinte.png',{type:'image/png'}));field.files=transfer.files;field.dispatchEvent(new Event('change'));
    };
    section.append(studio);
  }
  section.querySelector('h3').focus();
}
export function choice(host, print) {
  const b=document.createElement('button');b.type='button';b.textContent='Composer avec cette empreinte';
  b.onclick=()=>edit(host,print);return b;
}
