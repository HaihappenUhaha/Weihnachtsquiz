"use strict";
const $=id=>document.getElementById(id);
const show=(id,on=true)=>{$(id).hidden=!on};
const view=id=>document.querySelectorAll(".view").forEach(el=>el.hidden=el.id!==id);
const txt=(id,v)=>{$(id).textContent=v};
const letters=["A","B","C","D"], prefix="haihappen-weihnachtsquiz-v1-";
let role=null,code="",peer=null,conn=null,connections=new Map(),players=new Map(),state={phase:"lobby",index:0},deck=[],demo=false,identity=null,retry=null,deadline=null,botTimers=[],wake=null,attempt=0,joined=false,toastTimer,answerPending=null;
const uuid=()=>crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
function toast(message){txt("toast",message);show("toast");clearTimeout(toastTimer);toastTimer=setTimeout(()=>show("toast",false),4500)}
function badge(s){txt("status",s);show("status",!!s);txt("roomBadge",demo?"🧪 DEMO":"Raum: "+code);show("roomBadge",!!code)}
function roomCode(){const c="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";return Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>c[x%c.length]).join("")}
function urlForRoom(){const u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("room",code);return u.href}
function makeDeck(){return QUESTIONS.map(([category,question,options,correct,explanation])=>{const order=[0,1,2,3];for(let i=3;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[order[i],order[j]]=[order[j],order[i]]}return {category,question,options:order.map(i=>options[i]),correct:order.indexOf(correct),explanation}})}
function player(name,id,bot=false){return {id,name,bot,connected:true,score:0,correctCount:0,answerIndex:-1,choice:null,points:0}}
function cleanup(){
  attempt++;clearTimeout(retry);clearTimeout(deadline);botTimers.forEach(clearTimeout);botTimers=[];role=null;joined=false;answerPending=null;const old=peer;peer=null;conn=null;connections.clear();if(old)old.destroy();players.clear();demo=false;code="";identity=null;state={phase:"lobby",index:0};if(wake){wake.release().catch(()=>{});wake=null}try{sessionStorage.removeItem("xmasquiz_session_v1")}catch(e){}history.replaceState(null,"",location.pathname);badge("");$("create").disabled=false;txt("create","Quizmaster starten");$("joinSubmit").disabled=false;txt("joinSubmit","Mitspielen 🎄");view("home");
}
$("homeButton").onclick=()=>{if(!role||confirm("Quiz verlassen?"))cleanup()};
$("again").onclick=cleanup;$("back").onclick=cleanup;$("joinGo").onclick=()=>{view("join");$("code").focus()};
function wakeScreen(){if(role==="host"&&navigator.wakeLock&&!wake)navigator.wakeLock.request("screen").then(w=>{wake=w;w.addEventListener("release",()=>{if(wake===w)wake=null})}).catch(()=>{})}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){wakeScreen();if(role==="guest"&&joined&&(!conn||!conn.open))connectGuest(true)}});
function showHostLobby(){view("lobby");show("qrPanel",!demo);show("demoPanel",demo);if(!demo){txt("roomCode",code);const u=urlForRoom();$("joinLink").href=u;txt("joinLink",u);$("qr").replaceChildren();if(typeof QRCode!=="undefined"){new QRCode($("qr"),{text:u,width:220,height:220,colorDark:"#0b281c",colorLight:"#fff",correctLevel:QRCode.CorrectLevel.M})}else{txt("qr","QR-Code nicht verfügbar. Verwende den Link oder Raumcode.")}}renderHost()}
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(urlForRoom());toast("Beitritts-Link kopiert!")}catch(e){prompt("Beitritts-Link kopieren:",urlForRoom())}};
$("create").onclick=()=>{if(typeof Peer==="undefined"){toast("Verbindungsdienst konnte nicht geladen werden. Bitte Seite neu laden.");return}if(role)cleanup();role="host";demo=false;deck=makeDeck();code=roomCode();badge("Verbinde…");$("create").disabled=true;txt("create","Verbinde…");startHostPeer(0)};
function startHostPeer(collisions){
 const generation=++attempt;let created=false;
 const p=new Peer(prefix+code,{debug:0});peer=p;
 const fail=message=>{if(generation!==attempt)return;cleanup();toast(message)};
 deadline=setTimeout(()=>{if(!created)fail("Verbindungsaufbau fehlgeschlagen. Prüfe das Internet und versuche es erneut.")},18000);
 p.on("open",()=>{if(generation!==attempt)return;clearTimeout(deadline);if(!created){created=true;badge("Verbunden ✅");showHostLobby();wakeScreen()}else badge("Verbunden ✅")});
 p.on("connection",c=>{if(generation===attempt)accept(c)});
 p.on("disconnected",()=>{if(generation!==attempt)return;badge("Signalserver getrennt – verbinde neu…");setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},1200)});
 p.on("error",err=>{if(generation!==attempt)return;if(!created&&err.type==="unavailable-id"&&collisions<4){clearTimeout(deadline);attempt++;p.destroy();code=roomCode();startHostPeer(collisions+1)}else if(!created)fail("Raum konnte nicht erstellt werden. "+(err.type||""));else{badge("Verbindungsproblem");toast("Signalserver-Verbindungsproblem. Lass den Quizmaster geöffnet.")}});
}
function accept(c){
 let bound=null;
 const lost=()=>{if(bound&&connections.get(bound)===c){connections.delete(bound);const p=players.get(bound);if(p)p.connected=false;publish()}};
 c.on("close",lost);c.on("error",lost);
 c.on("data",msg=>{
  if(role!=="host"||demo||!msg||typeof msg!=="object")return;
  if(msg.type==="join"&&!bound){
   const id=typeof msg.id==="string"&&/^[a-zA-Z0-9-]{16,80}$/.test(msg.id)?msg.id:null;
   const name=typeof msg.name==="string"?msg.name.trim().slice(0,22):"";
   if(!id||!name)return;
   if(state.phase!=="lobby"&&!players.has(id)){c.send({type:"reject",reason:"Das Quiz hat bereits begonnen."});return}
   bound=id;const old=connections.get(id);connections.set(id,c);if(old&&old!==c)old.close();
   if(players.has(id)){players.get(id).connected=true}else players.set(id,player(name,id));
   publish();
  }else if(msg.type==="answer"&&bound&&connections.get(bound)===c){acceptAnswer(bound,msg.index,msg.choice)}
 });
}
function snapshot(id){
 const p=players.get(id), q=deck[state.index], revealed=state.phase==="reveal";
 return {type:"state",phase:state.phase,index:state.index,remaining:remaining(),count:players.size,
 question:q?{category:q.category,question:q.question,options:q.options,...(revealed?{correct:q.correct,explanation:q.explanation}:{} )}:null,
 me:p?{name:p.name,score:revealed||state.phase==="finished"?p.score:p.score-(p.answerIndex===state.index?p.points:0),correctCount:p.correctCount,answered:p.answerIndex===state.index,choice:p.answerIndex===state.index?p.choice:null,points:revealed?p.points:0}:null,
 votes:revealed?q.options.map((_,i)=>[...players.values()].filter(p=>p.answerIndex===state.index&&p.choice===i).length):null,
 ranking:state.phase==="finished"?ranking().map(x=>({name:x.name,score:x.score,correctCount:x.correctCount,me:x.id===id})):null};
}
function publish(){if(role!=="host")return;for(const [id,c] of connections){if(c.open)try{c.send(snapshot(id))}catch(e){}}renderHost()}
function remaining(){return state.phase==="question"?Math.min(30,Math.max(0,30-(Date.now()-state.started)/1000)):0}
function acceptAnswer(id,index,choice){
 const p=players.get(id);if(state.phase!=="question"||!p||index!==state.index||p.answerIndex===index||!Number.isInteger(choice)||choice<0||choice>3)return;
 p.answerIndex=index;p.choice=choice;p.points=choice===deck[index].correct?100+Math.round(remaining()/30*50):0;p.score+=p.points;if(p.points)p.correctCount++;publish();
}
function remove(id){const c=connections.get(id);connections.delete(id);players.delete(id);if(c&&c.open){try{c.send({type:"reject",reason:"Du wurdest aus dem Raum entfernt."})}catch(e){}setTimeout(()=>c.close(),300)}publish()}
function chips(container,game=false){const el=$(container);el.replaceChildren();if(!players.size){const p=document.createElement("p");p.textContent="Noch keine Spieler. Lass deine Gäste den QR-Code scannen!";el.append(p)}for(const p of players.values()){const line=document.createElement("div");line.className="player";const label=document.createElement("span");label.textContent=(game&&p.answerIndex===state.index?"✅ ":!p.connected?"🔴 ":p.bot?"🤖 ":"🎄 ")+p.name;line.append(label);if(!(demo&&p.id==="demo-me")){const b=document.createElement("button");b.className="remove";b.textContent="×";b.title=p.name+" entfernen";b.setAttribute("aria-label",b.title);b.onclick=()=>remove(p.id);line.append(b)}el.append(line)}}
function ranking(){return [...players.values()].sort((a,b)=>b.score-a.score||b.correctCount-a.correctCount)}
function renderHost(){
 if(role!=="host")return;
 if(state.phase==="lobby"){view("lobby");txt("count",players.size+" Spieler");chips("players");$("start").disabled=![...players.values()].some(p=>p.connected);return}
 if(state.phase==="finished"){renderResults(ranking().map(p=>({...p,me:demo&&p.id==="demo-me"})));return}
 const q=deck[state.index], reveal=state.phase==="reveal",votes=q.options.map((_,i)=>[...players.values()].filter(p=>p.answerIndex===state.index&&p.choice===i).length);
 view("game");$("game").classList.toggle("demo",demo);show("phone",demo);show("hostControls");show("playerFeedback",false);
 renderQuestion(q,state.index,reveal,null,votes,true);chips("gamePlayers",true);
 const n=[...players.values()].filter(p=>p.answerIndex===state.index).length;
 txt("answered",n+" / "+players.size+" geantwortet");show("close",!reveal);show("next",reveal);txt("next",state.index===deck.length-1?"Siegerehrung starten 🏆":"Nächste Frage →");
 if(demo){const me=players.get("demo-me");txt("demoScore",me.score+" Pkt.");txt("demoQuestion",q.question);renderOptions("demoOptions",q,reveal,me.answerIndex===state.index?me.choice:null,false,null,i=>acceptAnswer(me.id,state.index,i));show("demoFeedback",reveal||me.answerIndex===state.index);txt("demoFeedback",reveal?(me.answerIndex===state.index?(me.points?"🎉 Richtig! +"+me.points+" Punkte":"❌ Leider daneben!"):"Keine Antwort"):"✅ Antwort gespeichert")}
 tick();
}
function startQuestion(index){
 state={phase:"question",index,started:Date.now()};botTimers.forEach(clearTimeout);botTimers=[];
 if(demo)for(const p of players.values())if(p.bot){botTimers.push(setTimeout(()=>{const q=deck[index];const wrong=[0,1,2,3].filter(i=>i!==q.correct);acceptAnswer(p.id,index,Math.random()<.6?q.correct:wrong[Math.floor(Math.random()*3)])},3000+Math.random()*12000))}
 publish();
}
$("start").onclick=()=>{if(role==="host"&&state.phase==="lobby"&&[...players.values()].some(p=>p.connected))startQuestion(0)};
$("close").onclick=()=>{if(role==="host"&&state.phase==="question"&&!$("close").disabled){state.phase="reveal";botTimers.forEach(clearTimeout);publish()}};
$("next").onclick=()=>{if(role==="host"&&state.phase==="reveal"){if(state.index+1<deck.length)startQuestion(state.index+1);else{state.phase="finished";publish()}}};
$("demo").onclick=()=>{if(role)cleanup();role="host";demo=true;code="DEMO";deck=makeDeck();for(const [id,name,bot] of [["demo-me","Du (Testspieler) 🎅",false],["bot-1","Rudolf 🦌",true],["bot-2","Tante Erna 🍪",true],["bot-3","Der Grinch 😈",true]])players.set(id,player(name,id,bot));badge("");showHostLobby()};
function saveSession(){try{sessionStorage.setItem("xmasquiz_session_v1",JSON.stringify({code,identity}))}catch(e){}}
function readSession(){try{return JSON.parse(sessionStorage.getItem("xmasquiz_session_v1"))}catch(e){return null}}
$("joinForm").onsubmit=e=>{e.preventDefault();const c=$("code").value.trim().toUpperCase(),name=$("name").value.trim();if(!/^[A-Z0-9]{4}$/.test(c)||!name)return;const saved=readSession();identity={id:saved?.code===c&&saved.identity?.name===name?saved.identity.id:uuid(),name};role="guest";code=c;joined=false;answerPending=null;connectGuest(false)};
function connectGuest(reconnect){
 if(role!=="guest")return;if(typeof Peer==="undefined"){txt("joinError","Verbindungsdienst nicht geladen. Bitte neu laden.");return}
 clearTimeout(retry);clearTimeout(deadline);const seq=++attempt;const old=peer;peer=null;conn=null;if(old)old.destroy();
 $("joinSubmit").disabled=true;txt("joinSubmit","Verbinde…");txt("joinError","");badge(reconnect?"Verbinde neu…":"Verbinde…");
 const p=new Peer({debug:0});peer=p;
 let received=false,failed=false;
 function fail(message){if(seq!==attempt||failed)return;failed=true;clearTimeout(deadline);badge("Nicht verbunden");if(joined){toast(message+" – neuer Versuch…");retry=setTimeout(()=>connectGuest(true),3000)}else{view("join");txt("joinError",message);$("joinSubmit").disabled=false;txt("joinSubmit","Mitspielen 🎄");attempt++;p.destroy();peer=null;conn=null}}
 deadline=setTimeout(()=>fail("Raum nicht erreichbar. Prüfe den Code und ob der Quizmaster geöffnet ist."),18000);
 p.on("open",()=>{if(seq!==attempt)return;const c=p.connect(prefix+code,{reliable:true});conn=c;
 c.on("open",()=>{if(seq===attempt)c.send({type:"join",...identity})});
 c.on("data",msg=>{if(seq!==attempt||!msg)return;if(msg.type==="reject"){joined=false;const reason=msg.reason||"Beitritt abgelehnt";cleanup();view("join");txt("joinError",reason);return}if(msg.type!=="state"||!msg.me)return;
 clearTimeout(deadline);received=true;joined=true;saveSession();const u=new URL(location.href);u.searchParams.set("room",code);history.replaceState(null,"",u);badge("Verbunden ✅");$("joinSubmit").disabled=false;txt("joinSubmit","Mitspielen 🎄");renderGuest(msg);});
 c.on("close",()=>fail("Verbindung zum Quizmaster getrennt"));c.on("error",()=>fail("Verbindungsfehler"));
 });
 p.on("error",err=>fail(err.type==="peer-unavailable"?"Raum nicht gefunden. Prüfe den Raumcode.":"Verbindungsfehler. Prüfe das Internet."));
 p.on("disconnected",()=>{if(seq===attempt&&!p.destroyed)try{p.reconnect()}catch(e){if(!received)fail("Signalserver nicht erreichbar")}});
}
let guestState=null,guestUntil=0;
function renderGuest(s){
 guestState=s;guestUntil=Date.now()+s.remaining*1000;
 if(answerPending!==null&&(s.index!==answerPending.index||s.me.answered||s.phase!=="question"))answerPending=null;
 if(s.phase==="lobby"){view("waiting");txt("welcome","Willkommen, "+s.me.name+"!");txt("waitingCount",s.count+" Spieler in der Lobby");return}
 if(s.phase==="finished"){renderResults(s.ranking);return}
 view("game");$("game").classList.remove("demo");show("phone",false);show("hostControls",false);const reveal=s.phase==="reveal";
 renderQuestion(s.question,s.index,reveal,s.me.answered?s.me.choice:answerPending?.choice,s.votes,false);
 show("playerFeedback",reveal||s.me.answered||!!answerPending);
 txt("playerFeedback",reveal?(s.me.answered?(s.me.points?"🎉 Richtig! +"+s.me.points+" Punkte":"❌ Leider daneben!"):"⏳ Keine Antwort abgegeben")+" · "+s.me.score+" Punkte":s.me.answered?"✅ Antwort gespeichert – warte auf den Quizmaster.":"Antwort wird übertragen…");
 tick();
}
function answerGuest(choice){if(!guestState||guestState.phase!=="question"||guestState.me.answered||answerPending)return;if(!conn||!conn.open){toast("Verbindung noch nicht hergestellt. Bitte kurz warten.");return}const index=guestState.index;answerPending={index,choice};conn.send({type:"answer",index,choice});renderGuest(guestState);setTimeout(()=>{if(answerPending?.index===index){answerPending=null;renderGuest(guestState);toast("Antwort nicht bestätigt. Bitte erneut versuchen.")}},3000)}
function renderQuestion(q,index,reveal,choice,votes,host){if(!q)return;txt("number","Frage "+(index+1)+" / "+QUESTIONS.length);txt("category",q.category);txt("question",q.question);renderOptions("options",q,reveal,choice,host,votes,answerGuest);show("fact",reveal);if(reveal)txt("explanation",q.explanation)}
function renderOptions(id,q,reveal,choice,host,votes,action){const el=$(id);el.replaceChildren();q.options.forEach((value,i)=>{const b=document.createElement("button");b.className="option";b.disabled=host||reveal||choice!=null;
 if(reveal)b.classList.add(i===q.correct?"correct":i===choice?"wrong":"dim");else if(choice!=null)b.classList.add(i===choice?"selected":"dim");
 const l=document.createElement("b");l.textContent=letters[i];const t=document.createElement("span");t.textContent=value;b.append(l,t);if(reveal&&votes){const v=document.createElement("em");v.textContent=votes[i]+"×";b.append(v)}b.onclick=()=>action(i);el.append(b)})}
function tick(){
 if($("game").hidden)return;const phase=role==="host"?state.phase:guestState?.phase;
 const r=phase==="question"?(role==="host"?remaining():Math.min(30,Math.max(0,(guestUntil-Date.now())/1000))):0;
 txt("timer",phase==="reveal"?"Aufgelöst":Math.ceil(r)+"s");$("bar").style.width=(r/30*100)+"%";show("expired",phase==="question"&&r<=0);
 txt("expired",role==="host"?"⏰ Zeit abgelaufen! Du kannst die Runde jetzt schließen.":"⏰ Zeit abgelaufen! Antworten sind möglich, bis der Quizmaster schließt.");
 if(role==="host"&&phase==="question"){const all=players.size>0&&[...players.values()].every(p=>p.answerIndex===state.index);$("close").disabled=!all&&r>0;txt("closeHint",all?"Alle haben geantwortet!":r<=0?"Zeit abgelaufen.":"Warte auf Antworten oder Timer ("+Math.ceil(r)+"s)…")}else txt("closeHint","");
}
setInterval(tick,200);
function renderResults(list){
 view("results");const me=list.findIndex(p=>p.me);show("personal",me>=0);if(me>=0)txt("personal","Dein Ergebnis: Platz "+(me+1)+" · "+list[me].score+" Punkte");
 const pod=$("podium"),rank=$("ranking");pod.replaceChildren();rank.replaceChildren();
 for(const i of [1,0,2]){const p=list[i];if(!p)continue;const c=document.createElement("article");c.className="card"+(i===0?" winner":"");const h=document.createElement("h2");h.textContent=["🥇","🥈","🥉"][i]+" "+p.name;const v=document.createElement("strong");v.textContent=p.score+" Punkte";c.append(h,v);pod.append(c)}
 list.forEach((p,i)=>{const row=document.createElement("div");row.className="rankrow";const a=document.createElement("span");a.textContent=(i+1)+". "+p.name+(p.me?" (Du)":"")+" · "+p.correctCount+"/"+QUESTIONS.length+" richtig";const b=document.createElement("strong");b.textContent=p.score+" Pkt.";row.append(a,b);rank.append(row)})
}
(function init(){
 const c=new URLSearchParams(location.search).get("room");if(c&&/^[a-z0-9]{4}$/i.test(c)){code=c.toUpperCase();$("code").value=code;view("join");const old=readSession();if(old?.code===code&&old.identity?.id&&old.identity?.name){identity=old.identity;$("name").value=identity.name;role="guest";joined=false;connectGuest(false)}else $("name").focus()}
 const canvas=$("snow"),ctx=canvas.getContext("2d");if(!ctx||matchMedia("(prefers-reduced-motion: reduce)").matches)return;let flakes=[];function resize(){canvas.width=innerWidth;canvas.height=innerHeight;flakes=Array.from({length:Math.min(65,Math.floor(innerWidth/20))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2+1,s:.3+Math.random()*.7}))}resize();addEventListener("resize",resize);function snow(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#fff9d980";for(const f of flakes){ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y=(f.y+f.s)%canvas.height;f.x=(f.x+.12)%canvas.width}requestAnimationFrame(snow)}snow();
})();