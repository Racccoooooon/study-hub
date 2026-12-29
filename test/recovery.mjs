// Passwort vergessen mit Ersatzcode
import {createRequire} from 'node:module';import {up,sql} from './server.mjs';
const {chromium,devices}=createRequire('/usr/lib/')('playwright');const s=await up(),br=await chromium.launch();let bad=0;const t=(n,c)=>{if(!c)bad++;console.log((c?'✓ ':'✗ ')+n)};
try{sql(`insert into private.start_codes(code_hash) values(private.hash_code('AAA'))`);
const c=await br.newContext({...devices['iPhone 15'],locale:'de-DE'}),p=await c.newPage();p.setDefaultTimeout(8000);const shot=n=>p.screenshot({path:process.env.SHOT+'/rec-'+n+'.png'});
await p.goto(s.url);await p.click('[data-c=signup]');await p.fill('#gCode','AAA');await p.click('#gate form .go');await p.fill('#gName','Mia');await p.fill('#gUser','m@example.org');await p.fill('#gPw','geheim-123');await p.click('#gate form .go');await p.fill('#fKid','Tom');await p.click('#gate form .go');
await p.locator('text=Du hast noch keinen').waitFor();t('Hinweis, dass der Ersatzcode fehlt',true);await p.locator('[data-c=recovery]').scrollIntoViewIfNeeded();await shot('1');
await p.click('[data-c=recovery]');const code=await p.locator('#mbox .code').innerText();t('Code in vier Gruppen',/^([0-9A-F]{5}-){3}[0-9A-F]{5}$/.test(code));await shot('2');await p.click('#mbox [data-a=close].ghost');
await p.locator('text=Erstellt am').waitFor();t('nur als Prüfwert gespeichert',sql(`select count(*) from private.recovery_codes where encode(code_hash,'escape') like '%${code.slice(0,5)}%'`)==='0');
const q=await (await br.newContext({...devices['iPhone 15'],locale:'de-DE'})).newPage();q.setDefaultTimeout(8000);await q.goto(s.url);await q.click('[data-c=forgot]');await q.screenshot({path:process.env.SHOT+'/rec-3.png'});
const go=async(m,k,w)=>{await q.fill('#gUser',m);await q.fill('#gCode',k);await q.fill('#gPw',w);await q.click('#gate form .go');await q.waitForTimeout(500);return q.locator('#gErr').innerText().catch(()=>'')};
t('falscher Code abgelehnt',/passen nicht/.test(await go('m@example.org','11111-22222-33333-44444','neues-456')));t('falsche Adresse, gleiche Meldung',/passen nicht/.test(await go('x@example.org',code,'neues-456')));
await go('M@example.org',code.toLowerCase().replaceAll('-',' '),'neues-456');await q.locator('text=Du hast noch keinen').waitFor();t('neues Passwort gesetzt und angemeldet',true);
const lg=async(w)=>{const r=await (await br.newContext({locale:'de-DE'})).newPage();r.setDefaultTimeout(8000);await r.goto(s.url);await r.fill('#gUser','m@example.org');await r.fill('#gPw',w);await r.click('#gate form .go');await r.waitForTimeout(900);return r.locator('#gate').isHidden()};
t('altes Passwort gilt nicht mehr',!await lg('geheim-123'));t('neues Passwort gilt',await lg('neues-456'));
const r=await fetch(s.url+'/functions/v1/account',{method:'POST',body:JSON.stringify({action:'recover',email:'m@example.org',code,password:'drittes-789'})});t('Code gilt nur einmal',r.status===403);
}catch(e){bad++;console.log('ABBRUCH',e.message.slice(0,400))}
await br.close();s.down();process.exit(bad?1:0);
