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
function urlForRoom(){const u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("room",code);if(keys)u.hash=keys.pub;return u.href}
function makeDeck(){return QUESTIONS.map(([category,question,options,correct,explanation])=>{const order=[0,1,2,3];for(let i=3;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[order[i],order[j]]=[order[j],order[i]]}return {category,question,options:order.map(i=>options[i]),correct:order.indexOf(correct),explanation}})}
function player(name,id,bot=false){return {id,name,bot,connected:true,score:0,correctCount:0,correctMs:0,choiceMs:0,answerIndex:-1,choice:null,points:0}}
function cleanup(){
  stopFilm();guestState=null;
  attempt++;stopNetwork();clearTimeout(retry);clearTimeout(deadline);botTimers.forEach(clearTimeout);botTimers=[];role=null;joined=false;answerPending=null;const old=peer;peer=null;conn=null;connections.clear();if(old)old.destroy();players.clear();demo=false;code="";identity=null;state={phase:"lobby",index:0};if(wake){wake.release().catch(()=>{});wake=null}try{sessionStorage.removeItem("xmasquiz_session_v1")}catch(e){}history.replaceState(null,"",location.pathname);badge("");$("create").disabled=false;txt("create","Quizmaster starten");$("joinSubmit").disabled=false;txt("joinSubmit","Mitspielen 🎄");view("home");
}
$("homeButton").onclick=()=>{if(!role||confirm("Quiz verlassen?"))cleanup()};
$("again").onclick=cleanup;$("back").onclick=cleanup;$("joinGo").onclick=()=>{view("join");$("code").focus()};
function wakeScreen(){if(role==="host"&&navigator.wakeLock&&!wake)navigator.wakeLock.request("screen").then(w=>{wake=w;w.addEventListener("release",()=>{if(wake===w)wake=null})}).catch(()=>{})}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){wakeScreen();if(role==="guest"&&joined&&(!conn||!conn.open))connectGuest(true);else if(role==="guest"&&conn?.relay&&conn.open)conn.send({type:"sync"})}});
function showHostLobby(){view("lobby");show("qrPanel",!demo);show("demoPanel",demo);if(!demo){txt("roomCode",code);const u=urlForRoom();$("joinLink").href=u;txt("joinLink",u);$("qr").replaceChildren();if(typeof QRCode!=="undefined"){new QRCode($("qr"),{text:u,width:246,height:246,colorDark:"#0b281c",colorLight:"#fff",correctLevel:QRCode.CorrectLevel.M})}else{txt("qr","QR-Code nicht verfügbar. Verwende den Link oder Raumcode.")}}renderHost()}
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(urlForRoom());toast("Beitritts-Link kopiert!")}catch(e){prompt("Beitritts-Link kopieren:",urlForRoom())}};
let keys=null, relay=null, relayReady=false, signalReady=false;
let relayTimer, signalTimer, guestTimer;
function stopNetwork() {
  clearTimeout(relayTimer);
  clearTimeout(signalTimer);
  clearTimeout(guestTimer);
  const oldRelay = relay;
  relay=null;
  if (conn?.relay) conn.close();
  oldRelay?.stop();
  keys=null;
  signalReady=relayReady=false;
}
$("create").onclick=()=>{
  if(role) cleanup();
  role="host";
  demo=false;
  deck=makeDeck();
  code=roomCode();
  $("create").disabled=true;
  txt("create","Verbinde…");
  startHostPeer(0);
};
function startHostPeer(collisions) {
  const gen=++attempt;
  let created=false;
  keys=window.nacl && window.Paho && typeof QuizRelay!=="undefined" ? QuizRelay.createKeys() : null;
  badge("Verbinde…");
  function update(){
    if (gen!==attempt) return;
    if (signalReady || relayReady) {
      if (!created) {
        created=true;
        clearTimeout(deadline);
        showHostLobby();
        wakeScreen();
      }
      badge(relayReady ? "Online · Vermittlung bereit" : "Online · Direktverbindung");
    } else if (created) badge("Verbindung unterbrochen · neuer Versuch…");
  }
  deadline=setTimeout(()=>{
    if (gen!==attempt || created) return;
    cleanup();
    toast("Kein Verbindungsdienst erreichbar. Prüfe dein Internet und lade die Seite neu.");
  },20000);
  function listen(server){
    if (gen!==attempt || !keys) return;
    try {
      relay=QuizRelay.connect({room:code,keys,host:true,server,
        ready(){relayReady=true;update();},
        incoming(c){if(gen===attempt) accept(c);},
        failed(){
          if(gen!==attempt) return;
          relayReady=false;
          update();
          relayTimer=setTimeout(()=>listen(1-server),server===0 ? 300 : 5000);
        }
      });
    } catch (e){console.error(e);relayReady=false;update();}
  }
  function signal(){
    if (gen!==attempt || !window.Peer) return;
    let p;
    try {p=new Peer(prefix+code,{debug:0});} catch {return;}
    peer=p;
    const valid=()=>gen===attempt && p===peer;
    p.on("open",()=>{if(valid()){signalReady=true;update();}});
    p.on("connection",c=>{if(valid())accept(c);});
    p.on("disconnected",()=>{
      if(!valid())return;
      signalReady=false;
      update();
      clearTimeout(signalTimer);
      signalTimer=setTimeout(()=>{
        if (!valid()) return;
        if(p.destroyed)signal();
        else if(p.disconnected)try{p.reconnect();}catch{}
      },2500);
    });
    p.on("error",err=>{
      if(!valid())return;
      if(err.type==="unavailable-id"){
        if (!players.size && state.phase==="lobby" && collisions<4) {
          attempt++;
          clearTimeout(deadline);
          stopNetwork();
          peer=null;
          p.destroy();
          code=roomCode();
          startHostPeer(collisions+1);
        } else {
          signalReady=false;
          update();
        }
      }
    });
  }
  listen(0);
  signal();
}
function accept(c){
 let bound=null;
 const lost=()=>{if(bound&&connections.get(bound)===c){connections.delete(bound);const p=players.get(bound);if(p)p.connected=false;publish()}};
 c.on("close",lost);c.on("error",lost);
 c.on("data",msg=>{
  if(role!=="host"||demo||!msg||typeof msg!=="object")return;
  if(msg.type==="clock" && bound && connections.get(bound)===c && Number.isFinite(msg.sent)){
   c.send({type:"clock",sent:msg.sent,host:Date.now()});
   return;
  }
  if(msg.type==="join"&&!bound){
   const id=typeof msg.id==="string"&&/^[a-zA-Z0-9-]{16,80}$/.test(msg.id)?msg.id:null;
   const name=typeof msg.name==="string"?msg.name.trim().slice(0,22):"";
   if(!id||!name)return;
   if(state.phase!=="lobby"&&!players.has(id)){c.send({type:"reject",reason:"Das Quiz hat bereits begonnen."});return}
   bound=id;if(c.relay)c.bound=true;const old=connections.get(id);connections.set(id,c);if(old&&old!==c)old.close();
   if(players.has(id)){players.get(id).connected=true}else players.set(id,player(name,id));
   publish();
  }else if(msg.type==="sync"&&bound&&connections.get(bound)===c){publish(bound)}else if(msg.type==="answer"&&bound&&connections.get(bound)===c){acceptAnswer(bound,msg.index,msg.choice,msg.request)}
 });
}
function snapshot(id){
 const p=players.get(id), q=deck[state.index], revealed=state.phase==="reveal";
 return {type:"state",phase:state.phase,index:state.index,remaining:remaining(),count:players.size,
 film:state.phase==="film"?{id:state.film,start:state.started,now:Date.now()}:null,
 question:q&&state.phase!=="film"?{category:q.category,question:q.question,options:q.options,...(revealed?{correct:q.correct,explanation:q.explanation}:{} )}:null,
 me:p?{name:p.name,score:p.score,correctCount:p.correctCount,request:p.request,answered:p.answerIndex===state.index,choice:p.answerIndex===state.index?p.choice:null,points:revealed&&p.answerIndex===state.index?p.points:0}:null,
 votes:revealed?q.options.map((_,i)=>[...players.values()].filter(p=>p.answerIndex===state.index&&p.choice===i).length):null,
 ranking:state.phase==="finished"||checkpoint(state)?ranking().map(x=>({name:x.name,score:x.score,correctCount:x.correctCount,correctMs:x.correctMs,place:x.place,me:x.id===id})):null};
}
function publish(onlyId){
  if(role!=="host")return;
  for(const [id,c] of connections){
    if(onlyId && onlyId!==id)continue;
    if(c.open)try{c.send(snapshot(id))}catch{c.close();}
  }
  renderHost();
}
function remaining(){return state.phase==="question"?Math.min(30,Math.max(0,30-(Date.now()-state.started)/1000)):0}
function acceptAnswer(id,index,choice,request=null){
  const p=players.get(id);
  if(state.phase!=="question" || !p || index!==state.index ||
     !Number.isInteger(choice) || choice<0 || choice>3) return;
  // Repeated clicks on the same option leave its original timestamp intact.
  if(p.answerIndex!==index || p.choice!==choice){
    p.answerIndex=index;
    p.choice=choice;
    p.choiceMs=Math.max(0,Date.now()-state.started);
  }
  p.request=typeof request==="string" ? request.slice(0,64) : null;
  publish(id);
}
function closeRound(){
  if(role!=="host" || state.phase!=="question" || $("close").disabled) return;
  state.phase="reveal";
  botTimers.forEach(clearTimeout);
  // Only the last choice accepted by the host counts, once per round.
  for(const p of players.values()){
    const right=p.answerIndex===state.index && p.choice===deck[state.index].correct;
    p.points=right ? 100 : 0;
    p.score+=p.points;
    if(right){
      p.correctCount++;
      p.correctMs+=p.choiceMs;
    }
  }
  publish();
}
function checkpoint(s){
  return s.phase==="reveal" && s.index===14;
}
function showStandings(s,list){
  const visible=checkpoint(s);
  show("standings",visible);
  if(!visible)return;
  txt("standingTitle","Zwischenstand nach "+(s.index+1)+" Fragen");
  renderRows($("standingRows"),list,s.index+1);
  show("standingWait",role==="guest");
}
function remove(id){const c=connections.get(id);connections.delete(id);players.delete(id);if(c&&c.open){try{c.send({type:"reject",reason:"Du wurdest aus dem Raum entfernt."})}catch(e){}setTimeout(()=>c.close(),300)}publish()}
function chips(container,game=false){const el=$(container);el.replaceChildren();if(!players.size){const p=document.createElement("p");p.textContent="Noch keine Spieler. Lass deine Gäste den QR-Code scannen!";el.append(p)}for(const p of players.values()){const line=document.createElement("div");line.className="player";const label=document.createElement("span");label.textContent=(game&&p.answerIndex===state.index?"✅ ":!p.connected?"🔴 ":p.bot?"🤖 ":"🎄 ")+p.name;line.append(label);if(!(demo&&p.id==="demo-me")){const b=document.createElement("button");b.className="remove";b.textContent="×";b.title=p.name+" entfernen";b.setAttribute("aria-label",b.title);b.onclick=()=>remove(p.id);line.append(b)}el.append(line)}}
function ranking(){
  const list=[...players.values()].sort((a,b)=>b.score-a.score || a.correctMs-b.correctMs);
  let place=0;
  return list.map((p,i)=>{
    const prev=list[i-1];
    if(!prev || p.score!==prev.score || p.correctMs!==prev.correctMs) place=i+1;
    return {...p,place};
  });
}
function renderHost(){
 if(role!=="host")return;
 if(state.phase==="film"){screenFilm(state.film,state.started);return}
 stopFilm();
 prepareFilm(state.phase);
 if(state.phase==="lobby"){view("lobby");txt("count",players.size+" Spieler");chips("players");$("start").disabled=![...players.values()].some(p=>p.connected);return}
 if(state.phase==="finished"){renderResults(ranking().map(p=>({...p,me:demo&&p.id==="demo-me"})));return}
 const q=deck[state.index], reveal=state.phase==="reveal",votes=q.options.map((_,i)=>[...players.values()].filter(p=>p.answerIndex===state.index&&p.choice===i).length);
 view("game");$("game").classList.toggle("demo",demo);show("phone",demo);show("hostControls");show("playerFeedback",false);
 renderQuestion(q,state.index,reveal,null,votes,true);
 showStandings(state,checkpoint(state)?ranking().map(p=>({...p,me:demo&&p.id==="demo-me"})):null);
 chips("gamePlayers",true);
 const n=[...players.values()].filter(p=>p.answerIndex===state.index).length;
 txt("answered",n+" / "+players.size+" geantwortet");show("close",!reveal);show("next",reveal);txt("next",state.index===deck.length-1?"Finalvideo starten 🎬":checkpoint(state)?"Weiter zu Frage "+(state.index+2)+" →":"Nächste Frage →");
 if(demo){const me=players.get("demo-me");txt("demoScore",me.score+" Pkt.");txt("demoQuestion",q.question);renderOptions("demoOptions",q,reveal,me.answerIndex===state.index?me.choice:null,false,null,i=>acceptAnswer(me.id,state.index,i));show("demoFeedback",reveal||me.answerIndex===state.index);txt("demoFeedback",reveal?(me.answerIndex===state.index?(me.points?"🎉 Richtig! +"+me.points+" Punkte":"❌ Leider daneben!"):"Keine Antwort"):"✅ Antwort gespeichert. Du kannst noch wechseln.")}
 tick();
}
function startQuestion(index){
 state={phase:"question",index,started:Date.now()};window.scrollTo?.(0,0);botTimers.forEach(clearTimeout);botTimers=[];
 if(demo)for(const p of players.values())if(p.bot){botTimers.push(setTimeout(()=>{const q=deck[index];const wrong=[0,1,2,3].filter(i=>i!==q.correct);acceptAnswer(p.id,index,Math.random()<.6?q.correct:wrong[Math.floor(Math.random()*3)])},3000+Math.random()*12000))}
 publish();
}
$("start").onclick=()=>{if(role==="host"&&state.phase==="lobby"&&[...players.values()].some(p=>p.connected))startFilm("intro")};
$("close").onclick=closeRound;
$("next").onclick=()=>{if(role==="host"&&state.phase==="reveal"){if(state.index+1<deck.length)startQuestion(state.index+1);else startFilm("finale")}};
$("demo").onclick=()=>{if(role)cleanup();role="host";demo=true;code="DEMO";deck=makeDeck();for(const [id,name,bot] of [["demo-me","Du (Testspieler) 🎅",false],["bot-1","Rudolf 🦌",true],["bot-2","Tante Erna 🍪",true],["bot-3","Der Grinch 😈",true]])players.set(id,player(name,id,bot));badge("");showHostLobby()};
function saveSession(){try{sessionStorage.setItem("xmasquiz_session_v1",JSON.stringify({code,identity}))}catch(e){}}
function readSession(){try{return JSON.parse(sessionStorage.getItem("xmasquiz_session_v1"))}catch(e){return null}}
$("joinForm").onsubmit=e=>{e.preventDefault();const c=$("code").value.trim().toUpperCase(),name=$("name").value.trim();if(!/^[A-Z0-9]{4}$/.test(c)||!name)return;const saved=readSession();identity={id:saved?.code===c&&saved.identity?.name===name?saved.identity.id:uuid(),name};role="guest";code=c;joined=false;saveSession();answerPending=null;connectGuest(false)};
function connectGuest(reconnect){
  if(role!=="guest") return;
  const seq=++attempt;
  clearTimeout(retry);
  clearTimeout(deadline);
  stopNetwork();
  const old=peer;
  peer=null;
  conn=null;
  if(old) old.destroy();
  $("joinSubmit").disabled=true;
  txt("joinSubmit","Verbinde…");
  txt("joinError","");
  badge(reconnect?"Verbinde neu…":"Verbinde…");
  const u=new URL(location.href);
  const sameRoom=u.searchParams.get("room")?.toUpperCase()===code;
  const pin=sameRoom && typeof QuizRelay!=="undefined" && window.nacl && window.Paho && QuizRelay.keyOK(u.hash.slice(1)) ? u.hash.slice(1):null;
  let directStarted=false, relayStarted=false, subscribed=false, answered=false;
  let noPeer=false;
  const active=()=>seq===attempt;
  function fail(message){
    if(!active())return;
    ++attempt;
    clearTimeout(deadline);
    stopNetwork();
    const previous=peer;
    peer=null;
    conn=null;
    if(previous)previous.destroy();
    badge("Nicht verbunden");
    if(joined){
      toast("Verbindung unterbrochen. Neuer Versuch…");
      retry=setTimeout(()=>connectGuest(true),2500);
    }else{
      view("join");
      txt("joinError",message);
      $("joinSubmit").disabled=false;
      txt("joinSubmit","Mitspielen 🎄");
    }
  }
  function attach(c){
    if(!active() || conn){c.close();return;}
    conn=c;
    clearTimeout(guestTimer);
    clearTimeout(relayTimer);
    c.on("close",()=>{if(active() && conn===c)fail("Verbindung zum Quizmaster getrennt.")});
    c.on("error",()=>{if(active() && conn===c)fail("Verbindungsfehler beim Beitritt.")});
    c.on("data",msg=>{
      if(!active() || conn!==c || !msg)return;
      if(msg.type==="clock"){syncFilm(msg);return}
      if(msg.type==="reject"){
        cleanup();
        view("join");
        txt("joinError",msg.reason || "Beitritt abgelehnt");
        return;
      }
      if(msg.type!=="state" || !msg.me)return;
      if(!answered){
        answerPending=null;
        answered=true;
        clearTimeout(deadline);
        joined=true;
        saveSession();
        u.searchParams.set("room",code);
        history.replaceState(null,"",u);
        badge(c.relay?"Verbunden · Vermittlung":"Verbunden · direkt");
        $("joinSubmit").disabled=false;
        txt("joinSubmit","Mitspielen 🎄");
      }
      renderGuest(msg);
    });
    c.send({type:"join",...identity});
    if(c.relay){
      const unused=peer;
      peer=null;
      unused?.destroy();
    }else{
      relay?.stop();
      relay=null;
    }
  }
  function direct(){
    if(!active() || directStarted || conn || !window.Peer)return;
    directStarted=true;
    let p;
    // Explicit, unique IDs avoid an extra HTTP request for an anonymous Peer ID.
    try {p=new Peer("wq-guest-"+uuid(),{debug:0});}catch{return;}
    peer=p;
    p.on("open",()=>{
      if(!active() || peer!==p || conn)return;
      const c=p.connect(prefix+code,{reliable:true,serialization:"json"});
      c.on("open",()=>attach(c));
      c.on("error",()=>{if(active()&&!conn)startRelay()});
    });
    p.on("error",err=>{
      if(!active() || peer!==p || conn)return;
      if(err.type==="peer-unavailable")noPeer=true;
      startRelay();
    });
  }
  function startRelay(){
    if(!active() || relayStarted || conn)return;
    relayStarted=true;
    if (!window.nacl || !window.Paho || typeof QuizRelay==="undefined") return direct();
    let tries=0;
    function next(){
      if(!active() || conn || tries>=3)return;
      clearTimeout(relayTimer);
      relay?.stop();
      const server=tries++%2;
      keys=QuizRelay.createKeys();
      relayTimer=setTimeout(next,6500);
      try {
        relay=QuizRelay.connect({room:code,keys,host:false,server,pin,
          ready(){subscribed=true;},
          incoming:attach,
          failed(){
            if(!active() || conn)return;
            clearTimeout(relayTimer);
            direct();
            relayTimer=setTimeout(next,350);
          }
        });
      } catch {direct();}
    }
    next();
  }
  deadline=setTimeout(()=>{
    fail(conn ? "Der Spielraum antwortet nicht. Bitte den Quizmaster im Vordergrund lassen." :
      subscribed && noPeer ? "Kein aktiver Raum mit diesem Code. Scanne den aktuellen QR-Code des Quizmasters." :
      subscribed ? "Keine Antwort vom Quizmaster. Öffne das Quiz auf beiden Geräten neu und scanne den neuen QR-Code." :
      "Verbindungsdienst nicht erreichbar. Probiere einen anderen Internetzugang oder öffne den Link direkt in Chrome oder Safari.");
  },21000);
  startRelay();
  guestTimer=setTimeout(direct,2300);
}
let guestState=null,guestUntil=0;
function renderGuest(s){
 if(s.phase==="question" && guestState?.index!==s.index)window.scrollTo?.(0,0);
 if(s!==guestState)guestUntil=Date.now()+s.remaining*1000;guestState=s;
 if(answerPending!==null&&(s.index!==answerPending.index||s.me.request===answerPending.request||s.phase!=="question"))answerPending=null;
 if(s.phase==="film"){
   screenFilm(s.film.id,Date.now()+s.film.start-s.film.now);
   return;
 }
 stopFilm();
 prepareFilm(s.phase);
 if(s.phase==="lobby"){view("waiting");txt("welcome","Willkommen, "+s.me.name+"!");txt("waitingCount",s.count+" Spieler in der Lobby");return}
 if(s.phase==="finished"){renderResults(s.ranking);return}
 view("game");$("game").classList.remove("demo");show("phone",false);show("hostControls",false);const reveal=s.phase==="reveal";
 renderQuestion(s.question,s.index,reveal,answerPending?.choice ?? s.me.choice,s.votes,false);
 showStandings(s,s.ranking);
 show("playerFeedback",reveal||s.me.answered||!!answerPending);
 txt("playerFeedback",reveal?(s.me.answered?(s.me.points?"🎉 Richtig! +"+s.me.points+" Punkte":"❌ Leider daneben!"):"⏳ Keine Antwort abgegeben")+" · "+s.me.score+" Punkte":answerPending?"Antwort wird übertragen…":"✅ Antwort "+letters[s.me.choice]+" gespeichert. Du kannst bis zur Auflösung wechseln.");
 tick();
}
function answerGuest(choice){
  if(guestState?.phase!=="question" || (answerPending?.choice ?? guestState.me.choice)===choice)return;
  if(!conn?.open){toast("Verbindung noch nicht hergestellt. Bitte kurz warten.");return}
  const pending={index:guestState.index,choice,request:uuid()};
  answerPending=pending;
  conn.send({type:"answer",...pending});
  renderGuest(guestState);
  setTimeout(()=>{
    if(answerPending!==pending)return;
    answerPending=null;
    renderGuest(guestState);
    if(conn?.open)conn.send({type:"sync"});
    toast("Antwort nicht bestätigt. Bitte Auswahl prüfen.");
  },4000);
}
function renderQuestion(q,index,reveal,choice,votes,host){if(!q)return;txt("number","Frage "+(index+1)+" / "+QUESTIONS.length);txt("category",q.category);txt("question",q.question);renderOptions("options",q,reveal,choice,host,votes,answerGuest);show("fact",reveal);if(reveal)txt("explanation",q.explanation)}
function renderOptions(id,q,reveal,choice,host,votes,action){const el=$(id);el.replaceChildren();q.options.forEach((value,i)=>{const b=document.createElement("button");b.className="option";b.disabled=host||reveal;
 if(!host&&!reveal)b.setAttribute("aria-pressed",String(i===choice));
 if(reveal)b.classList.add(i===q.correct?"correct":i===choice?"wrong":"dim");else if(choice!=null){if(i===choice)b.classList.add("selected")};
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
 view("results");const me=list.findIndex(p=>p.me);show("personal",me>=0);if(me>=0)txt("personal","Dein Ergebnis: Platz "+(list[me].place??me+1)+" · "+list[me].score+" Punkte");
 const pod=$("podium"),rank=$("ranking");pod.replaceChildren();rank.replaceChildren();
 for(const place of [2,1,3]){
   const group=list.filter((p,i)=>(p.place??i+1)===place);
   if(!group.length)continue;
   const c=document.createElement("article");
   c.className="card"+(place===1?" winner":"");
   for(const p of group){
     const h=document.createElement("h2");
     h.textContent=["🥇","🥈","🥉"][place-1]+" "+p.name;
     c.append(h);
   }
   const v=document.createElement("strong");
   v.textContent=group[0].score+" Punkte";
   c.append(v);
   pod.append(c);
 }
 renderRows(rank,list,QUESTIONS.length);
}
function renderRows(rank,list,total){
 rank.replaceChildren();
 list.forEach((p,i)=>{
   const row=document.createElement("div");
   row.className="rankrow";
   const a=document.createElement("span");
   a.textContent=(p.place??i+1)+". "+p.name+(p.me?" (Du)":"")+" · "+p.correctCount+"/"+total+" richtig";
   if(p.correctMs!=null && (list[i-1]?.score===p.score || list[i+1]?.score===p.score)){
     const time=document.createElement("small");
     time.textContent=" · "+(p.correctMs/1000).toFixed(3).replace(".",",")+" s";
     a.append(time);
   }
   const b=document.createElement("strong");
   b.textContent=p.score+" Pkt.";
   row.append(a,b);
   rank.append(row);
 });
}
// The host owns the timeline. Media events on one phone cannot advance the room.
const FILM_MS=10030, LEAD_MS=1800;
let film=null;
function prepareFilm(phase){
  const v=phase==="lobby" ? $("intro") : phase==="question" ? $("finale") : null;
  if(v && v.preload==="none"){
    v.preload="auto";
    v.load();
  }
}
function startFilm(id){
  const next={phase:"film",film:id,index:state.index,started:Date.now()+LEAD_MS};
  state=next;
  publish();
  // Allow the final frame to finish, even if a device started slightly late.
  const finish=()=>{
    if(role!=="host" || state!==next)return;
    const left=next.started+FILM_MS+350-Date.now();
    if(left>0){setTimeout(finish,left);return}
    if(id==="intro")startQuestion(0);
    else{state={phase:"finished",index:next.index};publish()}
  };
  finish();
}
function stopFilm(){
  if(!film)return;
  const {video,tick,probe}=film;
  film=null;
  clearInterval(tick);
  clearInterval(probe);
  video.pause();
  video.muted=true;
  video.hidden=true;
  show("cinema",false);
}
function askClock(){
  if(role==="guest" && conn?.open)conn.send({type:"clock",sent:Date.now()});
}
function syncFilm(msg){
  if(!film || role!=="guest" || guestState?.phase!=="film")return;
  const now=Date.now(),rtt=now-msg.sent;
  if(!Number.isFinite(rtt)||!Number.isFinite(msg.host)||rtt<0||rtt>=film.best)return;
  // Midpoint estimate avoids depending on the phones' local clock settings.
  film.best=rtt;
  film.start=guestState.film.start-msg.host+now-rtt/2;
}
function screenFilm(id,start){
  if(id!=="intro" && id!=="finale")return;
  if(film?.id===id){
    if(role==="guest"){film.start=start;film.best=Infinity;askClock()}
    return;
  }
  stopFilm();
  view("cinema");
  const v=$(id);
  const f=film={id,start,video:v,best:Infinity,pending:false,blocked:false,lastSync:0};
  v.hidden=false;
  v.muted=true;
  if(v.error || v.preload==="none"){v.preload="auto";v.load()}
  if(v.readyState)v.currentTime=0;
  txt("filmSound","Ton einschalten");
  show("filmPlay",false);
  show("filmSound");
  if(role==="guest"){
    askClock();
    let samples=1;
    f.probe=setInterval(()=>{
      if(++samples>=3)clearInterval(f.probe);
      askClock();
    },400);
  }
  f.tick=setInterval(followFilm,100);
  followFilm();
}
function playFilm(f){
  f.pending=true;
  const v=f.video;
  v.play().catch(()=>{
    if(film!==f)return;
    f.blocked=true;
    show("filmPlay");
  }).finally(()=>{f.pending=false});
}
function followFilm(){
  const f=film;
  if(!f)return;
  const now=Date.now(),elapsed=now-f.start,v=f.video;
  const next=f.id==="intro"?"Frage 1":"Die Siegerehrung";
  if(elapsed>=FILM_MS){
    v.pause();
    show("filmPlay",false);
    show("filmSound",false);
    txt("filmMessage",next+" beginnt gleich …");
    if(role==="guest" && conn?.open && elapsed>FILM_MS+1500 && now-f.lastSync>2000){
      f.lastSync=now;
      conn.send({type:"sync"});
    }
    return;
  }
  if(v.error){
    txt("filmMessage","Video konnte nicht geladen werden. "+next+" beginnt gleich …");
    show("filmSound",false);
    show("filmPlay",false);
    return;
  }
  if(elapsed<0){
    txt("filmMessage",(f.id==="intro"?"Weihnachtsquiz":"Finale")+" · Start in "+Math.ceil(-elapsed/1000)+" …");
    return;
  }
  txt("filmMessage",f.blocked?"Zum Abspielen bitte tippen":v.readyState<2?"Video lädt …":"");
  if(f.blocked || v.ended)return;
  if(v.readyState>=1 && !v.seeking && Math.abs(v.currentTime-elapsed/1000)>.28){
    v.currentTime=elapsed/1000;
  }
  if(v.paused && !f.pending && !document.hidden)playFilm(f);
}
$("filmPlay").onclick=()=>{
  if(!film)return;
  film.blocked=false;
  show("filmPlay",false);
  followFilm();
};
$("filmSound").onclick=()=>{
  if(!film)return;
  const v=film.video;
  v.muted=!v.muted;
  txt("filmSound",v.muted?"Ton einschalten":"Ton ausschalten");
  if(film.blocked)$("filmPlay").onclick();
};
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden && film){
    film.best=Infinity;
    askClock();
    followFilm();
  }
});

(function init(){
 const c=new URLSearchParams(location.search).get("room");if(c&&/^[a-z0-9]{4}$/i.test(c)){code=c.toUpperCase();$("code").value=code;view("join");const old=readSession();if(old?.code===code&&old.identity?.id&&old.identity?.name){identity=old.identity;$("name").value=identity.name;role="guest";joined=false;connectGuest(false)}else $("name").focus()}
 const canvas=$("snow"),ctx=canvas.getContext("2d");if(!ctx||matchMedia("(prefers-reduced-motion: reduce)").matches)return;let flakes=[];function resize(){canvas.width=innerWidth;canvas.height=innerHeight;flakes=Array.from({length:Math.min(65,Math.floor(innerWidth/20))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2+1,s:.3+Math.random()*.7}))}resize();addEventListener("resize",resize);function snow(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#fff9d980";for(const f of flakes){ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y=(f.y+f.s)%canvas.height;f.x=(f.x+.12)%canvas.width}requestAnimationFrame(snow)}snow();
})();
