'use strict';
// Separate web application project: presents HTML/CSS/JS and consumes REST API on port 8081.
const http=require('node:http');const fs=require('node:fs');const path=require('node:path');
const ROOT=path.join(__dirname,'public'); const PORT=Number(process.env.WEB_PORT||3000);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
http.createServer((req,res)=>{
 if(req.method!=='GET'){res.writeHead(405);return res.end('Method not allowed');}
 const p=decodeURIComponent((req.url||'/').split('?')[0]);
 const full=path.resolve(ROOT,'.'+(p==='/'?'/index.html':p));
 if(!full.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end('Forbidden');}
 fs.readFile(full,(e,b)=>{if(e){res.writeHead(404);return res.end('Not found');}
 res.writeHead(200,{'Content-Type':types[path.extname(full)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(b);});
}).listen(PORT,'127.0.0.1',()=>console.log(`Web application: http://localhost:${PORT}`));
