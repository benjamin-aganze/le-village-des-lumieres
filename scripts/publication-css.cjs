'use strict';
const path=require('node:path').posix;
const {slots}=require('../site/v2-integrated/publication-catalogue.json');
const ids=new Map(Object.entries(slots).map(([id,s])=>['/'+s.path,id]));
module.exports=function publicationCSS(text,file) {
  return text.replace(/url\((['"]?)([^)'"]+)\1\)/g,(original,_quote,url)=>{
    if(/^(?:data:|https?:|blob:|#)/i.test(url))return original;
    const id=ids.get(path.resolve('/',path.dirname(file),url));
    return id?'var(--'+id+', '+original+')':original;
  });
};
