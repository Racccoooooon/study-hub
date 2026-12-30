import {createRequire} from 'node:module';import fs from 'node:fs';import {up,sql,net} from './server.mjs';
const {chromium,devices}=createRequire('/usr/lib/')('playwright');
let ok=0,bad=0;const t=(n,c,x='')=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+n+(c?'':'  '+(typeof x==='string'?x:JSON.stringify(x))))};
const SHOT=process.env.SHOT;const wait=ms=>new Promise(r=>setTimeout(r,ms));
const s=await up(),br=await chromium.launch();
const errs=[];
async function dev(name,o={}){const c=await br.newContext({locale:'en-ZA',timezoneId:'Africa/Johannesburg',...o});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(name+': '+m.text())});p.nm=name;await p.goto(s.url);return p}
const shot=async(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/${n}.png`});
const until=async(f,ms=9000)=>{const e=Date.now()+ms;let v;while(Date.now()<e){try{v=await f();if(v)return v}catch{}await wait(120)}return v};
const txt=p=>p.evaluate(()=>document.body.innerText);
const cnt=q=>+sql(q);
chromium;try{
 sql(`insert into private.start_codes(code_hash,note) values(private.hash_code('START-12345'),'t'),(private.hash_code('OTHER-12345'),'t2')`);
 const mum=await dev('Mutter',{viewport:{width:1280,height:850}});
 await mum.getByText('Sign in').first().waitFor();await shot(mum,'01-login');
 await mum.fill('#gUser','x@y.zz');await mum.fill('#gPw','falsch123');await mum.click('form .go');
 t('falsches Passwort wird erklärt',await until(async()=>(await txt(mum)).includes('Wrong name or password')),await txt(mum));
 await mum.click('[data-c=signup]');await mum.fill('#gCode','nope');await mum.click('form .go');
 t('falscher Code abgelehnt',await until(async()=>(await txt(mum)).includes('not valid')));
 await mum.fill('#gCode','start 12345');await mum.click('form .go');await mum.waitForSelector('#gName');
 await mum.fill('#gName','Mia');await mum.fill('#gUser','mia@example.org');await mum.fill('#gPw','geheim-123');await mum.click('form .go');
 await mum.waitForSelector('#fKid');await mum.fill('#fKid','Tom');await mum.click('form .go');
 await mum.waitForSelector('[data-c=consent]');await wait(300);await shot(mum,'02-familie-neu');
 t('Familie angelegt, Startcode verbraucht',cnt(`select count(*) from private.start_codes where used_at is not null`)===1);
 // Kind
 await mum.click('[data-c=invite][data-role=student]');const code=await mum.locator('.code').innerText();await shot(mum,'03-code');await mum.click('[data-a=close]');
 const kid=await dev('Kind',{...devices['iPhone 15']});
 await kid.click('[data-c=signup]');await kid.fill('#gCode',code.toLowerCase());await kid.click('form .go');await kid.waitForSelector('#gName');await shot(kid,'04-kind-anmelden');
 await kid.fill('#gName','Tom');await kid.fill('#gUser','tom.8');await kid.fill('#gPw','passwort-1');await kid.click('form .go');
 t('Kind wartet auf Zustimmung',await until(async()=>(await txt(kid)).includes('Almost there')),await txt(kid));await shot(kid,'05-warten');
 await mum.click('[data-c=consent][data-on]');t('Zustimmung gespeichert',await until(()=>cnt(`select count(*) from consents where withdrawn_at is null`)===1));
 await kid.click('[data-c=recheck]');t('Kind kommt rein, Tour startet',await until(async()=>(await txt(kid)).includes('STEP 1')||(await txt(kid)).includes('Step 1')),await txt(kid));await shot(kid,'06-tour');
 for(let i=0;i<8;i++){if(await kid.locator('[data-a=tourdone][data-v=example]').count())break;await kid.click('[data-a=tourstep][data-n="1"]')}
 await kid.click('[data-a=tourdone][data-v=example]');
 t('Beispielfach auf dem Server',await until(()=>cnt('select count(*) from cards')>3),sql('select count(*) from subjects'));
 const st=p=>p.locator('.syncmsg').first().innerText().catch(()=>'');
 // Wiederholung
 await kid.goto(s.url+'/#review');await wait(300);await shot(kid,'07-review');
 const nCards=cnt('select count(*) from cards');
 await kid.locator('[data-a=startall],[data-a=startrev]').first().click();await wait(300);await shot(kid,'08-karte');
 let done=0;for(let i=0;i<3;i++){for(let k=0;k<4;k++){if(await kid.locator('[data-a=rate]').count())break;
   if(await kid.locator('#view [data-a=rpick]').count())await kid.locator('#view [data-a=rpick]').first().click();else if(await kid.locator('[data-a=rdunno]').count())await kid.click('[data-a=rdunno]');else if(await kid.locator('#view [data-a=show]').count())await kid.click('#view [data-a=show]');else if(await kid.locator('.opts button').count())await kid.locator('.opts button').first().click();else break;await wait(150)}
  const r=kid.locator('[data-a=rate]:not([disabled])');if(await r.count()){await r.last().click();done++}else if(await kid.locator('#view .go').count()){await kid.locator('#view .go').first().click();done++}await wait(200)}
 t('Wiederholungen am Server',await until(()=>cnt('select count(*) from card_reviews')>=3),sql('select count(*) from card_reviews')+' von '+done);
 const local=()=>kid.evaluate(()=>1);
 await kid.goto(s.url+'/#today');await kid.reload();
 t('nach Neuladen noch angemeldet',await until(async()=>/XP/.test(await txt(kid))&&!(await txt(kid)).includes('Sign in')));
 // Offline
 net.down=true;await kid.evaluate(()=>{location.hash='#today'});await wait(300);
 await kid.locator('[data-a=hwadd]').first().click();await wait(200);await shot(kid,'09-hausaufgabe');
 await kid.locator('#mbox input:not([type=date])').first().fill('Mathe S. 12');await kid.locator('#mbox .go').first().click();
 await wait(2500);t('offline: Aufgabe sichtbar, Hinweis da',/Mathe S. 12/.test(await txt(kid))&&/Offline|Trying/.test(await st(kid)),await st(kid));
 await kid.reload();t('offline neu geladen: Aufgabe noch da',await until(async()=>/Mathe S. 12/.test(await txt(kid))),(await txt(kid)).slice(0,300));
 t('Server kennt sie noch nicht',cnt('select count(*) from homework')===0);
 net.down=false;await kid.evaluate(()=>dispatchEvent(new Event('online')));
 t('wieder online: Aufgabe am Server',await until(()=>cnt('select count(*) from homework')===1));
 // ganz ohne Netz neu starten (App kommt aus dem Service Worker)
 await wait(500);await kid.context().setOffline(true);await kid.reload().catch(()=>{});t('ohne Netz neu gestartet',await until(async()=>/Mathe S. 12/.test(await txt(kid))),(await txt(kid)).slice(0,200));await kid.context().setOffline(false);
 // zweites Gerät
 const lap=await dev('Laptop',{viewport:{width:1366,height:768},locale:'de-DE'});await lap.fill('#gUser','Tom.8');await lap.fill('#gPw','passwort-1');await lap.click('form .go');
 t('Laptop zeigt dieselbe Aufgabe, Oberfläche deutsch',await until(async()=>{const x=await txt(lap);return /Mathe S. 12/.test(x)&&/Heute/.test(x)}),(await txt(lap)).slice(0,300));await shot(lap,'10-laptop');
 await lap.locator('[data-a=hwdone]').first().click();
 t('Haken am Laptop: Server und XP',await until(()=>cnt('select count(*) from homework where done_at is not null')===1&&cnt(`select count(*) from xp_events where ref like 'hw:%'`)===1),sql('select * from homework')+sql('select source,ref,amount from xp_events'));
 await kid.reload();await until(async()=>(await kid.locator('#hud').innerText()).includes(cnt('select sum(amount) from xp_events')+' XP'));
 const xpS=cnt('select sum(amount) from xp_events');const hudS=await kid.locator('#hud').innerText();t('Handy übernimmt XP vom Laptop',hudS.includes(xpS+' XP'),hudS+' / '+xpS);
 // Prämien
 await mum.reload();await mum.waitForSelector('#rT');await mum.fill('#rT','Kino');await mum.fill('#rC','10');await mum.click('form[data-f=reward] .go');
 t('Prämie angelegt',await until(()=>cnt('select count(*) from rewards')===1));
 await kid.goto(s.url+'/#profile');await kid.reload();await kid.click('[data-a=ptab][data-v=rewards]');await kid.locator('[data-c=ask]').first().waitFor();await kid.locator('[data-c=ask]').first().click();
 t('Anfrage gestellt',await until(()=>cnt(`select count(*) from redemptions where status='requested'`)===1),await txt(kid));await shot(kid,'11-profil');
 await mum.reload();await mum.locator('[data-c=decide][data-ok]').click();t('Eltern genehmigen',await until(()=>cnt(`select count(*) from redemptions where status='approved'`)===1));await wait(600);await shot(mum,'12-familie');
 // Eltern sehen App, bekommen keine XP
 await mum.goto(s.url+'/#today');await wait(500);t('Elternansicht mit Hinweis',/Only the student login earns XP/.test(await txt(mum)),(await txt(mum)).slice(0,300));await shot(mum,'13-eltern-heute');
 const x0=cnt('select count(*) from xp_events');await mum.locator('[data-a=hwadd]').first().click();await mum.locator('#mbox input:not([type=date])').first().fill('Von Mama');await mum.locator('#mbox .go').first().click();
 t('Eltern legen Aufgabe an',await until(()=>cnt('select count(*) from homework')===2));t('ohne XP',cnt('select count(*) from xp_events')===x0);
 // Kind-Passwort
 await mum.goto(s.url+'/#family');await mum.waitForSelector('#kP');await mum.fill('#kP','neues-pw-9');await mum.click('form[data-f=kidpw] .go');await until(async()=>(await txt(mum)).includes('New password set'));
 const k2=await dev('Kind2',{});await k2.fill('#gUser','tom.8');await k2.fill('#gPw','neues-pw-9');await k2.click('form .go');t('neues Kinderpasswort gilt',await until(async()=>/Today/.test(await txt(k2))&&/XP/.test(await txt(k2))));
 // Helfer
 await mum.click('[data-c=invite][data-role=helper]');const hc=await mum.locator('.code').innerText();await mum.click('[data-a=close]');
 const h=await dev('Helfer',{});await h.click('[data-c=signup]');await h.fill('#gCode',hc);await h.click('form .go');await h.waitForSelector('#gName');await h.fill('#gName','Fred');await h.fill('#gUser','fred@example.org');await h.fill('#gPw','geheim-456');await h.click('form .go');
 t('Helfer sieht Familie ohne Elternrechte',await until(async()=>/Who is in the family/i.test(await txt(h)))&&await h.locator('[data-c=wipe],[data-c=invite],#rT').count()===0);
 // zwei Fenster
 const p2=await kid.context().newPage();await p2.goto(s.url);t('altes Fenster gibt ab',await until(async()=>/another window/i.test(await txt(kid))));
 // fremde Familie
 const o=await dev('Fremd',{});await o.click('[data-c=signup]');await o.fill('#gCode','OTHER-12345');await o.click('form .go');await o.waitForSelector('#gName');await o.fill('#gName','Olaf');await o.fill('#gUser','o@example.org');await o.fill('#gPw','geheim-789');await o.click('form .go');await o.waitForSelector('#fKid');await o.fill('#fKid','Ben');await o.click('form .go');await o.waitForSelector('[data-c=consent][data-on]');
 t('fremde Familie sieht nichts',!/Tom|Mia/.test(await txt(o)));
 // Import
 await o.click('[data-c=consent][data-on]');await until(()=>cnt(`select count(*) from consents where withdrawn_at is null`)===2);
 const bk=fs.readFileSync(process.env.BACKUP,'utf8'),B=JSON.parse(bk);await o.waitForSelector('[data-c=import]:not([disabled])');await o.click('[data-c=import]');await o.fill('#iT',bk);await o.locator('form[data-f=import] .go').click();
 await until(async()=>/Import finished/i.test(await txt(o)),20000);await shot(o,'14-import');await o.locator('#mbox .go').click().catch(()=>{});
 const lid=sql(`select id from learners where display_name='Ben'`),q=x=>cnt(x.replaceAll('$L',`'${lid}'`));
 const T=B.subjects.flatMap(x=>x.topics),C=T.flatMap(x=>x.cards);
 t('Import: Fächer, Themen, Karten, Plan, Aufgaben',q('select count(*) from subjects where learner_id=$L')===B.subjects.length&&q('select count(*) from topics where learner_id=$L')===T.length&&q('select count(*) from cards where learner_id=$L')===C.length&&q('select count(*) from plan_items where learner_id=$L')===B.plan.length&&q('select count(*) from homework where learner_id=$L')===(B.hw||[]).length);
 t('Import: XP gleich',q('select coalesce(sum(amount),0) from xp_events where learner_id=$L')===B.xp,B.xp);
 await o.goto(s.url+'/#today');const before=q('select count(*) from cards where learner_id=$L');await o.reload();await wait(2500);net.calls.length=0;await o.reload();await wait(2500);
 t('nach Import wird nichts zurückgeschrieben',!net.calls.some(c=>/^(POST|PATCH|DELETE) \/rest\/v1\/(?!rpc\/snapshot)/.test(c)),net.calls.join('\n'));
 // Zustimmung zurück
 await mum.goto(s.url+'/#family');await mum.click('[data-c=consent]:not([data-on])');await mum.click('[data-c=consentoff]');await until(()=>cnt(`select count(*) from consents where withdrawn_at is not null`)===1);
 await p2.reload();t('ohne Zustimmung gesperrt',await until(async()=>/Almost there/.test(await txt(p2))));
 // Löschen
 await mum.click('[data-c=wipe]');await mum.click('[data-c=wipeok]');t('Profil gelöscht',await until(()=>cnt(`select count(*) from learners where display_name='Tom'`)===0));await wait(800);await shot(mum,'15-nach-loeschen');
 t('Zugang des Kindes auch weg',cnt(`select count(*) from auth.users where email like 'tom.8%'`)===0);
 t('Eltern können neues Kind anlegen',await until(async()=>/Add a child/i.test(await txt(mum))));await mum.fill('#fKid','Lea');await mum.click('#gate form .go');await mum.waitForSelector('[data-c=addkid]');
 await mum.click('[data-c=addkid]');await mum.fill('#fKid','Max');await mum.click('#gate form .go');t('zweites Kind, Auswahl erscheint',await until(async()=>await mum.locator('#kidSel option').count()===2));
 await mum.selectOption('#kidSel',{label:'Lea'});t('Wechsel zwischen Kindern',await until(async()=>/Before anything is saved for Lea/.test(await txt(mum))));
 await mum.locator('[data-c=closeacc]').click();await mum.fill('#gPw','falsch-000');await mum.click('#gate form .danger');await until(async()=>/Wrong name/.test(await txt(mum)));await mum.fill('#gPw','geheim-123');await mum.click('#gate form .danger');
 t('Konto gelöscht, Familie weg, Helfer bleibt',await until(()=>cnt(`select count(*) from auth.users where email='mia@example.org'`)===0&&cnt(`select count(*) from learners where display_name in('Lea','Max')`)===0&&cnt(`select count(*) from auth.users where email='fred@example.org'`)===1&&cnt('select count(*) from families')===1));
 // Abmelden
 await o.goto(s.url+'/#family');await o.locator('[data-c=logout]').first().click();await o.click('[data-c=logoutok]');t('Abmelden',await until(async()=>/Sign in/.test(await txt(o))));
 t('Gerät danach leer',await o.evaluate(()=>new Promise(r=>{const q=indexedDB.open('study-hub',1);q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').count();g.onsuccess=()=>r(g.result===0)}})));
}catch(e){bad++;console.log('ABBRUCH',e.message.slice(0,500));for(const c of br.contexts())for(const p of c.pages())console.log('['+p.nm+']',p.url(),(await txt(p).catch(()=>'')).slice(0,250));console.log(net.calls.slice(-12).join(' | '))}
t('keine Fehler in der Konsole',!errs.length,errs.slice(0,8).join('\n'));
console.log(`${ok} ok, ${bad} Fehler`);await br.close();s.down();process.exit(bad?1:0);
