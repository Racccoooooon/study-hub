// Zufallstest: zwei Geräte desselben Kindes und ein Elternteil ändern durcheinander, mal ohne Netz. Am Ende müssen alle gleich sein wie der Server.
import {createRequire} from 'node:module';import fs from 'node:fs';import {up,sql} from './server.mjs';
const {chromium}=createRequire('/usr/lib/')('playwright');const s=await up(),br=await chromium.launch(),wait=ms=>new Promise(r=>setTimeout(r,ms));
let seed=+(process.env.SEED||Date.now()%1e6);console.log('SEED',seed);const rnd=()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},pick=a=>a[Math.floor(rnd()*a.length)];
sql(`insert into private.start_codes(code_hash) values(private.hash_code('AAA'))`);const errs=[];let bad=0;
const dev=async n=>{const c=await br.newContext({locale:'en-ZA'}),p=await c.newPage();p.setDefaultTimeout(8000);p.n=n;p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('console',m=>/abgelehnt|nicht erlaubt|Abgleich/.test(m.text())&&errs.push(n+' '+m.text()));await p.goto(s.url);return p};
const su=async(p,code,n,u)=>{await p.click('[data-c=signup]');await p.fill('#gCode',code);await p.click('#gate form .go');await p.waitForSelector('#gName');await p.fill('#gName',n);await p.fill('#gUser',u);await p.fill('#gPw','geheim-123');await p.click('#gate form .go')};
const mum=await dev('Mutter');await su(mum,'AAA','Mia','m@example.org');await mum.fill('#fKid','Tom');await mum.click('#gate form .go');await mum.click('[data-c=consent][data-on]');await mum.waitForSelector('[data-c=import]:not([disabled])');
await mum.click('[data-c=import]');await mum.fill('#iT',fs.readFileSync(process.env.BACKUP,'utf8'));await mum.locator('form[data-f=import] .go').click();await mum.locator('.kpis >> text=Topics').first().waitFor();await mum.click('#mbox .go');
await mum.click('[data-c=invite][data-role=student]');const code=await mum.locator('.code').innerText();await mum.click('[data-a=close]');
const a=await dev('Handy');await su(a,code,'Tom','tom.8');await a.waitForSelector('#hud span');const b=await dev('Laptop');await b.fill('#gUser','tom.8');await b.fill('#gPw','geheim-123');await b.click('#gate form .go');await b.waitForSelector('#gate',{state:'hidden'});await wait(300);
const act=(p,op,r)=>p.evaluate(([op,r])=>{const H=window.__hub,S=H.S,P=x=>x[Math.floor(Math.random()*x.length)],s=P(S.subjects),t=s&&P(s.topics),c=t&&P(t.cards),mk=()=>({id:H.uid(),q:'Q'+r,a:'A',hook:'',pic:'',box:0,due:H.today(),xd:'',lt:''});
 const T=n=>({id:H.uid(),title:n,parent:null,notes:'',keys:[],extra:[],cards:[],seqs:[],tasks:[],done:false,xp:false,lesson:null,ld:''});
 switch(op){
 case 'fach':S.subjects.push({id:H.uid(),name:'F'+r,color:'#ffd23f',topics:[T('T'+r)]});break;
 case 'fachweg':if(S.subjects.length>1){S.subjects=S.subjects.filter(x=>x!==s);S.exams=S.exams.filter(e=>e.subject!==s.id);S.plan=S.plan.filter(e=>e.subject!==s.id)}break;
 case 'thema':if(s){const n=T('U'+r);n.parent=s.topics.find(x=>!x.parent)?.id||null;s.topics.push(n)}break;
 case 'themaweg':if(t){const ids=new Set([t.id]);for(let i=0;i<5;i++)s.topics.forEach(x=>ids.has(x.parent)&&ids.add(x.id));s.topics=s.topics.filter(x=>!ids.has(x.id));S.exams.forEach(e=>e.topics=e.topics.filter(i=>!ids.has(i)))}break;
 case 'notiz':if(t){t.notes='N'+r;t.keys=[...t.keys,'k'+r].slice(-5)}break;
 case 'karte':if(t)t.cards.push(mk());break;case 'karteneu':if(c)c.q='neu'+r;break;case 'karteweg':if(c)t.cards=t.cards.filter(x=>x!==c);break;
 case 'verschieben':if(c&&S.subjects.length>1){const z=S.subjects.find(x=>x!==s)?.topics[0];if(z){t.cards=t.cards.filter(x=>x!==c);z.cards.push(c)}}break;
 case 'wdh':if(c){const q=Math.floor(r*97)%4;H.cloudReview(c,q,'think',true);const INT=[0,1,2,4,8,16,32];if(q===0){c.box=0;c.due=H.today()}else if(q===1)c.due=H.addDays(H.today(),Math.max(1,Math.floor(INT[c.box]/2)));else{c.box=Math.min(6,c.box+q-1);c.due=H.addDays(H.today(),INT[c.box])}}break;
 case 'xp':H.award(5+Math.floor(r*40),'game');break;
 case 'hw':S.hw.push({id:H.uid(),subject:s?.id||'none',title:'H'+r,due:H.today(),done:false,dd:'',xp:false});break;
 case 'hwok':{const h=P(S.hw);if(h){h.done=!h.done;h.dd=h.done?H.today():'';if(h.done&&!h.xp){h.xp=true;H.award(10,'plan','hw:'+h.id)}}break}
 case 'hwweg':S.hw=S.hw.filter(h=>h!==P(S.hw));break;
 case 'test':if(s)S.exams.push({id:H.uid(),subject:s.id,title:'E'+r,date:H.addDays(H.today(),9),topics:s.topics.slice(0,2).map(x=>x.id)});break;
 case 'plan':S.plan.push({id:H.uid(),exam:P(S.exams)?.id||'own',subject:s?.id||'none',date:H.today(),text:'P'+r,done:false,xp:false,late:false,own:true,time:'15:30'});break;
 case 'planok':{const p=P(S.plan);if(p){p.done=!p.done;if(p.done&&!p.xp){p.xp=1;H.award(25,'plan','plan:'+p.id)}}break}
 case 'best':S.best.storm=Math.max(S.best.storm||0,Math.floor(r*99));break;case 'ziel':S.settings.goal=[50,100,150,200][Math.floor(r*4)];break}
 H.save()},[op,r]);
const ops=['fach','fachweg','thema','themaweg','notiz','notiz','karte','karte','karteneu','karteweg','verschieben','wdh','wdh','wdh','xp','hw','hwok','hwweg','test','plan','planok','best','ziel'],par=['fach','thema','notiz','karte','karteneu','hw','test','plan','verschieben','karteweg'];
const off=new Set();
for(let i=0;i<160;i++){const p=pick([a,a,b,b,mum]);await act(p,pick(p===mum?par:ops),rnd());
 if(rnd()<.1){const q=pick([a,b]);if(off.has(q)){off.delete(q);await q.context().setOffline(false)}else{off.add(q);await q.context().setOffline(true)}}
 if(rnd()<.15)await wait(rnd()*500);if(rnd()<.2)await pick([a,b,mum]).evaluate(f=>{window.__hub.sync(f)},rnd()<.5)}
for(const p of [a,b])await p.context().setOffline(false);
for(let r=0;r<3;r++)for(const p of [a,b,mum])await p.evaluate(()=>window.__hub.sync(true));
const st=p=>p.evaluate(()=>{const H=window.__hub,r=H.rowsOf(H.S);delete r._;for(const t in r)r[t]=Object.fromEntries(Object.entries(r[t]).sort(([x],[y])=>x<y?-1:1));return {rows:r,xp:H.S.xp,days:H.S.days,boxes:Object.fromEntries(H.S.subjects.flatMap(s=>s.topics.flatMap(t=>t.cards.map(c=>[c.id,c.box+' '+c.due]))).sort()),pend:H.pending(),best:H.S.best}});
const [x,y,z]=[await st(a),await st(b),await st(mum)];const t=(n,c,i='')=>{if(!c)bad++;console.log((c?'✓ ':'✗ ')+n+(c?'':' '+i))};
const df=(p,q)=>{const o=[];for(const k in p.rows)for(const id of new Set([...Object.keys(p.rows[k]),...Object.keys(q.rows[k])]))if(JSON.stringify(p.rows[k][id])!==JSON.stringify(q.rows[k][id]))o.push(k+' '+JSON.stringify(p.rows[k][id])+' ≠ '+JSON.stringify(q.rows[k][id]));return o.slice(0,4).join('\n  ')};
t('Handy = Laptop',!df(x,y)&&JSON.stringify(x.boxes)===JSON.stringify(y.boxes),df(x,y));for(const r of [x,z])for(const k of ['topics','sequences','apply_tasks'])for(const i in r.rows[k])for(const f of ['learned','lesson_done_on','won_on','level','due_on'])delete r.rows[k][i][f];t('Handy = Mutter',!df(x,z),df(x,z));
t('nichts mehr offen',!x.pend&&!y.pend&&!z.pend,[x.pend,y.pend,z.pend]+'');
for(const k of ['subjects','topics','cards','homework','plan_items','exams','exam_topics'])t('Server '+k,+sql(`select count(*) from ${k}`)===Object.keys(x.rows[k]).length,sql(`select count(*) from ${k}`)+' / '+Object.keys(x.rows[k]).length);
t('XP gleich',+sql('select sum(amount) from xp_events')===x.xp&&x.xp===y.xp,x.xp+' '+y.xp+' '+sql('select sum(amount) from xp_events'));
t('keine Belohnung doppelt',sql(`select count(*) from (select ref from xp_events where ref ~ '^(hw|plan|topic):' group by ref having count(*)>1) q`)==='0');
console.log('Wiederholungen',sql('select count(*) from card_reviews'),'XP',x.xp);if(errs.length)console.log('Meldungen:',errs.length,[...new Set(errs)].slice(0,8).join('\n  '));
await br.close();s.down();process.exit(bad?1:0);
