/* ---------- Claude ---------- */
let ai=null,aiImages=false;
async function initAI(){try{if(!window.claude?.use)return;ai=await claude.use('sample');if(ai){try{aiImages=!!(await ai.limits()).images}catch(e){}render()}}catch(e){}}
const langLine=()=>'Write everything in '+S.settings.lang+'. The learner is in Grade 8 at an international school in Cape Town, South Africa; keep it clear, friendly and concrete for a 13-14 year old.';
async function askJSON(prompt,opts={}){
 if(!ai)throw new Error('Claude features work when the app is opened on claude.ai while signed in.');
 try{return await ai.json(prompt,Object.assign({modelTier:'default'},opts))}
 catch(e){throw new Error(e?.code==='rate_limited'?'Claude is busy, try again in a minute.':e?.code==='not_granted'?'Claude access was not allowed for this page.':(e?.message||'Claude could not answer.'))}
}
async function askText(prompt){
 if(!ai)throw new Error('Claude features work when the app is opened on claude.ai while signed in.');
 try{return (await ai(prompt,{modelTier:'default'})).text}
 catch(e){throw new Error(e?.code==='rate_limited'?'Claude is busy, try again in a minute.':(e?.message||'Claude could not answer.'))}
}
const noAI='<p class="small mute">Explanations and automatic cards from Claude come in the next version.</p>';

