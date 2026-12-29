/* ---------- Review: mixed card types ---------- */
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function judge(inp,ans,q,strict){const x=nrm(inp),y=nrm(ans),qw=new Set(nrm(q||'').split(' '));if(!x)return 'wrong';if(x===y)return 'right';
 const sim=1-lev(x,y)/Math.max(x.length,y.length);const SW=new Set(['the','and','for','are','its','was','has','can','not','but','der','die','das','und','den','dem','ein','ist','mit','von','zum','zur','aus','bei','sie','auf','from','with','that','this','they','them','when','what','into','have','does','your','their','there','which','because','about','nicht','sich','wird','werden','sind','eine','einer','einen','oder','auch','wenn','dann','durch','nach','über','aber','kann','können','sein','haben','diese','dieser']);let kw=[...new Set(y.split(' ').filter(w=>w.length>2&&!SW.has(w)))];{const k2=kw.filter(w=>!qw.has(w));if(k2.length)kw=k2}const xs=x.split(' ');
 const hit=kw.filter(w=>xs.some(v=>v===w||(v.length>3&&lev(v,w)<=(w.length>6?2:1))||(w.length>5&&v.startsWith(w.slice(0,5))))).length;const r=kw.length?hit/kw.length:0;
 if(sim>=.8||r>=.75)return 'right';if(sim>=.5||r>=(strict?.5:.25))return 'close';return 'wrong'}
function pickType(r){const m=S.settings.rmode||'mix';const canMC=new Set(refs(r.s.id).map(z=>z.c.a)).size>=4||new Set(refs().map(z=>z.c.a)).size>=4;
 if(m==='choice')return canMC?'choice':'think';if(m!=='mix')return m;
 let o=['choice','type','think'];if(!canMC)o=o.filter(x=>x!=='choice');if(r.c.a.length>90)o=o.filter(x=>x!=='type');
 if(o.length>1&&r.c.lt)o=o.filter(x=>x!==r.c.lt);
 if(o.length>1&&R&&R.prevTy&&Math.random()<.6)o=o.filter(x=>x!==R.prevTy);
 const t=o[Math.floor(Math.random()*o.length)];r.c.lt=t;return t}
function mcFor(r){let pool=refs(r.s.id);if(new Set(pool.map(z=>z.c.a)).size<4)pool=refs();return mcq(r,pool)}

