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
// writes nothing by itself, and ✕ returns to the sheet. Not here (later steps): lesson starts, chips, PDF reading, a check, an export.
let _bksS=null;   // the open sheet: {id, draft, msg, good, ask, pick}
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
function bksSay(msg,good){ if(!_bksS) return; _bksS.msg=msg||""; _bksS.good=!!good; bksRender(); }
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
  _bksS={id:id,draft:null,msg:"",good:false,ask:null,pick:null};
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
      (bksHasOff(b)?"Page "+(bksOff(b)+1)+" of the file is printed page 1.":"Not set yet.")+'</span>'+opt(false,"Find page 1","bksPickOpen()")+'</div>';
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
  return "";
}
function bksAskNo(){ if(!_bksS) return; _bksS.ask=null; bksSay("Nothing changed."); }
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
function bksPickOpen(){
  const s=_bksS, b=bksBook(); if(!s||!b||!momHere()) return;
  const last=Math.max(1,parseInt(b.pages,10)||1);
  s.ask=null; s.pick={page:Math.min(last,bksHasOff(b)?bksOff(b)+1:1)};
  let ov=document.getElementById("bks-pick"); if(ov) ov.remove();
  ov=document.createElement("div"); ov.id="bks-pick";
  ov.style.cssText="position:fixed;inset:0;z-index:10060;background:#f8fafc;display:flex;flex-direction:column;font-family:'DM Sans',sans-serif";
  ov.innerHTML='<div id="bks-pick-bar" style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff;border-bottom:1px solid #e2e8f0;flex:none;flex-wrap:wrap"></div>'+
    '<div style="flex:1;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:10px;-webkit-overflow-scrolling:touch"><div id="bks-pick-pg" style="line-height:0;box-shadow:0 2px 14px rgba(0,0,0,.18);border-radius:4px;overflow:hidden;background:#fff;max-width:900px"></div></div>';
  document.body.appendChild(ov); bksPickRender();
}
function bksPickRender(){
  const s=_bksS, b=bksBook(), bar=document.getElementById("bks-pick-bar"), pg=document.getElementById("bks-pick-pg");
  if(!s||!s.pick||!b||!bar||!pg) return;
  const n=s.pick.page, last=Math.max(1,parseInt(b.pages,10)||1), url=(b.imgs||{})[n];
  const btn=(l,fn,on)=>'<button onclick="'+fn+'" style="'+bksBtnCss(on)+'">'+l+'</button>';
  bar.innerHTML=btn("✕","bksPickClose()")+'<span style="font-weight:800;font-size:13px;color:#0f172a">Turn to the page that says 1</span><span style="flex:1"></span>'+
    btn("◀","bksPickGo(-1)")+'<span style="font-size:12px;font-weight:700;color:#475569;min-width:84px;text-align:center">file page '+n+' / '+last+'</span>'+btn("▶","bksPickGo(1)")+
    btn("This is page 1","bksPickThis()",true);
  pg.innerHTML=url?'<img src="'+esc(url)+'" alt="" style="display:block;max-width:100%;height:auto;user-select:none;-webkit-user-select:none">'
    :'<div style="line-height:1.4;padding:60px 40px;font-size:13px;color:#94a3b8">This page isn’t loaded.</div>';
}
function bksPickGo(d){
  const s=_bksS, b=bksBook(); if(!s||!s.pick||!b) return;
  const n=s.pick.page+d, last=Math.max(1,parseInt(b.pages,10)||1); if(n<1||n>last) return;
  s.pick.page=n; bksPickRender();
}
function bksPickClose(){ const e=document.getElementById("bks-pick"); if(e) e.remove(); if(_bksS){ _bksS.pick=null; bksRender(); } }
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
// BOOKSET_END
// ── end of bookset.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_bookset=true;
