// Kurzer Test gegen den echten Server. CODE=frischer Startcode, BACKUP=Backup-Datei. Räumt am Ende selbst auf.
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const {chromium,devices}=createRequire('/usr/lib/')('playwright');const d=path.resolve(import.meta.dirname,'../dist');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=path.join(d,u==='/'?'index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(8125);
const U=process.env.SITE||'http://127.0.0.1:8125',tag=Date.now().toString(36);let ok=0,bad=0;const t=(n,c,x='')=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+n+(c?'':'  '+x))};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms=12000)=>{const e=Date.now()+ms;while(Date.now()<e){try{const v=await f();if(v)return v}catch{}await wait(150)}};
const br=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1'}}),errs=[],pages=[];
const dev=async(n,o={})=>{const c=await br.newContext({locale:'en-ZA',...o}),p=await c.newPage();p.setDefaultTimeout(12000);p.n=n;pages.push(p);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(n+' '+m.text()));await p.goto(U);return p};
const txt=p=>p.evaluate(()=>document.body.innerText),has=(p,re)=>until(async()=>re.test(await txt(p)));
const signup=async(p,code,name,user,pw)=>{await p.click('[data-c=signup]');await p.fill('#gCode',code);await p.click('form .go');await p.waitForSelector('#gName');await p.fill('#gName',name);await p.fill('#gUser',user);await p.fill('#gPw',pw);await p.click('form .go')};
try{
 const mum=await dev('Mutter');await signup(mum,process.env.CODE,'Test-Mutter',`test-${tag}@example.org`,'Probe-'+tag+'-1');await mum.waitForSelector('#fKid');await mum.fill('#fKid','Testkind');await mum.click('form .go');await mum.waitForSelector('[data-c=consent][data-on]');t('Elternkonto und Familie',true);
 await mum.click('[data-c=consent][data-on]');t('Zustimmung',await has(mum,/Saved to your family account/));
 await mum.click('[data-c=import]');await mum.fill('#iT',fs.readFileSync(process.env.BACKUP,'utf8'));let x=Date.now();await mum.locator('form[data-f=import] .go').click();t('Backup eingespielt',await has(mum,/Import finished/i));console.log('  Dauer',Date.now()-x,'ms');await mum.locator('#mbox .go').click();
 await mum.click('[data-c=invite][data-role=student]');const code=await mum.locator('.code').innerText();await mum.click('[data-a=close]');
 const kid=await dev('Kind',devices['iPhone 15']);await signup(kid,code,'Testkind','test-'+tag,'Kind-'+tag+'-1');t('Kind ohne E-Mail angemeldet, sieht Stand',await has(kid,/Cadet|Agent|Specialist|Elite|Veteran/),(await txt(kid)).slice(0,300));
 if(await kid.locator('[data-a=tourend]').count())await kid.click('[data-a=tourend]');
 await kid.locator('[data-a=hwadd]').first().click();await kid.locator('#mbox input:not([type=date])').first().fill('Livetest');await kid.locator('#mbox .go').first().click();await wait(4000);
 const lap=await dev('Laptop',{locale:'de-DE'});await lap.fill('#gUser','test-'+tag);await lap.fill('#gPw','Kind-'+tag+'-1');x=Date.now();await lap.click('form .go');t('zweites Gerät sieht Aufgabe',await has(lap,/Livetest/),(await txt(lap)).slice(0,300));console.log('  Dauer',Date.now()-x,'ms');
 await mum.goto(U.replace(/\/$/,'')+'/#today');await wait(3200);await mum.goto(U.replace(/\/$/,'')+'/#family');await mum.waitForSelector('#kP');await mum.fill('#kP','Neu-'+tag+'-22');await mum.click('form[data-f=kidpw] .go');t('Elternteil setzt Kinderpasswort',await has(mum,/New password set/));
 const k2=await dev('Kind neu');await k2.fill('#gUser','test-'+tag);await k2.fill('#gPw','Neu-'+tag+'-22');await k2.click('form .go');t('neues Passwort gilt',await has(k2,/Livetest/));
 await mum.click('[data-c=recovery]');const rc=await mum.locator('#mbox .code').innerText();
 const m2=await dev('Mutter neu');await m2.click('[data-c=forgot]');await m2.fill('#gUser',`test-${tag}@example.org`);await m2.fill('#gCode','00000-00000-00000-00000');await m2.fill('#gPw','Probe-'+tag+'-2');await m2.click('#gate form .go');t('falscher Ersatzcode abgelehnt',await has(m2,/do not match/));
 await m2.fill('#gCode',rc);await m2.click('#gate form .go');t('Passwort mit Ersatzcode neu gesetzt',await has(m2,/You do not have one yet/));
 await m2.click('[data-c=wipe]');await m2.click('[data-c=wipeok]');t('Profil löschen',await has(m2,/Add a child/i));
 await m2.click('[data-c=closeacc]');await m2.fill('#gPw','Probe-'+tag+'-2');await m2.click('#gate form .danger');t('Konto löschen',await has(m2,/I have a code/));
}catch(e){bad++;console.log('ABBRUCH',e.message.slice(0,300));for(const p of pages)console.log(p.n,(await txt(p)).slice(0,300))}
console.log(errs.slice(0,10).join('\n'));console.log(`${ok} ok, ${bad} Fehler`);await br.close();srv.close();process.exit(bad?1:0);
