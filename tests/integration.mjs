import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import path from 'node:path';
import {existsSync} from 'node:fs';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:5173';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Run these disposable-account tests on a local server only.');
const dbFile=process.env.FORETRACK_DB_PATH||path.join(process.cwd(),'data','foretrack.sqlite');
const send=(endpoint,method='GET',body,cookie='',origin=base)=>fetch(base+endpoint,{method,redirect:'manual',headers:{Origin:origin,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
test('Registration, password login, protected CRUD, account isolation, and logout',async()=>{
 const emailA=`qa-${randomUUID()}@example.test`,emailB=`qa-${randomUUID()}@example.test`;const password='ForeTrack-test-'+randomUUID();let database;
 try{
 for(const page of ['/dashboard','/courses','/tee-times','/rounds'])assert.equal((await send(page)).status,307);
 for(const m of ['GET','POST','PUT','DELETE'])assert.equal((await send('/api/records',m,m==='GET'?undefined:{})).status,401);
 assert.equal((await send('/api/courses?q=Bethpage')).status,401);
 assert.equal((await send('/api/auth/register','POST',{name:'QA',email:emailA,password:'short'})).status,400);
 const accountA=await send('/api/auth/register','POST',{name:'QA Golfer A',email:emailA,password});assert.equal(accountA.status,201);const a=accountA.headers.get('set-cookie').split(';')[0];assert.match(accountA.headers.get('set-cookie'),/httponly/i);assert.doesNotMatch(accountA.headers.get('set-cookie'),/expires=|max-age=/i);
 for(const page of ['/dashboard','/courses','/tee-times','/rounds']){const response=await send(page,'GET',undefined,a);assert.equal(response.status,200);assert.match(await response.text(),/QA Golfer A/);}
 const accountB=await send('/api/auth/register','POST',{name:'QA Golfer B',email:emailB,password});assert.equal(accountB.status,201);const b=accountB.headers.get('set-cookie').split(';')[0];
 assert.equal((await send('/api/auth/register','POST',{name:'Duplicate',email:emailA,password})).status,409);
 assert.equal((await send('/api/auth/login','POST',{email:emailA,password:'wrong-password'})).status,401);
 const input={kind:'round',course:'QA Golf Course',location:'Local test',date:'2026-11-01',time:'',holes:18,score:88,par:72,notes:'Test-only record'};
 const created=await send('/api/records','POST',input,a);assert.equal(created.status,201);const record=await created.json();
 assert((await (await send('/api/records','GET',undefined,a)).json()).some(r=>r.id===record.id));
 assert.equal((await (await send('/api/records','GET',undefined,b)).json()).length,0);
 assert.equal((await send('/api/records','PUT',{...record,score:1},b)).status,404);
 assert.equal((await send('/api/records','DELETE',{id:record.id},b)).status,404);
 assert.equal((await send('/api/records','PUT',{...record,score:82},a)).status,200);
 assert.equal((await (await send('/api/records','GET',undefined,a)).json()).find(r=>r.id===record.id).score,82);
 assert.equal((await send('/api/records','PUT',{...record,date:'2026-02-30'},a)).status,400);
 assert.equal((await send('/api/records','POST',input,a,'https://untrusted.example')).status,403);
 assert.equal((await send('/api/records','DELETE',{id:record.id},a)).status,200);
 assert.equal((await (await send('/api/records','GET',undefined,a)).json()).length,0);
 const tee=await send('/api/records','POST',{...input,kind:'tee',date:'2026-12-15',time:'10:30',score:null,par:null},a);assert.equal(tee.status,201);const t=await tee.json();assert.equal((await send('/api/records','PUT',{...t,kind:'round',date:'2026-11-01',score:90},a)).status,200);
 const logout=await send('/api/auth/logout','POST',{},a);assert.equal(logout.status,303);assert.equal((await send('/api/records','GET',undefined,a)).status,401);
 const login=await send('/api/auth/login','POST',{email:emailA,password});assert.equal(login.status,200);const renewed=login.headers.get('set-cookie').split(';')[0];assert.notEqual(renewed,a);assert.equal((await send('/api/records','GET',undefined,renewed)).status,200);
 database=new DatabaseSync(dbFile);const stored=database.prepare('SELECT password_hash FROM users WHERE email=?').get(emailA);assert.notEqual(stored.password_hash,password);assert.match(stored.password_hash,/^[a-f0-9]{32}:[a-f0-9]{128}$/);
 }finally{
 if(existsSync(dbFile)){database??=new DatabaseSync(dbFile);database.exec('PRAGMA foreign_keys=ON');database.prepare('DELETE FROM users WHERE email IN (?,?)').run(emailA,emailB);database.close();}
 }
});
