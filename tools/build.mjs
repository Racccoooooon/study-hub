// Baut die Web-App nach dist/. Aufruf: node tools/build.mjs [--local http://127.0.0.1:PORT KEY]
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {build} from 'esbuild';
const root=path.resolve(import.meta.dirname,'..'),r=p=>path.join(root,p),nm=p=>r('node_modules/'+p),i=process.argv.indexOf('--local');
const URL_=i>0?process.argv[i+1]:'https://cjbcivaisxpiojcarkfy.supabase.co',KEY=i>0?process.argv[i+2]:'sb_publishable_SxnPpz_L2LKmAgox37WBjA_uaQkHEaa'; // öffentlicher Schlüssel, geschützt wird über die Zugriffsregeln
const out=r(i>0?'dist-local':'dist');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/vendor',{recursive:true});fs.mkdirSync(out+'/fonts');
const read=d=>fs.readdirSync(r(d)).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(r(d+'/'+f),'utf8')).join('\n');
// Farben und Schriftgrößen der alten App auf die Apple-Schicht umstellen: Textfarben mit genug Kontrast (hell und dunkel), Schrift in rem.
const tone=x=>x.replace(/(?<![-\w])color:var\(--(sun|sky|ok|hot)\)/g,'color:var(--$1T)').replace(/font-size:(\d+(?:\.\d+)?)px/g,(m,n)=>'font-size:'+(n/16)+'rem');
const toneJs=x=>tone(x).replace(/border-top:6px solid '\+/g,"--tc:'+").replace(/(?<![-\w])color:'\+([a-z]\.(?:color|c)|op\.c|nameC)\+'/g,"color:color-mix(in srgb,'+$1+' var(--cm),var(--ink))");
const toneCss=x=>tone(x).replace(/font:(\d00) (\d+(?:\.\d+)?)px/g,(m,w,n)=>'font:'+w+' '+(n/16)+'rem').replace(/background:#0b141a/g,'background:var(--well)').replace(/background:#(16222b|0d1418|0f1a24)/g,'background:var(--panel2)');
// Alles in einer Funktion: Spätere Deklarationen im Cloud-Teil ersetzen bewusst die der alten App.
const entry="import {createClient} from '@supabase/supabase-js';\n(function(){\n"+toneJs(read('src/core'))+'\n'+toneJs(read('src/cloud')).replace('__SB_URL__',JSON.stringify(URL_)).replace('__SB_KEY__',JSON.stringify(KEY))+(i>0?'\nwindow.__hub={get S(){return S},example,C,save,sync,rowsOf,pending,award,cloudReview,saveSub,uid,today,addDays,rollover,rerender};':'')+'\nstart();\n})();';
const js=(await build({stdin:{contents:entry,resolveDir:root,loader:'js'},bundle:true,minify:i<0,format:'iife',target:['safari15','chrome100','firefox100'],write:false,legalComments:'none',logOverride:{'duplicate-object-key':'silent'}})).outputFiles[0].contents;
let css='';for(const [fam,pk,ws] of [['Chakra Petch','chakra-petch',[600,700]]])for(const w of ws)for(const sub of ['latin','latin-ext']){const f=`${pk}-${sub}-${w}-normal.woff2`;if(!fs.existsSync(nm(`@fontsource/${pk}/files/${f}`)))continue;fs.copyFileSync(nm(`@fontsource/${pk}/files/${f}`),out+'/fonts/'+f);css+=`@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2");unicode-range:${sub==='latin'?'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212':'U+0100-0130,U+0132-0151,U+0154-024F,U+1E00-1EFF'}}\n`}
css+=toneCss(fs.readFileSync(r('src/style.css'),'utf8')+fs.readFileSync(r('src/cloud/style.css'),'utf8'))+fs.readFileSync(r('src/cloud/apple.css'),'utf8');
for(const [a,b] of [['pdfjs-dist/build/pdf.min.js','pdf.min.js'],['pdfjs-dist/build/pdf.worker.min.js','pdf.worker.min.js'],['mammoth/mammoth.browser.min.js','mammoth.browser.min.js'],['jszip/dist/jszip.min.js','jszip.min.js']])fs.copyFileSync(nm(a),out+'/vendor/'+b);
const h=x=>crypto.createHash('sha256').update(x).digest('hex').slice(0,10),jf=`app.${h(js)}.js`,cf=`app.${h(css)}.css`;
fs.writeFileSync(out+'/'+jf,js);fs.writeFileSync(out+'/'+cf,css);
if(fs.existsSync(r('static')))fs.cpSync(r('static'),out,{recursive:true});
const csp=`default-src 'none'; script-src 'self'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' ${URL_}; manifest-src 'self'; base-uri 'none'; form-action 'none'`;
fs.writeFileSync(out+'/index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<title>Study Hub</title><meta name="theme-color" content="#0a1016"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="Study Hub">
<script src="theme.js"></script><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icon-180.png"><link rel="stylesheet" href="${cf}"></head>
<body>
${fs.readFileSync(r('src/cloud/shell.html'),'utf8')}<script src="${jf}"></script></body></html>
`);
const files=fs.readdirSync(out,{recursive:true}).map(String).filter(f=>fs.statSync(path.join(out,f)).isFile()&&f!=='sw.js').sort();
fs.writeFileSync(out+'/sw.js',`// Speichert nur die App selbst, nie Daten vom Server.
const V='hub-${h(files.map(f=>f+h(fs.readFileSync(path.join(out,f)))).join())}',F=${JSON.stringify(['./',...files.filter(f=>f!=='index.html'&&!f.startsWith('vendor/')&&!f.includes('latin-ext'))])};
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hub-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/v1/'))return;
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put('./',c)))}return r}).catch(()=>caches.match('./')));
 else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return n})))});
`);
console.log('fertig:',path.relative(root,out),(js.length/1024|0)+' KB JS',files.length+' Dateien');
