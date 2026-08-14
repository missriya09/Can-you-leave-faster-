
const $=id=>document.getElementById(id);
const card=$("card"),emoji=$("emoji"),ey=$("eyebrow"),title=$("title"),msg=$("message"),game=$("game"),actions=$("actions"),bar=$("bar"),meterText=$("meterText"),status=$("status"),timer=$("timer"),scores=$("scores");
let level=0,clicks=0,mistakes=0,start=Date.now(),score=1000,escaped=false;
const seed=Math.floor(Math.random()*1e9);
const emojis=["🍕","🐸","🦆","🍩","🚀","🦄","🍔","🌵","👻","🍉","🧸","🛸"];
let memorySeq=[],trolls=["Nice try. 😭","That was confident.","The button saw that coming.","Absolutely not.","You really clicked that?","The exit is embarrassed for you.","Interesting choice. Wrong, but interesting.","HAHA. NO.","Your free time belongs to us now."];

function update(){let p=Math.min(level/12*100,100);bar.style.width=p+"%";meterText.textContent=`Escape progress: ${Math.round(p)}%`;status.textContent=escaped?"OPEN":"LOCKED";renderScores()}
function fx(k="shake"){card.classList.remove("shake","glitch","rotate-screen","invert","troll");void card.offsetWidth;card.classList.add(k)}
function troll(){msg.textContent=trolls[Math.floor(Math.random()*trolls.length)];fx(Math.random()<.35?"rotate-screen":Math.random()<.5?"troll":"shake")}
function head(e,k,t,m){emoji.textContent=e;ey.textContent=k;title.textContent=t;msg.textContent=m;game.innerHTML="";actions.innerHTML=""}
function btn(text,fn,cls="btn"){let b=document.createElement("button");b.className=cls;b.textContent=text;b.onclick=fn;actions.appendChild(b);return b}
function box(q,items,handler){game.innerHTML=`<div class="box"><div class="question">${q}</div><div class="choices"></div></div>`;let c=game.querySelector(".choices");items.forEach((x,i)=>{let b=document.createElement("button");b.className="btn"+(i===0?" primary":"");b.textContent=x;b.onclick=()=>handler(i,b);c.appendChild(b)})}
function fail(t){mistakes++;score=Math.max(0,score-70);msg.textContent=t||trolls[Math.floor(Math.random()*trolls.length)];fx(Math.random()<.3?"rotate-screen":Math.random()<.5?"glitch":"shake");if(Math.random()<.18)jumpScare()}
function jumpScare(){let s=document.createElement("div");s.id="scare";s.innerHTML='<div class="scare-face">👹</div><div class="scare-text">YOU THOUGHT YOU COULD LEAVE?</div>';document.body.appendChild(s);setTimeout(()=>s.remove(),850)}
function randomMemory(){
 head("🧠","MINI-GAME","MEMORY PANIC","Easy mode: remember a tiny pattern. You get 3 rounds.");
 const roundsTotal=3;
 const roundLengths=[2,2,3];
 const shuffled=[...emojis].sort(()=>Math.random()-.5);
 let round=1, completed=false;

 game.innerHTML='<div class="box"><div class="memory-round" id="memoryRound">ROUND 1 / 3</div><div class="memory-grid"></div><div class="tiny" id="memoryHint">Watch the emojis, then tap them in order.</div></div>';
 const g=game.querySelector(".memory-grid");
 const shown=shuffled.slice(0,6);
 shown.forEach((x,i)=>{let b=document.createElement("button");b.className="memory-tile";b.textContent=x;b.dataset.x=x;g.appendChild(b)});
 const tiles=[...g.children];

 function memeBreak(nextRound){
   const overlay=document.createElement("div");
   overlay.className="meme-break";
   overlay.innerHTML=`<div class="box"><div class="meme-emoji" id="memeEmoji">😂</div><div class="question" id="memeText">YOUR BRAIN HAS ENTERED AIRPLANE MODE ✈️</div><div class="tiny">TROLL BREAK — NEXT ROUND IN <b id="memeTimer">15</b>s</div><button class="btn troll-btn" id="memeBtn">I AM NOT IMPATIENT</button></div>`;
   game.appendChild(overlay);
   const memes=[["😂","YOUR BRAIN HAS ENTERED AIRPLANE MODE ✈️"],["🗿","THE WEBSITE IS JUDGING YOUR MEMORY."],["🐸","BRO FORGOT TWO EMOJIS ALREADY."],["👁️","DON'T LOOK BEHIND YOU. JUST KIDDING."],["🍌","BANANA HAS JOINED THE MEETING."],["🤡","YOU'RE DOING GREAT. PROBABLY."],["🫠","PROCESSING... PLEASE PRETEND TO BE PATIENT."]];
   let i=0,left=15; const timerEl=overlay.querySelector('#memeTimer'),emojiEl=overlay.querySelector('#memeEmoji'),textEl=overlay.querySelector('#memeText'),btnEl=overlay.querySelector('#memeBtn');
   const interval=setInterval(()=>{ left--; timerEl.textContent=left; if(left>0 && left%2===0){i=(i+1)%memes.length;emojiEl.textContent=memes[i][0];textEl.textContent=memes[i][1];} if(left<=0){clearInterval(interval);round=nextRound;overlay.remove();const roundEl=$("memoryRound");if(roundEl)roundEl.textContent=`ROUND ${round} / ${roundsTotal}`;startRound();}},1000);
   btnEl.onclick=()=>{clicks++;score+=5;btnEl.textContent=["OKAY BOSS 😭","CALM DOWN 😂","YOU CLICKED IT. PROUD?","NICE TRY 🗿"][Math.floor(Math.random()*4)];};
   btnEl.onmouseenter=()=>{if(Math.random()<.7)btnEl.style.transform=`translate(${Math.random()*80-40}px,${Math.random()*30-15}px)`};
 }

 function startRound(){
   const len=roundLengths[round-1];
   memorySeq=[...shuffled].slice(0,len);
   let pos=0;
   $("memoryHint").textContent="WATCH...";
   tiles.forEach(t=>{t.classList.remove("show");t.disabled=true});
   memorySeq.forEach((x,j)=>setTimeout(()=>{
     const t=tiles.find(z=>z.dataset.x===x);
     if(t){t.classList.add("show");setTimeout(()=>t.classList.remove("show"),500);}
   },j*650));
   setTimeout(()=>{
     $("memoryHint").textContent="NOW! Tap the emojis in the same order. ❤️";
     tiles.forEach(t=>t.disabled=false);
     pos=0;
     tiles.forEach(t=>t.onclick=()=>{
       if(t.disabled)return;
       clicks++;
       if(t.dataset.x!==memorySeq[pos]){
         mistakes++;score=Math.max(0,score-10);
         $("memoryHint").textContent="Oops 😄 No punishment — watch it again!";
         tiles.forEach(x=>x.classList.add("combo-wrong"));
         setTimeout(()=>tiles.forEach(x=>x.classList.remove("combo-wrong")),250);
         setTimeout(startRound,600);
         return;
       }
       t.classList.add("show");
       setTimeout(()=>t.classList.remove("show"),180);
       pos++;
       score+=10;
       if(pos===memorySeq.length){
         tiles.forEach(x=>x.disabled=true);
         score+=40;
         if(round<roundsTotal){
           $("memoryHint").textContent="PERFECT! Meme break incoming 😂";
           setTimeout(()=>memeBreak(round+1),450);
         }else{
           score+=100; level=3; setTimeout(render,500);
         }
       }
     });
   },len*650+550);
 }
 startRound();
}
function targetGame(){
 head("🎯","MINI-GAME","CATCH THE DOT","Hit it 6 times. It gets faster.");
 game.innerHTML='<div class="box"><div class="target-area"></div><div class="tiny" id="hits">Hits: 0 / 6</div></div>';
 let area=game.querySelector(".target-area"),d=document.createElement("button");d.className="target";d.textContent="HIT";area.appendChild(d);let n=0;
 function move(){d.style.left=(Math.random()*78+5)+"%";d.style.top=(Math.random()*65+8)+"%"}
 d.onclick=()=>{clicks++;n++;score+=20;$("hits").textContent=`Hits: ${n} / 6`;move();if(Math.random()<.25)jumpScare();if(n>=6){level=5;setTimeout(render,400)}};move()
}
function runaway(){
 head("🏃","MINI-GAME","CATCH THE EXIT","It knows you're coming. Catch it 4 times.");
 game.innerHTML='<div class="box moving-btn-area"></div>';let area=game.firstChild,d=document.createElement("button");d.className="btn primary runaway";d.textContent="EXIT";area.appendChild(d);let n=0;
 function move(){d.style.left=(4+Math.random()*82)+"%";d.style.top=(8+Math.random()*140)+"px";if(Math.random()<.22)fx("glitch")}
 d.onmouseenter=move;d.ontouchstart=e=>{e.preventDefault();move()};d.onclick=()=>{clicks++;n++;if(n<4){move();msg.textContent=`CAUGHT ${n}/4. Stop touching me.`}else{level=9;render()}};move()
}

function comboGame(){
 head("⚡","MINI-GAME","CODE CRASH","Easy mode 😌 — watch a short pattern, then tap the same buttons in order.");
 const size=6, rounds=3;
 game.innerHTML=`<div class="box combo-box">
   <div class="combo-top"><span id="comboRound">ROUND 1 / ${rounds}</span><span id="comboTimer">8.0s</span></div>
   <div class="combo-grid">${Array.from({length:size},(_,i)=>`<button class="combo-tile" data-i="${i}">?</button>`).join("")}</div>
   <div class="tiny" id="comboHint">Watch the sequence...</div>
 </div>`;
 const tiles=[...game.querySelectorAll(".combo-tile")];
 let round=1, sequence=[],input=[],deadline,raf;

 function setTimer(){
   const left=Math.max(0,deadline-Date.now());
   const el=$("comboTimer");
   if(el) el.textContent=(left/1000).toFixed(1)+"s";
   if(left<=0){cancelAnimationFrame(raf);$("comboHint").textContent="Too slow 😄 — same round, try again!";mistakes++;score=Math.max(0,score-10);setTimeout(flash,500);return}
   raf=requestAnimationFrame(setTimer);
 }
 function flash(){
   tiles.forEach(t=>{t.classList.remove("combo-show","combo-hit");t.textContent="?"});
   const lengths=[2,2,3];
   sequence=Array.from({length:lengths[round-1]},()=>Math.floor(Math.random()*size));
   sequence.forEach((idx,j)=>setTimeout(()=>{
     tiles[idx].classList.add("combo-show");tiles[idx].textContent="◆";
     setTimeout(()=>{tiles[idx].classList.remove("combo-show");tiles[idx].textContent="?"},280);
   },j*360));
   setTimeout(()=>{
     input=[];deadline=Date.now()+15000;
     $("comboHint").textContent="NOW! Repeat it.";
     $("comboRound").textContent=`ROUND ${round} / ${rounds}`;
     setTimer();
   },sequence.length*360+450);
 }
 tiles.forEach(t=>t.onclick=()=>{
   const idx=Number(t.dataset.i);clicks++;
   if(Date.now()>deadline){fail("TIME MELTED. Try again.");return}
   t.classList.add("combo-hit");setTimeout(()=>t.classList.remove("combo-hit"),120);
   if(idx!==sequence[input.length]){mistakes++;score=Math.max(0,score-30);msg.textContent="Almost! 😄 The pattern shuffled itself. Try the next challenge.";cancelAnimationFrame(raf);
     tiles.forEach(x=>x.classList.add("combo-wrong"));setTimeout(()=>tiles.forEach(x=>x.classList.remove("combo-wrong")),350);
     setTimeout(()=>{flash()},650);return}
   input.push(idx);score+=10;
   if(input.length===sequence.length){
     cancelAnimationFrame(raf);
     if(round<rounds){score+=80;round++;$("comboHint").textContent="CLEAN! Next pattern...";setTimeout(flash,500)}
     else{score+=200;level=7;setTimeout(render,500)}
   }
 });
 flash();
}
function renderScores(){if(!scores)return;let a=JSON.parse(localStorage.getItem("ycl_scores")||"[]");scores.innerHTML=a.length?a.map((x,i)=>`<li><span>${i+1}. ${safe(x.name)} · ${x.clicks} clicks</span><b>${x.score}</b></li>`).join(""):'<li><span>No escapes yet</span><b>BE #1</b></li>'}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function save(){let name=(prompt("Name for the local leaderboard:","Anonymous")||"Anonymous").slice(0,18),a=JSON.parse(localStorage.getItem("ycl_scores")||"[]");a.push({name,score:Math.max(0,score-mistakes*20),clicks});a.sort((x,y)=>y.score-x.score);localStorage.setItem("ycl_scores",JSON.stringify(a.slice(0,10)));renderScores();msg.textContent="YOU ARE ON THE BOARD. Now beat yourself.";fx("troll")}
function share(){let text=`I escaped YOU CAN'T LEAVE with ${Math.max(0,score-mistakes*20)} points. Can you beat me?`;if(navigator.share)navigator.share({title:"YOU CAN'T LEAVE",text,url:location.href}).catch(()=>{});else navigator.clipboard?.writeText(text+" "+location.href).then(()=>alert("Copied!"))}

function render(){
 update();
 if(level===0){head("🚪","WELCOME","YOU CAN'T LEAVE.","Puzzles. Mini-games. Trolls. Occasional jumpscares. You were warned.");btn("ENTER",()=>{clicks++;level=1;render()},"btn primary");btn("I'M LEAVING",()=>{clicks++;jumpScare();troll()});return}
 if(level===1){head("🧩","PUZZLE 1","THE HONEST BUTTON","Which answer is the least trustworthy?");box("Choose:",["THIS ONE","THE NEXT ONE","ALL OF THEM","NONE"],i=>{clicks++;if(i===2){level=2;render()}else fail("The website has noted your answer. It disagrees.")});return}
 if(level===2){randomMemory();return}
 if(level===3){head("🔐","PUZZLE 2","PASSWORD","The password changes every round. Read the clue carefully.");let pw=["BANANA","DOOR","PICKLE","ESCAPE"][seed%4];game.innerHTML=`<div class="box"><div class="question">Clue: the secret word is <b>${pw[0]+pw.slice(1).toLowerCase()}</b> but only the letters ${pw[0].length%2?"feel":"look"} important.</div><input id="pw" class="input" placeholder="type the word"></div>`;btn("UNLOCK",()=>{clicks++;if($("pw").value.trim().toUpperCase()===pw){level=4;render()}else fail("Wrong password. The password is literally on the screen. 😭")}, "btn primary");return}
 if(level===4){targetGame();return}
 if(level===5){head("🚪","PUZZLE 3","THREE DOORS","One goes forward. One goes backward. One is a troll.");box("Pick a door:",["A","B","C"],i=>{clicks++;if(i===2){level=6;render()}else if(i===1){level=1;fail("BACK TO THE BEGINNING. 😂")}else fail("That door has a personal grudge against you.")});return}
 if(level===6){comboGame();return}
 if(level===7){head("🧩","PUZZLE 4","ODD ONE OUT","One emoji doesn't belong.");box("Find it:",["🍎","🍊","🍐","🚪"],i=>{clicks++;if(i===3){level=8;render()}else fail("Fruitful. But wrong.")});return}
 if(level===8){runaway();return}
 if(level===9){head("👀","TROLL ROOM","THE BUTTON IS LYING","Maybe.");game.innerHTML='<div class="box moving-btn-area"></div>';let area=game.firstChild,d=document.createElement("button");d.className="btn primary fake-exit";d.textContent="REAL EXIT";area.appendChild(d);let n=0;function mv(){d.style.left=(Math.random()*75+5)+"%";d.style.top=(Math.random()*120+20)+"px";d.style.transform=`rotate(${Math.random()*18-9}deg)`}d.onmouseenter=()=>{n++;mv();msg.textContent=n%3===0?"WHY DO YOU KEEP TRUSTING IT?":"NOPE. 😂";if(n===3 || n===6 || Math.random()<.15)jumpScare()};d.ontouchstart=e=>{e.preventDefault();n++;mv()};d.onclick=()=>{clicks++;level=10;render()};mv();return}
 if(level===10){head("🔓","FINAL PUZZLE","SAY THE MAGIC WORD","Type the only word that can end this.");game.innerHTML='<div class="box"><input id="secret" class="input" placeholder="hint: the title tells you"></div>';btn("SUBMIT",()=>{clicks++;if($("secret").value.trim().toLowerCase()==="leave"){level=11;render()}else fail("That isn't the word. You literally entered a website called YOU CAN'T LEAVE.")},"btn primary");return}
 if(level===11){head("🎉","ESCAPE APPROVED","YOU ESCAPED.","You survived the puzzles, mini-games and trolling.");escaped=true;status.textContent="OPEN";bar.style.width="100%";meterText.textContent="Escape progress: 100%";let sec=Math.floor((Date.now()-start)/1000),final=Math.max(0,score-mistakes*20);msg.innerHTML=`<b>${final} POINTS</b><br>Time: ${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")} · Clicks: ${clicks} · Mistakes: ${mistakes}`;btn("SAVE SCORE",save,"btn primary");btn("SHARE",share,"btn");btn("PLAY AGAIN",()=>location.reload(),"btn");return}
}
render();setInterval(()=>{let s=Math.floor((Date.now()-start)/1000);timer.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},250);
