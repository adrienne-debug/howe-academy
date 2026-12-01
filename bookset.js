// bookset.js — ⚙ "Set up this book", step 1 of PLAN_linked_book_builder_2026-11-30.md: About this book (name, writing or
// reading book, where printed page 1 is). Adrienne's yes 2026-11-30: "Yes, start step 1". For her alone at first: Mom only,
// a small plain button, no tips, no tutorial, no new setting.
//   · Loaded lazily (HA_LAZY_FILES.bookset, LAZYSPLIT) the first time Mom taps ⚙ Set up on a Workbooks row (BOOKSETBTN in
//     index.html is the door) — new code, born lazy, so it weighs on no device that never opens it.
//   · test_src.js puts the block back at its marker in index.html (`// ⇢ bookset.js: BOOKSET`) for the tests.
// ── end of header ──
// BOOKSET_START — ⚙ About this book (Adrienne's yes 2026-11-30: "Yes, start step 1"). Three things, each ONE exact path,
// each behind db && !_dryRun() (dry run says so and writes nothing), each checked against momHere() again at the tap:
//   · Name            → set   workbooks/<id>/name          (every < and > dropped, so a saved name is never markup — the Workbooks
//                       row and the viewer bar show it unescaped (hub review 2026-11-30); trimmed, 60 characters at most,
//                       never empty; the same name writes nothing)
//   · Writing/reading → set   workbooks/<id>/read = true   or remove workbooks/<id>/read (the same choice writes nothing).
//                       Before a book becomes a reading book, workbookWork/<kid>/<id> is READ (one child per kid, limitToFirst)
//                       and any saved writing is said plainly: the pen goes away, the writing stays in the database, hidden.
//                       workbookWork is never written or removed here.
//   · Printed page 1  → set   workbooks/<id>/toc/offset = file page − 1. toc.offset is added to every toc.ex / toc.sec / page
//                       label, so on a book that already has an offset or any toc entries, a change moves every card link:
//                       the before and after are shown and Mom says yes first. The same offset writes nothing.
// Pick-a-page is its own small page view (#bks-pick): it shows the book's page pictures with ◀ ▶ and "This is page 1". It never
// sets wbView, so the viewer's ink save, autosave and workbookPlace (wbSave, wbAutoSaveSoon, wblPlace) cannot run from it — it
// writes nothing by itself, and ✕ returns to the sheet. Step 2 (below) reuses it to mark where lessons start.
// Not here (later steps): side chips, PDF reading, a check, an export.
let _bksS=null;   // the open sheet: {id, draft, msg, good, ask, pick, typed}
const BKS_NAME_MAX=60;
function bksBook(){ return (_bksS&&(wbBooks||{})[_bksS.id])||null; }
function bksCan(){ return !!(db&&!_dryRun()); }
function bksName(s){ return String(s==null?"":s).replace(/[<>]/g,"").replace(/\s+/g," ").trim().slice(0,BKS_NAME_MAX).trim(); }
function bksHasOff(b){ const t=b&&b.toc; return !!(t&&t.offset!=null&&t.offset!==""); }
function bksOff(b){ return parseInt(((b&&b.toc)||{}).offset,10)||0; }
// How many saved spots in the book's table of contents a new offset would move (exercises, lessons, answers, pre/post tests).
function bksTocCount(b){
  const t=(b&&b.toc)||{}; let n=0;
  ["ex","sec","ans"].forEach(k=>{ const o=t[k]; if(o&&typeof o==="object") n+=Object.keys(o).length; });
  ["pre","post","ansPre","ansPost"].forEach(k=>{ if(t[k]!=null&&t[k]!=="") n++; });
  return n;
}
function bksKid(k){ return (typeof SL_KLBL!=="undefined"&&SL_KLBL[k])||k; }
function bksSay(msg,good){ if(!_bksS) return; _bksS.msg=msg||""; _bksS.good=!!good; bksRender(); if(_bksS.pick) bksPickRender(); }
// One exact path. Returns a promise; dry run / no database → says so, writes nothing.
function bksWrite(leaf,val){
  const s=_bksS; if(!s||!momHere()) return Promise.resolve(false);
  if(!bksCan()){ bksSay(db?"🧪 Dry run — nothing was saved.":"Not connected to the database — nothing was saved."); return Promise.resolve(false); }
  const r=db.ref("workbooks/"+s.id+"/"+leaf);
  return (val===null?r.remove():r.set(val)).then(()=>true,e=>{ bksSay("Didn’t save — "+((e&&e.message)||"the database said no")+". Try again."); return false; });
}

function bksOpen(id){
  if(!momHere()) return false;
  if(!(wbBooks||{})[id]){ alert("That book isn't loaded yet."); return false; }
  bksClose();
  _bksS={id:id,draft:null,msg:"",good:false,ask:null,pick:null,typed:[]};
  const ov=document.createElement("div"); ov.id="bks-sheet";
  ov.style.cssText="position:fixed;inset:0;z-index:10045;background:rgba(15,23,42,.45);overflow:auto;font-family:'DM Sans',sans-serif;padding:14px";
  ov.innerHTML='<div id="bks-in" style="max-width:520px;margin:20px auto;background:#fff;border-radius:14px;padding:16px;box-shadow:0 10px 40px rgba(0,0,0,.25)"></div>';
  document.body.appendChild(ov); bksRender(); return true;
}
function bksClose(){ ["bks-pick","bks-sheet"].forEach(i=>{ const e=document.getElementById(i); if(e) e.remove(); }); _bksS=null; }

function bksRender(){
  const el=document.getElementById("bks-in"), s=_bksS; if(!el||!s) return;
  const b=bksBook(); if(!b){ el.innerHTML='<div style="font-size:14px;color:#475569">That book isn’t in the app any more.</div><div style="margin-top:12px"><button onclick="bksClose()" style="'+bksBtnCss()+'">Close</button></div>'; return; }
  const name=s.draft!=null?s.draft:String(b.name||"");
  const opt=(on,lbl,fn)=>'<button onclick="'+fn+'" style="'+bksBtnCss(on)+'">'+lbl+'</button>';
  const lbl='font-size:12px;font-weight:800;color:#334155;margin:14px 0 6px';
  let h='<div style="display:flex;align-items:center;gap:10px">'+
      '<div style="flex:1;font-family:\'Fraunces\',serif;font-size:19px;font-weight:800;color:#0f172a">⚙ About this book</div>'+
      '<button onclick="bksClose()" style="'+bksBtnCss()+'">✕</button></div>'+
    '<div style="'+lbl+'">Name</div>'+
    '<div style="display:flex;gap:8px"><input id="bks-name" maxlength="'+BKS_NAME_MAX+'" value="'+esc(name)+'" oninput="bksDraft(this.value)" style="flex:1;min-width:0;padding:8px 10px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:14px;font-family:inherit">'+
      opt(false,"Save name","bksSaveName()")+'</div>'+
    '<div style="'+lbl+'">This book is</div>'+
    '<div style="display:flex;flex-wrap:wrap;gap:8px">'+opt(!b.read,"✏️ Kids write on this book","bksSetRead(false)")+opt(!!b.read,"📖 Just for reading","bksSetRead(true)")+'</div>'+
    '<div style="'+lbl+'">Where is printed page 1?</div>'+
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span id="bks-proof" style="flex:1;font-size:13px;color:#475569">'+
      (bksHasOff(b)?"Page "+(bksOff(b)+1)+" of the file is printed page 1.":"Not set yet.")+'</span>'+opt(false,"Find page 1","bksPickOpen()")+'</div>'+
    '<div style="'+lbl+'">Where each lesson starts</div>'+bksSecHTML(b);
  if(s.ask) h+=bksAskHTML(b,s.ask);
  h+='<div id="bks-msg" style="font-size:13px;font-weight:700;margin-top:12px;min-height:18px;color:'+(s.good?"#047857":"#475569")+'">'+esc(s.msg)+'</div>';
  el.innerHTML=h;
}
function bksBtnCss(on){ return "padding:7px 12px;border-radius:9px;border:1.5px solid "+(on?"#1d4ed8":"#cbd5e1")+";background:"+(on?"#dbeafe":"#fff")+";color:#0f172a;font-size:13px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif"; }
// A question that waits for Mom's yes (switching to reading over saved writing · moving every card link).
function bksAskHTML(b,a){
  const box=t=>'<div style="margin-top:14px;padding:12px;border-radius:12px;background:#fffbeb;border:1.5px solid #fcd34d;font-size:13px;color:#78350f;line-height:1.45">'+t+'</div>';
  const two=(yes,yfn,no)=>'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button onclick="'+yfn+'" style="'+bksBtnCss(true)+'">'+yes+'</button><button onclick="bksAskNo()" style="'+bksBtnCss()+'">'+no+'</button></div>';
  if(a.k==="read"){
    const who=a.kids===null?"<b>Couldn’t check for saved writing.</b> ":"<b>Writing is saved in this book for "+a.kids.map(k=>esc(bksKid(k))).join(", ")+".</b> ";
    return box(who+"On a reading book the pen goes away. Any writing stays saved, hidden. Make it a kids-write book again to see it.")+two("Yes, just for reading","bksReadYes()","Keep the pen");
  }
  if(a.k==="off"){
    const was=bksHasOff(b)?bksOff(b):0, d=a.off-was, n=bksTocCount(b);
    return box("<b>This moves every lesson and exercise link in this book.</b><br>"+
      "Now: page "+(was+1)+" of the file is printed page 1.<br>After: page "+(a.off+1)+" of the file is printed page 1.<br>"+
      (n?"The "+n+" saved "+(n===1?"spot opens ":"spots open "):"Every link opens ")+Math.abs(d)+" page"+(Math.abs(d)===1?"":"s")+" "+(d>0?"later":"earlier")+".")+
      two("Yes, move them","bksOffYes()","Keep it as it was");
  }
  const off=bksOff(b), at=p=>"printed page "+p+" (file page "+(p+off)+")";
  if(a.k==="sec") return box("<b>"+esc(a.label)+" starts on printed page "+a.was+" now.</b><br>Now: "+at(a.was)+".<br>After: "+at(a.to)+".<br>Its card will open at the new page.")+
    two("Yes, move it","bksSecYes()","Keep it as it was");
  if(a.k==="secx") return box("<b>Remove where "+esc(a.label)+" starts?</b>"+(a.was?" It starts on printed page "+a.was+" now.":"")+" Its card will stop opening at a page.")+
    two("Yes, remove it","bksSecYes()","Keep it");
  return "";
}
function bksAskNo(){ if(!_bksS) return; _bksS.ask=null; if(_bksS.pick) _bksS.pick.choose=false; bksSay("Nothing changed."); }
function bksDraft(v){ if(_bksS) _bksS.draft=String(v); }

// ── Name ──
function bksSaveName(){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  const inp=document.getElementById("bks-name"), typed=String(inp?inp.value:(s.draft||"")), n=bksName(typed), cut=/[<>]/.test(typed);
  if(!n){ bksSay("A book needs a name."); return; }
  if(n===String(b.name||"")){ s.draft=null; bksSay("That’s the name already — nothing to save."); return; }
  s.draft=n;
  bksWrite("name",n).then(ok=>{ if(ok&&_bksS===s){ s.draft=null; bksSay("✓ Name saved."+(cut?" The < and > were left out.":""),true); } });
}

// ── Kids write on it / just for reading ──
// The ink check: one child per kid (limitToFirst(1)), so a book full of writing is not downloaded to ask the question.
function bksInkKids(id){
  if(!db) return Promise.resolve([]);
  const ks=(typeof ROSTER!=="undefined"?ROSTER:[]);
  return Promise.all(ks.map(k=>db.ref("workbookWork/"+k+"/"+id).limitToFirst(1).once("value").then(x=>x&&x.exists()?k:null)))
    .then(a=>a.filter(Boolean),()=>null);
}
function bksSetRead(on){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  on=!!on; s.ask=null;
  if(on===!!b.read){ bksSay(on?"It’s a reading book already.":"Kids write on it already."); return; }
  if(!on){ bksWrite("read",null).then(ok=>{ if(ok&&_bksS===s) bksSay("✓ Kids write on this book.",true); }); return; }
  bksSay("Checking for saved writing…");
  bksInkKids(s.id).then(kids=>{
    if(_bksS!==s) return;
    if(kids&&!kids.length){ bksReadYes(); return; }
    s.ask={k:"read",kids:kids}; bksSay("");
  });
}
function bksReadYes(){
  const s=_bksS; if(!s||!momHere()) return; s.ask=null;
  bksWrite("read",true).then(ok=>{ if(ok&&_bksS===s) bksSay("✓ Just for reading.",true); });
}

// ── Where is printed page 1 ──
// mode "sec" (step 2) is the same view with "📍 A lesson starts here" in place of "This is page 1"; `page` = the file page to open.
function bksPickOpen(mode,page){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  const last=Math.max(1,parseInt(b.pages,10)||1), sec=mode==="sec";
  s.ask=null; if(sec) s.msg="";
  s.pick={mode:sec?"sec":"one",choose:false,page:Math.max(1,Math.min(last,parseInt(page,10)||bksOff(b)+1))};
  let ov=document.getElementById("bks-pick"); if(ov) ov.remove();
  ov=document.createElement("div"); ov.id="bks-pick";
  ov.style.cssText="position:fixed;inset:0;z-index:10060;background:#f8fafc;display:flex;flex-direction:column;font-family:'DM Sans',sans-serif";
  ov.innerHTML='<div id="bks-pick-bar" style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff;border-bottom:1px solid #e2e8f0;flex:none;flex-wrap:wrap"></div>'+
    '<div id="bks-pick-ch" style="flex:none;max-height:45vh;overflow:auto"></div>'+
    '<div style="flex:1;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:10px;-webkit-overflow-scrolling:touch"><div id="bks-pick-pg" style="line-height:0;box-shadow:0 2px 14px rgba(0,0,0,.18);border-radius:4px;overflow:hidden;background:#fff;max-width:900px"></div></div>';
  document.body.appendChild(ov); bksPickRender();
}
function bksPickRender(){
  const s=_bksS, b=bksBook(), bar=document.getElementById("bks-pick-bar"), pg=document.getElementById("bks-pick-pg");
  if(!s||!s.pick||!b||!bar||!pg) return;
  const n=s.pick.page, last=Math.max(1,parseInt(b.pages,10)||1), url=(b.imgs||{})[n];
  const btn=(l,fn,on)=>'<button onclick="'+fn+'" style="'+bksBtnCss(on)+'">'+l+'</button>', sec=s.pick.mode==="sec", pr=n-bksOff(b);
  bar.innerHTML=btn("✕","bksPickClose()")+'<span style="font-weight:800;font-size:13px;color:#0f172a">'+(sec?"Find where a lesson starts":"Turn to the page that says 1")+'</span><span style="flex:1"></span>'+
    btn("◀","bksPickGo(-1)")+'<span style="font-size:12px;font-weight:700;color:#475569;min-width:84px;text-align:center">file page '+n+' / '+last+
      (sec?'<br>'+(pr>=1?"printed page "+pr:"before printed page 1"):"")+'</span>'+btn("▶","bksPickGo(1)")+
    (sec?btn("📍 A lesson starts here","bksSecHere()",true):btn("This is page 1","bksPickThis()",true));
  const ch=document.getElementById("bks-pick-ch"); if(ch) ch.innerHTML=sec?bksSecPanel(b,n):"";
  pg.innerHTML=url?'<img src="'+esc(url)+'" alt="" style="display:block;max-width:100%;height:auto;user-select:none;-webkit-user-select:none">'
    :'<div style="line-height:1.4;padding:60px 40px;font-size:13px;color:#94a3b8">This page isn’t loaded.</div>';
}
function bksPickGo(d){ const s=_bksS; if(s&&s.pick) bksPickTo(s.pick.page+d); }
// Turning the page drops a half-made lesson pick or change (it was for the page that was showing).
function bksPickTo(n){
  const s=_bksS, b=bksBook(); if(!s||!s.pick||!b) return;
  n=parseInt(n,10); const last=Math.max(1,parseInt(b.pages,10)||1); if(!(n>=1&&n<=last)) return;
  s.pick.page=n;
  if(s.pick.mode==="sec"){ s.pick.choose=false; s.msg=""; if(s.ask&&s.ask.k==="sec") s.ask=null; }
  bksPickRender();
}
function bksPickClose(){ const e=document.getElementById("bks-pick"); if(e) e.remove(); if(_bksS){ if(_bksS.ask&&_bksS.ask.k==="sec") _bksS.ask=null; _bksS.pick=null; bksRender(); } }
function bksPickThis(){
  const s=_bksS; if(!s||!s.pick||!momHere()) return;
  const off=s.pick.page-1; bksPickClose(); bksOffAsk(off);
}
// Same offset → nothing. A book with an offset or any toc entries → before/after, and Mom's yes first. Else one set.
function bksOffAsk(off){
  const s=_bksS, b=bksBook(); if(!s||!b) return;
  off=parseInt(off,10); if(!(off>=0)) return;
  if(b.toc&&bksOff(b)===off){ s.ask=null; bksSay("That’s where page 1 is already — nothing to save."); return; }
  if(bksHasOff(b)||bksTocCount(b)>0){ s.ask={k:"off",off:off}; bksSay(""); return; }
  bksOffWrite(off);
}
function bksOffYes(){ const s=_bksS, a=s&&s.ask; if(!a||a.k!=="off") return; s.ask=null; bksOffWrite(a.off); }
function bksOffWrite(off){
  const s=_bksS; if(!s||!momHere()) return;
  bksWrite("toc/offset",off).then(ok=>{ if(ok&&_bksS===s) bksSay("✓ Saved: page "+(off+1)+" of the file is printed page 1.",true); });
}

// ── Where each lesson starts — step 2, by hand (Adrienne's yes 2026-11-30: "Yes, start step 2") ──
// The rows: the lesson labels of every subject whose workbook is this book, read through taskLessonRef exactly as the card chip
// reads them (wbTaskLink), one row per section key (wblSecKey in index.html) in list order; then names Mom typed on this visit;
// then any start already saved that no subject lists, so it can still be seen and removed. A start is the PRINTED page = file
// page − toc.offset (none → 0), so step 1's offset moves it with every other link. ONE path per tap: set or remove
// workbooks/<id>/toc/sec/<key>, the key always one of these rows' keys (only a-z 0-9 _ reaches the database). The same page
// writes nothing; moving a start shows before and after and waits for the yes; ✕ asks first. Marking happens in the step 1
// page view (#bks-pick, mode "sec"), never in the kids' viewer. Two labels with one key (two "Day 1" lines) share one start.
const BKS_KEY=/^[a-z0-9_]{1,40}$/;
function bksSecKey(l){ return typeof wblSecKey==="function"?wblSecKey(l):null; }
function bksKeyLbl(k){ return String(k).split("_").map(w=>w.length===1?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)).join(" "); }
function bksSecHas(b,k){ return BKS_KEY.test(String(k))&&((((b&&b.toc)||{}).sec||{})[k]!=null); }
function bksSecPg(b,k){ const n=bksSecHas(b,k)?parseInt(b.toc.sec[k],10):0; return n>=1?n:null; }
function bksLessons(b){
  const out=[], seen={}, id=b&&b.id;
  const add=(l,k,from)=>{ k=k||bksSecKey(l); if(!k||!BKS_KEY.test(k)||seen[k]) return; seen[k]=1; out.push({k:k,label:String(l),from:from}); };
  const subs=((typeof currData!=="undefined"&&currData)||{}).subjects||{};
  Object.keys(subs).forEach(kid=>Object.keys(subs[kid]||{}).forEach(sk=>{
    const s=subs[kid][sk]; if(!s||!id||s.workbook!==id||!Array.isArray(s.lessonSeq)) return;
    const pre=String(s.display||sk);
    s.lessonSeq.forEach(x=>{ const t=String(x==null?"":x); add(typeof taskLessonRef==="function"?taskLessonRef({who:kid,subjectKey:sk,title:pre+" — "+t}):t,null,"subject"); });
  }));
  ((_bksS&&_bksS.id===id&&_bksS.typed)||[]).forEach(l=>add(l,null,"typed"));
  Object.keys(((b&&b.toc)||{}).sec||{}).forEach(k=>add(bksKeyLbl(k),k,"saved"));
  return out;
}
function bksSecHTML(b){
  const rows=bksLessons(b), sb=(l,fn)=>'<button onclick="'+fn+'" style="'+bksBtnCss()+';padding:4px 9px;font-size:12px">'+l+'</button>';
  let h=rows.length?'<div style="max-height:46vh;overflow:auto;border:1px solid #e2e8f0;border-radius:10px">'+rows.map(r=>{ const p=bksSecPg(b,r.k);
    return '<div style="display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid #f1f5f9;font-size:13px">'+
      '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;color:#0f172a">'+esc(r.label)+'</span>'+
      (p?'<span style="color:#475569">p. '+p+'</span>'+sb("Go there","bksSecOpen('"+r.k+"')"):'<span style="color:#b45309;font-weight:700">no start yet</span>')+
      (bksSecHas(b,r.k)?sb("✕","bksSecDel('"+r.k+"')"):"")+'</div>'; }).join("")+'</div>'
    :'<div style="font-size:13px;color:#475569">No subject uses this book yet. Type a lesson name to add one.</div>';
  if(!rows.some(r=>r.from==="subject")) h+='<div style="display:flex;gap:8px;margin-top:8px"><input id="bks-sec-name" maxlength="80" placeholder="Lesson 1, Unit 2, Review A…" style="flex:1;min-width:0;padding:8px 10px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:14px;font-family:inherit">'+
    '<button onclick="bksSecAdd()" style="'+bksBtnCss()+'">Add</button></div>';
  return h+'<div style="margin-top:8px"><button onclick="bksSecOpen()" style="'+bksBtnCss()+'">📍 Mark where lessons start</button></div>';
}
// The panel under the page view's bar: a question waiting for the yes, the lesson picker, or which lessons start on this page.
function bksSecPanel(b,n){
  const s=_bksS, off=bksOff(b), rows=bksLessons(b), box=t=>'<div style="padding:10px 12px;background:#fff;border-bottom:1px solid #e2e8f0;font-size:13px;color:#0f172a">'+t+'</div>';
  let h="";
  if(s.ask&&s.ask.k==="sec") h=bksAskHTML(b,s.ask);
  else if(s.pick.choose) h='<div style="font-weight:800;margin-bottom:8px">Which lesson starts on printed page '+(n-off)+'?</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+
    rows.map(r=>{ const p=bksSecPg(b,r.k); return '<button onclick="bksSecPick(\''+r.k+'\')" style="'+bksBtnCss()+'">'+esc(r.label)+'<span style="font-weight:600;color:#64748b"> · '+(p?"now p. "+p:"no start yet")+'</span></button>'; }).join("")+
    '<button onclick="bksAskNo()" style="'+bksBtnCss()+'">Cancel</button></div>';
  else { const here=rows.filter(r=>{ const p=bksSecPg(b,r.k); return p&&p+off===n; }).map(r=>esc(r.label)); if(here.length) h=here.join(", ")+" start"+(here.length===1?"s":"")+" here."; }
  if(s.msg) h+='<div style="font-weight:700;margin-top:'+(h?8:0)+'px;color:'+(s.good?"#047857":"#475569")+'">'+esc(s.msg)+'</div>';
  return h?box(h):"";
}
function bksSecOpen(k){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  const p=k?bksSecPg(b,k):null; bksPickOpen("sec",p?p+bksOff(b):null);
}
function bksSecHere(){
  const s=_bksS, b=bksBook(); if(!s||!s.pick||s.pick.mode!=="sec"||!b||!momHere()) return;
  s.ask=null; s.pick.choose=false;
  if(s.pick.page-bksOff(b)<1){ bksSay("Page "+s.pick.page+" of the file is before printed page 1, so a lesson can’t start here. If that’s wrong, set “Where is printed page 1?” first."); return; }
  if(!bksLessons(b).length){ bksSay("There’s no lesson to pick yet. Close this and type a lesson name first."); return; }
  s.pick.choose=true; bksSay("");
}
function bksSecPick(k){
  const s=_bksS, b=bksBook(); if(!s||!s.pick||!s.pick.choose||!b||!momHere()) return;
  const r=bksLessons(b).find(x=>x.k===k), to=s.pick.page-bksOff(b); if(!r||to<1) return;
  s.pick.choose=false; const was=bksSecPg(b,k);
  if(was===to){ bksSay(r.label+" already starts there — nothing to save."); return; }
  if(was){ s.ask={k:"sec",key:k,label:r.label,was:was,to:to}; bksSay(""); return; }
  bksSecWrite(k,to,r.label);
}
function bksSecDel(k){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()||!bksSecHas(b,k)) return;
  const r=bksLessons(b).find(x=>x.k===k);
  s.ask={k:"secx",key:k,label:r?r.label:bksKeyLbl(k),was:bksSecPg(b,k)}; bksSay("");
}
function bksSecYes(){
  const s=_bksS, a=s&&s.ask; if(!a||!momHere()||(a.k!=="sec"&&a.k!=="secx")) return;
  s.ask=null; bksSecWrite(a.key,a.k==="sec"?a.to:null,a.label);
}
function bksSecWrite(k,val,label){
  const s=_bksS; if(!s||!momHere()||!BKS_KEY.test(String(k))) return;
  bksWrite("toc/sec/"+k,val).then(ok=>{ if(ok&&_bksS===s) bksSay(val===null?"✓ "+label+" has no start now.":"✓ "+label+" starts on printed page "+val+".",true); });
}
// A typed name is kept for this visit only, until a start is marked for it (then the saved key keeps it in the list).
function bksSecAdd(){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  const inp=document.getElementById("bks-sec-name"), t=String((inp&&inp.value)||"").replace(/\s+/g," ").trim().slice(0,80), k=bksSecKey(t);
  if(!t){ bksSay("Type a lesson name first."); return; }
  if(!k||/[<>]/.test(t)){ bksSay("The app can’t read “"+t+"” as a lesson. Start it with Lesson, Chapter, Unit, Day, Week, Part, Section, Story or Reader and a number, or Review and a letter or a number."); return; }
  if(bksLessons(b).some(r=>r.k===k)){ bksSay("That lesson is in the list already."); return; }
  s.typed.push(t); bksSay("Added “"+t+"”. Tap 📍 to mark where it starts.",true);
}
// BOOKSET_END
// ── end of bookset.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_bookset=true;
