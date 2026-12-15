/*
 * 🐍 MPMOMFACT — a pre-reader's fact cards stay with Mom (the ask 2026-12-14: the youngest's snake facts in his practice round
 * are written words he can't read; the pick the same day: "Facts stay with Mom").
 *   · a Pre-K kid: a missed fact card (long written back) does NOT join the practice list — it stays in Mom's drill;
 *   · one ALREADY on the list is no longer held: back in Mom's drill (mastDueItems), out of the round and the Day line; no write;
 *   · a Pre-K picture card (hear the name, tap the picture) and a Pre-K letters card play and are held as before;
 *   · a school-age kid: byte-for-byte as before (the same list, the same meaning turns).
 * Runs the REAL WHICHONE … MISSPLAY_END code (with and without the MPMOMFACT block).
 *   run:  node test_mp_mom_fact.js
 */
const fs=require("fs"), path=require("path"), vm=require("vm");
let pass=0, fail=0;
function ok(n,c,x){ if(c){pass++;console.log("  ok  - "+n);} else {fail++;console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x)+")":""));} }
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
const fnText=name=>{ const i=src.indexOf("function "+name+"("); if(i<0) return ""; const j=src.indexOf("\nfunction ",i+10); return src.slice(i,j<0?undefined:j); };
const constLine=name=>{ const i=src.indexOf("const "+name+"="); return src.slice(i,src.indexOf("\n",i)); };
const a=src.indexOf("// MPMOMFACT_START"), b=src.indexOf("// MPMOMFACT_END"), mA=src.indexOf("// MISSPLAY_START"), mB=src.indexOf("// MISSPLAY_END");
ok("one block, inside MISSPLAY, right before MISSPLAY_MEANING",a>mA&&b>a&&mB>b&&src.indexOf("// MPMOMFACT_START",a+1)<0&&src.slice(b,b+60).indexOf("// MISSPLAY_MEANING_START")>0);
const blk=src.slice(a,b);
ok("her pick + the date",/2026-12-14/.test(blk)&&/Facts stay with Mom/.test(blk));
ok("no kid's name in the block",!/lincoln|ellis|lucy|julian|caleb|taylor|makenzie|andrew/i.test(blk));
ok("the block writes nothing",!/db\.ref|\.update\(|\.set\(|HA_LS|localStorage/.test(blk));
ok("mpHeld asks mpMomFact, guarded",/&&!\(typeof mpMomFact==="function"&&mpMomFact\(kid,it\)\)/.test(fnText("mpHeld")));
ok("mpMeanCard says no for a pre-reader first, guarded",/^function mpMeanCard\(kid,i\)\{\n  if\(typeof mpPreReader==="function"&&mpPreReader\(kid\)\) return false;/.test(fnText("mpMeanCard")));
ok("mastDueItems still holds through mpHeld (so a released card is back in Mom's drill)",/&&!\(typeof mpHeld==="function"&&mpHeld\(kid,i\)\)\);/.test(fnText("mastDueItems")));
const procBlk=(()=>{ const i=src.indexOf("const MAST_PROCEDURE_FLUENCY_TYPES=new Set(["); return src.slice(i,src.indexOf("]);",i)+3); })();
const core=src.slice(src.indexOf("// WHICHONE_START"),mB);
const helpers=[constLine("MAST_ANIMAL_EMOJI"),constLine("WW_DECKS"),constLine("SPELL_WORD_MAX"),procBlk,constLine("MAST_KNOWLEDGE_TYPES"),
  fnText("_smTileVis"),fnText("_matchPlain"),fnText("mastKnowledgeType"),fnText("mastGetCatMode"),fnText("wwIsSpell"),
  "function spellWordOf(it){ return String((it&&(it.answer||it.prompt))||''); }",fnText("spellPlayable"),
  fnText("gameDeckOn").replace(/if\(typeof cpmcDeckOff[^\n]*?return false;/,""),fnText("gdKey"),"function _gdMD(){ return masteryData; } var _gdRaw=false;"].join("\n");
function sandbox(md,o){
  o=o||{};
  const L={writes:[],spoken:[]};
  const ctx={console,Math,Object,Array,String,JSON,Number,Set,Date,RegExp,setTimeout:()=>0,masteryKid:Object.keys(md)[0],masteryData:md,
    // A fixed day key. The stub gameLogDay below never took effect: the sandboxed WHICHONE block declares its own
    // gameLogDay(), which asks mstTodayKey() and otherwise reads the real clock — so the game-log path was
    // mastery/gameLog/k4/<today> and the write check passed only on 2026-11-11. mstTodayKey is what it asks first.
    mstTodayKey:()=>"20261111",
    mastSchoolDayNum:()=>200, gameLogDay:()=>"20261111", HA_LS:{setItem(){}}, _dryRun:()=>false,
    db:{ref:p=>({set:v=>L.writes.push([p,"set",v]),update:v=>L.writes.push([p,"update",v]),push:v=>L.writes.push([p,"push",v]),remove:()=>L.writes.push([p,"remove"])})},
    mastSpeak:t=>L.spoken.push(t), matchDing(){}, matchBonk(){}, bbAudioUnlock(){},
    mastLiveVisual:it=>it.imageUrl?{img:it.imageUrl}:(it.emoji?{emoji:it.emoji}:null),
    mastShapeVis:()=>"[shape]", mastColorBorder:()=>"#000", MAST_COLOR_MAP:{}, MAST_DEFAULT_CAT_MODES:{}, isPreK:k=>(o.prek||[]).indexOf(k)>=0};
  vm.createContext(ctx);
  let code=helpers+"\n"+core;
  if(o.noMomFact) code=code.slice(0,code.indexOf("// MPMOMFACT_START"))+code.slice(code.indexOf("// MPMOMFACT_END"));
  vm.runInContext(code+"\n;this.__ui=()=>mpUI;",ctx);
  ctx.L=L; return ctx;
}

let n=0; const C=(subject,prompt,answer,x)=>Object.assign({id:"c"+(++n),subject,type:subject.toLowerCase(),prompt,answer,status:"active",tier:"weekly",cycle:1,next_due:300},x||{});
function preK(){ n=0; return [
  C("Snake Facts","Copperhead","Its head is the color of a shiny copper penny.",{tier:"every_other_day"}),
  C("Snake Facts","Corn Snake","It is orange and red and eats mice in barns and cornfields."),
  C("Snake Facts","Rat Snake","It is a great climber and can go straight up a tree."),
  C("Snake Facts","Garter Snake","It has three stripes down its back and likes wet grass."),
  C("Letters","N",""),C("Letters","M",""),C("Letters","S",""),C("Letters","T",""),
  C("Dinosaurs","Parasaurolophus","A dinosaur with a long tube on its head that it used to honk.",{imageUrl:"x1.png"}),
  C("Dinosaurs","Stegosaurus","It had big plates down its back and spikes on its tail.",{imageUrl:"x2.png"}),
  C("Dinosaurs","Triceratops","It had three horns and a big bony frill.",{imageUrl:"x3.png"}),
]; }
function drill(ctx,kid,prompts){
  const items=ctx.masteryData[kid], due=items.map(i=>({id:i.id})), sc={};
  items.forEach(i=>{ sc[i.id]=prompts.indexOf(i.prompt)>=0?"m":"c"; });
  const touched=[]; ctx.mpAfterDrill(kid,items,due,sc,touched); return touched;
}
const byP=(items,p)=>items.find(i=>i.prompt===p);
const W=()=>({p1:preK(),p1_settings:{missPlay:{on:true}}});
const MISS=["Copperhead","N","Stegosaurus"];

// ── a Pre-K kid with the block ──
{ const c=sandbox(W(),{prek:["p1"]}), items=c.masteryData.p1;
  drill(c,"p1",MISS);
  ok("the missed snake fact does NOT join the practice list (it stays in Mom's drill)",!byP(items,"Copperhead").gp);
  ok("the missed letter and the missed picture card join as before",byP(items,"N").gp&&byP(items,"N").gp.on===true&&byP(items,"Stegosaurus").gp&&byP(items,"Stegosaurus").gp.on===true);
  ok("no meaning turn for a pre-reader",items.every(i=>!c.mpMeanCard("p1",i)));
  ok("mpMomFact: the snake facts yes; letters and picture cards no",["Copperhead","Corn Snake"].every(p=>c.mpMomFact("p1",byP(items,p)))&&!c.mpMomFact("p1",byP(items,"N"))&&!c.mpMomFact("p1",byP(items,"Stegosaurus")));
  ok("the held cards are the letter and the picture card only",items.filter(i=>c.mpHeld("p1",i)).map(i=>i.prompt).join()==="N,Stegosaurus");
  c.mpOpen("p1","drill"); const U=c.__ui();
  ok("the round never shows a meaning turn",U.q.every(e=>{ const it=items.find(i=>i.id===e.pid); return it.subject!=="Snake Facts"; })&&(!U.cur||U.cur.mode!=="meaning"));
}
// ── a snake fact ALREADY on his list (joined before this change) ──
{ const w=W(); const cp=byP(w.p1,"Copperhead"); cp.gp={on:true,since:"20261210",need:1,days:[180],m:1};
  const c=sandbox(w,{prek:["p1"]}), items=c.masteryData.p1, before=JSON.stringify(items);
  ok("it is no longer held — back in Mom's drill",!c.mpHeld("p1",byP(items,"Copperhead")));
  ok("today's list (the Day line) skips it",c.mpTodayList("p1",200).every(i=>i.prompt!=="Copperhead"));
  c.mpOpen("p1","drill"); const U=c.__ui();
  ok("the round has nothing to play from it",U.q.every(e=>e.pid!==cp.id));
  ok("nothing is written to release it",c.L.writes.length===0&&JSON.stringify(items)===before);
  const o=sandbox(Object.assign(W(),{}),{prek:["p1"],noMomFact:true}); const ocp=byP(o.masteryData.p1,"Copperhead"); ocp.gp={on:true,since:"20261210",need:1,days:[180],m:1};
  ok("without the block it stayed held out of Mom's drill (the stuck card)",o.mpHeld("p1",ocp));
}
// ── a school-age kid: unchanged ──
{ const c=sandbox(W(),{prek:[]}), o=sandbox(W(),{prek:[],noMomFact:true});
  drill(c,"p1",MISS); drill(o,"p1",MISS);
  ok("the same list as before",JSON.stringify(c.masteryData.p1.map(i=>i.gp||null))===JSON.stringify(o.masteryData.p1.map(i=>i.gp||null)));
  ok("the snake fact still joins and plays its meaning turn",byP(c.masteryData.p1,"Copperhead").gp.on===true&&c.mpMeanCard("p1",byP(c.masteryData.p1,"Copperhead")));
  ok("mpMomFact is never true",c.masteryData.p1.every(i=>!c.mpMomFact("p1",i)));
  ok("held the same",c.masteryData.p1.every(i=>c.mpHeld("p1",i)===o.mpHeld("p1",o.masteryData.p1.find(x=>x.id===i.id))));
}
// ── the switch off: nothing held either way ──
{ const w=W(); w.p1_settings.missPlay.on=false; byP(w.p1,"N").gp={on:true}; const c=sandbox(w,{prek:["p1"]});
  ok("switch off: nothing held (as before)",c.masteryData.p1.every(i=>!c.mpHeld("p1",i))); }

console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
