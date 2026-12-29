// Lokaler Ersatz für Supabase: echtes Postgres + echtes PostgREST + kleine Anmeldung. Nur für Tests.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync,spawn} from 'node:child_process';import {createClient} from '@supabase/supabase-js';
import {handle} from '../supabase/functions/account/handler.js';
const root=path.resolve(import.meta.dirname,'..'),PG=['-h','/tmp/pgt','-p','5499','-U','postgres'],DB='hubtest',SECRET='local-test-secret-local-test-secret-123',PORT=8123,PR=8124;
export const sql=q=>execFileSync('psql',[...PG,'-d',DB,'-v','ON_ERROR_STOP=1','-qAt','-c',q],{encoding:'utf8'}).trim();
const b64=x=>Buffer.from(typeof x==='string'?x:JSON.stringify(x)).toString('base64url');
export const jwt=(role,sub,exp=3600)=>{const h=b64({alg:'HS256',typ:'JWT'})+'.'+b64({role,sub,aud:role,exp:Math.floor(Date.now()/1000)+exp});return h+'.'+crypto.createHmac('sha256',SECRET).update(h).digest('base64url')};
const users=new Map(),refresh=new Map();export const net={down:false,calls:[]};
export async function up(){
 const run=(db,...a)=>execFileSync('psql',[...PG,'-d',db,'-v','ON_ERROR_STOP=1','-q',...a],{stdio:['ignore','ignore','inherit']});
 run('postgres','-c',`drop database if exists ${DB} with (force)`);run('postgres','-c',`create database ${DB}`);
 const d=process.env.DBDIR;for(const f of ['000_local_stub','001_schema','002_access','003_functions','004_import','005_app','006_accounts','007_recovery'])run(DB,'-f',`${d}/${f}.sql`);
 run(DB,'-c',`create or replace function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid $$;
  do $$ begin if not exists(select 1 from pg_roles where rolname='authenticator') then create role authenticator login noinherit; end if; end $$; grant anon,authenticated,service_role to authenticator; grant usage on schema public to anon,authenticated,service_role;`);
 fs.writeFileSync('/tmp/pgt/pr.conf',`db-uri="postgres://authenticator@/${DB}?host=/tmp/pgt&port=5499"\ndb-schemas="public"\ndb-anon-role="anon"\njwt-secret="${SECRET}"\nserver-port=${PR}\nserver-host="127.0.0.1"\n`);
 const pr=spawn(process.env.POSTGREST,['/tmp/pgt/pr.conf'],{stdio:['ignore','ignore',fs.openSync('/tmp/pgt/pr.log','w')]});
 for(let i=0;i<50;i++){try{if((await fetch(`http://127.0.0.1:${PR}/`)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 const admin=createClient(`http://127.0.0.1:${PORT}`,jwt('service_role'),{auth:{persistSession:false,autoRefreshToken:false}});
 const userOf=u=>({id:u.id,aud:'authenticated',role:'authenticated',email:u.email,user_metadata:u.meta,app_metadata:{},created_at:'2026-01-01T00:00:00Z'});
 const session=u=>{const t=crypto.randomUUID();refresh.set(t,u);return {access_token:jwt('authenticated',u.id,net.ttl||3600),token_type:'bearer',expires_in:net.ttl||3600,expires_at:Math.floor(Date.now()/1000)+(net.ttl||3600),refresh_token:t,user:userOf(u)}};
 const who=req=>{const p=(req.headers.authorization||'').split('.')[1];return p?[...users.values()].find(u=>u.id===JSON.parse(Buffer.from(p,'base64url')).sub):null};
 const srv=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');const bufs=[];for await(const c of req)bufs.push(c);const body=Buffer.concat(bufs);
  const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  const json=(s,o)=>{res.writeHead(s,{'content-type':'application/json',...cors});res.end(JSON.stringify(o))};
  const api=/^\/(rest|auth|functions)\/v1/.test(u.pathname);
  if(api&&net.down&&req.headers['user-agent']?.includes('Mozilla'))return req.socket.destroy();
  if(api)net.calls.push(req.method+' '+u.pathname);
  if(u.pathname.startsWith('/rest/v1')){const h={...req.headers};delete h.host;delete h.connection;delete h['content-length'];delete h['accept-encoding'];if(h.authorization==='Bearer anonkey')delete h.authorization;
   const r=await fetch(`http://127.0.0.1:${PR}${u.pathname.slice(8)}${u.search}`,{method:req.method,headers:h,body:['GET','HEAD'].includes(req.method)?undefined:body});const o=Object.fromEntries(r.headers);delete o['content-encoding'];delete o['transfer-encoding'];delete o['content-length'];res.writeHead(r.status,{...o,...cors});return res.end(Buffer.from(await r.arrayBuffer()))}
  if(u.pathname.startsWith('/auth/v1')){const p=u.pathname.slice(8),j=body.length?JSON.parse(body):{};
   if(p==='/token'){if(u.searchParams.get('grant_type')==='password'){const x=users.get(j.email);return x&&x.pw===j.password?json(200,session(x)):json(400,{code:'invalid_credentials',msg:'Invalid login credentials'})}const x=refresh.get(j.refresh_token);return x?json(200,session(x)):json(400,{code:'refresh_token_not_found',msg:'Invalid Refresh Token'})}
   if(p==='/user'){const x=who(req);if(!x)return json(401,{msg:'no'});if(req.method==='PUT'&&j.password)x.pw=j.password;return json(200,userOf(x))}
   if(p==='/logout'){res.writeHead(204,cors);return res.end()}
   if(p==='/admin/users'&&req.method==='POST'){if(users.has(j.email))return json(422,{code:'email_exists',msg:'A user with this email address has already been registered'});const x={id:crypto.randomUUID(),email:j.email,pw:j.password,meta:j.user_metadata||{}};users.set(j.email,x);sql(`insert into auth.users(id,email) values('${x.id}','${x.email}')`);return json(200,userOf(x))}
   if(p.startsWith('/admin/users/')){const x=[...users.values()].find(y=>y.id===p.split('/')[3]);if(!x)return json(404,{msg:'User not found'});if(req.method==='DELETE'){users.delete(x.email);sql(`delete from auth.users where id='${x.id}'`);return json(200,{})}if(j.password)x.pw=j.password;return json(200,userOf(x))}
   return json(404,{})}
  if(u.pathname==='/functions/v1/account'){const r=await handle(new Request('http://x/',{method:req.method,headers:req.headers,body:req.method==='POST'?body:undefined}),admin);res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(await r.text())}
  let f=path.join(root,'dist-local',u.pathname==='/'?'index.html':u.pathname);if(!fs.existsSync(f)){res.writeHead(404);return res.end()}
  res.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))});
 await new Promise(r=>srv.listen(PORT,'127.0.0.1',r));
 return {url:`http://127.0.0.1:${PORT}`,down(){pr.kill();srv.close();srv.closeAllConnections()}}}
