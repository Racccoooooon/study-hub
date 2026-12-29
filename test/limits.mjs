// Die Ladegrenzen der Oberfläche (z. B. 300 Hausaufgaben) dürfen auf dem Server nichts löschen.
import {createRequire} from 'node:module';import {up,sql} from './server.mjs';
const {chromium}=createRequire('/usr/lib/')('playwright');const s=await up(),br=await chromium.launch();sql(`insert into private.start_codes(code_hash) values(private.hash_code('AAA'))`);
const p=await (await br.newContext({locale:'en-ZA'})).newPage();p.setDefaultTimeout(9000);await p.goto(s.url);await p.click('[data-c=signup]');await p.fill('#gCode','AAA');await p.click('#gate form .go');await p.fill('#gName','Mia');await p.fill('#gUser','m@example.org');await p.fill('#gPw','geheim-123');await p.click('#gate form .go');
await p.fill('#fKid','Tom');await p.click('#gate form .go');await p.click('[data-c=consent][data-on]');await p.waitForSelector('[data-c=import]:not([disabled])');
await p.evaluate(async()=>{const H=window.__hub,S=H.S,T=i=>({id:H.uid(),title:'T'+i,parent:null,notes:'',keys:[],extra:[],cards:[],seqs:[],tasks:[],done:false,xp:false,lesson:null,ld:''});for(let i=0;i<310;i++)S.hw.push({id:H.uid(),subject:'none',title:'H'+i,due:H.today(),done:false,dd:'',xp:false});for(let i=0;i<85;i++)S.subjects.push({id:H.uid(),name:'F'+i,color:'#ffd23f',topics:i?[]:Array.from({length:305},(_,j)=>T(j))});H.C.lastPull=Date.now();await H.save();await H.sync();await H.sync()});
const n=()=>['homework','subjects','topics'].map(t=>sql(`select count(*) from ${t}`)).join(' '),a=n();await p.waitForTimeout(600);
await p.reload();await p.waitForFunction(()=>window.__hub?.S.subjects.length>0);await p.evaluate(async()=>{await window.__hub.sync(true);await window.__hub.sync(true)});await p.waitForTimeout(1500);
const b=n(),c=await p.evaluate(()=>[window.__hub.S.hw.length,window.__hub.S.subjects.length,window.__hub.S.subjects[0].topics.length].join(' ')),ok=a==='310 85 305'&&b===a;
console.log((ok?'✓':'✗')+' vorher '+a+', nach Neuladen '+b+', auf dem Gerät '+c);await br.close();s.down();process.exit(ok?0:1);
