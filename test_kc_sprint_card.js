/*
 * 🏃 KCSPRINTCARD — a Sprint or Re-check card opened in Kids' Corner for a kid with no Phonics Sprint (her "do all of those"
 * 2026-12-02, from the Kids' Corner link walk).
 *
 * The gap: inside a Corner card (KC_CARD, the view pinned, drawn bare) the "Phonics Sprint Complete … not configured" screen ended
 * at "Go to Mastery →" (mastSetView('drill')), which does nothing there — the page re-draws the same card. Any kid who is not one of
 * the four tracked ids has no Phonics Sprint, so a new family's Sprint card was a dead end on all three Corner views (the Kids'
 * Corner tab, the Kids' Corner link, the General tablet). The Schedule tab's Mastery page offers that kid "🗂️ From drill items".
 *
 * What is proved here — the WHOLE app runs in the vm sandbox of test_demo_week.js on the made-up demo family, one device per link:
 *   1. The change is one marked block inside buildSprintHtml, just before the phonogram gate; taken out, the file is the app
 *      before (origin/main, while the block is not merged there yet). It writes nothing and names no family.
 *   2. On each Corner view: a kid with no drill items, and a kid whose items have not cleared the sprint gate, get the same message
 *      with no mastSetView('drill') button — 📆 Back to Today instead, the Corner's own Today call, landing on the same page that
 *      button gives. Before (the block taken out): Go to Mastery →, and the tap left the card where it was.
 *   3. On each Corner view: a kid with drill items past the gate gets their own "From drill items" sprint in the card, and
 *      ✨ Generate draws the A & B sheets.
 *   4. Nothing is written by opening a card; ?dryrun=1 writes nothing even on 📈 Log result.
 *   5. The Schedule tab's Mastery ▸ Sprint page is what it was (same page, character for character), and its Go to Mastery →
 *      still works.
 *   6. The four tracked kids see the same Sprint page as before, in a Corner card or on the Mastery page.
 *   7. A drill-items sprint saved from the Corner card writes the same entry to the same path as one saved from the Mastery page.
 * No kid or family names: the fixture is synthetic.   run: node test_kc_sprint_card.js
 */
"use strict";
process.env.TZ="America/New_York";
const fs=require("fs"), path=require("path"), os=require("os"), cp=require("child_process");
const S=require(path.join(__dirname,"test_fixtures","demo_week_sandbox.js"));
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,"test_fixtures","living_demo_family.json"),"utf8"));
const INDEX=path.join(__dirname,"index.html");
const SRC=fs.readFileSync(INDEX,"utf8");

let pass=0, fail=0;
function ok(n,c,x){ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+(typeof x==="string"?x:JSON.stringify(x)).slice(0,900)+")":"")); } }
const count=(s,x)=>s.split(x).length-1;
const hm=(iso,h,m)=>{ const d=new Date(iso+"T12:00:00"); d.setHours(h,m,0,0); return d.getTime(); };
const firstDiff=(a,b)=>{ let i=0; while(i<a.length&&i<b.length&&a[i]===b[i]) i++; return "at "+i+": …"+a.slice(Math.max(0,i-80),i+120)+"…  vs  …"+b.slice(Math.max(0,i-80),i+120)+"…"; };

// ── 1. the change, and the same file with it taken out ──
console.log("the change in the source");
const B0=SRC.indexOf("  // KCSPRINTCARD_START"), B1=SRC.indexOf("  // KCSPRINTCARD_END");
const BLOCK=(B0>=0&&B1>B0)?SRC.slice(B0,B1+"  // KCSPRINTCARD_END\n".length):"";
ok("one KCSPRINTCARD block",count(SRC,"// KCSPRINTCARD_START")===1&&count(SRC,"// KCSPRINTCARD_END")===1&&BLOCK.length>0);
const BOOK_LINE='  if(sprintSource==="book") return h+buildSprintBookHtml(color);   // \u{1F522} works for every kid — before the phonogram gate\n\n';
const GATE_LINE='  if(!isActive){\n';
const F0=SRC.indexOf("function buildSprintHtml(){"), F1=SRC.indexOf("\n}\n",F0);
ok("it sits inside buildSprintHtml, after the other sources, just before the phonogram gate",B0>F0&&B1<F1&&count(SRC,BOOK_LINE+BLOCK+GATE_LINE)===1);
const code=BLOCK.replace(/\/\/[^\n]*/g,"");
ok("it runs only for a kid with no Phonics Sprint, inside a Corner card",/^\s*if\(!isActive&&typeof mastBare!=="undefined"&&mastBare\)\{/.test(code));
ok("no write, no storage, no timer, no paint in it",!/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setTimeout|setInterval|renderAll|_mastRe/.test(code));
ok("no mastSetView in it — its button is the Corner's own Today call",code.indexOf("mastSetView")<0&&count(code,"kcCalSet('today','${k}')")===1&&count(code,"\u{1F4C6} Back to Today")===1);
{ const T=SRC.slice(SRC.indexOf("function kcCalToggleHTML("),SRC.indexOf("function kcListsHTML("));
  ok("…the same call the Corner's 📆 Today button makes (kcCalToggleHTML)",count(T,"const b=(v,lbl)=>'<button onclick=\"kcCalSet(\\''+v+'\\',\\''+k+'\\')\"")===1&&count(T,"b('today','\\u{1F4C6} Today')")===1); }
ok("the route is the Mastery page's own drill source (sprintSource \"drill\", all decks), drawn by buildSprintHtml itself",
  /sprintDeck="__all__"; sprintDeckScope=null;[^]*if\(sprintSource==="phonogram"&&n>0\)\{ sprintSource="drill"; return buildSprintHtml\(\); \}\s*sprintDeck=dk; sprintDeckScope=ds;/.test(code)
  &&count(SRC,'  if(sprintSource==="drill") return h+buildSprintFromDrillHtml(color);\n')===1);
ok("the usable-items count is the one drill pool every sprint consumer uses (sprintDrillPool), over all decks",/n=sprintDrillPool\(k,it,mastDrillSettings\(\),masteryData\.history\)\.length;/.test(code)&&!/mastSprintPool|nsSprint/.test(code));
ok("the Mastery page's Go to Mastery → is still there, once, outside the block",count(SRC,"<button onclick=\"mastSetView('drill')\" style=\"margin-top:18px;")===1&&code.indexOf("Go to Mastery")<0);
ok("retrTracks, SPRINT_KID_ACTIVE, retrOpenSprint and sprintLogResult are not touched by it",!/retrTracks|SPRINT_KID_ACTIVE|retrOpenSprint|sprintLogResult|retrApply/.test(code));
const BASE=SRC.replace(BLOCK,"");
ok("taken out, nothing of it is left",BASE.indexOf("KCSPRINTCARD")<0&&count(BASE,BOOK_LINE+GATE_LINE)===1&&BASE!==SRC);
// Hub bundle 2026-12-02: this change ships in one merge with its two sisters (KCPICKSHELF, SKJOBSREADY, KCSPRINTCARD — her "do all
// of those"), so "the app before" takes each sister block out too, while origin/main doesn't hold it yet.
function hubSisters(b,main){
  [["  // KCSPRINTCARD_START","  // KCSPRINTCARD_END\n","// KCSPRINTCARD_START"],["    // SKJOBSREADY_START","    // SKJOBSREADY_END\n","// SKJOBSREADY_START"],["\n  // KCPICKSHELF_START","// KCPICKSHELF_END\n ","// KCPICKSHELF_START"]]
    .forEach(function(x){ if(main.indexOf(x[2])>=0) return; const i=b.indexOf(x[0]), j=b.indexOf(x[1]); if(i>=0&&j>i) b=b.slice(0,i)+b.slice(j+x[1].length); });
  return b; }
{ let main=null; try{ main=cp.execFileSync("git",["show","origin/main:index.html"],{cwd:__dirname,encoding:"utf8",maxBuffer:1<<28,stdio:["ignore","pipe","ignore"]}); }catch(e){ main=null; }
  if(main===null) console.log("  (origin/main not readable here — the tree-minus-the-feature check is skipped)");
  else if(main.indexOf("// KCSPRINTCARD_START")>=0) console.log("  (origin/main already holds the block — the tree-minus-the-feature check is for the branch before its merge)");
  else ok("this tree minus the block is origin/main's index.html, byte for byte",hubSisters(BASE,main)===main,{base:BASE.length,main:main.length}); }
{ const NAMES=/lincoln|ellis|lucy|julian|taylor|kenzie|makenzie|andrew|caleb|zuri|howe|dewalt|burris|sara\b/i;
  ok("no kid or family names in it",!NAMES.test(BLOCK+fs.readFileSync(__filename,"utf8").split("\n").filter(l=>l.indexOf("const NAMES=")<0).join("\n"))); }
ok("no \u{1F500} anywhere in index.html",SRC.indexOf("\u{1F500}")<0);
const BASE_PATH=path.join(os.tmpdir(),"kc_sprint_card_base_"+process.pid+".html");
fs.writeFileSync(BASE_PATH,BASE);
process.on("exit",()=>{ try{ fs.unlinkSync(BASE_PATH); }catch(e){} });

// ── a world: the demo family on Monday 2026-11-09 10:30; ONE device opened by a link ──
//   kid_a: 24 drill items past the sprint gate (Monthly, Sprint switch on)  → a drill-items sprint
//   kid_b: no drill items at all                                              → the message
//   kid_c: 6 drill items still in learning (nothing past the gate)            → the message
const LINKS={full:"",corner:"?kiosk=corner",tablet:"?kiosk=general",cornerDry:"?kiosk=corner&dryrun=1"};
const loc=q=>({search:q,hostname:"demo.local",pathname:"/demo/",protocol:"https:",href:"https://demo.local/demo/"+q,origin:"https://demo.local",hash:"",reload(){},assign(){},replace(){}});
function seed(d){
  const A=[], C=[];
  for(let i=0;i<24;i++) A.push({id:"fa"+i,prompt:"fact "+i,answer:"x",subject:"Facts",tier:"monthly",status:"active",sprintEnabled:true});
  for(let i=0;i<6;i++) C.push({id:"fc"+i,prompt:"word "+i,answer:"x",subject:"Words",tier:"daily",status:"introduction",sprintEnabled:true});
  d.mastery=Object.assign({},d.mastery,{kid_a:A,kid_c:C});
}
async function open(link,o){
  o=o||{};
  const clock=S.makeClock(hm("2026-11-08",0,0)+30000); clock.boot=clock.now;
  const sched=S.makeScheduler(clock);
  const d=JSON.parse(JSON.stringify(FX.db)); seed(d);
  const db=S.makeDb(d,clock,sched);
  const flush=async ms=>{ await sched.run(clock.now+(ms==null?30000:ms)); };
  const index=o.base?BASE_PATH:INDEX;
  const mk=(name,dev,q)=>{ let s=12345; const M=Object.create(Math); M.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff; };
    return S.bootDevice({name,dev,db,clock,sched,family:FX.family,indexPath:index,globals:{Math:M,location:loc(q)}}); };
  const A=mk("builder","dev_a",""); A.momOn(); await flush(500);
  A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",0,0)+30000; A.fn("dayRollCheck")(); await flush(90000);
  clock.now=hm("2026-11-09",10,30); await flush(2000);
  const D=mk(link,"dev_x",LINKS[link]);
  await flush(5000);
  if(link==="full") D.run('haMomOff(); showTab("kids");');
  const R={link,D,db,clock,sched,flush};
  R.paint=()=>D.run('__HARNESS_NO_RENDER=false; try{ renderAll(); }finally{ __HARNESS_NO_RENDER=true; }');
  R.settle=async()=>{ R.paint(); await flush(3000); R.paint(); };
  R.pick=async k=>{ D.run(link==="tablet"?'kkTouch(); kkSel("'+k+'")':'kcPick("'+k+'")'); D.run('kcCalSet("today","'+k+'")'); await R.settle(); };
  R.run=async expr=>{ D.run(expr); await R.settle(); };
  R.content=()=>D.run('document.getElementById("content").innerHTML');
  R.st=k=>JSON.parse(D.run('JSON.stringify({tab:tab,kcKid:kcKid,play:kcPlay?{mode:kcPlay.mode,view:kcPlay.view,who:kcPlay.who}:null,mode:kcCalGet("'+k+'"),view:mastView,src:sprintSource,deck:sprintDeck})'));
  R.writes=mark=>db.log.slice(mark).filter(w=>w.dev===D.id).map(w=>w.op+" "+w.path);
  return R;
}
const DEAD="onclick=\"mastSetView('drill')\"";
const backTap=k=>"kcCalSet('today','"+k+"')\" style=\"margin-top:18px;";
const MSG="Phonics Sprint not configured for this student.";
const DRILLSET="Sprint Set \u{2014} from drill items";

(async function(){
  // ── 2–4. the three Corner views, now and before ──
  for(const link of ["full","corner","tablet"]){
    const name={full:"the Kids' Corner tab (main app)",corner:"the Kids' Corner link",tablet:"the General tablet"}[link];
    console.log("a Sprint card in "+name);
    const N=await open(link), O=await open(link,{base:true});
    for(const k of ["kid_b","kid_c"]){
      const who=k==="kid_b"?"a kid with no drill items":"a kid whose drill items are still learning";
      for(const X of [N,O]){ await X.pick(k); }
      const mark=N.db.log.length, omark=O.db.log.length;
      for(const X of [N,O]){ X.D.run('sprintDeck="Words"; sprintDeckScope=null;'); await X.run('retrOpenSprint("'+k+'")'); }
      const hn=N.content(), ho=O.content(), sn=N.st(k), so=O.st(k);
      ok(name+", "+who+": it opens in the card (both trees)",sn.play&&sn.play.mode==="card"&&sn.play.view==="sprint"&&so.play&&so.play.mode==="card",[sn,so]);
      ok(name+", "+who+": before — the message and Go to Mastery →",ho.indexOf(MSG)>=0&&ho.indexOf(DEAD)>=0&&ho.indexOf("Go to Mastery \u2192")>=0);
      { const h1=ho; await O.run("mastSetView('drill')");
        ok(name+", "+who+": before — that tap leaves the card where it was (the same card, the same page)",O.st(k).play&&O.st(k).play.mode==="card"&&O.content()===h1,O.st(k)); }
      ok(name+", "+who+": now — the same message, no mastSetView('drill') button",hn.indexOf(MSG)>=0&&hn.indexOf(DEAD)<0&&hn.indexOf("Go to Mastery")<0,hn.slice(hn.indexOf("Phonics")-200,hn.indexOf("Phonics")+900));
      ok(name+", "+who+": now — 📆 Back to Today, the Corner's own Today call",hn.indexOf(backTap(k))>=0&&count(hn,"\u{1F4C6} Back to Today")===1);
      ok(name+", "+who+": now — the source and deck are not changed (no drill sprint to give)",sn.src===so.src&&sn.deck===so.deck,[sn,so]);
      ok(name+", "+who+": nothing written by opening it",N.writes(mark).length===0&&O.writes(omark).length===0,[N.writes(mark),O.writes(omark)]);
      // the tap, and the page the Corner's own 📆 Today button gives (the call taken from the header row)
      await N.run("kcCalSet('today','"+k+"')");
      const after=N.content(), sa=N.st(k);
      await N.run('retrOpenSprint("'+k+'")');
      const hdr=(N.content().match(/onclick="(kcCalSet\('today','[^']+'\))"/)||[])[1]||"";
      await N.run(hdr);
      ok(name+", "+who+": Back to Today closes the card and lands on the Corner's Today page",!sa.play&&sa.mode==="today"&&sa.kcKid===k&&after.indexOf(MSG)<0,sa);
      ok(name+", "+who+": …the same page the header's 📆 Today gives",hdr===("kcCalSet('today','"+k+"')")&&after===N.content(),hdr+" "+firstDiff(after,N.content()));
      ok(name+", "+who+": nothing written by Back to Today",N.writes(mark).length===0,N.writes(mark));
    }
    { const k="kid_a";
      for(const X of [N,O]){ await X.pick(k); }
      const mark=N.db.log.length;
      for(const X of [N,O]){ await X.run('retrOpenSprint("'+k+'")'); }
      const hn=N.content(), ho=O.content(), sn=N.st(k);
      ok(name+", a kid with drill items: before — the dead end (message + Go to Mastery →)",ho.indexOf(MSG)>=0&&ho.indexOf(DEAD)>=0&&ho.indexOf(DRILLSET)<0);
      ok(name+", a kid with drill items: now — their own From drill items sprint, in the card",sn.play&&sn.play.mode==="card"&&sn.src==="drill"&&sn.deck==="__all__"&&hn.indexOf(DRILLSET)>=0&&hn.indexOf("24</span><span")>=0&&hn.indexOf(MSG)<0&&hn.indexOf(DEAD)<0,sn);
      ok(name+", a kid with drill items: no Sprint source row (the card keeps the sprint it opened)",hn.indexOf("Sprint Source")<0&&hn.indexOf("sprintSetSource(")<0);
      ok(name+", a kid with drill items: ✨ Generate and 📈 Log result are there",hn.indexOf('onclick="sprintGenerateFromPool()"')>=0&&hn.indexOf("sprintLogResult()")>=0);
      ok(name+", a kid with drill items: nothing written by opening it",N.writes(mark).length===0,N.writes(mark));
      await N.run("sprintGenerateFromPool()");
      const sheets=N.D.run('document.getElementById("sp-sheets").innerHTML');
      ok(name+", a kid with drill items: ✨ Generate draws the A and B sheets from their items",sheets.length>500&&sheets.indexOf("fact 1")>=0&&N.st(k).play&&N.st(k).play.mode==="card",sheets.length);
      ok(name+", a kid with drill items: nothing written by Generate",N.writes(mark).length===0,N.writes(mark));
      await N.run("mastSetView('scores')");
      ok(name+", a kid with drill items: a tap inside can't move the card off its sprint (KC_CARD, unchanged)",N.st(k).view==="sprint"&&N.content().indexOf(DRILLSET)>=0);
      await N.run("kcCalSet('today','"+k+"')");
      ok(name+", a kid with drill items: the Corner's 📆 Today still leaves the card",!N.st(k).play&&N.st(k).mode==="today");
    }

    // ── 5. the Schedule tab's Mastery page (main app only) ──
    if(link==="full"){
      console.log("the Schedule tab's Mastery ▸ Sprint page");
      for(const X of [N,O]){ await X.run('kcCalSet("today","kid_a"); showTab("schedule"); sprintSource="phonogram"; sprintDeck="__all__"; sprintDeckScope=null;'); }
      for(const k of ["kid_b","kid_c","kid_a"]){
        const mark=N.db.log.length;
        for(const X of [N,O]){ await X.run('showTab("schedule"); retrOpenSprint("'+k+'")'); }
        const hn=N.content(), ho=O.content(), sn=N.st(k);
        ok("Mastery page, "+k+": it is the Mastery tab, not a card",sn.tab==="mastery"&&!sn.play&&sn.view==="sprint",sn);
        ok("Mastery page, "+k+": the same page as before, character for character",hn===ho&&hn.length>500,firstDiff(hn,ho));
        ok("Mastery page, "+k+": the source row and Go to Mastery → are there",hn.indexOf("sprintSetSource('drill')")>=0&&hn.indexOf(DEAD)>=0&&hn.indexOf("Go to Mastery \u2192")>=0&&sn.src==="phonogram");
        await N.run("mastSetView('drill')");
        ok("Mastery page, "+k+": Go to Mastery → still works (Drills)",N.st(k).view==="drill"&&N.st(k).tab==="mastery");
        ok("Mastery page, "+k+": nothing written",N.writes(mark).length===0,N.writes(mark));
      }
      { await N.run('showTab("schedule"); retrOpenSprint("kid_a"); sprintSetSource("drill")'); await O.run('showTab("schedule"); retrOpenSprint("kid_a"); sprintSetSource("drill")');
        ok("Mastery page, kid_a: 🗂️ From drill items is the same page on both trees",N.content()===O.content()&&N.content().indexOf(DRILLSET)>=0,firstDiff(N.content(),O.content())); }

      // ── 6. the four tracked kids: the same Sprint page as before, in a card or on the Mastery page ──
      console.log("the four tracked kids (their ids read from SPRINT_KID_ACTIVE)");
      const nT=N.D.run("SPRINT_KID_ACTIVE.length");
      ok("four tracked kids",nT===4&&O.D.run("SPRINT_KID_ACTIVE.length")===4);
      const drawOne=(X,i,bare,src)=>X.D.run('(function(){ var keep=[masteryKid,mastView,sprintSource,sprintDeck,sprintDeckScope]; try{ masteryKid=SPRINT_KID_ACTIVE['+i+']; mastView="sprint"; sprintSource="'+src+'"; sprintDeck="__all__"; sprintDeckScope=null; mastBare='+bare+'; var h=buildSprintHtml(); return h+"|src="+sprintSource+"|deck="+sprintDeck; } finally { mastBare=false; masteryKid=keep[0]; mastView=keep[1]; sprintSource=keep[2]; sprintDeck=keep[3]; sprintDeckScope=keep[4]; } })()');
      const rows=[];
      for(let i=0;i<nT;i++) for(const bare of [true,false]) for(const src of ["phonogram","drill"]){
        const a=drawOne(N,i,bare,src), b=drawOne(O,i,bare,src); rows.push([i,bare,src,a===b,a.length]); }
      ok("each tracked kid, in a card (bare) and on the Mastery page, phonogram or drill source: the same HTML as before",rows.every(r=>r[3]&&r[4]>300),rows.filter(r=>!r[3]||r[4]<=300));
      ok("…the phonogram source draws the phonogram setup (no Phonics Sprint Complete screen)",(function(){ const h=drawOne(N,0,true,"phonogram"); return h.indexOf("Sprint Setup")>=0&&h.indexOf(MSG)<0&&h.indexOf("Back to Today")<0; })());

      // ── 7. a drill-items sprint saved from the card writes what the Mastery page writes ──
      console.log("a drill-items sprint saved from the card vs from the Mastery page");
      const save=async(X,where)=>{
        if(where==="card"){ await X.run('showTab("kids")'); await X.pick("kid_a"); await X.run('sprintSource="phonogram"; retrOpenSprint("kid_a")'); X.D.run("kcPlay.logOk=true;"); }   // as if Mom's or Dad's code was typed (KC_SPRINTCODE, unchanged)
        else { await X.run('kcCalSet("today","kid_a"); showTab("schedule"); sprintSource="phonogram"; retrOpenSprint("kid_a"); sprintSetSource("drill")'); }
        const st=X.st("kid_a");
        X.D.run('document.getElementById("sp-score-a").value="31"; document.getElementById("sp-score-b").value="34";');
        const mark=X.db.log.length;
        X.D.run("sprintLogResult()"); await X.flush(2000);
        const w=X.writes(mark), log=X.db.get("mastery/sprintLog/kid_a")||{}, keys=Object.keys(log);
        const e=keys.length?Object.assign({},log[keys[keys.length-1]]):null; if(e) delete e.ts;
        return {st,w,e};
      };
      const C=await save(N,"card"), M=await save(N,"mastery");
      ok("from the card: it was the card, drill source",C.st.play&&C.st.play.mode==="card"&&C.st.src==="drill",C.st);
      ok("from the Mastery page: it was the Mastery tab, drill source",M.st.tab==="mastery"&&!M.st.play&&M.st.src==="drill",M.st);
      ok("each wrote one push to mastery/sprintLog/kid_a, nothing else",JSON.stringify(C.w)==='["push mastery/sprintLog/kid_a"]'&&JSON.stringify(M.w)==='["push mastery/sprintLog/kid_a"]',[C.w,M.w]);
      ok("…the same entry (src \"drill\", the same deck, scores and fields)",C.e&&M.e&&C.e.src==="drill"&&C.e.a===31&&C.e.b===34&&JSON.stringify(C.e)===JSON.stringify(M.e),[C.e,M.e]);
    }
  }

  // ── 4. ?dryrun=1 ──
  console.log("?dryrun=1 (the Kids' Corner link)");
  { const Dr=await open("cornerDry"); const m=Dr.db.log.length;
    ok("(dry run is on)",Dr.D.run("_dryRun()")===true);
    for(const k of ["kid_b","kid_c","kid_a"]){ await Dr.pick(k); await Dr.run('retrOpenSprint("'+k+'")'); }
    ok("?dryrun=1: the drill-items sprint opens in the card",Dr.content().indexOf(DRILLSET)>=0&&Dr.st("kid_a").src==="drill");
    Dr.D.run("kcPlay.logOk=true;"); Dr.D.run('document.getElementById("sp-score-a").value="31"; sprintLogResult()'); await Dr.flush(2000);
    await Dr.run("kcCalSet('today','kid_a')");
    ok("?dryrun=1: nothing written — opening, Back to Today, even 📈 Log result",Dr.writes(m).length===0,Dr.writes(m)); }

  console.log("\n"+pass+" passed, "+fail+" failed");
  process.exit(fail?1:0);
})().catch(e=>{ console.error(e); process.exit(1); });
