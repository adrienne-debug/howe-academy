// LESSONSJS_START — 📖 Lessons for Mom and 🎬 little videos for the kids (her "Yes, build it that way", 2026-12-28; her words the
// same evening: the app "gives these wonderful drills, but it doesn't actually teach how to do these things"). Loaded once, on
// first need, by index.html's LESSONS block. What there is to show lives in lessons/index.json (tools/build_lessons.py writes it):
// a new letter, shape or lesson page is new files + a longer list, never a change here. Nothing for a card or a stage → nothing on
// the screen. More: NOTES_app_blocks.md § LESSONS.
//   KIDS — the letter or shape video plays inside the card's own picture space, so no button of the drill is ever covered:
//     · by itself once for each card a child is learning, on any device (lessonSeen/<kid>/<video> = when; also kept on this
//       device), ONE A DAY for a child (her words, 2026-12-29: "since 5 learning days it can alternate which day gets the video").
//       Three letters that start together get day 1, 2 and 3. The card with the fewest learning days left goes first, and a card on
//       its LAST learning day plays even if the day has had one, so no card leaves the learning cards without its video. Learning
//       days are the card's own dots, so a missed day costs nothing. From day 2 a card can be a "👉 Find it!" game: there the video
//       comes first, over the game, and the game is under it when the video ends. Not while Mom only looks through (Mom mode, no Log);
//     · by itself again on "👀 One more look" (or 👀 Watch it, when the missed-card games are on) — a card nobody is answering —
//       once the card has 2 misses in the app's own count (nbMissSince: ✗ and ~, cleared by 3 right days), then at 4, 6 …
//       Two is her own Word Workout number ("missed twice is good", 2026-10-04).
//     · ⏭ Skip or ← → ends it. ▶ Watch plays it again. While it plays the drill clock is paused.
//     · It never waits for the network: not ready within LSN_LATE of the card coming up → the card stays as it is, and it can
//       still play the next time the card comes up.
//   MOM — "📖 Lessons to teach" on Mom's Day. A letter or shape goes by its CARD: "New today" (next up, never shown), then "Still
//     learning" (until it leaves the learning cards), then nothing — and "Missed again" when a known card has 2 misses (the same
//     count as the video). Math goes by its STAGE: 3 days from the day it starts (STAGEAUTO's own window). A card a child already
//     knows brings up nothing. One tap opens a lesson; 🖨 prints it; ✓ puts it away early
//     (mastery/<kid>_settings/lessonsDone/<card or lesson>). A card never waits for its lesson ("go ahead with the video", 2026-12-28).
//     Hide a subject she teaches from her own book: mastery/<kid>_settings/lessonsOff/<subject> = true (null = back). That
//     hides the subject's videos too. The kids never see a lesson page (momHere() to open it; it closes when Mom mode ends).
//   WRITES — lessonSeen/<kid>/<video> (one set per card) and the lessonsOff / lessonsDone leaves. Nothing on a card, a score or the schedule.
const LSN_AGAIN=2, LSN_DAYS=3, LSN_LATE=4000, LSN_SPF=1/30;
let lsnIx=null;                       // lessons/index.json, with quick lookups
const lsnJs={}, lsnSeenDb={};         // file → promise · kid → {video: ts} | "wait"
let lsnPlay=null;                     // the video on screen: {key, vid, kid, el, cv, t, last, raf, draw, end}
let lsnUp={key:"",at:0};              // which card is on screen, and since when
let lsnOpen=null;                     // Mom's open sheet: {id, kid} | {all:true}
let lsnJustHid=null;                  // {kid, subject}: "Bring back" stays on Mom's Day for this visit

function lsnUrl(p){ return "lessons/"+p+((/github\.io$/.test(location.hostname)&&lsnIx)?"?v="+lsnIx.v:""); }
function lsnE(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function lsnName(k){ try{ return (typeof KID_NAME!=="undefined"&&KID_NAME[k])||cap(k); }catch(e){ return String(k); } }
function lsnLoad(){
  if(lsnIx) return Promise.resolve(lsnIx);
  if(lsnLoad.p) return lsnLoad.p;
  return (lsnLoad.p=fetch("lessons/index.json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(j){
    const byCard={}, vidCard={};
    (j.pages||[]).forEach(function(p){ (p.cards||[]).forEach(function(c){ byCard[c[0]+"\u0001"+c[1]]={p:p,n:c[2]||c[1]}; }); });
    (j.videos||[]).forEach(function(v){ vidCard[v.card[0]+"\u0001"+v.card[1]]=v; });
    lsnIx={v:j.v||1,pages:j.pages||[],videos:j.videos||[],byCard:byCard,vidCard:vidCard};
    return lsnIx;
  }).catch(function(e){ lsnLoad.p=null; throw e; }));
}
function lsnItems(kid){ const v=masteryData[kid]||[]; return (Array.isArray(v)?v:Object.values(v)).filter(Boolean); }
function lsnOff(kid,subject){ const s=masteryData[kid+"_settings"]||{}; return !!(s.lessonsOff&&s.lessonsOff[subject]===true); }
function lsnDry(){ return typeof db==="undefined"||!db||(typeof _dryRun==="function"&&_dryRun()); }

// ── the kids' videos ──
function lsnVideo(kid,it){ const v=lsnIx&&it&&lsnIx.vidCard[it.subject+"\u0001"+it.prompt]; return v&&!lsnOff(kid,it.subject)?v:null; }
// Misses the way the app already counts them, plus the ✗ just given in this drill (it is saved with the drill, not before).
function lsnMisses(kid,it){
  let n=0; try{ n=nbMissSince(scHistoryFor(masteryData.history,kid))[it.id]||0; }catch(e){}
  try{ if(mastLogMode&&masteryKid===kid&&mastLogScores[it.id]==="m") n++; }catch(e){}
  return n;
}
function lsnLocal(set){ let o={}; try{ o=JSON.parse(HA_LS.getItem("ha_lsn_seen")||"{}")||{}; }catch(e){} if(set){ o[set]=Date.now(); try{ HA_LS.setItem("ha_lsn_seen",JSON.stringify(o)); }catch(e){} } return o; }
// Has any of the family's devices played this new card's video? "wait" until the one small read is back.
function lsnSeen(kid,vid){
  if(lsnLocal()[kid+"|"+vid]) return true;
  const S=lsnSeenDb[kid]; if(S&&S!=="wait") return !!S[vid];
  if(lsnDry()) return false;
  if(!S){ lsnSeenDb[kid]="wait"; const done=function(v){ lsnSeenDb[kid]=v||{}; lsnMount(); };
    let t=setTimeout(function(){ t=null; done({}); },1500);   // offline: this device's own memory decides
    try{ db.ref("lessonSeen/"+kid).once("value",function(s){ if(t){ clearTimeout(t); t=null; done(s.val()); } else lsnSeenDb[kid]=s.val()||{}; },function(){ if(t){ clearTimeout(t); t=null; done({}); } }); }catch(e){ if(t) clearTimeout(t); lsnSeenDb[kid]={}; return false; } }
  return "wait";
}
function lsnMarkSeen(kid,vid){ lsnLocal(kid+"|"+vid); if(lsnSeenDb[kid]&&lsnSeenDb[kid]!=="wait") lsnSeenDb[kid][vid]=Date.now(); if(!lsnDry()){ try{ const p=db.ref("lessonSeen/"+kid+"/"+vid).set(Date.now()); if(p&&p.catch) p.catch(function(){}); }catch(e){} } }
// The learning days a card has left after today (0 = today is its last).
function lsnLeft(it){ let n=5; try{ n=mastIntroDotsFor(it.subject)||5; }catch(e){} return Math.max(0,n-1-(it.tally_dots||0)); }
// Has this child's one new video of the day played?
function lsnNewToday(kid){
  const t=lsnIso(Date.now()), S=lsnSeenDb[kid], L=lsnLocal(), is=function(x){ return Number(x)>0&&lsnIso(Number(x))===t; };
  return Object.keys(S&&S!=="wait"?S:{}).some(function(k){ return is(S[k]); })||Object.keys(L).some(function(k){ const a=k.split("|"); return a.length===2&&a[0]===kid&&is(L[k]); });
}
function lsnTapped(it){ try{ return Object.keys(mastShowMe).some(function(k){ return k.indexOf(it.id+"|")===0; }); }catch(e){ return false; } }   // the child has started this "Find it!"
// Should this card's video start by itself now? "new" | "again" | "" | "wait"
function lsnAuto(C,v){
  if(C.look){ const n=lsnMisses(C.kid,C.it); return n>=LSN_AGAIN&&n%LSN_AGAIN===0&&lsnIso(lsnLocal()[C.kid+"|"+v.id+"|again"]||0)!==lsnIso(Date.now())?"again":""; }
  if(C.it.status!=="introduction"||lsnTapped(C.it)) return "";
  if(!mastLogMode&&momHereCards()) return "";   // Mom looking through the cards: the child's one first time is not used up
  try{ if(mastLogMode&&mastLogScores[C.it.id]) return ""; }catch(e){}
  const s=lsnSeen(C.kid,v.id); if(s) return s==="wait"?"wait":"";
  const left=lsnLeft(C.it); if(!left) return "new";
  if(lsnNewToday(C.kid)) return "";
  const L=C.list||[], i=L.indexOf(C.it);   // a card still to come in this drill has fewer days left → it gets today's video
  return L.slice(i+1).some(function(x){ const w=x&&x.status==="introduction"&&lsnLeft(x)<left&&lsnVideo(C.kid,x); return !!w&&!lsnSeen(C.kid,w.id); })?"":"new";
}
function lsnScript(f){
  if(lsnJs[f]) return lsnJs[f];
  return (lsnJs[f]=new Promise(function(ok,no){ const s=document.createElement("script"); s.src=lsnUrl(f); s.async=false; s.onload=function(){ ok(); }; s.onerror=function(){ lsnJs[f]=null; s.remove(); no(new Error("could not load "+f)); }; document.head.appendChild(s); }));
}
function lsnReady(v){ return Promise.all(v.files.map(lsnScript)).then(function(){ try{ return Promise.race([document.fonts.load("700 78px 'DM Sans'"),new Promise(function(r){ setTimeout(r,600); })]); }catch(e){} }); }
// kind → how its files draw one moment. Everything a video needs besides its own files.
function lsnDrawer(v){
  if(v.kind==="letter"&&window.LetterVideo&&window.LETTERS&&window.LETTERS[v.key]){ const spec=window.LETTERS[v.key];
    return {end:spec.times.end,draw:function(c,size,t,mk){ window.LetterVideo.drawLetter(c,size,t,spec,mk); }}; }
  if(v.kind==="gon"&&window.GonVideo) return {end:window.GonVideo.times(v.key).end,draw:function(c,size,t){ window.GonVideo.draw(c,size,t,v.key); }};
  return null;
}
// The card on screen, told by index.html as it draws: {kid, it, look, list, watch}. Called after every draw of a drill or
// 👀 Watch it, so a redraw in the middle of a video (another device saved something) puts the same video back.
function lsnMount(){
  const C=window._lsnCard; if(!lsnIx) return;
  const host=C?lsnHost(C):null, key=host?C.kid+"|"+C.it.id+"|"+(C.look?"look":"card"):"";
  if(lsnPlay&&lsnPlay.key!==key) lsnStop();
  if(!host) return;
  if(lsnUp.key!==key) lsnUp={key:key,at:Date.now()};
  const v=lsnVideo(C.kid,C.it); if(!v) return;
  if(lsnPlay){ if(lsnPlay.el.parentNode!==host){ host.appendChild(lsnPlay.el); lsnMark(host,true); } return; }
  if(C.look||(C.it.status==="introduction"&&host!==C.slide)) lsnPill(host);
  (C.list||[]).forEach(function(x){ if(x&&x!==C.it&&x.status==="introduction"){ const w=lsnVideo(C.kid,x); if(w) lsnReady(w).catch(function(){}); } });   // the next new cards' drawings, a few KB each
  const why=lsnAuto(C,v); if(why!=="new"&&why!=="again"){ return; }
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches) return;   // the ▶ Watch button is there
  lsnReady(v).then(function(){ if(lsnPlay||lsnUp.key!==key||Date.now()-lsnUp.at>LSN_LATE) return; if(lsnAuto(C,v)!==why) return; lsnStart(C,v,key,why); }).catch(function(){});
}
function lsnHost(C){
  if(C.watch) return document.querySelector("#mp-hand .lsn-watch");
  if(!C.slide||!C.slide.isConnected) return null;   // this drill's own card, never another page's
  return C.slide.querySelector(".mast-slide-img")||(C.look||C.it.status==="introduction"?C.slide:null);   // a "👉 Find it!" card has no picture space: the video goes over the whole card, before the game
}
function lsnMark(host,on){ const s=host.closest(".mast-slide")||host; if(on) s.classList.add("lsn-on"); else s.classList.remove("lsn-on"); }
function lsnPill(host){
  const s=host.closest(".mast-slide")||host; if(s.querySelector(".lsn-again")) return;
  const b=document.createElement("button"); b.className="lsn-again"; b.innerHTML="\u25B6 Watch"; b.setAttribute("aria-label","Watch the little video");
  b.onclick=function(e){ e.stopPropagation(); const C=window._lsnCard, v=C&&lsnVideo(C.kid,C.it); if(!v||lsnPlay) return; const key=lsnUp.key; lsnReady(v).then(function(){ if(!lsnPlay&&lsnUp.key===key) lsnStart(C,v,key,"tap"); }).catch(function(){ if(typeof gwShowToast==="function") gwShowToast("Couldn\u2019t load the video. Try again when you\u2019re online."); }); };
  s.appendChild(b);
}
function lsnStart(C,v,key,why){
  const host=lsnHost(C), D=lsnDrawer(v); if(!host||!D) return;
  const el=document.createElement("div"); el.className="lsn-v"; el.onclick=function(e){ e.stopPropagation(); };
  el.innerHTML='<canvas></canvas><button class="lsn-skip" aria-label="Skip the video">\u23ED Skip</button>';
  el.querySelector(".lsn-skip").onclick=function(e){ e.stopPropagation(); lsnStop(); };
  host.appendChild(el); lsnMark(host,true);
  const cv=el.querySelector("canvas"), css=Math.max(120,Math.min(480,el.clientWidth,el.clientHeight-58)), px=Math.round(Math.min(720,css*Math.min(2,window.devicePixelRatio||1)));
  cv.width=cv.height=px; cv.style.width=cv.style.height=css+"px";
  if(why==="new"||(why==="tap"&&!C.look&&C.it.status==="introduction"&&(mastLogMode||!momHereCards())&&lsnSeen(C.kid,v.id)===false)) lsnMarkSeen(C.kid,v.id); else if(why==="again") lsnLocal(C.kid+"|"+v.id+"|again");
  lsnPlay={key:key,vid:v.id,kid:C.kid,el:el,cv:cv,cx:cv.getContext("2d"),px:px,t:0,last:0,shown:-1,draw:D.draw,end:D.end,spare:null,ms:0,n:0};
  lsnTick(performance.now()); 
}
function lsnTick(now){
  const P=lsnPlay; if(!P) return; 
  if(!P.el.isConnected){ if(P.off==null) P.off=now; if(now-P.off>400){ lsnStop(); return; } P.last=now; P.raf=requestAnimationFrame(lsnTick); return; } P.off=null;   // a redraw puts it back at once; the drill was left → it ends
  const dt=P.last?Math.min(0.25,(now-P.last)/1000):0; P.last=now; P.t+=dt; lsnPauseClock(dt*1000);
  if(P.t>=P.end){ lsnStop(); return; }
  if(P.t-P.shown>=LSN_SPF*0.9||P.shown<0){ P.shown=P.t; const a=performance.now();
    try{ P.draw(P.cx,P.px,P.t,function(w,h){ const s=P.spare||(P.spare=document.createElement("canvas")); s.width=w; s.height=h; return s; }); }catch(e){ lsnStop(); return; }
    P.ms+=performance.now()-a; P.n++; }
  P.raf=requestAnimationFrame(lsnTick);
}
// Watching is not drill time: the drill's own ⏸ total grows while a video plays.
function lsnPauseClock(ms){
  if(!(ms>0)) return;
  try{ if(mastLogMode&&mastLogStartTs&&!mastLogPauseAt) mastLogPausedMs+=ms; }catch(e){}
}
function lsnStop(){
  const P=lsnPlay; if(!P) return; lsnPlay=null; if(P.raf) cancelAnimationFrame(P.raf);
  if(P.el.parentNode) lsnMark(P.el.parentNode,false);
  P.el.remove();
  P.cv.width=P.cv.height=0; if(P.spare) P.spare.width=P.spare.height=0;   // give the picture memory back at once (older iPads)
  try{ if(mastLogMode&&mastLogStartTs) mastPersistLog(); }catch(e){}
}

// ── Mom's lessons ──
function lsnMomOk(){ return typeof momHere==="function"&&momHere(); }
const LSN_G=[["new","New today"],["again","Missed again"],["next","New next time"],["learn","Still learning"]];
function lsnIso(ts){ const d=new Date(ts); return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/86400000); }
function lsnUnit(id){ const us=((typeof unitStudies!=="undefined"&&unitStudies)||{}); return us[id]||Object.keys(us).map(function(k){ return us[k]; }).find(function(u){ return u&&u.starter===id; })||null; }
// What to teach now, for one kid: [{kid, p, stage, when}] for a stage · [{kid, p, g, n}] for a card (g = LSN_G, n = the card's name).
// all=true → the stage each unit is on, however long ago it started.
function lsnDue(kid,all){
  const out=[]; if(!lsnIx) return out;
  const today=lsnIso(Date.now()), got={}, away=(masteryData[kid+"_settings"]||{}).lessonsDone||{};
  function put(id,g){ const at=Number(away[id])||0; return !!at&&(g!=="again"||today-lsnIso(at)<LSN_DAYS); }   // ✓ put away; a card missed again later comes back
  lsnIx.pages.forEach(function(p){ if(!p.stage) return;
    const u=lsnUnit(p.unit), ks=u&&(u.enrolled||{})[kid]&&(u.kidStage||{})[kid]; if(!ks||p.stage.indexOf(Number(ks.stage))<0) return;
    const ago=ks.ts?today-lsnIso(Number(ks.ts)):99; if(!all&&(ago<0||ago>=LSN_DAYS)) return;
    const st=(u.stages||[]).find(function(s){ return s&&s.n===Number(ks.stage); });
    if(!all&&put(p.id,"")) return; out.push({kid:kid,p:p,ids:[p.id],stage:(st&&st.label)||"",when:ago===0?"started today":ago===1?"started yesterday":ago<LSN_DAYS?"started "+ago+" days ago":""}); });
  const hist=masteryData.history||{}, k=new Date().toISOString().slice(0,10).replace(/-/g,""), day=(hist[kid]||{})[k], shown={};
  let its=(day&&day.items)||[]; if(!Array.isArray(its)) its=Object.values(its); its.forEach(function(x){ if(x&&x.result==="shown") shown[x.id]=1; });
  let miss={}; try{ miss=nbMissSince(scHistoryFor(masteryData.history,kid)); }catch(e){}
  const C=[]; lsnItems(kid).forEach(function(it){ const b=lsnIx.byCard[it.subject+"\u0001"+it.prompt]; if(!b||it.status==="parked") return;
    const dots=it.tally_dots||0, g=it.status==="introduction"?(dots===0?(day?"next":"new"):dots===1&&shown[it.id]?"new":"learn"):(miss[it.id]>=LSN_AGAIN?"again":""); if(g&&(all||!put(it.id,g))) C.push({kid:kid,p:b.p,g:g,n:b.n,ids:[it.id]}); });
  LSN_G.forEach(function(G){ C.forEach(function(x){ if(x.g!==G[0]) return; const was=got[x.p.id]; if(was){ if(was.g===x.g) was.ids=was.ids.concat(x.ids); if(was.g===x.g&&x.p.cards.length>3) was.n=x.p.t; return; } got[x.p.id]=x; out.push(x); }); });   // one button a lesson, under its most pressing word
  return out.filter(function(x){ return !lsnOff(kid,x.p.s); });
}
function lsnBtn(x,big){ return '<button class="lsn-b'+(big?" big":"")+'" onclick="lsnShow(\''+x.p.id+'\',\''+x.kid+'\')">'+(big?"\u{1F4D6} Open lesson":lsnE(x.n))+'</button>'; }
function lsnMomDayBody(){
  if(!lsnMomOk()||!lsnIx) return "";
  const rows=[];
  (typeof ROSTER!=="undefined"?ROSTER:[]).forEach(function(kid){ const L=lsnDue(kid); if(!L.length) return;
    let r='<div class="lsn-row"><b class="lsn-who">'+lsnE(lsnName(kid))+'</b>';
    L.filter(function(x){ return !x.g; }).forEach(function(x){ r+='<div class="lsn-line"><div>'+lsnE(x.p.t)+' <span>'+lsnE(x.when)+'</span></div>'+lsnBtn(x,true)+'</div>'; });
    LSN_G.forEach(function(G){ const C=L.filter(function(x){ return x.g===G[0]; }); if(C.length) r+='<div class="lsn-line"><div>'+G[1]+'</div><div class="lsn-bs">'+C.map(function(x){ return lsnBtn(x); }).join("")+'</div></div>'; });
    rows.push(r+'</div>'); });
  if(lsnJustHid&&lsnOff(lsnJustHid.kid,lsnJustHid.subject)) rows.push('<div class="lsn-row lsn-line"><div>'+lsnE(lsnJustHid.subject)+' lessons are hidden for '+lsnE(lsnName(lsnJustHid.kid))+'.</div><button class="lsn-b" onclick="lsnHide(\''+lsnJustHid.kid+'\',\''+lsnE(lsnJustHid.subject)+'\',false)">Bring them back</button></div>');
  if(!rows.length) return "";
  return '<div class="lsn-md"><div class="lsn-h"><span>\u{1F4D6} Lessons to teach</span><button onclick="lsnShowAll()">All lessons \u203a</button></div>'+rows.join("")+'</div>';
}
function lsnHide(kid,subject,off){
  if(!lsnMomOk()) return;
  const k=kid+"_settings", s=masteryData[k]=Object.assign({},masteryData[k]||{}), o=s.lessonsOff=Object.assign({},s.lessonsOff||{});
  if(off) o[subject]=true; else delete o[subject];
  lsnJustHid=off?{kid:kid,subject:subject}:null;
  if(!lsnDry()) db.ref("mastery/"+k+"/lessonsOff/"+subject).set(off?true:null);   // this one leaf only
  if(lsnOpen&&lsnOpen.all) lsnDrawAll(); else if(lsnOpen) lsnClose();
  renderAll();
}
// ✓ Put it away: this lesson leaves Mom's Day for this child (All lessons still has it). One time stamp a card or stage.
function lsnPut(kid){
  if(!lsnMomOk()||!lsnOpen||!lsnOpen.ids) return;
  const k=kid+"_settings", s=masteryData[k]=Object.assign({},masteryData[k]||{}), o=s.lessonsDone=Object.assign({},s.lessonsDone||{}), now=Date.now();
  lsnOpen.ids.forEach(function(id){ o[id]=now; if(!lsnDry()) db.ref("mastery/"+k+"/lessonsDone/"+id).set(now); });
  lsnClose(); renderAll();
}
// Where each kid is now, and a switch per subject. The same body on the All lessons sheet and on Mastery ▸ Settings ▸ 📖 Lessons.
function lsnAllBody(only){
  if(!lsnMomOk()||!lsnIx) return "";
  const subs={}; lsnIx.pages.forEach(function(p){ subs[p.s]=1; });
  let h='<div class="lsn-note">The lesson for where each child is now. Teaching a subject from your own book? Turn it off and its lessons and videos stay hidden for that child.</div>';
  (only?[only]:(typeof ROSTER!=="undefined"?ROSTER:[])).forEach(function(kid){
    const mine={}; lsnIx.pages.forEach(function(p){ const u=lsnUnit(p.unit); if(u&&(u.enrolled||{})[kid]) mine[p.s]=1; });
    const L=Object.keys(subs).filter(function(s){ return mine[s]||lsnOff(kid,s); }); if(!L.length) return;
    h+='<div class="lsn-kid"><h3>'+lsnE(lsnName(kid))+'</h3>';
    const due=lsnDue(kid,true);
    L.forEach(function(s){ const off=lsnOff(kid,s), D=due.filter(function(x){ return x.p.s===s; });
      h+='<div class="lsn-sub"><button class="lsn-sw'+(off?"":" on")+'" role="switch" aria-checked="'+(!off)+'" aria-label="'+lsnE(s)+' lessons for '+lsnE(lsnName(kid))+'" onclick="lsnHide(\''+kid+'\',\''+lsnE(s)+'\','+(!off)+')"><i></i></button><b>'+lsnE(s)+'</b><div class="lsn-bs">'
        +(off?'<em>Hidden</em>':D.length?D.map(function(x){ return lsnBtn({kid:x.kid,p:x.p,n:x.g?x.n:x.p.t}); }).join(""):'<em>No lesson for this stage yet</em>')+'</div></div>'; });
    h+='</div>'; });
  return h;
}
function lsnSheet(title,body,foot,print){
  let ov=document.getElementById("lsn-sheet"); if(!ov){ ov=document.createElement("div"); ov.id="lsn-sheet"; ov.className="dlg-overlay"; document.body.appendChild(ov); }   // dlg-overlay: an app update waits while it is open (haBusyReason)
  ov.style.cssText="display:flex"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label",title);
  ov.innerHTML='<div class="lsn-top"><button onclick="lsnClose()">\u2190 Back</button><b>'+lsnE(title)+'</b>'+(print?'<button id="lsn-print" onclick="lsnPrint()">\u{1F5A8} Print</button>':'<span></span>')+'</div><div class="lsn-in">'+body+'</div>'+(foot||"");
  return ov;
}
function lsnPaint(){ if(lsnOpen&&!lsnMomOk()) lsnClose(); }   // from every renderAll: Mom mode ended (the switch, or its timer) → the page goes with it
function lsnClose(){ lsnOpen=null; const ov=document.getElementById("lsn-sheet"); if(ov) ov.remove(); }
function lsnShowAll(){ if(!lsnMomOk()) return; lsnOpen={all:true}; lsnDrawAll(); }
function lsnDrawAll(){ const o=document.querySelector("#lsn-sheet .lsn-in"), y=o?o.scrollTop:0; lsnSheet("All lessons",lsnAllBody()).querySelector(".lsn-in").scrollTop=y; }
const lsnText={};
function lsnGet(f){ return lsnText[f]||(lsnText[f]=fetch(lsnUrl(f)).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.text(); }).catch(function(e){ delete lsnText[f]; throw e; })); }
function lsnShow(id,kid){
  if(!lsnMomOk()||!lsnIx) return; const p=lsnIx.pages.find(function(x){ return x.id===id; }); if(!p) return;
  const back=!!(lsnOpen&&lsnOpen.all); const due=kid?lsnDue(kid).find(function(x){ return x.p.id===id; }):null; lsnOpen={id:id,kid:kid,back:back,p:p,doc:"",ids:due&&due.ids};
  const O=lsnOpen, foot=kid?'<div class="lsn-foot">'+(due?'<button class="lsn-b" onclick="lsnPut(\''+kid+'\')">\u2713 Taught it, put it away</button> ':'')+'<span>Teaching '+lsnE(p.s.toLowerCase())+' from your own book? <button onclick="lsnHide(\''+kid+'\',\''+lsnE(p.s)+'\',true)">Hide '+lsnE(p.s.toLowerCase())+' lessons for '+lsnE(lsnName(kid))+'</button></span></div>':"";
  const ov=lsnSheet(p.t,'<div class="lsn-wait">Opening the lesson\u2026</div>',foot,true);
  if(back) ov.querySelector(".lsn-top button").onclick=function(){ lsnShowAll(); };
  Promise.all([lsnGet("pages/"+p.id+".html"),lsnGet("pages/"+p.css+".css")]).then(function(r){ if(lsnOpen!==O) return;
    O.doc=lsnDoc(p,r[0],r[1]); const box=ov.querySelector(".lsn-in"), f=document.createElement("iframe"); f.title=p.t; f.srcdoc=O.doc; box.innerHTML=""; box.className="lsn-in page"; box.appendChild(f); O.frame=f;
  }).catch(function(){ if(lsnOpen===O) ov.querySelector(".lsn-in").innerHTML='<div class="lsn-wait">Couldn\u2019t open the lesson. Check the internet and try again.<br><button class="lsn-b" onclick="lsnShow(\''+id+'\',\''+(kid||"")+'\')">Try again</button></div>'; });
}
// One whole page: the printed plan's own HTML and CSS, the app's fonts beside it, and a one-column layout for a phone's screen only.
function lsnDoc(p,html,css,go){
  const base=new URL("lessons/fonts/",document.baseURI).href, face=function(f,w,s,file){ return "@font-face{font-family:'"+f+"';font-weight:"+w+";font-style:"+s+";src:url('"+base+file+".woff2') format('woff2')}"; };
  const faces=[400,500,600,700,800].map(function(w){ return face("DM Sans",w,"normal","dm-"+w); }).concat([400,600,700].map(function(w){ return face("DM Sans",w,"italic","dm-"+w+"i"); }),[600,700].map(function(w){ return face("Fraunces",w,"normal","fr-"+w); }),[face("NT",400,"normal","nt")]).join("");
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+lsnE(p.t)+'</title><style>'+faces+css
    +'*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{overflow-wrap:break-word}'
    +'@media screen{body{max-width:7.5in;margin:0 auto;padding:18px 14px 40px;background:#fff}.pg,.strip{margin-top:36px}}'
    +'@media screen and (max-width:700px){body{font-size:15px;line-height:1.45}h1{font-size:26px!important}.top,.les,.r,.cols,.two,.hero,.c3,.kn,.lead,.pics,.song,.rw,.big{display:block!important}.top .when{text-align:left;margin-top:6px}.les .side,.les .main,.hero .pic,.hero .tr,.k,.cols>div,.kn>div,.c3>div,.g4 div,.two>div{width:auto!important}.les .side{border-radius:7pt 7pt 0 0}.side p,.st p,.cols>div,.foot,.big{font-size:15px!important}.c3>div{margin:0 0 8px}.c3{margin:0 0 7pt}.k{margin-top:6px}.hero .tr{border-left:0;border-top:1.2pt dashed #b7d0c3}.pn{width:auto!important;height:auto!important;margin-bottom:8px;border-right:0}.cols>div,.kn>div,.two>div,.song .w{margin-bottom:9px;padding-right:0}.lead .card,.lead .nb,.lead .cd{display:inline-block;vertical-align:top;margin:8px 10px 0 0}.v[style*="flex"]{display:block!important}.tb .tr{flex-wrap:wrap;width:auto!important}.tb .hd{display:none}.tb .x3,.tb .x4,.tb .x5{flex:1 1 100%;width:auto}.tb .x5 br{display:none}table.t{font-size:13px}table.t td,table.t th{padding:3px 4px}.sto{font-size:16px}svg{max-width:100%}}'
    +'</style></head><body>'+html+(go?'<scr'+'ipt>window.onload=function(){(document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){setTimeout(function(){window.print()},150)})}</scr'+'ipt>':'')+'</body></html>';
}
function lsnPrint(){
  const O=lsnOpen; if(!O||!O.doc||!lsnMomOk()) return;
  if(typeof haPrintIsPhone==="function"&&haPrintIsPhone()){   // PRINTPHONE: a phone or tablet prints from its own tab; closing that tab is the way back
    let w=null; try{ w=window.open("","_blank"); }catch(e){} if(!w){ if(typeof gwShowToast==="function") gwShowToast("Allow pop-ups to print"); return; }
    Promise.all([lsnGet("pages/"+O.p.id+".html"),lsnGet("pages/"+O.p.css+".css")]).then(function(r){ w.document.write(lsnDoc(O.p,r[0],r[1],true)); w.document.close(); }); return;
  }
  try{ O.frame.contentWindow.focus(); O.frame.contentWindow.print(); }catch(e){}
}
(function(){ const s=document.createElement("style"); s.id="lsn-css"; s.textContent=
  ".mast-slide-img,.lsn-watch{position:relative}.lsn-v{position:absolute;top:0;left:0;right:0;bottom:0;z-index:4;background:#fff7ed;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border-radius:18px;cursor:default}.lsn-watch.lsn-on{min-height:400px!important}.lsn-watch .lsn-v{background:#fff}.lsn-v canvas{border-radius:16px;display:block}"
  +".lsn-skip{min-height:48px;padding:0 26px;border-radius:999px;border:2px solid #fdba74;background:#fff;color:#9a3412;font:800 17px 'DM Sans',sans-serif;cursor:pointer}.lsn-again{position:absolute;top:10px;right:10px;z-index:3;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid #fdba74;background:#fff;color:#9a3412;font:800 13px 'DM Sans',sans-serif;cursor:pointer}.lsn-on .lsn-again{display:none}"
  +".lsn-md{background:#fff;border:1.5px solid #bbf7d0;border-radius:12px;overflow:hidden;font-family:'DM Sans',sans-serif}.lsn-h{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 8px 8px 14px;background:#f0fdf4;color:#166534;font-size:13px;font-weight:800}.lsn-h button{border:0;background:none;color:#166534;font:700 12px 'DM Sans',sans-serif;min-height:36px;padding:0 8px;cursor:pointer}.lsn-row{padding:9px 14px;border-top:1px solid #ecfdf5;font-size:13px;color:#1f2937}.lsn-who{font-size:14px}.lsn-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px}.lsn-line>div:first-child{min-width:104px}.lsn-line span{color:#6b7280}"
  +".lsn-bs{display:flex;flex-wrap:wrap;gap:8px}.lsn-b{min-height:44px;min-width:48px;padding:0 14px;border-radius:10px;border:1.5px solid #86efac;background:#fff;color:#166534;font:800 14px 'DM Sans',sans-serif;cursor:pointer}.lsn-b.big{background:#166534;border-color:#166534;color:#fff}"
  +"#lsn-sheet{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9990;background:#fff;flex-direction:column;align-items:stretch;justify-content:flex-start;padding:0;font-family:'DM Sans',sans-serif;color:#1f2937}.lsn-top{display:flex;align-items:center;gap:10px;padding:8px 10px;background:#1b4332;color:#fff}.lsn-top b{flex:1;font-size:15px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lsn-top button{min-height:44px;padding:0 14px;border-radius:10px;border:1.5px solid rgba(255,255,255,.5);background:none;color:#fff;font:800 14px 'DM Sans',sans-serif;cursor:pointer}.lsn-top span{width:76px}.lsn-in{flex:1;min-height:0;overflow:auto;padding:16px;-webkit-overflow-scrolling:touch}.lsn-in.page{padding:0;overflow:hidden}.lsn-in iframe{width:100%;height:100%;border:0;display:block}.lsn-wait{padding:50px 20px;text-align:center;color:#6b7280;font-weight:700;line-height:2.6}.lsn-foot{padding:9px 14px;border-top:1px solid #e5e7eb;font-size:12.5px;color:#4b5563;text-align:center}.lsn-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 18px}.lsn-foot span button{border:0;background:none;color:#166534;font:700 12.5px 'DM Sans',sans-serif;text-decoration:underline;cursor:pointer;min-height:36px}"
  +".lsn-note{font-size:13px;color:#4b5563;line-height:1.5;margin:0 auto 14px;max-width:640px}.lsn-kid{max-width:640px;margin:0 auto 14px;border:1.5px solid #e5e7eb;border-radius:12px;padding:12px 14px}.lsn-kid h3{margin:0 0 4px;font-size:16px}.lsn-sub{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-top:1px solid #f3f4f6;font-size:14px}.lsn-sub>b{width:62px}.lsn-sub .lsn-bs{flex:1 1 200px}.lsn-sub em{font-style:normal;color:#6b7280;font-size:13px}.lsn-sw{width:52px;height:44px;border:0;background:none;padding:0;cursor:pointer;position:relative}.lsn-sw:before{content:'';position:absolute;left:0;top:8px;width:50px;height:28px;border-radius:99px;background:#9ca3af}.lsn-sw.on:before{background:#166534}.lsn-sw i{position:absolute;top:11px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff}.lsn-sw.on i{left:25px}";
  document.head.appendChild(s); })();
// LESSONSJS_END
// ── end of lessons.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_lessons=true;
