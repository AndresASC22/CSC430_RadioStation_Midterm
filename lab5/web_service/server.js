'use strict';
// CSC430 Lab 5: independent REST middleware using a real SQLite database.
// Node 22.13+ is required for the built-in node:sqlite module.
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { URL } = require('node:url');

const PORT = Number(process.env.API_PORT || 8081);
const DATABASE_PATH = process.env.LAB5_DB || path.join(__dirname, 'waveform.sqlite');
fs.mkdirSync(path.dirname(DATABASE_PATH), { recursive: true });
const db = new DatabaseSync(DATABASE_PATH);
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS shows (
 id INTEGER PRIMARY KEY, title TEXT NOT NULL, day TEXT NOT NULL,
 start TEXT NOT NULL, end TEXT NOT NULL, host TEXT NOT NULL, genre TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS song_requests (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
 email TEXT NOT NULL, type TEXT NOT NULL, message TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (datetime('now'))
);`);
const seed = [
  [1,'Morning Frequency','Monday–Friday','08:00','10:00','Jordan Lee','Music & news'],
  [2,'Midday Mix','Monday–Friday','12:00','14:00','Taylor Morgan','Pop & requests'],
  [3,'Evening Sessions','Monday–Friday','18:00','20:00','Casey Rivera','Indie & interviews'],
  [4,'Weekend Spotlight','Saturday','11:00','13:00','Jordan Lee','Community']
];
const insertShow = db.prepare('INSERT OR IGNORE INTO shows (id,title,day,start,end,host,genre) VALUES (?,?,?,?,?,?,?)');
seed.forEach(row => insertShow.run(...row));
const getShows = db.prepare('SELECT id,title,day,start,end,host,genre FROM shows ORDER BY id');
const insertRequest = db.prepare('INSERT INTO song_requests (name,email,type,message) VALUES (?,?,?,?)');
const getRequest = db.prepare('SELECT id,name,email,type,message,created_at FROM song_requests WHERE id=?');
const hosts = [
 {name:'Jordan Lee',role:'Morning & weekend host',bio:'Brings local stories and a lively mix of music to the station.'},
 {name:'Taylor Morgan',role:'Midday host',bio:'Curates upbeat playlists and takes listener requests.'},
 {name:'Casey Rivera',role:'Evening host',bio:'Features independent artists and interviews.'}
];
const announcements = [
 {title:'Welcome to our new website',date:'2026-11-07',body:'Browse shows, meet the hosts, and send us your song requests.'},
 {title:'Weekend Spotlight',date:'2026-11-07',body:'Explore community stories every Saturday at 11 AM.'}
];
function send(res,status,payload,origin){
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(origin==='http://localhost:3000'||origin==='http://127.0.0.1:3000'){
 headers['Access-Control-Allow-Origin']=origin;headers['Vary']='Origin';
 headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS';headers['Access-Control-Allow-Headers']='Content-Type';}
 res.writeHead(status,headers);res.end(JSON.stringify(payload));
}
function handler(req,res){
 const url=new URL(req.url,'http://localhost'); const origin=req.headers.origin;
 if(req.method==='OPTIONS') return send(res,204,null,origin);
 if(req.method==='GET' && url.pathname==='/api/shows') return send(res,200,{shows:getShows.all()},origin);
 // Compatibility endpoint for the original Waveform app; its show entries are queried from SQLite.
 if(req.method==='GET' && url.pathname==='/api/content') return send(res,200,{shows:getShows.all(),hosts,announcements},origin);
 if(req.method==='POST' && url.pathname==='/api/requests'){
  let raw='';let tooLarge=false;
  req.on('data',b=>{raw+=b;if(raw.length>12000)tooLarge=true;});
  return req.on('end',()=>{
   if(tooLarge)return send(res,413,{error:'Request too large'},origin);
   let body;try{body=JSON.parse(raw);}catch{return send(res,400,{error:'Invalid JSON'},origin);}
   if(!body||typeof body!=='object'||Array.isArray(body))return send(res,400,{error:'Expected a JSON object'},origin);
   const name=typeof body.name==='string'?body.name.trim():'';
   const email=typeof body.email==='string'?body.email.trim():'';
   const type=typeof body.type==='string'?body.type:'';
   const message=typeof body.message==='string'?body.message.trim():'';
   if(name.length<2||name.length>80||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||message.length<3||message.length>1000||!['message','song request'].includes(type)){
    return send(res,400,{error:'Enter a valid name, email, type, and message (3–1000 characters).'},origin);
   }
   try {const saved=insertRequest.run(name,email,type,message);
    return send(res,201,{success:true,id:Number(saved.lastInsertRowid),message:'Message received and saved. Thank you!'},origin);
   }catch(err){console.error('DB insert failed',err);return send(res,500,{error:'Unable to save request'},origin);}
  });
 }
 return send(res,404,{error:'Endpoint not found'},origin);
}
if(require.main===module)http.createServer(handler).listen(PORT,'127.0.0.1',()=>console.log(`Web service: http://localhost:${PORT}`));
module.exports={handler,db,DATABASE_PATH};
