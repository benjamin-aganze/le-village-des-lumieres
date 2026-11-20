(function(root){'use strict';
const scoreSets=[
 [60,64,67,72,69,67,64,62],
 [62,65,69,74,72,69,65,64],
 [55,60,64,71,69,64,60,59]
];
function score(variant=0){return scoreSets[((variant%3)+3)%3].slice();}
function bytes(notes,options={}){
 const rate=Number.isInteger(options.sampleRate)?Math.max(8000,Math.min(48000,options.sampleRate)):22050,step=.66,noteDuration=.52,channels=2,frames=Math.ceil(notes.length*step*rate),dataSize=frames*channels*2,out=new ArrayBuffer(44+dataSize),view=new DataView(out);
 const put=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));};put(0,'RIFF');view.setUint32(4,36+dataSize,true);put(8,'WAVE');put(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,rate,true);view.setUint32(28,rate*channels*2,true);view.setUint16(32,channels*2,true);view.setUint16(34,16,true);put(36,'data');view.setUint32(40,dataSize,true);
 const hz=m=>440*Math.pow(2,(m-69)/12);
 for(let frame=0;frame<frames;frame++){const t=frame/rate,index=Math.floor(t/step),local=t-index*step,note=notes[index],active=Number.isInteger(note)&&local<noteDuration;let sample=0;if(active){const attack=Math.min(1,local/.045),release=Math.min(1,(noteDuration-local)/.15),env=attack*release,phase=2*Math.PI*hz(note)*local,bed=2*Math.PI*hz(note-12)*local;sample=(Math.sin(phase)+.25*Math.sin(phase*2)+.08*Math.sin(phase*3))*.17*env+Math.sin(bed)*.025*env;sample*=1+0.025*Math.sin(2*Math.PI*4*local);}
  const pan=Math.sin((index+.5)/Math.max(1,notes.length)*Math.PI)*.12,l=Math.max(-.95,Math.min(.95,sample*(1-pan))),r=Math.max(-.95,Math.min(.95,sample*(1+pan))),offset=44+frame*4;view.setInt16(offset,Math.round(l*32767),true);view.setInt16(offset+2,Math.round(r*32767),true);
 }
 return new Uint8Array(out);
}
const api={score,bytes};if(typeof module!=='undefined')module.exports=api;else root.VillageMemoryMusic=api;
})(globalThis);
