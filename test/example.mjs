// Nach dem Neuladen darf das Beispielfach nicht ein zweites Mal angelegt werden (beide Sprachen).
import {createRequire} from 'node:module';import {up,sql} from './server.mjs';
const {chromium}=createRequire('/usr/lib/')('playwright');const s=await up(),br=await chromium.launch();let bad=0;
for(const [i,loc] of ['en-ZA','de-DE'].entries()){sql(`insert into private.start_codes(code_hash) values(private.hash_code('AAA${i}'))`);
 const p=await (await br.newContext({locale:loc})).newPage();p.setDefaultTimeout(8000);await p.goto(s.url);await p.click('[data-c=signup]');await p.fill('#gCode','AAA'+i);await p.click('#gate form .go');await p.fill('#gName','Mia');await p.fill('#gUser',`m${i}@example.org`);await p.fill('#gPw','geheim-123');await p.click('#gate form .go');
 await p.fill('#fKid','Tom');await p.click('#gate form .go');await p.click('[data-c=consent][data-on]');await p.waitForSelector('[data-c=import]:not([disabled])');
 await p.evaluate(async()=>{window.__hub.example();await window.__hub.sync(true);await window.__hub.sync(true)});const dev=await p.evaluate(()=>window.__hub.S.plan.filter(x=>x.done).length+'/'+window.__hub.S.plan.length+' offen '+window.__hub.pending()),srv=sql(`select count(*) filter(where done)||'/'||count(*)||' offen 0' from plan_items p join learners l on l.id=p.learner_id where l.created_at=(select max(created_at) from learners)`);if(dev!==srv)bad++;console.log((dev===srv?'✓':'✗')+' Plan '+dev+' = '+srv);await p.reload();await p.waitForFunction(()=>window.__hub?.S.subjects.length>0);
 const n=await p.evaluate(()=>{window.__hub.example();return [window.__hub.S.subjects.length,window.__hub.S.subjects[0].topics.find(t=>!t.parent).title]});if(n[0]!==1)bad++;console.log((n[0]===1?'✓ ':'✗ ')+loc+' '+n)}
await br.close();s.down();process.exit(bad?1:0);
