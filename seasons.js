// 🎉 Mom's Day ▸ 🗓 Schedule ▸ Seasons & Events — a bucket list for a season or an event, whose ideas get onto the family calendar.
// SEASONS slice 1 (her ask 2026-11-20 + "finish the builds"): "a planner for either an event or for a season, like Christmas season.
// And it would have like all the things that each person wants to do. And then did it get scheduled, and like a schedule button is
// what I envision, and when it's scheduled … This wouldn't be school … a summer bucket list … super, super duper adjustable."
// Plan: PLAN_season_planner_2026-11-20.md (slice 1 = this file: seasons, ideas, who wants each, ⭐, the 📅 Schedule button, ✓ did it,
// 🌙 not this year, the 🤫 Surprise switch. Supplies, to-dos, food, the kids' page, repeating nights and wrap-up are later slices).
// Her answers 2026-11-20: lives at Mom's Day ▸ 🗓 Schedule · THREE ⭐ per person per season · a scheduled idea shows to the whole
// family unless it's a surprise · every idea has a 🤫 Surprise switch — "option for mom to make it a surprise to where it wouldnt
// show and could hint or not hint depending on the options clicked": ✨ hint = the calendar says only "A surprise";
// 🤐 no hint = nothing on the calendar at all (Mom still sees its date here).
//
// Data (loaded ONLY by this file, which only runs inside Mom's Day for Mom — never at app start):
//   seasons/list/<sid>            {name, emoji, kind, start?, end?, stars?, closed?, ts}                       ONE set per season
//   seasons/ideas/<sid>/<iid>     {t, emoji?, by, want:{<who>:true}, star:{<who>:true}, size?, note?,
//                                  ev:{<eventId>:true}, did?:"YYYY-MM-DD", skip?:true, ts}                     an idea everyone may see
//   seasonSecret/<sid>/<iid>      the SAME record + hide:"hint"|"none", and for 🤐: on:{<id>:{d, time?}}        a 🤫 surprise — its real
//                                  words live ONLY here, a node no kid page ever reads (the later kids' page reads seasons/ideas only)
//   calendar/events/<eventId>     the calendar's OWN record {title, date, time, who, emoji, addedBy, mins?, hold?} — what 📅 Schedule
//                                  writes. A ✨ hint's event is {title:"A surprise", emoji:"✨"}: the real words never reach the calendar.
//                                  mins = how long it lasts (only when start + end make a readable length); hold:true = ⏰ school is
//                                  planned around it (only with mins). Both are only ever written as a value or removed — never false/0.
// THE DATE IS NEVER STORED ON AN IDEA: an idea is "scheduled" while one of its ev ids is still in the calendar, and its date and time
// are that event's. Move or remove the event in the calendar and the idea follows. (🤐 has no event, so its date is in `on`.)
// SCHOOL IS NEVER TOUCHED: every write goes through apply(), which refuses any path outside seasons/, seasonSecret/ and
// calendar/events/. A family event is display-only UNLESS it holds its time (⏰ hold:true + mins): the scheduler reads a held event
// (index.html EVHOLD) and lays school around it. This file never runs scheduler code itself: after a write that makes, changes or
// removes an event, apply() hands each one to the calendar's ONE re-plan door, evHoldRelay — which decides by itself whether anything
// needs re-planning. This file never writes holidays, vacations, co-ops, kid days off or Family Time.
// Every write is ONE multi-path update of exact records/fields (db.ref().update), and only when !_dryRun() (?dryrun=1 stays inert).
// who = a roster kid id, "mom", "dad" or "family". Counts, open days and Everyone's picks are worked out on screen, never stored.
//
// SEASONS slice 2 (her "Planner slice 2" 2026-11-20; plan §4.3 🎟/🧺/✅, §4.6, §4.8; her answers 8 + 10): supplies, to-dos and a
// book-by date on an idea, supplies and to-dos for the whole season, the 🧺 Supplies and ✅ To-dos views, and the due ones in
// 🔴 NOW on Home Base (window.seasonNowLines — Mom only, never Dad's TV).
//   on an idea (so a 🤫 surprise's lines live in seasonSecret/ with it):
//       bookBy?:"YYYY-MM-DD", booked?:true,
//       sup/<id>   {name, qty?, have?:true, gr?:<its Shopping List row id>}
//       todo/<id>  {t, who, due?:"YYYY-MM-DD" | before?:<days before the idea's day>, done?:"YYYY-MM-DD", list?:"YYYY-MM-DD"}
//   seasons/extra/<sid>/sup/<id> · seasons/extra/<sid>/todo/<id>     the same lines for the whole season (no `before`)
//   momday/<iso>/todos/sn<todoId>  {text, done, ts, src:"season", sn}   ONLY from "→ My list today": one copy on Mom's own daily list
//   kitchen/grocery/items/<id>     ONLY through the Kitchen's own grCreate (🛒 To the list — her answer 8: "one tap", never by itself)
//                                  with ref:{sn:"<sid>/<iid|->/<supId>"} and src {k:"season", lbl}; this file keeps just `gr`.
// "N days before" is never turned into a date in the data: the due day is worked out from the idea's day each time, so it moves
// by itself when the idea moves. A to-do is done when it is ticked here OR its copy on Mom's list is ticked.
// 🤫 A SURPRISE'S NAME NEVER LEAVES THIS PAGE: its Shopping List label is the season only, its 🔴 NOW line is a count with no
// words, and its copy on Mom's list says only "A surprise to-do". (The supply's own name is what she chose to put on the list.)
//
// SEASONS slice 3 (her "Yes, kids' page" 2026-11-21): seasons/list/<sid>.kids = true opens ONE season to the kids — off until she
// taps 🧒 Open it to the kids (one field, its only home is the season's header). The kids' page is its own file (seasonkid.js, in
// Kids' Corner ▸ ✨ Our plans): it reads seasons/list and that season's seasons/ideas only, so nothing in seasonSecret/ can reach it.
// A kid's idea arrives here as an ordinary idea with by:<kid>; this page marks it "💡 <name>'s idea".
//
// SEASONJOBS step A (her yes to "Dad & kid to-dos" 2026-11-21; her answers: a to-do shows on its DUE DAY, with a per-to-do option to
// show it some days ahead · Dad's land on his list BY THEMSELVES, no tap): a to-do whose who is "dad" and that has a day goes onto
// Dad's OWN running to-do list as ONE copy, the same shape as Mom's copy:
//   dadday/<show day>/todos/sn<todoId>  {text, done, ts, src:"season", sn:"<sid>/<iid|->/<todoId>"}   show day = due day − ahead
//   on the to-do:  ahead?:<days early, 1–30>   dadOn?:"YYYY-MM-DD" (the day its copy was put on; so a copy Dad ✕'d is not sent again)
// No new reader: Dad's list already shows today's plus unfinished ones from earlier days and hides later days (index.html tdRunning),
// so a copy put on a later day simply appears on that day. dadSync() (Mom's device only, after everything has loaded, never in a dry
// run) works out what his list SHOULD hold and fixes the difference: it adds, re-words, moves (removing the old day's copy), and takes
// off any unticked copy whose to-do was deleted, done here, re-assigned, lost its day, became a 🤫 surprise, or whose idea/season was
// deleted, 🌙 parked, ✓ done or 📜 closed. A copy Dad ticked is never touched or re-added; his tick makes the to-do done here, and
// Mom's tick here ticks his copy in the same update. 🤫 A SURPRISE'S TO-DOS NEVER GO TO DAD'S LIST (dadday is read by every device);
// the row says so.
//
// SEASONJOBS step B (same yes; her answers: a kid's to-do shows on its due day or some days ahead · ⭐ for it is an OPTION — a number
// she sets per to-do, 0 unless she sets it): a to-do whose who is a roster kid and that has a day goes to that kid's own jobs:
//   seasonJobs/<kid>/<todoId>  {t, for, show, due, stars?, sn, ts}   written by Mom's device (outSync), ONE record per job
//                              + done:"YYYY-MM-DD", bid?:<the bank entry it paid>   written by the kid's tick (seasonkid.js) or hers here
//   on the to-do:  stars?:<1–50>   jobFor?:<kid>  (whose jobs it went to — so a job a kid already did is never sent to anyone again)
// The kid sees it in Kids' Corner ▸ ✨ Our plans ▸ Your jobs from its show day (seasonkid.js reads seasonJobs/<that kid> only).
// ⭐ PAY THE WAY EVERY KID CHECK-OFF IN THE APP PAYS (routine steps, Up for Grabs, a once-job on a cleaning day): on the tick, through
// the app's own bankDirect(kid, stars, label, choreVerifyOn(kid)) — so it is HELD for Mom's check exactly when that kid's chore check
// is on, and released or ✗'d in the same held list — and the entry's id is kept on the job (bid). An un-tick takes back exactly that
// entry (cuUnpay when Mom/Dad undoes a paid one, else bankDirectRemove). A job already holding a bid is never paid again. A job a kid
// ticked is history: re-wording, re-assigning or deleting the to-do never touches it, so its stars are never stranded or doubled.
// 🤫 a surprise's to-dos never go to a kid. Nothing here ever gates school, the morning gate, a routine or a missed chore — this is
// its own list on its own page.
//
// SEASONREPEAT slice 7 (her "Repeating nights" 2026-11-22; her words 11/21: "multiple options even pick the days and add them as well"):
// the 📅 Schedule pop-up has three ways — One day (as before) · Every week (the next 2–12 of one weekday) · Pick days (tap up to 20,
// then add them all at once). EACH DAY IS ITS OWN ORDINARY calendar/events/<id> record — the same one a single tap makes — linked
// in the idea's ev:{} (🤐: its own date in on:{}). Nothing new is stored and no calendar code changes: the calendar has no
// "repeating" events. A day the idea is already on is skipped, never doubled; a day that went by can't be added. ✕ Take off still
// works per day, and "✕ Take all N days off" clears them together; deleting or 🌙 parking the idea takes every day off.
// "Its day" = the next day still to come (today counts), else the last one — for its row, the kids' countdown and the sort. Its
// to-dos ("N days before", Dad's list, a kid's jobs, 🔴 NOW) count back from its FIRST day: a to-do happens once, not every night.
//
// SEASONFOOD slice 4 (her "Food → Kitchen" 2026-11-22; plan §4.7): an idea can hold FOOD lines — a recipe from the family's own
// Kitchen, or just words:   food/<id>  {name, mid?:<kitchen/meals id>, ts, menu?:{<"YYYY-MM-DD">:{s:"d"|"b"|"l"|"s", side?:true}}}
// (on the idea, so a 🤫 surprise's food lives in seasonSecret/ with it). Things to buy for word-food are ordinary supply lines.
// THE KITCHEN IS WRITTEN ONLY THROUGH ITS OWN FUNCTIONS — nothing under kitchen/ is in SN_OK:
//   🛒 Ingredients → grIngRows + grImpOpen, the Kitchen's own tick sheet (what grFromRecipe opens: the pantry, staples and what is
//      already on the list start unticked), labelled like supplies ("🎄 Season · Idea"; a 🤫 idea: the season only).
//   🍽 Put on the Menu → kitRotDaySet(day, slot, {mid}|{txt}) for the meal itself, kitSideAddMid / kitSideChange for a dinner side.
//      It picks one of the idea's days still to come (the next one first) and Dinner/Breakfast/Lunch/Snack. If that spot already has
//      something it ASKS: replace · add as a side (dinner) · leave it — never a quiet overwrite. menu/<day> remembers where it went
//      only after the Kitchen really has it, so the row can say "On the Menu — Fri Dec 5, snack" and ✕ take it off again.
//   Nothing on the Menu or the Shopping List is ever moved or removed by itself: the idea's day moving, a day taken off, the food
//   line deleted, the idea deleted or 🌙 parked — its Menu spots stay and the row (or a toast) says so plainly, with a ✕.
//   🤫 A SURPRISE'S FOOD NEVER GOES ON THE MENU (every device shows the Menu); its ingredients may go to the list, labelled with the
//   season only — the same rule supplies follow.
(function(){
"use strict";
let snData={}, snSecret={}, snOn=false, snLoaded=false, snGot=0, snSid=null, snFilter="all", snEdit=null, snRoot=null, snAh="", snFor={}, snPast=false, snFocus=false;
let snView="ideas", snAsk=null, snNowWant=false;
let snDdFresh=false;   // SEASONJOBS fix (hub review 11/21): Dad's list has come from the server at least once — never sync against a stale copy
let snJobs={}, snJobsOk=false;   // SEASONJOBS step B: seasonJobs/ (every kid's season jobs) — Mom's device only
const SN_BOOK_DAYS=7, SN_NOW_MAX=5;   // 🎟 a book-by date shows in 🔴 NOW from a week ahead · NOW lists at most this many lines
const SN_STARS=3;   // her answer 2026-11-20: "three ⭐ each per season"
const SN_WEEKS_MIN=2, SN_WEEKS_MAX=12, SN_PICK_MAX=20;   // SEASONREPEAT: "every week" puts 2–12 on · "pick days" adds up to 20 at once
const SN_KINDS=[["holiday","🎄","Holiday season"],["summer","☀️","Summer bucket list"],["season","🍂","A season"],["trip","🧳","Trip"],["party","🎂","Party or event"],["someday","💭","Someday list"]];
const SN_SIZES=[["quick","⚡","Quick"],["home","🏠","At home"],["out","🚗","Outing"]];
const SN_HIDE=[["","👀","Everyone can see it"],["hint","✨","Surprise, with a hint"],["none","🤐","Surprise, no hint"]];
const SN_HINT_TITLE="A surprise", SN_HINT_EMOJI="✨";
const SN_FILTERS=[["all","All"],["todo","Not scheduled yet"],["sched","Scheduled"],["done","Done"],["skip","🌙 Not this year"]];
const SN_MOM={id:"mom",name:"Mom",color:"#b5394a"}, SN_DAD={id:"dad",name:"Dad",color:"#1d4ed8"}, SN_FAM={id:"family",name:"Everyone",color:"#2B7A78"};
const SN_MEALS=[["d","🍽","Dinner"],["b","🌅","Breakfast"],["l","☀️","Lunch"],["s","🍎","Snack"]];   // SEASONFOOD: the Kitchen's own slots
const SN_MODES=[["one","One day"],["week","Every week"],["pick","Pick days"]], SN_DOWL=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function today(){return (typeof _todayStr==="function")?_todayStr():new Date().toISOString().slice(0,10);}
function dry(){return typeof _dryRun==="function"&&_dryRun();}
function live(){return typeof db!=="undefined"&&!!db&&!dry();}
function toast(m){if(typeof gwShowToast==="function")gwShowToast(m);}
function rid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function slug(t){return String(t||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"season";}
function isIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||""));}
function dOf(iso){const p=String(iso).split("-");return new Date(Date.UTC(+p[0],+p[1]-1,+p[2],12));}
function addDays(iso,n){const d=dOf(iso);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function daysTo(a,b){return Math.round((dOf(b)-dOf(a))/864e5);}
function fmtDay(iso){if(!isIso(iso))return "";const d=dOf(iso);return DOW[d.getUTCDay()]+" "+MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function fmtShort(iso){if(!isIso(iso))return "";const d=dOf(iso);return MON[d.getUTCMonth()]+" "+d.getUTCDate();}
function mins(t){const m=/^\s*(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?\s*$/i.exec(String(t||""));if(!m)return 9999;let h=+m[1]%12;if(m[3]&&m[3].toLowerCase()==="p")h+=12;else if(!m[3])h=+m[1];return h*60+(+m[2]||0);}
function byTime(a,b){return mins(a.time)-mins(b.time)||String(a.time).localeCompare(String(b.time));}
function keys(o){return (o&&typeof o==="object")?Object.keys(o).filter(k=>o[k]):[];}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}

// ── the one door for writes ──────────────────────────────────────────────────
// up = {"full/path": value | null}. Mirrors it locally, then ONE multi-path update. Any path outside this feature's own two nodes
// and the calendar's family events is refused — nothing here can reach the school schedule.
// Slice 2 adds two: seasons/extra/<sid> (whole-season lines) and ONE kind of record on Mom's own to-do list — momday/<day>/todos/sn<id>.
// SEASONJOBS step A adds ONE more: the same kind of sn-record on Dad's own to-do list — dadday/<day>/todos/sn<id>.
// Step B adds a kid's job record: seasonJobs/<kid>/<todoId> (the bank is reached only through the app's own bankDirect).
const SN_OK=/^(seasons\/(list|ideas|extra)\/[^\/]+|seasonSecret\/[^\/]+\/[^\/]+|calendar\/events\/[^\/]+|(momday|dadday)\/\d{4}-\d{2}-\d{2}\/todos\/sn[^\/]+|seasonJobs\/[^\/]+\/[^\/]+)(\/|$)/;
function setIn(o,parts,v){
  for(let i=0;i<parts.length-1;i++){if(o[parts[i]]==null||typeof o[parts[i]]!=="object"){if(v==null)return;o[parts[i]]={};}o=o[parts[i]];}
  const k=parts[parts.length-1];if(v==null)delete o[k];else o[k]=clone(v);
}
function cal(){try{return (typeof calendarData!=="undefined"&&calendarData)||{};}catch(e){return {};}}
function evs(){return cal().events||{};}
function apply(up){
  const P=Object.keys(up);if(!P.length)return false;
  if(P.some(p=>!SN_OK.test(p))){try{console.warn("seasons: refused a write outside its own nodes",P);}catch(e){}return false;}
  const EV=[],was={},LK={};P.forEach(p=>{const a=p.split("/");if(a[0]==="calendar"&&a[2]&&EV.indexOf(a[2])<0){EV.push(a[2]);was[a[2]]=clone(evs()[a[2]]||null);}});   // SEASONHOLD: each event before
  P.forEach(p=>{if(up[p]===null&&SN_EVLINK.test(p)&&linkNow(p)===true)LK[p]=true;});   // …and each idea→event link this write takes off
  P.forEach(p=>{const a=p.split("/"),v=up[p];
    if(a[0]==="seasons")setIn(snData,a.slice(1),v);
    else if(a[0]==="seasonSecret")setIn(snSecret,a.slice(1),v);
    else if(a[0]==="momday"){try{if(typeof momdayData!=="undefined"&&momdayData){setIn(momdayData,a.slice(1),v);if(!dry())HA_LS.setItem("momday_data",JSON.stringify(momdayData));}}catch(e){}}
    else if(a[0]==="seasonJobs")setIn(snJobs,a.slice(1),v);
    else if(a[0]==="dadday"){try{if(typeof daddayData!=="undefined"&&daddayData){setIn(daddayData,a.slice(1),v);if(!dry())HA_LS.setItem("ha_dadday",JSON.stringify(daddayData));}}catch(e){}}
    else{const c=cal();if(!c.events)c.events={};setIn(c.events,a.slice(2),v);}});
  if(live())db.ref().update(up);
  if(P.some(p=>/^season/.test(p)))gmRemember();   // SNGEAR: what the red number may count, kept on this device
  if(live())relay(EV,was,LK);   // SEASONHOLD: only after a real write
  return true;
}
// SEASONHOLD: after a REAL write (never ?dryrun=1), every event it made, changed or removed goes to the calendar's one re-plan door.
// The door re-plans only when a held block on the built week appears, changes or goes (several within 2 s = one re-plan, one Undo).
// A HELD day taken off (✕ one · take all off · 🌙): the door's Undo brings the calendar event back — so the idea's link to it goes in
// the SAME Undo (relayWeek joins calls within 2 s into one re-plan and merges its undo list by path). Deleting the idea or switching
// it to 🤐 takes no link path off, so its Undo brings back only the event (left as it was — the hub's call 11/23).
const SN_EVLINK=/^(seasons\/ideas|seasonSecret)\/[^\/]+\/[^\/]+\/ev\/[^\/]+$/;
function linkNow(p){const a=p.split("/");let o=a[0]==="seasons"?snData:snSecret;for(let i=1;i<a.length&&o!=null;i++)o=(typeof o==="object")?o[a[i]]:undefined;return o;}
function relay(ids,was,LK){
  if(typeof evHoldRelay!=="function")return;
  ids.forEach(id=>{try{
    const now=clone(evs()[id]||null);
    if(evHoldRelay(id,was[id],now)===true&&!now&&typeof relayWeek==="function"){
      const back=Object.keys(LK||{}).filter(p=>p.slice(p.lastIndexOf("/")+1)===id).map(p=>({p,was:true}));
      if(back.length)relayWeek("calendar",{undo:back});
    }
  }catch(e){try{console.warn("seasons: re-plan door",e);}catch(x){}}});
}

// ── what's there ─────────────────────────────────────────────────────────────
function seasons(){const o=snData.list||{};return Object.keys(o).filter(id=>o[id]&&typeof o[id]==="object").map(id=>Object.assign({id},o[id]))
  .sort((a,b)=>String(a.start||"9999").localeCompare(String(b.start||"9999"))||(a.ts||0)-(b.ts||0));}
function season(sid){const o=(snData.list||{})[sid];return o?Object.assign({id:sid},o):null;}
// 🧒 KIDSDEV (2026-12-26): with "Kids use this device" on (index.html kidsDevice), this page leaves out 📜 past plans and every 🎁 line
function kidsDev(){try{return typeof kidsDevice==="function"&&kidsDevice();}catch(e){return false;}}
function shownSeasons(){return kidsDev()?seasons().filter(s=>!s.closed):seasons();}
function curSid(){
  const S=shownSeasons();if(snSid&&S.some(s=>s.id===snSid))return snSid;
  let saved=null;try{saved=HA_LS.getItem("ha_sn_sid");}catch(e){}
  if(saved&&S.some(s=>s.id===saved))return snSid=saved;
  const open=S.filter(s=>!s.closed);const pick=open[0]||S[0];return snSid=pick?pick.id:null;
}
function hideOf(it){return (it&&(it.hide==="hint"||it.hide==="none"))?it.hide:"";}
function base(sid,iid,hide){return (hide?"seasonSecret/":"seasons/ideas/")+sid+"/"+iid;}
function rawIdea(sid,iid){const s=(snSecret[sid]||{})[iid];if(s&&typeof s==="object")return s;const p=((snData.ideas||{})[sid]||{})[iid];return (p&&typeof p==="object")?p:null;}
function ideasOf(sid){
  const pub=(snData.ideas||{})[sid]||{},sec=snSecret[sid]||{},out=[];
  Object.keys(sec).forEach(id=>{if(sec[id]&&typeof sec[id]==="object")out.push(Object.assign({id,sid},sec[id],{hide:hideOf(sec[id])||"none"}));});
  Object.keys(pub).forEach(id=>{if(pub[id]&&typeof pub[id]==="object"&&!(sec[id]&&typeof sec[id]==="object"))out.push(Object.assign({id,sid},pub[id],{hide:""}));});
  return out;
}
function idea(sid,iid){return ideasOf(sid).find(it=>it.id===iid)||null;}
// When an idea is on: its calendar events that still exist (the calendar is the one truth), plus a 🤐 idea's own dates.
function whens(it){
  const E=evs(),out=[];
  keys(it.ev).forEach(id=>{const e=E[id];if(e&&isIso(e.date))out.push({k:"ev",id,d:e.date,time:e.time||""});});
  const on=it.on||{};Object.keys(on).forEach(id=>{const o=on[id];if(o&&isIso(o.d))out.push({k:"on",id,d:o.d,time:o.time||""});});
  return out.sort((a,b)=>a.d.localeCompare(b.d)||byTime(a,b));
}
// todo = not scheduled yet · sched = a day still ahead (or today) · past = its day went by, not marked · done · skip = 🌙
function state(it){if(it.skip)return "skip";if(it.did)return "done";const W=whens(it);if(!W.length)return "todo";const t=today();return W.some(w=>w.d>=t)?"sched":"past";}
function counts(sid){const c={n:0,todo:0,sched:0,past:0,done:0,skip:0};ideasOf(sid).forEach(it=>{c.n++;c[state(it)]++;});return c;}
function roster(){try{return (typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[];}catch(e){return [];}}
function people(){return roster().map(k=>({id:k.id,name:k.name,color:k.color||"#64748b",kid:true})).concat([SN_MOM,SN_DAD].map(p=>{const n=(typeof haAdult==="function")?haAdult(p.id,p.name):p.name;return n===p.name?p:Object.assign({},p,{name:n});}));}   // 🏡 HHNAMES: a household's adults by name
function who(id){return id==="family"?SN_FAM:(people().find(p=>p.id===id)||{id,name:String(id||""),color:"#64748b"});}
function starMax(s){const n=+((s||{}).stars);return n>0?Math.floor(n):SN_STARS;}
function starsUsed(sid,w,exceptIid){return ideasOf(sid).filter(it=>it.id!==exceptIid&&it.star&&it.star[w]).length;}
// Everyone's picks: for each person, how many of the ideas they want have a day (or happened). ⚠ = they have wishes and none has a
// day, or one of their ⭐ has no day. "Everyone" wishes are the family's, so they are not counted for any one person.
function picks(sid){
  const I=ideasOf(sid),has=it=>{const s=state(it);return s==="sched"||s==="past"||s==="done";};
  return people().map(p=>{const mine=I.filter(it=>it.want&&it.want[p.id]),st=I.filter(it=>it.star&&it.star[p.id]);
    const got=mine.filter(has).length,stMiss=st.filter(it=>!has(it)).length;
    return {id:p.id,name:p.name,color:p.color,n:mine.length,got,stars:st.length,stMiss,warn:(mine.length>0&&got===0)||stMiss>0};}).filter(x=>x.n>0);
}
// What the calendar already has on a day (read-only): family events, breaks, co-ops, and 🤐 surprises (they aren't on the calendar).
function evOwner(){const m={};seasons().forEach(s=>ideasOf(s.id).forEach(it=>keys(it.ev).forEach(id=>{m[id]=it;})));return m;}
function dayInfo(iso,own){
  const E=evs(),events=[],secret=[];own=own||evOwner();
  Object.keys(E).forEach(id=>{const e=E[id];if(e&&e.date===iso){const it=own[id];events.push({id,emoji:e.emoji||"🎉",title:e.title||"Event",time:e.time||"",real:(it&&hideOf(it)==="hint")?it.t:""});}});
  events.sort(byTime);
  seasons().forEach(s=>ideasOf(s.id).forEach(it=>{const on=it.on||{};Object.keys(on).forEach(k=>{if(on[k]&&on[k].d===iso)secret.push({t:it.t,time:on[k].time||""});});}));
  let breaks=[],coops=[];
  try{if(typeof calBreaksOn==="function")breaks=calBreaksOn(iso).filter(b=>b.kind!=="cleaning").map(b=>b.name);}catch(e){}
  try{if(typeof coopsOnDate==="function")coops=coopsOnDate(iso).map(c=>c.name||"Co-op");}catch(e){}
  return {iso,events,secret,breaks,coops,n:events.length+secret.length+coops.length,open:!(events.length||secret.length||coops.length)};
}
// Open days left = days from today to the season's end with nothing on them. A count, never a rule.
function openDays(s){
  if(!s||!isIso(s.end))return null;const t=today();if(s.end<t)return null;
  const from=(isIso(s.start)&&s.start>t)?s.start:t,own=evOwner();let n=0,d=from,i=0;
  while(d<=s.end&&i++<400){if(dayInfo(d,own).open)n++;d=addDays(d,1);}
  return n;
}

// ── lines: supplies and to-dos, on an idea or on the whole season (slice 2) ──
// A line = {id, sid, iid ("" = the whole season), it (its idea or null), r (the record)}.
function ideaLines(it,kind){const o=(it&&it[kind])||{};return Object.keys(o).filter(id=>o[id]&&typeof o[id]==="object").map(id=>({id,sid:it.sid,iid:it.id,it,r:o[id]}));}
function lines(sid,kind){
  const X=((snData.extra||{})[sid]||{})[kind]||{};
  let out=Object.keys(X).filter(id=>X[id]&&typeof X[id]==="object").map(id=>({id,sid,iid:"",it:null,r:X[id]}));
  ideasOf(sid).forEach(it=>{out=out.concat(ideaLines(it,kind));});
  return out;
}
function line(sid,iid,kind,lid){return lines(sid,kind).find(L=>L.id===lid&&L.iid===(iid||""))||null;}
function lineBase(L,kind){return (L.iid?base(L.sid,L.iid,hideOf(L.it)):"seasons/extra/"+L.sid)+"/"+kind+"/"+L.id;}
function parked(L){return !!(L.it&&L.it.skip);}   // 🌙 not this year: its lines rest too
function ideaDay(it){if(!it)return "";const W=whens(it),t=today(),up=W.filter(w=>w.d>=t)[0];return up?up.d:(W.length?W[W.length-1].d:"");}
// SEASONREPEAT: an idea on several days. Its to-dos count back from its FIRST day (a to-do happens once, not every night — and one
// that was missed stays "late" instead of hopping to the next night). With one day, first day = its day, exactly as before.
function firstDay(it){const W=it?whens(it):[];return W.length?W[0].d:"";}
function nightsOf(it){const m={};whens(it).forEach(w=>{m[w.d]=true;});return m;}   // the days it is already on
function weekDates(from,dow,n){let d=from,i=0;while(dOf(d).getUTCDay()!==dow&&i++<7)d=addDays(d,1);const out=[];for(let k=0;k<n;k++)out.push(addDays(d,7*k));return out;}
// ✅ a to-do's day: its own date, or N days before the idea's day — worked out now, so it moves when the idea moves
function tdDue(L){const r=L.r;if(isIso(r.due))return r.due;if(L.it&&r.before!=null&&+r.before>=0){const d=firstDay(L.it);return d?addDays(d,-Math.floor(+r.before)):"";}return "";}
function mdTodos(iso){try{return ((typeof momdayData!=="undefined"&&momdayData&&momdayData[iso])||{}).todos||{};}catch(e){return {};}}
function tdCopy(L){return isIso(L.r.list)?(mdTodos(L.r.list)["sn"+L.id]||null):null;}   // its copy on Mom's own list, if she made one and it's still there
function tdDone(L){const c=tdCopy(L),d=dadCopy(L),j=kidCopy(L);return !!(L.r.done||(c&&c.done)||(d&&d.done)||(j&&j.done));}
// ── 👨 a to-do for Dad on his own list (SEASONJOBS step A) ──
const SN_AHEAD_MAX=30;
function ddTodos(iso){try{return ((typeof daddayData!=="undefined"&&daddayData&&daddayData[iso])||{}).todos||{};}catch(e){return {};}}
function dadCopy(L){return isIso(L.r.dadOn)?(ddTodos(L.r.dadOn)["sn"+L.id]||null):null;}   // its copy on Dad's list, if it's still there
function ahead(r){const n=Math.floor(+r.ahead);return n>0?Math.min(n,SN_AHEAD_MAX):0;}
function showDay(L){const d=tdDue(L);return d?addDays(d,-ahead(L.r)):"";}   // her answer 1: its due day, or "ahead" days before it
// Why a to-do is NOT on Dad's list ("" = it should be). The one rule the sync and Mom's row both use.
function dadWhy(L){return (L.r.who||"mom")!=="dad"?"who":outWhy(L);}
function kidWhy(L){return (kidPageOk()&&isKidId(L.r.who))?outWhy(L):"who";}   // SEASONJOBS step B: the same rule for a kid's jobs
function outWhy(L){
  const s=season(L.sid);if(!s||s.closed)return "closed";
  if(L.it&&hideOf(L.it))return "secret";
  if(L.it&&(L.it.skip||L.it.did))return "rest";
  if(tdDone(L))return "done";
  return showDay(L)?"":"noday";
}
// ── 🧒 a to-do for a kid → their own jobs (SEASONJOBS step B) ──
const SN_STARS_MAX=50;
function isKidId(w){return !!w&&roster().some(k=>k.id===w);}
// KIDPAGE guard: kids' jobs need the page's kids' side (index.html SEASONKID block + seasonkid.js). skJobsN is that block's job
// counter, so it is there only where a kid can see and tick a job. An older page without it: a kid's to-do is a plain to-do with
// their name — no seasonJobs read or write, no job chips, no ⭐, no pay, no 🧒 Open it to the kids. Old kids/jobFor/stars just sit.
function kidPageOk(){return typeof skJobsN==="function";}
function kidCopy(L){const k=L.r.jobFor;return (k&&typeof k==="string"&&kidPageOk())?(((snJobs[k]||{})[L.id])||null):null;}   // its job record, where it was sent
function jobStars(r){const n=Math.floor(+((r||{}).stars));return n>0?Math.min(n,SN_STARS_MAX):0;}
function jobRec(L){const it=L.it,s=season(L.sid)||{},r={t:String(L.r.t||"").slice(0,120),for:(it?((it.emoji?it.emoji+" ":"")+(it.t||"")):((s.emoji||"🎉")+" "+(s.name||""))).trim(),show:showDay(L),due:tdDue(L),sn:L.sid+"/"+(L.iid||"-")+"/"+L.id};
  const st=jobStars(L.r);if(st)r.stars=st;return r;}
function jobLabel(t){return "🎉 "+String(t||"").slice(0,80);}
// Pay / take back ONE job's stars through the app's own bank functions (see the header). Returns the fields to write on the job.
function jobPay(k,c,on){
  const f={};if(dry())return f;
  if(on){if(c&&+c.stars>0&&!c.bid&&typeof bankDirect==="function"){let bid=null;try{bid=bankDirect(k,+c.stars,jobLabel(c.t),(typeof choreVerifyOn==="function"&&choreVerifyOn(k)))||null;}catch(e){}if(bid)f.bid=bid;}}
  else if(c&&c.bid){try{if(!(typeof cuUnpay==="function"&&cuUnpay(k,c.bid,jobLabel(c.t)))&&typeof bankDirectRemove==="function")bankDirectRemove(k,c.bid);}catch(e){}f.bid=null;}
  return f;
}
function lineOf(sn,lid){const p=String(sn||"").split("/");return p.length===3&&p[2]===lid?line(p[0],p[1]==="-"?"":p[1],"todo",lid):null;}
function dadPlan(){const want={};seasons().forEach(s=>lines(s.id,"todo").forEach(L=>{if(!dadWhy(L))want[showDay(L)+"/sn"+L.id]=L;}));return want;}
// Make Dad's list hold exactly what dadPlan says — ONE update, only the differences, never a copy he ticked.
// Mom's device only, once the planner AND the calendar have loaded ("N days before" needs the calendar), and never in a dry run.
function dadSync(){
  if(!snLoaded||!live()||!snDdFresh)return 0;   // never on a stale copy of Dad's list (a ✕'d copy could come back as a ghost; a ticked one could be removed)
  try{if(typeof momHere!=="function"||!momHere())return 0;if(typeof _kioskD==="function"&&_kioskD())return 0;}catch(e){return 0;}
  const c0=cal();if(!c0.events||typeof c0.events!=="object")return 0;
  let D={};try{D=(typeof daddayData!=="undefined"&&daddayData)||{};}catch(e){}
  const want=dadPlan(),up={};
  if(snJobsOk&&kidPageOk())kidPlanUp(up);   // SEASONJOBS step B: the kids' jobs, in the same update (never on a page with no kids' side)
  Object.keys(D).forEach(iso=>{if(!isIso(iso))return;const T=(D[iso]||{}).todos||{};
    Object.keys(T).forEach(k=>{const c=T[k];if(k.indexOf("sn")!==0||!c||typeof c!=="object"||c.src!=="season"||c.done||want[iso+"/"+k])return;
      up["dadday/"+iso+"/todos/"+k]=null;   // its to-do is gone, changed, moved, done here or no longer Dad's
      const L=lineOf(c.sn,k.slice(2));if(L&&L.r.dadOn===iso)up[lineBase(L,"todo")+"/dadOn"]=null;});});
  Object.keys(want).forEach(key=>{const L=want[key],iso=key.slice(0,10),k=key.slice(11),c=ddTodos(iso)[k],txt=mineText(L),b=lineBase(L,"todo")+"/dadOn";
    if(c&&typeof c==="object"){if(c.text!==txt)up["dadday/"+iso+"/todos/"+k+"/text"]=txt;if(L.r.dadOn!==iso)up[b]=iso;return;}
    if(L.r.dadOn===iso)return;   // it was put there and Dad ✕'d it off his own list: not sent again unless its day changes
    up["dadday/"+iso+"/todos/"+k]={text:txt,done:false,ts:Date.now(),src:"season",sn:L.sid+"/"+(L.iid||"-")+"/"+L.id};up[b]=iso;});
  if(!Object.keys(up).length)return 0;
  apply(up);return Object.keys(up).length;
}
function kidPlanUp(up){
  const want={};seasons().forEach(s=>lines(s.id,"todo").forEach(L=>{if(!kidWhy(L))want[L.r.who+"/"+L.id]=L;}));
  Object.keys(snJobs||{}).forEach(k=>{const J=snJobs[k];if(!J||typeof J!=="object")return;
    Object.keys(J).forEach(id=>{const c=J[id];if(!c||typeof c!=="object"||c.done||want[k+"/"+id])return;
      up["seasonJobs/"+k+"/"+id]=null;   // gone, changed hands, done here, a surprise now, or its season closed — a job the kid did stays
      const L=lineOf(c.sn,id);if(L&&L.r.jobFor===k)up[lineBase(L,"todo")+"/jobFor"]=null;});});
  Object.keys(want).forEach(key=>{const L=want[key],k=L.r.who,id=L.id,c=(snJobs[k]||{})[id],rec=jobRec(L),P="seasonJobs/"+k+"/"+id,b=lineBase(L,"todo")+"/jobFor";
    if(c&&typeof c==="object"){["t","for","show","due","stars","sn"].forEach(f=>{const nv=rec[f]==null?null:rec[f],ov=c[f]==null?null:c[f];if(nv!==ov)up[P+"/"+f]=nv;});if(L.r.jobFor!==k)up[b]=k;return;}
    up[P]=Object.assign(rec,{ts:Date.now()});up[b]=k;});
}
let snSyncT=null;
function syncSoon(){if(snSyncT)return;try{snSyncT=setTimeout(()=>{snSyncT=null;try{dadSync();}catch(e){}},80);}catch(e){snSyncT=null;}}
// What Mom's row says about Dad's list.
function kidNote(L){   // SEASONJOBS step B: where a kid's to-do stands with their jobs
  if(!isKidId(L.r.who))return "";
  const n=esc(who(L.r.who).name),why=kidWhy(L),c=kidCopy(L),sd=showDay(L),t=today(),chip=x=>'<span class="sn-chip dad">'+x+'</span>',st=jobStars(L.r),sc=st?chip("⭐ "+st):"";
  if(why==="secret")return '<div class="sn-secnote">🤫 Stays here. A surprise’s to-dos never go to '+n+'’s jobs.</div>';
  if(why==="done")return (c&&c.done&&!L.r.done)?chip("✓ "+n+" did it"+(c.bid?" · ⭐ "+(+c.stars||0):"")):"";
  if(why==="noday")return chip("Goes to "+n+"’s jobs once it has a day")+sc;
  if(why)return "";
  if(c&&L.r.jobFor===L.r.who)return chip(sd>t?"In "+n+"’s jobs from "+esc(fmtShort(sd)):"✓ In "+n+"’s jobs")+sc;
  return chip("Going to "+n+"’s jobs")+sc;
}
function dadNote(L){
  if((L.r.who||"mom")!=="dad")return kidNote(L);
  const why=dadWhy(L),c=dadCopy(L),sd=showDay(L),t=today(),chip=x=>'<span class="sn-chip dad">'+x+'</span>';
  if(why==="secret")return '<div class="sn-secnote">🤫 Stays here. A surprise’s to-dos never go to Dad’s list.</div>';
  if(why==="done")return (c&&c.done&&!L.r.done)?chip("✓ Dad ticked it"):"";
  if(why==="noday")return chip("Goes on Dad’s list once it has a day");
  if(why)return "";
  if(c&&L.r.dadOn===sd)return chip(sd>t?"On Dad’s list from "+esc(fmtShort(sd)):"✓ On Dad’s list");
  if(L.r.dadOn===sd)return chip("Dad took it off his list");
  return chip("Going on Dad’s list");
}
function tdState(L){   // done · late (its day went by) · due (today) · open
  if(tdDone(L))return "done";if(L.it&&L.it.did)return "open";
  const d=tdDue(L),t=today();return !d?"open":(d<t?"late":(d===t?"due":"open"));
}
// 🧺 a supply: have · list (its row is on the Shopping List) · was (it was sent and the row is gone: bought?) · need
function grItems(){try{return (typeof grData!=="undefined"&&grData&&grData.items)||{};}catch(e){return {};}}
function supState(L){const r=L.r;if(r.have||gmHave(L)/* SNGEAR: last year’s still fits, or a hand-me-down does */)return "have";if(r.gr)return grItems()[r.gr]?"list":"was";return "need";}
// 🎟 book by: "" none · booked · late · soon (within a week) · later
function bookState(it){if(!it||!isIso(it.bookBy))return "";if(it.booked)return "booked";const n=daysTo(today(),it.bookBy);return n<0?"late":(n<=SN_BOOK_DAYS?"soon":"later");}
// What a Shopping List row says it is for. 🤫 A surprise names the season only — never the idea.
function shopLabel(sid,it){const s=season(sid)||{};return ((s.emoji||"🎉")+" "+(s.name||"")).trim()+((it&&!hideOf(it)&&it.t)?" · "+it.t:"");}

// ── drawing ──────────────────────────────────────────────────────────────────
function whoChip(id,star){const p=who(id);return '<span class="sn-who" style="background:'+esc(p.color)+'">'+esc(p.name)+(star?" ⭐":"")+'</span>';}
function whenTxt(w){return fmtDay(w.d)+(w.time?" · "+esc(w.time):"");}
function hideChip(it){const h=hideOf(it);return h==="hint"?'<span class="sn-chip sec">✨ surprise, hint</span>':(h==="none"?'<span class="sn-chip sec">🤐 surprise, no hint</span>':"");}
function byChip(it){const k=roster().find(r=>r.id===it.by);return k?'<span class="sn-chip kid">💡 '+esc(k.name)+'’s idea</span>':"";}   // slice 3: a kid added it in Kids' Corner
function sizeChip(it){const z=SN_SIZES.find(x=>x[0]===it.size);return z?'<span class="sn-chip">'+z[1]+" "+z[2]+'</span>':"";}
function statusLine(it,st,W){
  if(st==="skip")return '<span class="sn-st skip">🌙 not this year</span>';
  if(st==="done")return '<span class="sn-st done">✅ did it'+(isIso(it.did)?" · "+fmtDay(it.did):"")+'</span>';
  if(st==="todo")return '<span class="sn-st todo">not scheduled yet</span>';
  const up=W.filter(w=>w.d>=today()),w=(st==="sched"?up[0]:W[W.length-1]),more=up.length-1;   // SEASONREPEAT: "+N more" = days still to come
  const tail=hideOf(it)==="none"?" · not on the calendar":(hideOf(it)==="hint"?" · calendar says ✨ "+SN_HINT_TITLE:"");
  if(st==="past")return '<span class="sn-st past">📅 was '+whenTxt(w)+' — did it happen?</span>';
  return '<span class="sn-st sched">'+(hideOf(it)==="none"?"🤐 ":"📅 ")+whenTxt(w)+(more>0?" +"+more+" more":"")+tail+'</span>';
}
function itemHTML(it){
  const st=state(it),W=whens(it),id=esc(it.id),wants=keys(it.want);
  let b="";
  if(st==="todo")b='<button class="sn-go" onclick="snSched(\''+id+'\')">📅 Schedule</button>';
  else if(st==="sched")b='<button class="sn-tool" onclick="snDid(\''+id+'\')">✓ Did it</button><button class="sn-tool" onclick="snSched(\''+id+'\',\''+esc(W.filter(w=>w.d>=today())[0].id)+'\')">↪ Move</button>'+tmBtn(it.id,W.filter(w=>w.d>=today())[0].id);   // SEASONTIME: ⏰ Time for the next day ahead
  if(st==="sched")b+=ptAsk(it);   // PARTYDISH
  else if(st==="past")b='<button class="sn-go" onclick="snDid(\''+id+'\')">✓ Yes</button><button class="sn-tool" onclick="snSched(\''+id+'\',\''+esc(W[W.length-1].id)+'\')">↪ Move</button><button class="sn-tool" onclick="snSkip(\''+id+'\')">🌙</button>';
  else if(st==="skip")b='<button class="sn-tool" onclick="snUnskip(\''+id+'\')">↩ Bring back</button>';
  return '<div class="sn-item'+(st==="skip"||st==="done"?" dim":"")+'"><button class="sn-ib" onclick="snOpenIdea(\''+id+'\')">'
    +'<div class="sn-it">'+esc(it.emoji||"")+(it.emoji?" ":"")+'<b>'+esc(it.t||"(no name)")+'</b> '+hideChip(it)+sizeChip(it)+byChip(it)+'</div>'
    +'<div class="sn-im">'+wants.map(w=>whoChip(w,it.star&&it.star[w])).join("")+statusLine(it,st,W)+(st==="skip"?"":extraChips(it)+gtChip(it))+'</div>'
    +(it.note?'<div class="sn-note">'+esc(it.note)+'</div>':"")+'</button>'+(b?'<div class="sn-ia">'+b+'</div>':"")+'</div>';
}
function bookChip(it){const b=bookState(it);return !b?"":(b==="booked"?'<span class="sn-chip">🎟 booked</span>':'<span class="sn-chip'+(b==="later"?"":" warn")+'">🎟 book by '+fmtShort(it.bookBy)+(b==="late"?" — late":"")+'</span>');}
function extraChips(it){   // on an idea's row: what it still needs
  const S=ideaLines(it,"sup").filter(L=>{const x=supState(L);return x==="need"||x==="was";}).length,T=ideaLines(it,"todo").filter(L=>!tdDone(L)),late=T.some(L=>{const x=tdState(L);return x==="late"||x==="due";});
  const F=ideaLines(it,"food").length;   // SEASONFOOD: only when it has food — an idea with none looks as before
  const E=eatTxt(it);   // BIGMEAL: an idea with an eat time is a big meal — a chip; one with none looks as before
  return (S?'<span class="sn-chip">🧺 '+S+' to get</span>':"")+(F?'<span class="sn-chip">🍿 '+F+' food</span>':"")+(E?'<span class="sn-chip">⏱ eat '+E+'</span>':"")+(T.length?'<span class="sn-chip'+(late?" warn":"")+'">✅ '+T.length+' to do</span>':"")+bookChip(it)+ptChip(it);
}
// PARTYDISH (her ask 2026-12-26): the dish this idea's next day takes. All of it is index.html's PARTYDISH + party.js; the record is on
// the day's calendar event, so a 🤐 (no event) has none. An old index.html without it → nothing drawn.
function ptIds(it){return keys(it.ev);}
function ptChip(it){const x=typeof ptdIdeaDish==="function"?ptdIdeaDish(ptIds(it)):"";return x?'<span class="sn-chip">taking '+esc(x)+'</span>':"";}
function ptAsk(it){const id=typeof ptdIdeaAsk==="function"?ptdIdeaAsk(ptIds(it)):"";return id?'<button class="sn-tool" onclick="ptdOpen(\''+esc(id)+'\')">🥧 Take anything?</button>':"";}   // on a get-together's row until it's answered
function ptBox(it){
  if(typeof ptdIdea!=="function")return "";const id=ptdIdea(ptIds(it));if(!id||it.skip||it.did)return "";
  const x=ptdIdeaDish(ptIds(it)),no=((evs()[id]||{}).take||{}).a==="no";
  return '<div class="sn-lab">🥧 Taking food?</div>'+(x?'<div class="sn-sub">'+esc(x)+'</div>':(no?'<div class="sn-sub">Not taking anything.</div>':""))
    +'<div class="sn-acts"><button class="sn-tool" onclick="ptdOpen(\''+esc(id)+'\')">'+(x?"See it or change it":"Pick a dish to take")+'</button></div>';
}
window.snPartyRepaint=function(){if(onPage()&&snLoaded)draw();};
// One supply line: ☐ have it · its name (tap to change) · 🛒 To the list. The "already on the list / in the pantry" say-so comes first.
function supRow(L){
  const st=supState(L),a="'"+esc(L.sid)+"','"+esc(L.iid)+"','"+esc(L.id)+"'",ask=(snAsk&&snAsk.key===L.sid+"/"+L.iid+"/"+L.id)?snAsk:null;
  let h='<div class="sn-ln'+(st==="have"?" dim":"")+'"><button class="sn-tick'+(st==="have"?" on":"")+'" onclick="snSupHave('+a+')">'+(st==="have"?"☑":"☐")+'</button>'
    +'<button class="sn-lt" onclick="snLine(\'sup\',\''+esc(L.iid)+'\',\''+esc(L.id)+'\')">'+esc(L.r.name)+(+L.r.qty>0?' <b>× '+(+L.r.qty)+'</b>':"")
    +'<small>'+[(st==="have"&&!gmHave(L)?"have it":(st==="list"?"🛒 on the Shopping List":(st==="was"?"was on the Shopping List — got it? tick the box":""))),gmBits(L)/* SNGEAR: "" without gear */].filter(Boolean).join(" · ")+'</small></button>';
  if(st==="need"||st==="was")h+='<button class="sn-tool" onclick="snSupList('+a+')">🛒 '+(st==="was"?"Again":"To the list")+'</button>';
  h+='</div>';
  if(ask)h+='<div class="sn-ask"><span>'+(ask.why==="on"?"“"+esc(L.r.name)+"” is already on the Shopping List.":"You may already have it ("+esc(ask.txt)+").")+'</span>'
    +(ask.dup?'<button class="sn-tool" onclick="snSupSame('+a+')">✓ It’s the same one</button>':"")+(ask.why==="have"?'<button class="sn-tool" onclick="snSupHave('+a+')">☑ Have it</button>':"")
    +'<button class="sn-tool" onclick="snSupList('+a+',1)">🛒 Add anyway</button><button class="sn-tool" onclick="snAskNo()">Leave it</button></div>';
  return h;
}
function beforeTxt(n){n=Math.floor(+n);return n===0?"on its day":n+" day"+(n===1?"":"s")+" before";}
function dueTxt(L){
  const r=L.r,d=tdDue(L),rel=!!(L.it&&r.before!=null&&!isIso(r.due));
  if(!d)return rel?beforeTxt(r.before)+" — no day yet":"";
  const n=daysTo(today(),d);return (n===0?"today":(n===1?"tomorrow":fmtDay(d)))+(rel?" ("+beforeTxt(r.before)+")":"");
}
// One to-do line: ☐ done · its words (tap to change) · who · when · → My list today
function todoRow(L,showFor){
  const st=tdState(L),a="'"+esc(L.sid)+"','"+esc(L.iid)+"','"+esc(L.id)+"'",w=who(L.r.who||"mom"),due=dueTxt(L),s=season(L.sid)||{};
  const bits=[esc(w.name)];if(due)bits.push((st==="late"?"overdue · ":"")+esc(due));
  if(showFor)bits.push(L.it?esc((L.it.emoji?L.it.emoji+" ":"")+(L.it.t||""))+(hideOf(L.it)?" 🤫":""):"all of "+esc(s.name||""));
  const dn=dadNote(L),toDad=dn&&!(L.it&&hideOf(L.it));   // SEASONJOBS: a Dad to-do goes on HIS list by itself — no "→ My list today"
  let h='<div class="sn-ln'+(st==="done"?" dim":"")+(st==="late"?" late":"")+(dn&&!toDad?" wrap":"")+'"><button class="sn-tick'+(st==="done"?" on":"")+'" onclick="snTodoTick('+a+')">'+(st==="done"?"☑":"☐")+'</button>'
    +'<button class="sn-lt" onclick="snLine(\'todo\',\''+esc(L.iid)+'\',\''+esc(L.id)+'\')">'+esc(L.r.t)+'<small>'+bits.join(" · ")+'</small></button>';
  if(st!=="done"&&!toDad)h+=tdCopy(L)?'<span class="sn-chip">✓ on your list</span>':'<button class="sn-tool" onclick="snTodoMine('+a+')">→ My list today</button>';
  return h+dn+'</div>';
}
function supSort(A){return A.slice().sort((a,b)=>(supState(a)==="have")-(supState(b)==="have"));}
function todoSort(A){const rank={late:0,due:1,open:2,done:3};return A.map(L=>({L,st:tdState(L),d:tdDue(L)})).sort((a,b)=>rank[a.st]-rank[b.st]||String(a.d||"9999").localeCompare(String(b.d||"9999")));}
function sendAllBtn(sid,iid,A){const n=A.filter(L=>supState(L)==="need"&&!gmTry(L)).length;return n>1?'<button class="sn-tool" onclick="snSupAll(\''+esc(sid)+'\',\''+esc(iid)+'\')">🛒 Send all '+n+'</button>':"";}
function viewsHTML(s){
  const S=lines(s.id,"sup").filter(L=>!parked(L)),T=lines(s.id,"todo").filter(L=>!parked(L));
  const need=S.filter(L=>{const x=supState(L);return x==="need"||x==="was";}).length,open=T.filter(L=>!tdDone(L)).length,late=T.filter(L=>tdState(L)==="late").length;
  const nf=lines(s.id,"food").filter(L=>!parked(L)).length;
  const V=[["ideas","💡 Ideas",""],["sup","🧺 Supplies",need?need+" to get":""],["food","🍿 Food",nf?nf+"":""],["todo","✅ To-dos",open?open+" open"+(late?" · "+late+" overdue":""):""]].concat(isOut(s)?[["cost","💵 Cost",outTab(s)]]:[]);if(snView==="cost"&&!isOut(s))snView="ideas";   // OUTING: an outing's 💵 Cost
  if(isVisit(s))V.push(["guests","👪 Guests",gsTab(s)]);else if(snView==="guests")snView="ideas";   // GUESTSTAY: a visit's 👪 Guests
  crTab(s,V);   // CROWD: a plan with a start and an end date gets 🍽 Menu
  return '<div class="sn-views">'+V.map(v=>'<button class="sn-v'+(snView===v[0]||(v[0]==="sup"&&snView==="try"/* SNGEAR */)?" on":"")+(v[0]==="todo"&&late?" late":"")+'" onclick="snViewSet(\''+v[0]+'\')">'+v[1]+(v[2]?'<small>'+v[2]+'</small>':"")+'</button>').join("")+'</div>';
}
// 🧺 Supplies: each idea's lines, soonest day first, then "Not scheduled yet", then the ones for the whole season.
function supViewHTML(s){
  const all=lines(s.id,"sup").filter(L=>!parked(L)),own=all.filter(L=>!L.iid),by={};
  all.filter(L=>L.iid).forEach(L=>{(by[L.iid]=by[L.iid]||{it:L.it,L:[]}).L.push(L);});
  const G=Object.keys(by).map(k=>Object.assign(by[k],{day:ideaDay(by[k].it)})).sort((a,b)=>String(a.day||"9999").localeCompare(String(b.day||"9999"))||(a.it.ts||0)-(b.it.ts||0));
  let h='<div class="sn-sub">What each idea needs. <b>🛒 To the list</b> puts one line on the Shopping List. Nothing goes there by itself.</div>'+gmTryBtn(s)/* SNGEAR */,none=false;
  G.forEach(g=>{
    if(!g.day&&!none){none=true;h+='<div class="sn-gh2">Not scheduled yet</div>';}
    h+='<div class="sn-grp"><div class="sn-gh"><button class="sn-gt" onclick="snOpenIdea(\''+esc(g.it.id)+'\')">'+(g.day?"For "+fmtDay(g.day)+" — ":"")+esc(g.it.emoji||"")+' <b>'+esc(g.it.t||"")+'</b> '+hideChip(g.it)+'</button>'
      +sendAllBtn(s.id,g.it.id,g.L)+'</div>'+supSort(g.L).map(supRow).join("")+'</div>';
  });
  h+='<div class="sn-gh2">For all of '+esc(s.name||"it")+'</div><div class="sn-grp">'+(own.length?'<div class="sn-gh"><span class="sn-gt"></span>'+sendAllBtn(s.id,"",own)+'</div>':"")
    +supSort(own).map(supRow).join("")+'<div class="sn-acts"><button class="sn-tool" onclick="snLine(\'sup\',\'\',\'\')">＋ Add supplies</button>'+(!s.closed&&!(typeof isOut==="function"&&isOut(s))&&typeof bagSeasonNew==="function"?bagSeasonNew(s.name):"")/* 🎒 BAGEDIT */+'</div></div>';
  if(!G.length)h+='<div class="sn-empty">To add what one idea needs, open the idea in 💡 Ideas.</div>';
  return h;
}
// ✅ To-dos: overdue on top, then soonest first, then the ones with no day yet, then done.
function todoViewHTML(s){
  const A=todoSort(lines(s.id,"todo").filter(L=>!parked(L))),name={late:"Overdue",due:"Today",soon:"Coming up",none:"No day yet",done:"Done"};
  let h='<div class="sn-acts" style="margin:0 0 4px"><button class="sn-go" onclick="snLine(\'todo\',\'\',\'\')">＋ Add a to-do</button></div>'
    +'<div class="sn-sub">This adds one for all of '+esc(s.name||"it")+'. For one idea, open the idea in 💡 Ideas.</div>',last="";
  if(!A.length)return h+'<div class="sn-empty">No to-dos yet.</div>';
  A.forEach(x=>{const g=x.st==="open"?(x.d?"soon":"none"):x.st;
    if(g!==last){h+=(last?'</div>':"")+'<div class="sn-gh2'+(g==="late"?" late":"")+'">'+name[g]+'</div><div class="sn-grp">';last=g;}
    h+=todoRow(x.L,true);});
  return h+'</div>';
}
function order(I){   // needs a tap first → not scheduled (most ⭐ first) → scheduled, soonest first → done → 🌙
  const rank={past:0,todo:1,sched:2,done:3,skip:4},t=today();
  return I.map(it=>{const st=state(it),W=whens(it),up=W.filter(w=>w.d>=t)[0];return {it,st,key:up?up.d:(W[0]?W[0].d:""),stars:keys(it.star).length};})
    .sort((a,b)=>rank[a.st]-rank[b.st]||(a.st==="todo"?b.stars-a.stars:0)||String(a.key).localeCompare(String(b.key))||(a.it.ts||0)-(b.it.ts||0)).map(x=>x.it);
}
function datesLine(s){
  const t=today();let h="";
  if(isIso(s.start)||isIso(s.end))h=(isIso(s.start)?fmtShort(s.start):"")+(isIso(s.start)&&isIso(s.end)?" – ":"")+(isIso(s.end)?(isIso(s.start)?"":"until ")+fmtShort(s.end):"");
  let c="";
  if(isIso(s.start)&&s.start>t){const n=daysTo(t,s.start);c="starts in "+n+" day"+(n===1?"":"s");}
  else if(isIso(s.end)){const n=daysTo(t,s.end);c=n<0?"ended":(n===0?"last day":n+" day"+(n===1?"":"s")+" left");}
  return h+(h&&c?" · ":"")+c;
}
function headHTML(s){
  const c=counts(s.id),P=picks(s.id),od=openDays(s),sched=c.sched+c.past;
  let h='<div class="sn-card"><div class="sn-hd"><div class="sn-hdt"><span>'+esc(s.emoji||"🎉")+" "+esc(s.name)+'</span><span class="sn-days">'+esc(datesLine(s))+'</span></div>'
    +'<button class="sn-tool sn-hdb" onclick="snEditSeason()">✏️</button></div><div class="sn-bd">';
  if(!c.n)h+='<div class="sn-line">Nothing on the list yet. Add what everyone wants to do, then tap 📅 Schedule on each one.</div>';
  else{
    h+='<div class="sn-line"><b>'+c.n+'</b> idea'+(c.n===1?"":"s")+' · <b style="color:#0f766e">'+sched+'</b> scheduled · <b style="color:#b45309">'+c.todo+'</b> not yet · <b>'+c.done+'</b> done'+(c.skip?' · '+c.skip+' 🌙':"")+'</div>';
    if(od!=null)h+='<div class="sn-line">'+od+' open day'+(od===1?"":"s")+' left'+(isIso(s.end)?' before '+fmtShort(s.end):"")+(c.todo?' · '+c.todo+' idea'+(c.todo===1?"":"s")+' still waiting for a day':"")+'</div>';
    if(c.past)h+='<div class="sn-line" style="color:#b45309">'+c.past+' went by — did '+(c.past===1?"it":"they")+' happen?</div>';
    if(P.length)h+='<div class="sn-picks"><span class="sn-pl">Everyone’s picks</span>'+P.map(x=>'<span class="sn-pick'+(x.warn?" warn":"")+'"><i style="background:'+esc(x.color)+'"></i>'+esc(x.name)+' '+x.got+' of '+x.n+(x.stars?' ⭐'+(x.stMiss?"":"✓"):"")+(x.warn?" ⚠":"")+'</span>').join("")+'</div>';
  }
  h+=gtHead(s);   // SNGIFTS
  h+=outHead(s);if(isOut(s))return h+'</div></div>';   // OUTING: an outing draws its own kids line (outHead)
  if(!s.closed&&kidPageOk()&&roster().length/* 🧹 HHDEADENDS D12 ("Yes, fix them" 2026-11-30): no kids to open it to */)h+='<div class="sn-kids'+(s.kids?" on":"")+'"><span>'+(s.kids?"🧒 <b>Open to the kids.</b> They see it in Kids’ Corner ▸ ✨ Our plans, add ideas, ✋ and ⭐. Surprises never show there.":"🧒 Only you see this list.")+'</span>'
    +'<button class="sn-tool" onclick="snKids()">'+(s.kids?"Close it to the kids":"Open it to the kids")+'</button></div>';
  if(!s.closed&&typeof bagSeasonHTML==="function")h+=bagSeasonHTML(s.name);   // 🎒 BAGEDIT (index.html): the bags that go with this plan, a tap from each one's list; "" when there are none
  {const c=clCard(s);h+=c;if(!c||!window.coEnds({sid:s.id}))h+=cpHead(s);}   // SNCLOSE: 🏁 Wrap it up, once it's over · SNCOPY: 🔁 Copy to next year
  return h+'</div></div>';
}
function addHTML(){
  const P=people().concat([SN_FAM]);
  return '<div class="sn-add"><div class="sn-addrow"><input id="sn-new" placeholder="Add an idea…" maxlength="80" onkeydown="if(event.key===\'Enter\')snQuickAdd()"><button class="sn-go" onclick="snQuickAdd()">＋ Add</button></div>'
    +'<div class="sn-forrow"><span class="sn-pl">Who wants it</span>'+P.map(p=>'<button class="sn-pchip'+(snFor[p.id]?" on":"")+'" style="--c:'+esc(p.color)+'" onclick="snForToggle(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")+'</div>'+clNext()/* SNCLOSE: 🌱 or keep it for next year */+'</div>';
}
function listHTML(s){
  const all=order(ideasOf(s.id)),f=snFilter;
  const I=all.filter(it=>{const st=state(it);return f==="all"||(f==="sched"?(st==="sched"||st==="past"):st===f);});
  const c=counts(s.id),n={all:c.n,todo:c.todo,sched:c.sched+c.past,done:c.done,skip:c.skip};
  let h='<div class="sn-filters">'+SN_FILTERS.filter(x=>x[0]!=="skip"||c.skip||f==="skip").map(x=>'<button class="sn-f'+(f===x[0]?" on":"")+'" onclick="snFilterSet(\''+x[0]+'\')">'+x[1]+' '+n[x[0]]+'</button>').join("")+'</div>';
  if(!I.length)return h+(all.length?'<div class="sn-empty">Nothing here.</div>':"");
  return h+I.map(itemHTML).join("");
}
function barHTML(S,sid){
  const open=S.filter(s=>!s.closed),past=S.filter(s=>s.closed);
  let h='<div class="sn-occs">'+open.map(s=>'<button class="sn-occ'+(s.id===sid?" on":"")+'" onclick="snPick(\''+esc(s.id)+'\')">'+esc(s.emoji||"🎉")+" "+esc(s.name)+'</button>').join("")
    +'<button class="sn-occ" onclick="snNewSeason()">＋ New</button>'+(past.length?'<button class="sn-occ" onclick="snPastToggle()">📜 Past '+past.length+'</button>':"")+'</div>';
  if(past.length&&(snPast||past.some(s=>s.id===sid)))h+='<div class="sn-occs">'+past.map(s=>'<button class="sn-occ'+(s.id===sid?" on":"")+'" onclick="snPick(\''+esc(s.id)+'\')">📜 '+esc(s.name)+'</button>').join("")+'</div>';
  return h;
}
function startHTML(){
  return '<div class="sn-card sn-start"><div class="sn-h2">A bucket list that gets onto the calendar</div>'
    +'<div class="sn-sub">Make one for a season or an event. Add what everyone wants to do. Then tap 📅 Schedule on an idea to put it on the family calendar.</div>'
    +'<div class="sn-kinds">'+SN_KINDS.map(k=>'<button class="sn-kind" onclick="snNewSeason(\''+k[0]+'\')">'+k[1]+'<span>'+k[2]+'</span></button>').join("")+'</div></div>';
}
function draw(){
  if(!snRoot)return;
  if(snLoaded)syncSoon();
  let h=snAh+'<div class="sn-wrap" id="sn-page"><div class="sn-title">🎉 Seasons &amp; Events</div>';
  if(!snLoaded)h+='<div class="sn-empty" style="padding:30px">Opening…</div>';
  else{
    const S=shownSeasons(),sid=curSid(),s=sid?season(sid):null;
    if(!S.length)h+=startHTML();
    else{h+=barHTML(S,sid);if(s)h+=headHTML(s)+viewsHTML(s)+(snView==="cost"?costViewHTML(s)/* OUTING */:snView==="sup"?supViewHTML(s):snView==="guests"?gsViewHTML(s)/* GUESTSTAY */:snView==="food"?foodViewHTML(s):snView==="try"?gmTryView(s)/* SNGEAR */:(snView==="todo"?todoViewHTML(s):snView==="crowd"?crowdViewHTML(s)/* CROWD */:(s.closed?clNextBox()/* SNCLOSE */:addHTML())+listHTML(s)));}
  }
  snRoot.innerHTML=h+'</div>'+sheetHTML();
  if(snFocus){snFocus=false;try{const e=document.getElementById("sn-new");if(e&&e.focus)e.focus();}catch(e){}}
}

// ── the pop-ups ──────────────────────────────────────────────────────────────
function field(k,label,ph,type,cls){const f=snEdit.form;return '<label class="sn-fl'+(cls?" "+cls:"")+'"><span>'+label+'</span><input'+(type?' type="'+type+'"':"")+' value="'+esc(f[k])+'" placeholder="'+esc(ph||"")+'" oninput="snSet(\''+k+'\',this.value)"></label>';}
function seasonSheet(){
  const f=snEdit.form,isNew=!snEdit.id;
  let h='<div class="sn-h2">'+(isNew?"New season or event":"✏️ "+esc(f.name||""))+'</div>';
  if(isNew)h+='<div class="sn-chips">'+SN_KINDS.map(k=>'<button class="sn-f'+(f.kind===k[0]?" on":"")+'" onclick="snKind(\''+k[0]+'\')">'+k[1]+" "+k[2]+'</button>').join("")+'</div>';
  h+='<div class="sn-form">'+field("name","Name","Christmas, Summer bucket list, Our trip…","","wide")+field("emoji","Picture","🎉")+field("start","Starts (optional)","","date")+field("end","Ends (optional)","","date")+'</div>';
  if(!isNew)h+='<label class="sn-check"><input type="checkbox"'+(f.closed?" checked":"")+' onchange="snSet(\'closed\',this.checked)"> Done — move it to 📜 Past</label>'+gtBox(snEdit.id,"");   // SNGIFTS
  h+='<div class="sn-acts"><button class="sn-tool sn-save" onclick="snSave()">Save</button><button class="sn-tool" onclick="snCancel()">Cancel</button>';
  if(!isNew&&!ideasOf(snEdit.id).length)h+='<button class="sn-tool sn-del" onclick="snDelSeason()">'+(snEdit.ask?"Tap again to delete":"Delete")+'</button>';
  return h+'</div>'+(snEdit.msg?'<div class="sn-msg">'+esc(snEdit.msg)+'</div>':"");
}
function ideaSheet(){
  const f=snEdit.form,sid=snEdit.sid,it=idea(sid,snEdit.id),s=season(sid),max=starMax(s);
  const P=people().concat([SN_FAM]);
  let h='<div class="sn-h2">'+esc(f.emoji||"")+" "+esc(f.t||"Idea")+'</div>'+(it&&byChip(it)?'<div class="sn-sub">'+byChip(it)+' — added in Kids’ Corner.</div>':"")+'<div class="sn-form">'+field("t","What","Gingerbread houses","","wide")+field("emoji","Picture","🎄")+'</div>';
  h+='<div class="sn-lab">Who wants it <small>— tap a name, then ☆ for the ones that matter most ('+max+' ⭐ each)</small></div><div class="sn-chips">'
    +P.map(p=>{const on=!!f.want[p.id],st=!!f.star[p.id];
      return '<span class="sn-wp"><button class="sn-pchip'+(on?" on":"")+'" style="--c:'+esc(p.color)+'" onclick="snWant(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>'
        +(on&&p.id!=="family"?'<button class="sn-star'+(st?" on":"")+'" onclick="snStar(\''+esc(p.id)+'\')">'+(st?"⭐":"☆")+'</button>':"")+'</span>';}).join("")+'</div>';
  h+='<div class="sn-lab">How big <small>— optional</small></div><div class="sn-chips">'+SN_SIZES.map(z=>'<button class="sn-f'+(f.size===z[0]?" on":"")+'" onclick="snSize(\''+z[0]+'\')">'+z[1]+" "+z[2]+'</button>').join("")+'</div>';
  h+='<div class="sn-lab">🤫 Surprise</div><div class="sn-chips">'+SN_HIDE.map(x=>'<button class="sn-f'+(f.hide===x[0]?" on":"")+'" onclick="snHide(\''+x[0]+'\')">'+x[1]+" "+x[2]+'</button>').join("")+'</div>'
    +'<div class="sn-sub">'+(f.hide==="hint"?"The family calendar will only say “✨ "+SN_HINT_TITLE+"” on its day. The real words stay here, with you."
      :(f.hide==="none"?"Nothing goes on the family calendar. Only you see its day, here.":"When it has a day, the whole family sees it on the calendar."))+'</div>';
  h+='<label class="sn-fl wide"><span>Note</span><textarea rows="2" oninput="snSet(\'note\',this.value)" placeholder="Anything to remember">'+esc(f.note)+'</textarea></label>';
  if(it){
    const st=state(it),W=whens(it),id=esc(it.id);
    h+='<div class="sn-lab">When</div>';
    if(!W.length)h+='<div class="sn-sub">'+(st==="skip"?"🌙 Not this year.":"Not scheduled yet.")+'</div>';
    W.forEach(w=>{h+='<div class="sn-when"><span>'+(w.k==="on"?"🤐 ":"📅 ")+whenTxt(w)+'</span><button class="sn-tool" onclick="snSched(\''+id+'\',\''+esc(w.id)+'\')">↪ Move</button>'+tmBtn(it.id,w.id)/* SEASONTIME */+'<button class="sn-tool" onclick="snUnsched(\''+id+'\',\''+esc(w.id)+'\')">✕ Take off</button></div>';});
    if(W.length>1)h+='<div class="sn-acts"><button class="sn-tool sn-del" onclick="snUnschedAll(\''+id+'\')">'+(snEdit.askOff?"Tap again to take all "+W.length+" off":"✕ Take all "+W.length+" days off")+'</button></div>';   // SEASONREPEAT
    h+='<div class="sn-acts">'+(st==="skip"?"":'<button class="sn-go" onclick="snSched(\''+id+'\')">'+(W.length?"＋ Another day":"📅 Schedule")+'</button>')
      +(st==="done"?'<button class="sn-tool" onclick="snUndid(\''+id+'\')">↩ Not done after all</button>':(st==="skip"?"":'<button class="sn-tool" onclick="snDid(\''+id+'\')">✓ We did it</button>'))
      +(st==="skip"?'<button class="sn-tool" onclick="snUnskip(\''+id+'\')">↩ Bring it back</button>':(st==="done"?"":'<button class="sn-tool" onclick="snSkip(\''+id+'\')">🌙 Not this year</button>'))+'</div>';
    h+=ptBox(it);   // PARTYDISH
    // slice 2: 🎟 book by · 🧺 supplies · ✅ to-dos
    const SU=supSort(ideaLines(it,"sup")),TD=todoSort(ideaLines(it,"todo")).map(x=>x.L);
    h+='<div class="sn-lab">🎟 Book by <small>— tickets, a table, a sitter (optional)</small></div><div class="sn-form">'+field("bookBy","Book it by","","date")
      +'<label class="sn-check"><input type="checkbox"'+(f.booked?" checked":"")+' onchange="snSet(\'booked\',this.checked)"> Booked</label></div>';
    h+='<div class="sn-lab">🧺 Supplies</div>'+(hideOf(it)&&SU.length?'<div class="sn-sub">🤫 On the Shopping List these say only “'+esc(shopLabel(sid,it))+'”, never this idea’s name. The thing’s own name does show there.</div>':"")
      +SU.map(supRow).join("")+'<div class="sn-acts"><button class="sn-tool" onclick="snLine(\'sup\',\''+id+'\',\'\')">＋ Add supplies</button>'+sendAllBtn(sid,it.id,SU)+'</div>';
    h+='<div class="sn-lab">🍿 Food</div>'+ideaLines(it,"food").sort(foodSort).map(L=>foodRow(L,false)).join("")+'<div class="sn-acts"><button class="sn-tool" onclick="snLine(\'food\',\''+id+'\',\'\')">＋ Add food</button><button class="sn-tool" onclick="snMeal(\''+id+'\')">⏱ Cooking timeline</button></div>';   // SEASONFOOD · BIGMEAL: the meal's own page (bigmeal.js)
    h+='<div class="sn-lab">✅ To-dos</div>'+TD.map(L=>todoRow(L,false)).join("")+'<div class="sn-acts"><button class="sn-tool" onclick="snLine(\'todo\',\''+id+'\',\'\')">＋ Add a to-do</button></div>';
    h+=gtBox(sid,it.id);   // SNGIFTS
  }
  h+='<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snSave()">Save</button><button class="sn-tool" onclick="snCancel()">Cancel</button>'
    +'<button class="sn-tool sn-del" onclick="snDelIdea()">'+(snEdit.ask?"Tap again to delete":"Delete")+'</button></div>';
  return h+(snEdit.msg?'<div class="sn-msg">'+esc(snEdit.msg)+'</div>':"");
}
function schedRange(s,more){
  const t=today(),from=(s&&isIso(s.start)&&s.start>t)?s.start:t;
  let to=(s&&isIso(s.end)&&s.end>=from)?s.end:addDays(from,41);
  if(daysTo(from,to)>91)to=addDays(from,91);
  if(more)to=addDays(to,28*more);
  return {from,to};
}
function schedSheet(){
  const e=snEdit,it=idea(e.sid,e.id);if(!it)return '<div class="sn-sub">That idea is gone.</div>';
  const s=season(e.sid),h0=hideOf(it),mv=e.move?whens(it).find(w=>w.id===e.move):null,R=schedRange(s,e.more||0),own=evOwner();
  let h='<div class="sn-h2">'+(mv?"↪ Move":"📅 Schedule")+' — '+esc(it.t)+'</div>';
  h+='<div class="sn-sub">'+(mv?"Now on "+whenTxt(mv)+". ":"")+(h0==="hint"?"✨ The family calendar will only say “"+SN_HINT_TITLE+"”."
    :(h0==="none"?"🤐 Nothing goes on the family calendar. Only you see the day, here.":((!mv&&e.mode&&e.mode!=="one")?"Each day goes on the family calendar for everyone.":"Tap a day. It goes on the family calendar for everyone.")))+'</div>';
  h+='<div class="sn-form">'+field("time",(mv||e.mode==="week")?"Time (optional)":TM_FIRST/* SEASONTIME */,"2:00 PM")+holdRows(e,h0);
  if(h0!=="none")h+='<label class="sn-fl"><span>For</span><select onchange="snSet(\'who\',this.value)"><option value="family"'+(e.form.who==="family"?" selected":"")+'>The whole family</option>'
    +roster().map(k=>'<option value="'+esc(k.id)+'"'+(e.form.who===k.id?" selected":"")+'>'+esc(k.name)+'</option>').join("")
    +[["mom","Just Mom"],["dad","Just Dad"]].map(k=>'<option value="'+k[0]+'"'+(e.form.who===k[0]?" selected":"")+'>'+k[1]+'</option>').join("")+'</select></label>';   // the calendar form's own two (CALSAVERS)
  h+='</div>';
  const mode=mv?"one":(e.mode||"one"),had=nightsOf(it),t=today(),foot='<div class="sn-acts sn-foot"><button class="sn-tool" onclick="snCancel()">Cancel</button></div>';
  // SEASONREPEAT: one day (as before) · the same weekday for some weeks · several days picked by hand. Moving is always one day.
  if(!mv)h+='<div class="sn-chips sn-modes">'+SN_MODES.map(m=>'<button class="sn-f'+(mode===m[0]?" on":"")+'" onclick="snMode(\''+m[0]+'\')">'+m[1]+'</button>').join("")+'</div>';
  if(mode==="week"){
    const f=e.form,n=f.n,D=weekDates(R.from,f.dow,n),add=D.filter(d=>!had[d]);
    h+='<div class="sn-lab">Which day</div><div class="sn-chips">'+DOW.map((x,i)=>'<button class="sn-f'+(f.dow===i?" on":"")+'" onclick="snDow('+i+')">'+x+'</button>').join("")+'</div>'
      +'<div class="sn-lab">How many weeks</div><div class="sn-chips sn-n"><button class="sn-f" onclick="snWeeks(-1)"'+(n<=SN_WEEKS_MIN?" disabled":"")+'>−</button><b>'+n+'</b><button class="sn-f" onclick="snWeeks(1)"'+(n>=SN_WEEKS_MAX?" disabled":"")+'>＋</button></div>'
      +'<div class="sn-sub">The next '+n+' '+SN_DOWL[f.dow]+'s, starting '+fmtDay(D[0])+'. Each one goes on as its own day.</div><div class="sn-daylist">'
      +D.map(d=>dayRow(d,dayInfo(d,own),had[d]?" had":"","",had[d]?"already on — skipped":(s&&isIso(s.end)&&d>s.end?"after the season ends":""))).join("")+'</div>'
      +'<div class="sn-acts"><button class="sn-go" onclick="snPutWeeks()"'+(add.length?"":" disabled")+'>📅 Put '+add.length+' on</button></div>'+foot;
    return h+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
  }
  const pick=mode==="pick",S=pick?keys(e.form.sel).filter(d=>!had[d]&&d>=t).sort():[];
  h+='<div class="sn-chips"><button class="sn-f'+(e.openOnly?"":" on")+'" onclick="snDaysOpen(false)">All days</button><button class="sn-f'+(e.openOnly?" on":"")+'" onclick="snDaysOpen(true)">Open days only</button></div>';
  if(pick)h+='<div class="sn-sub">Tap the days you want (up to '+SN_PICK_MAX+'), then add them all at once.'+(S.length?' Picked: '+S.map(fmtShort).join(", ")+'.':"")+'</div>'
    +'<div class="sn-acts"><button class="sn-go" onclick="snPutPicked()"'+(S.length?"":" disabled")+'>📅 Add '+S.length+' day'+(S.length===1?"":"s")+'</button></div>';
  h+='<div class="sn-daylist">';
  let d=R.from,i=0,shown=0;
  while(d<=R.to&&i++<200){
    const x=dayInfo(d,own),cur=mv&&mv.d===d;
    if(!e.openOnly||x.open){shown++;
      h+=!pick?dayRow(d,x,cur?" cur":"","snPickDay"):(had[d]?dayRow(d,x," had","","already on"):dayRow(d,x,e.form.sel[d]?" pick":"","snPickToggle",e.form.sel[d]?"✓ picked":""));}
    d=addDays(d,1);
  }
  if(!shown)h+='<div class="sn-empty">No open days in these dates.</div>';
  h+='</div><div class="sn-acts"><button class="sn-tool" onclick="snDaysMore()">Show 4 more weeks</button></div>'
    +'<div class="sn-form">'+field("any","Or any other day","","date")+'<div class="sn-fl"><span>&nbsp;</span><button class="sn-tool" onclick="snPickAny()">'+(pick?"Pick it":"Put it there")+'</button></div></div>'
    +foot;
  return h+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
// One day in the Schedule pop-up, with what is already on it — so she sees busy days before she adds. fn "" = not tappable.
function dayRow(d,x,cls,fn,note){
  const bits=x.events.map(v=>esc(v.emoji)+" "+esc(v.title)+(v.real?" ("+esc(v.real)+")":"")+(v.time?" "+esc(v.time):"")).concat(x.secret.map(v=>"🤐 "+esc(v.t)+(v.time?" "+esc(v.time):""))).concat(x.coops.map(c=>"🏫 "+esc(c)));
  const T=fn?"button":"div";
  return '<'+T+' class="sn-day'+(x.open?" open":"")+cls+'"'+(fn?' onclick="'+fn+'(\''+d+'\')"':"")+'><b>'+fmtDay(d)+(d===today()?" · today":"")+(note?" · "+note:"")+'</b>'
    +'<span>'+(x.open?"nothing on":bits.join(" · "))+(x.breaks.length?' <i>'+esc(x.breaks.join(", "))+'</i>':"")+(x.n>=2?' <em>already '+x.n+' things</em>':"")+'</span></'+T+'>';
}
// The pop-up for ONE supply or to-do line (new or a change), for an idea or for the whole season.
function lineSheet(){
  const e=snEdit,f=e.form,it=e.iid?idea(e.sid,e.iid):null,s=season(e.sid)||{},isNew=!e.id;
  const whose='<div class="sn-sub">For '+(it?esc((it.emoji?it.emoji+" ":"")+(it.t||"")):"all of "+esc(s.name||"it"))+'.</div>';
  let h;
  if(e.kind==="food")h=foodSheet(e,f,it,whose,isNew);
  else if(e.kind==="sup"){
    h='<div class="sn-h2">🧺 '+(isNew?"Add supplies":"Supply")+'</div>'+whose+'<div class="sn-form">'
      +(isNew?field("name","What do you need?","4 gingerbread kits, frosting, gumdrops","","wide"):field("name","What","","","wide")+field("qty","How many (optional)","","number"))+'</div>'
      +(isNew?'<div class="sn-sub">Commas make more than one line. A number in front is how many.</div>':"")+gmFields(e,f,isNew);   // SNGEAR
  }else{
    const day=it?firstDay(it):"",many=it?whens(it).length>1:false;
    h='<div class="sn-h2">✅ To-do</div>'+whose+'<div class="sn-form">'+field("t","What needs doing","Print the scavenger hunt","","wide")+'</div>'
      +'<div class="sn-lab">Who</div><div class="sn-chips">'+people().map(p=>'<button class="sn-pchip'+(f.who===p.id?" on":"")+'" style="--c:'+esc(p.color)+'" onclick="snLineWho(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")+'</div>'
      +'<div class="sn-form">'+field("due","When — a date (optional)","","date")+(it?field("before","…or days before its day","3","number"):"")+'</div>'
      +(it?'<div class="sn-sub">“Days before” moves by itself when the idea moves. '+(many?"It’s on more than one day, so this counts back from the first one, "+fmtDay(day)+". The to-do happens once, not every time.":(day?"Its day is "+fmtDay(day)+" right now.":"It has no day yet, so the to-do waits for one."))+'</div>':"")
      +((kidPageOk()&&isKidId(f.who))?((it&&hideOf(it))?'<div class="sn-sub">🤫 This idea is a surprise, so its to-dos stay on this page. They never go to a kid.</div>'
        :'<div class="sn-form">'+field("ahead","Show it to "+esc(who(f.who).name)+" early — days ahead","0","number")+field("stars","⭐ for doing it (optional)","0","number")+'</div><div class="sn-sub">'+esc(who(f.who).name)+' sees it in Kids’ Corner ▸ ✨ Our plans ▸ Your jobs, on the day it’s due (or this many days ahead), and ticks it there. Stars pay only if you put a number here — on the tick, the same way a chore pays.</div>'):"")
      +(f.who==="dad"?((it&&hideOf(it))?'<div class="sn-sub">🤫 This idea is a surprise, so its to-dos stay on this page. They never go to Dad’s list.</div>'
        :'<div class="sn-form">'+field("ahead","Show it on Dad’s list early — days ahead","0","number")+'</div><div class="sn-sub">Dad’s to-dos go on his own list by themselves, on the day they’re due (or this many days ahead). When he ticks it, it’s ticked here too.</div>'):"");
  }
  h+='<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snSave()">'+(isNew?"Add":"Save")+'</button><button class="sn-tool" onclick="snCancel()">Cancel</button>'
    +(isNew?"":'<button class="sn-tool sn-del" onclick="snLineDel()">'+(e.ask?"Tap again to delete":"Delete")+'</button>')+'</div>';
  return h+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
function sheetHTML(){
  if(!snEdit)return "";
  if(snEdit.type==="copy")return '<div id="sn-sheet" onclick="if(event.target.id===\'sn-sheet\')snCancel()"><div class="sn-sh"><button class="sn-x" onclick="snCancel()">✕</button>'+copySheet()+'</div></div>';   // SNCOPY
  const inner=outSheetOf(snEdit.type)?outSheet()/* OUTING */:snEdit.type==="season"?seasonSheet():gsSheetOf(snEdit.type)?gsSheet()/* GUESTSTAY */:crowdSheetOf(snEdit.type)?crowdSheet()/* CROWD */:snEdit.type==="menu"?menuSheet():snEdit.type==="sntime"?tmSheet()/* SEASONTIME */:(snEdit.type==="sched"?schedSheet():(snEdit.type==="line"?lineSheet():ideaSheet()));
  return '<div id="sn-sheet" onclick="if(event.target.id===\'sn-sheet\')snCancel()"><div class="sn-sh"><button class="sn-x" onclick="snCancel()">✕</button>'+inner+'</div></div>';
}

// ── seasons ──────────────────────────────────────────────────────────────────
function kindDefaults(kind){
  const t=today(),y=+t.slice(0,4),m=+t.slice(5,7),K=SN_KINDS.find(k=>k[0]===kind)||["","🎉",""];
  const f={kind:K[0]||"season",emoji:K[1],name:"",start:"",end:""};
  if(kind==="holiday"&&t.slice(5)>"12-25"){f.name="Christmas "+(y+1);f.start=(y+1)+"-12-01";f.end=(y+1)+"-12-31";}   // SNCLOSE: this year's is over
  else if(kind==="holiday"&&m>=10){f.name="Christmas "+y;f.start=t;f.end=y+"-12-31";}
  else if(kind==="summer"){const sy=m<=8?y:y+1;f.name="Summer "+sy+" bucket list";f.start=sy+"-06-01";f.end=sy+"-08-31";}
  else if(kind==="season"){f.name=(m<=2||m===12?"Winter":m<=5?"Spring":m<=8?"Summer":"Fall")+" "+y;}
  else if(kind==="someday")f.name="Someday list";
  return f;
}
function snNewSeason(kind){const f=kindDefaults(kind||"");f.auto=true;snEdit={type:"season",id:null,form:f};draw();}
function snKind(kind){if(!snEdit||snEdit.type!=="season")return;const f=snEdit.form,d=kindDefaults(kind);
  f.kind=d.kind;f.emoji=d.emoji;if(f.auto||!String(f.name).trim()){f.name=d.name;f.start=d.start;f.end=d.end;f.auto=true;}draw();}
function snEditSeason(){const s=season(curSid());if(!s)return;snEdit={type:"season",id:s.id,form:{name:s.name||"",emoji:s.emoji||"",start:s.start||"",end:s.end||"",closed:!!s.closed}};draw();}
function saveSeason(){
  const f=snEdit.form,name=String(f.name||"").trim().slice(0,60);
  if(!name){snEdit.msg="Give it a name first.";draw();return;}
  const start=isIso(f.start)?f.start:"",end=isIso(f.end)?f.end:"";
  if(start&&end&&end<start){snEdit.msg="It ends before it starts — check the two dates.";draw();return;}
  const emoji=String(f.emoji||"").trim().slice(0,8)||"🎉",up={};
  if(!snEdit.id){
    let sid=slug(name),n=2;const L=snData.list||{};while(L[sid]||snSecret[sid]||(snData.ideas||{})[sid]||(snData.extra||{})[sid])sid=slug(name)+"-"+(n++);
    const rec={name,emoji,kind:f.kind||"season",ts:Date.now()};if(start)rec.start=start;if(end)rec.end=end;
    up["seasons/list/"+sid]=rec;const cl=clStart(sid,rec,up);/* SNCLOSE */apply(up);snSid=sid;try{HA_LS.setItem("ha_sn_sid",sid);}catch(e){}
    snEdit=null;snFilter="all";snFocus=true;toast("Started "+emoji+" "+name+cl);draw();return;
  }
  const s=season(snEdit.id)||{},b="seasons/list/"+snEdit.id+"/";
  if(name!==s.name)up[b+"name"]=name;if(emoji!==(s.emoji||""))up[b+"emoji"]=emoji;
  if(start!==(s.start||""))up[b+"start"]=start||null;if(end!==(s.end||""))up[b+"end"]=end||null;
  if(!!f.closed!==!!s.closed)up[b+"closed"]=f.closed?true:null;
  const sidNow=snEdit.id,renamed=name!==s.name||emoji!==(s.emoji||"");
  apply(up);if(renamed)relabelSeason(sidNow);   // SEASONRELABEL: rows already on the Shopping List follow the season's new name
  snEdit=null;draw();
}
function snDelSeason(){
  if(!snEdit||snEdit.type!=="season"||!snEdit.id)return;
  if(ideasOf(snEdit.id).length){snEdit.msg="It still has ideas on it. Move it to 📜 Past instead.";draw();return;}
  if(!snEdit.ask){snEdit.ask=true;draw();return;}
  const up={};up["seasons/list/"+snEdit.id]=null;if((snData.extra||{})[snEdit.id])up["seasons/extra/"+snEdit.id]=null;if(gsDelUp(snEdit.id,up)===false)return;/* GUESTSTAY */apply(up);snEdit=null;snSid=null;draw();
}
function snKids(){   // slice 3: ONE field — is this season open to the kids? (off until she taps)
  const s=season(curSid());if(!s||s.closed||!kidPageOk())return;const up={};up["seasons/list/"+s.id+"/kids"]=s.kids?null:true;apply(up);
  toast(s.kids?"🧒 Closed to the kids":"🧒 The kids can see it now — never the surprises");draw();
}
function snPick(sid){snSid=sid;try{HA_LS.setItem("ha_sn_sid",sid);}catch(e){}snFilter="all";snAsk=null;draw();}
function snViewSet(v){if(v==="guests"){snView=v;snAsk=null;draw();return;}/* GUESTSTAY */snView=(v==="sup"||v==="todo"||v==="food"||v==="cost"/* OUTING */)?v:"ideas";if(v==="crowd")snView="crowd";/* CROWD */snAsk=null;draw();}
function snPastToggle(){snPast=!snPast;draw();}
function snFilterSet(f){snFilter=SN_FILTERS.some(x=>x[0]===f)?f:"all";draw();}
function snForToggle(w){if(snFor[w])delete snFor[w];else snFor[w]=true;const e=(typeof document!=="undefined")?document.getElementById("sn-new"):null,v=e?e.value:"";draw();
  try{const n=document.getElementById("sn-new");if(n&&v){n.value=v;}}catch(x){}}

// ── ideas ────────────────────────────────────────────────────────────────────
function snQuickAdd(){
  const sid=curSid();if(!sid)return;
  const e=document.getElementById("sn-new"),t=String((e&&e.value)||"").trim().slice(0,80);
  if(!t){try{if(e&&e.focus)e.focus();}catch(x){}return;}
  const rec={t,by:"mom",ts:Date.now()};const w=keys(snFor);if(w.length){rec.want={};w.forEach(k=>{rec.want[k]=true;});}
  const up={};up[base(sid,rid("i"),"")]=rec;apply(up);
  if(snFilter!=="all"&&snFilter!=="todo")snFilter="all";
  snFocus=true;draw();
}
function snOpenIdea(iid){
  const sid=curSid(),it=idea(sid,iid);if(!it)return;
  snEdit={type:"idea",sid,id:iid,form:{t:it.t||"",emoji:it.emoji||"",want:clone(it.want)||{},star:clone(it.star)||{},size:it.size||"",note:it.note||"",hide:hideOf(it),bookBy:it.bookBy||"",booked:!!it.booked}};draw();
}
function snSet(k,v){if(!snEdit)return;snEdit.form[k]=v;if(k==="name")snEdit.form.auto=false;}
function snWant(w){if(!snEdit||snEdit.type!=="idea")return;const f=snEdit.form;if(f.want[w]){delete f.want[w];delete f.star[w];}else f.want[w]=true;snEdit.msg="";draw();}
function snStar(w){
  if(!snEdit||snEdit.type!=="idea"||w==="family")return;const f=snEdit.form;if(!f.want[w])return;
  if(f.star[w]){delete f.star[w];snEdit.msg="";}
  else{const max=starMax(season(snEdit.sid));
    if(starsUsed(snEdit.sid,w,snEdit.id)>=max){snEdit.msg=who(w).name+" has used all "+max+" ⭐ on this list. Take one off another idea first.";draw();return;}
    f.star[w]=true;snEdit.msg="";}
  draw();
}
function snSize(z){if(!snEdit||snEdit.type!=="idea")return;snEdit.form.size=(snEdit.form.size===z)?"":z;draw();}
function snHide(h){if(!snEdit||snEdit.type!=="idea")return;snEdit.form.hide=(h==="hint"||h==="none")?h:"";draw();}
function eventFor(it,hide,d,time,forWho){   // the calendar's own record — a ✨ hint never carries the real words
  const hint=hide==="hint";
  return {title:hint?SN_HINT_TITLE:String(it.t||"Event").slice(0,60),date:d,time:String(time||"").slice(0,12),who:forWho||"family",emoji:hint?SN_HINT_EMOJI:(String(it.emoji||"").slice(0,8)||"🎉"),addedBy:"mom"};
}
function newEvId(d){return "ev_"+d.replace(/-/g,"")+"_"+Math.random().toString(36).slice(2,7);}
function sameMap(a,b){const x=keys(a).sort().join(","),y=keys(b).sort().join(",");return x===y;}
// Save the idea pop-up. Same kind of idea → only the fields that changed. A change of the 🤫 switch MOVES the record between
// seasons/ideas and seasonSecret, and makes the calendar match: real words, "A surprise", or nothing at all.
function saveIdea(){
  const e=snEdit,f=e.form,sid=e.sid,iid=e.id,old=rawIdea(sid,iid);if(!old){snEdit=null;draw();return false;}
  const t=String(f.t||"").trim().slice(0,80);if(!t){e.msg="It needs a few words.";draw();return false;}
  const emoji=String(f.emoji||"").trim().slice(0,8),note=String(f.note||"").trim().slice(0,400),size=SN_SIZES.some(z=>z[0]===f.size)?f.size:"";
  const want={},star={};keys(f.want).forEach(k=>{want[k]=true;});keys(f.star).forEach(k=>{if(want[k]&&k!=="family")star[k]=true;});
  const h0=((snSecret[sid]||{})[iid])?(hideOf(old)||"none"):"",h1=(f.hide==="hint"||f.hide==="none")?f.hide:"",up={},E=evs();
  const liveEv=keys(old.ev).filter(id=>E[id]),t0=old.t,bookBy=isIso(f.bookBy)?f.bookBy:"",booked=!!(bookBy&&f.booked);
  if(h0===h1){
    const b=base(sid,iid,h0)+"/";
    if(t!==old.t)up[b+"t"]=t;if(emoji!==(old.emoji||""))up[b+"emoji"]=emoji||null;if(note!==(old.note||""))up[b+"note"]=note||null;
    if(size!==(old.size||""))up[b+"size"]=size||null;
    if(bookBy!==(old.bookBy||""))up[b+"bookBy"]=bookBy||null;if(booked!==!!old.booked)up[b+"booked"]=booked?true:null;
    if(!sameMap(want,old.want))up[b+"want"]=keys(want).length?want:null;if(!sameMap(star,old.star))up[b+"star"]=keys(star).length?star:null;
    if(h0===""&&(t!==old.t||emoji!==(old.emoji||"")))liveEv.forEach(id=>{up["calendar/events/"+id+"/title"]=t.slice(0,60);up["calendar/events/"+id+"/emoji"]=emoji||"🎉";});
  }else{
    const rec=clone(old);rec.t=t;
    [["emoji",emoji],["note",note],["size",size],["bookBy",bookBy],["booked",booked]].forEach(p=>{if(p[1])rec[p[0]]=p[1];else delete rec[p[0]];});
    if(keys(want).length)rec.want=want;else delete rec.want;if(keys(star).length)rec.star=star;else delete rec.star;
    delete rec.hide;delete rec.ev;delete rec.on;
    const ev={},on={},oldOn=old.on||{};
    if(h1==="none"){   // off the calendar: each event becomes a date kept here
      liveEv.forEach(id=>{const x=E[id];up["calendar/events/"+id]=null;const o={d:x.date};if(x.time)o.time=x.time;on[rid("o")]=o;});
      Object.keys(oldOn).forEach(k=>{if(oldOn[k]&&isIso(oldOn[k].d))on[k]=clone(oldOn[k]);});
    }else{             // onto the calendar: real words, or only "A surprise"
      liveEv.forEach(id=>{ev[id]=true;const x=eventFor(rec,h1,E[id].date,E[id].time,E[id].who);up["calendar/events/"+id+"/title"]=x.title;up["calendar/events/"+id+"/emoji"]=x.emoji;});
      Object.keys(oldOn).forEach(k=>{const o=oldOn[k];if(!o||!isIso(o.d))return;const id=newEvId(o.d);up["calendar/events/"+id]=eventFor(rec,h1,o.d,o.time,"family");ev[id]=true;});
    }
    if(h1)rec.hide=h1;if(keys(ev).length)rec.ev=ev;if(Object.keys(on).length)rec.on=on;
    up[base(sid,iid,h1)]=rec;if(base(sid,iid,h1)!==base(sid,iid,h0))up[base(sid,iid,h0)]=null;
  }
  apply(up);
  if(t!==t0||h0!==h1){const now=idea(sid,iid);if(now)relabel(now);}   // rows it already sent to the Shopping List follow its name and its 🤫 switch
  return true;
}
function snSave(){if(!snEdit)return;if(snEdit.type==="season"){saveSeason();return;}if(snEdit.type==="line"){saveLine();return;}if(snEdit.type!=="idea")return;if(saveIdea()){snEdit=null;draw();}}
function flush(iid){return !(snEdit&&snEdit.type==="idea"&&snEdit.id===iid)||saveIdea();}   // a button inside the idea pop-up keeps what she typed first
function snCancel(){if(snEdit&&(snEdit.type==="line"||snEdit.type==="menu")){lineClose();return;}snEdit=null;snAsk=null;draw();}
function snDelIdea(){
  if(!snEdit||snEdit.type!=="idea")return;
  if(!snEdit.ask){snEdit.ask=true;draw();return;}
  const sid=snEdit.sid,iid=snEdit.id,it=idea(sid,iid),up={};if(!it){snEdit=null;draw();return;}
  keys(it.ev).forEach(id=>{if(evs()[id])up["calendar/events/"+id]=null;});
  up[base(sid,iid,hideOf(it))]=null;gmDel(sid,ideaLines(it,"sup").map(L=>L.id),up);/* SNGEAR */apply(up);snEdit=null;toast("Removed "+(it.t||"the idea"));stillOn(ideaLines(it,"food"));draw();
}

// ── 📅 Schedule ──────────────────────────────────────────────────────────────
function snSched(iid,moveId){
  const sid=curSid();if(!flush(iid))return;const it=idea(sid,iid);if(!it)return;
  const mv=moveId?whens(it).find(w=>w.id===moveId):null,E=evs(),mr=(mv&&mv.k==="ev")?E[mv.id]:null;
  const dow=dOf(ideaDay(it)||schedRange(season(sid),0).from).getUTCDay();   // "every week" starts on its own weekday, else today's
  snEdit={type:"sched",sid,id:iid,move:mv?mv.id:null,mode:"one",openOnly:false,more:0,form:{time:mv?mv.time:"",who:(mr&&mr.who)||"family",any:"",dow,n:4,sel:{},
    end:holdEndOf(mr),hold:!!(mr&&holdOk()&&evHeld(mr))}};draw();
}
// ── SEASONHOLD (her "Yes, add it" 2026-11-23): ⏰ an Ends box + "Hold this time" on the 📅 Schedule pop-up — the calendar form's
// own rule (index.html EVHOLD: evHoldFormRow / evHoldTick / evHoldEntry), same words. Mom's lens only (momHere), never for a 🤐
// (no event, nothing to hold). An old index.html without the ev* helpers → no boxes, and a ↪ Move leaves mins/hold as they were.
const SN_HOLD_WHY="To hold the time, give a start and an end like 2:30 PM and 4:00 PM.";
function holdOk(){return typeof evHoldMins==="function"&&typeof evHeld==="function"&&typeof momHere==="function"&&!!momHere();}
function schedEnd(e){return String(e.form.end||"").trim().slice(0,12);}
function holdLen(e){return holdOk()?evHoldMins(schedTime(e),schedEnd(e)):null;}
function holdEndOf(r){   // a ↪ Move's Ends box: start + mins, as the calendar form shows it
  if(!r||!holdOk()||typeof evMin!=="function"||typeof fromMin!=="function")return "";
  const s=evMin(r.time),n=+r.mins;return (s!=null&&n>0&&s+n<=1440)?fromMin(s+n):"";
}
// what the pop-up adds to an event: {} · {mins} · {mins, hold:true}. null = ⏰ ticked without a readable length → say why, save nothing.
function holdBits(e,h){
  if(h==="none"||!holdOk())return {};
  const n=holdLen(e);if(e.form.hold&&n==null)return null;
  const x={};if(n!=null){x.mins=n;if(e.form.hold)x.hold=true;}return x;
}
function holdNo(e){e.msg=SN_HOLD_WHY;e.holdWhy=true;draw();}
function holdRows(e,h){
  if(h==="none"||!holdOk())return "";
  return field("end","Ends (optional)","4:00 PM")
    +'<label class="sn-hold"><input type="checkbox"'+(e.form.hold?" checked":"")+' onchange="snHold(this)"> ⏰ Hold this time — school is planned around it</label>'
    +'<div class="sn-sub sn-holdwhy'+(e.holdWhy?" no":"")+'">'+SN_HOLD_WHY+'</div>';
}
function snHold(el){   // as evHoldTick: ticking it without a readable start + end un-ticks it, and the line under it turns red
  const e=snEdit;if(!e||(e.type!=="sched"&&e.type!=="sntime"/* SEASONTIME */)||!el)return;
  if(!el.checked){e.form.hold=false;return;}
  if(holdLen(e)!=null){e.form.hold=true;if(e.holdWhy){e.holdWhy=false;draw();}return;}
  el.checked=false;e.form.hold=false;e.holdWhy=true;draw();
}
function snDaysOpen(v){if(!snEdit||snEdit.type!=="sched")return;snEdit.openOnly=!!v;draw();}
function snDaysMore(){if(!snEdit||snEdit.type!=="sched")return;snEdit.more=(snEdit.more||0)+1;draw();}
function snPickAny(){if(!snEdit||snEdit.type!=="sched")return;const d=snEdit.form.any;if(!isIso(d)){snEdit.msg="Pick a date first.";draw();return;}if(snEdit.mode==="pick"&&!snEdit.move){snPickToggle(d);return;}snPickDay(d);}
// ── SEASONREPEAT (slice 7): one idea on several days ──
function schedMany(){return !!(snEdit&&snEdit.type==="sched"&&!snEdit.move);}
function snMode(m){if(!schedMany())return;snEdit.mode=(m==="week"||m==="pick")?m:"one";snEdit.msg="";draw();}
function snDow(i){if(!schedMany())return;i=Math.floor(+i);if(i>=0&&i<7)snEdit.form.dow=i;draw();}
function snWeeks(dn){if(!schedMany())return;const f=snEdit.form;f.n=Math.max(SN_WEEKS_MIN,Math.min(SN_WEEKS_MAX,(Math.floor(+f.n)||4)+(Math.sign(+dn)||0)));draw();}
function snPickToggle(d){
  if(!schedMany()||!isIso(d))return;const e=snEdit,S=e.form.sel,it=idea(e.sid,e.id);e.msg="";
  if(S[d])delete S[d];
  else if(d<today())e.msg="That day has gone by.";
  else if(it&&nightsOf(it)[d])e.msg="It’s already on that day.";
  else if(keys(S).length>=SN_PICK_MAX)e.msg="That’s "+SN_PICK_MAX+". Add these first, then pick more.";
  else S[d]=true;
  draw();
}
function snPutWeeks(){if(!schedMany())return 0;const e=snEdit;return putNights(weekDates(schedRange(season(e.sid),0).from,e.form.dow,e.form.n));}
function snPutPicked(){if(!schedMany())return 0;return putNights(keys(snEdit.form.sel));}
// Several days at once: each is its OWN ordinary calendar event (the same record one tap makes; a ✨ hint's says only "A surprise"),
// or for 🤐 its own date kept here — all in ONE update. A day it is already on is skipped, never doubled; a day gone by is never added.
function putNights(D){
  const e=snEdit,it=idea(e.sid,e.id);if(!it){snEdit=null;draw();return 0;}
  const h=hideOf(it),b=base(e.sid,e.id,h),have=nightsOf(it),t=today(),up={},got=[],hb=holdBits(e,h);let skip=0;
  if(hb===null){holdNo(e);return 0;}   // ⏰ ticked but no readable length: say why, save nothing
  D.slice().sort().forEach(d=>{if(!isIso(d)||d<t)return;if(have[d]){skip++;return;}if(got.length>=SN_PICK_MAX)return;have[d]=true;got.push(d);nightPaths(it,h,b,d,schedTime(e),schedWho(e),up,hb);});
  if(!got.length){e.msg=skip?"It’s already on "+(skip===1?"that day.":"those days."):"Pick a day first.";draw();return 0;}
  if(it.skip)up[b+"/skip"]=null;
  apply(up);snEdit=null;toast((h==="none"?"🤐 ":"📅 ")+(it.t||"Idea")+" → "+got.length+" day"+(got.length===1?"":"s")+(skip?" ("+skip+" already on)":""));draw();
  return got.length;
}
function snUnschedAll(iid){   // take every day off at once (one ✕ per day is still on each row)
  if(!snEdit||snEdit.type!=="idea"||snEdit.id!==iid)return;
  if(!snEdit.askOff){snEdit.askOff=true;draw();return;}
  snUnsched(iid);
}
function schedTime(e){return String(e.form.time||"").trim().slice(0,12);}
function schedWho(e){return (e.form.who&&e.form.who!=="family"&&(e.form.who==="mom"||e.form.who==="dad"||roster().some(k=>k.id===e.form.who)))?e.form.who:"family";}
function nightPaths(it,h,b,d,time,forWho,up,hb){   // ONE new day for an idea: a calendar event (+ ⏰ hb {mins?,hold?}) + the idea's link to it, or a 🤐 date
  if(h==="none"){let k;do k=rid("o");while(up[b+"/on/"+k]);const o={d};if(time)o.time=time;up[b+"/on/"+k]=o;}
  else{let id;do id=newEvId(d);while(up["calendar/events/"+id]);up["calendar/events/"+id]=Object.assign(eventFor(it,h,d,time,forWho),hb||{});up[b+"/ev/"+id]=true;}
  return up;
}
// One tap on a day. An idea everyone can see (or a ✨ hint) → ONE family event + the idea's link to it. A 🤐 → its date kept here only.
// Moving = the SAME event gets its new date (the calendar stays the one truth).
function snPickDay(d){
  const e=snEdit;if(!e||e.type!=="sched"||!isIso(d))return;
  const it=idea(e.sid,e.id);if(!it){snEdit=null;draw();return;}
  const h=hideOf(it),b=base(e.sid,e.id,h),time=schedTime(e),forWho=schedWho(e),up={},hb=holdBits(e,h);
  if(hb===null){holdNo(e);return;}   // ⏰ ticked but no readable length: say why, save nothing
  const mv=e.move?whens(it).find(w=>w.id===e.move):null;
  if(mv&&mv.k==="ev"){const p="calendar/events/"+mv.id+"/";up[p+"date"]=d;up[p+"time"]=time;up[p+"who"]=forWho;
    if(holdOk()){up[p+"mins"]=hb.mins||null;up[p+"hold"]=hb.hold?true:null;}}   // ⏰ the new length/switch, or cleared (never false/0)
  else if(mv){const o={d};if(time)o.time=time;up[b+"/on/"+mv.id]=o;}
  else nightPaths(it,h,b,d,time,forWho,up,hb);
  if(it.skip)up[b+"/skip"]=null;
  apply(up);snEdit=null;toast((h==="none"?"🤐 ":"📅 ")+(it.t||"Idea")+" → "+fmtDay(d)+(time?"":TM_LATER/* SEASONTIME */));draw();
}
function offPaths(it,b,only,up){   // take an idea's day(s) off: the event goes, and the idea's link to it
  whens(it).forEach(w=>{if(only&&w.id!==only)return;if(w.k==="ev"){up["calendar/events/"+w.id]=null;up[b+"/ev/"+w.id]=null;}else up[b+"/on/"+w.id]=null;});
  return up;
}
function snUnsched(iid,whenId){
  const sid=curSid();if(!flush(iid))return;const it=idea(sid,iid);if(!it)return;
  const up=offPaths(it,base(sid,iid,hideOf(it)),whenId||null,{});apply(up);snEdit=null;toast("Taken off — it’s back to not scheduled yet");draw();
}
function snDid(iid){
  const sid=curSid();if(!flush(iid))return;const it=idea(sid,iid);if(!it)return;
  const t=today(),past=whens(it).filter(w=>w.d<=t),up={};
  up[base(sid,iid,hideOf(it))+"/did"]=past.length?past[past.length-1].d:t;if(it.skip)up[base(sid,iid,hideOf(it))+"/skip"]=null;
  apply(up);snEdit=null;toast("✅ "+(it.t||"Done"));draw();
}
function snUndid(iid){const sid=curSid();if(!flush(iid))return;const it=idea(sid,iid);if(!it)return;const up={};up[base(sid,iid,hideOf(it))+"/did"]=null;apply(up);snEdit=null;draw();}
function snSkip(iid){   // 🌙 Not this year: parked without guilt — and off the calendar
  const sid=curSid();if(!flush(iid))return;const it=idea(sid,iid);if(!it)return;
  const b=base(sid,iid,hideOf(it)),up=offPaths(it,b,null,{});up[b+"/skip"]=true;apply(up);snEdit=null;toast("🌙 Not this year");stillOn(ideaLines(it,"food"));draw();
}
function snUnskip(iid){const sid=curSid();if(!flush(iid))return;const it=idea(sid,iid);if(!it)return;const up={};up[base(sid,iid,hideOf(it))+"/skip"]=null;apply(up);snEdit=null;draw();}

// SEASONTIME_START — ⏰ a time on a day already scheduled (approved by Mom, the app's owner, 2026-12-04 "Yes, build it"). Another
// family's mom put an idea on a day and "can not figure out how to put in a time": the 📅 pop-up's time box only counts when it is
// typed BEFORE the day is tapped. So: (1) ⏰ Time beside ↪ Move on every scheduled day (the idea's When rows, and on the card for the
// next day ahead) opens a small pop-up — Time, plus the Ends box and "⏰ Hold this time" (holdRows / holdBits, Mom's lens only, never
// for a 🤐) — and Save changes ONLY that day's time (and mins / hold): calendar/events/<id>/time (+ mins / hold set or removed, never
// false/0, the ↪ Move path's shape) or, for a 🤐 date, …/on/<id>/time. Never its date, never its who. Empty = no time.
// (2) the 📅 pop-up says to type the time first; a day saved with no time says ⏰ Time is there for later. (3) the row already shows
// the time (whenTxt: "📅 Tue Dec 15 · 11:30 AM") — the card and the When rows both use it.
// Every write goes through apply() (SN_OK already admits both paths; nothing new), so ?dryrun=1 writes nothing. Mom only.
const TM_FIRST="⏰ Time (optional): type it first, then tap the day", TM_LATER=" · add a time any time with ⏰ Time";
function tmMom(){return !(typeof momHere==="function"&&!momHere());}
function tmBtn(iid,wid){return tmMom()?'<button class="sn-tool" onclick="snTime(\''+esc(iid)+'\',\''+esc(wid)+'\')">⏰ Time</button>':"";}
function tmWhen(e){const it=idea(e.sid,e.id);return it?whens(it).find(w=>w.id===e.when)||null:null;}
function snTime(iid,wid){
  if(!tmMom())return false;const sid=curSid();if(!flush(iid))return false;const it=idea(sid,iid);if(!it)return false;
  const w=whens(it).find(x=>x.id===wid);if(!w)return false;const r=w.k==="ev"?evs()[w.id]:null;
  snEdit={type:"sntime",sid,id:iid,when:w.id,form:{time:w.time||"",end:holdEndOf(r),hold:!!(r&&holdOk()&&evHeld(r))}};draw();return true;
}
function tmSheet(){
  const e=snEdit,it=idea(e.sid,e.id),w=tmWhen(e),foot='<button class="sn-tool" onclick="snCancel()">Cancel</button></div>';
  if(!it||!w)return '<div class="sn-sub">That day is gone.</div><div class="sn-acts sn-foot">'+foot;
  let h='<div class="sn-h2">⏰ Time — '+esc(it.t)+'</div><div class="sn-sub">'+(w.k==="on"?"🤐 ":"📅 ")+fmtDay(w.d)+'. Only the time changes — the day stays. Leave it empty for no time.</div>';
  h+='<div class="sn-form">'+field("time","Time","2:00 PM")+holdRows(e,hideOf(it))+'</div>';
  h+='<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snTimeSave()">Save</button>'+foot;
  return h+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
function snTimeSave(){
  const e=snEdit;if(!e||e.type!=="sntime"||!tmMom())return false;
  const it=idea(e.sid,e.id),w=tmWhen(e);if(!it||!w){snEdit=null;draw();return false;}
  const h=hideOf(it),time=schedTime(e),up={};
  if(w.k==="ev"){const hb=holdBits(e,h);if(hb===null){holdNo(e);return false;}   // ⏰ ticked but no readable length: say why, save nothing
    const p="calendar/events/"+w.id+"/";up[p+"time"]=time;
    if(holdOk()){up[p+"mins"]=hb.mins||null;up[p+"hold"]=hb.hold?true:null;}}   // as ↪ Move: the new length/switch, or cleared
  else up[base(e.sid,e.id,h)+"/on/"+w.id+"/time"]=time||null;
  apply(up);snEdit=null;toast("⏰ "+(it.t||"Idea")+" · "+fmtDay(w.d)+(time?" · "+time:" · no time"));draw();return true;
}
Object.assign(window,{snTime,snTimeSave});
// SEASONTIME_END

// ── slice 2: supplies · to-dos · book by ─────────────────────────────────────
function atHome(){try{return typeof tab!=="undefined"&&tab==="moms-plan"&&!(typeof momSchedView!=="undefined"&&momSchedView)&&(typeof mpSubView==="undefined"||!mpSubView||mpSubView==="plan");}catch(e){return false;}}
function homeRepaint(){if(!atHome())return;try{const el=document.getElementById("content");if(el&&typeof renderMomsPlan==="function")renderMomsPlan(el);}catch(e){}}
function repaint(){if(onPage())draw();else homeRepaint();}   // these buttons are tapped on this page, or in 🔴 NOW on Home Base
function snLine(kind,iid,lid){   // open the pop-up: lid "" = a new line · iid "" = for the whole season
  const sid=curSid();if(!sid||(kind!=="sup"&&kind!=="todo"&&kind!=="food")||(kind==="food"&&!iid))return;   // SEASONFOOD: food belongs to an idea
  const back=!!(iid&&snEdit&&snEdit.type==="idea"&&snEdit.id===iid);if(back&&!flush(iid))return;
  if(iid&&!idea(sid,iid))return;const L=lid?line(sid,iid,kind,lid):null;if(lid&&!L)return;const r=L?L.r:{};
  snAsk=null;snEdit={type:"line",kind,sid,iid:iid||"",id:lid||null,back,form:kind==="food"?{name:r.name||"",mid:r.mid||""}:kind==="sup"?Object.assign({name:r.name||"",qty:(+r.qty>0)?String(r.qty):""},gmForm(L)/* SNGEAR */)
    :{t:r.t||"",who:r.who||"mom",due:isIso(r.due)?r.due:"",before:(r.before!=null&&!isIso(r.due))?String(r.before):"",ahead:ahead(r)?String(ahead(r)):"",stars:jobStars(r)?String(jobStars(r)):""}};draw();
}
function lineClose(){const e=snEdit;snEdit=null;if(e&&e.back&&e.iid&&idea(e.sid,e.iid)){snOpenIdea(e.iid);return;}draw();}
function snLineWho(w){if(!snEdit||snEdit.type!=="line"||snEdit.kind!=="todo")return;snEdit.form.who=w;draw();}
function snFoodMid(v){if(!snEdit||snEdit.type!=="line"||snEdit.kind!=="food")return;const f=snEdit.form,m=recipes()[v];f.mid=m?v:"";if(m&&!String(f.name||"").trim())f.name=String(m.name||"").slice(0,80);snEdit.msg="";draw();}
function saveLine(){
  const e=snEdit,f=e.form,it=e.iid?idea(e.sid,e.iid):null;if(e.iid&&!it){snEdit=null;draw();return;}
  const L=e.id?line(e.sid,e.iid,e.kind,e.id):null;if(e.id&&!L){lineClose();return;}
  const b=(it?base(e.sid,e.iid,hideOf(it)):"seasons/extra/"+e.sid)+"/"+e.kind+"/",up={};
  if(e.kind==="food"){if(!foodSave(e,f,L,b,up))return;}
  else if(e.kind==="sup"){
    if(!L){
      const parts=String(f.name||"").split(/[,\n]/).map(x=>x.trim()).filter(Boolean).slice(0,30);
      if(!parts.length){e.msg="Type what you need first.";draw();return;}
      const ids=[];parts.forEach((p,i)=>{const m=/^(\d{1,3})\s*x?\s+(.+)$/i.exec(p),rec={name:(m?m[2]:p).slice(0,80)};if(m&&+m[1]>0)rec.qty=+m[1];const id=rid("u")+i;ids.push(id);up[b+id]=rec;});
      if(!gmSave(e,f,ids,up)){draw();return;}   // SNGEAR
    }else{
      const name=String(f.name||"").trim().slice(0,80),q=Math.max(0,Math.floor(+f.qty)||0);
      if(!name){e.msg="It needs a name.";draw();return;}
      if(name!==L.r.name)up[b+e.id+"/name"]=name;if(q!==(+L.r.qty||0))up[b+e.id+"/qty"]=q>0?q:null;
      if(!gmSave(e,f,[e.id],up)){draw();return;}   // SNGEAR
    }
  }else{
    const t=String(f.t||"").trim().slice(0,120);if(!t){e.msg="It needs a few words.";draw();return;}
    const w=people().some(p=>p.id===f.who)?f.who:"mom",bn=String(f.before==null?"":f.before).trim()===""?null:Math.floor(+f.before);
    const before=(it&&bn!=null&&bn>=0&&bn<=365)?bn:null,due=(before==null&&isIso(f.due))?f.due:"";
    const ah=(w==="dad"||isKidId(w))?ahead({ahead:f.ahead}):0;   // SEASONJOBS: days early on Dad's list / in a kid's jobs (blank = on its day)
    const st=isKidId(w)?jobStars({stars:f.stars}):0;   // step B: ⭐ for a kid's job — 0 unless she sets it
    if(!L){const rec={t,who:w};if(before!=null)rec.before=before;else if(due)rec.due=due;if(ah)rec.ahead=ah;if(st)rec.stars=st;up[b+rid("t")]=rec;}
    else{
      const r=L.r,p=b+e.id+"/";
      if(t!==r.t)up[p+"t"]=t;if(w!==(r.who||"mom"))up[p+"who"]=w;
      if(due!==(isIso(r.due)?r.due:""))up[p+"due"]=due||null;if(before!==(r.before!=null?Math.floor(+r.before):null))up[p+"before"]=before;
      if(ah!==ahead(r))up[p+"ahead"]=ah||null;if(st!==jobStars(r))up[p+"stars"]=st||null;
    }
  }
  apply(up);lineClose();
}
function snLineDel(){
  const e=snEdit;if(!e||e.type!=="line"||!e.id)return;if(!e.ask){e.ask=true;draw();return;}
  const L=line(e.sid,e.iid,e.kind,e.id);if(L){const up={};up[lineBase(L,e.kind)]=null;if(e.kind==="sup"){gmUnhand(L,up);delete up[gmPath(e.sid,e.id)+"/to"];gmDel(e.sid,[e.id],up);}/* SNGEAR */apply(up);if(e.kind==="food")stillOn([L]);}lineClose();
}
// 🧺 ☐ have it — her own tick (plan §4.6: "First version: you tick 'have it' yourself")
function snSupHave(sid,iid,lid){const L=line(sid,iid,"sup",lid);if(!L)return;const up={};up[lineBase(L,"sup")+"/have"]=supState(L)==="have"?null:true;if(supState(L)==="have")gmTick(L,up);/* SNGEAR */apply(up);snAsk=null;repaint();}
// 🛒 To the list — ONE TAP per line, never by itself (her answer 8). The Shopping List row is made by the Kitchen's own grCreate, with
// a back-link (ref.sn) and a label; here only the row's id is kept on the line. If the list already has it, or the pantry or staples
// say she has it, the line SAYS SO FIRST and nothing is sent until she picks.
function canShop(){
  if(dry()){toast("Dry run — nothing is sent");return false;}
  if(typeof grCreate!=="function"){toast("The Shopping List isn’t ready — try again in a moment");return false;}
  return true;
}
function shopCheck(name){let dup=null,have="";try{if(typeof grFindDup==="function")dup=grFindDup(name)||null;}catch(e){}try{if(typeof grHaveIt==="function")have=grHaveIt(name)||"";}catch(e){}return {dup,have};}
function shopSend(L){
  const p={name:String(L.r.name||"").slice(0,80),ref:{sn:L.sid+"/"+(L.iid||"-")+"/"+L.id}};if(+L.r.qty>0)p.qty=+L.r.qty;
  let gid="";try{gid=grCreate(p,{k:"season",lbl:shopLabel(L.sid,L.it)},null);}catch(e){gid="";}
  if(!gid)return false;const up={};up[lineBase(L,"sup")+"/gr"]=gid;apply(up);return true;
}
function snSupList(sid,iid,lid,force){
  const L=line(sid,iid,"sup",lid);if(!L)return;
  if(supState(L)==="list"){toast("Already on the Shopping List");return;}
  if(!canShop())return;
  if(!force){const c=shopCheck(L.r.name);if(c.dup||c.have){snAsk={key:sid+"/"+(iid||"")+"/"+lid,why:c.dup?"on":"have",txt:c.have,dup:(c.dup&&c.dup.kind==="item"&&c.dup.id)||""};repaint();return;}}
  snAsk=null;if(shopSend(L))toast("🛒 "+L.r.name+" → Shopping List");repaint();
}
function snSupSame(sid,iid,lid){   // "It's the same one": link this line to the row that is already on the list — nothing new is added
  const L=line(sid,iid,"sup",lid),g=snAsk&&snAsk.dup;if(!L||!g||!grItems()[g])return;
  const up={};up[lineBase(L,"sup")+"/gr"]=g;apply(up);snAsk=null;repaint();
}
function snAskNo(){snAsk=null;repaint();}
function snSupAll(sid,iid){   // "send all for this idea": every line still needed — the ones the list or the house may already have are left to ask one by one
  if(!canShop())return;let sent=0,held=0;
  lines(sid,"sup").filter(L=>L.iid===(iid||"")&&supState(L)==="need"&&!gmTry(L)/* SNGEAR: a hand-me-down is tried on first */).forEach(L=>{const c=shopCheck(L.r.name);if(c.dup||c.have){held++;return;}if(shopSend(L))sent++;});
  snAsk=null;toast("🛒 "+sent+" sent to the Shopping List"+(held?" · "+held+" may already be there or in the house — tap those":""));repaint();
}
function relabelLines(Ls){   // these supply lines' OWN rows on the Shopping List get the label they should have now (a row linked with "the same one" is never touched)
  if(dry()||typeof grPut!=="function")return;const G=grItems();
  Ls.forEach(L=>{const g=L.r.gr&&G[L.r.gr],lbl=shopLabel(L.sid,L.it),mine=L.sid+"/"+(L.iid||"-")+"/";
    if(!g||!g.ref||String(g.ref.sn||"").indexOf(mine)!==0||!Array.isArray(g.src)||!g.src.some(x=>x&&x.k==="season"&&x.lbl!==lbl))return;
    const c=clone(g);c.src.forEach(x=>{if(x&&x.k==="season")x.lbl=lbl;});try{grPut(L.r.gr,c);}catch(e){}});
}
function relabel(it){relabelLines(ideaLines(it,"sup"));}   // an idea was renamed or its 🤫 switch changed
// SEASONRELABEL (her "fix this" 2026-11-21): the SEASON was renamed (or its emoji changed) — every row it already sent to the Shopping
// List follows: its ideas' lines and its whole-season lines. A 🤫 idea's rows still carry the season only, never the idea.
function relabelSeason(sid){relabelLines(lines(sid,"sup"));}
// ✅ tick a to-do. If it has a copy on Mom's own list, that copy is ticked in the SAME update (and un-ticked the same way).
function snTodoTick(sid,iid,lid){
  const L=line(sid,iid,"todo",lid);if(!L)return;const on=!tdDone(L),t=today(),up={};
  up[lineBase(L,"todo")+"/done"]=on?t:null;
  if(tdCopy(L)){const m="momday/"+L.r.list+"/todos/sn"+lid+"/";up[m+"done"]=on;up[m+"doneOn"]=on?t:null;}
  if(dadCopy(L)){const m="dadday/"+L.r.dadOn+"/todos/sn"+lid;
    if(on&&L.r.dadOn>t){up[m]=null;up[lineBase(L,"todo")+"/dadOn"]=null;}   // SEASONJOBS fix: not showing yet → off his list (her un-tick lets the sync put it back)
    else{up[m+"/done"]=on;up[m+"/doneOn"]=on?t:null;}}   // showing → crossed off today, gone tomorrow, like anything he ticks
  const j=kidCopy(L);if(j){const k=L.r.jobFor,m="seasonJobs/"+k+"/"+lid;
    if(on&&isIso(j.show)&&j.show>t){up[m]=null;up[lineBase(L,"todo")+"/jobFor"]=null;}   // hub fix: not showing yet → off their jobs, NO pay (her un-tick lets the sync send it again)
    else{const f=jobPay(k,j,on);up[m+"/done"]=on?t:null;if("bid" in f)up[m+"/bid"]=f.bid;}}   // step B: showing → ticked, and pays like a chore
  apply(up);repaint();
}
// → My list today: ONE copy onto Mom's own daily to-do list (her answer 10, Mom's half). The to-do remembers the day (`list`), so it
// can't be copied twice; a 🤫 surprise's copy never carries its words.
function mineText(L){
  if(L.it&&hideOf(L.it))return "🤫 A surprise to-do — see 🎉 Seasons & Events";
  const s=season(L.sid)||{};return String(L.r.t||"").slice(0,120)+" ("+(L.it?((L.it.emoji?L.it.emoji+" ":"")+(L.it.t||"")):((s.emoji||"🎉")+" "+(s.name||""))).trim()+")";
}
function snTodoMine(sid,iid,lid){
  const L=line(sid,iid,"todo",lid);if(!L||tdDone(L))return;
  if(tdCopy(L)){toast("It’s already on your list");return;}
  const t=today(),up={};
  up["momday/"+t+"/todos/sn"+lid]={text:mineText(L),done:false,ts:Date.now(),src:"season",sn:sid+"/"+(iid||"-")+"/"+lid};
  up[lineBase(L,"todo")+"/list"]=t;apply(up);toast("→ On your list today");repaint();
}
function snBooked(sid,iid){const it=idea(sid,iid);if(!it||!isIso(it.bookBy))return;const up={};up[base(sid,iid,hideOf(it))+"/booked"]=it.booked?null:true;apply(up);repaint();}

// ── 🍿 SEASONFOOD slice 4: food → the Kitchen (plan §4.7) ──────────────────────
// Reads the Kitchen's own data (kitMeals, kitPlan / kitPlanRec); writes it ONLY through the Kitchen's own functions.
function recipes(){try{return (typeof kitMeals!=="undefined"&&kitMeals)||{};}catch(e){return {};}}
function kRec(iso){try{if(typeof kitPlanRec==="function")return kitPlanRec(iso)||{};return ((typeof kitPlan!=="undefined"&&kitPlan)||{})[iso]||{};}catch(e){return {};}}
function sidesOf(iso){let p={};try{p=((typeof kitPlan!=="undefined"&&kitPlan)||{})[iso]||{};if(typeof kitSideStart==="function")return kitSideStart(p)||[];}catch(e){}return Array.isArray(p.sideList)?p.sideList:[];}   // the list kitSideRemove counts in
function recipeOf(L){const m=L.r.mid&&recipes()[L.r.mid];return m||null;}
function foodVal(L){return recipeOf(L)?{mid:L.r.mid}:{txt:String(L.r.name||"").slice(0,80)};}   // what goes on the Menu: the recipe, or the words
function foodSort(a,b){return (a.r.ts||0)-(b.r.ts||0)||String(a.r.name).localeCompare(String(b.r.name));}
function mealName(t){const m=SN_MEALS.find(x=>x[0]===t);return m?m[2].toLowerCase():"";}
function sameVal(x,v){if(!x||typeof x!=="object"||!v)return false;if(x.parts&&x.parts.main)x=x.parts.main;
  return v.mid?x.mid===v.mid:(!x.mid&&String(x.txt||"").trim().toLowerCase()===String(v.txt||"").trim().toLowerCase()&&!!String(v.txt||"").trim());}
function slotVal(rec,t){return t==="d"?((rec.mid||rec.txt)?{mid:rec.mid,txt:rec.txt}:null):(rec[t]||null);}
function slotName(rec,t){
  try{if(typeof kitRotRecName==="function"){const n=kitRotRecName(rec,t);if(n)return n;}}catch(e){}
  const v=slotVal(rec,t);if(!v)return "";const m=v.mid&&recipes()[v.mid];return m?(m.name||"a meal"):(v.txt||(v.parts?"a meal":(v.mid?"a meal":"")));
}
// Is this food really on the Menu there now? (v = what was put on; a placement is matched by what it put, so renaming the line
// or changing its recipe later never makes a real Menu entry look gone)
function menuAt(iso,t,side,v){if(side)return sidesOf(iso).some(x=>sameVal(x,v));return sameVal(slotVal(kRec(iso),t),v);}
function placeVal(p){return p&&p.mid?{mid:p.mid}:{txt:p&&p.txt};}
function menuDays(it){const t=today(),o=[];(it?whens(it):[]).forEach(w=>{if(w.d>=t&&o.indexOf(w.d)<0)o.push(w.d);});return o;}   // its days still to come, today counts
function nokit(){toast("The Kitchen isn’t ready — try again in a moment");}
function foodRow(L,showFor){
  const a="'"+esc(L.sid)+"','"+esc(L.iid)+"','"+esc(L.id)+"'",m=recipeOf(L),sec=!!(L.it&&hideOf(L.it)),D=menuDays(L.it),t=today(),mine=L.it?nightsOf(L.it):{};
  const bits=[];if(L.r.mid)bits.push(m?"📖 Kitchen recipe":"📖 recipe gone from the Kitchen — words now");if(sec)bits.push("🤫 stays off the Menu");
  if(showFor&&L.it)bits.push(esc((L.it.emoji?L.it.emoji+" ":"")+(L.it.t||"")));
  let h='<div class="sn-ln wrap"><button class="sn-lt" onclick="snLine(\'food\',\''+esc(L.iid)+'\',\''+esc(L.id)+'\')">'+esc(L.r.name)+(bits.length?'<small>'+bits.join(" · ")+'</small>':"")+'</button>';
  if(m)h+='<button class="sn-tool" onclick="snFoodShop('+a+')">🛒 Ingredients</button>';
  if(!sec)h+=D.length?'<button class="sn-tool" onclick="snMenu('+a+')">🍽 Menu</button>':'<span class="sn-chip">🍽 Menu waits for a day</span>';
  h+='</div>';
  const M=L.r.menu||{};
  Object.keys(M).filter(isIso).sort().forEach(iso=>{const p=M[iso];if(!p||typeof p!=="object")return;
    const on=menuAt(iso,p.s,!!p.side,placeVal(p)),late=iso<t,stray=on&&!late&&!mine[iso],ask=snAsk&&snAsk.key==="off/"+L.id+"/"+iso;
    const txt=!on?"Was on the Menu for "+fmtDay(iso)+" — not there now (changed in the Kitchen)"
      :(late?"Was on the Menu — ":"On the Menu — ")+fmtDay(iso)+", "+mealName(p.s)+(p.side?" (a side)":"")+(stray?" · still there, but it’s not one of this idea’s days now":"");
    const btn=!on?'<button class="sn-tool" onclick="snMenuOff('+a+',\''+iso+'\')">✕ Forget it</button>'
      :(late?"":'<button class="sn-tool" onclick="snMenuOff('+a+',\''+iso+'\')">'+(ask?"Tap again — that dinner’s sides come off too":"✕ Take it off the Menu")+'</button>');
    h+='<div class="sn-mn'+(!on||stray?" old":"")+'"><span>🍽 '+txt+'</span>'+btn+'</div>';});
  return h;
}
// The 🍿 Food view: every food with its day — a holiday menu at a glance.
function foodViewHTML(s){
  const all=lines(s.id,"food").filter(L=>!parked(L)&&L.it),by={};
  all.forEach(L=>{(by[L.iid]=by[L.iid]||{it:L.it,L:[]}).L.push(L);});
  const G=Object.keys(by).map(k=>Object.assign(by[k],{day:ideaDay(by[k].it)})).sort((a,b)=>String(a.day||"9999").localeCompare(String(b.day||"9999"))||(a.it.ts||0)-(b.it.ts||0));
  let h='<div class="sn-sub">Every food with its day. To add food, open an idea in 💡 Ideas. Nothing goes on the Menu or the Shopping List by itself.</div>',none=false;
  G.forEach(g=>{
    if(!g.day&&!none){none=true;h+='<div class="sn-gh2">Not scheduled yet</div>';}
    const more=menuDays(g.it).length-1;
    h+='<div class="sn-grp"><div class="sn-gh"><button class="sn-gt" onclick="snOpenIdea(\''+esc(g.it.id)+'\')">'+(g.day?fmtDay(g.day)+(more>0?" +"+more+" more":"")+" — ":"")+esc(g.it.emoji||"")+' <b>'+esc(g.it.t||"")+'</b> '+hideChip(g.it)+(eatTxt(g.it)?'<span class="sn-chip">⏱ eat '+eatTxt(g.it)+'</span>':"")+'</button><button class="sn-tool" onclick="snMeal(\''+esc(g.it.id)+'\')">⏱ Timeline</button></div>'   // BIGMEAL: ⏱ the meal's page
      +g.L.sort(foodSort).map(L=>foodRow(L,false)).join("")+'</div>';
  });
  if(!G.length)h+='<div class="sn-empty">No food yet. Open an idea in 💡 Ideas and tap ＋ Add food.</div>';
  return h;
}
// The food pop-up: a recipe from the Kitchen, or just words. Never a dead end when the Kitchen has no recipes yet.
function foodSheet(e,f,it,whose,isNew){
  const R=recipes(),ids=Object.keys(R).filter(k=>R[k]&&R[k].name).sort((a,b)=>String(R[a].name).localeCompare(String(R[b].name))),gone=!!(f.mid&&!R[f.mid]);
  let h='<div class="sn-h2">🍿 '+(isNew?"Add food":"Food")+'</div>'+whose;
  if(ids.length)h+='<div class="sn-form"><label class="sn-fl wide"><span>A recipe from the Kitchen (optional)</span><select onchange="snFoodMid(this.value)"><option value="">— no recipe, just words —</option>'
    +ids.map(k=>'<option value="'+esc(k)+'"'+(f.mid===k?" selected":"")+'>'+esc((R[k].emoji?R[k].emoji+" ":"")+R[k].name)+'</option>').join("")+'</select></label></div>';
  h+='<div class="sn-form">'+field("name","What food",ids.length?"Picked above, or type it":"Popcorn","","wide")+'</div>';
  if(gone)h+='<div class="sn-sub">📖 Its recipe was taken out of the Kitchen, so it is just words now. Pick another recipe, or keep the words.</div>';
  h+=ids.length?'<div class="sn-sub">With a recipe, 🛒 sends its ingredients to the Shopping List (you tick what you need). With words only, add what to buy as 🧺 supplies.</div>'
    :'<div class="sn-sub">No recipes in the Kitchen yet. That’s fine: type the food and it works the same. Recipes live in Mom’s Day ▸ 🍽 Meals ▸ 📚 Meal library. Add one there and you can pick it here.</div>';
  if(it&&hideOf(it))h+='<div class="sn-sub">🤫 This idea is a surprise, so its food stays on this page. It never goes on the Menu, because the whole family sees the Menu.</div>';
  return h;
}
function foodSave(e,f,L,b,up){
  const R=recipes(),name=String(f.name||"").trim().slice(0,80),mid=(f.mid&&(R[f.mid]||(L&&L.r.mid===f.mid)))?String(f.mid):"";
  if(!name){e.msg="Pick a recipe or type the food.";draw();return false;}
  if(!L){const rec={name,ts:Date.now()};if(mid)rec.mid=mid;up[b+rid("f")]=rec;}
  else{if(name!==L.r.name)up[b+e.id+"/name"]=name;if(mid!==(L.r.mid||""))up[b+e.id+"/mid"]=mid||null;}
  return true;
}
// 🛒 Ingredients: the Kitchen's own tick sheet for ONE recipe (what grFromRecipe opens), labelled like the supplies.
function snFoodShop(sid,iid,lid){
  const L=line(sid,iid,"food",lid),m=L&&recipeOf(L);if(!m)return;
  if(dry()){toast("Dry run — nothing is sent");return;}
  if(typeof grIngRows!=="function"||typeof grImpOpen!=="function"){toast("The Shopping List isn’t ready — try again in a moment");return;}
  grImpOpen("Add ingredients — "+(m.name||L.r.name),grIngRows([{lines:m.ing,lbl:shopLabel(sid,L.it)}]),"This recipe has no ingredients yet. Add them in 🍽 Meals ▸ 📚 Meal library.");
}
// 🍽 Put on the Menu: one of the idea's days still to come (the next one first) · dinner / breakfast / lunch / snack.
function snMenu(sid,iid,lid){
  const L=line(sid,iid,"food",lid);if(!L||!L.it)return;
  if(hideOf(L.it)){toast("🤫 A surprise’s food stays on this page");return;}
  const D=menuDays(L.it);if(!D.length){toast("It needs a day first — 📅 Schedule the idea");return;}
  const back=!!(snEdit&&snEdit.type==="idea"&&snEdit.id===iid);if(back&&!flush(iid))return;
  const M=L.r.menu||{},last=Object.keys(M).sort().map(k=>M[k]).filter(p=>p&&SN_MEALS.some(x=>x[0]===p.s)).pop();
  snAsk=null;snEdit={type:"menu",sid,iid,id:lid,back,day:D[0],slot:last?last.s:"d"};draw();
}
function snMenuDay(d){if(!snEdit||snEdit.type!=="menu"||!isIso(d))return;const it=idea(snEdit.sid,snEdit.iid);if(menuDays(it).indexOf(d)<0)return;snEdit.day=d;snEdit.msg="";draw();}
function snMenuSlot(t){if(!snEdit||snEdit.type!=="menu"||!SN_MEALS.some(x=>x[0]===t))return;snEdit.slot=t;snEdit.msg="";draw();}
function menuHere(L,d){const p=(L.r.menu||{})[d];return (p&&menuAt(d,p.s,!!p.side,placeVal(p)))?p:null;}   // already on the Menu that day (any meal)
function menuSheet(){
  const e=snEdit,L=line(e.sid,e.iid,"food",e.id),foot='<div class="sn-acts sn-foot"><button class="sn-tool" onclick="snCancel()">Cancel</button></div>';
  if(!L||!L.it)return '<div class="sn-sub">That food is gone.</div>'+foot;
  const D=menuDays(L.it),m=recipeOf(L);if(D.indexOf(e.day)<0)e.day=D[0]||"";
  let h='<div class="sn-h2">🍽 Put on the Menu — '+esc(L.r.name)+'</div><div class="sn-sub">For '+esc((L.it.emoji?L.it.emoji+" ":"")+(L.it.t||""))+". "+(m?"It goes on as the Kitchen’s recipe.":"It goes on as words (no recipe).")+'</div>';
  if(!e.day||hideOf(L.it))return h+'<div class="sn-empty">'+(hideOf(L.it)?"🤫 A surprise’s food stays on this page.":"It has no day still to come. 📅 Schedule the idea first.")+'</div>'+foot;
  h+='<div class="sn-lab">Which day</div><div class="sn-chips">'+D.map(d=>'<button class="sn-f'+(e.day===d?" on":"")+'" onclick="snMenuDay(\''+d+'\')">'+fmtDay(d)+'</button>').join("")+'</div>';
  h+='<div class="sn-lab">Which meal</div><div class="sn-chips">'+SN_MEALS.map(x=>'<button class="sn-f'+(e.slot===x[0]?" on":"")+'" onclick="snMenuSlot(\''+x[0]+'\')">'+x[1]+" "+x[2]+'</button>').join("")+'</div>';
  const rec=kRec(e.day),cur=slotName(rec,e.slot),sides=e.slot==="d"?sidesOf(e.day):[],busy=!!cur||sides.length>0,here=menuHere(L,e.day);
  const now=cur?esc(cur)+(sides.length?" + "+sides.length+" side"+(sides.length===1?"":"s"):""):(sides.length?sides.length+" side"+(sides.length===1?"":"s")+", no main dish":"nothing yet");
  h+='<div class="sn-sub"><b>'+fmtDay(e.day)+", "+mealName(e.slot)+' now:</b> '+now+'</div>';
  if(here)h+='<div class="sn-msg">It’s already on the Menu that day ('+mealName(here.s)+(here.side?", a side":"")+'). Take it off from the food’s row first to move it.</div>';
  else if(!busy)h+='<div class="sn-acts"><button class="sn-go" onclick="snMenuGo(\'put\')">🍽 Put it on</button></div>';
  else h+='<div class="sn-ask"><span>That spot already has '+now+'. What should happen?</span><button class="sn-tool" onclick="snMenuGo(\'replace\')">Replace it'+(sides.length?" (its sides come off too)":"")+'</button>'
    +(e.slot==="d"?'<button class="sn-tool" onclick="snMenuGo(\'side\')">＋ Add as a side</button>':"")+'<button class="sn-tool" onclick="snCancel()">Leave it</button></div>';
  return h+foot+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
// put = the spot is empty · replace = she chose it · side = a dinner side. NEVER a quiet overwrite: "put" on a busy spot asks instead.
function snMenuGo(how){
  const e=snEdit;if(!e||e.type!=="menu")return false;const L=line(e.sid,e.iid,"food",e.id);if(!L||!L.it||hideOf(L.it))return false;
  const d=e.day,t=e.slot,side=how==="side";
  if(menuDays(L.it).indexOf(d)<0||!SN_MEALS.some(x=>x[0]===t)||(side&&t!=="d")||menuHere(L,d))return false;
  if(dry()){toast("Dry run — nothing is sent");return false;}
  const rec=kRec(d),busy=!!slotName(rec,t)||(t==="d"&&sidesOf(d).length>0);
  if(how==="put"&&busy){e.msg="That spot has something on it now. Pick one of the choices.";draw();return false;}
  const v=foodVal(L);
  try{
    if(side){if(v.mid&&typeof kitSideAddMid==="function")kitSideAddMid(d,v.mid);else if(typeof kitSideChange==="function")kitSideChange(d,l=>l.some(x=>sameVal(x,v))?null:l.concat([v]));else{nokit();return false;}}
    else{if(typeof kitRotDaySet!=="function"){nokit();return false;}kitRotDaySet(d,t,v);}
  }catch(x){nokit();return false;}
  if(!menuAt(d,t,side,v)){e.msg="The Menu didn’t change.";draw();return false;}   // e.g. the Kitchen asked for a PIN first
  const p={s:t};if(side)p.side=true;Object.assign(p,v);const up={};up[lineBase(L,"food")+"/menu/"+d]=p;apply(up);
  toast("🍽 "+L.r.name+" → "+fmtDay(d)+", "+mealName(t)+(side?" (a side)":""));lineClose();return true;
}
// ✕ off the Menu — only what this food put there, and only if it is still there (else the planner just forgets it).
function snMenuOff(sid,iid,lid,iso){
  const L=line(sid,iid,"food",lid);if(!L)return;const p=(L.r.menu||{})[iso];if(!p)return;
  if(dry()){toast("Dry run — nothing is sent");return;}
  const v=placeVal(p),side=!!p.side,on=menuAt(iso,p.s,side,v);
  if(on){
    if(iso<today())return;
    if(side){if(typeof kitSideRemove!=="function"){nokit();return;}kitSideRemove(iso,sidesOf(iso).findIndex(x=>sameVal(x,v)));}
    else{if(typeof kitRotDaySet!=="function"){nokit();return;}
      const k="off/"+L.id+"/"+iso;if(p.s==="d"&&sidesOf(iso).length&&!(snAsk&&snAsk.key===k)){snAsk={key:k};repaint();return;}   // a dinner's sides come off with it: ask once
      kitRotDaySet(iso,p.s,null);}
    if(menuAt(iso,p.s,side,v)){snAsk=null;repaint();return;}   // the Kitchen didn't take it off (a PIN was asked) — keep the record
  }
  snAsk=null;const up={};up[lineBase(L,"food")+"/menu/"+iso]=null;apply(up);toast(on?"🍽 Taken off the Menu":"Forgotten");repaint();
}
// Deleting a food line, deleting or 🌙 parking its idea never touches the Menu — it says so.
function stillOn(Ls){
  const t=today(),A=[];Ls.forEach(L=>{const M=L.r.menu||{};Object.keys(M).filter(isIso).forEach(d=>{const p=M[d];if(p&&d>=t&&menuAt(d,p.s,!!p.side,placeVal(p)))A.push(fmtShort(d));});});
  if(A.length)toast("🍽 Its food is still on the Menu ("+A.join(", ")+"). Change it in 🍽 Meals if you want it off.");
  return A.length;
}

// ── 🔴 NOW on Home Base (Mom only; index.html's SEASONS block asks for this) ──
// Due = a to-do whose day is today or went by; a 🎟 book-by date within a week or past. Not for 🌙 or done ideas, not for a 📜 past
// season, and not a to-do that already sits on Mom's own list. A 🤫 surprise is only COUNTED here — a kid may walk past Home Base.
function nowItems(){
  const out=[];
  seasons().filter(s=>!s.closed).forEach(s=>{
    lines(s.id,"todo").forEach(L=>{if(parked(L)||(L.it&&L.it.did)||tdCopy(L)||(!dadWhy(L)&&dadCopy(L))||(!kidWhy(L)&&kidCopy(L)))return;const st=tdState(L);if(st==="late"||st==="due")out.push({k:"todo",sid:s.id,L,d:tdDue(L),late:st==="late",sec:!!(L.it&&hideOf(L.it))});});
    ideasOf(s.id).forEach(it=>{if(it.skip||it.did)return;const b=bookState(it);if(b==="late"||b==="soon")out.push({k:"book",sid:s.id,it,d:it.bookBy,late:b==="late",sec:!!hideOf(it)});});
  });
  return out.sort((a,b)=>String(a.d).localeCompare(String(b.d)));
}
function seasonNowLines(){
  const none={n:0,html:""};
  try{if(typeof momHere!=="function"||!momHere())return none;if(typeof _kioskD==="function"&&_kioskD())return none;}catch(e){return none;}
  snNowWant=true;snListen();if(!snLoaded)return none;
  syncSoon();   // SEASONJOBS: Home Base redraws when Dad's list or the planner changes — Dad's copies catch up here
  const G=gmItems(true);gmRemember();/* SNGEAR */const A=nowItems();if(!A.length&&!G.length)return none;
  const open=A.filter(x=>!x.sec),sec=A.concat(G).filter(x=>x.sec),row='display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:7px 10px;background:#f0fdfa;border-left:3px solid #2B7A78;border-radius:8px;margin-bottom:6px';
  const btn=(fn,lbl,solid)=>'<button onclick="'+fn+'" style="padding:4px 10px;border-radius:8px;border:'+(solid?"none;background:#16a34a;color:#fff":"1.5px solid #99f6e4;background:#fff;color:#0f766e")+';font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit">'+lbl+'</button>';
  const txt=(main,sub,late,full)=>'<span style="flex:1 1 '+(full?"100%":"170px")+';min-width:0;font-size:13px;font-weight:700">'+main+' <span style="font-weight:700;color:'+(late?"#b91c1c":"#6b6560")+'">· '+sub+'</span></span>';
  const when=x=>{const n=daysTo(today(),x.d);return x.late?"overdue · "+fmtDay(x.d):(n===0?"today":(n===1?"tomorrow":fmtDay(x.d)));};
  let h='<div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:10px 0 6px">🎉 Seasons &amp; Events</div>';
  open.slice(0,SN_NOW_MAX).forEach(x=>{
    if(x.k==="todo"){const L=x.L,a="'"+esc(L.sid)+"','"+esc(L.iid)+"','"+esc(L.id)+"'",w=L.r.who&&L.r.who!=="mom"?who(L.r.who).name+" · ":"";
      h+='<div style="'+row+'">'+txt("✅ "+esc(L.r.t)+' <span style="color:#6b6560">· '+esc(L.it?(L.it.t||""):((season(L.sid)||{}).name||""))+'</span>',esc(w)+when(x),x.late,true)+btn("snTodoMine("+a+")","→ My list today")+btn("snTodoTick("+a+")","✓ Done",true)+'</div>';}
    else h+='<div style="'+row+'">'+txt("🎟 Book "+esc(x.it.t||""),"by "+fmtDay(x.d)+(x.late?" — late":""),x.late)+btn("snBooked('"+esc(x.sid)+"','"+esc(x.it.id)+"')","✓ Booked",true)+'</div>';
  });
  const more=Math.max(0,open.length-SN_NOW_MAX),first=(sec[0]||open[SN_NOW_MAX]||open[0]);h+=gmNowHTML(G,row,btn,txt);/* SNGEAR */
  if(more||sec.length)h+='<div style="'+row+'">'+'<span style="flex:1 1 170px;min-width:0;font-size:13px;font-weight:700">'+[more?"+"+more+" more":"",sec.length?"🤫 "+sec.length+" surprise thing"+(sec.length===1?" needs":"s need")+" you":""].filter(Boolean).join(" · ")+'</span>'
    +btn("snNowOpen('"+esc(first.sid)+"'"+(first.k==="gear"?",'sup'":"")/* SNGEAR */+")","Open ›")+'</div>';
  return {n:A.length+G.length,html:h};
}
function snNowOpen(sid,v){if(sid&&season(sid)){snSid=sid;try{HA_LS.setItem("ha_sn_sid",sid);}catch(e){}}snView=(v==="sup"||v==="try")?v:"todo"/* SNGEAR */;snEdit=null;snAsk=null;try{if(typeof mpGoto==="function")mpGoto("seasons");}catch(e){}
  if(v==="try")try{setTimeout(()=>{const x=document.getElementById("sn-try");if(x&&x.scrollIntoView)x.scrollIntoView();},80);}catch(e){}}   // SNGEAR: a phone opens on the list, not on the plan's header

// ── 🍗 BIGMEAL slice 1: an idea's ⏱ Cooking timeline lives in its own lazy file, bigmeal.js (PLAN_holiday_menu_2026-11-24.md) ──
// This file only opens it: the chips, the two ⏱ buttons, the loader, and window._snApi — the planner's own readers and its ONE write
// door apply(), handed to bigmeal.js on purpose (it never reads _snTest). bigmeal.js has no database call of its own.
// If bigmeal.js can't load, the planner works exactly as before; a toast says so and the next tap tries again.
function eatTxt(it){const m=/^(\d{1,2}):(\d{2})$/.exec(String(((it||{}).meal||{}).eat||""));if(!m||+m[1]>23||+m[2]>59)return "";const h=+m[1];return (h%12||12)+":"+m[2]+" "+(h>=12?"PM":"AM");}
function bmHook(){try{if(typeof window.bmRefresh==="function")window.bmRefresh();}catch(e){}}
let bmLoading=false,bmThen=null;
function bmLoad(then){
  if(typeof window.bmOpen==="function"){then();return;}
  bmThen=then;if(bmLoading)return;bmLoading=true;
  const s=document.createElement("script");let gh=false;try{gh=/github\.io$/.test(location.hostname);}catch(e){}
  s.src=gh?("bigmeal.js?v="+Date.now()):"bigmeal.js";
  s.onload=()=>{bmLoading=false;const f=bmThen;bmThen=null;if(f&&typeof window.bmOpen==="function")f();};
  s.onerror=()=>{bmLoading=false;bmThen=null;toast("Couldn’t load the cooking timeline. Check the internet and tap again.");};
  document.head.appendChild(s);
}
function snMeal(iid){
  const sid=curSid();if(!sid||!idea(sid,iid))return;
  if(snEdit&&snEdit.type==="idea"&&snEdit.id===iid){if(!flush(iid))return;snEdit=null;snAsk=null;draw();}   // keep what she typed in the idea first
  bmLoad(()=>{try{window.bmOpen(sid,iid);}catch(e){}});
}

// SNGIFTS_START — 🎁 an event and the people who get presents at it (Andrew's ask 2026-12-25: the give date "linked to the events and season and
// events and vice versa"). gifts.js keeps the link (gifts/give/<holiday>/<person>, never in seasons/, which the kids' page reads) and does
// every write; this page asks it who is linked, shows them with what's left, and hands it a tap. In turn gifts.js asks here for the events and
// their days (snGiftEvents / snGiftEvent). Mom only; names of presents never show here.
function gtOk(){try{return !kidsDev()&&typeof momHere==="function"&&!!momHere()&&!(typeof _kioskD==="function"&&_kioskD())&&!(typeof areaOn==="function"&&!areaOn("budget"));}catch(e){return false;}}
function gtPeople(sid,iid){   // null = the gift list isn't in yet (it is loaded, and calls snGiftRepaint)
  if(!gtOk())return null;if(typeof window.giftEvPeople!=="function"){try{if(typeof giftsLoad==="function")giftsLoad();}catch(e){}return null;}
  try{return window.giftEvPeople(sid,iid||"");}catch(e){return null;}
}
function gtChip(it){const L=gtPeople(it.sid,it.id);if(!L||!L.length)return "";const n=L.reduce((a,x)=>a+x.open,0);return '<span class="sn-chip">🎁 '+L.map(x=>esc(x.name)).join(", ")+(n?" · "+n+" to give":"")+'</span>';}
function gtHead(s){const L=gtPeople(s.id,"");return L&&L.length?'<div class="sn-line">🎁 Presents for '+L.map(x=>esc(x.name)+(x.txt?" ("+esc(x.txt)+")":"")).join(", ")+'</div>':"";}
function gtInner(sid,iid){
  const L=gtPeople(sid,iid);if(!L)return '<div class="sn-sub">Opening the gift list…</div>';const C=window.giftEvChoices(sid,iid),a="'"+esc(sid)+"','"+esc(iid)+"'";
  return L.map(x=>'<div class="sn-when"><span><b>'+esc(x.name)+'</b> · '+esc(x.occ)+' — '+(x.txt?esc(x.txt):!x.all?"nothing yet":x.open?"all ready":"all given ✅")+'</span><button class="sn-tool" onclick="snGiftGo(\''+esc(x.oid)+'\',\''+esc(x.pid)+'\')">Open</button><button class="sn-tool" onclick="snGiftLink('+a+',\''+esc(x.oid)+'\',\''+esc(x.pid)+'\',0)">✕</button></div>').join("")
    +(C&&C.people.length?'<select class="sn-gtsel" onchange="if(this.value)snGiftLink('+a+',\''+esc(C.oid)+'\',this.value,1)"><option value="">＋ A person or group who gets presents here ('+esc(C.occ)+')…</option>'+C.people.map(p=>'<option value="'+esc(p.pid)+'">'+esc(p.name)+'</option>').join("")+'</select>':"");
}
function gtBox(sid,iid){return gtOk()?'<div class="sn-lab">🎁 Presents <small>— this day becomes their give date</small></div><div id="sn-gt">'+gtInner(sid,iid)+'</div>':"";}
function gtAt(){return !snEdit||!snEdit.id?null:snEdit.type==="idea"?[snEdit.sid,snEdit.id]:snEdit.type==="season"?[snEdit.id,""]:null;}
function gtPaint(){const at=gtAt();if(!at)return;try{const b=document.getElementById("sn-gt");if(b)b.innerHTML=gtInner(at[0],at[1]);}catch(e){}}   // only this box: the pop-up keeps its place and what she typed
function snGiftRepaint(){if(!onPage()||!snLoaded)return;if(snEdit)gtPaint();else draw();}
function snGiftLink(sid,iid,oid,pid,on){try{window.giftEvLink(oid,pid,sid,iid,!!on);}catch(e){}gtPaint();}
function snGiftGo(oid,pid){if(snEdit&&snEdit.type==="idea"&&!flush(snEdit.id))return;snEdit=null;snAsk=null;try{window.giftEvOpen(oid,pid);}catch(e){}}
// what gifts.js asks
function gtDay(sid,iid){if(iid)return ideaDay(idea(sid,iid));const s=season(sid)||{};return isIso(s.start)?s.start:"";}
function gtName(sid,iid){const x=iid?idea(sid,iid):season(sid);return x?((x.emoji?x.emoji+" ":"")+(iid?x.t||"(no name)":x.name||"")).trim():"";}
function snGiftEvent(sid,iid){if(!gtOk())return null;snListen();if(!snLoaded)return null;return (iid?idea(sid,iid):season(sid))?{label:gtName(sid,iid),day:gtDay(sid,iid)}:{gone:true};}
function snGiftEvents(){   // every open event, then its ideas that aren't done or 🌙
  if(!gtOk())return null;snListen();if(!snLoaded)return null;const out=[];
  seasons().filter(s=>!s.closed).forEach(s=>{out.push({id:s.id+"/",label:gtName(s.id,""),day:gtDay(s.id,"")});
    ideasOf(s.id).filter(it=>!it.skip&&!it.did).map(it=>({id:s.id+"/"+it.id,sub:true,label:gtName(s.id,it.id),day:ideaDay(it)})).sort((a,b)=>String(a.day||"9999").localeCompare(String(b.day||"9999"))).forEach(x=>out.push(x));});
  return out;
}
function snGiftOpen(sid,iid){if(!gtOk()||!season(sid))return;snSid=sid;try{HA_LS.setItem("ha_sn_sid",sid);}catch(e){}snView="ideas";snEdit=null;snAsk=null;try{mpGoto("seasons");}catch(e){}if(iid&&idea(sid,iid))snOpenIdea(iid);}
function gtHook(){try{if(typeof window.gfGiveRepaint==="function")window.gfGiveRepaint();}catch(e){}}
Object.assign(window,{snGiftRepaint,snGiftLink,snGiftGo,snGiftEvent,snGiftEvents,snGiftOpen});
// SNGIFTS_END

// ── loading: only for Mom — when this page is opened, or when Home Base asks for its 🔴 NOW lines ──
function onPage(){try{return typeof tab!=="undefined"&&tab==="moms-plan"&&typeof mpSubView!=="undefined"&&mpSubView==="seasons";}catch(e){return false;}}
function snListen(){
  if(snOn)return;snOn=true;
  if(typeof db==="undefined"||!db){snLoaded=true;return;}
  const got=()=>{if(++snGot>=2&&!snLoaded){snLoaded=true;if(snNowWant)homeRepaint();}if(snLoaded&&onPage()&&!snEdit)draw();if(snLoaded)gtHook();};   // SNGIFTS · Home Base asked for its lines → repaint it ONCE when the data is in
  let a=false,b=false;
  try{db.ref("dadday").once("value",()=>{snDdFresh=true;syncSoon();});}catch(e){}   // SEASONJOBS fix: wait for the server's answer for Dad's list (the app's own listener keeps daddayData current after)
  db.ref("seasons").on("value",s=>{snData=s.val()||{};if(!a){a=true;got();}else{if(onPage()&&!snEdit)draw();gtHook();}if(snLoaded)syncSoon();gmRemember();/* SNGEAR */bmHook();});
  db.ref("seasonSecret").on("value",s=>{snSecret=s.val()||{};if(!b){b=true;got();}else{if(onPage()&&!snEdit)draw();gtHook();}if(snLoaded)syncSoon();gmRemember();/* SNGEAR */bmHook();});
  if(kidPageOk())db.ref("seasonJobs").on("value",s=>{snJobs=s.val()||{};snJobsOk=true;if(snLoaded){if(onPage()&&!snEdit)draw();syncSoon();}bmHook();});   // SEASONJOBS step B: the kids' ticks come back here
}
const SN_CSS=`
.sn-wrap{padding:10px 12px 40px;max-width:760px;margin:0 auto;font-family:'DM Sans',sans-serif}
.sn-gtsel{width:100%;padding:8px;border:1.5px solid var(--border);border-radius:10px;font-family:inherit;font-size:13px;background:#fff;margin:2px 0 6px}
.sn-title{font-family:'Fraunces',serif;font-size:22px;font-weight:700;margin:8px 0 8px}
.sn-h2{font-family:'Fraunces',serif;font-size:20px;font-weight:700;margin:4px 34px 6px 0}
.sn-sub{font-size:12.5px;color:var(--muted);line-height:1.45;margin:4px 0 10px}
.sn-occs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.sn-occ{padding:7px 12px;border-radius:99px;border:1.5px solid var(--border);background:#fff;font-weight:800;font-size:12.5px;cursor:pointer;font-family:inherit;color:#475569}
.sn-occ.on{background:#2B7A78;color:#fff;border-color:#2B7A78}
.sn-card{background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(43,122,120,.13);overflow:hidden;margin-bottom:10px}
.sn-start{text-align:center;padding:20px 16px}
.sn-start .sn-h2{margin-right:0}
.sn-kinds{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin-top:10px}
.sn-kind{border:1.5px solid var(--border);background:#fff;border-radius:12px;padding:12px 8px;font-size:24px;cursor:pointer;font-family:inherit;color:#0f172a}
.sn-kind span{display:block;font-size:12.5px;font-weight:800;margin-top:4px}
.sn-hd{display:flex;align-items:center;gap:10px;padding:10px 14px;color:#fff;font-weight:800;font-size:15px;background:#2B7A78}
.sn-hdt{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px}
.sn-days{font-size:11.5px;font-weight:700;opacity:.92}
.sn-hdb{flex:none;background:rgba(255,255,255,.92)!important}
.sn-bd{padding:8px 14px 12px}
.sn-line{font-size:13px;margin-top:5px;line-height:1.45}
.sn-picks{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}
.sn-pl{font-size:11px;font-weight:800;color:#64748b;margin-right:2px}
.sn-pick{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;border:1.5px solid var(--border);border-radius:99px;padding:2px 9px;white-space:nowrap}
.sn-pick i{width:9px;height:9px;border-radius:50%;display:inline-block}
.sn-pick.warn{border-color:#f59e0b;background:#fffbeb;color:#92400e}
.sn-add{background:#fff;border:1.5px solid var(--border);border-radius:12px;padding:8px;margin-bottom:10px}
.sn-addrow{display:flex;gap:6px}
.sn-addrow input{flex:1;min-width:0;font:inherit;font-size:15px;padding:9px 10px;border:1.5px solid var(--border);border-radius:9px}
.sn-forrow{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:7px}
.sn-pchip{border:1.5px solid var(--c);color:var(--c);background:#fff;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit}
.sn-pchip.on{background:var(--c);color:#fff}
.sn-wp{display:inline-flex;align-items:center;gap:2px}
.sn-star{border:none;background:none;font-size:18px;cursor:pointer;padding:2px 4px;color:#94a3b8;line-height:1}
.sn-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.sn-f{padding:5px 10px;border-radius:99px;border:1.5px solid var(--border);background:#fff;font-weight:800;font-size:12px;cursor:pointer;font-family:inherit;color:#475569}
.sn-f.on{background:#DEF2F1;color:#1f5e5c;border-color:#2B7A78}
.sn-item{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;background:#fff;border:1.5px solid var(--border);border-radius:10px;padding:8px 10px;margin-bottom:6px}
.sn-item.dim{opacity:.6}
.sn-ib{flex:1 1 200px;min-width:0;text-align:left;background:none;border:none;padding:0;cursor:pointer;font:inherit;color:inherit}
.sn-ia{display:flex;gap:5px;margin-left:auto}
.sn-it{font-size:14px;line-height:1.3}
.sn-im{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:5px;align-items:center}
.sn-note{font-size:11.5px;color:#64748b;margin-top:4px;white-space:pre-wrap}
.sn-who{font-size:10.5px;font-weight:800;color:#fff;border-radius:99px;padding:1px 8px;white-space:nowrap}
.sn-chip{font-size:10px;font-weight:700;border:1px solid #cbd5e1;color:#475569;border-radius:99px;padding:1px 7px;white-space:nowrap}
.sn-chip.sec{border-color:#a78bfa;color:#6d28d9;background:#f5f3ff}
.sn-st{font-size:12px;font-weight:800}
.sn-st.todo{color:#b45309}.sn-st.sched{color:#0f766e}.sn-st.past{color:#b45309}.sn-st.done{color:#15803d}.sn-st.skip{color:#64748b}
.sn-tool{border:1.5px solid var(--border);background:#fff;border-radius:9px;padding:6px 10px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;color:#0f172a;white-space:nowrap}
.sn-go{border:none;background:#2B7A78;color:#fff;border-radius:9px;padding:7px 12px;font-size:12.5px;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap}
.sn-save{background:#111827;color:#fff;border-color:#111827;padding:8px 16px}
.sn-del{margin-left:auto;color:#b91c1c}
.sn-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
.sn-foot{border-top:1px solid #f1f5f9;padding-top:10px;margin-top:12px}
.sn-empty{padding:10px;text-align:center;color:var(--muted);font-size:12.5px}
.sn-msg{margin-top:8px;font-size:12.5px;font-weight:700;color:#b45309}
.sn-lab{font-size:12px;font-weight:800;margin:12px 0 5px}
.sn-lab small{font-weight:600;color:#64748b}
.sn-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.sn-check{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;margin-top:10px}
.sn-when{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;margin-bottom:5px}
.sn-when span{flex:1}
#sn-sheet{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:300;display:flex;align-items:flex-end;justify-content:center}
.sn-sh{position:relative;background:#fff;width:100%;max-width:640px;max-height:90vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px 28px;box-sizing:border-box;font-family:'DM Sans',sans-serif}
.sn-x{position:absolute;right:12px;top:10px;border:none;background:var(--bg);border-radius:99px;width:32px;height:32px;font-size:15px;cursor:pointer}
.sn-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px 10px;margin-top:6px}
.sn-fl{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:var(--muted);margin-top:6px}
.sn-fl.wide{grid-column:1/-1}
.sn-hold{grid-column:1/-1;display:flex;gap:6px;align-items:center;cursor:pointer;font-size:13px;font-weight:600;color:#0f172a}
.sn-holdwhy{grid-column:1/-1;font-size:11px;margin:-4px 0 2px}.sn-holdwhy.no{color:#b91c1c;font-weight:700}
.sn-fl input,.sn-fl select,.sn-fl textarea{font:inherit;font-size:14px;font-weight:500;color:#0f172a;padding:8px 9px;border:1.5px solid var(--border);border-radius:9px;background:#fff;font-family:inherit;width:100%;box-sizing:border-box}
.sn-daylist{margin-top:8px;display:flex;flex-direction:column;gap:5px}
.sn-day{display:flex;flex-direction:column;gap:2px;text-align:left;border:1.5px solid var(--border);border-radius:10px;background:#fff;padding:8px 10px;cursor:pointer;font-family:inherit;color:#0f172a}
.sn-day b{font-size:13.5px}
.sn-day span{font-size:11.5px;color:#475569;line-height:1.4}
.sn-day i{font-style:normal;color:#64748b}
.sn-day em{font-style:normal;font-weight:800;color:#b45309}
.sn-day.open{border-color:#86efac;background:#f0fdf4}
.sn-day.open span{color:#15803d;font-weight:700}
.sn-day.cur{border-color:#2B7A78;border-width:2.5px}
.sn-day.pick{border-color:#2B7A78;border-width:2.5px;background:#DEF2F1}
.sn-day.had{opacity:.6;cursor:default}
.sn-modes{margin-top:12px}.sn-n{align-items:center}.sn-n b{min-width:28px;text-align:center;font-size:15px}
.sn-f:disabled,.sn-go:disabled{opacity:.45;cursor:default}
.sn-views{display:flex;gap:6px;margin-bottom:10px}
.sn-v{flex:1;min-width:0;padding:7px 4px;border-radius:10px;border:1.5px solid var(--border);background:#fff;font-weight:800;font-size:12.5px;cursor:pointer;font-family:inherit;color:#475569}
.sn-v small{display:block;font-size:10.5px;font-weight:700;color:#64748b;margin-top:1px}
.sn-v.late small{color:#b91c1c}
.sn-v.on{background:#2B7A78;color:#fff;border-color:#2B7A78}
.sn-v.on small{color:#d1fae5}
.sn-ln{display:flex;align-items:center;gap:6px;padding:6px 0;border-top:1px solid #f1f5f9}
.sn-ln.dim{opacity:.55}
.sn-tick{flex:none;border:none;background:none;font-size:21px;line-height:1;cursor:pointer;padding:2px 4px;color:#475569;font-family:inherit}
.sn-tick.on{color:#15803d}
.sn-lt{flex:1;min-width:0;text-align:left;background:none;border:none;padding:0;cursor:pointer;font:inherit;font-size:13.5px;color:inherit}
.sn-lt small{display:block;font-size:11px;color:#64748b;font-weight:600;margin-top:1px}
.sn-ln.late .sn-lt small{color:#b91c1c;font-weight:800}
.sn-ask{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:9px;padding:7px 9px;margin:2px 0 6px;font-size:12.5px;font-weight:700;color:#92400e}
.sn-ask span{flex:1 1 100%}
.sn-grp{background:#fff;border:1.5px solid var(--border);border-radius:10px;padding:6px 10px;margin-bottom:8px}
.sn-grp .sn-acts{margin:6px 0 2px}
.sn-gh{display:flex;align-items:center;gap:8px;padding:2px 0 4px}
.sn-gt{flex:1;min-width:0;text-align:left;background:none;border:none;padding:0;font:inherit;font-size:13.5px;cursor:pointer;color:inherit}
.sn-gh2{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#64748b;margin:12px 0 6px}
.sn-gh2.late{color:#b91c1c}
.sn-chip.kid{border-color:#93c5fd;color:#1d4ed8;background:#eff6ff}
.sn-chip.dad{white-space:normal;flex:0 1 auto;max-width:150px;line-height:1.3;padding:2px 7px}
.sn-ln.wrap{flex-wrap:wrap}
.sn-mn{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin:-2px 0 6px 6px;font-size:11.5px;font-weight:700;color:#166534}
.sn-mn.old{color:#92400e}.sn-mn .sn-tool{padding:2px 8px;font-size:11px}
.sn-secnote{flex:1 0 100%;font-size:11px;font-weight:700;color:#6d28d9;padding:0 0 0 34px;line-height:1.35}
.sn-kids{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:10px;padding-top:8px;border-top:1px solid #f1f5f9;font-size:12.5px;line-height:1.4;color:#475569}
.sn-kids span{flex:1 1 200px}
.sn-kids.on span{color:#0f766e}
.sn-chip.warn{border-color:#f59e0b;color:#92400e;background:#fffbeb}
.sn-gm{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 2px}
.sn-gm>span{flex:0 0 96px;font-size:12px;font-weight:700;color:#64748b}
.sn-gt1{padding:8px 0;border-top:1px solid #f1f5f9}.sn-gt1:first-child{border-top:none}
.sn-gt1 .sn-lt{width:100%}
.sn-gsz{width:90px;font:inherit;font-size:14px;padding:6px 8px;border:1.5px solid var(--border);border-radius:9px}
`;
// OUTING_START — 🎈 an "Outing / get-together" plan with 💵 Cost: who's coming, what it costs, the split, a picture to send, and
// who has paid. Her words 2026-12-02 (another family's mom): "wanted to plan … a painting night with cheeses and wines … But she
// doesn't want to get stuck with a bill, so it would be really cool if she could come up with almost like a projected budget, and
// then be able to split the cost and then be able to screenshot it and show everyone how much it would cost … maybe that's like a
// date planner … But they can also be laid into vacations and into holidays." That mom's answers 2026-12-03: extended family nights ·
// split evenly PER ADULT · lines are supplies, food and drinks · money only · the picture shows the total, each person's or household's
// share, the date and the place · afterwards: who has paid her, what she really spent, what is left over or short · "I cover small
// differences, tell me if it's big" · an outing can sit inside a bigger plan and show in both places. Approved by Mom (the app's
// owner) 2026-12-03: "Yes, both".
// MOM ONLY (this page already is; every write here also checks momHere). THE APP NEVER MOVES MONEY and stores no payment details —
// a "paid" tick is only her note that someone paid her.
// Data — ALL of it under the outing's own whole-plan node, seasons/extra/<sid>/out, which the kids' page (seasonkid.js) never reads
// (it reads seasons/list and seasons/ideas/<sid> only), so no amount, name or note can reach a kid's device:
//   who/<wid>    {name, ad:<adults 0–99>, kd:<kids 0–99>, note?, ts}  + paid?:<dollars>   a household or person (kids never pay)
//   cost/<cid>   {t, est:<dollars>, ts}  + real?:<dollars>                                  a line: what, the estimate, later the real amount
//   mode         "house" | null (null = evenly per adult, her default)
//   place        the place line on the picture
//   final        true | null — "costs are final": the picture stops saying "estimate"
//   lines        true | null — the picture also lists what it pays for (off by default)
//   cover        <dollars> | null — "I cover differences up to $N per adult" (null = $5)
//   re           {share, total, mode, ts} | null — the new share she put on the picture after a big difference
//   partOf       <another plan's sid> | null — "Part of…": the link lives on the outing ONLY; the bigger plan only reads it
//   asked/<sid>  true — the "This falls inside <plan>" offer was answered once (yes or no), so it is never asked again
// Every write is a targeted leaf (or one new record) through outApply() → apply(): SN_OK already admits seasons/extra/<sid>/…, and
// OUT_OK narrows it to exactly the leaves above. Nothing new loads: it rides the planner's own "seasons" listener.
// "Kids can see this plan" is the planner's own seasons/list/<sid>/kids (snKids), off until she taps it; the cost never shows to kids.
// Shares are whole dollars, rounded UP (worked in cents): per adult = ⌈total ÷ adults⌉, a row pays adults × share; per household =
// ⌈total ÷ households with an adult⌉. A row with no adults pays nothing in either mode.
SN_KINDS.push(["outing","🎈","Outing / get-together"]);
const OUT_COVER=5, OUT_MAX=99;
const OUT_OK=/^seasons\/extra\/[^\/]+\/out\/(who\/[^\/]+(\/(name|ad|kd|note|paid))?|cost\/[^\/]+(\/(t|est|real))?|mode|place|final|lines|cover|re|partOf|asked\/[^\/]+)$/;
const OUT_STARTERS=["Supplies","Food","Drinks"];
function isOut(s){return !!s&&s.kind==="outing";}
function outMom(){return !(typeof momHere==="function"&&!momHere());}
function outB(sid){return "seasons/extra/"+sid+"/out/";}
function outRec(sid){const o=((snData.extra||{})[sid]||{}).out;return (o&&typeof o==="object")?o:{};}
function outList(o){o=o||{};return Object.keys(o).filter(id=>o[id]&&typeof o[id]==="object").map(id=>Object.assign({id},o[id])).sort((a,b)=>(a.ts||0)-(b.ts||0)||String(a.id).localeCompare(String(b.id)));}
function outRows(sid){return outList(outRec(sid).who);}
function outLines(sid){return outList(outRec(sid).cost);}
function cents(v){if(v==null)return null;const t=String(v).replace(/[$,\s]/g,"");if(t==="")return null;const n=Number(t);return (isFinite(n)&&n>=0&&n<=1e6)?Math.round(n*100):null;}
function outInt(v){const n=Math.floor(+v);return (isFinite(n)&&n>0)?Math.min(n,OUT_MAX):0;}
function intOk(v){const t=String(v==null?"":v).trim();if(t==="")return 0;if(!/^\d{1,2}$/.test(t))return null;return +t;}
function money(c){c=Math.round(+c||0);const neg=c<0;c=Math.abs(c);const d=Math.floor(c/100),r=c%100;return (neg?"−":"")+"$"+String(d).replace(/\B(?=(\d{3})+(?!\d))/g,",")+(r?"."+(r<10?"0":"")+r:"");}
function plural(n,w){return n+" "+w+(n===1?"":"s");}
function outMode(sid){return outRec(sid).mode==="house"?"house":"adult";}
function outCover(sid){const c=cents(outRec(sid).cover);return c==null?OUT_COVER*100:c;}   // in cents
// Everything the cost screen and the picture say, worked out from the record each time — never stored.
function outCalc(sid){
  const O=outRec(sid),R=outRows(sid),C=outLines(sid),mode=outMode(sid);
  const adults=R.reduce((n,r)=>n+outInt(r.ad),0),kids=R.reduce((n,r)=>n+outInt(r.kd),0),houses=R.filter(r=>outInt(r.ad)>0).length;
  const units=mode==="house"?houses:adults,shareOf=c=>units?Math.ceil(c/(units*100)):0;
  const estC=C.reduce((n,c)=>n+(cents(c.est)||0),0),realN=C.filter(c=>cents(c.real)!=null).length;
  const realC=C.reduce((n,c)=>{const r=cents(c.real);return n+(r!=null?r:(cents(c.est)||0));},0);   // what it really comes to (a line not bought yet counts at its estimate)
  const spentC=C.reduce((n,c)=>n+(cents(c.real)||0),0);   // what she has really spent so far
  const re=(O.re&&typeof O.re==="object"&&O.re.mode===mode&&outInt(O.re.share)>0&&cents(O.re.total)!=null)?O.re:null;
  const estShare=shareOf(estC),share=re?Math.floor(+re.share):estShare,totalC=re?cents(re.total):estC;
  const owe=r=>outInt(r.ad)>0?(mode==="house"?share:outInt(r.ad)*share):0;   // whole dollars
  const collectC=share*units*100,paidC=R.reduce((n,r)=>n+(cents(r.paid)||0),0);
  const gapC=realN?realC-collectC:0,coverC=outCover(sid),newShare=shareOf(realC);
  const big=gapC>0&&adults>0&&gapC>coverC*adults;   // her rule: at or under $N per adult → she covers it; over → tell everyone
  return {mode,adults,kids,houses,units,estC,realN,realC,spentC,re,estShare,share,totalC,owe,collectC,paidC,gapC,coverC,newShare,big,final:!!O.final,
    unpaid:R.filter(r=>owe(r)>0&&cents(r.paid)==null)};
}
// The outing's day: its scheduled event (the next one still to come, else the last), else the plan's own start date.
function outDate(sid){
  const W=[];ideasOf(sid).filter(it=>!it.skip).forEach(it=>whens(it).forEach(w=>W.push(w)));W.sort((a,b)=>a.d.localeCompare(b.d)||byTime(a,b));
  const t=today(),up=W.filter(w=>w.d>=t)[0],w=up||W[W.length-1];if(w)return {d:w.d,time:w.time||""};
  const s=season(sid);return (s&&isIso(s.start))?{d:s.start,time:""}:null;
}
function outParent(s){const p=outRec(s.id).partOf;const P=(p&&typeof p==="string"&&p!==s.id)?season(p):null;return (P&&!isOut(P))?P:null;}
function outBigs(s){return seasons().filter(x=>x.id!==s.id&&!isOut(x));}   // the plans an outing may sit inside (never another outing)
function outOffer(s){   // "This falls inside <plan> — show it there too?" — once per plan, only while there is no link
  if(!isOut(s)||outParent(s)||s.closed)return null;const D=outDate(s.id),A=outRec(s.id).asked||{};if(!D)return null;
  return outBigs(s).filter(x=>!x.closed&&!A[x.id]&&isIso(x.start)&&isIso(x.end)&&x.start<=D.d&&D.d<=x.end)[0]||null;
}
function outKidsOf(s){return seasons().filter(x=>isOut(x)&&x.id!==s.id&&outRec(x.id).partOf===s.id);}   // a bigger plan's outings
function outApply(up){
  if(!outMom())return false;const P=Object.keys(up);
  if(!P.length||P.some(p=>!OUT_OK.test(p))){try{console.warn("seasons: outing refused a write",P);}catch(e){}return false;}
  return apply(up);
}
function outCur(){const s=season(curSid());return isOut(s)?s:null;}
// ── drawing ──
function outTab(s){const K=outCalc(s.id);return K.share?money(K.share*100)+(K.mode==="house"?" each":" a head"):"";}
function outHead(s){
  let h="";
  if(!isOut(s)){const O=outKidsOf(s);
    if(O.length)h+='<div class="sn-outs"><span class="sn-pl">🎈 Outings in this plan</span>'+O.map(o=>{const D=outDate(o.id);return '<button class="sn-occ" onclick="snPick(\''+esc(o.id)+'\')">'+esc(o.emoji||"🎈")+" "+esc(o.name||"")+(D?" · "+fmtShort(D.d):"")+'</button>';}).join("")+'</div>';
    return h;}
  const P=outParent(s),off=outOffer(s);
  if(P||outBigs(s).length)h+='<div class="sn-line">🔗 '+(P?'Part of <b>'+esc((P.emoji||"🎉")+" "+(P.name||""))+'</b>':'Not part of a bigger plan')+' <button class="sn-tool" onclick="snOutPartOpen()">'+(P?"Change":"Part of…")+'</button></div>';
  if(off)h+='<div class="sn-ask"><span>This falls inside '+esc((off.emoji||"🎉")+" "+(off.name||""))+' — show it there too?</span><button class="sn-go" onclick="snOutOffer(\''+esc(off.id)+'\',1)">Yes, show it there</button><button class="sn-tool" onclick="snOutOffer(\''+esc(off.id)+'\',0)">No</button></div>';
  if(!s.closed&&kidPageOk()&&roster().length)h+='<div class="sn-kids'+(s.kids?" on":"")+'"><span>'+(s.kids?"🧒 <b>Kids can see this plan</b> in Kids’ Corner ▸ ✨ Our plans. Never the cost.":"🧒 Kids can’t see this plan.")+'</span>'
    +'<button class="sn-tool" onclick="snKids()">'+(s.kids?"Hide it from the kids":"Kids can see this plan")+'</button></div>';
  return h;
}
function costViewHTML(s){
  const sid=s.id,O=outRec(sid),K=outCalc(sid),R=outRows(sid),C=outLines(sid),house=K.mode==="house",unit=house?"household":"adult";
  let h='<div class="sn-sub">Plan the cost, split it, and send everyone a picture. Nothing here moves money.</div>';
  // 👥 who's coming
  h+='<div class="sn-gh2">👥 Who’s coming</div><div class="sn-grp">';
  R.forEach(r=>{const o=K.owe(r),pd=cents(r.paid),ad=outInt(r.ad),kd=outInt(r.kd);
    h+='<div class="sn-ln">'+(o>0?'<button class="sn-tick'+(pd!=null?" on":"")+'" onclick="snOutPaid(\''+esc(r.id)+'\')">'+(pd!=null?"☑":"☐")+'</button>':'<span class="sn-tick"></span>')
      +'<button class="sn-lt" onclick="snOutRow(\''+esc(r.id)+'\')">'+esc(r.name||"")+'<small>'+plural(ad,"adult")+(kd?" · "+plural(kd,"kid"):"")+(pd!=null?" · paid "+money(pd):(o>0?" · not paid yet":" · pays nothing"))+(r.note?" · 📝":"")+'</small></button><b class="sn-amt">'+money(o*100)+'</b></div>';});
  if(!R.length)h+='<div class="sn-empty">No one yet.</div>';
  h+='<div class="sn-acts"><button class="sn-tool" onclick="snOutRow(\'\')">＋ Add a household or person</button>'+(R.length?'<span class="sn-pl">'+plural(K.adults,"adult")+(K.kids?" · "+plural(K.kids,"kid")+" (kids don’t pay)":"")+'</span>':"")+'</div></div>';
  // 💵 what it costs
  const have={};C.forEach(c=>{have[String(c.t||"").trim().toLowerCase()]=true;});
  h+='<div class="sn-gh2">💵 What it costs</div><div class="sn-grp">';
  C.forEach(c=>{const e=cents(c.est),r=cents(c.real);
    h+='<div class="sn-ln"><button class="sn-lt" onclick="snOutLine(\''+esc(c.id)+'\')">'+esc(c.t||"")+'<small>'+(e?"estimate "+money(e):"no estimate yet")+(r!=null?" · really "+money(r):"")+'</small></button><b class="sn-amt">'+money(e||0)+'</b></div>';});
  if(!C.length)h+='<div class="sn-empty">Nothing yet.</div>';
  const S=OUT_STARTERS.filter(t=>!have[t.toLowerCase()]);
  h+='<div class="sn-acts"><button class="sn-tool" onclick="snOutLine(\'\')">＋ Add a cost</button>'+S.map(t=>'<button class="sn-f" onclick="snOutLine(\'\',\''+t+'\')">＋ '+t+'</button>').join("")+outRcptBtn()/* OUTRCPT */+'</div>'
    +(C.length?'<div class="sn-line">Estimated total <b>'+money(K.estC)+'</b>'+(K.realN?' · really '+money(K.realC)+(K.realN<C.length?" (counting "+plural(C.length-K.realN,"line")+" at the estimate)":""):"")+'</div>':"")+'</div>';
  // ➗ the split
  h+='<div class="sn-gh2">➗ The split</div><div class="sn-grp"><div class="sn-chips"><button class="sn-f'+(house?"":" on")+'" onclick="snOutMode(\'adult\')">Evenly per adult</button><button class="sn-f'+(house?" on":"")+'" onclick="snOutMode(\'house\')">Evenly per household</button></div>';
  if(!K.units||!K.estC)h+='<div class="sn-line">Add who’s coming and what it costs to see the split.</div>';
  else{h+='<div class="sn-line">'+money(K.estC)+' ÷ '+plural(K.units,unit)+' = <b>'+money(K.estShare*100)+' per '+unit+'</b>, rounded up to the next whole dollar.</div>';
    const extra=K.estShare*K.units*100-K.estC;if(extra>0)h+='<div class="sn-line">Everyone together pays '+money(K.estShare*K.units*100)+' — '+money(extra)+' more than the cost, from rounding up.</div>';}
  if(R.some(r=>!outInt(r.ad)))h+='<div class="sn-line">A row with no adults pays nothing.</div>';
  h+='<label class="sn-check"><input type="checkbox"'+(O.final?" checked":"")+' onchange="snOutFlag(\'final\')"> Costs are final — the picture stops saying “estimate”</label></div>';
  // 📸 the picture to send
  h+='<div class="sn-gh2">📸 The picture to send</div><div class="sn-form"><label class="sn-fl wide"><span>📍 Place (on the picture)</span><input value="'+esc(O.place||"")+'" maxlength="80" placeholder="Where it is" onchange="snOutPlace(this.value)"></label></div>'
    +'<label class="sn-check"><input type="checkbox"'+(O.lines?" checked":"")+' onchange="snOutFlag(\'lines\')"> Show what it pays for</label>'
    +'<div class="sn-sub">Take a screenshot of the card below and send it.</div>'+outCardHTML(s);
  // after people say yes
  h+='<div class="sn-gh2">🧾 After people say yes</div><div class="sn-grp">';
  const sp=K.spentC,col=K.paidC,d=sp-col;
  h+='<div class="sn-line">Spent <b>'+money(sp)+'</b> of <b>'+money(col)+'</b> collected — '+(d>0?'<b style="color:#b45309">'+money(d)+' short</b>':(d<0?'<b style="color:#0f766e">'+money(-d)+' left over</b>':"even"))+'.</div>';
  if(K.unpaid.length)h+='<div class="sn-line">Still to pay: '+K.unpaid.map(r=>esc(r.name||"")+" "+money(K.owe(r)*100)).join(" · ")+'</div>';
  h+='<div class="sn-form"><label class="sn-fl wide"><span>I cover differences up to $… per adult</span><input type="number" min="0" step="1" value="'+esc(String(K.coverC/100))+'" onchange="snOutCover(this.value)"></label></div>';
  h+=outDiffHTML(K);
  if(K.re)h+='<div class="sn-acts"><button class="sn-tool" onclick="snOutReset()">↩ Use the estimate on the picture again</button></div>';
  return h+'</div>';
}
function outDiffHTML(K){
  if(!K.realN)return '<div class="sn-sub">Type each line’s real amount when you have it.</div>';
  if(K.gapC<=0)return '<div class="sn-line">The real cost fits in what the shares bring in.</div>';
  const per=K.adults?Math.ceil(K.gapC/K.adults):0;
  if(!K.big)return '<div class="sn-line">The real cost is '+money(K.gapC)+' more than the shares bring in ('+money(per)+' per adult, within your '+money(K.coverC)+'). <b>You cover '+money(K.gapC)+'.</b></div>';
  return '<div class="sn-ask"><span>The real cost is '+money(K.gapC)+' more than the shares bring in — '+money(per)+' per adult, more than your '+money(K.coverC)+'. <b>Tell everyone: the share is now '+money(K.newShare*100)+(K.mode==="house"?" per household":" per adult")+'.</b></span>'
    +'<button class="sn-go" onclick="snOutReshare()">📸 Put the new share on the picture</button></div>';
}
// The card made to be screenshotted: words only — no button, no box to type in, no note.
function outCardHTML(s){
  const sid=s.id,O=outRec(sid),K=outCalc(sid),D=outDate(sid),place=String(O.place||"").trim(),est=!K.final&&!K.re,house=K.mode==="house";
  let h='<div class="sn-pic" id="sn-pic"><div class="pc-name">'+esc((s.emoji||"🎈")+" "+(s.name||""))+'</div>';
  if(D)h+='<div class="pc-when">📅 '+esc(fmtDay(D.d))+(D.time?" · "+esc(D.time):"")+'</div>';
  if(place)h+='<div class="pc-when">📍 '+esc(place)+'</div>';
  if(est)h+='<div class="pc-est">Estimate — the final cost may change</div>';
  h+='<div class="pc-big"><span>'+(est?"Estimated total":(K.re?"Total (the real cost)":"Total"))+'</span><b>'+money(K.totalC)+'</b></div>'
    +'<div class="pc-big pc-share"><span>'+(house?"Each household":"Each adult")+'</span><b>'+money(K.share*100)+'</b></div>'
    +'<div class="pc-note">Rounded up to the next whole dollar.</div>';
  const R=outRows(sid);
  if(R.length)h+='<div class="pc-h">'+(house?"Each household":"Each household’s share")+'</div>'+R.map(r=>{const ad=outInt(r.ad),kd=outInt(r.kd);
    return '<div class="pc-row"><span>'+esc(r.name||"")+' <i>'+plural(ad,"adult")+(kd?", "+plural(kd,"kid"):"")+'</i></span><b>'+money(K.owe(r)*100)+'</b></div>';}).join("");
  if(O.lines){const C=outLines(sid);if(C.length)h+='<div class="pc-h">What it pays for</div>'+C.map(c=>{const r=cents(c.real),v=(K.re&&r!=null)?r:(cents(c.est)||0);return '<div class="pc-row"><span>'+esc(c.t||"")+'</span><b>'+money(v)+'</b></div>';}).join("");}
  if(K.kids&&!house)h+='<div class="pc-foot">Kids come free.</div>';
  return h+'</div>';
}
function outSheetOf(t){return t==="outw"||t==="outc"||t==="outp"||t==="outr"/* OUTRCPT */;}
function outSheet(){
  const e=snEdit,isNew=!e.id;let h;
  if(e.type==="outr")return outRcptSheet();   // OUTRCPT: the receipt sheet
  if(e.type==="outp"){const s=season(e.sid),P=s?outParent(s):null;
    h='<div class="sn-h2">🔗 Part of…</div><div class="sn-sub">Show this outing inside a bigger plan too. It stays its own plan; removing either one leaves the other.</div><div class="sn-chips">'
      +(s?outBigs(s):[]).map(x=>'<button class="sn-f'+(P&&P.id===x.id?" on":"")+'" onclick="snOutPart(\''+esc(x.id)+'\')">'+esc((x.emoji||"🎉")+" "+(x.name||""))+'</button>').join("")
      +'<button class="sn-f'+(P?"":" on")+'" onclick="snOutPart(\'\')">Not part of another plan</button></div><div class="sn-acts sn-foot"><button class="sn-tool" onclick="snCancel()">Cancel</button></div>';
    return h;}
  if(e.type==="outw")h='<div class="sn-h2">👥 '+(isNew?"Add a household or person":"Who’s coming")+'</div><div class="sn-form">'+field("name","Name","The Lanes, Aunt Jo","","wide")+field("ad","Adults","1","number")+field("kd","Kids (don’t pay)","0","number")
      +(isNew?"":field("paid","Paid you (blank = not yet)","","number"))+'</div><label class="sn-fl wide"><span>Note (only you see it)</span><textarea rows="2" oninput="snSet(\'note\',this.value)">'+esc(e.form.note)+'</textarea></label>';
  else h='<div class="sn-h2">💵 '+(isNew?"Add a cost":"A cost")+'</div><div class="sn-form">'+field("t","What","Supplies, Food, Drinks","","wide")+field("est","Estimate $","0","number")+field("real","Real amount $ (later)","","number")+'</div>';
  h+='<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snOutSave()">'+(isNew?"Add":"Save")+'</button><button class="sn-tool" onclick="snCancel()">Cancel</button>'
    +(isNew?"":'<button class="sn-tool sn-del" onclick="snOutDel()">'+(e.ask?"Tap again to delete":"Delete")+'</button>')+'</div>';
  return h+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
// ── her taps ──
function snOutRow(wid){const s=outCur();if(!s||!outMom())return;const r=wid?(outRec(s.id).who||{})[wid]:null;if(wid&&!r)return;
  snEdit={type:"outw",sid:s.id,id:wid||null,form:{name:r?r.name||"":"",ad:r?String(outInt(r.ad)):"1",kd:r?String(outInt(r.kd)):"0",note:r?r.note||"":"",paid:(r&&cents(r.paid)!=null)?String(cents(r.paid)/100):""}};draw();}
function snOutLine(cid,t){const s=outCur();if(!s||!outMom())return;const c=cid?(outRec(s.id).cost||{})[cid]:null;if(cid&&!c)return;
  snEdit={type:"outc",sid:s.id,id:cid||null,form:{t:c?c.t||"":(OUT_STARTERS.indexOf(t)>=0?t:""),est:(c&&cents(c.est))?String(cents(c.est)/100):"",real:(c&&cents(c.real)!=null)?String(cents(c.real)/100):""}};draw();}
function amt(v,e,what){const t=String(v==null?"":v).trim();if(t==="")return {v:null};const c=cents(t);if(c==null){e.msg=what+" is an amount, like 25 or 25.50.";return null;}return {v:c/100};}
function snOutSave(){
  const e=snEdit;if(!e||(e.type!=="outw"&&e.type!=="outc")||!outMom())return;const f=e.form,b=outB(e.sid)+(e.type==="outw"?"who/":"cost/"),up={};
  if(e.type==="outw"){
    const name=String(f.name||"").trim().slice(0,40);if(!name){e.msg="Give it a name first.";draw();return;}
    const ad=intOk(f.ad),kd=intOk(f.kd);if(ad==null||kd==null){e.msg="Adults and kids are whole numbers, 0 or more.";draw();return;}
    const note=String(f.note||"").trim().slice(0,120),pd=e.id?amt(f.paid,e,"Paid"):{v:null};if(!pd){draw();return;}
    if(!e.id){const rec={name,ad,kd,ts:Date.now()};if(note)rec.note=note;up[b+rid("w")]=rec;}
    else{const r=(outRec(e.sid).who||{})[e.id];if(!r){snEdit=null;draw();return;}const p=b+e.id+"/";
      if(name!==r.name)up[p+"name"]=name;if(ad!==outInt(r.ad))up[p+"ad"]=ad;if(kd!==outInt(r.kd))up[p+"kd"]=kd;if(note!==(r.note||""))up[p+"note"]=note||null;
      if(cents(pd.v)!==cents(r.paid))up[p+"paid"]=pd.v;}
  }else{
    const t=String(f.t||"").trim().slice(0,60);if(!t){e.msg="Say what it is first.";draw();return;}
    const es=amt(f.est,e,"The estimate"),re=es&&amt(f.real,e,"The real amount");if(!es||!re){draw();return;}
    if(!e.id){const rec={t,est:es.v||0,ts:Date.now()};if(re.v!=null)rec.real=re.v;up[b+rid("c")]=rec;}
    else{const c=(outRec(e.sid).cost||{})[e.id];if(!c){snEdit=null;draw();return;}const p=b+e.id+"/";
      if(t!==c.t)up[p+"t"]=t;if((cents(es.v)||0)!==(cents(c.est)||0))up[p+"est"]=es.v||0;if(cents(re.v)!==cents(c.real))up[p+"real"]=re.v;}
  }
  if(Object.keys(up).length)outApply(up);snEdit=null;draw();
}
function snOutDel(){const e=snEdit;if(!e||!e.id||(e.type!=="outw"&&e.type!=="outc")||!outMom())return;if(!e.ask){e.ask=true;draw();return;}
  const up={};up[outB(e.sid)+(e.type==="outw"?"who/":"cost/")+e.id]=null;outApply(up);snEdit=null;draw();}
function snOutPaid(wid){const s=outCur();if(!s)return;const r=(outRec(s.id).who||{})[wid];if(!r)return;const o=outCalc(s.id).owe(r),had=cents(r.paid)!=null;
  if(!had&&!(o>0))return;const up={};up[outB(s.id)+"who/"+wid+"/paid"]=had?null:o;outApply(up);draw();}
function outOne(k,v){const s=outCur();if(!s)return;const O=outRec(s.id),was=O[k]==null?null:O[k];if(JSON.stringify(was)===JSON.stringify(v))return;const up={};up[outB(s.id)+k]=v;outApply(up);draw();}
function snOutMode(m){outOne("mode",m==="house"?"house":null);}
function snOutFlag(k){const s=outCur();if(!s||(k!=="final"&&k!=="lines"))return;outOne(k,outRec(s.id)[k]?null:true);}
function snOutPlace(v){outOne("place",String(v||"").trim().slice(0,80)||null);}
function snOutCover(v){if(String(v==null?"":v).trim()===""){outOne("cover",null);return;}const c=cents(v);if(c==null){toast("Type an amount, like 5");draw();return;}outOne("cover",c/100);}
function snOutReshare(){const s=outCur();if(!s)return;const K=outCalc(s.id);if(!K.big)return;outOne("re",{share:K.newShare,total:K.realC/100,mode:K.mode,ts:Date.now()});toast("📸 The picture shows the new share now");}
function snOutReset(){outOne("re",null);}
function snOutPartOpen(){const s=outCur();if(!s||!outMom())return;snEdit={type:"outp",sid:s.id};draw();}
function snOutPart(p){const s=outCur();if(!s||!snEdit||snEdit.type!=="outp")return;p=p||"";if(p&&!outBigs(s).some(x=>x.id===p))return;snEdit=null;
  const up={};if((outRec(s.id).partOf||"")!==p)up[outB(s.id)+"partOf"]=p||null;if(p)up[outB(s.id)+"asked/"+p]=true;outApply(up);draw();}
function snOutOffer(p,yes){const s=outCur();if(!s)return;const off=outOffer(s);if(!off||off.id!==p)return;const up={};up[outB(s.id)+"asked/"+p]=true;if(yes)up[outB(s.id)+"partOf"]=p;outApply(up);draw();}
// OUTRCPT_START — 📸 Read a receipt on an outing's 💵 Cost tab (her ask 2026-12-03 "What I really spent (receipts)"; approved
// 2026-12-04 "also do all next steps"). The app's own receipt reader path: the family Claude key (kitCapKey), the grocery reader's
// kitCapAsk(…, {raw, withStop}) and its grRcptJson (the first complete {…}). Mom only. The photo is NEVER kept: it is shrunk on this
// device, sent straight to Claude, and dropped — the sheet holds only what was read (store, date, total, lines). Nothing is written
// by the read. The sheet lets her match each read line to one of her cost lines (or "＋ New line", or skip it), or put the whole
// total on one line; "Save" is the one write, through outApply(): only cost/<cid>/real leaves (what was there + what she matched)
// and whole new cost/<cid> records {t, est:0, real, ts}. OUT_OK already admits both — it is unchanged. No key / a failed read →
// she is told plainly and types the real amounts as before. The key is never put in the sheet, a write, a toast or a log.
const OUT_RCPT_MAXF=4,OUT_RCPT_PDF=4*1024*1024,OUT_RCPT_LINES=40;
const OUT_RCPT_PROMPT='Read this receipt (photos of ONE paper receipt from top to bottom, a screenshot, or a PDF). Reply with ONLY strict JSON, no prose:\n'
  +'{"store":"the store or place name, a few words, or null","date":"YYYY-MM-DD as printed, or null","total":number or null,"lines":[{"t":"the item, a few words as printed","amt":number}]}\n'
  +'total = the final amount paid: after discounts, with tax. lines = each item bought, amt = what was paid for that line after any discount (the line total). '
  +'Skip tax, subtotal, total, payment and change lines. Never invent lines or numbers; null when no total shows.';
function outRcptKey(){try{return (typeof kitCapAsk==="function"&&typeof kitCapKey==="function"&&kitCapKey())?true:false;}catch(e){return false;}}   // only yes/no — the key itself stays inside kitCapAsk
function outRcptNoKeyMsg(){return "Reading a receipt needs the family Claude key (Settings ▸ ✨ AI key). Type each line’s real amount instead.";}
function outRcptBtn(){
  if(!outMom())return "";
  if(!outRcptKey())return '<button class="sn-f" onclick="snOutRcptNoKey()">📸 Read a receipt</button>';
  return '<label class="sn-f" style="cursor:pointer">📸 Read a receipt<input type="file" accept="image/*,application/pdf" multiple style="display:none" onchange="snOutRcptPick(this)"></label>';
}
// Claude's answer → {store, date, totC, lines:[{t, c, to}]} (cents), or null when nothing readable came back. When the lines add up
// to less than the total, the rest (tax, fees) is one more line she can match too.
function outRcptParse(txt){
  const j=(typeof grRcptJson==="function")?grRcptJson(txt):null;if(j==null)return null;let d;try{d=JSON.parse(j);}catch(e){return null;}if(!d||typeof d!=="object")return null;
  const store=String(d.store==null?"":d.store).trim(),date=String(d.date==null?"":d.date).trim(),totC=(d.total==null||d.total==="")?null:cents(d.total);
  const L=(Array.isArray(d.lines)?d.lines:[]).map(x=>(x&&typeof x==="object")?{t:String(x.t==null?"":x.t).trim().slice(0,60),c:cents(x.amt),to:""}:null).filter(x=>x&&x.t&&x.c>0).slice(0,OUT_RCPT_LINES);
  const sum=L.reduce((n,x)=>n+x.c,0);if(L.length&&totC!=null&&totC>sum)L.push({t:"Tax and other charges",c:totC-sum,to:""});
  if(!L.length&&!(totC>0))return null;
  return {store:(store&&store.toLowerCase()!=="null")?store.slice(0,60):"",date:/^\d{4}-\d{2}-\d{2}$/.test(date)?date:"",totC:totC>0?totC:sum,lines:L};
}
function outRcptShrink(file){return new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{try{const r=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",0.78));}catch(e){rej(e);}};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Couldn’t open that photo."));};img.src=url;});}
function outRcptUrl(file){return new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>res(String(rd.result||""));rd.onerror=()=>rej(new Error("Couldn’t open that file."));rd.readAsDataURL(file);});}
async function outRcptContent(files){   // the photos / PDF as Claude content — lives only for this one read
  const out=[],imgs=files.filter(f=>!(/pdf/i.test(f.type||"")||/\.pdf$/i.test(f.name||"")));
  for(const f of files){const pdf=imgs.indexOf(f)<0;
    if(pdf&&f.size>OUT_RCPT_PDF)throw new Error("That PDF is too big — a screenshot works too.");
    const m=/^data:([^;,]+);base64,(.*)$/.exec(pdf?await outRcptUrl(f):await outRcptShrink(f));if(!m)throw new Error("Couldn’t open that file.");
    if(pdf)out.push({type:"document",source:{type:"base64",media_type:"application/pdf",data:m[2]}});
    else{if(imgs.length>1)out.push({type:"text",text:"Photo "+(imgs.indexOf(f)+1)+" of "+imgs.length});out.push({type:"image",source:{type:"base64",media_type:m[1],data:m[2]}});}}
  out.push({type:"text",text:OUT_RCPT_PROMPT});return out;
}
let outRcptN=0;
function snOutRcptNoKey(){const s=outCur();if(!s||!outMom())return;snEdit={type:"outr",sid:s.id,msg:outRcptNoKeyMsg()};draw();}
async function snOutRcptPick(input){
  const files=[].slice.call((input&&input.files)||[]).slice(0,OUT_RCPT_MAXF);try{input.value="";}catch(e){}
  const s=outCur();if(!s||!outMom()||!files.length)return false;
  if(!outRcptKey()){snEdit={type:"outr",sid:s.id,msg:outRcptNoKeyMsg()};draw();return false;}
  const n=++outRcptN;snEdit={type:"outr",sid:s.id,busy:true,n};draw();
  let r=null,msg="";
  try{
    const ans=await kitCapAsk(await outRcptContent(files),null,{raw:true,withStop:true,maxTokens:4000});
    const txt=(ans&&typeof ans==="object")?ans.text:ans,stop=(ans&&typeof ans==="object")?ans.stop:null;
    if(stop==="max_tokens")throw new Error("That receipt came back incomplete — try again, or type the amounts.");
    r=outRcptParse(txt);if(!r)throw new Error("Couldn’t find a total or any lines on that.");
  }catch(e){msg=String(e&&e.message||e)+" Type each line’s real amount instead.";r=null;}
  if(!snEdit||snEdit.type!=="outr"||snEdit.n!==n)return false;   // she closed the sheet, or picked another photo, while it read
  snEdit=r?{type:"outr",sid:s.id,n,r,all:!r.lines.length,allTo:(outLines(s.id)[0]||{id:"+new"}).id}:{type:"outr",sid:s.id,n,msg};draw();
  return !!r;
}
function outRcptR(){return (snEdit&&snEdit.type==="outr"&&snEdit.r)?snEdit.r:null;}
function snOutRcptTo(i,v){const r=outRcptR();if(!r||!r.lines[i])return;r.lines[i].to=String(v||"");snEdit.msg="";draw();}
function snOutRcptAmt(i,v){const r=outRcptR();if(!r||!r.lines[i])return;const c=cents(v);if(c>0){r.lines[i].c=c;snEdit.msg="";}else snEdit.msg="An amount is a number, like 12 or 12.50.";draw();}
function snOutRcptMode(all){if(!outRcptR())return;snEdit.all=!!all;snEdit.msg="";draw();}
function snOutRcptAllTo(v){if(!outRcptR())return;snEdit.allTo=String(v||"");snEdit.msg="";draw();}
function snOutRcptTotal(v){const r=outRcptR();if(!r)return;const c=cents(v);if(c>0){r.totC=c;snEdit.msg="";}else snEdit.msg="The total is a number, like 48 or 48.20.";draw();}
// What "Save" would write, worked out from the sheet: {add:{cid:cents}, news:[{t, c}]}. A line she no longer has is left out.
function outRcptPlan(e){
  const r=e.r,C=outRec(e.sid).cost||{},add={},news=[],put=(to,t,c)=>{if(!(c>0))return;if(to==="+new")news.push({t,c});else if(to&&C[to]&&typeof C[to]==="object")add[to]=(add[to]||0)+c;};
  if(e.all)put(e.allTo,r.store||"Receipt",r.totC);else r.lines.forEach(x=>put(x.to,x.t,x.c));
  return {add,news};
}
function outRcptOpts(sid,v,skip){
  return (skip?'<option value=""'+(v?"":" selected")+'>Skip</option>':"")+outLines(sid).map(c=>'<option value="'+esc(c.id)+'"'+(v===c.id?" selected":"")+'>'+esc(c.t||"")+'</option>').join("")
    +'<option value="+new"'+(v==="+new"?" selected":"")+'>＋ New line</option>';
}
function outRcptSheet(){
  const e=snEdit,r=e.r;let h='<div class="sn-h2">📸 Read a receipt</div>';
  if(e.busy)return h+'<div class="sn-line">📸 Reading the receipt…</div><div class="sn-acts sn-foot"><button class="sn-tool" onclick="snCancel()">Cancel</button></div>';
  if(!r)return h+'<div class="sn-msg">'+esc(e.msg||"")+'</div><div class="sn-acts sn-foot"><button class="sn-tool" onclick="snCancel()">Close</button></div>';
  h+='<div class="sn-sub">🧾 '+esc([r.store,r.date?fmtShort(r.date):"","total "+money(r.totC)].filter(Boolean).join(" · "))+'. The photo isn’t kept. Nothing is saved until you tap Save.</div>'
    +'<div class="sn-chips"><button class="sn-f'+(e.all?"":" on")+'" onclick="snOutRcptMode(0)"'+(r.lines.length?"":" disabled")+'>Line by line</button><button class="sn-f'+(e.all?" on":"")+'" onclick="snOutRcptMode(1)">The whole total to one line</button></div>';
  const sel='style="max-width:46%;font:inherit;padding:4px"',inp='type="number" min="0" step="0.01" style="width:84px;font:inherit;padding:4px"';
  if(e.all||!r.lines.length)h+='<div class="sn-ln" style="flex-wrap:wrap;gap:6px"><span class="sn-lt">Total</span><input '+inp+' value="'+esc(String(r.totC/100))+'" onchange="snOutRcptTotal(this.value)"><select '+sel+' onchange="snOutRcptAllTo(this.value)">'+outRcptOpts(e.sid,e.allTo,false)+'</select></div>';
  else r.lines.forEach((x,i)=>{h+='<div class="sn-ln" style="flex-wrap:wrap;gap:6px"><span class="sn-lt">'+esc(x.t)+'</span><input '+inp+' value="'+esc(String(x.c/100))+'" onchange="snOutRcptAmt('+i+',this.value)"><select '+sel+' onchange="snOutRcptTo('+i+',this.value)">'+outRcptOpts(e.sid,x.to,true)+'</select></div>';});
  const P=outRcptPlan(e),C=outRec(e.sid).cost||{},bits=[];
  Object.keys(P.add).forEach(id=>{const was=cents(C[id].real);bits.push(esc(C[id].t||"")+': really '+(was!=null?money(was)+' + '+money(P.add[id])+' = ':'')+'<b>'+money((was||0)+P.add[id])+'</b>');});
  P.news.forEach(x=>bits.push('＋ new line “'+esc(x.t)+'”: really <b>'+money(x.c)+'</b>'));
  h+='<div class="sn-gh2">What Save writes</div>'+(bits.length?bits.map(b=>'<div class="sn-line">'+b+'</div>').join(""):'<div class="sn-sub">Pick a cost line for an amount.</div>');
  return h+'<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snOutRcptSave()"'+(bits.length?"":" disabled")+'>Save</button><button class="sn-tool" onclick="snCancel()">Cancel</button></div>'
    +(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
function snOutRcptSave(){
  const e=snEdit;if(!e||e.type!=="outr"||!e.r||!outMom())return false;
  const P=outRcptPlan(e),C=outRec(e.sid).cost||{},b=outB(e.sid)+"cost/",up={},now=Date.now();
  Object.keys(P.add).forEach(id=>{up[b+id+"/real"]=((cents(C[id].real)||0)+P.add[id])/100;});
  P.news.forEach((x,i)=>{up[b+rid("c")]={t:x.t,est:0,real:x.c/100,ts:now+i};});
  if(!Object.keys(up).length){e.msg="Pick a cost line for an amount first.";draw();return false;}
  outApply(up);snEdit=null;toast("🧾 Saved what you really spent");draw();return true;
}
Object.assign(window,{snOutRcptNoKey,snOutRcptPick,snOutRcptTo,snOutRcptAmt,snOutRcptMode,snOutRcptAllTo,snOutRcptTotal,snOutRcptSave});
window._snOutRcptTest={outRcptParse,outRcptPlan,outRcptBtn,outRcptSheet,PROMPT:OUT_RCPT_PROMPT};
// OUTRCPT_END
const OUT_CSS=`
.sn-outs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}
.sn-amt{flex:none;font-size:13.5px}
.sn-pic{background:#fffdf7;color:#0f172a;border:1.5px solid #e7e1d3;border-radius:16px;padding:18px 16px;max-width:420px;margin:4px auto 10px;box-sizing:border-box;font-family:'DM Sans',sans-serif;box-shadow:0 4px 18px rgba(15,23,42,.08)}
.pc-name{font-family:'Fraunces',serif;font-size:22px;font-weight:700;line-height:1.25}
.pc-when{font-size:14.5px;font-weight:700;color:#334155;margin-top:4px}
.pc-est{display:inline-block;margin-top:8px;font-size:12px;font-weight:800;color:#92400e;background:#fef3c7;border-radius:99px;padding:2px 10px}
.pc-big{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:10px;font-size:15px;font-weight:700}
.pc-big b{font-size:20px}
.pc-share b{font-size:28px;color:#0f766e}
.pc-note{font-size:12px;color:#64748b;margin-top:2px}
.pc-h{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#64748b;margin:14px 0 4px}
.pc-row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:5px 0;border-top:1px solid #efe9dc;font-size:15px}
.pc-row span{min-width:0;overflow-wrap:anywhere}
.pc-row i{font-style:normal;font-size:12.5px;color:#64748b;white-space:nowrap}
.pc-row b{flex:none}
.pc-foot{font-size:13px;font-weight:700;color:#334155;margin-top:10px}
`;
Object.assign(window,{snOutRow,snOutLine,snOutSave,snOutDel,snOutPaid,snOutMode,snOutFlag,snOutPlace,snOutCover,snOutReshare,snOutReset,snOutPartOpen,snOutPart,snOutOffer});
window._snOutTest={isOut,outRec,outRows,outLines,outCalc,outDate,outParent,outOffer,outKidsOf,outHead,costViewHTML,outCardHTML,outApply,cents,money,OK:OUT_OK,COVER:OUT_COVER};
// OUTING_END
// GUESTSTAY_START — 🏡 a "Visit" plan with 👪 Guests: who comes and when they arrive and leave (on the family calendar), a reset list
// for after they leave, and jobs to hand to a kid or a guest. Why (another family's mom, 2026-12-03): guests every day Dec 24 – Jan 2
// (in-laws two days, then a brother-in-law's family of 4 plus in-laws for days only, then her own family one day). Of the guest ideas she
// picked: "When each guest arrives and leaves (on the calendar)", "A reset list for after they leave", "Jobs I can hand to a kid or a
// guest" (NOT a per-room get-ready list, NOT who sleeps where). Approved by Mom (the app's owner) 2026-12-04: "do all 5".
// WHY A NEW KIND: a visit is its own plan, with its own first and last day, so a plan with no guests (a holiday, a summer list, an
// outing…) looks and works exactly as before. A visit keeps everything a plan has (ideas, supplies, food, to-dos) plus 👪 Guests.
// MOM ONLY (this page already is; every write here also checks momHere). THE APP NEVER NAMES A GUEST: every name is what Mom typed.
// Data:
//   seasons/extra/<sid>/visit/who/<gid>   {name, ad:<adults 0–99>, kd:<kids 0–99>, note?, stay?:true, reset?:true, ev:{a:<event id>, l:<event id>}, ts}
//        The same row as the outing plan's who/<wid> {name, ad, kd, note, ts}, plus stay (sleeps over), reset (the reset list goes on
//        Mom's list the day they leave) and the two calendar event ids. THE ROW KEEPS ONLY THE EVENT IDS: arriving and leaving day and
//        time are the calendar events' own date/time (the planner's rule — the calendar is the one truth), so moving the event in the
//        calendar moves the guest.
//   calendar/events/<id>   the calendar's OWN record {title:"<name> arrive" | "<name> leave", date, time, who:"family", emoji:"🚗"|"👋",
//        addedBy:"mom"} — written through the planner's apply() (the same 📅 door, so evHoldRelay sees it). Never mins/hold: an arrival
//        never moves school. Editing a guest changes only the leaves that differ; removing a guest removes both events.
//   seasons/extra/_guests/reset/<rid>     {t, ts}   THE reset list — kept once, used by every visit ("_guests" is never a plan id:
//        slug() never makes a leading "_").
//   seasons/extra/<sid>/todo/tg<YYYYMMDD>_<rid>  an ordinary whole-plan to-do {t, who:"mom", due:<leaving day>, gsDay, gsItem, list}
//        + its copy on Mom's own list, momday/<leaving day>/todos/sn<id> (the planner's own copy shape) — one per reset line per
//        leaving day still to come. Ordinary to-dos, so the existing rows, ticks, 🔴 NOW and the existing to-do pop-up all work; handing
//        one to a kid there (Who + ⭐) sends it to that kid's jobs through the existing seasonJobs sync, and its copy leaves Mom's list.
//   seasons/extra/<sid>/todo/<tid>        a job for a kid: an ordinary to-do {t, who:<kid>, due, stars?, gsJob:true} — the existing
//        seasonJobs path sends it and pays its ⭐ on the tick (once, through bankDirect).
//   seasons/extra/<sid>/visit/job/<jid>   a job for a guest {t, d, g:<gid>, ev:<event id>, done?, ts} — shows on the visit and as ONE
//        calendar event that day ("<job> — <name>", 🙋). Never seasonJobs, never stars, never app access.
// Every write is a targeted leaf (or one new record) through gsApply() → apply(): SN_OK already admits every path, and GS_OK narrows
// it to exactly the leaves above. Nothing new loads and no listener is added: it rides the planner's own "seasons" listener.
// HEAD COUNT for other pages (e.g. the 🍽 Menu for a visit): window._snGuest.heads(sid, day) — the guests there that day, from this list.
SN_KINDS.push(["visit","🏡","Visit — guests"]);
const GS_RESET="_guests", GS_MAX=99;
const GS_OK=/^(seasons\/extra\/[^\/]+\/visit\/(who\/[^\/]+(\/(name|ad|kd|note|stay|reset|ev\/(a|l)))?|job\/[^\/]+(\/(t|d|g|done|ev))?)|seasons\/extra\/_guests\/reset\/[^\/]+|seasons\/extra\/[^\/]+\/todo\/[^\/]+(\/(t|list))?|calendar\/events\/[^\/]+(\/(title|date|time|emoji))?|momday\/\d{4}-\d{2}-\d{2}\/todos\/sn[^\/]+(\/text)?)$/;
function isVisit(s){return !!s&&s.kind==="visit";}
function gsMom(){return !(typeof momHere==="function"&&!momHere());}
function gsB(sid){return "seasons/extra/"+sid+"/visit/";}
function gsRec(sid){const o=((snData.extra||{})[sid]||{}).visit;return (o&&typeof o==="object")?o:{};}
function gsObjs(o){o=o||{};return Object.keys(o).filter(id=>o[id]&&typeof o[id]==="object").map(id=>Object.assign({id},o[id])).sort((a,b)=>(a.ts||0)-(b.ts||0)||String(a.id).localeCompare(String(b.id)));}
function gsInt(v){const n=Math.floor(+v);return (isFinite(n)&&n>0)?Math.min(n,GS_MAX):0;}
function gsIntOk(v){const t=String(v==null?"":v).trim();if(t==="")return 0;if(!/^\d{1,2}$/.test(t))return null;return +t;}
function gsN(n,w,ws){return n+" "+(n===1?w:(ws||w+"s"));}
function gsEvAt(id){const e=id&&evs()[id];return (e&&typeof e==="object"&&isIso(e.date))?{d:e.date,time:e.time||""}:null;}
function gsRows(sid){return gsObjs(gsRec(sid).who).map(r=>{const ev=(r.ev&&typeof r.ev==="object")?r.ev:{};
  return {id:r.id,name:String(r.name||""),ad:gsInt(r.ad),kd:gsInt(r.kd),note:String(r.note||""),stay:!!r.stay,reset:!!r.reset,ev:{a:ev.a||"",l:ev.l||""},a:gsEvAt(ev.a),l:gsEvAt(ev.l),ts:r.ts||0};});}
function gsLast(r){return r.l?r.l.d:(r.a?r.a.d:"");}   // the day they leave (no leaving event → the arriving day)
function gsHeads(sid,iso){const R=gsRows(sid).filter(r=>r.a&&r.a.d<=iso&&iso<=gsLast(r));
  return {ad:R.reduce((n,r)=>n+r.ad,0),kd:R.reduce((n,r)=>n+r.kd,0),n:R.reduce((n,r)=>n+r.ad+r.kd,0),rows:R};}
// The head count the 🍽 Menu block asks for by this name (agreed with that block 2026-12-04): everyone here on that day = the family
// (the roster + Mom + Dad) + the guests there that day. null when the plan is not a visit or no guest has a day yet — then the menu
// falls back to its own number.
function snGuestHeads(sid,iso){const s=season(sid);if(!isVisit(s)||!isIso(iso)||!gsRows(sid).some(r=>r.a))return null;return people().length+gsHeads(sid,iso).n;}
function gsBusiest(sid){const R=gsRows(sid).filter(r=>r.a);if(!R.length)return null;
  let d=R.map(r=>r.a.d).sort()[0],best=null,i=0;const end=R.map(gsLast).sort().pop();
  while(d<=end&&i++<120){const H=gsHeads(sid,d);if(!best||H.n>best.n)best={d,n:H.n};d=addDays(d,1);}return best;}
function gsJobs(sid){return gsObjs(gsRec(sid).job);}
function gsResetItems(){return gsObjs((((snData.extra||{})[GS_RESET]||{}).reset)).filter(x=>String(x.t||"").trim());}
function gsVisits(){return seasons().filter(isVisit);}
function gsCur(){const s=season(curSid());return isVisit(s)?s:null;}
function gsApply(up){
  if(!gsMom())return false;const P=Object.keys(up);
  if(!P.length||P.some(p=>!GS_OK.test(p))){try{console.warn("seasons: visit refused a write",P);}catch(e){}return false;}
  return apply(up);
}
// ── the calendar events ──
function gsEvent(name,stay,k,d,time){const n=String(name||"").slice(0,40);
  return {title:(k==="a"?n+" arrive"+(stay?" (staying over)":""):n+" leave").slice(0,60),date:d,time:String(time||"").slice(0,12),who:"family",emoji:k==="a"?"🚗":"👋",addedBy:"mom"};}
function gsJobEvent(t,name,d){return {title:(String(t||"").slice(0,40)+" — "+String(name||"").slice(0,18)).slice(0,60),date:d,time:"",who:"family",emoji:"🙋",addedBy:"mom"};}
function gsNewEv(d,up){let id;do id=newEvId(d);while(up["calendar/events/"+id]||evs()[id]);return id;}
// ── 🧹 the reset list on each leaving day ──
function gsTid(d,iid){return "tg"+d.replace(/-/g,"")+"_"+iid;}
function gsResetLines(sid){return lines(sid,"todo").filter(L=>!L.iid&&isIso(L.r.gsDay));}
function gsMd(d,id){return "momday/"+d+"/todos/sn"+id;}   // the ONE place this block names Mom's day: the planner's own sn-copy
function gsMine(sid,txt){return mineText({sid,it:null,r:{t:txt}});}
function gsCopy(sid,id,txt){return {text:gsMine(sid,txt),done:false,ts:Date.now(),src:"season",sn:sid+"/-/"+id};}
// Make one visit's reset to-dos match: every reset line on every leaving day still to come (of a guest with 🧹 on). Adds what is missing
// (with Mom's copy on that day), takes off what is no longer wanted (and its unticked copy), keeps words in step, and takes the copy
// off Mom's list when a line was handed to someone else. A ticked one, or one whose day went by, is never touched. Moving a guest's
// leaving day carries a hand-off (who + ⭐) to the new day. over = {gid: {reset, last} | null} — a guest being saved or removed in the
// same update; items = the reset list being saved. If a guest's calendar event is missing (deleted in the calendar, or not loaded),
// nothing is taken off for a day it might still need.
function gsResetUp(sid,up,over,items){
  const s=season(sid);if(!s||s.closed||!isVisit(s))return up;
  over=over||{};const t=today(),X="seasons/extra/"+sid+"/todo/",I=items||gsResetItems(),R=gsRows(sid),byI={},want={},carry={},have={},free={},W={};
  const unsure=R.some(r=>r.reset&&!(r.id in over)&&((r.ev.a&&!r.a)||(r.ev.l&&!r.l)));
  R.forEach(r=>{if(r.id in over){if(gsLast(r))free[gsLast(r)]=true;return;}const d=gsLast(r);if(r.reset&&isIso(d)&&d>=t)W[d]=true;});
  Object.keys(over).forEach(g=>{const o=over[g];if(o&&o.reset&&isIso(o.last)&&o.last>=t)W[o.last]=true;});
  I.forEach(x=>{byI[x.id]=x;});
  Object.keys(W).forEach(d=>I.forEach(x=>{want[gsTid(d,x.id)]={d,x};}));
  gsResetLines(sid).forEach(L=>{have[L.id]=true;
    const r=L.r,c=tdCopy(L),cp=gsMd(r.list,L.id),w=want[L.id],mom=(r.who||"mom")==="mom";
    if(r.gsDay<t||tdDone(L))return;
    if(!w){
      if(byI[r.gsItem]&&unsure&&!free[r.gsDay])return;
      up[X+L.id]=null;if(c&&!c.done)up[cp]=null;
      if(!mom&&r.gsItem&&!carry[r.gsItem])carry[r.gsItem]={who:r.who,stars:r.stars,ahead:r.ahead};
      return;}
    const txt=String(w.x.t||"").trim().slice(0,120);
    if(r.t!==txt)up[X+L.id+"/t"]=txt;
    if(!mom&&c&&!c.done){up[cp]=null;up[X+L.id+"/list"]=null;}   // handed to a kid (or Dad): off Mom's own list
    else if(mom&&c&&!c.done&&c.text!==gsMine(sid,txt))up[cp+"/text"]=gsMine(sid,txt);
    else if(mom&&!c&&!isIso(r.list)){up[gsMd(w.d,L.id)]=gsCopy(sid,L.id,txt);up[X+L.id+"/list"]=w.d;}   // handed back to Mom (a copy she ✕'d is not sent again)
  });
  Object.keys(want).forEach(id=>{if(have[id])return;
    const w=want[id],txt=String(w.x.t||"").trim().slice(0,120),cy=carry[w.x.id],rec={t:txt,who:"mom",due:w.d,gsDay:w.d,gsItem:w.x.id};
    if(cy&&cy.who&&people().some(p=>p.id===cy.who)){rec.who=cy.who;if(+cy.stars>0)rec.stars=cy.stars;if(+cy.ahead>0)rec.ahead=cy.ahead;}
    else{rec.list=w.d;up[gsMd(w.d,id)]=gsCopy(sid,id,txt);}
    up[X+id]=rec;});
  return up;
}
// The Guests view also tidies by itself (Mom's device, live, the calendar loaded) — e.g. a line she handed to a kid in the to-do pop-up.
// Is the LIVE calendar in? Its own listener always sets calendarData.events; the copy cached for a fast start never has it. Until it's
// in, a guest's events can't be seen, so any tap that writes the calendar waits (else an edit would make doubles and a removal leave
// the old ones behind) — hub review 2026-12-04.
function gsCalOk(){const c=cal();return !!c.events&&typeof c.events==="object";}
function gsCalWait(){if(gsCalOk())return false;toast("One moment — the calendar is still loading. Try again in a few seconds.");return true;}
let gsT=null;
function gsSoon(){if(gsT||!snLoaded||!live())return;try{gsT=setTimeout(()=>{gsT=null;try{gsSyncAll();}catch(e){}},90);}catch(e){gsT=null;}}
function gsSyncAll(){
  if(!snLoaded||!live()||!gsMom())return 0;try{if(typeof _kioskD==="function"&&_kioskD())return 0;}catch(e){return 0;}
  if(!gsCalOk())return 0;
  const up={};gsVisits().forEach(s=>gsResetUp(s.id,up));if(!Object.keys(up).length)return 0;
  gsApply(up);return Object.keys(up).length;
}
// Deleting a whole visit plan: its guests' events, its guest jobs' events and the unticked copies on Mom's list go with it.
function gsDelUp(sid,up){   // false = not now (the calendar is still loading): nothing is deleted
  const s=season(sid);if(!isVisit(s))return up;if(gsCalWait())return false;const E=evs(),C="calendar/events/";
  gsRows(sid).forEach(r=>{["a","l"].forEach(k=>{if(r.ev[k]&&E[r.ev[k]])up[C+r.ev[k]]=null;});});
  gsJobs(sid).forEach(j=>{if(j.ev&&E[j.ev])up[C+j.ev]=null;});
  gsResetLines(sid).forEach(L=>{const c=tdCopy(L);if(c&&!c.done)up[gsMd(L.r.list,L.id)]=null;});
  return up;
}
// ── drawing ──
function gsTab(s){const R=gsRows(s.id),n=R.reduce((a,r)=>a+r.ad+r.kd,0);return R.length?gsN(n,"person","people"):"";}
function gsWhen(r){
  const w=x=>fmtDay(x.d)+(x.time?" · "+x.time:"");
  if(!r.a)return "⚠ not on the calendar — tap to set the days";
  return "arrive "+w(r.a)+(r.l?" → leave "+w(r.l):"");
}
function gsName(sid,g){const r=gsRows(sid).find(x=>x.id===g);return r?r.name:"";}
function gsViewHTML(s){
  const sid=s.id,R=gsRows(sid),t=today();gsSoon();
  let h='<div class="sn-sub">Who’s coming and when. Each arriving and leaving goes on the family calendar.</div>';
  // 👪 the guests
  h+='<div class="sn-gh2">👪 Guests</div><div class="sn-grp">';
  R.forEach(r=>{h+='<div class="sn-ln"><button class="sn-lt" onclick="snGsRow(\''+esc(r.id)+'\')">'+esc(r.name)+'<small>'+gsN(r.ad,"adult")+(r.kd?" · "+gsN(r.kd,"kid"):"")+' · '+esc(gsWhen(r))
    +(r.stay?" · 🛏 staying over":" · days only")+(r.reset?" · 🧹 reset after":"")+(r.note?" · 📝":"")+'</small></button></div>';});
  if(!R.length)h+='<div class="sn-empty">No guests yet.</div>';
  const B=gsBusiest(sid);
  h+='<div class="sn-acts"><button class="sn-tool" onclick="snGsRow(\'\')">＋ Add a household or person</button>'+(B&&B.n?'<span class="sn-pl">Most here at once: '+gsN(B.n,"person","people")+' · '+fmtDay(B.d)+'</span>':"")+'</div></div>';
  // 🧹 the reset list
  const I=gsResetItems(),RL=gsResetLines(sid),days={};RL.forEach(L=>{(days[L.r.gsDay]=days[L.r.gsDay]||[]).push(L);});
  h+='<div class="sn-gh2">🧹 Reset after they leave</div><div class="sn-grp"><div class="sn-line">'+(I.length?"Your reset list: "+I.map(x=>esc(x.t)).join(" · "):"No reset list yet. Make it once and every visit uses it.")+'</div>'
    +'<div class="sn-acts"><button class="sn-tool" onclick="snGsReset()">✏️ '+(I.length?"Change the reset list":"Make the reset list")+'</button></div>';
  Object.keys(days).sort().forEach(d=>{const who=R.filter(r=>r.reset&&gsLast(r)===d).map(r=>esc(r.name));
    h+='<div class="sn-gsh">'+(d<t?"Was ":"")+fmtDay(d)+(who.length?" — after "+who.join(", ")+" leave":"")+'</div>'+RL.filter(L=>L.r.gsDay===d).sort((a,b)=>gsOrd(I,a)-gsOrd(I,b)).map(L=>todoRow(L,false)).join("");});
  if(RL.length)h+='<div class="sn-sub">On the day they leave, these are on your own to-do list. Tap one to hand it to a kid as a job (⭐ if you like).</div>';
  h+='</div>';
  // 🙋 jobs to hand out
  const KJ=lines(sid,"todo").filter(L=>!L.iid&&L.r.gsJob),GJ=gsJobs(sid);
  h+='<div class="sn-gh2">🙋 Jobs to hand out</div><div class="sn-grp">'+todoSort(KJ).map(x=>todoRow(x.L,false)).join("");
  GJ.slice().sort((a,b)=>String(a.d).localeCompare(String(b.d))).forEach(j=>{const n=gsName(sid,j.g);
    h+='<div class="sn-ln'+(j.done?" dim":"")+'"><button class="sn-tick'+(j.done?" on":"")+'" onclick="snGsJobTick(\''+esc(j.id)+'\')">'+(j.done?"☑":"☐")+'</button>'
      +'<button class="sn-lt" onclick="snGsJob(\''+esc(j.id)+'\')">'+esc(j.t||"")+'<small>'+(n?esc(n):"(guest removed)")+' · '+fmtDay(j.d)+' · guest</small></button></div>';});
  if(!KJ.length&&!GJ.length)h+='<div class="sn-empty">No jobs yet.</div>';
  h+='<div class="sn-acts"><button class="sn-tool" onclick="snGsJob(\'\')">＋ Add a job</button></div>'
    +'<div class="sn-sub">A kid’s job goes to their jobs in Kids’ Corner, with ⭐ if you set them. A guest’s job shows here and on the calendar that day. Guests never get stars.</div></div>';
  return h;
}
function gsOrd(I,L){const i=I.findIndex(x=>x.id===L.r.gsItem);return i<0?999:i;}
function gsSheetOf(t){return t==="gsw"||t==="gsr"||t==="gsj";}
function gsCheck(k,label){return '<label class="sn-check"><input type="checkbox"'+(snEdit.form[k]?" checked":"")+' onchange="snSet(\''+k+'\',this.checked)"> '+label+'</label>';}
function gsSheet(){
  const e=snEdit,f=e.form,isNew=!e.id;let h,del="";
  if(e.type==="gsr")return '<div class="sn-h2">🧹 The reset list</div><div class="sn-sub">One thing per line. Make it once; every visit uses it. On the day guests leave, it goes on your own to-do list.</div>'
    +'<label class="sn-fl wide"><span>After guests leave</span><textarea rows="7" oninput="snSet(\'txt\',this.value)" placeholder="Strip the beds&#10;Run the towels&#10;Vacuum the guest room">'+esc(f.txt)+'</textarea></label>'
    +'<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snGsResetSave()">Save</button><button class="sn-tool" onclick="snCancel()">Cancel</button></div>'+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
  if(e.type==="gsw"){
    h='<div class="sn-h2">👪 '+(isNew?"Add a household or person":"A guest")+'</div><div class="sn-form">'+field("name","Name","Who’s coming","","wide")+field("ad","Adults","2","number")+field("kd","Kids","0","number")
      +field("aD","Arriving","","date")+field("aT","Arriving time (optional)","3:00 PM")+field("lD","Leaving","","date")+field("lT","Leaving time (optional)","")+'</div>'
      +gsCheck("stay","🛏 Staying overnight")+gsCheck("reset","🧹 Put the reset list on my list the day they leave")
      +'<label class="sn-fl wide"><span>Note (only you see it)</span><textarea rows="2" oninput="snSet(\'note\',this.value)">'+esc(f.note)+'</textarea></label>'
      +'<div class="sn-sub">Arriving and leaving go on the family calendar, so everyone can see them.</div>';
    if(!isNew)del='<button class="sn-tool sn-del" onclick="snGsDel()">'+(e.ask?"Tap again to remove":"Remove")+'</button>';
    return h+'<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snGsSave()">'+(isNew?"Add":"Save")+'</button><button class="sn-tool" onclick="snCancel()">Cancel</button>'+del+'</div>'+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
  }
  const R=gsRows(e.sid),K=(!e.id&&kidPageOk())?roster():[],kid=isKidId(f.to)&&K.length?who(f.to):null;
  h='<div class="sn-h2">🙋 '+(isNew?"A job to hand out":"A guest’s job")+'</div><div class="sn-form">'+field("t","What","Set the table","","wide")+field("d","Day","","date")+'</div>'
    +'<div class="sn-lab">Who does it</div><div class="sn-chips">'
    +K.map(k=>'<button class="sn-pchip'+(f.to===k.id?" on":"")+'" style="--c:'+esc(k.color||"#64748b")+'" onclick="snGsTo(\''+esc(k.id)+'\')">'+esc(k.name)+'</button>').join("")
    +R.map(r=>'<button class="sn-pchip'+(f.to==="g:"+r.id?" on":"")+'" style="--c:#7c3aed" onclick="snGsTo(\'g:'+esc(r.id)+'\')">'+esc(r.name)+'</button>').join("")+'</div>'
    +(!K.length&&!R.length?'<div class="sn-sub">Add a guest first.</div>':"");
  if(kid)h+='<div class="sn-form">'+field("stars","⭐ for doing it (optional)","0","number")+'</div><div class="sn-sub">'+esc(kid.name)+' sees it in Kids’ Corner ▸ ✨ Our plans ▸ Your jobs on that day and ticks it there. Stars pay on the tick, the same way a chore pays.</div>';
  else if(String(f.to).indexOf("g:")===0)h+='<div class="sn-sub">A guest’s job shows on this visit and on the calendar that day. No stars, nothing to log in to.</div>';
  if(!isNew)del='<button class="sn-tool sn-del" onclick="snGsJobDel()">'+(e.ask?"Tap again to delete":"Delete")+'</button>';
  return h+'<div class="sn-acts sn-foot"><button class="sn-tool sn-save" onclick="snGsJobSave()">'+(isNew?"Add":"Save")+'</button><button class="sn-tool" onclick="snCancel()">Cancel</button>'+del+'</div>'+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
// ── her taps ──
function snGsRow(gid){
  const s=gsCur();if(!s||!gsMom())return;const r=gid?gsRows(s.id).find(x=>x.id===gid):null;if(gid&&!r)return;
  snEdit={type:"gsw",sid:s.id,id:gid||null,form:{name:r?r.name:"",ad:r?String(r.ad):"2",kd:r?String(r.kd):"0",aD:r&&r.a?r.a.d:(isIso(s.start)?s.start:""),aT:r&&r.a?r.a.time:"",
    lD:r&&r.l?r.l.d:(r?"":(isIso(s.end)?s.end:"")),lT:r&&r.l?r.l.time:"",stay:r?r.stay:false,reset:r?r.reset:true,note:r?r.note:""}};draw();
}
function snGsSave(){
  const e=snEdit;if(!e||e.type!=="gsw"||!gsMom())return false;const f=e.form,sid=e.sid;if(!season(sid)){snEdit=null;draw();return false;}
  const name=String(f.name||"").trim().slice(0,40);if(!name){e.msg="Type a name first.";draw();return false;}
  const ad=gsIntOk(f.ad),kd=gsIntOk(f.kd);if(ad==null||kd==null){e.msg="Adults and kids are whole numbers, 0 or more.";draw();return false;}
  if(!isIso(f.aD)){e.msg="Pick the day they arrive.";draw();return false;}
  const aD=f.aD,lD0=isIso(f.lD)?f.lD:"",lD=lD0||aD;if(lD<aD){e.msg="They leave before they arrive — check the two days.";draw();return false;}
  const aT=String(f.aT||"").trim().slice(0,12),lT=String(f.lT||"").trim().slice(0,12),stay=!!f.stay,reset=!!f.reset,note=String(f.note||"").trim().slice(0,120);
  if(gsCalWait())return false;
  const up={},E=evs(),C="calendar/events/",want={a:gsEvent(name,stay,"a",aD,aT),l:gsEvent(name,stay,"l",lD,lT)};let gid=e.id;
  if(!gid){
    gid=rid("g");const a=gsNewEv(aD,up);up[C+a]=want.a;const ev={a};if(lD0){const l=gsNewEv(lD,up);up[C+l]=want.l;ev.l=l;}   // no leaving day → no leave event (they leave the day they come)
    const rec={name,ad,kd,ev,ts:Date.now()};if(stay)rec.stay=true;if(reset)rec.reset=true;if(note)rec.note=note;up[gsB(sid)+"who/"+gid]=rec;
  }else{
    const r=gsRows(sid).find(x=>x.id===gid);if(!r){snEdit=null;draw();return false;}const b=gsB(sid)+"who/"+gid+"/";
    if(name!==r.name)up[b+"name"]=name;if(ad!==r.ad)up[b+"ad"]=ad;if(kd!==r.kd)up[b+"kd"]=kd;if(note!==r.note)up[b+"note"]=note||null;
    if(stay!==r.stay)up[b+"stay"]=stay?true:null;if(reset!==r.reset)up[b+"reset"]=reset?true:null;
    ["a","l"].forEach(k=>{const id=r.ev[k],x=id&&E[id];
      if(k==="l"&&!lD0){if(id){if(x)up[C+id]=null;up[b+"ev/l"]=null;}return;}   // leaving day cleared → its event goes
      if(x&&typeof x==="object")["title","date","time","emoji"].forEach(q=>{if(String(x[q]||"")!==want[k][q])up[C+id+"/"+q]=want[k][q];});
      else{const nid=gsNewEv(k==="a"?aD:lD,up);up[C+nid]=want[k];up[b+"ev/"+k]=nid;}});   // its event was deleted in the calendar: a new one
    if(name!==r.name)gsJobs(sid).forEach(j=>{if(j.g===gid&&j.ev&&E[j.ev])up[C+j.ev+"/title"]=gsJobEvent(j.t,name,j.d).title;});   // their jobs' calendar titles follow
  }
  const over={};over[gid]={reset,last:lD};gsResetUp(sid,up,over);
  if(Object.keys(up).length)gsApply(up);snEdit=null;toast("👪 "+name+" — on the calendar");draw();return true;
}
function snGsDel(){
  const e=snEdit;if(!e||e.type!=="gsw"||!e.id||!gsMom())return;if(!e.ask){e.ask=true;draw();return;}
  const sid=e.sid,r=gsRows(sid).find(x=>x.id===e.id);if(!r){snEdit=null;draw();return;}if(gsCalWait())return;const up={},E=evs(),over={};
  ["a","l"].forEach(k=>{if(r.ev[k]&&E[r.ev[k]])up["calendar/events/"+r.ev[k]]=null;});
  gsJobs(sid).forEach(j=>{if(j.g===r.id&&!j.done){up[gsB(sid)+"job/"+j.id]=null;if(j.ev&&E[j.ev])up["calendar/events/"+j.ev]=null;}});   // a job they already did stays
  up[gsB(sid)+"who/"+r.id]=null;over[r.id]=null;gsResetUp(sid,up,over);gsApply(up);snEdit=null;toast("Removed "+r.name);draw();
}
function snGsReset(){if(!gsCur()||!gsMom())return;snEdit={type:"gsr",sid:curSid(),form:{txt:gsResetItems().map(x=>x.t).join("\n")}};draw();}
function snGsResetSave(){
  const e=snEdit;if(!e||e.type!=="gsr"||!gsMom())return false;
  const T=String(e.form.txt||"").split(/\n/).map(x=>x.trim().slice(0,80)).filter(Boolean).slice(0,30),old=gsResetItems(),B="seasons/extra/"+GS_RESET+"/reset/",up={},keep={},seen={},items=[];let ts=Date.now();
  T.forEach(w=>{const k=w.toLowerCase();if(seen[k])return;seen[k]=true;const o=old.find(x=>!keep[x.id]&&String(x.t).trim().toLowerCase()===k);
    if(o){keep[o.id]=true;items.push({id:o.id,t:o.t});}else{const id=rid("r");up[B+id]={t:w,ts:ts++};items.push({id,t:w});}});
  old.forEach(x=>{if(!keep[x.id])up[B+x.id]=null;});
  gsVisits().forEach(s=>gsResetUp(s.id,up,null,items));
  if(Object.keys(up).length)gsApply(up);snEdit=null;toast("🧹 Reset list saved");draw();return true;
}
function gsDefDay(s){const t=today();return (isIso(s.start)&&s.start>t)?s.start:t;}
function snGsJob(jid){
  const s=gsCur();if(!s||!gsMom())return;const j=jid?gsJobs(s.id).find(x=>x.id===jid):null;if(jid&&!j)return;
  snEdit={type:"gsj",sid:s.id,id:jid||null,form:{t:j?j.t||"":"",d:j?j.d||"":gsDefDay(s),to:j?"g:"+j.g:"",stars:""}};draw();
}
function snGsTo(v){if(!snEdit||snEdit.type!=="gsj")return;v=String(v||"");if(snEdit.id&&v.indexOf("g:")!==0)return;snEdit.form.to=v;snEdit.msg="";draw();}
function snGsJobSave(){
  const e=snEdit;if(!e||e.type!=="gsj"||!gsMom())return false;const f=e.form,sid=e.sid;
  const t=String(f.t||"").trim().slice(0,80);if(!t){e.msg="Say what the job is.";draw();return false;}
  if(!isIso(f.d)){e.msg="Pick the day.";draw();return false;}
  const to=String(f.to||""),g=to.indexOf("g:")===0?to.slice(2):"",gr=g?gsRows(sid).find(r=>r.id===g):null,kid=(!g&&!e.id&&kidPageOk()&&isKidId(to))?to:"";
  if(!gr&&!kid){e.msg="Pick who does it.";draw();return false;}
  if(gr&&gsCalWait())return false;   // a guest's job writes a calendar event
  const up={},C="calendar/events/",E=evs();
  if(kid){const rec={t,who:kid,due:f.d,gsJob:true},st=jobStars({stars:f.stars});if(st)rec.stars=st;up["seasons/extra/"+sid+"/todo/"+rid("t")]=rec;}   // an ordinary to-do: the seasonJobs sync sends it
  else if(!e.id){const jid=rid("j"),ev=gsNewEv(f.d,up);up[C+ev]=gsJobEvent(t,gr.name,f.d);up[gsB(sid)+"job/"+jid]={t,d:f.d,g:gr.id,ev,ts:Date.now()};}
  else{const j=gsJobs(sid).find(x=>x.id===e.id);if(!j){snEdit=null;draw();return false;}const b=gsB(sid)+"job/"+j.id+"/",want=gsJobEvent(t,gr.name,f.d),x=j.ev&&E[j.ev];
    if(t!==j.t)up[b+"t"]=t;if(f.d!==j.d)up[b+"d"]=f.d;if(gr.id!==j.g)up[b+"g"]=gr.id;
    if(x&&typeof x==="object")["title","date"].forEach(q=>{if(String(x[q]||"")!==want[q])up[C+j.ev+"/"+q]=want[q];});
    else{const ev=gsNewEv(f.d,up);up[C+ev]=want;up[b+"ev"]=ev;}}
  if(Object.keys(up).length)gsApply(up);snEdit=null;toast("🙋 "+t+" → "+(kid?who(kid).name:gr.name));draw();return true;
}
function snGsJobDel(){
  const e=snEdit;if(!e||e.type!=="gsj"||!e.id||!gsMom())return;if(!e.ask){e.ask=true;draw();return;}
  const j=gsJobs(e.sid).find(x=>x.id===e.id),up={};if(!j){snEdit=null;draw();return;}if(gsCalWait())return;
  up[gsB(e.sid)+"job/"+j.id]=null;if(j.ev&&evs()[j.ev])up["calendar/events/"+j.ev]=null;gsApply(up);snEdit=null;draw();
}
function snGsJobTick(jid){   // her note that a guest did it — never stars, never the bank
  const s=gsCur();if(!s||!gsMom())return;const j=gsJobs(s.id).find(x=>x.id===jid);if(!j)return;
  const up={};up[gsB(s.id)+"job/"+jid+"/done"]=j.done?null:today();gsApply(up);draw();
}
const GS_CSS=`
.sn-gsh{font-size:12px;font-weight:800;color:#0f766e;margin:10px 0 2px}
`;
Object.assign(window,{snGsRow,snGsSave,snGsDel,snGsReset,snGsResetSave,snGsJob,snGsTo,snGsJobSave,snGsJobDel,snGsJobTick});
window._snGuest={visits:gsVisits,rows:gsRows,heads:gsHeads,total:snGuestHeads};   // the ONE place another page reads a visit's guests and head count from
window._snGsTest={isVisit,gsRows,gsHeads,gsBusiest,gsJobs,gsResetItems,gsResetLines,gsResetUp,gsSyncAll,gsDelUp,gsViewHTML,gsApply,gsTab,OK:GS_OK,RESET:GS_RESET};
// GUESTSTAY_END
// CROWD_START — 🍽 Feeding a crowd: a menu for every day of a plan with dates, a shopping list sized for the people, a cook-ahead
// plan and who is bringing what. Another family's mom fed 10, then 12, then 15 people over Thanksgiving and has guests every day
// Dec 24 – Jan 2 ("I plan all activities and meals"). Her picks 2026-12-03: "A menu for the whole visit (not just the big meal)",
// "A shopping list sized for the number of people", "A cook-ahead plan (what to make days before)", "A timeline for the big day",
// "Who is bringing what". Not picked: allergies, a leftovers plan. Approved by Mom (the app's owner) 2026-12-04: "do all 5".
// WHERE: a plan with a start AND an end date gets a 🍽 Menu tab (one row per day × breakfast / lunch / dinner, snack if she turns it
// on). A plan with no dates looks exactly as before. Opening the tab writes nothing. MOM ONLY (this page is; every write checks too).
// Data — ALL under the plan's own whole-plan node, seasons/extra/<sid>/crowd, which the kids' page (seasonkid.js) never reads:
//   day/<iso>/<t>      {mid?, txt, ts, ahead?, who?|whoTxt?, kit?}   t = b|l|d|s. mid = a Kitchen recipe (txt keeps its name);
//                      no mid = a typed meal. ahead = "YYYY-MM-DD" the day to make it (on or before its day, ≤30 days).
//                      who = a household person id, or whoTxt = a guest's name (≤40) — never both: who brings or makes it.
//                      kit = true only AFTER the Kitchen's meal plan really holds this meal (checked by reading it back).
//   day/<iso>/n        her head count for that day (1–99)
//   day/<iso>/nokit    true = this day's meals stay OFF the Kitchen meal plan (absent = they go on — her default yes)
//   serves/<mid>       her answer "one batch feeds N" for a recipe whose Makes line gives no serving count (1–200)
//   sent/<k>           {name, q:{<unit|"_">:<amount>}, none?, gid?, off?, ts}  what this menu already put on the Shopping List
//                      (k = the ingredient's grocery key, made safe for a path); off = she left it off (kept so it isn't offered
//                      again unless more is needed); gid = the list row it went to.
//   snack              true = show a snack row on every day
// Every write is a targeted leaf or one new record through crApply() → apply(): SN_OK already admits seasons/extra/<sid>/…, and
// CR_OK narrows it to exactly the leaves above. Nothing new loads: it rides the planner's own "seasons" listener.
// THE KITCHEN IS WRITTEN ONLY THROUGH ITS OWN FUNCTIONS (nothing under kitchen/ is in SN_OK or CR_OK):
//   the meal plan → kitRotDaySet(day, slot, {mid}|{txt}) (the same targeted writer 🍽 Put on the Menu uses). A spot that already holds
//     something else is NEVER quietly replaced: the meal's pop-up asks (replace · leave the meal plan as it is). Days that went by are
//     never written. ✕ Clear asks whether to take it off the meal plan too.
//   the Shopping List → grCreate (a new row, with a back-link ref {cr:"<sid>/<k>"} and src {k:"season", lbl}) or, for a row already
//     on the list, grMergeQty + grPut (the same merge the Kitchen's own "Add to the list" does).
// HEAD COUNT per day: her typed number · else snGuestHeads(sid, iso) if the GUESTS STAYING block defines it · else an outing's
//   who's coming (adults + kids) · else blank, and the shopping list asks her. Never a guess.
// SERVING COUNT of a recipe: read from its Makes line (kitchen/meals/<mid>/yield): a bare number ("6"), or the number RIGHT NEXT TO
//   a serving word — "serves 12" · "feeds 8" · "servings: 6" · "12 servings" · "8 people" · "10 portions" ("Serves 6–8" → 6;
//   "1 9x13 pan (serves 12)" → 12, never the 1; "Makes 24 cookies (12 servings)" → 12, never the 24). Anything else ("1 gallon",
//   "36 balls", "Makes 24 cookies", empty) is NOT read: the shopping list asks "one batch feeds how many?" and keeps her answer at
//   serves/<mid>. (Hub review 2026-12-04: the first number in the line was the wrong one.)
// SCALING: each recipe line (parsed by the Kitchen's own grIngParse) × that day's people ÷ the recipe's serving count, added up
//   across the visit per ingredient and unit, THEN rounded up: whole things (cans, bags, cloves, a plain count like "3 eggs") to the
//   next whole one, measures (cups, lb, tsp…) to the next quarter. A line with no amount ("salt") stays without one. Days that went
//   by are left out. Typed meals and recipes with no ingredients are named, never guessed.
// ONCE: 🛒 compares what is needed now with sent/: a new ingredient is offered whole; one that needs MORE is offered only the extra;
//   one that needs less is only said ("the list isn't changed" — the app never takes a list row off by itself); the rest are counted
//   as already sent. A second tap with nothing changed adds nothing.
// COOK AHEAD = every slot with an ahead day, plus a Big meal dish made ahead (its how:"ahead" + days, bigmeal.js), by day.
// WHO'S BRINGING = every slot with who/whoTxt, plus a Big meal dish someone brings (how:"bring"), by person. The big day's own
//   timeline is the Big meal page: a day with a Big meal idea links to it (snMeal) — nothing is rebuilt here.
const CR_MEALS=[["b","🌅","Breakfast"],["l","☀️","Lunch"],["d","🍽","Dinner"],["s","🍎","Snack"]];
const CR_DAYS_MAX=62, CR_HEADS_MAX=99, CR_SERVES_MAX=200, CR_AHEAD_MAX=30;
const CR_OK=/^seasons\/extra\/[^\/]+\/crowd\/(day\/\d{4}-\d{2}-\d{2}\/(n|nokit|[blds](\/(mid|txt|ahead|who|whoTxt|kit))?)|serves\/[^\/]+|sent\/[^\/]+|snack)$/;
const CR_WHOLE=/^(cans?|jars?|packages?|pkgs?|pkg|packets?|bags?|box|boxes|bottles?|cartons?|containers?|cloves?|bunch|bunches|heads?|stalks?|sprigs?|slices?|sticks?|pinch|pinches|dash|dashes|handfuls?|pieces?|fillets?|breasts?|thighs?|links?|loaf|loaves|dozen|whole|g|grams?|ml|milliliters?)$/i;
let crView="menu", crOld=false;
function crMom(){return !(typeof momHere==="function"&&!momHere());}
function crB(sid){return "seasons/extra/"+sid+"/crowd/";}
function crRec(sid){const o=((snData.extra||{})[sid]||{}).crowd;return (o&&typeof o==="object")?o:{};}
function crApply(up){
  if(!crMom())return false;const P=Object.keys(up);
  if(!P.length||P.some(p=>!CR_OK.test(p))){try{console.warn("seasons: menu refused a write",P);}catch(e){}return false;}
  return apply(up);
}
function crDays(s){if(!s||!isIso(s.start)||!isIso(s.end)||s.end<s.start)return [];const o=[];let d=s.start;while(d<=s.end&&o.length<CR_DAYS_MAX){o.push(d);d=addDays(d,1);}return o;}
function crLong(s){return !!s&&crDays(s).length===CR_DAYS_MAX&&addDays(s.start,CR_DAYS_MAX-1)<s.end;}
function crDay(sid,d){const D=(crRec(sid).day||{})[d];return (D&&typeof D==="object")?D:{};}
function crSlotOf(D,t){const r=D&&D[t];return (r&&typeof r==="object"&&(r.mid||String(r.txt||"").trim()))?r:null;}
function crSlot(sid,d,t){return crSlotOf(crDay(sid,d),t);}
function crInt(v,max){const t=String(v==null?"":v).trim();if(!/^\d{1,3}$/.test(t))return 0;const n=+t;return (n>=1&&n<=(max||CR_HEADS_MAX))?n:0;}
function crRecipe(r){const R=recipes();return (r&&r.mid&&R[r.mid])||null;}
function crName(r){const m=crRecipe(r);return String((m&&m.name)||(r&&r.txt)||"").slice(0,80);}
function crVal(r){return crRecipe(r)?{mid:r.mid}:{txt:String((r&&r.txt)||"").slice(0,80)};}   // what the Kitchen's meal plan gets
function crSnack(sid){const R=crRec(sid);if(R.snack)return true;const D=R.day||{};return Object.keys(D).some(d=>crSlotOf(D[d],"s"));}
function crMeals(sid){return CR_MEALS.filter(x=>x[0]!=="s"||crSnack(sid));}
function crMealName(t){const m=CR_MEALS.find(x=>x[0]===t);return m?m[2].toLowerCase():"";}
function crAll(s){const out=[];crDays(s).forEach(d=>{const D=crDay(s.id,d);CR_MEALS.forEach(x=>{const r=crSlotOf(D,x[0]);if(r)out.push({d,t:x[0],r});});});return out;}
function crWhoOk(w){return !!w&&people().some(p=>p.id===w);}
function crWhoName(r){return r.who&&crWhoOk(r.who)?who(r.who).name:String(r.whoTxt||"").trim().slice(0,40);}
// ── how many are eating ──
function crHeads(s,d){
  const n=crInt(crDay(s.id,d).n);if(n)return {n,from:"you"};
  try{if(typeof snGuestHeads==="function"){const g=crInt(snGuestHeads(s.id,d));if(g)return {n:g,from:"guests"};}}catch(e){}   // GUESTS STAYING, when it is there
  try{if(typeof isOut==="function"&&isOut(s)){const K=outCalc(s.id),t=K.adults+K.kids;if(t>0)return {n:Math.min(t,CR_HEADS_MAX),from:"who"};}}catch(e){}
  return null;
}
// ── how many one batch feeds ──
function crYield(m){
  const y=String((m&&m.yield)||"").toLowerCase().trim();if(!y)return 0;
  const a=/^(\d{1,3})$/.exec(y);if(a)return crInt(a[1],CR_SERVES_MAX);
  const b=/\b(?:serves|feeds|servings?)\s*:?\s*(\d{1,3})\b/.exec(y)||/\b(\d{1,3})\s*(?:(?:-|–|to)\s*\d{1,3}\s*)?(?:servings?|people|persons?|portions?)\b/.exec(y);
  return b?crInt(b[1],CR_SERVES_MAX):0;
}
function crServes(sid,mid){const m=recipes()[mid];if(!m)return null;const y=crYield(m);if(y)return {n:y,from:"recipe"};const n=crInt((crRec(sid).serves||{})[mid],CR_SERVES_MAX);return n?{n,from:"you"}:null;}
function crMidOk(mid){return typeof mid==="string"&&/^[^.#$\[\]\/]{1,80}$/.test(mid);}
// ── the shopping list: what the menu needs, scaled and added up ──
// A unit, made safe for a path, singular and plural folded together ("cups" → "cup", "boxes" → "box", "loaves" → "loaf") so
// "1 cup + 2 cups" adds up to 3 cup. (Hub review 2026-12-04.) The parser's own T/t reading is left as it is.
const CR_PLURAL={loaves:"loaf",boxes:"box",bunches:"bunch",pinches:"pinch",dashes:"dash",inches:"inch"};
function crUnit(u){let k=String(u||"").toLowerCase().replace(/[.#$\[\]\/\s]/g,"");if(CR_PLURAL[k])k=CR_PLURAL[k];else if(k.length>2&&/s$/.test(k)&&!/ss$/.test(k))k=k.slice(0,-1);return k||"_";}
function crPl(n,w){return n+" "+w+(n===1?"":"s");}
function crPeople(n){return n+(n===1?" person":" people");}
function crR2(x){return Math.round(x*100)/100;}
function crRound(q,u){return (u==="_"||CR_WHOLE.test(u))?Math.ceil(q-1e-9):Math.ceil(q*4-1e-9)/4;}
function crKeyId(k){return String(k||"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60)||"x";}
function crLines(txt){return String(txt||"").split("\n").reduce((a,l)=>a.concat(l.split(/\s\+\s/)),[]);}   // as grIngRows splits them
function crNeed(s){
  const t=today(),out={by:{},order:[],askN:[],askS:[],words:[],noIng:[],used:[]};
  if(typeof grIngParse!=="function"||typeof grKey!=="function"){out.nokit=true;return out;}
  crAll(s).filter(x=>x.d>=t).forEach(x=>{
    const m=crRecipe(x.r),lbl=crName(x.r)+" ("+DOW[dOf(x.d).getUTCDay()]+")";
    if(!m){out.words.push(lbl);return;}
    if(!String(m.ing||"").trim()){out.noIng.push(lbl);return;}
    const h=crHeads(s,x.d),sv=crServes(s.id,x.r.mid);
    if(!h){if(out.askN.indexOf(x.d)<0)out.askN.push(x.d);return;}
    if(!sv){if(out.askS.indexOf(x.r.mid)<0)out.askS.push(x.r.mid);return;}
    const f=h.n/sv.n;out.used.push({lbl,d:x.d,t:x.t,n:h.n,feeds:sv.n,f});
    crLines(m.ing).forEach(line=>{let p=null;try{p=grIngParse(line);}catch(e){}if(!p||!p.name)return;const k=grKey(p.name);if(!k)return;
      if(!out.by[k]){out.by[k]={k,name:p.name,q:{},none:false,meals:[]};out.order.push(k);}
      const g=out.by[k];if(g.meals.indexOf(lbl)<0)g.meals.push(lbl);
      if(p.qty>0){const u=crUnit(p.unit);g.q[u]=(g.q[u]||0)+p.qty*f;}else g.none=true;});
  });
  out.order.forEach(k=>{const g=out.by[k];Object.keys(g.q).forEach(u=>{g.q[u]=crRound(g.q[u],u);});});
  return out;
}
function crQtyTxt(q,plus){return Object.keys(q||{}).map(u=>(plus?"+":"")+crR2(q[u])+(u==="_"?"":" "+u)).join(" · ");}
function crWhy(name,gid){
  let dup=null;try{dup=typeof grFindDup==="function"?grFindDup(name):null;}catch(e){}
  if(dup&&!(dup.kind==="item"&&dup.id===gid))return "on the list"+(dup.kind==="item"&&typeof grQtyTxt==="function"&&grQtyTxt(dup.it)?" ("+grQtyTxt(dup.it)+")":"");
  let have="";try{have=typeof grHaveIt==="function"?grHaveIt(name)||"":"";}catch(e){}if(have)return have;
  try{if(typeof grIsBasic==="function"&&grIsBasic(name))return "🧂 basic";}catch(e){}
  return "";
}
// What a tap would do now: new / more (only the extra) / off (she left it off before; more is needed now) / less (said, never taken off).
function crDiff(s){
  const N=crNeed(s),S=crRec(s.id).sent||{},rows=[];let same=0;
  N.order.forEach(k=>{const n=N.by[k],was=S[crKeyId(k)],W=(was&&was.q&&typeof was.q==="object")?was.q:{},add={},less=[];
    Object.keys(n.q).forEach(u=>{const d=crR2(n.q[u]-(+W[u]||0));if(d>0)add[u]=d;else if(d<0)less.push(u);});
    Object.keys(W).forEach(u=>{if(!(u in n.q)&&+W[u]>0)less.push(u);});
    if(!was){const why=crWhy(n.name,"");rows.push({k,n,was:null,add,st:"new",why,on:!why});return;}
    if(Object.keys(add).length){rows.push({k,n,was,add,st:was.off?"off":"more",why:was.off?"you left it off before":"",on:!was.off});return;}
    if(less.length&&!was.off){rows.push({k,n,was,add:{},st:"less",on:false});return;}
    same++;});
  return {N,rows,same};
}
// ── cook ahead and who's bringing ──
function crBigDishes(s){const out=[];ideasOf(s.id).filter(it=>!it.skip&&it.meal&&typeof it.meal==="object").forEach(it=>{const day=ideaDay(it);ideaLines(it,"food").forEach(L=>out.push({it,day,r:L.r,id:L.id}));});return out;}
function crAhead(s){
  const out=[];crAll(s).forEach(x=>{const a=x.r.ahead;if(isIso(a)&&a<=x.d)out.push({on:a,d:x.d,t:x.t,name:crName(x.r)});});
  crBigDishes(s).forEach(x=>{const n=Math.floor(+x.r.days);if(x.r.how==="ahead"&&x.day&&n>=1&&n<=14)out.push({on:addDays(x.day,-n),d:x.day,t:"",name:String(x.r.name||""),big:x.it});});
  const ord={b:0,l:1,d:2,s:3,"":4};
  return out.sort((a,b)=>a.on.localeCompare(b.on)||a.d.localeCompare(b.d)||ord[a.t]-ord[b.t]||String(a.name).localeCompare(String(b.name)));
}
function crBring(s){
  const by={},order=[],add=(nm,x)=>{const k=nm.toLowerCase();if(!by[k]){by[k]={name:nm,items:[]};order.push(k);}by[k].items.push(x);};
  crAll(s).forEach(x=>{const nm=crWhoName(x.r);if(nm)add(nm,{name:crName(x.r),d:x.d,t:x.t});});
  crBigDishes(s).forEach(x=>{if(x.r.how!=="bring")return;const nm=x.r.who&&crWhoOk(x.r.who)?who(x.r.who).name:String(x.r.whoTxt||"").trim().slice(0,40);add(nm,{name:String(x.r.name||""),d:x.day,t:"",big:x.it});});
  return order.map(k=>by[k]).sort((a,b)=>(!a.name)-(!b.name)||a.name.localeCompare(b.name));
}
function crGuests(s){const m={};crAll(s).forEach(x=>{const n=String(x.r.whoTxt||"").trim();if(n&&!m[n.toLowerCase()])m[n.toLowerCase()]=n;});
  crBigDishes(s).forEach(x=>{const n=String(x.r.whoTxt||"").trim();if(n&&!m[n.toLowerCase()])m[n.toLowerCase()]=n;});return Object.keys(m).sort().map(k=>m[k]);}
function crBigs(s,d){return ideasOf(s.id).filter(it=>!it.skip&&it.meal&&typeof it.meal==="object"&&whens(it).some(w=>w.d===d));}
// ── the Kitchen's meal plan ──
function crKitOn(sid,d){return !crDay(sid,d).nokit;}
function crKitNow(d,t){const rec=kRec(d);return {cur:slotVal(rec,t),name:slotName(rec,t),sides:t==="d"?sidesOf(d).length:0};}
function crPut(d,t,v){   // the Kitchen's own writer; true only when the meal plan really holds it after
  if(typeof kitRotDaySet!=="function"){nokit();return false;}
  try{kitRotDaySet(d,t,v);}catch(e){nokit();return false;}
  return menuAt(d,t,false,v);
}
// ── drawing ──
function crTab(s,V){if(crDays(s).length){const n=crAll(s).length;V.push(["crowd","🍽 Menu",n?n+" meal"+(n===1?"":"s"):""]);}else if(snView==="crowd")snView="ideas";}
function crStyle(){try{if(typeof document!=="undefined"&&document.createElement&&!document.getElementById("cr-style")){const e=document.createElement("style");e.id="cr-style";e.textContent=CR_CSS;document.head.appendChild(e);}}catch(e){}}
function crSlotRow(s,d,x){
  const r=crSlot(s.id,d,x[0]),a="'"+d+"','"+x[0]+"'";
  if(!r)return '<button class="cr-slot empty" onclick="snCrowdOpen('+a+')"><span>'+x[1]+" "+x[2]+'</span><i>＋ add</i></button>';
  const bits=[];if(r.mid)bits.push(crRecipe(r)?"📖 recipe":"📖 recipe gone — words now");
  if(isIso(r.ahead))bits.push("🥣 make "+(r.ahead===d?"that day":fmtShort(r.ahead)));
  const w=crWhoName(r);if(w)bits.push("🚗 "+esc(w));
  if(r.kit&&menuAt(d,x[0],false,crVal(r)))bits.push("📅 on the meal plan");else if(crKitOn(s.id,d)&&d>=today())bits.push("not on the meal plan");
  return '<button class="cr-slot" onclick="snCrowdOpen('+a+')"><span>'+x[1]+" "+x[2]+'</span><b>'+esc(crName(r))+'</b>'+(bits.length?'<small>'+bits.join(" · ")+'</small>':"")+'</button>';
}
function crDayHTML(s,d){
  const h=crHeads(s,d),D=crDay(s.id,d),kit=!D.nokit,B=crBigs(s,d),past=d<today();
  let o='<div class="sn-grp cr-day'+(past?" past":"")+'"><div class="cr-dh"><b>'+fmtDay(d)+(d===today()?" · today":"")+'</b>'
    +'<label class="cr-n">👥 <input type="number" inputmode="numeric" min="1" max="99" value="'+(D.n?esc(crInt(D.n)||""):"")+'" placeholder="'+(h?h.n:"?")+'" onchange="snCrowdN(\''+d+'\',this.value)"> people'
    +(h&&h.from!=="you"?' <small>'+(h.from==="who"?"from who’s coming":"from who’s staying")+'</small>':"")+'</label>'
    +(past?"":'<button class="sn-tool cr-kit'+(kit?" on":"")+'" onclick="snCrowdKit(\''+d+'\')">'+(kit?"📅 Goes on the meal plan":"Stays off the meal plan")+'</button>')+'</div>';
  if(B.length)o+='<div class="cr-big">'+B.map(it=>'<button class="sn-tool" onclick="snMeal(\''+esc(it.id)+'\')">⏱ '+esc((it.emoji?it.emoji+" ":"")+(it.t||""))+' — the big meal’s timeline</button>').join("")+'</div>';
  return o+crMeals(s.id).map(x=>crSlotRow(s,d,x)).join("")+'</div>';
}
function crowdViewHTML(s){
  crStyle();
  const A=crAhead(s),W=crBring(s),nb=W.reduce((n,g)=>n+g.items.length,0);
  let h='<div class="sn-sub">A menu for every day of '+esc(s.name||"it")+'. Pick a recipe from the Kitchen or type the meal. Nothing goes to the Shopping List until you tap 🛒.</div>'
    +'<div class="cr-tabs">'+[["menu","🍽 Menu",""],["ahead","🥣 Cook ahead",A.length?A.length+"":""],["bring","🚗 Who’s bringing",nb?nb+"":""]].map(v=>'<button class="sn-f'+(crView===v[0]?" on":"")+'" onclick="snCrowdView(\''+v[0]+'\')">'+v[1]+(v[2]?" "+v[2]:"")+'</button>').join("")
    +'<button class="sn-go" onclick="snCrowdShop()">🛒 Make the shopping list</button></div>';
  if(crView==="ahead"){
    if(!A.length)return h+'<div class="sn-empty">Nothing to make ahead yet. Open a meal on the menu and pick a day under 🥣 Make it ahead.</div>';
    let last="";A.forEach(x=>{if(x.on!==last){h+=(last?'</div>':"")+'<div class="sn-gh2'+(x.on<today()?" late":"")+'">'+(x.on<s.start?"Before the visit — ":"During the visit — ")+fmtDay(x.on)+(x.on===today()?" · today":"")+'</div><div class="sn-grp">';last=x.on;}
      const n=x.t?(crHeads(s,x.d)||{}).n:0;
      h+='<div class="sn-ln"><span class="sn-lt">🥣 '+esc(x.name)+'<small>for '+fmtDay(x.d)+(x.t?", "+crMealName(x.t):"")+(n?" · "+crPeople(n):"")+(x.big?" · "+esc(x.big.t||"")+" (big meal)":"")+'</small></span></div>';});
    return h+'</div>';
  }
  if(crView==="bring"){
    if(!W.length)return h+'<div class="sn-empty">Nobody is bringing anything yet. Open a meal on the menu and pick who brings or makes it.</div>';
    W.forEach(g=>{h+='<div class="sn-gh2">'+esc(g.name||"Nobody yet")+'</div><div class="sn-grp">'+g.items.map(x=>'<div class="sn-ln"><span class="sn-lt">'+esc(x.name)+'<small>'+(x.d?fmtDay(x.d):"no day yet")+(x.t?", "+crMealName(x.t):"")+(x.big?" · "+esc(x.big.t||"")+" (big meal)":"")+'</small></span></div>').join("")+'</div>';});
    return h;
  }
  const D=crDays(s),t=today(),old=D.filter(d=>d<t).length;
  if(old&&!crOld)h+='<div class="sn-acts"><button class="sn-tool" onclick="snCrowdOld()">Show '+crPl(old,"earlier day")+'</button></div>';
  D.filter(d=>crOld||d>=t).forEach(d=>{h+=crDayHTML(s,d);});
  if(crLong(s))h+='<div class="sn-sub">Showing the first '+CR_DAYS_MAX+' days.</div>';
  h+='<div class="sn-acts"><button class="sn-tool" onclick="snCrowdSnack()">'+(crRec(s.id).snack?"No snack row":"＋ A snack row too")+'</button></div>';
  return h;
}
// ── the pop-ups: one meal · the shopping list ──
function crowdSheetOf(t){return t==="crw"||t==="crs";}
function crowdSheet(){return snEdit.type==="crs"?crShopSheet():crSlotSheet();}
function crSlotSheet(){
  const e=snEdit,f=e.form,s=season(e.sid),foot='<button class="sn-tool" onclick="snCancel()">Cancel</button>';
  if(!s)return '<div class="sn-sub">That plan is gone.</div>'+foot;
  const old=crSlot(s.id,e.d,e.t),R=recipes(),ids=Object.keys(R).filter(k=>R[k]&&R[k].name).sort((a,b)=>String(R[a].name).localeCompare(String(R[b].name))),h0=crHeads(s,e.d),m=CR_MEALS.find(x=>x[0]===e.t);
  let h='<div class="sn-h2">'+m[1]+" "+fmtDay(e.d)+" · "+m[2]+'</div><div class="sn-sub">'+(h0?"For "+crPeople(h0.n)+".":"How many are eating? Type it on the day’s row.")+'</div>';
  if(ids.length)h+='<div class="sn-form"><label class="sn-fl wide"><span>A recipe from the Kitchen</span><select onchange="snCrowdMid(this.value)"><option value="">— no recipe, just words —</option>'
    +ids.map(k=>'<option value="'+esc(k)+'"'+(f.mid===k?" selected":"")+'>'+esc((R[k].emoji?R[k].emoji+" ":"")+R[k].name)+'</option>').join("")+'</select></label></div>';
  h+='<div class="sn-form">'+field("txt",ids.length?"…or type the meal":"The meal",f.mid?"":"Tacos","","wide")+'</div>';
  if(f.mid&&!R[f.mid])h+='<div class="sn-sub">📖 Its recipe was taken out of the Kitchen, so it is just words now.</div>';
  h+='<div class="sn-lab">🥣 Make it ahead <small>— optional</small></div><div class="sn-chips">'+[[0,"Cooked that day"],[1,"1 day before"],[2,"2 days before"],[3,"3 days before"]].map(x=>{const v=x[0]?addDays(e.d,-x[0]):"";return '<button class="sn-f'+(String(f.ahead||"")===v?" on":"")+'" onclick="snCrowdAhead('+x[0]+')">'+x[1]+'</button>';}).join("")+'</div>'
    +'<div class="sn-form">'+field("ahead","…or the day to make it","","date")+'</div>';
  const G=crGuests(s);
  h+='<div class="sn-lab">🚗 Who brings or makes it <small>— optional</small></div><div class="sn-chips">'+people().map(p=>'<button class="sn-f'+(f.who===p.id&&!String(f.whoTxt||"").trim()?" on":"")+'" onclick="snCrowdWho(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")
    +G.map(g=>'<button class="sn-f'+(String(f.whoTxt||"").trim().toLowerCase()===g.toLowerCase()?" on":"")+'" onclick="snCrowdGuest(\''+esc(g.replace(/\\/g,"\\\\").replace(/'/g,"\\'"))+'\')">'+esc(g)+'</button>').join("")+'</div>'
    +'<div class="sn-form">'+field("whoTxt","…or a guest’s name","Grandma","","wide")+'</div>';
  // the Kitchen's meal plan: say what is there; ask before replacing anything that isn't this meal
  const v=crFormVal(f),K=crKitNow(e.d,e.t),kitOk=crKitOn(s.id,e.d)&&e.d>=today(),ours=!!(old&&old.kit&&menuAt(e.d,e.t,false,crVal(old)));
  const same=!!(v&&menuAt(e.d,e.t,false,v)),busy=kitOk&&!same&&((!!K.name&&!ours)||K.sides>0);
  let acts='<button class="sn-tool sn-save" onclick="snCrowdSave(\'put\')">Save</button>';
  if(!kitOk)h+='<div class="sn-sub">'+(e.d<today()?"This day went by, so the meal plan isn’t changed.":"This day stays off the Kitchen meal plan (the day’s 📅 button).")+'</div>';
  else if(busy){h+='<div class="sn-ask"><span>The meal plan already has '+esc(K.name||"a dinner")+(K.sides?" + "+crPl(K.sides,"side"):"")+' for this '+crMealName(e.t)+'. What should happen?</span></div>';
    acts='<button class="sn-tool sn-save" onclick="snCrowdSave(\'replace\')">Save, and replace it on the meal plan'+(K.sides?" (its sides come off too)":"")+'</button><button class="sn-tool" onclick="snCrowdSave(\'leave\')">Save, leave the meal plan</button>';}
  else h+='<div class="sn-sub">📅 It goes on the Kitchen meal plan too, so it shows everywhere the menu does.</div>';
  h+='<div class="sn-acts sn-foot">'+acts+foot;
  if(old)h+=(old.kit&&menuAt(e.d,e.t,false,crVal(old))&&e.d>=today()?'<button class="sn-tool sn-del" onclick="snCrowdClear(1)">✕ Clear, and take it off the meal plan</button><button class="sn-tool sn-del" onclick="snCrowdClear(0)">✕ Clear here only</button>'
    :'<button class="sn-tool sn-del" onclick="snCrowdClear(0)">✕ Clear</button>');
  return h+'</div>'+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
function crFormVal(f){const R=recipes(),mid=f.mid&&R[f.mid]?f.mid:"",txt=String(f.txt||"").trim().slice(0,80);return mid?{mid}:(txt?{txt}:null);}
function crShopSheet(){
  const e=snEdit,s=season(e.sid),foot='<button class="sn-tool" onclick="snCancel()">Cancel</button>';
  if(!s)return '<div class="sn-sub">That plan is gone.</div>'+foot;
  const X=crDiff(s),N=X.N,R=recipes();e.tick=e.tick||{};
  let h='<div class="sn-h2">🛒 Shopping list — '+esc(s.name||"")+'</div>'
    +'<div class="sn-sub">Each recipe is sized for the people eating that day, then everything is added up. A recipe’s serving count comes from its “Makes” line (like “6 servings” or “Serves 8”); when it doesn’t say, you’re asked here. Days that went by are left out.</div>';
  if(N.nokit)return h+'<div class="sn-empty">The Kitchen isn’t ready — try again in a moment.</div>'+'<div class="sn-acts sn-foot">'+foot+'</div>';
  const waits=N.askN.length+N.askS.length;
  N.askN.forEach(d=>{h+='<div class="sn-ask"><span>How many are eating on '+fmtDay(d)+'?</span><input class="cr-in" type="number" inputmode="numeric" min="1" max="99" placeholder="people" onchange="snCrowdN(\''+d+'\',this.value)"></div>';});
  N.askS.forEach(mid=>{const m=R[mid]||{};h+='<div class="sn-ask"><span>One batch of <b>'+esc(m.name||"")+'</b> feeds how many? Its recipe '+(String(m.yield||"").trim()?"says “"+esc(String(m.yield).slice(0,60))+"”, which isn’t a number of people.":"doesn’t say.")+'</span><input class="cr-in" type="number" inputmode="numeric" min="1" max="200" placeholder="people" onchange="snCrowdServes(\''+esc(mid)+'\',this.value)"></div>';});
  if(waits)h+='<div class="sn-msg">Meals waiting on an answer above are left out until you answer.</div>';
  if(N.used.length)h+='<div class="sn-lab">How much of each recipe</div>'+N.used.map(u=>'<div class="cr-use">'+esc(u.lbl)+' — '+u.n+' eating, feeds '+u.feeds+' → ×'+crR2(u.f)+'</div>').join("");
  const live=X.rows.filter(r=>r.st!=="less");
  if(live.length)h+='<div class="sn-lab">To add</div>';
  live.forEach(r=>{const on=r.k in e.tick?!!e.tick[r.k]:r.on,amt=r.st==="new"?crQtyTxt(r.n.q):crQtyTxt(r.add,true);
    h+='<div class="sn-ln wrap"><button class="sn-tick'+(on?" on":"")+'" onclick="snCrowdTick(\''+esc(r.k)+'\')">'+(on?"☑":"☐")+'</button><span class="sn-lt">'+esc(r.n.name)+(amt?' <b class="cr-q">'+esc(amt)+'</b>':"")+(r.st==="more"?' <span class="sn-chip">more now</span>':"")+(r.why?' <span class="sn-chip">'+esc(r.why)+'</span>':"")+'<small>'+esc(r.n.meals.join(", "))+'</small></span></div>';});
  X.rows.filter(r=>r.st==="less").forEach(r=>{h+='<div class="sn-ln"><span class="sn-lt">'+esc(r.n.name)+' <span class="sn-chip">needs less now</span><small>Sent '+esc(crQtyTxt(r.was.q)||"some")+', now '+esc(crQtyTxt(r.n.q)||"none")+'. The list isn’t changed — take some off yourself if you want.</small></span></div>';});
  if(X.same)h+='<div class="sn-sub">'+crPl(X.same,"thing")+' from this menu '+(X.same===1?"is":"are")+' already on the list and haven’t changed.</div>';
  if(N.words.length)h+='<div class="sn-sub">Typed meals (no recipe): '+esc(N.words.join(", "))+'. Add what to buy for them as 🧺 supplies.</div>';
  if(N.noIng.length)h+='<div class="sn-sub">Recipes with no ingredients yet: '+esc(N.noIng.join(", "))+'. Add them in 🍽 Meals ▸ 📚 Meal library.</div>';
  if(!live.length&&!waits)h+='<div class="sn-empty">'+(X.same?"Nothing new to add.":"No recipes on the menu from today on.")+'</div>';
  h+='<div class="sn-sub">If you also tap 🛒 Shop for this week in 🍽 Meals, it offers these meals again at the recipe’s own size — untick them there.</div>';
  const n=live.filter(r=>r.k in e.tick?!!e.tick[r.k]:r.on).length;
  return h+'<div class="sn-acts sn-foot">'+(live.length?'<button class="sn-go" onclick="snCrowdShopGo()">'+(n?"🛒 Add "+n+" to the Shopping List":"Leave them all off")+'</button>':"")+foot+'</div>'+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
// ── taps ──
function crCur(){const s=season(curSid());return (s&&crDays(s).length)?s:null;}
function snCrowdView(v){crView=(v==="ahead"||v==="bring")?v:"menu";draw();}
function snCrowdOld(){crOld=!crOld;draw();}
function snCrowdOpen(d,t){const s=crCur();if(!s||!crMom()||crDays(s).indexOf(d)<0||!CR_MEALS.some(x=>x[0]===t))return;const r=crSlot(s.id,d,t)||{};
  snEdit={type:"crw",sid:s.id,d,t,form:{mid:r.mid||"",txt:r.mid?"":String(r.txt||""),ahead:isIso(r.ahead)?r.ahead:"",who:r.who||"",whoTxt:r.who?"":String(r.whoTxt||"")}};draw();}
function snCrowdMid(v){const e=snEdit;if(!e||e.type!=="crw")return;const R=recipes();e.form.mid=R[v]?v:"";if(R[v])e.form.txt="";e.msg="";draw();}
function snCrowdAhead(n){const e=snEdit;if(!e||e.type!=="crw")return;n=Math.floor(+n);e.form.ahead=(n>=1&&n<=3)?addDays(e.d,-n):"";e.msg="";draw();}
function snCrowdWho(id){const e=snEdit;if(!e||e.type!=="crw"||!crWhoOk(id))return;const f=e.form;f.who=(f.who===id&&!String(f.whoTxt||"").trim())?"":id;f.whoTxt="";draw();}
function snCrowdGuest(n){const e=snEdit;if(!e||e.type!=="crw")return;const f=e.form,v=String(n||"").slice(0,40);f.whoTxt=String(f.whoTxt||"").trim().toLowerCase()===v.toLowerCase()?"":v;f.who="";draw();}
// how: put (the spot is free, or already this meal) · replace (she chose to) · leave (keep the meal plan as it is)
function snCrowdSave(how){
  const e=snEdit;if(!e||e.type!=="crw"||!crMom())return false;const s=season(e.sid);if(!s||crDays(s).indexOf(e.d)<0)return false;
  const f=e.form,R=recipes(),old=crSlot(s.id,e.d,e.t),d=e.d,t=e.t;
  const mid=f.mid&&(R[f.mid]||(old&&old.mid===f.mid))?String(f.mid):"",txt=mid?String((R[mid]&&R[mid].name)||(old&&old.txt)||"").slice(0,80):String(f.txt||"").trim().slice(0,80);
  if(!mid&&!txt){e.msg="Pick a recipe or type the meal.";draw();return false;}
  const ahead=String(f.ahead||"").trim();
  if(ahead&&(!isIso(ahead)||ahead>d||daysTo(ahead,d)>CR_AHEAD_MAX)){e.msg="The day to make it is on or before "+fmtDay(d)+" (up to "+CR_AHEAD_MAX+" days before).";draw();return false;}
  const whoTxt=String(f.whoTxt||"").trim().slice(0,40),wh=whoTxt?"":(crWhoOk(f.who)?f.who:"");
  const want={mid:mid||null,txt:txt||null,ahead:ahead||null,who:wh||null,whoTxt:whoTxt||null};
  const vNew=mid&&R[mid]?{mid}:{txt},vOld=old?crVal(old):null,changed=!old||JSON.stringify(vOld)!==JSON.stringify(vNew);
  let kit=!!(old&&old.kit&&!changed&&menuAt(d,t,false,vNew));
  if(crKitOn(s.id,d)&&d>=today()&&!dry()&&!kit){
    if(menuAt(d,t,false,vNew))kit=true;
    else{const K=crKitNow(d,t),ours=!!(old&&old.kit&&vOld&&menuAt(d,t,false,vOld)),busy=(!!K.name&&!ours)||K.sides>0;
      if(busy&&how==="put"){e.msg="The meal plan has something there now. Pick one of the choices.";draw();return false;}
      if(!busy||how==="replace")kit=crPut(d,t,vNew);}
  }
  const b=crB(s.id)+"day/"+d+"/"+t,up={};
  if(!old){const rec={ts:Date.now()};Object.keys(want).forEach(k=>{if(want[k]!=null)rec[k]=want[k];});if(kit)rec.kit=true;up[b]=rec;}
  else{Object.keys(want).forEach(k=>{const w=old[k]==null?null:old[k];if(w!==want[k])up[b+"/"+k]=want[k];});if(!!old.kit!==kit)up[b+"/kit"]=kit?true:null;}
  if(Object.keys(up).length)crApply(up);
  if(kit&&!(old&&old.kit&&!changed))toast("📅 "+txt+" → the meal plan, "+fmtDay(d)+", "+crMealName(t));
  snEdit=null;draw();return true;
}
function snCrowdClear(off){
  const e=snEdit;if(!e||e.type!=="crw"||!crMom())return;const s=season(e.sid),old=s&&crSlot(s.id,e.d,e.t);if(!old)return;
  if(off&&old.kit&&e.d>=today()&&!dry()){const v=crVal(old);if(menuAt(e.d,e.t,false,v)){if(typeof kitRotDaySet!=="function"){nokit();return;}try{kitRotDaySet(e.d,e.t,null);}catch(x){nokit();return;}
    if(menuAt(e.d,e.t,false,v)){e.msg="The meal plan didn’t change.";draw();return;}}}
  else if(old.kit&&menuAt(e.d,e.t,false,crVal(old)))toast("It’s still on the meal plan. Change it in 🍽 Meals if you want it off.");
  const up={};up[crB(s.id)+"day/"+e.d+"/"+e.t]=null;crApply(up);snEdit=null;draw();
}
function snCrowdN(d,v){
  const s=crCur();if(!s||!crMom()||crDays(s).indexOf(d)<0)return;const t=String(v==null?"":v).trim(),n=crInt(t);
  if(t&&!n){toast("Type how many people, 1 to "+CR_HEADS_MAX);draw();return;}
  const was=crInt(crDay(s.id,d).n)||null;if(was===(n||null))return;
  const up={};up[crB(s.id)+"day/"+d+"/n"]=n||null;crApply(up);draw();
}
function snCrowdServes(mid,v){
  const s=crCur();if(!s||!crMom()||!crMidOk(mid)||!recipes()[mid])return;const n=crInt(v,CR_SERVES_MAX);
  if(!n){toast("Type how many people one batch feeds, 1 to "+CR_SERVES_MAX);draw();return;}
  const up={};up[crB(s.id)+"serves/"+mid]=n;crApply(up);draw();
}
function snCrowdSnack(){const s=crCur();if(!s)return;const up={};up[crB(s.id)+"snack"]=crRec(s.id).snack?null:true;crApply(up);draw();}
// The day's 📅 switch. On: the day's meals that fit go on now (a spot holding something else is left — open that meal to choose).
// Off: nothing is taken off the meal plan by itself.
function snCrowdKit(d){
  const s=crCur();if(!s||!crMom()||crDays(s).indexOf(d)<0||d<today())return;const on=crKitOn(s.id,d),up={};
  up[crB(s.id)+"day/"+d+"/nokit"]=on?true:null;
  if(on){if(crMeals(s.id).some(x=>{const r=crSlot(s.id,d,x[0]);return r&&r.kit;}))toast("Meals already on the meal plan stay there. Change them in 🍽 Meals if you want them off.");}
  else if(!dry()){let held=0,put=0;crMeals(s.id).forEach(x=>{const r=crSlot(s.id,d,x[0]);if(!r)return;const v=crVal(r),b=crB(s.id)+"day/"+d+"/"+x[0]+"/kit";
    if(menuAt(d,x[0],false,v)){if(!r.kit)up[b]=true;return;}
    const K=crKitNow(d,x[0]);if(K.name||K.sides){held++;if(r.kit)up[b]=null;return;}
    if(crPut(d,x[0],v)){up[b]=true;put++;}});
    if(put||held)toast((put?"📅 "+crPl(put,"meal")+" on the meal plan":"")+(put&&held?" · ":"")+(held?crPl(held,"spot")+" already had something — open the meal to choose":""));}
  crApply(up);draw();
}
function snCrowdShop(){const s=crCur();if(!s||!crMom())return;snEdit={type:"crs",sid:s.id,tick:{}};draw();}
function snCrowdTick(k){const e=snEdit;if(!e||e.type!=="crs")return;const s=season(e.sid);if(!s)return;const r=crDiff(s).rows.find(x=>x.k===k&&x.st!=="less");if(!r)return;
  e.tick[k]=!(k in e.tick?!!e.tick[k]:r.on);draw();}
// Add: a row this menu put on the list before (still there) gets only the extra, merged (grMergeQty + grPut); a ticked row the
// list already has by name is merged into that row, as the Kitchen's own "Add to the list" does; anything else is a new row
// (grCreate, back-link ref.cr). Every offered row is then remembered in sent/ — added, or left off — so the next tap offers only changes.
function snCrowdShopGo(){
  const e=snEdit;if(!e||e.type!=="crs"||!crMom())return false;const s=season(e.sid);if(!s||!canShop())return false;
  if(typeof grPut!=="function"||typeof grMergeQty!=="function"){toast("The Shopping List isn’t ready — try again in a moment");return false;}
  const X=crDiff(s),G=grItems(),up={},lbl=((s.emoji||"🎉")+" "+(s.name||"")).trim()+" · menu",src={k:"season",lbl};let added=0,merged=0,left=0;
  X.rows.filter(r=>r.st!=="less").forEach(r=>{
    const id=crKeyId(r.k),on=r.k in e.tick?!!e.tick[r.k]:r.on,W=(r.was&&r.was.q)||{},q=Object.assign({},W);Object.keys(r.add).forEach(u=>{q[u]=crR2((+q[u]||0)+r.add[u]);});
    const rec={name:r.n.name,q,ts:Date.now()};if(r.n.none)rec.none=true;if(r.was&&r.was.gid)rec.gid=r.was.gid;
    if(!on){rec.off=true;Object.keys(r.n.q).forEach(u=>{if(!(+q[u]>=r.n.q[u]))q[u]=r.n.q[u];});left++;up[crB(s.id)+"sent/"+id]=rec;return;}
    const units=Object.keys(r.add);let gid=(r.was&&r.was.gid&&G[r.was.gid])?r.was.gid:"";
    if(!gid){let dup=null;try{dup=grFindDup(r.n.name);}catch(x){}if(dup&&dup.kind==="item"&&G[dup.id])gid=dup.id;}
    try{
      if(gid){let it=clone(G[gid]);units.forEach(u=>{it=grMergeQty(it,{qty:r.add[u],unit:u==="_"?"":u});});
        const ss=Array.isArray(it.src)?it.src.slice():[];if(!ss.some(x=>x&&x.k==="season"&&x.lbl===lbl))ss.push(src);it.src=ss;if(it.done){delete it.done;delete it.doneTs;}
        grPut(gid,it);merged++;}
      else{const p={name:r.n.name,ref:{cr:s.id+"/"+id}};if(units.length){p.qty=r.add[units[0]];if(units[0]!=="_")p.unit=units[0];}
        gid=grCreate(p,src,null)||"";if(!gid)return;
        if(units.length>1){let it=clone(grItems()[gid]);units.slice(1).forEach(u=>{it=grMergeQty(it,{qty:r.add[u],unit:u==="_"?"":u});});grPut(gid,it);}
        added++;}
    }catch(x){return;}
    rec.gid=gid;delete rec.off;up[crB(s.id)+"sent/"+id]=rec;
  });
  if(Object.keys(up).length)crApply(up);
  toast("🛒 "+(added||merged?added+" added"+(merged?" · "+merged+" added to rows already on the list":""):"Nothing added")+(left?" · "+left+" left off":""));
  snEdit=null;draw();return true;
}
const CR_CSS=`
.cr-tabs{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}
.cr-tabs .sn-go{margin-left:auto}
.cr-dh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:2px 0 6px}
.cr-dh>b{flex:1 1 140px;font-size:14px}
.cr-n{font-size:12.5px;font-weight:700;color:#475569;display:flex;align-items:center;gap:4px}
.cr-n input,.cr-in{width:58px;padding:5px 6px;border:1.5px solid var(--border);border-radius:8px;font:inherit;font-size:13px}
.cr-n small{font-weight:600;color:#64748b}
.cr-kit{font-size:11.5px}.cr-kit.on{border-color:#2B7A78;color:#0f766e}
.cr-big{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}
.cr-slot{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;width:100%;text-align:left;background:none;border:none;border-top:1px solid #f1f5f9;padding:7px 2px;font:inherit;cursor:pointer;color:inherit}
.cr-slot>span{flex:0 0 96px;font-size:12px;font-weight:800;color:#64748b}
.cr-slot>b{flex:1 1 140px;font-size:14px}
.cr-slot>small{flex:1 0 100%;padding-left:104px;font-size:11.5px;font-weight:700;color:#0f766e}
.cr-slot.empty i{font-style:normal;font-size:12.5px;font-weight:700;color:#94a3b8}
.cr-day.past{opacity:.7}
.cr-use{font-size:12px;color:#475569;padding:2px 0}
.cr-q{color:#3A7D44}
@media (max-width:480px){.cr-slot>small{padding-left:0}.cr-tabs .sn-go{margin-left:0}}
`;
Object.assign(window,{snCrowdView,snCrowdOld,snCrowdOpen,snCrowdMid,snCrowdAhead,snCrowdWho,snCrowdGuest,snCrowdSave,snCrowdClear,snCrowdN,snCrowdServes,snCrowdSnack,snCrowdKit,snCrowdShop,snCrowdTick,snCrowdShopGo});
window._snCrowdTest={crDays,crHeads,crYield,crUnit,crServes,crNeed,crDiff,crAhead,crBring,crRound,crKeyId,crowdViewHTML,crTab,OK:CR_OK,view:()=>crView};
// CROWD_END
// SNCOPY_START — 🔁 Copy a plan to next year (his ask 2026-12-15, getting ready for the family's yearly volunteer season: "get a
// checklist started of things that will be good for next year. That way, when it comes around, I'll know to purchase things and have
// it ready… set reminders of when to buy things, when to do things"; his pick on the plan the same day: "Every year copy" first).
// General purpose: any season or event except an outing (an outing is a one-off inside a bigger plan).
// One tap opens a PREVIEW; nothing is written until "Make next year's plan". Then ONE multi-path update through apply(), and every
// path is a NEW season's — this year's plan is never changed (cpPlan refuses anything outside seasons/list|ideas|extra/<new>):
//   seasons/list/<new>             {name, emoji, kind, start?, end?, stars?, from:<this year's sid>, ts}
//   seasons/extra/<new>/sup/<id>   {name, qty?}                        every supply back to "need": no ✓ have, no Shopping List link
//   seasons/extra/<new>/gear/<id>  {who?, size?, price?, by?, worn?}   SNGEAR: no last-year answers, no hand-downs; the month's year is worked out again
//   seasons/extra/<new>/todo/<id>  {t, who, due?, ahead?, stars?}      not done; a dated to-do keeps its distance from the start
//   seasons/ideas/<new>/<id>       {t, emoji?, by, size?, note?, bookBy?, sup?, todo?, food?:{name, mid?, ts}, ts}
//                                  not scheduled, no ✋ or ⭐ (next year's wishes are next year's), not done, not 🌙
// Every id is NEW: Mom's list, Dad's list and a kid's jobs key a to-do by its id, so a copy must never share one with this year's.
// A copied to-do with a who and a day goes to Dad's list or a kid's jobs on its day exactly like one typed in by hand (dadSync /
// outSync) — those are the reminders he asked for. The copy is not opened to the kids (no `kids`) until she opens it.
// COPIED BY A WHITELIST, field by field, so no bookkeeping crosses: have, gr, done, list, dadOn, jobFor, bid, via, ev, on, did,
// skip, star, want, booked, menu. A visit's generated reset to-dos (gsItem/gsJob) and anything a special kind of plan keeps for itself
// (an outing's cost, a visit's guests, a menu for a big group) stay behind. 🤫 SURPRISES STAY BEHIND: a surprise lives only in seasonSecret/; this never reads its words or writes there — the
// preview says how many stayed, so she can add them again by hand.
// Dates: with a start on both plans, every date moves by the days between the two starts (she can change next year's start in the
// preview); otherwise every date moves exactly one year (Feb 29 → Feb 28). "N days before" keeps its number: it counts from the
// idea's day, as it always did.
const CP_OK=/^seasons\/(list|ideas|extra)\/[^\/]+(\/|$)/;
function cpYear(iso){if(!isIso(iso))return "";let md=iso.slice(5);if(md==="02-29")md="02-28";return (+iso.slice(0,4)+1)+"-"+md;}
function cpName(name,start){
  const n=String(name||"").trim();if(/\b20\d\d\b/.test(n))return n.replace(/\b20\d\d\b/g,y=>String(+y+1)).slice(0,60);
  return (n+" "+(isIso(start)?start.slice(0,4):String(+today().slice(0,4)+1))).trim().slice(0,60);
}
function cpMover(s,start){const a=isIso(s&&s.start)?s.start:"",b=isIso(start)?start:"";if(a&&b){const n=daysTo(a,b);return d=>isIso(d)?addDays(d,n):"";}return cpYear;}
function cpSup(r){const o={name:String(r.name||"").trim().slice(0,80)};if(!o.name)return null;const q=Math.floor(+r.qty);if(q>0)o.qty=q;return o;}
function cpTodo(r,mv,onIdea){
  if(r.gsItem||r.gsJob)return null;const t=String(r.t||"").trim().slice(0,120);if(!t)return null;
  const o={t,who:(typeof r.who==="string"&&r.who)?r.who:"mom"},bn=Math.floor(+r.before);
  if(onIdea&&r.before!=null&&r.before!==""&&bn>=0&&bn<=365)o.before=bn;else if(isIso(r.due))o.due=mv(r.due);
  const ah=ahead(r);if(ah)o.ahead=ah;const st=jobStars(r);if(st)o.stars=st;return o;
}
function cpFood(r){const o={name:String(r.name||"").trim().slice(0,80),ts:Date.now()};if(!o.name)return null;if(typeof r.mid==="string"&&r.mid)o.mid=r.mid;return o;}
function cpMap(src,fn,pre,map){const o={};let i=0;Object.keys(src||{}).forEach(k=>{const v=src[k];if(!v||typeof v!=="object")return;const x=fn(v);if(x){const id=rid(pre)+(i++);o[id]=x;if(map)map[k]=id;/* SNGEAR: which new line came from which */}});return o;}
function cpIdea(it,mv,f,n,map){
  const t=String(it.t||"").trim().slice(0,80);if(!t)return null;
  const o={t,by:(typeof it.by==="string"&&it.by)?it.by:"mom",ts:Date.now()};
  const em=String(it.emoji||"").trim().slice(0,8),note=String(it.note||"").trim().slice(0,400);if(em)o.emoji=em;if(note)o.note=note;
  if(SN_SIZES.some(z=>z[0]===it.size))o.size=it.size;if(isIso(it.bookBy))o.bookBy=mv(it.bookBy);
  const sup=f.sup?cpMap(it.sup,cpSup,"u",map):{},todo=f.todo?cpMap(it.todo,r=>cpTodo(r,mv,true),"t"):{},food=cpMap(it.food,cpFood,"f");
  if(Object.keys(sup).length){o.sup=sup;n.sup+=Object.keys(sup).length;}
  if(Object.keys(todo).length){o.todo=todo;n.todo+=Object.keys(todo).length;}
  if(Object.keys(food).length)o.food=food;
  return o;
}
// The whole copy, worked out (new ids are made here; nothing is written): {nid, up, n:{ideas, sup, todo, secret}} or {msg}
function cpPlan(sid,f){
  const s=season(sid);if(!s||cpOut(s))return {msg:"This plan can't be copied."};
  const name=String(f.name||"").trim().slice(0,60);if(!name)return {msg:"Give it a name first."};
  const start=isIso(f.start)?f.start:"",end=isIso(f.end)?f.end:"";
  if(start&&end&&end<start)return {msg:"It ends before it starts — check the two dates."};
  const mv=cpMover(s,start),X=(snData.extra||{})[sid]||{},up={},n={ideas:0,sup:0,todo:0,secret:0},L=snData.list||{},map={};
  let nid=slug(name),k=2;while(L[nid]||snSecret[nid]||(snData.ideas||{})[nid]||(snData.extra||{})[nid])nid=slug(name)+"-"+(k++);
  const rec={name,emoji:String(s.emoji||"").trim().slice(0,8)||"🎉",kind:s.kind||"season",from:sid,ts:Date.now()};
  if(start)rec.start=start;if(end)rec.end=end;const sm=Math.floor(+s.stars);if(sm>0)rec.stars=sm;
  up["seasons/list/"+nid]=rec;
  if(f.sup){const S=cpMap(X.sup,cpSup,"u",map);Object.keys(S).forEach(id=>{up["seasons/extra/"+nid+"/sup/"+id]=S[id];n.sup++;});}
  if(f.todo){const T=cpMap(X.todo,r=>cpTodo(r,mv,false),"t");Object.keys(T).forEach(id=>{up["seasons/extra/"+nid+"/todo/"+id]=T[id];n.todo++;});}
  ideasOf(sid).forEach(it=>{
    if(it.gone||(f.pick&&!f.pick(it)))return;/* SNCLOSE: ✕ Let it go, or not one she's bringing along */if(hideOf(it)){n.secret++;return;}if(!f.ideas)return;
    const o=cpIdea(it,mv,f,n,map);if(o){o.was=it.id;if(f.mark)f.mark(it,o);/* SNCLOSE */up["seasons/ideas/"+nid+"/"+rid("i")]=o;n.ideas++;}
  });
  if(f.ideas&&typeof clNx==="function")clNx(sid).forEach(x=>{if(f.next&&!f.next(x))return;up["seasons/ideas/"+nid+"/"+rid("i")]=clNxIdea(x);n.ideas++;});   // SNCLOSE: 🌱 what she kept for next year
  n.gear=gmCopy(sid,map,nid,start,end,up);   // SNGEAR
  if(Object.keys(up).some(p=>!CP_OK.test(p)||p.split("/")[2]!==nid))return {msg:"Something went wrong — nothing was saved."};
  return {nid,up,n};
}
function cpOut(s){return typeof isOut==="function"&&isOut(s);}   // an outing is never copied (isOut lives in its own block, which a page may not have)
function cpHead(s){
  if(!s||cpOut(s))return "";
  const C=shownSeasons().filter(x=>x.from===s.id);
  return '<div class="sn-copy sn-kids"><span>🔁 '+(C.length?'Copied to '+C.map(x=>'<button class="sn-occ" onclick="snPick(\''+esc(x.id)+'\')">'+esc(x.emoji||"🎉")+" "+esc(x.name)+'</button>').join(" "):"Doing this again next year?")+'</span>'
    +'<button class="sn-tool" onclick="snCopyOpen()">Copy to next year</button></div>';
}
function copySheet(){
  const e=snEdit,f=e.form,s=season(e.sid);if(!s)return '<div class="sn-empty">That plan is gone.</div>';
  const A=cpPlan(e.sid,{name:"-",start:f.start,ideas:true,sup:true,todo:true}),n=A.n||{ideas:0,sup:0,todo:0,secret:0};
  const box=(k,lbl,why)=>'<label class="sn-check"><input type="checkbox"'+(f[k]?" checked":"")+' onchange="snCopyTog(\''+k+'\')"> '+lbl+'<span style="font-weight:400;color:#64748b">'+why+'</span></label>';
  let h='<div class="sn-h2">🔁 Copy '+esc(s.emoji||"🎉")+" "+esc(s.name||"")+' to next year</div>'
    +'<div class="sn-sub">This makes a new plan. This year’s plan stays just as it is. Nothing in the copy is ticked, scheduled or bought yet.</div>'
    +'<div class="sn-form">'+field("name","Name","","","wide")+field("start","Starts","","date")+field("end","Ends","","date")+'</div>'
    +box("sup","🧺 Supplies ("+n.sup+")"," — all back to “need”"+(n.gear?"; who, size, price and month come along":""))
    +box("todo","✅ To-dos ("+n.todo+")"," — none done; dated ones move with the start")
    +box("ideas","💡 Ideas ("+n.ideas+")"," — not scheduled yet, no ⭐");
  if(n.secret)h+='<div class="sn-sub">🤫 '+n.secret+' surprise'+(n.secret===1?" stays":"s stay")+' on this year’s plan. Add '+(n.secret===1?"it":"them")+' again by hand if you want '+(n.secret===1?"it":"them")+'.</div>';
  h+='<div class="sn-acts"><button class="sn-tool sn-save" onclick="snCopySave()">Make next year’s plan</button><button class="sn-tool" onclick="snCancel()">Cancel</button></div>';
  return h+(e.msg?'<div class="sn-msg">'+esc(e.msg)+'</div>':"");
}
function snCopyOpen(){
  const s=season(curSid());if(!s||cpOut(s))return;const start=cpYear(s.start);
  snEdit={type:"copy",sid:s.id,form:{name:cpName(s.name,start),start,end:cpYear(s.end),sup:true,todo:true,ideas:true}};draw();
}
function snCopyTog(k){if(!snEdit||snEdit.type!=="copy"||["sup","todo","ideas"].indexOf(k)<0)return;snEdit.form[k]=!snEdit.form[k];draw();}
function snCopySave(){
  const e=snEdit;if(!e||e.type!=="copy")return;
  const P=cpPlan(e.sid,e.form);if(P.msg){e.msg=P.msg;draw();return;}
  if(!apply(P.up))return;
  const r=P.up["seasons/list/"+P.nid];snSid=P.nid;try{HA_LS.setItem("ha_sn_sid",P.nid);}catch(x){}
  snEdit=null;snView="ideas";snFilter="all";toast("Made "+r.emoji+" "+r.name+" — nothing in it is ticked or bought yet");draw();
}
Object.assign(window,{snCopyOpen,snCopyTog,snCopySave});
window._snCopyTest={cpPlan,cpName,cpYear,cpMover,cpHead,copySheet,OK:CP_OK};
// SNCOPY_END
// SNGEAR_START — 👕 gear for each child on a 🧺 supply line (approved by Mom, the app's owner, 2026-12-26; plan "Gear, piece by
// piece"): who it's for, its size, about how much, and the month to buy it by; last year's one still fits / is too small / is handed
// down; ONE try-on list of everything worn; what is due shows in 🔴 NOW and in the Mom's Day red number. Every field is optional, and
// a supply line without any of them is drawn and works exactly as before.
//   seasons/extra/<sid>/gear/<supply line id>  {who?:<person>, size?, price?:<dollars>, by?:"YYYY-MM", worn?:true|false,
//        last?:"fits"|"small"|"hand", to?:<the line it was handed to>, hd?:{from:<person>, line, size?, made?:true, fit?:"yes"|"no"}}
//   seasons/extra/<sid>/gearTried  "YYYY-MM-DD"   she tapped "Done trying on": the try-on row does not come back for this plan
// WHY NOT ON THE LINE ITSELF: an idea's lines live in seasons/ideas, which a kid's device reads when the plan is open to the kids.
// seasons/extra/<sid>/gear is read only by this file, for Mom — so a price or a size never reaches a kid's device, not even unseen.
// For the same reason neither one is put on the Shopping List row, in 🔴 NOW or in the red number's list (a kid may walk past).
// · worn = goes on the try-on list. Not said → a line with a size is worn.
// · by is a MONTH. She taps a month's name; gmPick finds its year from the plan's dates (never one that has already gone by).
//   It is due from the 1st of that month, late once the month is over. ✓ have, still fits, or on the Shopping List → not due.
// · The try-on list comes up from the 1st of the month before the first buy-by of the things that are worn, once.
// · Hand down: her line stays (that child needs the next size). The next child's own line of the same name — or a new line, when
//   there is none — says "try it on first". It fits → nothing to buy. ✕ takes it back, and a line made for it goes too.
// · A copied plan has its own gear, so last year's goes quiet once the copy has some (gmQuiet).
const GM_MON=["January","February","March","April","May","June","July","August","September","October","November","December"], GM_DUE_LS="ha_sn_due", GM_DUE_MAX=60;
let gmHandAsk="";   // the line whose "Hand down to…" names are showing
function gmMap(sid){const o=((snData.extra||{})[sid]||{}).gear;return (o&&typeof o==="object")?o:{};}
function gmOf(L){const g=gmMap(L.sid)[L.id];return (g&&typeof g==="object")?g:{};}
function gmPath(sid,lid){return "seasons/extra/"+sid+"/gear/"+lid;}
function gmYm(v){return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(v||""))?String(v):"";}
function gmPrice(v){const t=String(v==null?"":v).replace(/[$,\s]/g,"");if(t==="")return 0;const n=Number(t);return (isFinite(n)&&n>=0&&n<=1e6)?Math.round(n*100)/100:null;}   // null = not an amount
function gmPriceTxt(n){n=+n;return n>0?"$"+(n%1?n.toFixed(2):String(n)):"";}
function gmMonTxt(ym){return gmYm(ym)?GM_MON[+ym.slice(5)-1]+(ym.slice(0,4)===today().slice(0,4)?"":" "+ym.slice(0,4)):"";}
function gmPrev(ym){const y=+ym.slice(0,4),m=+ym.slice(5);return m===1?(y-1)+"-12":y+"-"+String(m-1).padStart(2,"0");}
// "September" → which one? Inside the plan's dates if it can be, else the last one before the plan starts; never a month gone by.
function gmPick(m,start,end){
  const mm=String(m).padStart(2,"0"),now=today().slice(0,7),y=+now.slice(0,4),next=(y+"-"+mm>=now?y:y+1)+"-"+mm;
  if(!isIso(start))return next;
  const a=start.slice(0,7),b=(isIso(end)?end:addDays(start,60)).slice(0,7),sy=+a.slice(0,4);
  const inn=[sy,sy+1].map(n=>n+"-"+mm).filter(x=>x>=a&&x<=b&&x>=now)[0];if(inn)return inn;
  const pre=(sy+"-"+mm<=a?sy:sy-1)+"-"+mm;return pre>=now?pre:next;
}
function gmWorn(g){return g.worn===true||(g.worn!==false&&!!String(g.size||"").trim());}
function gmTry(L){const h=gmOf(L).hd;return !!(h&&h.from&&!h.fit);}   // a hand-me-down is waiting to be tried on
function gmHave(L){const g=gmOf(L);return g.last==="fits"||!!(g.hd&&g.hd.fit==="yes");}   // supState reads this: nothing to buy
function gmQuiet(sid){return seasons().some(x=>x.from===sid&&Object.keys(gmMap(x.id)).length>0);}
function gmRests(L){return parked(L)||!!(L.it&&L.it.did);}
function gmLines(sid){const M=gmMap(sid);return Object.keys(M).length?lines(sid,"sup").filter(L=>M[L.id]&&!gmRests(L)):[];}
function gmNeeds(L){const x=supState(L);return x==="need"||x==="was";}
// The try-on list
function gmWornLines(sid){return gmLines(sid).filter(L=>!(L.it&&hideOf(L.it))&&(gmWorn(gmOf(L))||!!gmOf(L).hd));}   // never a 🤫 surprise: the child is standing right there
function gmAsks(L){return gmTry(L)||(!L.r.have&&!gmOf(L).last&&!gmOf(L).hd&&supState(L)!=="list");}   // still to try on
function gmTryDay(sid){   // the 1st of the month before the first buy-by ("" = no month picked yet)
  const all=gmLines(sid).filter(L=>gmYm(gmOf(L).by)),w=all.filter(L=>gmWorn(gmOf(L))&&!(L.it&&hideOf(L.it)));
  const f=(w.length?w:all).map(L=>gmOf(L).by).sort()[0];return f?gmPrev(f)+"-01":"";
}
function gmTryLeft(sid){return gmWornLines(sid).filter(gmAsks);}
function gmTryOn(s){   // {day, n} while this plan's try-on list still has something to ask, else null
  if(((snData.extra||{})[s.id]||{}).gearTried)return null;const day=gmTryDay(s.id),n=gmTryLeft(s.id).length;return day&&n?{day,n}:null;
}
// Everything with a day: k "gear" (buy it) or "try" (the try-on list). now = only what is due today.
function gmItems(now){
  const t=today(),out=[];
  seasons().filter(s=>!s.closed&&!gmQuiet(s.id)).forEach(s=>{
    const over=d=>isIso(s.end)&&s.end<t&&d<=s.end;   // the plan has ended: what was for it stops asking (a month picked for next time still counts)
    const T=gmTryOn(s);if(T&&(!now||T.day<=t)&&!over(T.day))out.push({k:"try",sid:s.id,s,d:T.day,n:T.n,sec:false});
    gmLines(s.id).forEach(L=>{const by=gmYm(gmOf(L).by);if(!by||!gmNeeds(L)||(now&&by+"-01">t)||over(by+"-01"))return;
      out.push({k:"gear",sid:s.id,s,L,d:by+"-01",late:by<t.slice(0,7),sec:!!(L.it&&hideOf(L.it))});});
  });
  return out.sort((a,b)=>String(a.d).localeCompare(String(b.d))||(a.k==="try"?-1:b.k==="try"?1:0));
}
// The red number (index.html HBALERT) must know what is due BEFORE this file and its data are loaded — they load only when Mom opens
// Home Base, and opening Home Base is what clears the number. So each thing and its day is kept on THIS device: a plain-words label,
// never a size or a price, and a surprise is never named. Nothing is written to the database.
function gmRemember(){
  if(!snLoaded||dry())return;
  try{
    if(typeof momHere!=="function"||!momHere()||(typeof _kioskD==="function"&&_kioskD()))return;
    const A=gmItems(false).slice(0,GM_DUE_MAX).map(x=>x.k==="try"?{k:"try_"+x.sid+"_"+x.d,d:x.d,t:"Try-on time: "+(x.s.name||"your plan")}
      :{k:"gear_"+x.L.id+"_"+x.d,d:x.d,t:x.sec?"A surprise thing to buy":"Buy: "+(x.L.r.name||"")+(gmOf(x.L).who?" for "+who(gmOf(x.L).who).name:"")});
    const v=JSON.stringify(A);if((HA_LS.getItem(GM_DUE_LS)||"[]")!==v)HA_LS.setItem(GM_DUE_LS,v);
  }catch(e){}
}
// ── drawing ──
function gmArgs(L){return "'"+esc(L.sid)+"','"+esc(L.iid)+"','"+esc(L.id)+"'";}
function gmBits(L){   // the small words under a supply's name (this page only: Mom's)
  const g=gmOf(L),o=[];if(g.who)o.push("for "+esc(who(g.who).name));if(g.size)o.push("size "+esc(g.size));
  if(gmYm(g.by))o.push("buy by "+gmMonTxt(g.by));if(+g.price>0)o.push("about "+gmPriceTxt(g.price));
  if(g.last==="fits")o.push("still fits");else if(g.last==="small")o.push("last year’s is too small");
  else if(g.last==="hand"){const T=g.to&&line(L.sid,L.iid,"sup",g.to)||lines(L.sid,"sup").find(x=>x.id===g.to),w=T&&gmOf(T).who;o.push("handed down"+(w?" to "+esc(who(w).name):""));}
  if(g.hd)o.push(g.hd.fit==="yes"?esc(who(g.hd.from).name)+"’s fits":g.hd.fit==="no"?esc(who(g.hd.from).name)+"’s doesn’t fit":"<b>try "+esc(who(g.hd.from).name)+"’s on first</b>");
  return o.join(" · ");
}
function gmKidsFor(L){const w=gmOf(L).who;return roster().filter(k=>k.id!==w);}
// The one-tap answers for one thing that is worn (the try-on list, and the pop-up of a saved line)
function gmAnswers(L){
  const g=gmOf(L),a=gmArgs(L),b=(on,fn,t)=>'<button class="sn-f'+(on?" on":"")+'" onclick="'+fn+'">'+t+'</button>';let h="";
  if(g.hd)h+='<div class="sn-gm"><span>'+esc(who(g.hd.from).name)+'’s'+(g.hd.size?", size "+esc(g.hd.size):"")+'</span>'+b(g.hd.fit==="yes","snGearFit("+a+",'yes')","✓ It fits")+b(g.hd.fit==="no","snGearFit("+a+",'no')","Doesn’t fit")+'</div>';
  if(!(g.hd&&g.hd.made)){
    const K=gmKidsFor(L),key=L.sid+"/"+L.id;
    h+='<div class="sn-gm"><span>Last year’s</span>'+b(g.last==="fits","snGearLast("+a+",'fits')","✓ Still fits")+b(g.last==="small","snGearLast("+a+",'small')","Too small")
      +(K.length&&g.who?b(g.last==="hand"||gmHandAsk===key,"snGearHand("+a+")",g.last==="hand"?"✓ Handed down":"Hand down to…"):"")+'</div>';
    if(gmHandAsk===key)h+='<div class="sn-gm"><span>Who gets it?</span>'+K.map(k=>'<button class="sn-pchip" style="--c:'+esc(k.color||"#64748b")+'" onclick="snGearTo('+a+',\''+esc(k.id)+'\')">'+esc(k.name)+'</button>').join("")+'</div>';
  }
  return h;
}
function gmTryBtn(s){   // on the 🧺 Supplies page: only when something is worn
  const n=gmWornLines(s.id).length,left=gmTryLeft(s.id).length;
  return n?'<div class="sn-acts" style="margin:0 0 8px"><button class="sn-go" onclick="snGearView()">👕 Try-on list'+(left?" · "+left+" to try":" · all done")+'</button></div>':"";
}
function gmTryView(s){
  const W=gmWornLines(s.id),by={},order=people().map(p=>p.id);
  let h='<div id="sn-try" class="sn-acts" style="margin:0 0 6px;scroll-margin-top:130px"><button class="sn-tool" onclick="snViewSet(\'sup\')">‹ Supplies</button></div><div class="sn-h2">👕 Try-on list</div>'
    +'<div class="sn-sub">Everything that gets worn, on one page. What still fits doesn’t need buying. Anything else stays on the list to buy.</div>';
  if(!W.length)return h+'<div class="sn-empty">Nothing here yet. Open a supply and give it a size, or tick “It gets worn”.</div>';
  W.forEach(L=>{const w=gmOf(L).who||"";(by[w]=by[w]||[]).push(L);});
  Object.keys(by).sort((a,b)=>(a?order.indexOf(a):999)-(b?order.indexOf(b):999)).forEach(w=>{
    h+='<div class="sn-gh2">'+(w?esc(who(w).name):"No one picked yet")+'</div><div class="sn-grp">';
    by[w].forEach(L=>{const g=gmOf(L),a=gmArgs(L),next=!gmHave(L)&&(g.last==="small"||g.last==="hand"||(g.hd&&g.hd.fit==="no"));
      h+='<div class="sn-gt1"><button class="sn-lt" onclick="snLine(\'sup\',\''+esc(L.iid)+'\',\''+esc(L.id)+'\')"><b>'+esc(L.r.name)+'</b><small>'+gmBits(L)+(L.r.have?(gmBits(L)?" · ":"")+"have it":"")+'</small></button>'+gmAnswers(L)
        +(next?'<div class="sn-gm"><span>Size to buy</span><input class="sn-gsz" value="'+esc(g.size||"")+'" maxlength="20" onchange="snGearSize('+a+',this.value)"></div>':"")+'</div>';});
    h+='</div>';
  });
  const x=(snData.extra||{})[s.id]||{};
  return h+(x.gearTried?'<div class="sn-sub">✓ Done trying on, '+fmtDay(x.gearTried)+'.</div>':'<div class="sn-acts"><button class="sn-tool" onclick="snGearTried()">✓ Done trying on</button></div>');
}
function gmForm(L){const g=L?gmOf(L):{};return {gWho:g.who||"",gSize:g.size||"",gPrice:+g.price>0?String(g.price):"",gBy:gmYm(g.by),gWorn:typeof g.worn==="boolean"?g.worn:null,gOpen:!!L};}
function gmFields(e,f,isNew){   // in the supply pop-up. A new line keeps its one-box look until she asks for more.
  if(!f.gOpen)return '<div class="sn-acts"><button class="sn-tool" onclick="snGearMore()">👕 Who it’s for, size, when to buy</button></div>';
  const m=f.gBy?+f.gBy.slice(5):0,L=isNew?null:line(e.sid,e.iid,"sup",e.id),worn=gmWorn({worn:f.gWorn===null?undefined:f.gWorn,size:f.gSize});
  return '<div class="sn-lab">Who it’s for <small>— all of this is optional'+(isNew?", and goes on every line you add":"")+'</small></div><div class="sn-chips">'
      +people().map(p=>'<button class="sn-pchip'+(f.gWho===p.id?" on":"")+'" style="--c:'+esc(p.color)+'" onclick="snGearWho(\''+esc(p.id)+'\')">'+esc(p.name)+'</button>').join("")+'</div>'
    +'<div class="sn-form">'+field("gSize","Size","12")+field("gPrice","About how much, $","25")+'</div>'
    +'<label class="sn-check"><input type="checkbox" id="sn-gworn"'+(worn?" checked":"")+' onchange="snSet(\'gWorn\',this.checked)"> It gets worn — put it on the try-on list</label>'
    +'<div class="sn-lab">Buy it by the end of'+(f.gBy?" "+gmMonTxt(f.gBy):"…")+'</div><div class="sn-chips">'+GM_MON.map((n,i)=>'<button class="sn-f'+(m===i+1?" on":"")+'" onclick="snGearBy('+(i+1)+')">'+n.slice(0,3)+'</button>').join("")+'</div>'
    +'<div class="sn-sub">When that month starts, it shows on Home Base until it’s on the Shopping List or you have it. Only you see sizes and prices.</div>'
    +(L&&gmWorn(gmOf(L))&&!(L.it&&hideOf(L.it))?'<div class="sn-lab">👕 Trying it on <small>— saved as you tap</small></div>'+gmAnswers(L):"");
}
// ── her taps ──
function gmRedraw(){if(typeof keepScroll==="function")keepScroll(".sn-sh",repaint);else repaint();}   // the pop-up keeps its place (her rule 2026-12-05)
function snGearView(){snView="try";snAsk=null;gmHandAsk="";draw();}
function snGearMore(){if(!snEdit||snEdit.kind!=="sup")return;snEdit.form.gOpen=true;gmRedraw();}
function snGearWho(w){if(!snEdit||snEdit.kind!=="sup")return;const f=snEdit.form;f.gWho=f.gWho===w?"":w;gmRedraw();}
function snGearBy(m){if(!snEdit||snEdit.kind!=="sup")return;const f=snEdit.form,s=season(snEdit.sid)||{};m=Math.floor(+m);if(!(m>=1&&m<=12))return;f.gBy=(f.gBy&&+f.gBy.slice(5)===m)?"":gmPick(m,s.start,s.end);gmRedraw();}
// The pop-up's Save: the gear fields of these line ids, only what changed. false = a price that isn't an amount (nothing is saved).
function gmSave(e,f,ids,up){
  if(f.gWho===undefined)return true;
  const p=gmPrice(f.gPrice);if(p===null){e.msg="About how much is an amount, like 25 or 25.50.";return false;}
  const v={who:people().some(x=>x.id===f.gWho)?f.gWho:"",size:String(f.gSize||"").trim().slice(0,20),price:p||"",by:gmYm(f.gBy)};
  ids.forEach(id=>{
    const g=gmMap(e.sid)[id]||{},b=gmPath(e.sid,id);
    if(v.who===""&&g.who&&!people().some(x=>x.id===g.who)&&f.gWho===g.who)v.who=g.who;   // someone no longer on the roster stays as saved
    Object.keys(v).forEach(k=>{const was=g[k]==null?"":g[k];if(v[k]!==was)up[b+"/"+k]=v[k]===""?null:v[k];});
    if(typeof f.gWorn==="boolean"&&f.gWorn!==g.worn&&f.gWorn!==gmWorn({size:v.size,worn:g.worn}))up[b+"/worn"]=f.gWorn;
    if((g.who||"")!==v.who&&(g.last||g.hd)){const L=lines(e.sid,"sup").find(x=>x.id===id);if(L)gmUnhand(L,up);up[b+"/last"]=null;up[b+"/hd"]=null;}   // another child: last year's answer was about someone else
  });
  return true;
}
function gmUnhand(L,up){   // take a hand-down back: the next child's "try it on first" goes, and so does a line made only for it
  const g=gmOf(L);if(g.to){const T=lines(L.sid,"sup").find(x=>x.id===g.to),h=T&&gmOf(T).hd;
    if(h&&h.line===L.id&&!h.fit){if(h.made&&!T.r.have&&!T.r.gr){up[lineBase(T,"sup")]=null;up[gmPath(L.sid,T.id)]=null;}else up[gmPath(L.sid,T.id)+"/hd"]=null;}}
  up[gmPath(L.sid,L.id)+"/to"]=null;
}
function gmBuyAgain(L,up){   // it doesn't fit after all → back to "need": no ✓ have, and no link to a Shopping List row that is gone
  if(L.r.have)up[lineBase(L,"sup")+"/have"]=null;if(L.r.gr&&!grItems()[L.r.gr])up[lineBase(L,"sup")+"/gr"]=null;
}
function snGearLast(sid,iid,lid,v){
  const L=line(sid,iid,"sup",lid);if(!L||(v!=="fits"&&v!=="small"))return;const g=gmOf(L),up={},b=gmPath(sid,lid),off=g.last===v;
  if(g.last==="hand")gmUnhand(L,up);up[b+"/last"]=off?null:v;if(v==="small"&&!off)gmBuyAgain(L,up);
  gmHandAsk="";apply(up);if(v==="fits"&&!off&&L.r.gr&&grItems()[L.r.gr])toast("It’s still on the Shopping List — take it off there if you don’t need it");gmRedraw();
}
function snGearHand(sid,iid,lid){   // names to pick from; a second tap on a handed-down one takes it back
  const L=line(sid,iid,"sup",lid);if(!L)return;const key=sid+"/"+lid;
  if(gmOf(L).last==="hand"){const up={};gmUnhand(L,up);up[gmPath(sid,lid)+"/last"]=null;apply(up);gmHandAsk="";}else gmHandAsk=gmHandAsk===key?"":key;
  gmRedraw();
}
function gmSame(a,b){const n=x=>String(x||"").trim().toLowerCase().replace(/\s+/g," ");return n(a)===n(b);}
function snGearTo(sid,iid,lid,kid){
  const L=line(sid,iid,"sup",lid),g=L?gmOf(L):{};if(!L||!isKidId(kid)||kid===g.who||!g.who||g.last==="hand")return;   // (a double tap hands it down once)
  const up={},b=gmPath(sid,lid),hd={from:g.who,line:lid};if(g.size)hd.size=g.size;
  const T=gmLines(sid).find(x=>x.id!==lid&&x.iid===(iid||"")&&gmOf(x).who===kid&&gmSame(x.r.name,L.r.name)&&!gmOf(x).hd);   // the next child's own line of the same name
  let to;
  if(T){to=T.id;up[gmPath(sid,to)+"/hd"]=hd;if(T.r.have)up[lineBase(T,"sup")+"/have"]=null;if(gmOf(T).last==="fits")up[gmPath(sid,to)+"/last"]=null;}
  else{to=rid("u");hd.made=true;const rec={name:L.r.name};if(+L.r.qty>0)rec.qty=+L.r.qty;up[lineBase({sid,iid:L.iid,it:L.it,id:to},"sup")]=rec;
    const n={who:kid,worn:true,hd};if(gmYm(g.by))n.by=g.by;if(+g.price>0)n.price=+g.price;up[gmPath(sid,to)]=n;}
  up[b+"/last"]="hand";up[b+"/to"]=to;gmBuyAgain(L,up);
  gmHandAsk="";apply(up);toast("👕 "+who(kid).name+": try "+who(g.who).name+"’s on first");gmRedraw();
}
function snGearFit(sid,iid,lid,v){
  const L=line(sid,iid,"sup",lid),h=L&&gmOf(L).hd;if(!h||(v!=="yes"&&v!=="no"))return;const up={},b=gmPath(sid,lid)+"/hd/fit",off=h.fit===v;
  up[b]=off?null:v;if(v==="no"&&!off)gmBuyAgain(L,up);if(v==="yes"&&!off&&h.size&&!gmOf(L).size)up[gmPath(sid,lid)+"/size"]=h.size;apply(up);gmRedraw();
}
// The size box saves when she leaves it. A beat later, so a tap on the next button isn't lost to the redraw a save causes.
function snGearSize(sid,iid,lid,v){try{setTimeout(()=>gmSizeSave(sid,iid,lid,v),200);}catch(e){}}
function gmSizeSave(sid,iid,lid,v){const L=line(sid,iid,"sup",lid);if(!L)return;const up={};up[gmPath(sid,lid)+"/size"]=String(v||"").trim().slice(0,20)||null;if(typeof gmOf(L).worn!=="boolean")up[gmPath(sid,lid)+"/worn"]=true;apply(up);gmRedraw();}
function snGearTried(){const s=season(curSid());if(!s)return;const up={};up["seasons/extra/"+s.id+"/gearTried"]=today();apply(up);snView="sup";toast("👕 Done trying on");draw();}
function gmTick(L,up){   // ☑ → ☐ on a line that is "have" because something fits: the answer goes too, so the box really un-ticks
  const g=gmOf(L),b=gmPath(L.sid,L.id);if(g.last==="fits")up[b+"/last"]=null;if(g.hd&&g.hd.fit==="yes")up[b+"/hd/fit"]=null;
}
function gmDel(sid,ids,up){ids.forEach(id=>{if(gmMap(sid)[id])up[gmPath(sid,id)]=null;});}   // a deleted line takes its gear with it
// ── 🔴 NOW rows: the try-on list, then what to buy. Never a size or a price; a surprise is only counted (seasonNowLines' own line). ──
function gmNowHTML(A,row,btn,txt){
  let h="";const open=A.filter(x=>!x.sec);
  open.slice(0,SN_NOW_MAX).forEach(x=>{
    const plan=' <span style="color:#6b6560">· '+esc(x.s.name||"")+'</span>';
    if(x.k==="try"){h+='<div style="'+row+'">'+txt("👕 Try-on time"+plan,x.n+" thing"+(x.n===1?"":"s")+" to try on",false)+btn("snNowOpen('"+esc(x.sid)+"','try')","Open the list ›",true)+'</div>';return;}
    const L=x.L,g=gmOf(L),a=gmArgs(L),was=supState(L)==="was",t=gmTry(L),n=g.who?" · "+esc(who(g.who).name):"",m=gmMonTxt(g.by);
    const ask=(snAsk&&snAsk.key===L.sid+"/"+L.iid+"/"+L.id)?snAsk:null;
    h+='<div style="'+row+'">'+txt("🧺 "+esc(L.r.name)+n+plan,(x.late?"overdue · "+m:"buy by the end of "+m)+(t?" · try "+esc(who(g.hd.from).name)+"’s on first":"")+(was?" · was on the Shopping List, got it?":""),x.late,true);
    if(ask)h+='<span style="flex:1 1 100%;font-size:12.5px;font-weight:700;color:#92400e">'+(ask.why==="on"?"It’s already on the Shopping List.":"You may already have it ("+esc(ask.txt)+").")+'</span>'
      +(ask.dup?btn("snSupSame("+a+")","✓ It’s the same one"):"")+btn("snSupList("+a+",1)","🛒 Add anyway")+btn("snAskNo()","Leave it");
    else h+=(t?btn("snGearFit("+a+",'yes')","✓ It fits"):btn("snSupHave("+a+")","✓ Have it"))+btn("snSupList("+a+")",was?"🛒 Again":"🛒 To the list",true);
    h+='</div>';
  });
  const more=open.length-SN_NOW_MAX;
  if(more>0)h+='<div style="'+row+'"><span style="flex:1 1 170px;min-width:0;font-size:13px;font-weight:700">🧺 +'+more+' more to buy</span>'+btn("snNowOpen('"+esc(open[SN_NOW_MAX].sid)+"','sup')","Open ›")+'</div>';
  return h;
}
// 🔁 Copy to next year: who, size, price, month and "gets worn" — never last year's answers or a hand-down
function gmCopy(sid,map,nid,start,end,up){
  let n=0;const M=gmMap(sid);
  Object.keys(map).forEach(old=>{const g=M[old];if(!g||typeof g!=="object")return;const o={};
    if(typeof g.who==="string"&&g.who)o.who=g.who;const z=String(g.size||"").trim().slice(0,20);if(z)o.size=z;if(+g.price>0)o.price=+g.price;
    if(typeof g.worn==="boolean")o.worn=g.worn;if(gmYm(g.by))o.by=gmPick(+g.by.slice(5),start,end);
    if(Object.keys(o).length){up["seasons/extra/"+nid+"/gear/"+map[old]]=o;n++;}});
  return n;
}
Object.assign(window,{snGearView,snGearMore,snGearWho,snGearBy,snGearLast,snGearHand,snGearTo,snGearFit,snGearSize,snGearTried});
window._snGearTest={gmPick,gmOf,gmItems,gmTryDay,gmTryLeft,gmTryView,gmWorn,gmRemember,gmMonTxt,gmSizeSave};
// SNGEAR_END
// SNCLOSE_START — 🏁 Wrap up a season and budget the next one (Adrienne's ask 2026-12-27). The steps are closeout.js, a lazy file that also asks
// gifts.js; here its card on a plan's header, its loader and what it may use. Mom only, never on a device the kids use.
//   on an idea she didn't get to: skip:true (🌙, as before) + keep:true (💾 Save for next year) or gone:true (✕ Let it go: never copied) ·
//   supOk:"have"|"soon" (its supplies are in the house, to keep or to use up)
//   on one they did: once:true (wouldn't do it again)
//   on an idea in the plan it starts: was:<this year's idea id>, so closing again after a reopen never brings it twice
//   seasons/extra/<sid>/next/<id> {t, who?:{<person>:true}, ts}   🌱 new ideas for next year (Adrienne's ask 2026-12-27: "a section where you
//   could add new ideas for things that you would like to do next year … that was never on the list"). Not an idea of this year's: never counted,
//   scheduled or shown to a kid. They start next year's plan with the rest, whichever way it's started; once there is one, a new one goes straight on it.
//   seasons/extra/<sid>/wrap {act?, extra?, again?, change?, left?, at?}   only for a plan with no holiday in 🎁 Gifts (it's kept there otherwise)
let clLoading=false;
function clOk(){try{return !kidsDev()&&typeof momHere==="function"&&!!momHere()&&!(typeof _kioskD==="function"&&_kioskD());}catch(e){return false;}}
function clCard(s){
  if(!clOk())return "";
  if(gtOk()&&typeof window._gfClose==="undefined"){try{if(typeof giftsLoad==="function")giftsLoad();}catch(e){}}   // its gifts, for what was spent
  if(!window.coCard){if(clNeeds(s))clLoad();return "";}
  try{return window.coCard({sid:s.id});}catch(e){try{console.error("closeout",e);}catch(x){}return "";}
}
function clNeeds(s){   // the file is fetched only once there is something for it to show
  const t=today(),d=isIso(s.end)?s.end:s.start,g=window._gfClose;if(s.closed||s.from||(isIso(d)&&d<t))return true;
  return !!g&&g.occs().some(o=>o.season===s.id||(isIso(o.date)&&o.date<t&&isIso(s.start)&&isIso(s.end)&&s.start<=o.date&&o.date<=s.end));
}
function clLoad(){
  if(window.coCard||clLoading)return;clLoading=true;
  const s=document.createElement("script");let gh=false;try{gh=/github\.io$/.test(location.hostname);}catch(e){}
  s.src=gh?("closeout.js?v="+Date.now()):"closeout.js";
  s.onload=()=>{clLoading=false;if(onPage()&&!snEdit)draw();};
  s.onerror=()=>{setTimeout(()=>{clLoading=false;},60000);};
  document.head.appendChild(s);
}
function clNx(sid){const o=((snData.extra||{})[sid]||{}).next||{};return Object.keys(o).filter(k=>o[k]&&o[k].t).map(k=>Object.assign({id:k},o[k])).sort((a,b)=>(a.ts||0)-(b.ts||0));}
function clNames(x){return keys(x.who).map(k=>k==="family"?"everyone":who(k).name).join(" and ");}
function clNxIdea(x){   // one child asked = their idea, as when a child adds one; anyone else is said in the note
  const w=keys(x.who),kid=w.length===1&&isKidId(w[0]),o={t:String(x.t).slice(0,80),by:kid?w[0]:"mom",was:x.id,ts:Date.now()};if(w.length&&!kid)o.note="For "+clNames(x);return o;
}
function clHeir(sid){return seasons().find(x=>x.from===sid)||null;}
function clWord(s){return s.kind==="trip"||s.kind==="party"?"next time":"next year";}
function clNextOk(s){return !!s&&clOk()&&/^(holiday|summer|season|trip|party)$/.test(s.kind||"season");}
function clNextList(s){const L=clNx(s.id),h=clHeir(s.id);if(!L.length||h&&s.closed)return "";
  return '<div class="sn-lab">🌱 For '+clWord(s)+'</div>'+L.map(x=>'<div class="sn-line" style="display:flex;align-items:center;gap:8px"><span style="flex:1;min-width:0">'+esc(x.t)+(keys(x.who).length?' <span style="color:#64748b">· '+esc(clNames(x))+'</span>':"")+'</span><button class="sn-tool" aria-label="Take off '+esc(x.t)+'" onclick="snNextDel(\''+esc(x.id)+'\')">✕</button></div>').join("");}
function clNext(){const s=season(curSid());if(!clNextOk(s))return "";
  return '<div class="sn-forrow"><button class="sn-tool" onclick="snNextAdd()">🌱 Save it for '+clWord(s)+' instead</button></div>'+clNextList(s);}
function clNextBox(){   // the plan is closed and the next one isn't started: she can still jot one down
  const s=season(curSid());if(!clNextOk(s)||clHeir(s.id))return "";
  return '<div class="sn-add"><div class="sn-addrow"><input id="sn-new" placeholder="An idea for '+clWord(s)+'…" maxlength="80" onkeydown="if(event.key===\'Enter\')snNextAdd()"><button class="sn-go" onclick="snNextAdd()">＋ Add</button></div>'+clNextList(s)+'</div>';}
window.snNextAdd=function(){
  const s=season(curSid());if(!clNextOk(s))return;const e=document.getElementById("sn-new"),t=String((e&&e.value)||"").trim().slice(0,80);
  if(!t){toast("Type the idea first");try{if(e&&e.focus)e.focus();}catch(x){}return;}
  const w=keys(snFor),h=clHeir(s.id),x={t,ts:Date.now()},up={};if(w.length){x.who={};w.forEach(k=>{x.who[k]=true;});}const id=rid("n");
  if(h&&!h.closed){up["seasons/ideas/"+h.id+"/"+rid("i")]=clNxIdea(Object.assign({id},x));toast("🌱 Added to "+h.name);}else{up["seasons/extra/"+s.id+"/next/"+id]=x;toast("🌱 Saved for "+clWord(s));}
  apply(up);snFocus=true;draw();
};
window.snNextDel=id=>{const s=season(curSid());if(!s)return;apply({["seasons/extra/"+s.id+"/next/"+id]:null});draw();};
function clStart(sid,rec,up){   // next year's started by hand after "Nothing yet": what she kept comes along here too → "" or words for the message
  if(!clNextOk(Object.assign({id:sid},rec)))return "";const key=n=>String(n||"").replace(/\b20\d\d\b/g,"").toLowerCase().replace(/[^a-z0-9]+/g,""),a=key(rec.name),g=window._gfClose;if(!a)return "";
  const same=b=>!!b&&(a===b||a.indexOf(b)===0||b.indexOf(a)===0),day=x=>String(x.start||x.end||"");
  const P=seasons().filter(x=>x.closed&&x.kind===rec.kind&&same(key(x.name))&&!clHeir(x.id)&&(!rec.start||day(x)<rec.start)).sort((x,y)=>day(y).localeCompare(day(x)))[0];if(!P)return "";
  const done=clNx(P.id).length||(((snData.extra||{})[P.id]||{}).wrap||{}).at||!!g&&g.ok()&&g.occs().some(o=>o.season===P.id&&o.wrap&&o.wrap.at);if(!done)return "";   // only one she closed with 🏁, or left an idea on
  const C=cpPlan(P.id,{name:rec.name,start:rec.start,end:rec.end,ideas:true,sup:true,todo:true,pick:it=>!(it.did&&it.once)});if(C.msg||C.nid!==sid)return "";
  rec.from=P.id;Object.keys(C.up).forEach(p=>{if(p.indexOf("seasons/list/")!==0)up[p]=C.up[p];});return C.n.ideas?" with "+C.n.ideas+" idea"+(C.n.ideas===1?"":"s")+" from "+P.name:"";
}
window._snClose={next:clNx,ok:clOk,money:gtOk,ready:()=>{if(!clOk())return false;snListen();return snLoaded;},seasons,season,ideasOf,state,whens,hideOf,base,lines,supState,lineBase,apply,offPaths,cpPlan,cpName,cpYear,wrap:sid=>((snData.extra||{})[sid]||{}).wrap||null,get:p=>{const a=p.split("/");return a.slice(1).reduce((o,k)=>o==null?null:o[k],a[0]==="seasons"?snData:a[0]==="seasonSecret"?snSecret:a[0]==="calendar"?cal():{});},area:()=>!(typeof areaOn==="function"&&!areaOn("seasons")),
  open:sid=>{if(season(sid)){snSid=sid;try{HA_LS.setItem("ha_sn_sid",sid);}catch(e){}snView="ideas";snEdit=null;snAsk=null;}},repaint:()=>{if(onPage())draw();}};
// SNCLOSE_END
window.renderSeasons=function(el,ah){
  if(typeof momHere==="function"&&!momHere()){el.innerHTML=(ah||"")+'<div class="sn-empty" style="padding:40px;text-align:center">🔒 Mom only.</div>';return;}   // surprises live here: nothing loads without Mom
  if(!document.getElementById("sn-style")){const s=document.createElement("style");s.id="sn-style";s.textContent=SN_CSS+OUT_CSS;/* OUTING */s.textContent+=GS_CSS;/* GUESTSTAY */document.head.appendChild(s);}
  snRoot=el;snAh=ah||"";snListen();draw();
};
Object.assign(window,{snMeal,snNewSeason,snKind,snEditSeason,snDelSeason,snPick,snPastToggle,snFilterSet,snForToggle,snQuickAdd,snOpenIdea,snSet,snWant,snStar,snSize,snHide,snSave,snCancel,snDelIdea,
  snSched,snDaysOpen,snDaysMore,snPickAny,snPickDay,snUnsched,snMode,snDow,snWeeks,snPickToggle,snPutWeeks,snPutPicked,snUnschedAll,snHold,snDid,snUndid,snSkip,snUnskip,
  snKids,snViewSet,snLine,snLineWho,snLineDel,snFoodMid,snFoodShop,snMenu,snMenuDay,snMenuSlot,snMenuGo,snMenuOff,snSupHave,snSupList,snSupSame,snAskNo,snSupAll,snTodoTick,snTodoMine,snBooked,snNowOpen,seasonNowLines});
window._snApi={apply,today,dry,esc,rid,isIso,addDays,daysTo,fmtDay,fmtShort,toast,season,seasons,curSid,idea,ideasOf,ideaLines,line,lineBase,base,hideOf,whens,ideaDay,state,
  recipes,recipeOf,people,who,stillOn,repaint,loaded:()=>snLoaded,foodShop:snFoodShop,lineOpen:snLine};   // BIGMEAL: what bigmeal.js may use
window._snTest={data:()=>snData,secret:()=>snSecret,setData:(d,s)=>{snData=d||{};snSecret=s||{};snLoaded=true;},reset:()=>{snSid=null;snFilter="all";snEdit=null;snFor={};snPast=false;snView="ideas";snAsk=null;},
  lines,line,tdDue,tdState,tdDone,supState,bookState,shopLabel,nowItems,ideaDay,view:()=>snView,ask:()=>snAsk,
  setRoot:(el,ah)=>{snRoot=el;snAh=ah||"";},draw,edit:()=>snEdit,seasons,season,ideasOf,idea,whens,state,counts,picks,openDays,dayInfo,mins,starsUsed,starMax,apply,schedRange,kindDefaults,fmtDay,curSid,OK:SN_OK,
  dadSync,dadPlan,dadWhy,dadCopy,dadNote,showDay,tdDue,tdDone,line,lines,syncPending:()=>!!snSyncT,ddFresh:v=>{if(v!==undefined)snDdFresh=!!v;return snDdFresh;},
  kidWhy,kidCopy,kidNote,jobRec,jobStars,firstDay,nightsOf,weekDates,putNights,recipes,menuAt,menuDays,foodRow,menuSheet,menuGo:snMenuGo,jobs:()=>snJobs,setJobs:j=>{snJobs=j||{};snJobsOk=!!j;}};
})();
