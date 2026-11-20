const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { pipeline } = require('node:stream');

const root = path.resolve(__dirname, '../site');
const types = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',md:'text/plain; charset=utf-8',txt:'text/plain; charset=utf-8',webp:'image/webp',avif:'image/avif',png:'image/png',mp4:'video/mp4',mp3:'audio/mpeg',woff2:'font/woff2'};
const port = Number(process.env.PORT || 8080);
const server = http.createServer(async (req,res)=>{
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  let route;
  try { route = decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
  catch { return res.writeHead(400).end(); }
  if (route === '/v2-integrated/' || route === '/v2-integrated/index.html') return res.writeHead(302,{Location:'/'}).end();
  if (route === '/') route='/index.html';
  if (route.includes('\\') || route.includes('\0') || route.includes(':') || route.split('/').some(s=>s.startsWith('.'))) return res.writeHead(400).end();
  let file=path.resolve(root,'.'+route);
  if (!file.startsWith(root+path.sep)) return res.writeHead(404).end();
  let status=200,stat;
  try { stat=await fs.promises.stat(file); if(!stat.isFile()) throw Error(); }
  catch { file=path.join(root,'404.html');stat=await fs.promises.stat(file);status=404; }
  const ext=path.extname(file).slice(1);
  const headers={'Content-Type':types[ext]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'};
  let start=0,end=stat.size-1;
  if (status===200 && (ext==='mp3'||ext==='mp4')){
    headers['Accept-Ranges']='bytes';
    if(req.headers.range){
      const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if(!m || +m[1]>end || (m[2] && +m[2]<+m[1]))return res.writeHead(416,{'Content-Range':'bytes */'+stat.size}).end();
      start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));status=206;headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`;
    }
  }
  res.writeHead(status,{...headers,'Content-Length':end-start+1});
  if(req.method==='HEAD'||!stat.size)return res.end();
  pipeline(fs.createReadStream(file,{start,end}),res,()=>{});
});
server.listen(port,'127.0.0.1',()=>console.log('Le Village des Lumières · http://127.0.0.1:'+server.address().port+'/'));
