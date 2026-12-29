/* ---------- How to learn ---------- */
const METHODS=[
 ['Active recall','Test yourself instead of re-reading. Close the book and try to say or write what you remember, then check.','Every flashcard review and game here is active recall.'],
 ['Spaced repetition','Review just before you would forget, with growing gaps: 1 day, 2 days, 4, 8… Ten minutes a day beats three hours the night before.','The Review tab does the timing for you.'],
 ['Explain it simply (Feynman)','Explain the topic as if teaching a younger kid. Where you get stuck is exactly what you have not understood yet.','Use "Explain simply" on a topic, then try it yourself out loud.'],
 ['Picture it (dual coding)','Words plus pictures stick better than words alone. Draw a quick sketch, a diagram or a timeline for each topic.','Every card has a "Picture it" idea. Actually draw it.'],
 ['Memory bridges','Link new facts to something you know: a funny sentence, an acronym, a story or a place in your house.','Write your own memory bridge on cards. Your own ones work best.'],
 ['Mix it up (interleaving)','Practise different topics in one session instead of one topic for hours. It feels harder, and that is why it works.','Play Storm Run on "All topics".'],
 ['Use it in new situations (transfer)','Knowing a fact is not the same as using it. Practise with real situations: why does a cucumber go floppy in salt? What happens if…? The more different situations, the easier it gets.','Learn → Apply it gives you situations for each topic.'],
 ['Ask why and how (self-explanation)','After every step ask yourself: why is that true? How does it connect to what I already know? Explain it in your own words.','At the end of each lesson you explain the big idea and get feedback.'],
 ['First examples, then on your own','Start with a fully worked example, then fill in the missing step, then solve alone. Trying first, even if you fail, makes the solution stick.','Each Apply task climbs these three levels with you.'],
 ['Focus sprints (Pomodoro)','25 minutes focused, phone in another room, then a 5 minute break. After four rounds take a longer break.','Use the timer below.'],
 ['Practice tests','Do past papers or old tests under real conditions: timed, no notes. Then mark them and fix every mistake.','Your plan puts a practice test two days before each test.'],
 ['Sleep, move, drink water','Your brain saves what you learned while you sleep. A walk or sport before studying helps you focus.','The plan always ends with an early night.']];
let pomo={left:1500,run:false,mode:'Focus',t:null};
function vLearn(){
 return '<h1>How to learn</h1><p class="mute">Learning is a skill. These are the methods that research shows work best, and how this app uses them.</p>'+
 '<div class="hero"><div class="panel"><h2>Focus timer</h2><div class="timer" id="pomoT" style="margin:18px 0;color:'+(pomo.mode==='Focus'?'var(--hot)':'var(--ok)')+'">'+pomoTxt()+'</div><p style="text-align:center" class="mute" id="pomoM">'+pomo.mode+'</p><div class="row" style="justify-content:center"><button class="go" data-a="pomo">'+(pomo.run?'Pause':'Start')+'</button><button class="ghost" data-a="pomoreset">Reset</button></div></div>'+
 '<div class="panel"><h2>A good study session</h2><ol style="padding-left:20px;line-height:1.9"><li>Check Today: what is planned?</li><li>Phone away, start a 25 minute sprint.</li><li>Learn one topic: read, mark key points, ask "What can I picture?".</li><li>Turn key points into flashcards.</li><li>Review due cards.</li><li>Finish with a game.</li></ol></div></div>'+
 '<div class="grid g3">'+METHODS.map(m=>'<div class="panel"><h3>'+m[0]+'</h3><p>'+m[1]+'</p><p class="small" style="color:var(--sun)">'+m[2]+'</p></div>').join('')+'</div>'+
 '<section><h2>School in South Africa and the IEB</h2><div class="panel" style="margin-top:10px"><p>The <b>IEB</b> (Independent Examinations Board) sets the final school exams for many independent schools in South Africa. Grade 12 learners write the <b>National Senior Certificate</b> through it. Until then, your school sets your tests and exams.</p>'+
 '<p style="margin-top:10px">Marks are often shown as levels:</p><div style="margin-top:8px">'+[[7,'80–100%'],[6,'70–79%'],[5,'60–69%'],[4,'50–59%'],[3,'40–49%'],[2,'30–39%'],[1,'0–29%']].map(([l,r])=>'<div class="row" style="margin:4px 0"><b style="width:70px">Level '+l+'</b><div class="meter" style="flex:1"><i style="width:'+(l/7*100)+'%;background:'+(l>=5?'var(--sun)':l>=3?'var(--sky)':'var(--hot)')+'"></i></div><span class="small" style="width:80px;text-align:right">'+r+'</span></div>').join('')+'</div>'+
 '<p style="margin-top:10px">IEB-style questions often ask you to <b>apply</b> and <b>explain</b>, not just repeat facts. That is why "Real-life example" and "Explain simply" matter. Past papers and more info: <a href="https://www.ieb.co.za">ieb.co.za</a>.</p></div></section>';
}
const pomoTxt=()=>String(Math.floor(pomo.left/60)).padStart(2,'0')+':'+String(pomo.left%60).padStart(2,'0');
function pomoTick(){pomo.left--;if(pomo.left<=0){beep(880,.4,'triangle');if(pomo.mode==='Focus'){award(15,'focus');toast('Sprint done: +15 XP');pomo.mode='Break';pomo.left=300}else{pomo.mode='Focus';pomo.left=1500}if(route()==='learn')rerender();return}upd('#pomoT',pomoTxt())}

