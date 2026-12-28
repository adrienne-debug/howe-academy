/* ➡ KITMVKIND — a moved meal slides over ordinary days and skips the special ones; a special day's meal goes to the next day like it (2026-12-28).
   run: node test_kitchen_move_kind.js */
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,700)+")":"")); } };
const J=v=>JSON.stringify(v);
const fn=name=>{ const a=src.indexOf("function "+name+"("); if(a<0) throw new Error("missing "+name); return src.slice(a,src.indexOf("\n",a)+1).trimEnd().endsWith("{")||!/\}\s*(\/\/.*)?$/.test(src.slice(a,src.indexOf("\n",a)))?src.slice(a,src.indexOf("\n}",a)+2):src.slice(a,src.indexOf("\n",a)); };
const line=s=>{ const i=src.indexOf(s); if(i<0) throw new Error("missing "+s); return src.slice(i,src.indexOf("\n",i)+1); };
const block=(a,b)=>{ const i=src.indexOf(a), j=src.indexOf(b,i); if(i<0||j<0) throw new Error("missing "+a); return src.slice(i,j+b.length)+"\n"; };
const CODE=line("const KIT_MOVE_NAMES=")+line("const KIT_PACE_DAY=")+line("const KIT_MV_SLOTS=")+line("function _kitMvWord(")+line("function _kitMvName(")+line("const _KIT_MV_CANCEL=")+["_kitMvGet","_kitMvFixed"].map(fn).join("\n")+"\n"
  +block("// KITMVKIND_START","// KITMVKIND_END")+["kitMoveChain","kitMoveForward","kitMoveTo","_kitMvToMsg","kitMvOk","kitMvToPick","_kitMvSlots","_kitMvSlotBtns","kitMvChoose"].map(fn).join("\n");
// day labels and trips are given to it; their own tests cover how they are worked out
const world=o=>{ const ctx={console,JSON,Object,Array,String,Math,RegExp,Date,Promise,toasts:[],asked:[],pops:[],writes:[],GR_BTN:"",kitPlan:JSON.parse(J(o.plan)),kitPrepDone:JSON.parse(J(o.prep||{})),kitMeals:o.meals||{},
    kitIsoPlus:(s,n)=>new Date(Date.parse(s+"T12:00:00Z")+n*864e5).toISOString().slice(0,10),gwParseDate:s=>new Date(s+"T12:00:00"),_todayStr:()=>o.today||"2027-01-04",kitEatGate:()=>!o.kid,esc:x=>String(x),mwToast:m=>ctx.toasts.push(m),_kitRefresh(){},
    confirm:m=>{ ctx.asked.push(m); return !o.no; },HA_LS:{setItem(){}},db:{ref:p=>({update:v=>{ ctx.writes.push([p,v]); }})},grPop:h=>ctx.pops.push(h),grPopClose(){},kitPlanSlot:(iso,s)=>{ const v=(ctx.kitPlan[iso]||{})[s]; return v?{txt:v.txt,meal:v.mid?ctx.kitMeals[v.mid]:null}:null; },
    dayLabel:(iso,s)=>({k:((o.kind||{})[iso]||{})[s]||""}),dayLabelMeta:k=>ctx.PACE(k),dayLabelSay:(k,s)=>({out:"Crock pot ",quick:"Quick ",off:"No "}[k]||"")+({d:"dinner",l:"lunch"}[s]),kitOutIs:(iso,s)=>!!((ctx.kitPlan[iso]||{})[s]||{}).out,tripDay:iso=>(o.trip&&iso>=o.trip[0]&&iso<=o.trip[1])?{mode:"away"}:null};
  vm.createContext(ctx); vm.runInContext(CODE+"\nthis.PACE=k=>KIT_PACE_DAY.find(d=>d[0]===k)||null;",ctx); ctx.run=c=>vm.runInContext(c,ctx); ctx.din=()=>Object.keys(ctx.kitPlan).filter(d=>ctx.kitPlan[d].txt||ctx.kitPlan[d].mid).sort().map(d=>d.slice(8)+" "+(ctx.kitPlan[d].txt||ctx.kitPlan[d].mid)).join(", "); return ctx; };
const d=n=>"2027-01-"+String(n).padStart(2,"0"), D=t=>({txt:t});
const WEEK={[d(4)]:D("Meatloaf"),[d(5)]:D("Tacos"),[d(6)]:D("Quesadillas"),[d(7)]:D("Pot roast"),[d(8)]:D("Fried rice"),[d(9)]:{d:{out:true,none:true}},[d(10)]:D("Stir fry"),[d(14)]:D("Chili"),[d(15)]:D("Pork chops")}, KIND={[d(6)]:{d:"quick"},[d(7)]:{d:"out"},[d(14)]:{d:"out"}};

console.log("── an ordinary meal ──");
{ const W=world({plan:WEEK,kind:KIND}); W.run("kitMoveForward('"+d(4)+"','d')");
  ok("slides over the ordinary days, in order; quick, crock pot and no-meal days are not touched", W.din()==="05 Meatloaf, 06 Quesadillas, 07 Pot roast, 08 Tacos, 10 Fried rice, 11 Stir fry, 14 Chili, 15 Pork chops", W.din());
  const up=W.writes[0][1]; ok("ONE write, and no path of a special day in it", W.writes.length===1&&!Object.keys(up).some(k=>/2027-01-(06|07|09|14)\//.test(k)), Object.keys(up));
  ok("the question says what stays", /Move Monday, Jan 4's dinner to Tuesday, Jan 5\?/.test(W.asked[0])&&/3 later dinners slide forward too/.test(W.asked[0])&&/These stay as they are:\n• Wed, Jan 6: Quesadillas \(quick dinner\)\n• Thu, Jan 7: Pot roast \(crock pot dinner\)$/.test(W.asked[0]), W.asked);
  ok("no extra sheet: the same two taps", W.pops.length===0&&W.asked.length===1); }
{ const W=world({plan:WEEK,kind:KIND,no:true}); W.run("kitMoveForward('"+d(4)+"','d')"); ok("Cancel changes nothing", W.writes.length===0&&W.din()===world({plan:WEEK}).din()); }
{ const p={[d(5)]:D("A"),[d(6)]:D("B")}, W=world({plan:p,kind:{[d(7)]:{d:"out"}}}); W.run("kitMoveForward('"+d(5)+"','d')"); ok("an EMPTY crock pot day doesn't soak up an ordinary dinner", W.din()==="06 A, 08 B", W.din()); ok("and isn't listed: it has nothing to keep", !/stay as they are/.test(W.asked[0])); }
{ const W=world({plan:WEEK,kind:{}}); W.run("kitMoveForward('"+d(4)+"','d')"); ok("with no labels it is the slide it always was", W.din()==="05 Meatloaf, 06 Tacos, 07 Quesadillas, 08 Pot roast, 10 Fried rice, 11 Stir fry, 14 Chili, 15 Pork chops", W.din()); }
{ const W=world({plan:WEEK,kind:{[d(5)]:{d:"off"}}}); W.run("kitMoveForward('"+d(4)+"','d')"); ok("a day the calendar thinks is fed (a potluck) is gone past too", /^05 Tacos, 06 Meatloaf/.test(W.din()), W.din()); }
{ const W=world({plan:WEEK,kind:{[d(4)]:{d:"off"}}}); W.run("kitMoveForward('"+d(4)+"','d')"); ok("a meal leaving such a day is an ordinary one", /^05 Meatloaf/.test(W.din())&&!W.pops.length, W.din()); }
{ const W=world({plan:{[d(4)]:{l:D("Soup"),txt:"X"},[d(5)]:{l:D("Wraps")},[d(6)]:{l:D("Pasta")}},kind:{[d(5)]:{l:"pack"},[d(6)]:{d:"out"}}}); W.run("kitMoveForward('"+d(4)+"','l')"); ok("each meal goes by its own label: a packed lunch day stays, a crock pot DINNER day is an ordinary lunch", W.kitPlan[d(5)].l.txt==="Wraps"&&W.kitPlan[d(6)].l.txt==="Soup"&&W.kitPlan[d(7)].l.txt==="Pasta", W.kitPlan); }

console.log("\n── the trip ──");
{ const p={[d(14)]:D("A"),[d(15)]:D("B"),[d(26)]:D("C")}, W=world({plan:p,trip:[d(16),d(25)],today:d(14)}); W.run("kitMoveForward('"+d(14)+"','d')"); ok("nothing lands on a day away; the last one lands on the first empty day home", W.din()==="15 A, 26 B, 27 C", W.din()); ok("and the question says so, as one line", /• Sat, Jan 16 to Mon, Jan 25: away$/.test(W.asked[0]), W.asked); }
{ const p={[d(15)]:D("A"),[d(20)]:D("Park food")}, W=world({plan:p,trip:[d(16),d(25)],today:d(15)}); W.run("kitMoveForward('"+d(15)+"','d')"); ok("a meal planned on the trip stays on its day", W.din()==="20 Park food, 26 A", W.din()); }

console.log("\n── a special day's own meal ──");
{ const W=world({plan:WEEK,kind:KIND,today:d(7)}); W.run("kitMoveForward('"+d(7)+"','d')"); ok("it asks on a sheet, nothing moved yet", W.pops.length===1&&!W.asked.length&&!W.writes.length);
  ok("which says the day, how far, and what else moves", /Thursday is a crock pot day/.test(W.pops[0])&&/Next crock pot day · Thursday, Jan 14/.test(W.pops[0])&&/7 days later\. 1 later crock pot dinner moves on too, to /.test(W.pops[0])&&/Pick the day/.test(W.pops[0]), W.pops[0]);
  W.run("kitMoveForward('"+d(7)+"','d',null,true)"); ok("then crock pot goes to crock pot, with no second question", W.kitPlan[d(14)].txt==="Pot roast"&&W.asked.length===0&&!W.kitPlan[d(7)], W.din());
  ok("ordinary days never move for it, and the last one is not lost: the first empty ordinary day", W.kitPlan[d(8)].txt==="Fried rice"&&W.kitPlan[d(15)].txt==="Pork chops"&&W.kitPlan[d(16)].txt==="Chili", W.din()); }
{ const W=world({plan:{[d(7)]:D("Pot roast"),[d(8)]:D("Rice")},kind:{[d(7)]:{d:"out"}},today:d(7)}); W.run("kitMoveForward('"+d(7)+"','d')"); ok("no other crock pot day: the sheet says so and offers the first open day", /First open day · Saturday, Jan 9/.test(W.pops[0])&&/No other crock pot day is coming up/.test(W.pops[0]), W.pops[0]); }
{ const W=world({plan:{[d(7)]:{mid:"r1"}},meals:{r1:{name:"Pot roast"}},prep:{[d(7)]:{r1_thaw:1}},kind:KIND,today:d(7)}); W.run("kitMoveForward('"+d(7)+"','d')"); ok("already thawed and a week off: it says to pick a day soon", /already started getting this one ready/.test(W.pops[0]));
  W.run("kitMoveForward('"+d(7)+"','d',null,true)"); ok("a tick doesn't follow it a week on, so the reminder comes again", !W.kitPrepDone[d(14)]&&!W.kitPrepDone[d(7)]&&W.writes[0][1]["prepDone/"+d(7)+"/r1_thaw"]===null, W.kitPrepDone); }
{ const W=world({plan:{[d(4)]:{mid:"r1"}},prep:{[d(4)]:{r1_0:1}}}); W.run("kitMoveForward('"+d(4)+"','d')"); ok("a day on, ticks ride along as before", W.kitPrepDone[d(5)]&&W.kitPrepDone[d(5)].r1_0===1); }
{ const W=world({plan:{[d(7)]:{l:D("Wraps")},[d(8)]:{}},kind:{[d(7)]:{l:"pack"}},today:d(7)}); W.run("kitMoveForward('"+d(7)+"','l')"); ok("no dinner that day: the sheet leaves Pick the day off, since that page needs one", W.pops.length===1&&!/Pick the day/.test(W.pops[0])); }

console.log("\n── a day she picks ──");
{ const W=world({plan:WEEK,kind:KIND}); W.run("kitMoveTo('"+d(5)+"','"+d(7)+"','d')"); ok("it lands where she said, label or not, and the crock pot meal goes on to the next crock pot day", W.kitPlan[d(7)].txt==="Tacos"&&W.kitPlan[d(14)].txt==="Pot roast"&&W.kitPlan[d(8)].txt==="Fried rice", W.din());
  ok("the question says where it goes", /Thu, Jan 7's dinner goes to Thu, Jan 14/.test(W.asked[0]), W.asked); }
{ const W=world({plan:WEEK,kind:KIND}); W.run("kitMoveTo('"+d(7)+"','"+d(8)+"','d')"); ok("a crock pot meal put on tomorrow: tomorrow's goes to the next ordinary day", W.kitPlan[d(8)].txt==="Pot roast"&&W.kitPlan[d(10)].txt==="Fried rice"&&W.kitPlan[d(11)].txt==="Stir fry"&&W.kitPlan[d(14)].txt==="Chili", W.din()); ok("asked once, no sheet", W.asked.length===1&&!W.pops.length); }
{ const W=world({plan:WEEK,kind:KIND}); W.run("kitMvToPick('"+d(4)+"','d')"); ok("the list of days shows each label, and a no-meal day by its own words", /Quick dinner/.test(W.pops[0])&&/Crock pot dinner/.test(W.pops[0])); }

console.log("\n── the whole day ──");
{ const p={[d(4)]:{txt:"A",l:D("L1")},[d(5)]:{txt:"B",l:D("L2")},[d(6)]:{txt:"C"}}, W=world({plan:p,kind:{[d(5)]:{d:"out"}}}); W.run("kitMoveForward('"+d(4)+"','all')"); ok("one question, each meal by its own label", W.asked.length===1&&!W.pops.length&&W.kitPlan[d(5)].txt==="B"&&W.kitPlan[d(6)].txt==="A"&&W.kitPlan[d(7)].txt==="C"&&W.kitPlan[d(5)].l.txt==="L1"&&W.kitPlan[d(6)].l.txt==="L2", W.kitPlan); }

console.log("\n── nothing lost, whatever the labels ──");
{ let bad=0, seed=7; const rnd=n=>{ seed=(seed*1103515245+12345)%2147483648; return seed%n; };
  for(let t=0;t<400;t++){ const plan={}, kind={}; for(let i=4;i<=28;i++){ if(rnd(5)) plan[d(i)]=D("m"+i); const k=["","","","out","quick","off"][rnd(6)]; if(k) kind[d(i)]={d:k}; if(!rnd(9)) plan[d(i)]=Object.assign({},plan[d(i)],{eaten:1}); }
    const W=world({plan,kind,trip:rnd(2)?[d(16),d(20)]:null}), was=W.din().replace(/\d\d m/g,"m").split(", ").sort().join(), at=d(4+rnd(20)); W.run("kitMoveForward('"+at+"','d',null,true)");
    const now=W.din().replace(/\d\d m/g,"m").split(", ").sort().join(); if(was!==now) bad++;
    if(!kind[at]||kind[at].d==="off") Object.keys(plan).forEach(x=>{ if(kind[x]&&x!==at&&plan[x].txt&&(W.kitPlan[x]||{}).txt!==plan[x].txt) bad++; }); }
  ok("400 made-up months: every dinner is still there once, and no labeled day changed for an ordinary move", bad===0, bad); }
ok("a kid's screen can't move anything", (W=>{ W.run("kitMoveForward('"+d(4)+"','d')"); return !W.writes.length&&!W.asked.length&&!W.pops.length; })(world({plan:WEEK,kid:true})));
{ const F=require("./test_fixtures/move_kind_out.js"), dir=path.join(__dirname,"test_fixtures"), newer=fs.readdirSync(dir).filter(f=>/_out\.js$/.test(f)).map(f=>require(path.join(dir,f))).filter(m=>m.controlChain&&m.controlChain>F.controlChain).sort((a,b)=>a.controlChain<b.controlChain?1:-1), o=F.out(newer.reduce((s,m)=>m.out(s),src)); ok("takes out clean", o.indexOf("KITMVKIND")<0&&F.out(o)===o&&o.indexOf("// KITMVNOTE_START")>0); }
console.log("\n"+pass+" passed, "+fail+" failed"); process.exit(fail?1:0);
