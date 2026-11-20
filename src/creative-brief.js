// Only these anonymous categories cross the browser boundary.
(function(root){
'use strict';
const options={
 place:['studio','atelier','gallery','post'],role:['wish','gift','santa','memory','share'],
 family:['card','letter','lantern','snowglobe','surprise-box','constellation','musical-memory'],
 relation:['friend','family','child','partner','teacher','colleague'],tone:['warm','poetic','joyful','funny'],
 occasion:['winter','newyear','birthday','thanks'],length:['brief','normal','long'],
 motif:['winter','seal','paper','secret','crystal','flake','melody','lantern','ribbon','ornament','route','constellation','collective-light'],
 intention:['legacy','comfort','wonder','sharing'],winter:['legacy','gentle','sparkling'],
 alba:['legacy','star','globe','lantern'],theme:['warm','aurora','golden']
};
const layouts=['triptych','medallion','postcard'],ribbons=['crimson','ivory','forest'];
function validate(value){
 if(!value || typeof value!=='object'||Object.keys(value).length!==Object.keys(options).length+1 ||
 !Number.isInteger(value.progress)||value.progress<0||value.progress>4)throw Error('INVALID_BRIEF');
 for(const [key,allowed] of Object.entries(options))if(!allowed.includes(value[key]))throw Error('INVALID_BRIEF');
 return value;
}
function build(context,state,index){
 const raw={...context,motif:context.rewards?.[index%Math.max(context.rewards.length,1)]?.id,
 intention:state.choices?.intention,winter:state.choices?.winterMethod,alba:['star','globe','lantern'][state.choices?.giftChoice],theme:state.theme};
 const brief={progress:['wishes','snow','gifts','tree'].filter(k=>state.chapters?.[k]).length};
 for(const [k,values] of Object.entries(options))brief[k]=values.includes(raw[k])?raw[k]:values[0];
 return validate(brief);
}
function result(value){
 if(!value || Object.keys(value).sort().join(',')!=='layout,message,ribbon'||typeof value.message!=='string'||
 value.message.trim().length<4||value.message.length>600||/[<>\x00-\x08]/.test(value.message)||!layouts.includes(value.layout)||!ribbons.includes(value.ribbon))throw Error('INVALID_EDITION');
 return {message:value.message.trim(),layout:value.layout,ribbon:value.ribbon};
}
root.VillageBrief=Object.freeze({build,validate,result,layouts,ribbons});
})(globalThis);
