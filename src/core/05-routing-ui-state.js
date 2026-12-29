/* ---------- routing / UI state ---------- */
const VIEWS=['today','study','subjects','review','games','plan','profile','learn','unlock','family'];
let cur={subject:null,topic:null,edit:false,calMonth:today().slice(0,7),calDay:today(),rsub:'',game:null,gsub:'',gtop:''};
let R=null,G=null,U=null,SI=null;
const route=()=>{const h=location.hash.slice(1).replace(/^\//,'');return VIEWS.includes(h)?h:'today'};
function hud(){
 const st=streakNow(),r=rankOf(S.xp);
 $('#hud').innerHTML='<span title="Streak">'+st+'d streak</span><span title="Rank">'+RANKS[r][1]+'</span><span title="XP to spend">'+points()+' XP</span>';
 const mo=['plan','profile','learn','unlock','family'].includes(route());document.querySelectorAll('#tabs a').forEach(a=>{const on=a.getAttribute('href')==='#'+route()||(route()==='subjects'&&a.getAttribute('href')==='#study');a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});const mb2=document.querySelector('#tabs [data-a=more]');if(mb2)mb2.classList.toggle('on',mo);trNode($('#tabs'));
 document.querySelectorAll('#nav a').forEach(a=>{const on=a.getAttribute('href')==='#'+route();a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 trNode($('#nav'));
 const gr=$('#view .goalr');if(gr&&route()==='today'){gr.outerHTML=goalRing();trNode($('#view .goalr'))}
}
function render(){
 if(G&&route()!=='games'){if(G.timer)clearInterval(G.timer);G=null;const fl=$('#fxl');if(fl)fl.innerHTML=''}
 const v=route();
 if(U&&v!=='unlock'&&!U.fin)U=null;
 const f={today:vToday,study:vStudy,subjects:vSubjects,review:vReview,games:vGames,plan:vPlan,profile:vProfile,learn:vLearn,unlock:vUnlock,family:vFamily}[v];
 document.body.classList.toggle('ingame',!!G&&v==='games'&&!G.over);document.body.classList.toggle('calm',S.settings.motion==='calm');
 $('#view').innerHTML=(v==='family'?'':banner())+f();if(G&&G.mode==='snake')snakeSync();hud();document.title=(isDE()?tr(({today:'Today',study:'Learn',subjects:'Subjects',review:'Review',games:'Game Zone',plan:'Plan',profile:'Profile',learn:'How to learn',unlock:'Unlock round',family:'Family'})[v]):({today:'Today',study:'Learn',subjects:'Subjects',review:'Review',games:'Game Zone',plan:'Plan',profile:'Profile',learn:'How to learn',unlock:'Unlock round',family:'Family'})[v])+' · Study Hub';
}
function rerender(){const y=scrollY,ae=document.activeElement;let sel=null;if(ae&&ae.dataset&&ae.dataset.a&&!$('#modal').contains(ae)){sel='[data-a="'+ae.dataset.a+'"]'+(ae.dataset.id?'[data-id="'+ae.dataset.id+'"]':'')+(ae.dataset.i?'[data-i="'+ae.dataset.i+'"]':'')+(ae.dataset.k?'[data-k="'+ae.dataset.k+'"]':'')+(ae.dataset.r?'':'')}render();scrollTo(0,y);if(sel){const el=document.querySelector(sel+':not([disabled])');if(el)el.focus({preventScroll:true});else{const z=document.querySelector('#view [data-a=nextq],#view [data-a=show],#view [data-a=rate],#view h1');if(z){if(z.tagName==='H1')z.tabIndex=-1;z.focus({preventScroll:true})}}}}
addEventListener('hashchange',()=>{$('#toast').querySelectorAll('div:not(.u)').forEach(x=>x.remove());render();scrollTo(0,0)});
$('#nav').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')==='#'+route()&&G&&route()==='games'){e.preventDefault();if(G.timer)clearInterval(G.timer);G=null;render();scrollTo(0,0)}});

