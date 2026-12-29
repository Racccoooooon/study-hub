// Fotos aller Seiten auf Deutsch, Handy und Laptop; meldet seitliches Überlaufen, kleine Knöpfe und fehlende Übersetzungen.
import {createRequire} from 'node:module';import fs from 'node:fs';import {up,sql} from './server.mjs';
const {chromium,devices}=createRequire('/usr/lib/')('playwright');const s=await up(),br=await chromium.launch(),SHOT=process.env.SHOT,wait=ms=>new Promise(r=>setTimeout(r,ms));
sql(`insert into private.start_codes(code_hash) values(private.hash_code('AAA'))`);
const dev=async o=>{const c=await br.newContext({locale:'de-DE',...o}),p=await c.newPage();p.setDefaultTimeout(8000);await p.goto(s.url);return p};
const su=async(p,code,n,u,pw)=>{await p.click('[data-c=signup]');await p.fill('#gCode',code);await p.click('#gate form .go');await p.waitForSelector('#gName');await p.fill('#gName',n);await p.fill('#gUser',u);await p.fill('#gPw',pw);await p.click('#gate form .go')};
const check=async(p,n)=>{const r=await p.evaluate(()=>{const o=[];const W=innerWidth;if(document.documentElement.scrollWidth>W+1)o.push('Überlauf '+document.documentElement.scrollWidth);for(const b of document.querySelectorAll('#view button,#view a.btn,#gate button')){const r=b.getBoundingClientRect();if(r.width&&r.height<40)o.push('klein '+Math.round(r.height)+' '+b.innerText.slice(0,20))}
 const w=document.createTreeWalker(document.querySelector('#gate:not([hidden])')||document.querySelector('#view'),4);let x;while(x=w.nextNode()){const t=x.textContent.trim();if(/\b(the|your|you|and|with|for|not|from|this|add|save|today|learn|days?|cards?|test)\b/i.test(t)&&!x.parentElement.closest('.uc,.notes'))o.push('EN: '+t.slice(0,90))}return [...new Set(o)]});if(r.length)console.log(n+'\n   '+r.slice(0,14).join('\n   '));if(SHOT)await p.screenshot({path:`${SHOT}/de-${n}.png`,fullPage:true})};
try{
const ph=devices['iPhone 15'],mum=await dev(ph);await check(mum,'h-login');await su(mum,'AAA','Mia','m@example.org','geheim-123');await mum.waitForSelector('#fKid');await check(mum,'h-familie-anlegen');await mum.fill('#fKid','Tom');await mum.click('#gate form .go');await mum.waitForSelector('[data-c=consent]');await wait(400);await check(mum,'h-zustimmung');
await mum.click('[data-c=consent][data-on]');await mum.waitForSelector('[data-c=import]:not([disabled])');await mum.click('[data-c=import]');await mum.fill('#iT',fs.readFileSync(process.env.BACKUP,'utf8'));await mum.locator('form[data-f=import] .go').click();await mum.locator('.kpis >> text=Karten').first().waitFor();await wait(600);await mum.click('#mbox .go');
await mum.click('[data-c=invite][data-role=student]');const code=await mum.locator('.code').innerText();await mum.click('[data-a=close]');await wait(500);await check(mum,'h-familie');
const kid=await dev(ph);await su(kid,code,'Tom','tom.8','passwort-1');await wait(1500);if(await kid.locator('[data-a=tourend]').count())await kid.click('[data-a=tourend]');
for(const v of ['today','study','subjects','review','games','plan','profile','learn','family']){await kid.goto(s.url+'/#'+v);await wait(350);await check(kid,'k-'+v)}
for(const v of ['rewards','settings']){await kid.goto(s.url+'/#profile');await wait(250);await kid.click('[data-a=ptab][data-v='+v+']');await wait(200);await check(kid,'k-profil-'+v)}
await kid.click('[data-a=ptab][data-v=progress]');
const lap=await dev({viewport:{width:1280,height:800}});await lap.fill('#gUser','m@example.org');await lap.fill('#gPw','geheim-123');await lap.click('#gate form .go');await lap.waitForSelector('#rT');await wait(400);await check(lap,'l-familie');
}catch(e){console.log('ABBRUCH',e.message.slice(0,400))}
await br.close();s.down();process.exit(0);
