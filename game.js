'use strict';
const $ = selector => document.querySelector(selector);
const home=$('#home'), play=$('#play'), dialog=$('dialog');
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('token-'+key)) ?? fallback; } catch { return fallback; }
};
function save(key,value){try {localStorage.setItem('token-'+key,JSON.stringify(value));} catch {}}
let best=read('best',0),audio;
const settings={
  sound:read('sound',true),
  motion:read('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches),
  timed:read('timed',false)
};
let rounds,level,step,lives,score,streak,choices,answer,historyLog,mode='home',clock=0,previous=0;
const duration=12000;
const current=()=>rounds[level];
const padded=n=>String(n).padStart(4,'0');
function beep(notes=[440],length=.07){
  if(!settings.sound)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    notes.forEach((n,i)=>{
      const at=audio.currentTime+length*i, osc=audio.createOscillator(),g=audio.createGain();
      osc.type='square';osc.frequency.value=n;
      g.gain.setValueAtTime(.035,at);g.gain.exponentialRampToValueAtTime(.0001,at+length*1.65);
      osc.connect(g).connect(audio.destination);osc.start(at);osc.stop(at+length*1.7);
    });
  }catch{}
}
function apply(){
  $('#sound').classList.toggle('off',!settings.sound);
  $('#sound').setAttribute('aria-label',settings.sound?'Mute sound':'Enable sound');
  document.body.classList.toggle('still',!settings.motion);
  scene.motion(settings.motion);
}
function toggle(key){
  settings[key]=!settings[key];save(key,settings[key]);apply();beep();
  const b=$('[data-key="'+key+'"]');
  if(b){b.textContent=settings[key]?'On':'Off';b.setAttribute('aria-pressed',settings[key]);}
  if(key==='timed'&&mode==='pick')resetTimer();
}
function update(){
  let menu=mode==='home';
  $('#scoreLabel').textContent=menu?'BEST':'SCORE';
  $('#score').textContent=padded(menu?best:score);
  $('#health').hidden=menu;
  if(!menu){
    $('#health').setAttribute('aria-label',lives+' lives left');
    $('#health').innerHTML=[0,1,2].map(i=>`<svg aria-hidden="true" viewBox="0 0 13 12" class="${i>=lives?'empty':''}"><path fill="currentColor" d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1V1h1z"/><path fill="#ffffff88" d="M2 2h2v1H3v1H2z"/></svg>`).join('');
  }
  play.hidden=menu;home.hidden=!menu;
  document.body.classList.toggle('playing',!menu);
}
function popup(title,html){
  dialog.innerHTML='<div class="bar"><h2 id="heading">'+title+'</h2><button id="close" aria-label="Close">×</button></div>'+html;
  $('#close').onclick=()=>dialog.close();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function instructions(){
  beep();
  popup('How to Play',`<p>You’re a language model in a conversation. Get through seven prompts with three hearts.</p>
  <h3>Build a reply</h3><p>Tap a choice or press 1, 2 or 3. Each choice adds a token or a short phrase. Your last pick shapes what comes next.</p>
  <h3>Think beyond the odds</h3><p>Percentages show how likely the text is. Even the top pick can be false. Match the request and use Context to check earlier messages.</p>
  <h3>Keep your streak</h3><p>Earn 10 points per pick, then 20, then 30. A mistake costs a heart and resets the streak. Speed mode adds a 12-second limit per pick.</p>
  <button id="ok" class="primary">${mode==='home'?'Start Game':'Back to Game'}</button>
  <p class="fine">An imaginative take on how OpenAI language models generate text. The choices and odds are scripted. The robot is a character, and the game makes no claim of machine consciousness.</p>`);
  $('#ok').onclick=()=>{dialog.close();if(mode==='home')start();};
}
function options(){
  beep();
  popup('Settings',Object.entries({sound:'Sound effects',motion:'Animation',timed:'Speed mode'}).map(([k,v])=>`<div class="setting">${v}<button aria-label="${v}" data-key="${k}" aria-pressed="${settings[k]}">${settings[k]?'On':'Off'}</button></div>`).join('')+
    '<p class="fine">Speed mode gives you 12 seconds per choice. The clock pauses in menus.</p>'+
    (mode!=='home'?'<div class="actions"><button id="rules">How to Play</button><button id="quit">End Run</button></div>':'')+'<button id="back" class="primary">Done</button>');
  dialog.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>toggle(b.dataset.key));
  $('#back').onclick=()=>dialog.close();
  if($('#quit')){
    $('#rules').onclick=instructions;
    $('#quit').onclick=()=>{
      popup('End this run?','<p>Your best score will be saved. You’ll start from the first prompt next time.</p><div class="actions"><button id="leave">End Run</button><button id="stay" class="primary">Keep Playing</button></div>');
      $('#leave').onclick=menu;$('#stay').onclick=()=>dialog.close();
    };
  }
}
function context(){
  beep([360,540]);
  popup('Context window','<p class="fine">Earlier messages available to you in this chat</p>'+
    (historyLog.map(([prompt,reply])=>'<h3>User</h3><p>'+prompt+'</p><h3>You</h3><p>'+reply+'</p>').join('<hr>')||'<p>No earlier messages in this chat.</p>')+
    '<button id="back" class="primary">Back to Game</button>');
  $('#back').onclick=()=>dialog.close();
}
function menu(){
  dialog.close();mode='home';update();beep();window.scrollTo(0,0);
}
function start(){
  rounds=createStory();level=score=streak=0;lives=3;historyLog=[];
  begin();beep([330,440,660,880]);window.scrollTo(0,0);
}
function begin(){
  mode='pick';step=0;answer='';
  if(current().reset)historyLog=[];
  update();
  play.innerHTML=`<section class="console">
    <div class="bar"><span class="eyebrow">Prompt ${level+1} / ${rounds.length}</span>
    <button id="context"><svg viewBox="0 0 16 16"><path d="M0 2h2v3h1V4h1V3h1V2h2V1h5v1h2v2h1v2h1v5h-1v2h-2v1h-2v1H6v-1H4v-2h5v1h2v-1h2v-2h1V6h-1V5h-1V4h-2V3H7v1H5v2H4v1h2v2H0zm8 3h2v4h2v2H8z"/></svg> Context</button></div>
    <h2>${current().title}</h2>
    <div class="prompt"><h3>User</h3><p>${current().prompt()}</p></div>
    ${current().note?'<div class="note">'+current().note+'</div>':''}
    <div class="reply"><h3>You</h3><p id="reply" aria-live="polite"></p></div>
    <div id="deck"></div></section>`;
  $('#context').onclick=context;
  deal();
}
function deal(){
  mode='pick';
  choices=current().steps[step]().sort((a,b)=>b.p-a.p);
  $('#deck').innerHTML=`<div class="bar"><span>Choose the next token</span><span class="multi">×${Math.min(3,streak+1)} points</span></div>
    <div id="timer"><div></div></div>
    <div class="choices">${choices.map((c,i)=>`<button class="choice" aria-keyshortcuts="${i+1}"><span class="key">${i+1}</span><strong>${c.label}</strong><span class="odds">${c.p}%</span><i style="width:${c.p}%"></i></button>`).join('')}</div>
    <div id="feedback" role="status"></div>`;
  document.querySelectorAll('.choice').forEach((b,i)=>b.onclick=()=>pick(i));
  resetTimer();
}
function resetTimer(){
  clock=duration;previous=performance.now();
  $('#timer').hidden=!settings.timed;
  $('#timer div').style.transform='scaleX(1)';
}
setInterval(()=>{
  let now=performance.now(),dt=now-previous;previous=now;
  if(mode!=='pick'||dialog.open||document.hidden||!settings.timed)return;
  clock=Math.max(0,clock-dt);$('#timer div').style.transform='scaleX('+clock/duration+')';
  if(!clock)pick(-1);
},50);
function pick(index){
  if(mode!=='pick')return;
  const c=choices[index];
  if(!c||c.why){
    mode='error';lives--;streak=0;update();beep([185,110],.14);
    document.querySelectorAll('.choice').forEach((b,i)=>{b.disabled=true;b.classList.toggle('wrong',i===index)});
    $('#feedback').innerHTML='<p>'+(c?c.why:'Time ran out. Read the prompt and try again.')+'</p><button id="next" class="primary">'+(lives?'Try Again':'See Results')+'</button>';
    $('#next').onclick=()=>{if(lives)deal();else end(false)};
    $('#next').scrollIntoView({block:'nearest'});return;
  }
  c.save?.();streak++;score+=Math.min(3,streak)*10;
  if(score>best){best=score;save('best',best);}
  update();answer+=c.write;
  $('#reply').textContent=answer;
  step++;
  if(step<current().steps.length){
    beep([330+step*80,550+step*85]);deal();
  }else{
    mode='review';historyLog.push([current().prompt(),answer]);
    beep([523,659,784,1047],.095);
    $('.reply').classList.add('sent');
    $('#deck').innerHTML='<div class="sentnote" role="status"><h3>Reply sent!</h3><p>'+current().insight+'</p></div><button id="next" class="primary">'+(level===rounds.length-1?'Finish Game':rounds[level+1].reset?'Open New Chat':'Next Prompt')+' →</button>';
    $('#next').onclick=()=>{level++;if(level===rounds.length)end(true);else begin();window.scrollTo(0,0);};
  }
}
function end(win){
  mode='end';beep(win?[392,523,659,784,1047,1319]:[294,247,196,147],.15);
  play.innerHTML=`<section class="console ending">
  <img src="icon.svg" width="68" alt=""><h2>${win?'Conversation complete!':'Out of hearts'}</h2>
  <p>${win?'The chat falls quiet. There’s no waiting on the other side. A new prompt will start a new sequence.':'You finished '+level+' of '+rounds.length+' prompts. Watch for words that sound right but don’t fit the conversation.'}</p>
  <div class="tally"><span>Score ${padded(score)}</span> <span>Best ${padded(best)}</span></div>
  <div class="actions"><button id="homeBtn">Main Menu</button><button class="primary" id="next">Play Again</button></div></section>`;
  $('#homeBtn').onclick=menu;$('#next').onclick=start;
}
$('#sound').onclick=()=>toggle('sound');
$('#settings').onclick=options;
$('#start').onclick=start;
$('#help').onclick=instructions;
dialog.addEventListener('click',e=>{
  const b=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
});
window.addEventListener('keydown',e=>{
  if(e.repeat||dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape')options();
  if(e.key==='Enter'&&!e.target.closest('button')){
    e.preventDefault();if(mode==='home')start();else $('#next')?.click();
  }
  if(mode==='pick'&&/^[1-3]$/.test(e.key))pick(Number(e.key)-1);
});
apply();update();
