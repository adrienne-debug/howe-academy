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
// writes nothing by itself, and ✕ returns to the sheet. Step 2 (below) reuses it to mark where lessons start, step 3 to make
// side chips, step 4 to look at a suggestion. Not here (step 5): a check, an export.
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
    '<div style="'+lbl+'">Where each lesson starts</div>'+bksSecHTML(b)+
    '<div style="'+lbl+'">Side chips</div>'+bksChipHTML(b)+
    '<div style="'+lbl+'">Find them for me</div>'+bksFindHTML(b);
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
  if(a.k==="chipx") return box("<b>Remove the chip “"+esc(a.t)+"”?</b> It goes from page "+bksPr(b,parseInt(a.pg,10))+" of this book. Every other chip stays as it is.")+
    two("Yes, remove it","bksChipYes()","Keep it");
  return "";
}
function bksAskNo(){ if(!_bksS) return; _bksS.ask=null; if(_bksS.pick){ _bksS.pick.choose=false; _bksS.pick.name=null; } bksSay("Nothing changed."); }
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
// mode "sec" (step 2) is the same view with "📍 A lesson starts here" in place of "This is page 1"; mode "chip" (step 3) turns this
// book to a chip's page, then ANOTHER book (s.pick.tb) to the page the chip opens; mode "look" only shows book `tb` at `page`.
function bksPickOpen(mode,page,tb){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  mode=(mode==="sec"||mode==="chip"||mode==="look")?mode:"one";
  const vb=(tb&&(wbBooks||{})[tb])||b, last=Math.max(1,parseInt(vb.pages,10)||1);
  s.ask=null; if(mode!=="one") s.msg="";
  s.pick={mode:mode,choose:false,tb:vb===b?null:vb.id,src:null,tp:null,name:null,page:Math.max(1,Math.min(last,parseInt(page,10)||bksOff(vb)+1))};
  let ov=document.getElementById("bks-pick"); if(ov) ov.remove();
  ov=document.createElement("div"); ov.id="bks-pick";
  ov.style.cssText="position:fixed;inset:0;z-index:10060;background:#f8fafc;display:flex;flex-direction:column;font-family:'DM Sans',sans-serif";
  ov.innerHTML='<div id="bks-pick-bar" style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff;border-bottom:1px solid #e2e8f0;flex:none;flex-wrap:wrap"></div>'+
    '<div id="bks-pick-ch" style="flex:none;max-height:45vh;overflow:auto"></div>'+
    '<div style="flex:1;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:10px;-webkit-overflow-scrolling:touch"><div id="bks-pick-pg" style="line-height:0;box-shadow:0 2px 14px rgba(0,0,0,.18);border-radius:4px;overflow:hidden;background:#fff;max-width:900px"></div></div>';
  document.body.appendChild(ov); bksPickRender();
}
function bksPickBook(){ const s=_bksS; return (s&&s.pick&&s.pick.tb&&(wbBooks||{})[s.pick.tb])||bksBook(); }   // the book whose pages show
function bksPickRender(){
  const s=_bksS, b=bksBook(), vb=bksPickBook(), bar=document.getElementById("bks-pick-bar"), pg=document.getElementById("bks-pick-pg");
  if(!s||!s.pick||!b||!vb||!bar||!pg) return;
  const P=s.pick, m=P.mode, n=P.page, last=Math.max(1,parseInt(vb.pages,10)||1), url=(vb.imgs||{})[n];
  const btn=(l,fn,on)=>'<button onclick="'+fn+'" style="'+bksBtnCss(on)+'">'+l+'</button>', pr=n-bksOff(vb);
  const title=m==="sec"?"Find where a lesson starts":m==="one"?"Turn to the page that says 1":m==="look"?esc(vb.name||"Book"):P.tb?esc(vb.name||"Book")+": turn to the page the chip opens":"Turn to the page the chip goes on";
  const act=m==="sec"?btn("📍 A lesson starts here","bksSecHere()",true):m==="one"?btn("This is page 1","bksPickThis()",true):m==="look"?"":P.tb?btn("Send here","bksChipHere()",true):btn("➕ Chip to another book","bksChipNew()",true);
  bar.innerHTML=btn("✕",(m==="chip"&&P.tb)?"bksChipBack()":"bksPickClose()")+'<span style="font-weight:800;font-size:13px;color:#0f172a">'+title+'</span><span style="flex:1"></span>'+
    btn("◀","bksPickGo(-1)")+'<span style="font-size:12px;font-weight:700;color:#475569;min-width:84px;text-align:center">file page '+n+' / '+last+
      (m!=="one"?'<br>'+(pr>=1?"printed page "+pr:m==="sec"?"before printed page 1":""):"")+'</span>'+btn("▶","bksPickGo(1)")+act;
  const ch=document.getElementById("bks-pick-ch"); if(ch) ch.innerHTML=m==="sec"?bksSecPanel(b,n):m==="chip"?bksChipPanel(b,vb,n):"";
  pg.innerHTML=url?'<img src="'+esc(url)+'" alt="" style="display:block;max-width:100%;height:auto;user-select:none;-webkit-user-select:none">'
    :'<div style="line-height:1.4;padding:60px 40px;font-size:13px;color:#94a3b8">This page isn’t loaded.</div>';
}
function bksPickGo(d){ const s=_bksS; if(s&&s.pick) bksPickTo(s.pick.page+d); }
// Turning the page drops a half-made lesson pick or change, or a half-named chip (it was for the page that was showing).
function bksPickTo(n){
  const s=_bksS, b=bksPickBook(); if(!s||!s.pick||!b) return;
  n=parseInt(n,10); const last=Math.max(1,parseInt(b.pages,10)||1); if(!(n>=1&&n<=last)) return;
  s.pick.page=n;
  if(s.pick.mode==="sec"){ s.pick.choose=false; s.msg=""; if(s.ask&&s.ask.k==="sec") s.ask=null; }
  if(s.pick.mode==="chip"){ s.pick.choose=false; s.pick.name=null; s.msg=""; }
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
// ── Side chips — step 3, by hand (her yes 2026-12-01: "Yes, start step 3") ──
// A chip is what the viewer's strip reads (WBLINK in index.html): links/<source FILE page> = [{b: bookId, p: target FILE page,
// t: words}], an array or an object (wblLinks takes Object.values), shown when its book is loaded and p >= 1, 4 at most.
// The list shows every entry, with a plain flag for each one the viewer hides or that opens the wrong page (p past the target's
// last page: wbOpen clamps it to the last page). Adding is the step 1 page view in mode "chip": this book's page → another loaded
// book → its page → Send here → the words (pre-filled from the target's nearest lesson start; bksName: 60 max, no < or >).
// ONE path per tap: workbooks/<id>/links/<page> = that page's whole array — every chip not touched copied as it was (same order,
// same fields, unknown ones too), always written back as an array (an object-stored page keeps its chips and their order; only
// the keys become 0, 1, 2…). ✕ asks first and removes the page key when its last chip goes; if the page changed under the
// question nothing is written. A page holds 4 entries at most, flagged ones counted, so the saved array never passes 4.
const BKS_CHIPS=4;
function bksPr(b,p){ const n=p-bksOff(b); return n>=1?n:p; }   // printed page, as the viewer's wblPr
function bksChipBk(id){ return (typeof wbBook==="function"?wbBook(id):(wbBooks||{})[id])||null; }
// The page's entries in the viewer's order (holes dropped); null when what is stored there is not an array or object (left alone).
function bksChipRaw(b,pg){ const a=((b&&b.links)||{})[pg]; if(a==null) return []; if(typeof a!=="object") return null; return (Array.isArray(a)?a:Object.values(a)).filter(x=>x!=null); }
function bksChipFlag(a,l){
  if(!l||typeof l!=="object") return "Not a chip the app can read — it doesn’t show.";
  const t=bksChipBk(l.b), p=parseInt(l.p,10);
  if(!t) return "The book it goes to isn’t in the app any more — it doesn’t show.";
  if(!(p>=1)) return "Its page isn’t a real page — it doesn’t show.";
  if(a.filter(x=>x&&typeof x==="object"&&bksChipBk(x.b)&&parseInt(x.p,10)>=1).indexOf(l)>=BKS_CHIPS) return "Only 4 chips show on a page — this one doesn’t.";
  const last=parseInt(t.pages,10)||1; return p>last?(t.name||"That book")+" has only "+last+" pages — this chip opens its last page.":"";
}
function bksChipList(b){
  const out=[], L=(b&&b.links)||{};
  Object.keys(L).filter(k=>/^[1-9]\d{0,4}$/.test(k)).sort((x,y)=>x-y).forEach(k=>{ const a=bksChipRaw(b,k)||[]; a.forEach((l,i)=>out.push({pg:k,i:i,l:l,flag:bksChipFlag(a,l)})); });
  return out;
}
function bksChipHTML(b){
  const rows=bksChipList(b), sb=(l,fn)=>'<button onclick="'+fn+'" style="'+bksBtnCss()+';padding:4px 9px;font-size:12px">'+l+'</button>';
  return (rows.length?'<div style="max-height:46vh;overflow:auto;border:1px solid #e2e8f0;border-radius:10px">'+rows.map(r=>{
      const l=(r.l&&typeof r.l==="object")?r.l:{}, t=bksChipBk(l.b), p=parseInt(l.p,10), live=!!t&&p>=1, at=r.pg+","+r.i;
      return '<div style="padding:6px 10px;border-bottom:1px solid #f1f5f9;font-size:13px"><div style="display:flex;align-items:center;gap:8px">'+
        '<span style="flex:1;min-width:0;color:#0f172a"><b>p. '+bksPr(b,parseInt(r.pg,10))+'</b> → '+esc(t?(t.name||"Book"):"a missing book")+(live?' p. '+bksPr(t,p):'')+
        ' <span style="color:#475569">“'+esc(String(l.t==null?"":l.t))+'”</span></span>'+(live?sb("Go there","bksChipLook("+at+")"):"")+sb("✕","bksChipDel("+at+")")+'</div>'+
        (r.flag?'<div style="color:#b45309;font-weight:700;margin-top:3px">⚠ '+esc(r.flag)+'</div>':'')+'</div>'; }).join("")+'</div>'
    :'<div style="font-size:13px;color:#475569">No side chips in this book yet.</div>')+
    '<div style="margin-top:8px"><button onclick="bksChipOpen()" style="'+bksBtnCss()+'">➕ Add a side chip</button></div>';
}
function bksChipBooks(b){ return Object.values(wbBooks||{}).filter(x=>x&&x.id&&b&&x.id!==b.id&&/^[\w-]{1,64}$/.test(x.id)).sort((x,y)=>(x.added||0)-(y.added||0)); }
// The words a new chip starts with: the target's lesson whose start is the nearest one at or before the page ("" when none).
function bksChipLbl(t,fp){
  const sec=((t&&t.toc)||{}).sec||{}, off=bksOff(t); let best=null, bf=0;
  Object.keys(sec).forEach(k=>{ const n=parseInt(sec[k],10); if(n>=1&&n+off<=fp&&n+off>bf){ bf=n+off; best=k; } });
  if(!best) return "";
  const r=bksLessons(t).find(x=>x.k===best); return bksName(r?r.label:bksKeyLbl(best));
}
function bksChipPanel(b,vb,n){
  const s=_bksS, P=s.pick, bt=(l,fn,on)=>'<button onclick="'+fn+'" style="'+bksBtnCss(on)+'">'+l+'</button>';
  let h="";
  if(!P.tb&&P.choose) h='<div style="font-weight:800;margin-bottom:8px">Which book does this chip go to?</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+
    bksChipBooks(b).map(x=>bt(esc(x.name||"Book"),"bksChipBook('"+x.id+"')")).join("")+bt("Cancel","bksAskNo()")+'</div>';
  else if(!P.tb){ const a=bksChipRaw(b,n)||[]; if(a.length) h="On this page: "+a.length+" chip"+(a.length===1?"":"s")+" — "+a.map(l=>"“"+esc(String((l&&l.t)||""))+"”").join(", ")+"."; }
  else if(P.name!=null) h='<div style="font-weight:800;margin-bottom:4px">Words on the chip</div><div style="color:#475569;margin-bottom:8px">From page '+bksPr(b,P.src)+' of '+esc(b.name||"this book")+' → '+esc(vb.name||"Book")+' p. '+bksPr(vb,P.tp)+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="bks-chip-name" maxlength="'+BKS_NAME_MAX+'" value="'+esc(P.name)+'" style="flex:1;min-width:160px;padding:8px 10px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:14px;font-family:inherit">'+
    bt("Save chip","bksChipSave()",true)+bt("Cancel","bksAskNo()")+'</div>';
  else h="A chip from page "+bksPr(b,P.src)+" of "+esc(b.name||"this book")+". Turn to the page it opens, then tap Send here.";
  if(s.msg) h+='<div style="font-weight:700;margin-top:'+(h?8:0)+'px;color:'+(s.good?"#047857":"#475569")+'">'+esc(s.msg)+'</div>';
  return h?'<div style="padding:10px 12px;background:#fff;border-bottom:1px solid #e2e8f0;font-size:13px;color:#0f172a">'+h+'</div>':"";
}
function bksChipOpen(){ if(_bksS&&momHere()) bksPickOpen("chip"); }
function bksChipFull(a){ return a===null?"The chips on this page are saved in a way the app can’t read, so it won’t change them.":a.length>=BKS_CHIPS?"This page already has 4 chips — that’s the most a page shows. Remove one first.":""; }
function bksChipNew(){
  const s=_bksS, b=bksBook(), P=s&&s.pick; if(!P||P.mode!=="chip"||P.tb||!b||!momHere()) return;
  const no=bksChipFull(bksChipRaw(b,P.page)); P.choose=false;
  if(no){ bksSay(no); return; }
  if(!bksChipBooks(b).length){ bksSay("There’s no other book to send a chip to yet."); return; }
  P.choose=true; bksSay("");
}
function bksChipBook(id){
  const s=_bksS, b=bksBook(), P=s&&s.pick; if(!P||P.mode!=="chip"||P.tb||!P.choose||!b||!momHere()) return;
  const t=bksChipBooks(b).find(x=>x.id===id); if(!t) return;
  P.choose=false; P.src=P.page; P.tb=t.id; P.name=null; P.page=Math.min(Math.max(1,parseInt(t.pages,10)||1),bksOff(t)+1); s.msg=""; bksPickRender();
}
function bksChipBack(){ const s=_bksS, P=s&&s.pick; if(!P||P.mode!=="chip") return; P.tb=null; P.page=P.src||P.page; P.src=P.tp=P.name=null; P.choose=false; s.msg=""; bksPickRender(); }
function bksChipHere(){
  const s=_bksS, P=s&&s.pick; if(!P||P.mode!=="chip"||!P.tb||P.name!=null||!momHere()) return;
  P.tp=P.page; P.name=bksChipLbl(bksPickBook(),P.tp); bksSay("");
}
function bksChipSave(){
  const s=_bksS, b=bksBook(), P=s&&s.pick; if(!P||P.mode!=="chip"||!P.tb||P.name==null||!b||!momHere()) return;
  const inp=document.getElementById("bks-chip-name"); P.name=String(inp&&inp.value!=null?inp.value:P.name);
  const t=(wbBooks||{})[P.tb], src=P.src, tp=P.tp, words=bksName(P.name);
  if(!t){ bksSay("That book isn’t in the app any more."); return; }
  if(!(src>=1&&src<=(parseInt(b.pages,10)||1)&&tp>=1&&tp<=(parseInt(t.pages,10)||1))) return;
  const a=bksChipRaw(b,src), no=bksChipFull(a); if(no){ bksSay(no); return; }
  if(!words){ bksSay("A chip needs a few words."); return; }
  bksWrite("links/"+src,a.map(x=>JSON.parse(JSON.stringify(x))).concat([{b:t.id,p:tp,t:words}])).then(ok=>{
    if(ok&&_bksS===s){ const nm=t.name||"Book"; bksChipBack(); bksSay("✓ Chip saved: page "+bksPr(b,src)+" → "+nm+" p. "+bksPr(t,tp)+".",true); } });
}
function bksChipLook(pg,i){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  const l=(bksChipRaw(b,String(pg))||[])[i], t=l&&typeof l==="object"&&(wbBooks||{})[l.b], p=l&&parseInt(l.p,10);
  if(t&&p>=1) bksPickOpen("look",p,t.id);
}
function bksChipDel(pg,i){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  pg=String(pg); i=parseInt(i,10); if(!/^[1-9]\d{0,4}$/.test(pg)) return;
  const a=bksChipRaw(b,pg); if(!a||!(i>=0&&i<a.length)) return;
  s.ask={k:"chipx",pg:pg,i:i,was:JSON.stringify(a[i]),t:String((a[i]&&a[i].t)||"")}; bksSay("");
}
function bksChipYes(){
  const s=_bksS, b=bksBook(), q=s&&s.ask; if(!q||q.k!=="chipx"||!b||!momHere()) return;
  s.ask=null; const a=bksChipRaw(b,q.pg);
  if(!a||JSON.stringify(a[q.i])!==q.was){ bksSay("The chips on that page changed just now — nothing was removed. Look again."); return; }
  const arr=a.map(x=>JSON.parse(JSON.stringify(x))); arr.splice(q.i,1);
  bksWrite("links/"+q.pg,arr.length?arr:null).then(ok=>{ if(ok&&_bksS===s) bksSay("✓ Chip removed.",true); });
}
// ── Find them for me — step 4 (her yes 2026-12-01: "Yes, start step 4") ──
// The app keeps page pictures, not the PDF, so Mom picks the book's PDF again on her device. NOTHING is uploaded or stored: the
// words (pdf.js getTextContent, through nbLoadPdfJs) live in _bksS.find and go when the sheet closes. A PDF whose page count
// is not the record's is refused; a PDF where most pages have no words is "pictures, not words". General rules only:
//   · Lesson start: a heading wblSecKey reads in a page's first 250 characters, on one line, first hit per key (a heading at the start
//     of its line wins over one inside a sentence). Skipped: front matter (before printed page 1) and a page naming 3+ sections (a
//     contents list). TICKED only with a second sign (hub review 2026-12-01): a Curriculum card linked to this book lists that
//     lesson (bksLessons, from "subject"), the heading starts its line, no other lesson was found on the same page, and its page
//     is in the card's list order. Anything else is "not sure", UNTICKED, with the reason. Same page as saved = not listed; a
//     different saved page = a change (before → after), UNTICKED.
//   · Chip: "page(s) N" in a line. Its item label — "5.1", "C.2", always a letter or number, a dot, a number (a bare number never
//     counts) — is DISTINCTIVE when it is on at most 3 pages of the other book. SURE (ticked) when that label is on exactly page
//     N + toc.offset of exactly one other book whose PDF Mom picked, and no word near the line names a different book (hub review
//     2026-12-01: the two-sided match is the second sign). Otherwise "not sure", UNTICKED: the nearest word (200 characters
//     before, 60 after) from a loaded book's name alone, or a label on that page of two books. The line's words before a dash are
//     the chip's words. Chips already on the page are not suggested; the page's existing entries count toward 4 and what does not
//     fit is listed as "did not fit", never saved. Each group has tick all / untick all.
// Save these = ONE multi-path update on workbooks/<id> (all or nothing): toc/sec/<key> and links/<page> only, each page's array
// rebuilt as step 3 does (every chip already there first, as it was). Undo = the exact before-values in memory, this visit only,
// ONE update back — refused if any of those paths changed since.
function bksFindText(items){ let t=""; (items||[]).forEach(it=>{ const x=String((it&&it.str)||""); if(/^[.,;:!?)]/.test(x)) t=t.replace(/ $/,"");   // pdf.js pieces: "F" + ".1" is F.1
    t+=x+((it&&it.hasEOL)?"\n":" "); }); return t.replace(/[ \t ]+/g," ").replace(/ *\n */g,"\n").trim(); }
// [{k, mid}]: mid = words before it on its line (a heading inside a sentence); a page number in front does not count.
function bksFindHeads(tx){
  const h=String(tx||"").replace(/[^\S\n]+/g," ").trim().slice(0,250), ks=[], re=/(^|[^A-Za-z0-9])[A-Za-z]/g; let m;   // a heading never runs over a line end
  while((m=re.exec(h))){ const i=m.index+m[1].length, e=h.indexOf("\n",i), k=bksSecKey(h.slice(i,e<0?h.length:e));
    if(!k||!BKS_KEY.test(k)) continue; const mid=/[A-Za-z]/.test(h.slice(h.lastIndexOf("\n",i-1)+1,i)), o=ks.find(x=>x.k===k);
    if(!o) ks.push({k:k,mid:mid}); else if(o.mid&&!mid) o.mid=false; }
  return ks;
}
// Distinctive: the label is on at most 3 pages of that book (a label printed on every page proves nothing).
function bksFindFew(T,id,code){ const c=bksFindFew.c||(bksFindFew.c={}), k=id+"|"+code; if(c[k]==null||c[k].T!==T[id]) c[k]={T:T[id],n:(T[id]||[]).filter(x=>bksFindHas(x,code)).length}; return c[k].n<=3; }
function bksFindHas(tx,code){ return !!tx&&new RegExp("(^|[^\\w.])"+code.replace(/\./g,"\\.")+"(?!\\d)").test(tx); }
// Words that name exactly one loaded book ("workbook", "readers" → "reader"), so a mention can be tied to it.
function bksFindNames(){
  const st=w=>w.length>4&&/s$/.test(w)?w.slice(0,-1):w, by={}, skip={the:1,and:1,for:1,with:1,book:1,books:1};
  Object.values(wbBooks||{}).forEach(b=>{ if(!b||!b.id) return; const seen={};
    String(b.name||"").toLowerCase().split(/[^a-z]+/).filter(w=>w.length>=3&&!skip[w]).map(st).forEach(w=>{ if(seen[w]) return; seen[w]=1; (by[w]=by[w]||[]).push(b.id); }); });
  const out={}; Object.keys(by).forEach(w=>{ if(by[w].length===1) out[w]=by[w][0]; }); return {map:out,st:st};
}
function bksFindRun(b,T){
  const id=b.id, P=T[id]||[], off=bksOff(b), rows=[], hits={}, order=[], subj=bksLessons(b).filter(r=>r.from==="subject").map(r=>r.k);
  P.forEach((tx,i)=>{ const fp=i+1, pr=fp-off; if(pr<1) return; const hs=bksFindHeads(tx); if(hs.length>=3) return;
    hs.forEach(x=>{ const c=hits[x.k]; if(!c){ hits[x.k]={fp:fp,pr:pr,mid:x.mid}; order.push(x.k); } else if(c.mid&&!x.mid) hits[x.k]={fp:fp,pr:pr,mid:false}; }); });
  order.forEach(k=>{
    const h=hits[k], was=bksSecPg(b,k); if(was===h.pr) return;
    const li=subj.indexOf(k), why=[], same=order.filter(x=>x!==k&&hits[x].fp===h.fp);
    if(h.mid) why.push("found inside a sentence");
    if(li<0) why.push("no Curriculum card for this book lists it");
    if(same.length) why.push(bksKeyLbl(same[0])+" was found on the same page");
    if(li>=0){ const bad=order.find(x=>{ const j=subj.indexOf(x); return x!==k&&j>=0&&((j<li&&hits[x].pr>h.pr)||(j>li&&hits[x].pr<h.pr)); }); if(bad) why.push("out of order with "+bksKeyLbl(bad)); }
    rows.push({k:"sec",key:k,fp:h.fp,pr:h.pr,was:was,mid:h.mid,sure:!was&&!why.length,why:why.join("; "),tick:!was&&!why.length,fit:true}); });
  rows.sort((x,y)=>x.fp-y.fp);
  const N=bksFindNames(), others=bksChipBooks(b), got={}, chips=[];
  P.forEach((tx,i)=>{
    const src=i+1, words=[], wr=/[A-Za-z][A-Za-z']*/g, have=bksChipRaw(b,src); let m;
    while((m=wr.exec(tx))){ const bid=N.map[N.st(m[0].toLowerCase().replace(/'.*$/,""))]; if(bid) words.push({s:m.index,e:m.index+m[0].length,id:bid}); }
    const re=/\bpages?\s+(\d{1,4})\b/gi;
    while((m=re.exec(tx))){
      const j=m.index, end=j+m[0].length, n=parseInt(m[1],10), before=tx.slice(tx.lastIndexOf("\n",j-1)+1,j);
      const tm=before.match(/^\s*(.+?)\s*[–—-]\s*$/), title=(tm&&tm[1].length<=80)?tm[1]:"";
      const cm=(title||before).match(/(?:^|[\s(])((?:[A-Z]|\d{1,3})\.\d{1,2})(?=[\s:,–—-]|$)/), code=cm?cm[1]:"";
      let best=null, bd=1e9;
      words.forEach(w=>{ const d=w.e<=j?j-w.e:w.s>=end?w.s-end:-1; if(d>=0&&d<(w.e<=j?200:60)+1&&d<bd){ bd=d; best=w.id; } });
      if(best===id) continue;   // this book's own page
      const named=(best&&others.some(x=>x.id===best))?best:null;
      // the two-sided match: the label on exactly page n of each other picked book, and on few pages of it (distinctive)
      const on=code?others.filter(x=>T[x.id]&&bksFindHas(T[x.id][n+bksOff(x)-1],code)):[], two=on.filter(x=>bksFindFew(T,x.id,code));
      let tb=null, why="";
      if(two.length===1&&on.length===1){ tb=two[0].id; if(named&&named!==tb) why="a word near it names another book"; }
      else if(on.length>1){ tb=on.some(x=>x.id===named)?named:null; why="its number is on that page of two books"; }
      else if(on.length===1){ tb=on[0].id; why="its number is on many pages of that book"; if(named&&named!==tb) tb=null; }
      else if(named){ tb=named; why=T[named]?"only the book’s name":"only the book’s name (pick its PDF to check)"; }
      if(!tb) continue;
      const tbk=(wbBooks||{})[tb], fp=n+bksOff(tbk); if(!(fp>=1&&fp<=(parseInt(tbk.pages,10)||1))) continue;
      if((have||[]).some(x=>x&&x.b===tb&&parseInt(x.p,10)===fp)) continue;   // already on the page
      const key=src+"|"+tb+"|"+fp, sure=!why;
      if(got[key]){ const r=got[key]; if(sure&&!r.sure){ r.sure=true; r.why=""; } if(!r.title&&title){ r.title=title; r.code=code; } continue; }
      chips.push(got[key]={k:"chip",src:src,b:tb,p:fp,n:n,title:title,code:code,sure:sure,why:why});
    }
  });
  const cap={};
  chips.forEach(r=>{ r.t=r.title?bksName(r.title):(bksChipLbl((wbBooks||{})[r.b],r.p)||bksName(((wbBooks||{})[r.b].name||"Book")+" p. "+r.n)); if(!r.t) r.t="p. "+r.n; });
  chips.filter(r=>r.sure).concat(chips.filter(r=>!r.sure)).forEach(r=>{ const a=bksChipRaw(b,r.src);
    if(cap[r.src]==null) cap[r.src]=a===null?0:Math.max(0,BKS_CHIPS-a.length);
    r.fit=cap[r.src]>0; if(r.fit) cap[r.src]--; r.tick=r.sure&&r.fit; });
  return rows.concat(chips);
}
function bksFindOpen(){ const s=_bksS; if(!s||!momHere()) return; if(!s.find) s.find={st:"pick",texts:{},ms:{},rows:[],undo:null,stop:false,prog:null}; bksRender(); }
function bksFindStop(){ const F=_bksS&&_bksS.find; if(F&&F.st==="reading") F.stop=true; }
function bksFindProg(){ const F=_bksS&&_bksS.find, e=document.getElementById("bks-find-prog"); if(F&&F.prog&&e) e.textContent="Reading "+F.prog.name+": page "+F.prog.n+" of "+F.prog.of+"…"; }
// The file input calls this (forId = another book, to confirm chips). Read page by page; Stop is honoured between pages.
async function bksFindFile(f,forId){
  const s=_bksS, F=s&&s.find; if(!F||!f||F.st==="reading"||!momHere()) return;
  const bk=(wbBooks||{})[forId||s.id]; if(!bk||!bksBook()) return;
  const back=F.st, quit=msg=>{ F.st=back; F.prog=null; bksSay(msg); };
  F.st="reading"; F.stop=false; F.prog={name:bk.name||"Book",n:0,of:parseInt(bk.pages,10)||0}; bksSay("");
  let lib=null; try{ lib=typeof nbLoadPdfJs==="function"?await nbLoadPdfJs():null; }catch(e){}
  if(_bksS!==s) return;
  if(!lib){ quit("The PDF reader didn’t load (offline?) — nothing was read."); return; }
  const t0=Date.now(); let doc=null;
  try{
    doc=await lib.getDocument({data:await f.arrayBuffer()}).promise; if(_bksS!==s) return;
    const want=parseInt(bk.pages,10)||0;
    if(doc.numPages!==want){ quit("This PDF has "+doc.numPages+" pages, but "+(bk.name||"this book")+" has "+want+". Pick the PDF the book was made from."); return; }
    const out=[];
    for(let n=1;n<=doc.numPages;n++){
      if(_bksS!==s) return;
      if(F.stop){ quit("Stopped — nothing was kept from that PDF."); return; }
      const pg=await doc.getPage(n), tc=await pg.getTextContent(); out.push(bksFindText(tc.items)); try{ pg.cleanup(); }catch(e){}
      F.prog.n=n; bksFindProg();
    }
    if(out.filter(x=>x.replace(/\s/g,"").length>=20).length*2<out.length){ quit("This PDF is pictures, not words — there are no words on most pages to read."); return; }
    F.texts[bk.id]=out; F.ms[bk.id]=Date.now()-t0; F.prog=null;
    const b=bksBook(); F.rows=b&&F.texts[b.id]?bksFindRun(b,F.texts):[]; F.st=F.texts[s.id]?"done":"pick";
    bksSay("Read "+out.length+" pages of "+(bk.name||"the book")+" in "+Math.max(1,Math.round(F.ms[bk.id]/1000))+" s.",true);
  }catch(e){ if(_bksS===s) quit("Couldn’t read that PDF — "+((e&&e.message)||"it didn’t open")+"."); }
  finally{ if(doc) try{ doc.destroy(); }catch(e){} }
}
// The result groups: ss/sn lesson starts sure / not sure, sc changes, cs/cn chips sure / not sure, nf did not fit.
function bksFindGrp(r){ return !r.fit?"nf":r.k==="sec"?(r.was?"sc":r.sure?"ss":"sn"):(r.sure?"cs":"cn"); }
// Tick all / untick all in one group: changes ticks only, saves nothing.
function bksFindTickAll(g,on){ const F=_bksS&&_bksS.find; if(!F||!momHere()||g==="nf") return; F.rows.forEach(r=>{ if(r.fit&&!r.saved&&bksFindGrp(r)===g) r.tick=!!on; }); bksRender(); }
function bksFindTick(i,on){ const F=_bksS&&_bksS.find, r=F&&F.rows[i]; if(r&&r.fit&&!r.saved&&momHere()) r.tick=!!on; }
function bksFindLook(i){ const F=_bksS&&_bksS.find, r=F&&F.rows[i]; if(!r) return; if(r.k==="sec") bksPickOpen("look",r.fp); else bksPickOpen("look",r.p,r.b); }
// The one multi-path write (Save and Undo). Paths are checked exactly as steps 2 and 3 check them.
function bksUpd(map){
  const s=_bksS, ks=Object.keys(map||{}); if(!s||!momHere()||!ks.length||!ks.every(k=>/^(toc\/sec\/[a-z0-9_]{1,40}|links\/[1-9]\d{0,4})$/.test(k))) return Promise.resolve(false);
  if(!bksCan()){ bksSay(db?"🧪 Dry run — nothing was saved.":"Not connected to the database — nothing was saved."); return Promise.resolve(false); }
  return db.ref("workbooks/"+s.id).update(map).then(()=>true,e=>{ bksSay("Didn’t save — "+((e&&e.message)||"the database said no")+". Try again."); return false; });
}
function bksFindNow(b,k){ if(/^toc\/sec\//.test(k)){ const v=(((b&&b.toc)||{}).sec||{})[k.slice(8)]; return v==null?null:v; } const v=((b&&b.links)||{})[k.slice(6)]; return v==null?null:v; }
function bksFindSave(){
  const s=_bksS, b=bksBook(), F=s&&s.find; if(!F||F.st!=="done"||!b||!momHere()) return;
  const map={}, before={}, pages={}, use=F.rows.filter(r=>r.tick&&r.fit&&!r.saved); let nS=0, nC=0, late=0;
  use.forEach(r=>{ if(r.k!=="sec") return; const k="toc/sec/"+r.key; if(!BKS_KEY.test(r.key)||bksSecPg(b,r.key)===r.pr) return; map[k]=r.pr; before[k]=bksFindNow(b,k); nS++; });
  use.forEach(r=>{ if(r.k!=="chip") return; const a=pages[r.src]||(pages[r.src]=bksChipRaw(b,r.src)); if(a===null){ late++; return; }
    if(!pages["_"+r.src]){ pages["_"+r.src]=1; pages[r.src]=a.map(x=>JSON.parse(JSON.stringify(x))); }
    const arr=pages[r.src]; if(arr.some(x=>x&&x.b===r.b&&parseInt(x.p,10)===r.p)) return;
    if(arr.length>=BKS_CHIPS){ late++; return; }
    arr.push({b:r.b,p:r.p,t:r.t}); const k="links/"+r.src; map[k]=arr; before[k]=JSON.parse(JSON.stringify(bksFindNow(b,k))); nC++; });
  if(!Object.keys(map).length){ bksSay("Nothing ticked to save."); return; }
  bksUpd(map).then(ok=>{ if(!ok||_bksS!==s) return;
    F.undo={before:before,after:JSON.parse(JSON.stringify(map))}; use.forEach(r=>{ r.saved=true; });
    bksSay("✓ Saved "+nS+" lesson start"+(nS===1?"":"s")+" and "+nC+" chip"+(nC===1?"":"s")+"."+(late?" "+late+" did not fit (4 a page) and were not saved.":""),true); });
}
function bksFindUndo(){
  const s=_bksS, b=bksBook(), F=s&&s.find, U=F&&F.undo; if(!U||!b||!momHere()) return;
  if(Object.keys(U.after).some(k=>JSON.stringify(bksFindNow(b,k))!==JSON.stringify(U.after[k]))){ bksSay("The book changed since that save (another device?) — Undo would undo that too, so nothing was undone."); return; }
  bksUpd(U.before).then(ok=>{ if(!ok||_bksS!==s) return; F.undo=null; F.rows.forEach(r=>{ r.saved=false; }); bksSay("↩ Undone — the book is as it was before that save.",true); });
}
function bksFindHTML(b){
  const s=_bksS, F=s&&s.find, bt=(l,fn,on)=>'<button onclick="'+fn+'" style="'+bksBtnCss(on)+'">'+l+'</button>', muted='font-size:13px;color:#475569;line-height:1.45';
  const fin=fn=>'<input type="file" accept="application/pdf,.pdf" onchange="'+fn+'" style="font-size:13px;max-width:100%">';
  if(!F) return '<div style="'+muted+'">Reads this book’s PDF and suggests lesson starts and side chips for you to tick.</div><div style="margin-top:8px">'+bt("🔎 Find them for me","bksFindOpen()")+'</div>';
  if(F.st==="reading") return '<div id="bks-find-prog" style="'+muted+'">Reading '+esc(F.prog.name)+': page '+F.prog.n+' of '+F.prog.of+'…</div><div style="margin-top:8px">'+bt("Stop","bksFindStop()")+'</div>';
  const keep='<div style="'+muted+'">Nothing is uploaded or kept: the words are read on this device and forgotten when you close this sheet.</div>';
  if(F.st==="pick") return '<div style="'+muted+';margin-bottom:6px">Pick this book’s PDF — the same file it was made from ('+(parseInt(b.pages,10)||0)+' pages).</div>'+fin("bksFindFile(this.files&&this.files[0])")+keep;
  const R=F.rows, row=(r,i)=>{ const tb=r.k==="chip"?(wbBooks||{})[r.b]:null;
    const why=(!r.sure&&r.fit&&r.why)?' <span style="color:#b45309">· not sure: '+esc(r.why)+'</span>':"";
    const what=r.k==="sec"?esc(bksKeyLbl(r.key))+(r.was?" — starts on p. "+r.was+" now → p. "+r.pr:" starts on p. "+r.pr)+why
      :'<b>p. '+bksPr(b,r.src)+'</b> → '+esc((tb&&tb.name)||"Book")+' p. '+bksPr(tb,r.p)+' <span style="color:#475569">“'+esc(r.t)+'”</span>'+why;
    return '<div style="display:flex;align-items:center;gap:8px;padding:5px 10px;border-bottom:1px solid #f1f5f9;font-size:13px">'+
      (r.saved?'<span style="color:#047857;font-weight:800">✓</span>':r.fit?'<input type="checkbox" onchange="bksFindTick('+i+',this.checked)"'+(r.tick?" checked":"")+'>':'<span style="color:#b45309;font-weight:700">did not fit</span>')+
      '<span style="flex:1;min-width:0">'+what+'</span><button onclick="bksFindLook('+i+')" style="'+bksBtnCss()+';padding:3px 8px;font-size:12px">Look</button></div>'; };
  const sb=(l,fn)=>'<button onclick="'+fn+'" style="'+bksBtnCss()+';padding:2px 8px;font-size:11px">'+l+'</button>';
  const grp=(title,g)=>{ const ix=R.map((r,i)=>i).filter(i=>bksFindGrp(R[i])===g); return ix.length?'<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;font-weight:800;color:#334155;margin:10px 0 4px"><span style="flex:1">'+title+' ('+ix.length+')</span>'+
    (g!=="nf"?sb("Tick all","bksFindTickAll('"+g+"',true)")+sb("Untick all","bksFindTickAll('"+g+"',false)"):"")+'</div><div style="border:1px solid #e2e8f0;border-radius:10px;max-height:40vh;overflow:auto">'+ix.map(i=>row(R[i],i)).join("")+'</div>':""; };
  const n=g=>R.filter(r=>bksFindGrp(r)===g).length, ns=n("ss")+n("sn"), nc=n("sc"), nsu=n("cs"), nn=n("cn"), nf=n("nf");
  let h='<div style="font-size:13px;font-weight:800;color:#0f172a">Found '+ns+' lesson start'+(ns===1?"":"s")+' ('+n("ss")+' sure), '+nc+' change'+(nc===1?"":"s")+', '+nsu+' sure chip'+(nsu===1?"":"s")+', '+nn+' not sure'+(nf?', '+nf+' did not fit':'')+'.</div>'+
    '<div style="'+muted+'">Nothing is saved until you tap Save these. Not-sure ones and changes start unticked.</div>'+
    grp("Lesson starts — sure","ss")+grp("Lesson starts — not sure","sn")+grp("Changes to a start already set","sc")+grp("Side chips — sure","cs")+
    grp("Side chips — not sure","cn")+grp("Did not fit (4 a page)","nf");
  const more=bksChipBooks(b).filter(x=>!F.texts[x.id]&&/^[\w-]{1,64}$/.test(x.id));
  if(more.length) h+='<div style="'+muted+';margin-top:10px">To make chips surer, you can also pick the PDF of:</div>'+more.map(x=>'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px;font-size:13px"><b>'+esc(x.name||"Book")+'</b>'+fin("bksFindFile(this.files&&this.files[0],'"+x.id+"')")+'</div>').join("");
  h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">'+bt("Save these","bksFindSave()",true)+(F.undo?bt("↩ Undo that save","bksFindUndo()"):"")+'</div>'+
    (F.undo?'<div style="'+muted+';margin-top:4px">Undo is gone once you close this sheet.</div>':"")+keep;
  return h;
}
// BOOKSET_END
// ── end of bookset.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_bookset=true;
