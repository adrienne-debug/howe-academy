// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// fullhouse.js — 🏠 FULL-HOUSE BOARD (lazy). index.html's FULLHOUSE block loads it (haLazyLoad("fullhouse")) only on a ?kiosk=house
// screen, or when Mom taps 🏠 Full-house board on HQ. A classic script: its functions join the page's one global scope.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FULLHOUSE_START — 🏠 a reminders screen for a full house. Another family's mom, guests in the house every day Dec 24 – Jan 2,
//   2026-12-03: the hard parts were "Keeping it picked up while they were here", "Keeping the kids busy", "Remembering who needed
//   what"; for the screen (all the kids in the house, hers and visitors) she picked "House rules (shoes and snacks and quiet rooms)",
//   "Today's plan (meals and outings)", "Whose turn it is for a job", "Things to do off the tablet". Adrienne's go: 2026-12-04.
//   THE BOARD (read only — nothing on it can be tapped to change anything): four parts, each drawn only when it has something —
//     🏠 House rules        fullHouse/rules/<id> = "the words" (one leaf per rule; Mom types them)
//     📅 Today's plan       today's meals (kitPlanSlot / _calDinnerOf — the meal plan already on every device) and today's calendar
//                           events (calEventsOn, pending ones left out), in time order. A Seasons idea is an ordinary calendar event;
//                           a 🤫 surprise is never named: a ✨ hint's event already says only "A surprise", a 🤐 one is not on the
//                           calendar at all, and seasonSecret/ is never read here.
//     🔁 Whose turn         today's rotating jobs on the kids' lists (rtStepsFor — the same rows the lists show, after rtApplyRot /
//                           the household wheels), with whose turn it is. The rotation data only knows the family's own kids, so
//                           Mom can add a line for anyone else: fullHouse/turns/<iso>/<id> = {j:"the job", w:"who"} — today only.
//                           The app never names a visitor; "who" is whatever Mom types.
//     🌿 Things to do       a few of the family's own Activities ideas (play.js window.plActApi — what they have), ideas that need
//                           no toys first, a new few every 15 minutes.
//   NO PRIVATE DATA: no stars or points, no school cards, no messages, no gifts, money or health — none of those is read here.
//   READS: nothing at start-up and no listener. The board reads fullHouse/rules + fullHouse/turns/<today> once when it opens and again
//   every minute while it shows (.once), and the Activities ticks / check-outs once (again after 10 minutes); the meal plan, calendar
//   and lists are the page's own copies. A one-minute timer runs only while the board shows.
//   SAVES (Mom only, each behind fhLive() = db && !_dryRun()): a rule = one set of fullHouse/rules/<id>; ✕ = one remove; a turns
//   line = one set of fullHouse/turns/<iso>/<id>; ✕ = one remove. Nothing else is ever written.
const FH_MAX=12, FH_LEN=80, FH_IDEAS=4, FH_IDEA_MS=15*60000, FH_OK_ID=/^[rt][0-9a-z]{4,20}$/;
let fhK=false, fhOn=false, fhT=null, fhIdeaAt=0, fhD={rules:null,turns:null,iso:"",have:null,out:null};
function fhLive(){ return !!(typeof db!=="undefined"&&db)&&!(typeof _dryRun==="function"&&_dryRun()); }
function fhMom(){ return typeof momHere==="function"&&!!momHere(); }
function fhToday(){ return calToday(); }
function fhToast(s){ if(typeof gwShowToast==="function") gwShowToast(s); }
function fhId(p){ return p+Date.now().toString(36)+Math.floor(Math.random()*1679616).toString(36); }
function fhClean(s,n){ return (typeof s==="string"||typeof s==="number")?String(s).replace(/[\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().slice(0,n||FH_LEN):""; }
function fhFont(px,vw,max){ return 'font-size:'+px+'px;font-size:clamp('+px+'px,'+vw+'vw,'+max+'px)'; }

// ── reads (once; again on the timer while the board shows) ──
function fhRead(){
  const iso=fhToday();
  if(typeof db==="undefined"||!db) return Promise.resolve(false);
  return Promise.all([db.ref("fullHouse/rules").once("value"),db.ref("fullHouse/turns/"+iso).once("value")]).then(function(r){
    fhD.rules=r[0].val()||null; fhD.turns=r[1].val()||null; fhD.iso=iso; return true; },function(){ return false; });
}
function fhPlay(){   // play.js holds the Activities ideas (window.plActApi) — fetched once, as Activity time does
  if(window.plActApi) return Promise.resolve(true);
  if(window._fhPlP) return window._fhPlP;
  window._fhPlP=new Promise(function(res,rej){
    const s=document.createElement("script"); s.src=/github\.io$/.test(location.hostname)?("play.js?v="+Date.now()):"play.js";
    s.onload=function(){ window._fhPlP=null; if(window.plActApi) res(true); else rej(new Error("play.js")); };
    s.onerror=function(){ window._fhPlP=null; window._plLoading=false; rej(new Error("play.js")); };
    window._plLoading=true; document.head.appendChild(s);
  });
  return window._fhPlP;
}
function fhIdeaRead(){
  fhIdeaAt=Date.now();
  return fhPlay().then(function(){
    const nf=!!window.plActApi.nf(), p=nf?"play/have":"play/checkouts";
    if(typeof db==="undefined"||!db) return true;
    return db.ref(p).once("value").then(function(s){ const v=s.val()||{}; if(nf){ fhD.have=v; fhD.out={}; } else { fhD.have={}; fhD.out=v; } return true; });
  }).catch(function(){ return false; });
}

// ── the four parts' lists (pure: each reads only what it names) ──
function fhRules(){
  const R=fhD.rules||{};
  return Object.keys(R).sort().filter(function(id){ return FH_OK_ID.test(id)&&typeof R[id]==="string"&&fhClean(R[id]); }).map(function(id){ return {id:id,t:fhClean(R[id])}; });
}
// "10:30 AM", "3pm", "15:00", "noon" → minutes after midnight; nothing readable → null. A bare 1–6 is the afternoon.
function fhMin(s){
  s=String(s||"").toLowerCase(); if(/\bnoon\b/.test(s)) return 720;
  const m=/(\d{1,2})(?::(\d{2}))?\s*([ap])?/.exec(s); if(!m) return null;
  let h=+m[1]; const mi=+(m[2]||0), ap=m[3]||""; if(h>23||mi>59) return null;
  if(ap==="p"&&h<12) h+=12; else if(ap==="a"&&h===12) h=0; else if(!ap&&h>=1&&h<=6) h+=12;
  return h*60+mi;
}
function fhPlan(iso){
  const L=[];
  let lunch=720; try{ const sd=((typeof rulesData!=="undefined"&&rulesData)||{}).schoolDay||{}, m=fhMin(sd.lunchStart); if(m) lunch=m; }catch(e){}
  const at={b:480,l:lunch,s:900};
  try{ KIT_SLOTS.forEach(function(sp){ const sv=kitPlanSlot(iso,sp[0]); if(!sv) return;
    const n=fhClean(sv.meal?((sv.meal.emoji?sv.meal.emoji+" ":"")+(sv.meal.name||"")):(sv.txt||""),90); if(n) L.push({m:at[sp[0]]||720,e:sp[1],t:sp[2]+": "+n}); }); }catch(e){}
  try{ const d=_calDinnerOf(iso); if(d&&d.pl&&!(d.pl.mid&&!d.pl.meal)){ const n=(typeof kitNoMeal==="function"&&kitNoMeal(iso,"d"))?"":d.st==="out"?"Eating out":fhClean(d.name,90); if(n) L.push({m:1080,e:"\u{1F37D}",t:kitDinnerWord()+": "+n}); } }catch(e){}
  try{ calEventsOn(iso,"all",false).forEach(function(e){ const m=fhMin(e.time);
    L.push({m:m==null?-1:m,e:fhClean(e.emoji,8)||"\u{1F389}",t:fhClean(e.title,60)||"Event",tm:m==null?"":fhClean(e.time,12),who:(e.who&&e.who!=="family")?String(e.who):""}); }); }catch(e){}
  return L.map(function(x,i){ x.i=i; return x; }).sort(function(a,b){ return (a.m-b.m)||(a.i-b.i); });
}
function fhWheel(id,iso){   // a household wheel (household/rotations) hands this chore out by turns today
  try{ const R=(typeof hhTurnsAll==="function")?hhTurnsAll():null; if(!R||typeof HouseEng==="undefined") return false;
    return Object.keys(R).some(function(k){ const V=HouseEng.verOf(R[k],iso); return !!(V&&V.chores&&Object.prototype.hasOwnProperty.call(V.chores,id)); }); }catch(e){ return false; }
}
function fhTurns(iso){
  const L=[], dn=todayDay(), slots=(typeof activeSlots==="function")?activeSlots():SL_SLOTS.slice();
  SL_KIDS.forEach(function(kid){ slots.forEach(function(slot){ try{
    const raw=rtStepsFor(slot,kid,true)||[], now=rtStepsFor(slot,kid,false,dn)||[];
    now.forEach(function(st,i){
      if(!st||st.free||st.cad==="none") return;
      if(!((i<raw.length&&raw[i]&&raw[i].rot)||(st.house&&fhWheel(st.house,iso)))) return;
      let due=true; try{ due=rtDueOrLate(slot,kid,dn,i,st); }catch(e){}
      if(!due) return;
      let done=false; try{ done=!!rtDoneOn(slot,kid,dn,i); }catch(e){}
      L.push({e:fhClean(st.emoji,8)||"\u{1F9F9}",t:fhClean(st.label,60)||"Job",w:cap(kid),done:done});
    }); }catch(e){} }); });
  const T=(fhD.iso===iso&&fhD.turns)||{};
  Object.keys(T).sort().forEach(function(id){ const x=T[id]; if(!FH_OK_ID.test(id)||!x||typeof x!=="object") return;
    const j=fhClean(x.j,60), w=fhClean(x.w,40); if(j&&w) L.push({e:"\u{1F91D}",t:j,w:w,id:id,g:1}); });
  return L;
}
function fhIdeas(){
  const A=window.plActApi; if(!A) return [];
  let L=[]; try{ L=A.ideas({have:fhD.have||undefined,out:fhD.out||undefined})||[]; }catch(e){ return []; }
  const nf=!!A.nf(), F=window.plAnyFam, grp={};
  if(F&&Array.isArray(F.kinds)) F.kinds.forEach(function(k){ grp[k[0]]=k[2]; });
  const free=function(x){ if(nf){ const n=(F&&typeof F.needs==="function")?F.needs(x):null; return !!n&&n.every(function(k){ return grp[k]==="none"; }); } return !x.bin; };
  const a=L.filter(free), b=L.filter(function(x){ return !free(x); }), s=Math.floor(Date.now()/FH_IDEA_MS);
  const pick=function(P,n){ const o=[]; if(!P.length||n<1) return o; const st=(s*n)%P.length; for(let i=0;i<Math.min(n,P.length);i++) o.push(P[(st+i)%P.length]); return o; };
  const out=pick(a,FH_IDEAS); return out.concat(pick(b,FH_IDEAS-out.length)).map(function(x){ return {t:fhClean(x.t,70)}; }).filter(function(x){ return x.t; });
}

// ── the board ──
function fhRow(e,t,side,dim){
  return '<div style="display:flex;align-items:baseline;gap:.6em;padding:.38em 0;border-top:1px solid #f1ece4'+(dim?';opacity:.5':'')+'">'+
    '<span style="flex:none;width:1.4em;text-align:center">'+esc(e)+'</span><span style="flex:1;min-width:0;font-weight:700">'+t+'</span>'+
    (side?'<span style="flex:none;font-weight:800;color:#6b5b4b">'+side+'</span>':'')+'</div>';
}
function fhPart(key,icon,title,color,rows){
  return '<section data-fh="'+key+'" style="background:#fff;border-radius:22px;border-top:8px solid '+color+';padding:.7em 1em .6em;box-shadow:0 2px 10px rgba(0,0,0,.06);min-width:0">'+
    '<div style="'+fhFont(15,1.5,26)+';font-weight:900;color:'+color+';text-transform:uppercase;letter-spacing:.06em;padding-bottom:.25em">'+icon+' '+title+'</div>'+rows+'</section>';
}
function fhBoardHTML(){
  const iso=fhToday(), R=fhRules(), P=fhPlan(iso), T=fhTurns(iso), I=fhIdeas(), parts=[];
  if(R.length) parts.push(fhPart("rules","\u{1F3E0}","House rules","#b45309",R.map(function(x){ return fhRow("✔️",esc(x.t)); }).join("")));
  if(P.length) parts.push(fhPart("plan","\u{1F4C5}","Today’s plan","#0369a1",P.map(function(x){
    return fhRow(x.e,esc(x.t)+(x.who?' <span style="font-weight:600;color:#6b7280">· '+esc(cap(x.who))+'</span>':''),x.tm?esc(x.tm):""); }).join("")));
  if(T.length) parts.push(fhPart("turns","\u{1F501}","Whose turn","#7c3aed",T.map(function(x){ return fhRow(x.done?"✅":x.e,esc(x.t),esc(x.w),x.done); }).join("")));
  if(I.length) parts.push(fhPart("ideas","\u{1F33F}","Things to do off the tablet","#15803d",I.map(function(x){ return fhRow("\u{1F4A1}",esc(x.t)); }).join("")));
  const d=new Date(), when=d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})+" · "+(typeof fromMin==="function"?fromMin(d.getHours()*60+d.getMinutes()):"");
  return '<div data-fh="board" style="max-width:1800px;margin:0 auto;padding:2vw 2.4vw;box-sizing:border-box;font-family:\'DM Sans\',sans-serif;color:#2a2118;'+fhFont(20,2.1,40)+';line-height:1.25">'+
    '<div style="display:flex;align-items:baseline;gap:.6em;flex-wrap:wrap;padding-bottom:.6em">'+
      '<div style="flex:1;min-width:0;font-family:\'Fraunces\',serif;font-weight:800;'+fhFont(26,3,60)+'">\u{1F3E0} Today at our house</div>'+
      '<div data-fh="when" style="font-weight:800;color:#6b5b4b">'+esc(when)+'</div>'+
      (fhK?'':'<button data-fh-close="1" onclick="fhClose()" style="flex:none;min-height:44px;padding:.3em .9em;border-radius:14px;border:2px solid #d6cbbd;background:#fff;color:#6b5b4b;font:inherit;font-weight:800;cursor:pointer">✕ Close</button>')+
    '</div>'+
    (parts.length?'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.6vw;align-items:start">'+parts.join("")+'</div>'
      :'<div data-fh="empty" style="text-align:center;padding:2em 1em;color:#6b5b4b;font-weight:700">Nothing on the board yet.</div>')+
    '</div>';
}
function fhPaint(){
  if(!fhOn) return false;
  let el=document.getElementById("fh-board");
  if(!el){ el=document.createElement("div"); el.id="fh-board"; document.body.appendChild(el); }
  el.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;z-index:9000;overflow:auto;background:#fbf6ef";
  el.innerHTML=fhBoardHTML(); el.style.display="block";
  return true;
}
function fhTick(){
  if(!fhOn){ fhStop(); return; }
  if(typeof document!=="undefined"&&document.hidden) return;
  fhRead().then(fhPaint);
  if(Date.now()-fhIdeaAt>10*60000) fhIdeaRead().then(fhPaint);
  fhPaint();
}
function fhStop(){ if(fhT){ clearInterval(fhT); fhT=null; } }
// kiosk = the ?kiosk=house screen (no Close); otherwise Mom opened it from her sheet
function fhBoard(kiosk){
  if(!kiosk&&!fhMom()) return false;
  fhK=!!kiosk; fhOn=true; fhClose(1); fhPaint();
  fhRead().then(fhPaint); fhIdeaRead().then(fhPaint);
  fhStop(); fhT=setInterval(fhTick,60000);   // one minute, only while the board shows
  if(fhK) setTimeout(fhPaint,5000);   // the page's own data arrives a moment after boot
  return true;
}
function fhClose(sheetOnly){
  const s=document.getElementById("fh-sheet"); if(s) s.style.display="none";
  if(sheetOnly||fhK) return;
  fhOn=false; fhStop(); const el=document.getElementById("fh-board"); if(el) el.style.display="none";
}

// ── Mom's door: the sheet (from HQ ▸ 🏠 Full-house board) ──
const FH_IN='style="flex:1;min-width:120px;min-height:40px;font-size:14px;border:1.5px solid #e2e8f0;border-radius:10px;padding:8px 10px;font-family:\'DM Sans\',sans-serif"';
const FH_LBL='style="font-size:12px;font-weight:800;color:#b45309;text-transform:uppercase;letter-spacing:.5px;margin:14px 0 6px"';
function fhX(call){ return '<button onclick="'+call+'" style="flex:none;min-height:34px;min-width:34px;border:none;border-radius:9px;background:#fef2f2;color:#b91c1c;font-weight:800;cursor:pointer">✕</button>'; }
function fhLine(t,x){ return '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--border)"><span style="flex:1;min-width:0;font-size:14px">'+t+'</span>'+x+'</div>'; }
function fhSheetHTML(){
  const iso=fhToday(), R=fhRules(), all=fhTurns(iso), T=all.filter(function(x){ return x.g; }), A=all.filter(function(x){ return !x.g; });
  const url=((typeof hqBaseUrl==="function")?hqBaseUrl():"")+"?kiosk=house";
  let h='<h2 style="font-family:\'Fraunces\',serif;font-size:20px;margin:0 0 6px">\u{1F3E0} Full-house board</h2>'+
    '<div style="font-size:13px;color:var(--muted)">A big screen of reminders for a house full of people: house rules, today’s plan, whose turn it is, things to do off the tablet. Nobody can change anything on it — only you, here.</div>'+
    '<button onclick="fhBoard()" style="display:block;width:100%;margin-top:12px;min-height:44px;border:none;border-radius:12px;background:#b45309;color:#fff;font-size:15px;font-weight:800;cursor:pointer;font-family:\'DM Sans\',sans-serif">▶ Open the board</button>'+
    '<div style="display:flex;align-items:center;gap:8px;margin-top:8px"><span style="flex:1;min-width:0;font-size:11px;color:var(--muted);font-family:ui-monospace,Menlo,monospace;word-break:break-all">'+esc(url)+'</span>'+
    '<button id="fh-copy" onclick="hqCopy('+JSON.stringify(url).replace(/"/g,"&quot;")+',\'fh-copy\')" style="flex:none;padding:6px 14px;border-radius:9px;border:none;background:var(--header);color:#fff;font-size:12px;font-weight:700;cursor:pointer">Copy</button></div>'+
    '<div style="font-size:11px;color:var(--muted);margin-top:4px">Open that link on a tablet or TV to keep the board up all day.</div>';
  h+='<div '+FH_LBL+'>\u{1F3E0} House rules</div>';
  R.forEach(function(x){ h+=fhLine(esc(x.t),fhX("fhRuleDel(\'"+x.id+"\')")); });
  if(R.length<FH_MAX) h+='<div style="display:flex;gap:6px;margin-top:6px"><input id="fh-rule" maxlength="'+FH_LEN+'" placeholder="e.g. Shoes off at the door" '+FH_IN+'><button onclick="fhRuleAdd()" style="flex:none;min-height:40px;padding:0 14px;border:none;border-radius:10px;background:#b45309;color:#fff;font-weight:800;cursor:pointer">Add</button></div>';
  h+='<div '+FH_LBL+'>\u{1F501} Today’s turns for guests</div>'+
    '<div style="font-size:12px;color:var(--muted)">'+(A.length?'The jobs that take turns on the kids’ lists show by themselves ('+A.length+' today).':'The jobs that take turns on the kids’ lists show by themselves.')+' Add a line for anyone else — the app never names visitors, so type what you like. Today only.</div>';
  T.forEach(function(x){ h+=fhLine(esc(x.t)+' → <b>'+esc(x.w)+'</b>',fhX("fhTurnDel(\'"+x.id+"\')")); });
  if(T.length<FH_MAX) h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><input id="fh-tj" maxlength="60" placeholder="The job" '+FH_IN+'><input id="fh-tw" maxlength="40" placeholder="Whose turn" '+FH_IN+'><button onclick="fhTurnAdd()" style="flex:none;min-height:40px;padding:0 14px;border:none;border-radius:10px;background:#7c3aed;color:#fff;font-weight:800;cursor:pointer">Add</button></div>';
  return h;
}
function fhSheetPaint(){
  if(!fhMom()) return false;
  let el=document.getElementById("fh-sheet");
  if(!el){ el=document.createElement("div"); el.id="fh-sheet"; el.className="dlg-overlay"; el.style.zIndex="320";
    el.onclick=function(e){ if(e&&e.target&&e.target.id==="fh-sheet") fhClose(1); }; document.body.appendChild(el); }
  el.innerHTML='<div class="dlg-box" style="max-width:520px;margin:0 auto;font-family:\'DM Sans\',sans-serif">'+fhSheetHTML()+
    '<button onclick="fhClose(1)" style="display:block;width:100%;margin-top:12px;padding:10px;border:none;background:none;color:var(--muted);font-size:13px;font-weight:700;cursor:pointer;font-family:inherit">Done</button></div>';
  el.style.display="flex"; return true;
}
function fhSheet(){ if(!fhMom()) return false; fhSheetPaint(); fhRead().then(function(){ const s=document.getElementById("fh-sheet"); if(s&&s.style.display!=="none") fhSheetPaint(); }); return true; }
function fhVal(id){ const el=document.getElementById(id); const v=el&&el.value; if(el) el.value=""; return v; }
function fhAfter(){ fhSheetPaint(); fhPaint(); }
// each save: Mom only, ONE targeted write, nothing in a dry run
function fhRuleAdd(text){
  if(!fhMom()) return false;
  const t=fhClean(text===undefined?fhVal("fh-rule"):text); if(!t) return false;
  if(fhRules().length>=FH_MAX){ fhToast("That’s plenty of rules — take one off first"); return false; }
  const id=fhId("r"); fhD.rules=fhD.rules||{}; fhD.rules[id]=t;
  if(fhLive()) db.ref("fullHouse/rules/"+id).set(t); else fhToast("\u{1F3E0} Rule added (dry run — nothing saved)");
  fhAfter(); return id;
}
function fhRuleDel(id){
  if(!fhMom()||!FH_OK_ID.test(String(id))) return false;
  if(fhD.rules) delete fhD.rules[id];
  if(fhLive()) db.ref("fullHouse/rules/"+id).remove(); else fhToast("\u{1F3E0} Rule taken off (dry run — nothing saved)");
  fhAfter(); return true;
}
function fhTurnAdd(job,who){
  if(!fhMom()) return false;
  const j=fhClean(job===undefined?fhVal("fh-tj"):job,60), w=fhClean(who===undefined?fhVal("fh-tw"):who,40);
  if(!j||!w){ fhToast("Type the job and whose turn it is"); return false; }
  const iso=fhToday(); if(fhD.iso!==iso){ fhD.turns=null; fhD.iso=iso; }
  if(fhTurns(iso).filter(function(x){ return x.g; }).length>=FH_MAX){ fhToast("That’s plenty for today — take one off first"); return false; }
  const id=fhId("t"), x={j:j,w:w}; fhD.turns=fhD.turns||{}; fhD.turns[id]=x;
  if(fhLive()) db.ref("fullHouse/turns/"+iso+"/"+id).set(x); else fhToast("\u{1F501} Turn added (dry run — nothing saved)");
  fhAfter(); return id;
}
function fhTurnDel(id){
  if(!fhMom()||!FH_OK_ID.test(String(id))) return false;
  const iso=fhToday(); if(fhD.turns&&fhD.iso===iso) delete fhD.turns[id];
  if(fhLive()) db.ref("fullHouse/turns/"+iso+"/"+id).remove(); else fhToast("\u{1F501} Turn taken off (dry run — nothing saved)");
  fhAfter(); return true;
}
// FULLHOUSE_END
if(typeof window!=="undefined") window._haLazy_fullhouse=true;   // haLazyReady("fullhouse")
