import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const types={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',jpg:'image/jpeg',avif:'image/avif',woff2:'font/woff2',webp:'image/webp',png:'image/png',mp4:'video/mp4',mp3:'audio/mpeg'};
const server=http.createServer(async(req,res)=>{
 try{
  const u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!['GET','HEAD'].includes(req.method)||u.includes('\\')||u.includes(':')||u.split('/').some(x=>x.startsWith('.')))throw Error();
  const internal=u.startsWith('/v5/');
  const material=/^\/v5\/material-factory\/renders\/web\/(etabli|moulin-beauty|poste-(beauty|emission|vitrage-(25|50|75))|vanne-(corps|roue-[04])|raccord-beauty)\.webp$/.test(u);
  const design=/^\/v5\/design-system\/(chromatic\.mjs|media\/(givre|laiton|noel|nuit|mira(-25|-50|-75|-100)?)\.webp)$/.test(u);
  if(internal&&!/^\/v5\/reseau\/photos\/[a-z0-9-]+\.jpg$/.test(u)&&!design&&!material&&!/^\/v5\/design-lab\/images\/verriere-(640|1200)\.webp$/.test(u)&&!/^\/v5\/(reseau\/[a-z-]+\.(mjs|js|css)|light-network\/engine\/[a-z]+\.mjs)$/.test(u))throw Error();
  const file=path.join(root,internal?'':'site',u==='/'?'index.html':u);
  let body=await fs.readFile(file);
  if(file.endsWith('index.html')&&process.env.VDL_RESEAU!=='off')body=Buffer.from(body.toString().replace('<script defer src="v2-integrated/village-core.js">','<script defer src="/v5/reseau/photo-compat.js"></script><script defer src="v2-integrated/village-core.js">').replace('</head>',`<style>html[data-reseau-active] .app-shell{visibility:hidden}html[data-reseau-active] body{background:#101827}</style><script>if(['#reseau-des-lumieres','#echoppes-v5'].includes(location.hash))document.documentElement.setAttribute('data-reseau-active','')</script></head>`).replace('</body>','<link rel="stylesheet" href="/v5/reseau/edition-finale.css"><link rel="stylesheet" href="/v5/reseau/finition.css"><script type="module" src="/v5/reseau/route.mjs"></script><script type="module" src="/v5/reseau/village-final.mjs"></script></body>'));
  res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','Content-Security-Policy':"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; frame-src 'self' blob:",'Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(404).end();}
});
server.listen(Number(process.argv[2]||5794),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
