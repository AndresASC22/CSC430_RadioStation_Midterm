'use strict';
const { test, before, after }=require('node:test');const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'waveform-lab5-'));
const port=18431;let processApi;
async function ready(){for(let i=0;i<80;i++){try{const r=await fetch(`http://localhost:${port}/api/shows`);if(r.ok)return;}catch{}await new Promise(r=>setTimeout(r,80));}throw new Error('service failed to start');}
before(async()=>{processApi=spawn(process.execPath,[path.join(__dirname,'../web_service/server.js')],{env:{...process.env,API_PORT:String(port),LAB5_DB:path.join(tmp,'test.sqlite')},stdio:'ignore'});await ready();});
after(()=>{processApi.kill();fs.rmSync(tmp,{recursive:true,force:true});});
test('GET /api/shows reads four show rows from SQLite',async()=>{const r=await fetch(`http://localhost:${port}/api/shows`);assert.equal(r.status,200);const j=await r.json();assert.equal(j.shows.length,4);assert.equal(j.shows[0].title,'Morning Frequency');});
test('GET /api/content includes database-backed shows',async()=>{const r=await fetch(`http://localhost:${port}/api/content`);const j=await r.json();assert.equal(j.shows.length,4);assert.equal(j.hosts.length,3);});
test('POST /api/requests persists a valid song request in SQLite',async()=>{const body={name:'Test Listener',email:'test@example.com',type:'song request',message:'Please play a test song'};const r=await fetch(`http://localhost:${port}/api/requests`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,201);const j=await r.json();assert.equal(j.success,true);const {DatabaseSync}=require('node:sqlite');const d=new DatabaseSync(path.join(tmp,'test.sqlite'));const row=d.prepare('SELECT * FROM song_requests WHERE id=?').get(j.id);assert.equal(row.message,body.message);d.close();});
test('POST /api/requests rejects invalid email',async()=>{const r=await fetch(`http://localhost:${port}/api/requests`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Test',email:'bad',type:'song request',message:'hello'})});assert.equal(r.status,400);});
test('POST /api/requests rejects malformed JSON',async()=>{const r=await fetch(`http://localhost:${port}/api/requests`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{bad'});assert.equal(r.status,400);});
test('unknown endpoint returns 404',async()=>{const r=await fetch(`http://localhost:${port}/api/missing`);assert.equal(r.status,404);});
