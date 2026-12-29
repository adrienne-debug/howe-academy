// GRADEBOOK — 📒 one grade book for every child (Adrienne's ask 2026-12-29: grades and a grade book "a really good place to have
// everything", "they should probably all go to one grade book area"; and "when a kid is learning, i think they should get 100 for that
// day or something along that, so that way moms don't see the 0%"). Lazy: index.html fetches it the first time Mom's Day ▸ School ▸
// 📒 Grade book opens (HA_LAZY_FILES.gradebook) or a grade is saved.
//
// IT READS WHAT THE APP ALREADY SAVES, once each, and puts it under a subject:
//   · lessons ticked off, this week and every past week, with the grade typed on them (history[].score)
//   · practice days: drills, study cards, paper drills (mastery/history, mastery/studyLog)
//   · spelling tests · check-ups · the notebook's checked questions · reading passages · Editor in Chief
//   · grades Mom adds here for work that was never on the schedule
// LEFT OUT on purpose, and said on the page: games (play), sprints (speed), placement checks (they find a starting place) and the yearly
// national tests (they have their own place in Curriculum).
//
// TWO GRADES, never mixed, so credit for learning can't hide what a child doesn't know yet:
//   DAILY WORK       one mark for each lesson and each practice day of a subject. A lesson with a typed grade counts as typed. A lesson
//                    ticked off with no grade, and a day spent learning new cards, count as 100: the work was done. Work that wasn't done is
//                    not counted at all, so nothing here is ever a 0 unless Mom types one.
//   TESTS AND REVIEW tests and quizzes, spelling tests, check-ups, and cards they already learned when they come back in practice. A card
//                    still being learned is never in it. One mark for each test; cards and notebook questions are pooled a week at a time
//                    (GB_POOL answers or more make one mark), so one hard card can't make a grade.
//   GRADE            half and half unless Mom picks another split. With only one of the two, that one, and the page says so.
//   Mom has the last word: she can set a subject's grade herself, or turn grades off for a child (Pre-K and K start with them off).
//
// WHERE GRADES LIVE. A lesson's grade stays where it has always been: <week>/history/<task>/score. The same grade is also kept at
//   notebookSettings/<kid>/gradebook/marks/<week>__<task> = {s:{got,max|pct|rating,test}, t:title, d:iso, k:subjectKey, ts}
// because the lesson's own copy goes when the week is made again or a tick is undone. Reading: this week, the lesson's own copy first; a
// past week, the mark first (a closed week is never rewritten). Also here: gradebook/add/<id> {n,a,d,s,ts} (a grade Mom adds),
// gradebook/set {style, work, plain, area:{<subjectKey>:<area>}}, gradebook/final/<school year>/<area> {g,ts}.
// Every write is one targeted path, Mom only, none in ?dryrun=1. Opening, reading and printing write nothing.
(function(){
"use strict";
if(window.GB) return;
const GB_POOL=5;
const AREAS=[["reading","\u{1F4D6}","Reading"],["language","\u{1F4AC}","Language arts"],["writing","✏️","Writing"],["math","\u{1F522}","Math"],["science","\u{1F52C}","Science"],["world","\u{1F30D}","History and geography"],["arts","\u{1F3A8}","Art and music"],["health","\u{1F6DF}","Health and PE"],["memory","\u{1F9E0}","Memory work"]];
const AREA={}; AREAS.forEach(a=>AREA[a[0]]=a);
// own books and typed names → a subject. The first line that fits wins; Mom can move one (set/area).
const GUESS=[["math",/\b(pre-?)?(math\w*|algebra|geometry|arithmetic|calculus|trigonometry|statistics|fractions?|decimals?|multipl\w+|division|addition|subtraction|numbers?|singapore|saxon)\b/],
  ["science",/\b(science\w*|biology|chemistry|physics|nature|astronomy|anatomy|botany|envirothon|geology)\b/],
  ["writing",/\b(writing|handwriting|cursive|composition|essays?|penmanship)\b/],
  ["reading",/\b(phonics|reading|reader|readers|literature|read ?alouds?|novel|book club|letters?|word families|sight words?|blends|syllables|phonograms?)\b/],
  ["language",/\b(language arts?|grammar|vocabulary|vocab|spelling|english|word roots?|editor in chief|daily grams|parts of speech|aas)\b/],
  ["world",/\b(history|geography|social studies|civics|government|economics|world|states?|capitals|presidents|countries|maps?|flags|timeline)\b/],
  ["arts",/\b(art|arts|music|piano|violin|guitar|drums|choir|band|drawing|painting|composers?)\b/],
  ["health",/\b(health|safety|p\.?e\.?|physical education|gym|swim\w*)\b/],
  ["memory",/\b(memory|poems?|recitation|scripture memory)\b/]];
const NOTWORK=/notebook|^drills|^retrieval|^reflex|lunch|closing_nb|brain ?break|recess|snack|chore|^sprint|^match|checkup|check-up/i;

const E=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const J=s=>E(String(s==null?"":s).replace(/\\/g,"\\\\").replace(/'/g,"\\'"));
const vals=x=>Array.isArray(x)?x.filter(Boolean):(x&&typeof x==="object"?Object.values(x).filter(Boolean):[]);
const ob=x=>(x&&typeof x==="object")?x:{};
const n1=(n,w,ws)=>n+" "+(n===1?w:(ws||w+"s"));
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const iso8=k=>{ k=String(k||""); return /^\d{8}$/.test(k)?k.slice(0,4)+"-"+k.slice(4,6)+"-"+k.slice(6):(/^\d{4}-\d\d-\d\d/.test(k)?k.slice(0,10):""); };
const pad=n=>String(n).padStart(2,"0"), isoOf=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const isoTs=ts=>{ const n=Number(ts); return n>1e11?isoOf(new Date(n)):""; };
const today=()=>(typeof _todayStr==="function")?_todayStr():isoOf(new Date());
function shift(iso,n){ const d=new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return isoOf(d); }
function monday(iso){ const d=new Date(iso+"T12:00:00"); return shift(iso,-((d.getDay()+6)%7)); }
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dayTxt=iso=>/^\d{4}-/.test(iso||"")?MO[+iso.slice(5,7)-1]+" "+(+iso.slice(8)):"";
function yearOf(iso){ const y=+iso.slice(0,4), m=+iso.slice(5,7); return m>=7?y+"-"+(y+1):(y-1)+"-"+y; }   // a school year runs July to June
const kname=k=>(typeof KID_NAME!=="undefined"&&KID_NAME[k])||(typeof cap==="function"?cap(k):k);
const kcol=k=>(typeof KID_COLOR!=="undefined"&&KID_COLOR[k])||"#2B7A78";
const mom=()=>{ try{ return !!momHere(); }catch(e){ return false; } };
const clean=s=>String(s||"").replace(/^[^\p{L}\p{N}]+/u,"").trim();

// ── what is saved for a child ──
function node(kid){ return ob(ob(ob(typeof notebookSettings!=="undefined"?notebookSettings:null)[kid]).gradebook); }
function gradeNo(kid){ let g=""; try{ g=String(nbGradeOf(kid)||""); }catch(e){} if(/^pre/i.test(g)) return -1; if(/^k/i.test(g)) return 0; const n=parseInt(g,10); return n>0?n:null; }
function rules(kid){ const s=ob(node(kid).set), g=gradeNo(kid);
  return {style:s.style||((g!=null&&g<1)?"off":"on"), work:(s.work===0||s.work>0)?Number(s.work):50, plain:s.plain==="done"?"done":"credit", area:ob(s.area)}; }
function put(kid,path,v){
  if(!mom()) return false;
  const r=notebookSettings[kid]=ob(notebookSettings[kid]); let o=r.gradebook=ob(r.gradebook); const ks=path.split("/");
  ks.slice(0,-1).forEach(k=>{ o=o[k]=ob(o[k]); }); if(v===null) delete o[ks[ks.length-1]]; else o[ks[ks.length-1]]=v;
  if(typeof db!=="undefined"&&db&&!(typeof _dryRun==="function"&&_dryRun())) db.ref("notebookSettings/"+kid+"/gradebook/"+path).set(v);
  return true; }

// ── a score, in one shape ──
function pctOf(s){ if(!s||typeof s!=="object") return null;
  if(s.pct!=null&&isFinite(s.pct)) return Number(s.pct);
  if(s.rating!=null&&isFinite(s.rating)) return Number(s.rating)*20;
  if(s.got!=null&&Number(s.max)>0) return Number(s.got)/Number(s.max)*100; return null; }
function scoreTxt(s){ if(!s) return ""; if(s.got!=null) return s.got+(s.max!=null?" of "+s.max:""); if(s.rating!=null) return s.rating+" of 5 stars"; return ""; }
const letter=p=>p==null?"":(p>=89.5?"A":p>=79.5?"B":p>=69.5?"C":p>=59.5?"D":"F");
const num=p=>p==null?"":String(Math.round(p));
function isTest(title,s){ if(s&&typeof s.test==="boolean") return s.test; return /\b(test|quiz|exam|final)\b/i.test(title||"")&&!/test prep/i.test(title||""); }

// ── which subject ──
function guess(name){ const s=clean(name).toLowerCase().replace(/[_-]+/g," "); const g=GUESS.find(x=>x[1].test(s)); return g?g[0]:null; }
function areaOfSubj(kid,key,label){ const m=rules(kid).area[key]; if(m) return m; return guess(label)||guess(key)||("s:"+key); }
function deckAreas(){ const m={}; const us=ob(typeof unitStudies!=="undefined"?unitStudies:null);
  Object.keys(us).forEach(id=>{ const u=us[id]; if(!u) return; let a=null; try{ a=svmRowOf(u,id); }catch(e){} if(!a||!AREA[a]) a=guess(u.title||id); if(!a) return;
    vals(u.decks).forEach(d=>{ if(d&&d.key&&!m[d.key]) m[d.key]=a; }); }); return m; }
function areaLabel(kid,a){ if(AREA[a]) return AREA[a][2]; if(a==="cards") return "Other practice"; if(a.slice(0,2)==="s:"){ const k=a.slice(2), s=ob(ob(ob(ob(typeof currData!=="undefined"?currData:null).subjects)[kid])[k]); return clean(s.display||s.name||k.replace(/_/g," "))||k; } return a; }
const areaIcon=a=>AREA[a]?AREA[a][1]:"\u{1F4DA}";
const areaOrd=a=>{ const i=AREAS.findIndex(x=>x[0]===a); return i<0?(a==="cards"?99:50):i; };

// ── every graded or finished thing, once each: {d, a, n, type:"work"|"know"|"pool"|"learn", p, …} ──
function weeks(){ const out=[], cur=(typeof WK!=="undefined")?WK:null;
  if(cur) out.push({wk:cur,now:true,tasks:vals((typeof weekData!=="undefined"&&weekData||{}).tasks),hist:ob((typeof ld==="function"&&ld(cur+"_history"))||(typeof histState!=="undefined"?histState:null)),dates:digestIsoDates((typeof DAY_DT!=="undefined"&&DAY_DT)||{})});
  const ar=ob(typeof archive!=="undefined"?archive:null);
  Object.keys(ar).forEach(wk=>{ if(wk===cur) return; const w=ar[wk]; if(w) out.push({wk:wk,tasks:vals(w.tasks),hist:ob(w.history),dates:digestIsoDates(w.dates||{})}); });
  return out; }
function gather(kid){
  const ev=[], md=ob(typeof masteryData!=="undefined"?masteryData:null), R=rules(kid), marks=ob(node(kid).marks), used={}, ns=ob(ob(typeof notebookSettings!=="undefined"?notebookSettings:null)[kid]);
  const subs=ob(ob(ob(typeof currData!=="undefined"?currData:null).subjects)[kid]);
  // 1 · lessons ticked off
  weeks().forEach(W=>{ const T={}; W.tasks.forEach(t=>{ if(t&&t.id) T[t.id]=t; }); const seen={};
    Object.keys(W.hist).forEach(id=>{ const h=W.hist[id]; if(!h||typeof h!=="object"||h.who!==kid||!h.title||h.missed||h.flag||!h.ts) return;
      const base=id.replace(/_c$/,""); if(seen[base]&&!h.score) return; seen[base]=1;
      const t=T[id]||T[base]||{}, key=t.subjectKey||(h.pid?String(h.pid).split("__").slice(1).join("__"):"")||clean(String(h.title).split(/[—–]/)[0]).toLowerCase();
      if(NOTWORK.test(key)||/notebook|lunch|drills?\b/i.test(h.title)&&!subs[key]) return;
      const s=ob(subs[key]), mk=W.wk+"__"+id, m=marks[mk]; used[mk]=1;
      const sc=W.now?(h.score||null):((m&&m.s)?(m.s.none?null:m.s):(h.score||null));
      const d=W.dates[h.checkedOnDay]||W.dates[h.day]||W.dates[t.day]||"";
      const name=String(h.title), p=pctOf(sc), label=clean(s.display||s.name||name.split(/[—–]/)[0]);
      if(s.study&&!sc) return;   // its cards are counted as that day's practice
      const e={d:d,a:areaOfSubj(kid,key,label),n:clean(name),key:key,wk:W.wk,id:id,lesson:true,s:sc,p:p,type:"work"};
      if(p!=null&&isTest(name.split(/[—–]/).slice(1).join(" ")||name,sc)) e.type="know";
      if(p==null){ e.credit=true; if(sc) e.odd=true; }
      ev.push(e); }); });
  // a typed grade whose lesson isn't on the week any more (the week was made again, a tick undone) is still a grade
  Object.keys(marks).forEach(mk=>{ if(used[mk]) return; const m=marks[mk]; if(!m||!m.s||m.s.none) return; const p=pctOf(m.s); if(p==null) return; const c=mk.split("__");
    ev.push({d:m.d||"",a:areaOfSubj(kid,m.k||"",m.k||m.t),n:clean(m.t),key:m.k,wk:c[0],id:c.slice(1).join("__"),lesson:true,kept:true,s:m.s,p:p,type:isTest(m.t,m.s)?"know":"work"}); });
  // 2 · practice days
  const deckA=deckAreas(), card={}; [md[kid],md[kid+"_custom_items"]].forEach(L=>vals(L).forEach(c=>{ if(c.id!=null) card[c.id]=c; }));
  const areaCard=id=>{ const c=card[id]; if(!c) return "cards"; return deckA[c.subject]||guess(c.subject||c.type)||"cards"; };
  const D={}, hit=(day,id,res)=>{ const d=iso8(day); if(!d||id==null) return; const a=areaCard(id), k=d+"|"+a, x=D[k]||(D[k]={d:d,a:a,c:{}}), was=x.c[id];
    const rk={c:3,"~":2,m:1}; const nu=(res==="c"||res==="m"||res==="~")?res:"new"; if(was===undefined||was==="new"||(nu!=="new"&&rk[nu]<rk[was])) x.c[id]=(nu==="new"&&was!==undefined)?was:nu; };
  Object.entries(ob(ob(md.history)[kid])).forEach(([k,e])=>{ if(!e||typeof e!=="object") return; const it=vals(e.items); it.forEach(i=>hit(k,i.id,i.result));
    if(!it.length&&Number(e.scored)>0){ ev.push({d:iso8(k),a:"cards",n:"Practice you typed in",type:"pool",c:Number(e.correct)||0,of:Number(e.scored)}); } });
  Object.values(ob(ob(md.studyLog)[kid])).forEach(days=>Object.entries(ob(days)).forEach(([k,e])=>vals(ob(e).items).forEach(i=>hit(k,i.id,i.result))));
  Object.values(D).forEach(x=>{ const v=Object.values(x.c), nw=v.filter(r=>r==="new").length, of=v.length-nw, c=v.filter(r=>r==="c").length;
    ev.push({d:x.d,a:x.a,n:"Card practice",type:"learn",p:100,cards:v.length,fresh:nw,credit:true});
    if(of) ev.push({d:x.d,a:x.a,n:"Cards that came back",type:"pool",c:c,of:of}); });
  // 3 · spelling tests ("Didn't have time" is not a grade)
  Object.values(ob(md[kid+"_spelltests"])).forEach(r=>{ if(!r||r.state!=="graded") return; const v=Object.values(ob(r.res)), ok=v.filter(x=>x==="c"||x==="s").length; if(!v.length) return;
    ev.push({d:isoTs(r.gradedTs||r.ts),a:"language",n:"Spelling test, lesson "+(r.lesson!=null?r.lesson:""),type:"know",p:ok/v.length*100,s:{got:ok,max:v.length}}); });
  // 4 · check-ups, a sitting at a time
  Object.entries(ob(md[kid+"_checkup"])).forEach(([sid,st])=>{ let ses=null; try{ ses=ckSession(kid,sid); }catch(e){} const dk=vals(ses&&ses.decks)[0], a=deckA[dk]||guess(dk||(ses&&ses.name)||sid)||"cards", by={};
    Object.values(ob(ob(st).f)).forEach(f=>Object.values(ob(ob(f).a)).forEach(x=>{ if(!x||!x.r) return; const d=iso8(x.d)||isoTs(x.t); if(!d) return; const o=by[d]||(by[d]={c:0,of:0}); o.of++; if(x.r!=="m") o.c++; }));
    Object.entries(by).forEach(([d,o])=>{ if(o.of>=GB_POOL) ev.push({d:d,a:a,n:"Check-up"+(ses&&ses.name?", "+clean(ses.name):""),type:"know",p:o.c/o.of*100,s:{got:o.c,max:o.of}}); else ev.push({d:d,a:a,n:"Check-up questions",type:"pool",c:o.c,of:o.of}); }); });
  // 5 · notebook questions a grown-up (or the tablet) checked, and the reading passages
  const WD={}; weeks().forEach(W=>{ WD[W.wk]=W.dates; });
  Object.entries(ob(ns.checks)).forEach(([wk,days])=>Object.entries(ob(days)).forEach(([dn,r])=>["q1","q2","q3","dg"].forEach(q=>{ const x=ob(r)[q]; if(!x||typeof x.ok!=="boolean") return;
    const a=q==="q2"?"math":(q==="dg"?"language":(guess(x.t)||(q==="q1"?"reading":"language"))); ev.push({d:(WD[wk]||{})[dn]||isoTs(r.ts),a:a,n:"Notebook questions",type:"pool",c:x.ok?1:0,of:1}); })));
  Object.values(ob(ob(ob(ns.ladders).reading).log)).forEach(r=>{ if(!r||!(Number(r.of)>0)) return; ev.push({d:iso8(String(r.d||"").replace(/-/g,""))||isoTs(r.at||r.ts),a:"reading",n:"Reading passages",type:"pool",c:Number(r.ok)||0,of:Number(r.of)}); });
  // 6 · grades Mom added
  Object.entries(ob(node(kid).add)).forEach(([id,r])=>{ if(!r||!r.s) return; const p=pctOf(r.s); if(p==null) return; ev.push({d:r.d||"",a:r.a||"cards",n:clean(r.n)||"Grade you added",type:r.s.test?"know":"work",p:p,s:r.s,add:id}); });
  return ev.filter(e=>e.d);
}
// one subject's numbers from its events
function sums(ev,R){
  const work=[], know=[], pools={};
  ev.forEach(e=>{ if(e.type==="pool"){ const w=monday(e.d), o=pools[w]||(pools[w]={w:w,c:0,of:0}); o.c+=e.c; o.of+=e.of; }
    else if(e.type==="know") know.push(e.p);
    else if(e.credit){ if(e.type==="learn"||(R.plain==="credit"&&!e.odd)) work.push(100); }
    else work.push(e.p); });
  let c=0, of=0; const pm=[]; Object.keys(pools).sort().forEach(w=>{ c+=pools[w].c; of+=pools[w].of; if(of>=GB_POOL){ pm.push([c,of]); c=0; of=0; } });
  if(of&&pm.length){ pm[pm.length-1][0]+=c; pm[pm.length-1][1]+=of; }
  pm.forEach(x=>know.push(x[0]/x[1]*100));
  const W=avg(work), K=avg(know), sh=R.work/100;
  return {work:W,know:K,grade:(W!=null&&K!=null)?W*sh+K*(1-sh):(W!=null?W:K),basis:(W!=null&&K!=null)?"both":(W!=null?"work":(K!=null?"know":"")),
    back:{c:Object.values(pools).reduce((a,p)=>a+p.c,0),of:Object.values(pools).reduce((a,p)=>a+p.of,0),few:of>0&&!pm.length},
    lessons:ev.filter(e=>e.lesson).length,days:ev.filter(e=>e.type==="learn").length,fresh:ev.filter(e=>e.type==="learn"&&e.fresh).length}; }
// THE READER other pages use (the class record, a transcript): every subject of a child between two days, newest rules, nothing drawn.
//   → [{area, label, work, know, grade, letter, basis:"both"|"work"|"know"|"", set:<Mom's own grade or "">, lessons, days, events}]
function book(kid,from,to){ const R=rules(kid), by={}; gather(kid).forEach(e=>{ if((from&&e.d<from)||(to&&e.d>to)) return; (by[e.a]=by[e.a]||[]).push(e); });
  const fin=ob(ob(node(kid).final)[yearOf(to||today())]);
  return Object.keys(by).sort((a,b)=>areaOrd(a)-areaOrd(b)||(areaLabel(kid,a)<areaLabel(kid,b)?-1:1)).map(a=>{ const s=sums(by[a],R); return Object.assign(s,{area:a,label:areaLabel(kid,a),letter:letter(s.grade),set:String(ob(fin[fid(a)]).g||""),events:by[a].sort((x,y)=>x.d<y.d?1:-1)}); }); }
const fid=a=>a.replace(/[.#$\[\]\/:]/g,"_");

// ── the page ──
let P={kid:null,per:"year",open:null,how:false}, dlg=null;
function span(){ const t=today(); if(P.per==="week") return [monday(t),shift(monday(t),6)]; if(P.per==="month") return [shift(t,-27),t]; return [yearOf(t).slice(0,4)+"-07-01",t]; }
const CSS='<style id="gb-css">.gb{font-family:"DM Sans",sans-serif;color:#1f2937;padding:0 12px 40px;max-width:720px;margin:0 auto}.gb button{font-family:inherit;cursor:pointer}'
 +'.gb-chips{display:flex;gap:6px;flex-wrap:wrap;padding:12px 0 0}.gb-chip{padding:7px 14px;border-radius:20px;border:1.5px solid #e2ddd6;background:#fff;color:#57534e;font-size:12.5px;font-weight:700}.gb-chip.on{background:#2B7A78;border-color:#2B7A78;color:#fff}.gb-chip.kid.on{background:var(--k);border-color:var(--k)}'
 +'.gb-card{background:#fff;border:1.5px solid #e8e4de;border-radius:16px;margin-top:12px;overflow:hidden}.gb-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:none;border-top:1px solid #f1ede7;padding:13px 14px}.gb-row:first-child{border-top:none}'
 +'.gb-ic{font-size:22px;width:28px;text-align:center;flex:none}.gb-mid{flex:1;min-width:0}.gb-nm{font-weight:800;font-size:15.5px}.gb-sub{font-size:12.5px;color:#57534e;margin-top:3px;line-height:1.45}.gb-sub b{color:#1f2937}.gb-g{flex:none;text-align:right;min-width:62px}'
 +'.gb-big{font-family:"Fraunces",serif;font-size:27px;font-weight:700;line-height:1;color:#1f5e5c}.gb-let{font-size:12px;font-weight:800;color:#2B7A78;margin-top:3px}.gb-go{color:#a8a29e;font-size:18px;flex:none}'
 +'.gb-h{font-weight:800;font-size:14px;padding:13px 14px 3px}.gb-note{font-size:12.5px;color:#57534e;line-height:1.5;padding:0 14px 10px}.gb-li{display:flex;align-items:center;gap:10px;border-top:1px solid #f1ede7;padding:10px 14px;font-size:13.5px}.gb-li .d{color:#78716c;font-size:12px;flex:none;width:46px}.gb-li .n{flex:1;min-width:0;line-height:1.35}.gb-li .n small{color:#78716c;font-size:12px}.gb-li .p{flex:none;font-weight:800;white-space:nowrap}'
 +'.gb-ln{border:1.5px solid #2B7A78;background:#fff;color:#1f5e5c;border-radius:16px;padding:5px 11px;font-size:12px;font-weight:800;flex:none}.gb-btn{border:none;background:#2B7A78;color:#fff;border-radius:12px;padding:11px 18px;font-size:14px;font-weight:800}.gb-btn.w{background:#fff;color:#1f5e5c;border:1.5px solid #2B7A78}'
 +'.gb-two{display:flex;gap:10px;padding:4px 14px 14px}.gb-box{flex:1;background:#f4faf9;border-radius:12px;padding:10px 12px}.gb-box .l{font-size:12px;font-weight:800;color:#1f5e5c}.gb-box .v{font-family:"Fraunces",serif;font-size:24px;font-weight:700;margin-top:2px}.gb-box .t{font-size:12px;color:#57534e;line-height:1.4;margin-top:2px}'
 +'.gb-foot{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.gb-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}.gb-pop{background:#fff;border-radius:18px;padding:18px;width:100%;max-width:360px;max-height:90vh;overflow:auto;font-family:"DM Sans",sans-serif}.gb-pop input,.gb-pop select{font-family:inherit;border:1.5px solid #e2ddd6;border-radius:10px;padding:10px;font-size:16px;box-sizing:border-box}</style>';
const chip=(on,click,lbl,cls,st)=>'<button class="gb-chip'+(cls?" "+cls:"")+(on?" on":"")+'"'+(st?' style="'+st+'"':'')+' onclick="'+click+'">'+lbl+'</button>';
function words(s){ if(s.know==null) return s.back.few||s.fresh?"Still learning":""; return s.know>=89.5?"Knows it well":(s.know>=69.5?"Knows most of it":"Needs more practice"); }
function gradeCell(s,R){ if(s.set) return '<div class="gb-big">'+E(s.set)+'</div><div class="gb-let">you set it</div>';
  if(R.style==="off") return '<div class="gb-let" style="font-size:12.5px">'+(words(s)||"✓ Done")+'</div>'; if(s.grade==null) return '<div class="gb-let" style="color:#78716c">No grade</div>';
  return '<div class="gb-big">'+num(s.grade)+'</div><div class="gb-let">'+letter(s.grade)+(s.basis==="work"?" so far":"")+'</div>'; }
function rowHtml(kid,s,R){ const bits=[]; if(s.lessons) bits.push(n1(s.lessons,"lesson")); if(s.days) bits.push(n1(s.days,"practice day"));
  let sub=R.style==="off"?bits.join(" · "):""; if(R.style!=="off") sub=(s.work!=null?"Daily work <b>"+num(s.work)+"</b>":"No daily work graded")+" · "+(s.know!=null?"Tests and review <b>"+num(s.know)+"</b>":(s.fresh||s.back.few?"still learning":"no test yet"));
  return '<button class="gb-row" onclick="GB.go(\'open\',\''+J(s.area)+'\')"><span class="gb-ic">'+areaIcon(s.area)+'</span><span class="gb-mid"><span class="gb-nm">'+E(s.label)+'</span><div class="gb-sub">'+sub+'</div></span><span class="gb-g">'+gradeCell(s,R)+'</span><span class="gb-go">›</span></button>'; }
function topRow(kids){ return '<div class="gb-chips">'+kids.map(k=>chip(P.kid===k,"GB.go('kid','"+J(k)+"')",E(kname(k)),"kid","--k:"+kcol(k))).join("")+'</div><div class="gb-chips" style="padding-top:8px">'+[["week","This week"],["month","Last 4 weeks"],["year","School year"]].map(x=>chip(P.per===x[0],"GB.go('per','"+x[0]+"')",x[1])).join("")+'</div>'; }
function listHtml(kid,B,R){
  if(!B.length) return '<div class="gb-card"><div class="gb-h">Nothing here yet</div><div class="gb-note">'+E(kname(kid))+'’s lessons, practice and tests show up here by themselves once they’re done. You can also add a grade yourself.</div></div>';
  return '<div class="gb-card">'+B.map(s=>rowHtml(kid,s,R)).join("")+'</div>'; }
function howHtml(kid,R){ const o=(k,v,l)=>chip(String(R[k])===String(v),"GB.rule('"+k+"','"+v+"')",l);
  return '<div class="gb-card"><div class="gb-h">How '+E(kname(kid))+'’s grades count</div>'
    +'<div class="gb-note">Daily work is credit for doing the work. A day spent learning something new counts as 100, and so does a lesson you tick off without a grade.<br>Tests and review is tests, check-ups, and cards '+E(kname(kid))+' already learned that come back. A card still being learned is never in it.</div>'
    +'<div class="gb-note"><b>Show grades?</b><div class="gb-chips" style="padding-top:6px">'+o("style","on","Yes")+o("style","off","No, just words")+'</div></div>'
    +(R.style==="off"?"":'<div class="gb-note"><b>What counts more?</b><div class="gb-chips" style="padding-top:6px">'+o("work",50,"Half and half")+o("work",70,"Mostly daily work")+o("work",30,"Mostly tests")+'</div></div>'
    +'<div class="gb-note"><b>A lesson with no grade</b><div class="gb-chips" style="padding-top:6px">'+o("plain","credit","Counts as 100")+o("plain","done","Just say it’s done")+'</div></div>')
    +'<div class="gb-note">A is 90 and up, B 80, C 70, D 60. Games, sprints and the yearly national tests aren’t in the grade.</div></div>'; }
function markTxt(e,R){ if(e.type==="learn") return R.style==="off"?"✓ Done":"✓ 100"; if(e.p==null||e.credit) return R.style==="off"||R.plain==="done"||e.odd?(e.odd?E(scoreTxt(e.s)):"✓ Done"):"✓ 100"; return R.style==="off"?E(scoreTxt(e.s)||num(e.p)+"%"):num(e.p); }
function li(kid,e,R){ const cut=e.lesson?e.n.match(/^(.*\S)\s+[—–]\s+(.+)$/):null; let n=cut?E(cut[2])+'<br><small>'+E(cut[1])+'</small>':E(e.n); if(e.type==="learn") n+='<br><small>'+n1(e.cards,"card")+(e.fresh?", "+e.fresh+" still being learned":"")+'</small>'; else if(e.s&&e.p!=null&&scoreTxt(e.s)) n+=(cut?' <small>· ':'<br><small>')+E(scoreTxt(e.s))+(e.kept?" · kept from a week you made again":"")+'</small>';
  const can=mom()&&(e.lesson||e.add), ref=e.add?"GB.edit('add','"+J(e.add)+"')":"GB.edit('"+J(e.wk)+"','"+J(e.id)+"')";
  return '<div class="gb-li"><span class="d">'+dayTxt(e.d)+'</span><span class="n">'+n+'</span><span class="p">'+markTxt(e,R)+'</span>'+(can?'<button class="gb-ln" onclick="'+ref+'">'+(e.s?"Edit":"＋ Grade")+'</button>':'')+'</div>'; }
let more={};
function openHtml(kid,s,R){ const nm=E(kname(kid)), W=s.events.filter(e=>e.type==="work"||e.type==="learn"), K=s.events.filter(e=>e.type==="know"), key=kid+s.area, lim=more[key]?W.length:8;
  let h='<div class="gb-chips"><button class="gb-ln" onclick="GB.go(\'open\',null)">← All subjects</button></div><div class="gb-card"><div class="gb-row" style="padding-bottom:8px"><span class="gb-ic">'+areaIcon(s.area)+'</span><span class="gb-mid"><span class="gb-nm" style="font-size:18px">'+E(s.label)+'</span><div class="gb-sub">'+[nm].concat(s.lessons?[n1(s.lessons,"lesson")]:[],s.days?[n1(s.days,"practice day")]:[]).join(" · ")+'</div></span><span class="gb-g">'+gradeCell(s,R)+'</span></div>';
  if(R.style!=="off"){ h+='<div class="gb-two"><div class="gb-box"><div class="l">Daily work</div><div class="v">'+(s.work!=null?num(s.work):"—")+'</div><div class="t">credit for doing it</div></div><div class="gb-box"><div class="l">Tests and review</div><div class="v">'+(s.know!=null?num(s.know):"—")+'</div><div class="t">'+(s.know!=null?"what "+nm+" knows so far":(s.fresh||s.back.few?"still learning, so no grade yet":"no test yet"))+'</div></div></div>';
    h+='<div class="gb-note">'+(s.set?"You set this grade yourself.":(s.basis==="both"?"The grade is "+(R.work===50?"half daily work and half tests and review.":R.work+"% daily work and "+(100-R.work)+"% tests and review."):(s.basis==="work"?"The grade is daily work only until there’s a test or learned cards come back.":"")))+'</div>'; }
  h+='</div>';
  h+='<div class="gb-card"><div class="gb-h">Tests and review</div>'+(s.back.of?'<div class="gb-li"><span class="d"></span><span class="n">Cards and questions that came back</span><span class="p">'+s.back.c+' of '+s.back.of+' right</span></div>':'')+K.map(e=>li(kid,e,R)).join("")+(!K.length&&!s.back.of?'<div class="gb-note">Nothing yet. Tests, check-ups and cards that come back after they’re learned show here.</div>':'')+(mom()?'<div class="gb-note" style="padding-top:10px"><button class="gb-ln" onclick="GB.edit(\'new\',\''+J(s.area)+'\')">＋ Add a test or grade</button></div>':'')+'</div>';
  h+='<div class="gb-card"><div class="gb-h">Daily work</div>'+W.slice(0,lim).map(e=>li(kid,e,R)).join("")+(W.length>lim?'<div class="gb-note" style="padding-top:10px"><button class="gb-ln" onclick="GB.go(\'more\',\''+J(key)+'\')">Show all '+W.length+'</button></div>':(W.length?'':'<div class="gb-note">Nothing ticked off yet.</div>'))+'</div>';
  if(mom()&&P.per==="year"&&R.style!=="off") h+='<div class="gb-foot">'+(s.set?'<button class="gb-ln" onclick="GB.final(\''+J(s.area)+'\',true)">Use the worked-out grade</button>':'')+'<button class="gb-ln" onclick="GB.final(\''+J(s.area)+'\')">Set the year’s grade myself</button></div>';
  const mv=Array.from(new Set(s.events.filter(e=>e.lesson&&e.key).map(e=>e.key))); if(mom()&&mv.length) h+='<div class="gb-foot">'+mv.map(k=>'<button class="gb-ln" style="border-color:#e2ddd6;color:#57534e" onclick="GB.move(\''+J(k)+'\')">Move '+E(areaLabel(kid,"s:"+k))+' to another subject</button>').join("")+'</div>';
  return h; }
function render(el,top){
  const kids=((typeof ROSTER!=="undefined"&&Array.isArray(ROSTER))?ROSTER:[]).slice(); if(kids.indexOf(P.kid)<0){ P.kid=kids[0]||null; }
  if(!P.kid){ el.innerHTML=(top||"")+CSS+'<div class="gb"><div class="gb-card"><div class="gb-h">Add a child first</div><div class="gb-note">The grade book fills in once a child is on your list.</div></div></div>'; return; }
  const all=(typeof archiveEnsureAll!=="function")||archiveEnsureAll(), R=rules(P.kid), sp=span(), B=book(P.kid,sp[0],sp[1]), s=P.open&&B.find(x=>x.area===P.open);
  let h=(top||"")+CSS+'<div class="gb" id="gb">'+topRow(kids); if(!all) h+='<div class="gb-note" style="padding:10px 2px 0">Loading past weeks…</div>';
  if(P.open&&!s) P.open=null;
  if(s) h+=openHtml(P.kid,s,R); else { h+=listHtml(P.kid,B,R)+(P.how?howHtml(P.kid,R):"")
    +'<div class="gb-foot">'+(mom()?'<button class="gb-ln" onclick="GB.edit(\'new\',\'\')">＋ Add a grade</button>':'')+'<button class="gb-ln" onclick="GB.print()">\u{1F5A8} Print</button>'+(mom()?'<button class="gb-ln" onclick="GB.go(\'how\')">'+(P.how?"Hide":"How grades count")+'</button><button class="gb-ln" onclick="GB.practice()">Practice details</button>':'')+'</div>'; }
  el.innerHTML=h+'</div>'; }
function redraw(){ if(typeof renderAll==="function") renderAll(); }
function go(k,v){ if(k==="how") P.how=!P.how; else if(k==="more") more[v]=1; else { P[k]=v; if(k==="kid") P.open=null; } redraw(); if(k==="open"||k==="kid") try{ window.scrollTo(0,0); }catch(e){} }
function rule(k,v){ put(P.kid,"set/"+k,k==="work"?Number(v):v); redraw(); }

// ── typing a grade: the same small box for a lesson, a test, or something that was never on the schedule ──
function save(kid,wk,id,s){   // a lesson's grade, in both places (null takes it off both)
  if(!mom()) return false; const now=(typeof WK!=="undefined"&&wk===WK), W=weeks().find(w=>w.wk===wk)||{hist:{},tasks:[],dates:{}}, h=ob(W.hist[id]), t=W.tasks.find(x=>x.id===id)||W.tasks.find(x=>x.id===id.replace(/_c$/,""))||{}, was=ob(node(kid).marks)[wk+"__"+id]||{};
  if(now&&W.hist[id]){ const H=ob(ld(WK+"_history")); if(H[id]){ if(s) H[id].score=s; else delete H[id].score; sv(WK+"_history",H); if(typeof histState!=="undefined"&&histState) histState[id]=H[id]; if(typeof db!=="undefined"&&db&&!(typeof _dryRun==="function"&&_dryRun())) db.ref(WK+"/history/"+id+"/score").set(s); } }
  return put(kid,"marks/"+wk+"__"+id,(s||(!now&&h.score))?{s:s||{none:true},t:h.title||was.t||"",d:W.dates[h.checkedOnDay]||W.dates[h.day]||was.d||today(),k:t.subjectKey||was.k||"",ts:Date.now()}:null); }
function edit(wk,id,who){ if(!mom()) return; if(who) P.kid=who; const kid=P.kid; let s=null, name="", d=today(), area="";
  if(wk==="new") area=id; else if(wk==="add"){ const r=ob(ob(node(kid).add)[id]); s=r.s; name=r.n||""; d=r.d||d; area=r.a||""; }
  else { const e=gather(kid).find(x=>x.wk===wk&&x.id===id); if(!e) return; s=e.s; name=e.n; d=e.d; }
  dlg={kid:kid,wk:wk,id:id,test:s?!!isTest(name,s):(wk==="new"||isTest(name.split(/[—–]/).slice(1).join(" ")||name,null))};
  const own=wk==="new"||wk==="add"; const ov=document.createElement("div"); ov.id="gb-ov"; ov.className="gb-ov"; const old=document.getElementById("gb-ov"); if(old) old.remove();
  const a=s&&s.got!=null?s.got:(s?num(pctOf(s)):""), b=s&&s.got!=null&&s.max!=null?s.max:"";
  const opts=AREAS.map(x=>[x[0],x[2]]).concat(Object.keys(ob(ob(ob(typeof currData!=="undefined"?currData:null).subjects)[kid])).map(k=>areaOfSubj(kid,k,areaLabel(kid,"s:"+k))).filter((x,i,L)=>x.slice(0,2)==="s:"&&L.indexOf(x)===i).map(x=>[x,areaLabel(kid,x)]));
  ov.innerHTML='<div class="gb-pop"><div style="font-family:\'Fraunces\',serif;font-size:19px;font-weight:700">'+(own?"Add a grade":"Grade")+'</div><div style="font-size:13px;color:#57534e;margin:3px 0 12px">'+E(kname(kid))+(own?"":" · "+E(name)+" · "+dayTxt(d))+'</div>'
    +(own?'<input id="gb-n" placeholder="What was it? Chapter 3 test" value="'+E(name)+'" style="width:100%;margin-bottom:8px"><div style="display:flex;gap:8px;margin-bottom:12px"><select id="gb-a" style="flex:1;min-width:0">'+opts.map(o=>'<option value="'+E(o[0])+'"'+(o[0]===area?" selected":"")+'>'+E(o[1])+'</option>').join("")+'</select><input id="gb-d" type="date" value="'+d+'" style="flex:1;min-width:0"></div>':'')
    +'<div style="display:flex;align-items:center;justify-content:center;gap:10px"><input id="gb-got" inputmode="decimal" value="'+E(a)+'" oninput="GB._p()" style="width:84px;text-align:center;font-size:22px"><span style="color:#78716c">out of</span><input id="gb-max" inputmode="decimal" value="'+E(b)+'" placeholder="100" oninput="GB._p()" style="width:84px;text-align:center;font-size:22px"></div><div id="gb-p" style="text-align:center;font-weight:800;color:#1f5e5c;height:22px;margin-top:8px"></div>'
    +'<div class="gb-chips" id="gb-t" style="justify-content:center;padding:6px 0 0"></div><div style="display:flex;gap:8px;margin-top:16px"><button class="gb-btn w" style="flex:1" onclick="GB._x()">Cancel</button><button class="gb-btn" style="flex:1" onclick="GB._s()">Save</button></div>'
    +(s?'<div style="text-align:center;margin-top:12px"><button onclick="GB._s(true)" style="border:none;background:none;color:#9f1239;font-weight:700;font-size:13px">Take this grade off</button></div>':'')+'</div>';
  document.body.appendChild(ov); if(!document.getElementById("gb-css")) ov.insertAdjacentHTML("beforeend",CSS); _t(); _p(); const g=document.getElementById(own&&!name?"gb-n":"gb-got"); if(g) try{ g.focus(); }catch(e){} }
function _t(v){ if(!dlg) return; if(v!==undefined) dlg.test=v; const b=document.getElementById("gb-t"); if(b) b.innerHTML=chip(!dlg.test,"GB._t(false)","Daily work")+chip(dlg.test,"GB._t(true)","A test or quiz"); }
function read(){ const v=i=>{ const e=document.getElementById(i), t=e?e.value.trim():""; return t===""?null:Number(t); }; const g=v("gb-got"), m=v("gb-max"); if(g==null||!isFinite(g)||g<0||(m!=null&&!(m>0))) return null; return m==null?{pct:g}:{got:g,max:m}; }
function _p(){ const s=read(), e=document.getElementById("gb-p"); if(e) e.textContent=s?num(pctOf(s))+" · "+letter(pctOf(s)):""; }
function _x(){ const o=document.getElementById("gb-ov"); if(o) o.remove(); dlg=null; }
function _s(off){ if(!dlg) return; const D=dlg; let s=off?null:read(); if(!off&&!s){ const e=document.getElementById("gb-p"); if(e) e.textContent="Type the grade first"; return; } if(s) s.test=!!D.test;
  if(D.wk==="new"||D.wk==="add"){ const f=i=>(document.getElementById(i)||{}).value||""; put(D.kid,"add/"+(D.wk==="add"?D.id:"g"+Date.now().toString(36)),s?{n:f("gb-n").trim()||"Grade",a:f("gb-a"),d:f("gb-d")||today(),s:s,ts:Date.now()}:null); }
  else save(D.kid,D.wk,D.id,s);
  _x(); redraw(); }
function setFinal(a,off){ const kid=P.kid, y=yearOf(today()); if(off){ put(kid,"final/"+y+"/"+fid(a),null); redraw(); return; }
  const v=window.prompt("The grade for "+areaLabel(kid,a)+" this school year. A letter or a number.",""); if(v==null||!v.trim()) return; put(kid,"final/"+y+"/"+fid(a),{g:v.trim().slice(0,6),ts:Date.now()}); redraw(); }
function move(k){ if(!mom()) return; const kid=P.kid, old=document.getElementById("gb-ov"); if(old) old.remove(); const ov=document.createElement("div"); ov.id="gb-ov"; ov.className="gb-ov";
  ov.innerHTML='<div class="gb-pop"><div style="font-family:\'Fraunces\',serif;font-size:19px;font-weight:700;margin-bottom:10px">Where does '+E(areaLabel(kid,"s:"+k))+' go?</div><div class="gb-chips">'+AREAS.map(x=>chip(areaOfSubj(kid,k,areaLabel(kid,"s:"+k))===x[0],"GB._m('"+J(k)+"','"+x[0]+"')",x[1]+" "+x[2])).join("")+chip(false,"GB._m('"+J(k)+"','s:"+J(k)+"')","A subject of its own")+'</div><div style="margin-top:16px"><button class="gb-btn w" onclick="GB._x()">Cancel</button></div></div>'; document.body.appendChild(ov); }
function _m(k,a){ put(P.kid,"set/area/"+k,a); _x(); P.open=null; redraw(); }

// ── one page to print, for one child ──
function sheet(kid,from,to){ const R=rules(kid), B=book(kid,from,to), on=R.style!=="off", long=iso=>dayTxt(iso)+", "+iso.slice(0,4), fam=E((window.HA_FAMILY||{}).familyName||"");
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+E(kname(kid))+' grades</title><style>@page{size:letter;margin:.75in}body{font-family:Georgia,"Times New Roman",serif;color:#111;font-size:11pt;line-height:1.45;margin:0}h1{font-size:19pt;margin:0}.s{color:#444;margin:2pt 0 14pt}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #bbb;padding:6pt 5pt;text-align:left}th{font-size:9.5pt;border-bottom:1.5px solid #111}td.n,th.n{text-align:center;width:13%}.f{font-size:9.5pt;color:#444;margin-top:12pt}.sig{margin-top:40pt;display:flex;justify-content:space-between}.sig span{border-top:1px solid #111;width:45%;padding-top:3pt;font-size:9.5pt}</style></head><body><h1>'+E(kname(kid))+'</h1><div class="s">'+(fam?fam+" · ":"")+'Grades from '+long(from)+' to '+long(to)+'</div><table><tr><th>Subject</th><th class="n">Lessons</th><th class="n">Practice days</th>'+(on?'<th class="n">Daily work</th><th class="n">Tests and review</th><th class="n">Grade</th>':'<th>How it’s going</th>')+'</tr>'
    +B.map(s=>'<tr><td>'+E(s.label)+'</td><td class="n">'+(s.lessons||"")+'</td><td class="n">'+(s.days||"")+'</td>'+(on?'<td class="n">'+(num(s.work)||"—")+'</td><td class="n">'+(num(s.know)||"—")+'</td><td class="n"><b>'+(s.set?E(s.set):(s.grade!=null?num(s.grade)+" "+letter(s.grade)+(s.basis==="work"?"*":""):"—"))+'</b></td>':'<td>'+(words(s)||"Work done")+'</td>')+'</tr>').join("")+'</table>'
    +(on?'<div class="f">Daily work is credit for finished lessons and practice, with typed grades as given. Tests and review is tests, check-ups, and learned cards that came back. The grade is '+(R.work===50?"half of each":R.work+"% daily work and "+(100-R.work)+"% tests and review")+'. A 90–100, B 80–89, C 70–79, D 60–69.'+(B.some(s=>s.basis==="work"&&!s.set)?' * Daily work only, no test or review yet.':'')+'</div>':'')+'<div class="sig"><span>Parent</span><span>Date</span></div></body></html>'; }
function print(){ if(typeof archiveWhenAll==="function"&&!archiveWhenAll(print)) return; const sp=span(), w=window.open("","_blank"); if(!w) return; w.document.write(sheet(P.kid,sp[0],sp[1])); w.document.close(); w.onload=()=>w.print(); }

window.GB={render,go,rule,edit,save,print,sheet,book,gather,sums,rules,move,final:setFinal,practice:()=>{ if(typeof scpFromBook==="function") scpFromBook(); },guess,pctOf,letter,_t,_p,_x,_s,_m};
window._haLazy_gradebook=1;
})();
