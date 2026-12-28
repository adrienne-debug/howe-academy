// quickfb.js — 💬 QUICKFB: two-tap feedback on new features, and one "Send feedback" spot (her words 2026-12-28: "could we add beta features like
// this an opportunity to send quick feedback so we can get fixes faster"; "this can be something we do across the app").
// Fetched by index.html's qfPaint the first time Mom's Day is on the screen with Mom mode on. The list of features (QF_NEW) lives there: one line each.
//   THE TAG   a small "New" on the feature's own button. Drawn by CSS from its QF_NEW line, so no page has to know about it. It goes away when she has
//             answered, has opened it three times, or 30 days after this family first saw it.
//   THE ASK   one line at the bottom of Mom's Day after she has USED the feature, never on opening it, never over a pop-up or while she types, and
//             never during this family's own school hours (it waits, up to 3 days). One ask a day for the whole app. ✕ = not now: asked once more, a
//             week or more later, then never. Not answered after three showings: never again. Someone who opened a feature on two different
//             days and never finished is asked too: that is the mom we would otherwise not hear from.
//   THE NOTE  an ordinary messages/<id> in this family's OWN database, the same place ✉ Send to Adrienne has always written, so nobody else's data
//             is near it, the rules don't change, and the families dashboard shows it as it is. Beside the words it carries fb:{f,n,a,w,p,v,d}:
//             feature, its name, good | off, why, page, app version, kind of device. NEVER a name, a score, health or anything typed elsewhere.
//             It is saved at the first tap (words are added after), and 📮 OUTBOX keeps it through a reload when the device is offline.
//   AFTER     Adrienne marks it seen, fixed or not now (fblist.js, or ✓ Done on the dashboard). "Fixed" comes back as one row on 📋 From Adrienne:
//             Working now · Still off.
// Mom only: never on a console, Dad's link, a kid's page or a device the kids use.
// Data: messages/<id> (above; fixedSeenAt when she has answered a fix) · settings/quickFeedback/<feature> = {s first seen, o days opened, od last day
// opened, u times finished, w waiting since, n times shown, x times ✕, at last shown, a good|off, t when}. Every write is one record or its own leaves.
(function(){
"use strict";
const DAY=864e5, TAG_DAYS=30, ASK_DAYS=60, WAIT_DAYS=3, WHY=["Confusing","Didn’t work","Too many taps","Something’s missing"];
const PAGES={plan:"Home Base",house:"Household",chores:"Chores & Stars",meals:"Kitchen",grocery:"Shopping List",prep:"Kitchen",curr:"Curriculum",sset:"School settings",hist:"History",wins:"Wins",scor:"Scores",mhq:"Mastery settings",
  gen:"Generate Week",hq:"HQ",cal:"Calendar",budget:"Budget",gifts:"Gifts",esa:"ESA & purchases",weigh:"Health",meds:"Health",health:"Health",animals:"Animals",seasons:"Seasons & Events",trips:"Trips",garden:"Garden"};
let S={}, B=null, bound=false, heard=false, timer=null;   // S = settings/quickFeedback; B = the ask on the screen {f, step, id, text, fb}
const howe=()=>typeof HA_IS_HOWE!=="undefined"&&!!HA_IS_HOWE, to=()=>howe()?"your list":"Adrienne", days=t=>new Date(t).toLocaleDateString("en-CA");
const feat=id=>QF_NEW.find(f=>f.id===id)||null;

// ── what goes along by itself ──
function device(){ const u=String(navigator.userAgent||""); if(/iPhone|iPod/.test(u)) return "iPhone"; if(/iPad/.test(u)||(/Macintosh/.test(u)&&(navigator.maxTouchPoints||0)>1)) return "iPad";
  if(/Android/.test(u)) return /Mobile/.test(u)?"Android phone":"Android tablet"; return "Computer"; }
function along(){ let p="Mom’s Day"; try{ p=PAGES[mpSubView]||p; }catch(e){}
  let v="?"; try{ v=HA_BUILD!=="?"?HA_BUILD:buildFp(); }catch(e){} return {p:p,v:v,d:device()}; }
const sentLine=()=>"Goes to "+to()+" with the feature, the page, your app’s version and the kind of device. Nothing about your children.";

// ── when to ask (pure: test_quick_feedback.js) ──
function tagOn(f,s,now){ s=s||{}; return !s.a&&(+s.o||0)<3&&(!s.s||now-s.s<TAG_DAYS*DAY); }
function pick(F,S,now,school){
  if(school) return null; const today=days(now);
  if(F.some(f=>{ const s=S[f.id]; return s&&s.at&&days(s.at)===today; })) return null;   // one a day, for the whole app
  let best=null; F.forEach(f=>{ const s=S[f.id]||{}; if(s.a||(+s.x||0)>=2||(+s.n||0)>=3||(s.s&&now-s.s>ASK_DAYS*DAY)) return;
    if(s.x&&now-(s.at||0)<7*DAY) return;
    const used=s.w&&now-s.w<WAIT_DAYS*DAY&&s.w>(s.at||0), gave=!s.u&&(+s.o||0)>=2;
    if(used&&(!best||best.gave||s.w>best.w)) best={f:f,w:s.w,gave:false}; else if(gave&&!best) best={f:f,w:0,gave:true}; });
  return best; }
function inSchool(){ try{ if(typeof areaOn==="function"&&!areaOn("school")) return false; if(/^s/.test(_todayDay)||scheduleBreakToday()) return false;   // Saturday and Sunday are hers
 
  const sd=((rulesData||{}).schoolDay)||{}, v=((sd.overrides||{})[_todayDay]||{}).start||sd.defaultStart||"10:00 AM", n=coNowMin(); return n>=toMin(typeof dtS==="function"?dtS(_todayDay,v):v)&&n<coSchoolEnd(); }catch(e){ return false; } }

function put(id,up){ S[id]=Object.assign({},S[id],up); Object.keys(up).forEach(k=>{ if(up[k]===null) delete S[id][k]; }); if(db&&!_dryRun()) db.ref("settings/quickFeedback/"+id).update(up); css(); }

// ── the tag ──
function css(){ let e=document.getElementById("qf-css"); if(!e){ e=document.createElement("style"); e.id="qf-css"; document.head.appendChild(e); }
  const now=Date.now(), L=qfOn()&&heard?QF_NEW.filter(f=>f.tap&&tagOn(f,S[f.id],now)).map(f=>'#content [onclick^="'+f.tap+'"]::after'):[];
  const t=BASE+(L.length?L.join(",")+'{content:"New";display:inline-block;margin-left:7px;padding:1px 7px;border-radius:9px;background:#1d4ed8;color:#fff;font:800 11px/17px \'DM Sans\',sans-serif;vertical-align:1px}':"");
  if(e.textContent!==t) e.textContent=t; }
const BASE="#qf-foot{text-align:center;padding:4px 12px 26px;font-family:'DM Sans',sans-serif}#qf-foot button{min-height:44px;padding:0 14px;border:none;background:none;color:#1d4ed8;font:700 13px 'DM Sans',sans-serif;cursor:pointer}"
  +"#qf-bar{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));margin:0 auto;max-width:460px;z-index:9990;background:#fff;border:1.5px solid #bfdbfe;border-radius:16px;box-shadow:0 8px 30px rgba(15,23,42,.22);padding:12px 14px;font-family:'DM Sans',sans-serif;color:#0f172a}#qf-bar *{box-sizing:border-box}"
  +"#qf-bar .h{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px}#qf-bar .h span{flex:1}#qf-bar .x{width:44px;height:44px;margin:-8px -8px -8px 0;border:none;background:none;color:#64748b;font-size:16px;cursor:pointer}"
  +"#qf-bar .r{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}#qf-bar .r button{flex:1;min-height:46px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;font:800 14px 'DM Sans',sans-serif;cursor:pointer}#qf-bar .r .g{border-color:#86efac;background:#f0fdf4;color:#166534}#qf-bar .r .o{border-color:#fcd34d;background:#fffbeb;color:#92400e}"
  +"#qf-bar .c button{flex:0 1 auto;min-height:40px;padding:0 12px;font-size:13px;font-weight:700}#qf-bar .c .on{border-color:#1d4ed8;background:#eff6ff;color:#1d4ed8}#qf-bar textarea{width:100%;min-height:64px;margin-top:9px;padding:9px 10px;border:1.5px solid #cbd5e1;border-radius:11px;font:500 16px 'DM Sans',sans-serif}#qf-bar .r .s{border:none;background:#1d4ed8;color:#fff}#qf-bar small{display:block;margin-top:8px;font-size:11.5px;line-height:1.4;color:#64748b}";

// ── the ask ──
function draw(){ let e=document.getElementById("qf-bar"); if(!B){ if(e) e.remove(); return; } if(!e){ e=document.createElement("div"); e.id="qf-bar"; e.setAttribute("role","region"); e.setAttribute("aria-label","Quick feedback"); document.body.appendChild(e); }
  const n=esc(B.f.name), x='<button class="x" onclick="qfX()" aria-label="Close">✕</button>', head=t=>'<div class="h"><span>'+t+'</span>'+x+'</div>';
  if(B.step==="ask") e.innerHTML=head(B.gave?"Did the "+low(n)+" work for you?":"How did the "+low(n)+" go?")+'<div class="r"><button class="g" onclick="qfTap(\'good\')">👍 Working great</button><button class="o" onclick="qfTap(\'off\')">🛠 Something’s off</button></div><small>'+sentLine()+'</small>';
  else if(B.step==="thanks") e.innerHTML=head("Sent to "+to()+". Thank you!")+(B.said?"":'<div class="r"><button onclick="qfMore()">Add a few words</button></div>');
  else e.innerHTML=head(B.a==="off"?"Sent. What’s off?":"What do you like?")+(B.a==="off"?'<div class="r c">'+WHY.map((w,i)=>'<button class="'+(B.w===w?"on":"")+'" aria-pressed="'+(B.w===w)+'" onclick="qfWhy('+i+')">'+w+'</button>').join("")+'</div>':"")
    +'<textarea id="qf-txt" maxlength="600" oninput="qfTxt(this.value)" placeholder="'+(B.a==="off"?"What happened? A few words help, or skip it.":"A few words")+'">'+esc(B.txt||"")+'</textarea><div class="r"><button class="s" onclick="qfDone()">Send</button></div><small>Please leave out children’s names.</small>'; }
const low=s=>s.charAt(0).toLowerCase()+s.slice(1);
function calm(){ const a=document.activeElement; if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;   // nothing open over the page, nothing half typed
  return ![...document.body.children].some(e=>{ if(e.id==="qf-bar"||e.id==="content"||!e.getBoundingClientRect) return false; if(e.id==="mpl") return true; const c=getComputedStyle(e); if(c.position!=="fixed"||c.display==="none"||c.visibility==="hidden") return false;
    const r=e.getBoundingClientRect(); if(r.width>=innerWidth*.9&&r.height>=innerHeight*.6) return true; return [...e.children].some(k=>{ const q=k.getBoundingClientRect(); return getComputedStyle(k).position==="fixed"&&q.width>=innerWidth*.9&&q.height>=innerHeight*.6; }); }); }
function look(){ timer=null; try{ if(qfOn()) first1(); }catch(e){} if(B||!heard||!qfOn()||tab!=="moms-plan"||/^dad/.test(String(mpSubView))||document.hidden) return; const p=pick(QF_NEW,S,Date.now(),inSchool()); if(!p||!calm()) return;
  B={f:p.f,step:"ask",gave:p.gave}; put(p.f.id,{at:Date.now(),n:(+(S[p.f.id]||{}).n||0)+1}); draw(); }
function soon(ms){ if(timer) clearTimeout(timer); timer=setTimeout(look,ms); }
const words=()=>B.f.name+": "+(B.a==="off"?"something’s off":"working great")+(B.w?" ("+low(B.w)+")":"")+(B.txt&&B.txt.trim()?"\n"+B.txt.trim():"");
window.qfTap=a=>{ if(!B||B.step!=="ask"||!momHere()) return; const now=Date.now(); B.a=a; B.id="m"+now.toString(36); B.fb=Object.assign({f:B.f.id,n:B.f.name,a:a},along()); B.text=words();
  const m={text:B.text,photoCount:0,createdAt:now,status:"new",fb:B.fb}; obSet("messages/"+B.id,m,null); if(!db||_dryRun()) msgData[B.id]=m; put(B.f.id,{a:a,t:now,w:null});
  B.step=a==="off"?"box":"thanks"; draw(); if(a==="good") fade(); };
function fade(){ const me=B; setTimeout(()=>{ if(B===me&&B.step==="thanks"){ B=null; draw(); } },7000); }
window.qfMore=()=>{ if(!B) return; B.step="box"; draw(); }; window.qfWhy=i=>{ if(!B) return; B.w=B.w===WHY[i]?"":WHY[i]; draw(); }; window.qfTxt=v=>{ if(B) B.txt=v; };
function keepWords(){ if(!B||!B.id) return; const t=words(); if(t===B.text) return; const was=B.text; B.text=t; obSet("messages/"+B.id+"/text",t,was); if(B.w){ obSet("messages/"+B.id+"/fb/w",B.w,B.fb.w||null); B.fb.w=B.w; } if(!db||_dryRun()){ const m=msgData[B.id]; if(m) m.text=t; } B.said=true; }   // its own leaves, so a mark Adrienne has already put there stays
window.qfDone=()=>{ if(!B) return; keepWords(); B.said=true; B.step="thanks"; draw(); fade(); };
window.qfX=()=>{ if(!B) return; const s=S[B.f.id]||{}; if(B.step==="ask") put(B.f.id,{x:(+s.x||0)+1,w:null}); else keepWords(); B=null; draw(); };   // closing after typing still sends what she typed

// ── she fixed it ──
const isFixed=m=>!!(m&&m.fb&&m.fb.a!=="good"&&m.status==="done"&&m.mark!=="later"&&!m.fixedSeenAt&&!msgUnread(m)&&Date.now()-(m.markAt||m.doneAt||m.createdAt||0)<30*DAY);
window.qfFixedHTML=function(){ if(howe()) return ""; return msgList().filter(x=>isFixed(x[1])).map(([id,m])=>'<div style="padding:10px 12px;border-radius:11px;border:2px solid #86efac;background:#f0fdf4;margin-top:8px"><div style="font-weight:800;font-size:14px;color:#166534">✓ Fixed: '+esc((m.fb&&m.fb.n)||"your note")+'</div><div style="font-size:12.5px;color:#334155;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">You said: '+esc(said(m))+'</div>'
  +'<div style="display:flex;gap:8px;margin-top:8px"><button onclick="qfFix(\''+esc(id)+'\',1)" style="flex:1;min-height:44px;border-radius:10px;border:none;background:#16a34a;color:#fff;font:800 13px \'DM Sans\',sans-serif;cursor:pointer">👍 Working now</button><button onclick="qfFix(\''+esc(id)+'\',0)" style="flex:1;min-height:44px;border-radius:10px;border:1.5px solid #fcd34d;background:#fff;color:#92400e;font:800 13px \'DM Sans\',sans-serif;cursor:pointer">🛠 Still off</button></div></div>').join(""); };
function said(m){ const t=String(m.text||""); const i=t.indexOf("\n"); return m.fb&&m.fb.n?(i>0?t.slice(i+1):(m.fb.w||"something’s off")):t; }
window.qfFix=(id,ok)=>msgGate(()=>{ const m=msgData[id]; if(!m) return; const now=Date.now(), up=ok?{fixedSeenAt:now}:{status:"new",doneAt:null,mark:"again",markAt:now}; Object.assign(m,up); Object.keys(up).forEach(k=>{ if(up[k]===null) delete m[k]; }); if(db&&!_dryRun()) db.ref("messages/"+id).update(up);
  if(ok) mwToast("Thank you! "+to()+" can see it works."); renderAll(); if(!ok) msgReplyOpen(id); });

// ── the always-there spot ──
window.qfAlong=()=>howe()||qfOn()?along():null; window.qfSentLine=sentLine;
function foot(on){ let e=document.getElementById("qf-foot"); const c=document.getElementById("content"); if(!on||/^dad/.test(String(mpSubView))){ if(e) e.style.display="none"; return; } if(!c||!c.parentNode) return;
  if(!e){ e=document.createElement("div"); e.id="qf-foot"; c.parentNode.insertBefore(e,c.nextSibling); } e.style.display=""; const h='<button onclick="msgGate(msgCompose)">💬 Send feedback</button>'+(howe()?'<button onclick="fbListOpen()">See all feedback</button>':""); if(e.innerHTML!==h) e.innerHTML=h; }

// ── what she opens and finishes: one listener reads the button's own onclick, so no feature has to report anything ──
function onTap(ev){ try{ if(!qfOn()||tab==="kids") return; let e=ev.target; for(let i=0;e&&e.getAttribute&&i<8;i++,e=e.parentNode){ const k=e.getAttribute("onclick"); if(!k) continue;
    QF_NEW.forEach(f=>{ const s=S[f.id]||{}, now=Date.now(), d=days(now); if(f.done&&k.indexOf(f.done)>=0) used(f.id); else if(f.tap&&k.indexOf(f.tap)===0&&!s.a&&s.od!==d) put(f.id,Object.assign({o:(+s.o||0)+1,od:d},s.s?{}:{s:now})); }); break; } soon(900); }catch(x){} }
function used(id){ const s=S[id]||{}; if(feat(id)&&!s.a) put(id,Object.assign({u:(+s.u||0)+1,w:Date.now()},s.s?{}:{s:Date.now()})); }
window.qfUsed=id=>{ if(qfOn()){ used(id); soon(900); } };   // for a feature that has no button to name in QF_NEW

function first1(){ if(heard) QF_NEW.forEach(f=>{ if(f.tap&&!(S[f.id]||{}).s&&document.querySelector('#content [onclick^="'+f.tap+'"]')) put(f.id,{s:Date.now()}); }); }   // the day this family first saw it: the tag's 30 days start here
window.qfDraw=on=>{ if(on&&!bound){ bound=true; document.addEventListener("click",onTap,true); if(db) db.ref("settings/quickFeedback").on("value",s=>{ const was=JSON.stringify(S); S=s.val()||{}; const first=!heard; heard=true; css(); if(first){ first1(); if(msgList().some(x=>isFixed(x[1]))) renderAllSoon(); soon(1500); } }); }
  foot(on); css(); if(!on){ if(B&&B.step!=="ask") keepWords(); if(B){ B=null; draw(); } } else { first1(); soon(1500); } };
window.qfTest={pick,tagOn,along,device,get S(){ return S; },set S(v){ S=v; },get B(){ return B; },look,inSchool,PAGES};
})();
