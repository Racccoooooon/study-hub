const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID();
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const between=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=s=>pd(s).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'});

const SUBJECTS=['English Home Language','Afrikaans First Additional Language','Mathematics','Natural Sciences','History','Geography','Technology','Economic and Management Sciences','Life Orientation','Creative Arts','German'];
const COLORS=['#ff4f3a','#ffd23f','#4cc9f0','#57d68d','#ff8fab','#ffa94d','#b4a7ff','#5ce1e6','#f4f1de','#e9c46a'];
const RANKS=[[0,'Rookie'],[150,'Cadet'],[400,'Agent'],[800,'Specialist'],[1500,'Elite'],[2500,'Veteran'],[4000,'Legend']];
const INT=[0,1,2,4,8,16,32];
const TIER=150;
const SEASON_UNLOCKS=['Title: Rookie of the Month','Colour: Solar','Title: Card Shark','Colour: Ocean','Title: Fact Hunter','Colour: Ember','Title: Brain Breacher','Colour: Ice','Title: Season Champion','Colour: Gold'];
const OPERATORS=[
 {id:'scout',name:'Scout',c:'#4cc9f0',power:'Recon: shows a hint (the memory bridge, or the next step).'},
 {id:'shield',name:'Shield',c:'#57d68d',power:'Barrier: your next wrong answer costs nothing.'},
 {id:'intel',name:'Intel',c:'#ffd23f',power:'Decrypt: removes two wrong answers.'}];
function opSVG(id,sz=56){
 const o=OPERATORS.find(x=>x.id===id)||OPERATORS[0],c=o.c;
 const base='<path d="M6 64 12 48l12-6h16l12 6 6 16z" fill="#1c2c37" stroke="'+c+'" stroke-width="1.5"/><path d="M26 42h12l-2 8h-8z" fill="'+c+'" opacity=".6"/><path d="M20 22c0-9 5-14 12-14s12 5 12 14v6c0 7-5 12-12 12s-12-5-12-12z" fill="#2a3e4b"/>';
 const x={scout:'<path d="M18 22h28v7H18z" fill="'+c+'"/><path d="M18 22h28" stroke="#0f1a22" stroke-width="1"/><path d="M44 14 52 6" stroke="'+c+'" stroke-width="2"/><path d="M14 56h10" stroke="'+c+'" stroke-width="2"/>',
  shield:'<path d="M17 24c0-11 7-17 15-17s15 6 15 17v2H17z" fill="'+c+'"/><path d="M22 28h20v4H22z" fill="#0f1a22"/><path d="M32 44l11 4v7c0 5-5 8-11 9-6-1-11-4-11-9v-7z" fill="#0f1a22" stroke="'+c+'" stroke-width="2"/>',
  intel:'<path d="M17 25a15 15 0 0 1 30 0" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M14 23h5v10h-5zM45 23h5v10h-5z" fill="'+c+'"/><path d="M18 33q2 7 10 7" fill="none" stroke="'+c+'" stroke-width="1.5"/><path d="M23 23h8v4h-8zM33 23h8v4h-8z" fill="'+c+'" opacity=".85"/><path d="M40 52h14v9H40z" fill="none" stroke="'+c+'" stroke-width="1.5"/>'}[o.id];
 return '<svg viewBox="0 0 64 64" width="'+sz+'" height="'+sz+'" aria-hidden="true">'+base+x+'</svg>';
}
const BADGES=[
 ['first','First card','Review your first flashcard'],
 ['m10','Sharp mind','Master 10 cards'],
 ['m100','Card legend','Master 100 cards'],
 ['s3','On fire','3-day streak'],
 ['s7','Unstoppable','7-day streak'],
 ['s30','Iron will','30-day streak'],
 ['boss','Boss slayer','Win a Boss Battle'],
 ['defuse','Bomb squad','Defuse a sequence'],
 ['plan','On schedule','Finish a planned session'],
 ['upload','Librarian','Add study material from a file']];

const blank=()=>({v:1,unl:[],hw:[],subjects:[],exams:[],plan:[],xp:0,spent:0,days:{},streak:{n:0,last:''},badges:[],operator:'scout',best:{},drop:'',
 rewards:[],redeemed:[],
 settings:{name:'',lang:'English',help:'German',sound:true,ui:'en',relax:false,rmode:'mix',pin:'',goal:100,motion:'auto'},tour:false,gone:[],cap:{d:'',s:{}}});
let S=blank();

