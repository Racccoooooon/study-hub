/* ---------- FX: particles, floating text, shake ---------- */
const calm=()=>S.settings.motion==='calm'||matchMedia('(prefers-reduced-motion: reduce)').matches;
function fxLayer(){let l=$('#fxl');if(!l){l=document.createElement('div');l.id='fxl';l.setAttribute('aria-hidden','true');document.body.appendChild(l)}return l}
function burstAt(r,color,n=16){if(calm()||!r)return;const l=fxLayer(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 for(let k=0;k<n;k++){const i=document.createElement('i');const a=Math.random()*Math.PI*2,d=40+Math.random()*90;
  i.style.cssText='left:'+cx+'px;top:'+cy+'px;background:'+(Array.isArray(color)?color[k%color.length]:color)+';--dx:'+Math.cos(a)*d+'px;--dy:'+Math.sin(a)*d+'px';l.appendChild(i);setTimeout(()=>i.remove(),750)}}
function floatAt(r,txt,color){if(!r)return;const l=fxLayer(),b=document.createElement('b');b.textContent=txt;b.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/3)+'px;color:'+color;l.appendChild(b);setTimeout(()=>b.remove(),950)}
const rectOf=s=>{const e=typeof s==='string'?$(s):s;return e?e.getBoundingClientRect():null};
function arenaFx(cls){if(calm())return;const a=$('.arena');if(!a)return;a.classList.remove('shake','flashR','flashG');void a.offsetWidth;a.classList.add(cls);if(cls==='shake')a.classList.add('flashR');setTimeout(()=>a.classList.remove('shake','flashR','flashG'),450)}
const PAL=['#ff4f3a','#ffd23f','#4cc9f0','#57d68d','#b4a7ff'];

