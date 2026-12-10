/*
 * KKLOOK — seven looks for the General Console, one picked on each tablet (Andrew's asks 2026-12-10: "could we make all of these
 * looks interchangeable and be able to adjust the screen to whichever view?" — he chose "Each tablet picks its own look" — and
 * "also keep the one we have too so 7 looks").
 *
 * Proved here — the KKLOOK script block is run by itself on a small stand-in page (a body with classes, #kkl-top, #sl-grid, the
 * device's own storage), so no family data is involved:
 *   1. The blocks are marked; the style block is console-only, every look rule needs the look's class, and nothing in it is slow.
 *   2. The script block writes nothing to the database — only this tablet's own "ha_kk_look".
 *   3. Classic is the start: no class, no stored value, the screen as it is today.
 *   4. A pick changes this tablet at once, is remembered, and can be put back to Classic.
 *   5. The look is on only while the All grid or a person's list page is up — not on Kids' Corner, Points or Store, not off the console.
 *   6. The box lists the seven looks, marks the one in use, and a tap on one is kkLookSet.
 *   7. Playroom's columns: each square takes its person's colour from the name at the top of the column.
 *   8. Off the General Console (and where there is no watcher) nothing is added to the page.
 *   9. Taken out by its fixture, the tree is the app before, byte for byte where git can say.
 * run: node test_kk_look.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm"), cp=require("child_process");
const SRC=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const LOOKS=["midnight","planner","slate","sunny","playroom","stars"];

console.log("the blocks");
const CA=SRC.indexOf("/* KKLOOK_START"), CB=SRC.indexOf("/* KKLOOK_END */"), JA=SRC.indexOf("// KKLOOK_START"), JB=SRC.indexOf("// KKLOOK_END");
ok("one KKLOOK style block and one KKLOOK script block",CA>0&&CB>CA&&JA>CB&&JB>JA&&count(SRC,"/* KKLOOK_START")===1&&count(SRC,"// KKLOOK_START")===1);
const rules=SRC.slice(CA,CB).split("\n").slice(1).filter(Boolean);
const sels=r=>r.split("{")[0].split(",");
ok("the style block comes after every other console rule (so a look can sit on top of them)",CA>SRC.indexOf("/* KKALLBIG_END */")&&CA>SRC.indexOf("/* KKLIST_END */")&&CA>SRC.indexOf("/* KKPRESS_END */"));
{ const bad=rules.filter(r=>!sels(r).every(s=>/^#kklook-(btn|sheet)$/.test(s)||/^body\.kioskr[. ]/.test(s)));
  ok("every rule is for the General Console only (body.kioskr …), bar the two that keep the button and the box hidden everywhere else",rules.length>60&&bad.length===0,bad);
  ok("those two only hide",rules.filter(r=>/^#kklook-/.test(r)).every(r=>/^#kklook-(btn|sheet)\{display:none\}$/.test(r))); }
{ const look=rules.filter(r=>!sels(r).every(s=>/#kklook-/.test(s)));
  const bad=look.filter(r=>!sels(r).every(s=>/^body\.kioskr\.(kklk|kklook-[a-z]+)[ ,{]/.test(s+" ")));
  ok("every look rule needs the look's own class on the body — with no class (Classic) not one of them applies",look.length>50&&bad.length===0,bad);
  const names={}; look.forEach(r=>sels(r).forEach(s=>{ const m=/^body\.kioskr\.kklook-([a-z]+)/.exec(s); if(m) names[m[1]]=1; }));
  ok("the six looks are styled, and no other name",Object.keys(names).sort().join()===LOOKS.slice().sort().join(),Object.keys(names));
  ok("each look sets its own colours, lettering and corners in one line",LOOKS.every(l=>rules.filter(r=>r.indexOf("body.kioskr.kklook-"+l+"{--lk-bg:")===0&&/--lk-ink:/.test(r)&&/--lk-head:/.test(r)&&/--lk-r:/.test(r)).length===1));
  const vars={}; (SRC.slice(CA,CB).match(/var\(--lk-[a-z]+\)/g)||[]).forEach(v=>vars[v.slice(4,-1)]=1);
  const miss=[]; LOOKS.forEach(l=>{ const line=rules.filter(r=>r.indexOf("body.kioskr.kklook-"+l+"{")===0)[0]||""; Object.keys(vars).forEach(v=>{ if(line.indexOf(v+":")<0) miss.push(l+" "+v); }); });
  ok("every colour a shared rule asks for is given by every look",Object.keys(vars).length>15&&miss.length===0,miss); }
ok("nothing slow for a cheap tablet: no animation, transition, shadow, filter or gradient",!/animation|transition|box-shadow|filter|gradient/.test(rules.join("\n")));
{ const fonts={}; (rules.join("\n").match(/'[A-Za-z ]+',(?:serif|sans-serif)/g)||[]).forEach(f=>fonts[f.split("'")[1]]=1);
  const head=SRC.slice(0,SRC.indexOf("</head>"));
  ok("only lettering the app already loads (no new font to fetch)",Object.keys(fonts).length>=3&&Object.keys(fonts).every(f=>head.indexOf("family="+f.replace(/ /g,"+"))>0||head.indexOf("&family="+f.replace(/ /g,"+"))>0),Object.keys(fonts)); }
ok("the Look button shows on the All screen only",rules.filter(r=>/#kklook-btn/.test(r)&&!/^#kklook-btn\{display:none\}$/.test(r)).every(r=>/^body\.kioskr\.kkq-all #kklook-btn\{/.test(r)));
ok("the box is not a scrolling box (nothing to jump back to the top)",!/overflow(-y)?:(auto|scroll)/.test(rules.join("\n")));

const block=SRC.slice(JA,JB), code=block.replace(/\/\/[^\n]*/g,"");
ok("the script block follows KKLANE",SRC.indexOf("// KKLANE_END\n// KKLOOK_START")>0);
ok("it writes nothing to the database, and repeats nothing on a timer",!/\bdb\b|firebase|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setInterval/.test(code));
ok("the only thing it keeps is this tablet's own ha_kk_look",(code.match(/HA_LS\.\w+\("([^"]+)"/g)||[]).every(m=>/"ha_kk_look"$/.test(m))&&/HA_LS\.setItem\("ha_kk_look",v\)/.test(code)&&!/localStorage/.test(code));
ok("it draws none of the console's screens and ticks nothing",!/renderAll|renderSkylight|renderKioskKids|kkSel\(|toggle[A-Z]\w*\(/.test(code));
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);

// ── the block by itself, on a stand-in page ──
function world(o){
  o=o||{};
  const mkCls=()=>{ const s={}; return {s,add(c){ s[c]=1; },remove(c){ delete s[c]; },contains(c){ return !!s[c]; },toggle(c,v){ if(v===undefined) v=!s[c]; if(v) s[c]=1; else delete s[c]; return !!v; },list(){ return Object.keys(s).sort().join(" "); }}; };
  const store={}, els={}, added=[], watched=[];
  const cell=col=>({style:{color:col||""}});
  const head={children:[cell(""),cell("rgb(1, 2, 3)"),cell("rgb(4, 5, 6)")]};
  const rows=[{children:[cell(""),cell(""),cell("")]},{children:[cell(""),cell(""),cell("rgb(9, 9, 9)")]}];
  els["kkl-top"]={innerHTML:""};
  els["sl-grid"]={querySelector:q=>q===".sl-header"?head:null,querySelectorAll:q=>q===".sl-row"?rows:[]};
  const body={classList:mkCls(),appendChild(e){ added.push(e); if(e.id) els[e.id]=e; }};
  const sandbox={
    document:{body,getElementById:id=>els[id]||null,createElement:t=>({tag:t,id:"",className:"",innerHTML:"",textContent:""})},
    HA_LS:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{ store[k]=String(v); },removeItem:k=>{ delete store[k]; }},
    _kioskR:()=>o.console!==false, kkTouch:()=>{ sandbox.touched=(sandbox.touched||0)+1; },
    setTimeout:(f,ms)=>{ sandbox.timers.push(ms); return sandbox.timers.length; }, clearTimeout:()=>{}, timers:[], console
  };
  if(o.watcher!==false) sandbox.MutationObserver=function(cb){ this.observe=(el,opt)=>watched.push([el,opt,cb]); };
  if(o.stored!==undefined) store.ha_kk_look=o.stored;
  if(o.console!==false) body.classList.add("kioskr");
  vm.createContext(sandbox);
  vm.runInContext(block+"\n;this.__f={kkLookGet,kkLookSet,kkLookWant,kkLookApply,kkLookLanes,kkLookSheetHTML,kkLookOpen,kkLookClose,kkLookBoot,KKLOOKS};",sandbox);
  return {f:sandbox.__f,body,els,store,added,watched,head,rows,sandbox};
}
const lookCls=W=>W.body.classList.list().split(" ").filter(c=>/^kkl(k|ook-)/.test(c)).join(" ");

console.log("Classic is the start");
{ const W=world(); W.body.classList.add("kkq-all"); W.f.kkLookApply();
  ok("seven looks, Classic first",W.f.KKLOOKS.length===7&&W.f.KKLOOKS[0][0]===""&&W.f.KKLOOKS[0][1]==="Classic"&&W.f.KKLOOKS.slice(1).map(l=>l[0]).join()===LOOKS.join());
  ok("a tablet nobody has touched: Classic, no class on the body, nothing stored",W.f.kkLookGet()===""&&lookCls(W)===""&&Object.keys(W.store).length===0); }

console.log("a pick");
{ const W=world(); W.body.classList.add("kkq-all");
  W.f.kkLookSet("midnight");
  ok("a pick changes this tablet at once",lookCls(W)==="kklk kklook-midnight",lookCls(W));
  ok("and is remembered on this tablet only (ha_kk_look)",JSON.stringify(W.store)==='{"ha_kk_look":"midnight"}',W.store);
  ok("the tap counts as a touch for the console's idle return",W.sandbox.touched===1);
  W.f.kkLookSet("stars");
  ok("another pick swaps it — never two looks at once",lookCls(W)==="kklk kklook-stars",lookCls(W));
  W.f.kkLookSet("nope"); W.f.kkLookSet("midnight\" onclick=\"x");
  ok("a name that is not a look is ignored",lookCls(W)==="kklk kklook-stars"&&W.store.ha_kk_look==="stars");
  W.f.kkLookSet("");
  ok("Classic puts it all back: no class, nothing stored",lookCls(W)===""&&Object.keys(W.store).length===0,[lookCls(W),W.store]);
  const W2=world({stored:"planner"}); W2.body.classList.add("kkq-all"); W2.f.kkLookApply();
  ok("after a reload the tablet wears its pick",lookCls(W2)==="kklk kklook-planner",lookCls(W2));
  const W3=world({stored:"gone-look"}); W3.body.classList.add("kkq-all"); W3.f.kkLookApply();
  ok("a stored name that is no longer a look falls back to Classic",W3.f.kkLookGet()===""&&lookCls(W3)==="",lookCls(W3)); }

console.log("only on the console's own screens");
{ const W=world({stored:"slate"});
  W.f.kkLookApply();
  ok("Kids' Corner, Points, Store (not the All grid, no person's bar): no look",lookCls(W)==="",lookCls(W));
  W.els["kkl-top"].innerHTML='<div class="kkp-top"></div>'; W.f.kkLookApply();
  ok("a person's list page (the bar is up): the look is on",lookCls(W)==="kklk kklook-slate",lookCls(W));
  W.els["kkl-top"].innerHTML=""; W.f.kkLookApply();
  ok("leaving it takes the look off again",lookCls(W)==="",lookCls(W));
  W.body.classList.add("kkq-all"); W.f.kkLookApply();
  ok("the All grid: on",lookCls(W)==="kklk kklook-slate");
  const before=W.body.classList.list(); W.f.kkLookApply(); W.f.kkLookApply();
  ok("asked again with nothing changed, it changes nothing",W.body.classList.list()===before);
  const X=world({stored:"slate",console:false}); X.body.classList.add("kkq-all"); X.f.kkLookApply();
  ok("off the General Console (no body.kioskr): never",lookCls(X)==="",lookCls(X)); }

console.log("the box");
{ const W=world({stored:"sunny"}); W.body.classList.add("kkq-all");   // the block's own last line has already asked for the button and the box
  const h=W.f.kkLookSheetHTML();
  ok("seven buttons, each a kkLookSet tap with its own name",count(h,'<button class="kklook-opt')===7&&["",...LOOKS].every(l=>count(h,"onclick=\"kkLookSet('"+l+"')\"")===1),h);
  ok("the names, as he knows them",["Classic","Midnight","Planner","Slate","Sunny","Playroom","Sticker chart"].every(n=>h.indexOf(">"+n)>0||h.indexOf("</span>"+n)>0),h);
  ok("the one in use is marked, and only that one",count(h,'class="kklook-opt on"')===1&&/class="kklook-opt on" onclick="kkLookSet\('sunny'\)"/.test(h)&&count(h,"\u2713")===1);
  ok("it says the change is this tablet's only",/This changes this tablet only\./.test(h));
  ok("on the console the button and the box are added once",W.added.length===2&&W.added[0].id==="kklook-btn"&&W.added[1].id==="kklook-sheet"&&/Look/.test(W.added[0].textContent));
  W.f.kkLookBoot(); ok("…and not twice",W.added.length===2);
  ok("the watcher looks at the body's classes, the person's bar and the grid",W.watched.length===3&&W.watched[0][0]===W.body&&W.watched[0][1].attributeFilter.join()==="class"&&W.watched[1][0]===W.els["kkl-top"]&&W.watched[2][0]===W.els["sl-grid"]);
  W.watched[0][2]();
  ok("the watcher's first word puts the tablet's pick on",lookCls(W)==="kklk kklook-sunny",lookCls(W));
  W.added[0].onclick();
  const sh=W.els["kklook-sheet"];
  ok("the button opens the box",sh.className==="on"&&count(sh.innerHTML,"kklook-opt")>=7);
  ok("the box closes itself after a minute (one timer, never a repeating one)",W.sandbox.timers.join()==="60000");
  W.f.kkLookSet("playroom");
  ok("a pick closes the box",sh.className===""&&sh.innerHTML===""&&lookCls(W)==="kklk kklook-playroom");
  W.added[0].onclick(); W.body.classList.remove("kkq-all"); W.watched[0][2]();
  ok("the screen leaving All (the idle return, a name) closes the box too",sh.className===""&&sh.innerHTML===""); }

console.log("Playroom's columns");
{ const W=world({stored:"playroom"}); W.body.classList.add("kkq-all"); W.f.kkLookApply();
  ok("each square takes its person's colour from the name at the top of its column",W.rows.every(r=>r.children[1].style.color==="rgb(1, 2, 3)"&&r.children[2].style.color==="rgb(4, 5, 6)"),W.rows.map(r=>r.children.map(c=>c.style.color)));
  ok("the list's name (the first square) is left alone",W.rows.every(r=>r.children[0].style.color===""));
  const W2=world({stored:"midnight"}); W2.body.classList.add("kkq-all"); W2.f.kkLookApply();
  ok("no other look touches the squares",W2.rows[0].children[1].style.color===""&&W2.rows[1].children[2].style.color==="rgb(9, 9, 9)"); }

console.log("everywhere else");
{ const X=world({console:false}); X.f.kkLookBoot();
  ok("off the General Console nothing is added to the page and nothing is watched",X.added.length===0&&X.watched.length===0);
  const Y=world({watcher:false}); Y.f.kkLookBoot();
  ok("where there is no watcher (a test page, a very old browser) nothing is added either — the console stays Classic",Y.added.length===0&&lookCls(Y)===""); }

console.log("taken out");
{ const OUT=require(path.join(__dirname,"test_fixtures","kk_look_out.js")).out(SRC);
  ok("the fixture takes KKLOOK out whole",OUT.indexOf("KKLOOK")<0&&OUT.indexOf("kklook")<0&&OUT.indexOf("kkLook")<0&&OUT.length<SRC.length);
  ok("a tree without it comes back as it is",require(path.join(__dirname,"test_fixtures","kk_look_out.js")).out(OUT)===OUT);
  ok("what is left differs from this tree only by the two blocks",SRC.length-OUT.length===(CB-CA+"/* KKLOOK_END */\n".length)+(JB-JA+"// KKLOOK_END\n".length)); }

console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
