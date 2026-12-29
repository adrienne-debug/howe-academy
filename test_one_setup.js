/*
 * 🧭 ONESETUP — one set-up for school and home (Adrienne 2026-12-27: "Can we have a step in here that sets up curriculum? … waves of
 * what the mom is ready for"). The door and the waves are in index.html, the screens in setup.js.
 *   1. the lazy file: listed in HA_LAZY_FILES and sw.js, its ready flag last, no top-level name shared with index.html or house.js
 *   2. the plan: the order she is offered (what she asked for first; a family with no books starts with what the app can give today)
 *   3. a class row: what stops a save, in plain words; the same class for two children is offered once as a family class
 *   4. the chore list that starts ticked fits each child's minutes
 *   5. the waves: good, hard, asked; "Not yet" waits; days off don't count; nothing for a family without a plan
 *   6. every write is targeted and waits for db && !_dryRun()
 *   run: node test_one_setup.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), SRC = rd("index.html"), SET = rd("setup.js"), HOUSE = rd("house.js"), SW = rd("sw.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const BLK = SRC.slice(SRC.indexOf("// ONESETUP_START"), SRC.indexOf("// ONESETUP_END"));
const tops = s => new Set([...s.matchAll(/^(?:function|const|let|var)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]));

console.log("1. the lazy file");
ok("on HA_LAZY_FILES", /HA_LAZY_FILES\.setup="setup\.js"/.test(BLK));
ok("sw.js knows it", /\|setup\|/.test(SW));
ok("the ready flag is its last line", /window\._haLazy_setup=true/.test(SET.trim().split("\n").pop()));
{ const a = tops(SET), b = tops(SRC), c = tops(HOUSE); ok("no name shared with index.html or house.js", ![...a].some(n => b.has(n) || c.has(n)), [...a].filter(n => b.has(n) || c.has(n))); }
ok("no doubled name inside it", (() => { const L = [...SET.matchAll(/^(?:function|const|let|var)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]); return new Set(L).size === L.length; })());
ok("the new family's first open goes to it", /typeof wvOpen==="function"\) wvOpen\(\)/.test(SRC));

const W = o => { o = o || {}; const c = { console, Date, JSON, Math, Object, Array, String, Number, isFinite, isNaN, parseInt, parseFloat, setTimeout: () => 0, window: {}, ROSTER: ["rosie", "theo"], cap: k => k.charAt(0).toUpperCase() + k.slice(1), esc: s => String(s),
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry, db: null, svyFam: o.fam || {}, currData: o.curr || { subjects: {} }, archive: o.archive || {}, svyKids: () => ["rosie", "theo"], svyOnNow: () => [], svbFind: () => [], svbLive: () => false,
    nbLevelGrade: k => ({ key: k === "rosie" ? "3" : "K", from: "family" }), nbowHas: () => false, hhLiveRows: () => [], kitMeals: {}, kitPlan: {}, _todayStr: () => o.today || "2027-02-01", daInfo: () => ({ has: {} }), daOldDrills: () => false,
    wcWeekly: cad => cad === "daily" ? 7 : /^wk:/.test(cad) ? 1 : cad === "asneeded" ? .25 : .5, NF_BAND_LIM: [[8, 15], [15, 30], [25, 50], [30, 60], [30, 60]],
    HA_LAZY_FILES: {}, svyDoorHtml: () => "", svyInviteHtml: () => "INVITE", smapIsKidOff: (k, d) => (o.off || []).indexOf(d) >= 0, brkPaused: () => null, gwParseDate: s => new Date(s + "T12:00:00"), renderAll: () => {}, showTab: () => {}, pwMomDayHtml: () => "WEEKS", fsCardHTML: () => "FRESH",
    svyApplyLocal: p => Object.keys(p).forEach(k => { const a = k.split("/").slice(2); let t = c.svyFam; for (let i = 0; i < a.length - 1; i++) t = t[a[i]] = t[a[i]] || {}; if (p[k] === null) delete t[a[a.length - 1]]; else t[a[a.length - 1]] = p[k]; }) };
  if (o.now) { const N = o.now; c.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(N); } static now() { return N; } }; }
  c.HA_LS = { getItem: () => null, setItem: () => {}, removeItem: () => {} }; vm.createContext(c); vm.runInContext(BLK, c); if (o.set !== false) vm.runInContext(SET, c); return c; };
const E = (c, s) => vm.runInContext(s, c);

console.log("2. the plan");
{ const c = W();
  ok("lessons asked for: curriculum first", E(c, "wvRank({want:{lessons:true},have:'books'})")[0] === "curriculum");
  ok("chores can be the first thing", E(c, "wvRank({want:{house:true},have:'books'})")[0] === "chores");
  ok("meals can be the first thing", E(c, "wvRank({want:{food:true}})")[0] === "meals");
  ok("nothing yet: notebooks and drills before curriculum", E(c, "wvRank({want:{},have:'none'}).join()") === "notebooks,drills,curriculum,chores,meals");
  ok("every part is always in it, once", E(c, "['','none','school'].every(h=>new Set(wvRank({want:{own:true,food:true},have:h})).size===5)"));
  E(c, "_wv=wvNew(); _wv.ans={want:{house:true},have:'none',pace:1}; _wv.scr='plan'");
  const h = E(c, "(function(){ svyH=(a,b)=>a+b; svyLabel=t=>'['+t+']'; return WV_VIEW.plan().body; })()");
  ok("'Nothing yet' says what to add beside the app", /a math program and real books/.test(h) && /aren.t meant to be all of school/.test(h));
  ok("the plan says any part can go first", /Start with any part you like/.test(h)); }

console.log("2b. a family that doesn't have every part (FAMPARTS)");
{ const mk = parts => { const c = W({ fam: { plan: { at: 1, order: ["meals", "drills", "curriculum"], want: {} } } }); c.partOn = p => parts.includes(p);
    E(c, "svyH=(a,b)=>a+'. '+b; svyLabel=t=>'['+t+']'; svyPill=(o,k,h)=>h; svyRow3=a=>a.join(''); svyChoice=(o,k,a)=>a+'|'; _wv=wvNew(); wvDraw=()=>{}; wvKeep=()=>{};"); return c; };
  const all = (c, v) => E(c, "(function(){ _wv.scr='" + v + "'; const x=WV_VIEW." + v + "(); return x.body+(x.back||'')+(x.go||''); })()");
  const names = { curriculum: /curriculum|books and classes/i, drills: /drills/i, notebooks: /notebook/i, chores: /chores/i, meals: /meals|dinner/i };
  [["curriculum", "drills"], ["chores", "meals"], ["notebooks"], ["meals"], ["curriculum", "chores"]].forEach(P => { const c = mk(P), off = Object.keys(names).filter(p => !P.includes(p));
    const t = all(c, "hello").replace(/wv\w+\([^)]*\)/g, "") + (P.length > 1 ? all(c, "ask").replace(/Our own books and classes/, "").replace(/wv\w+\([^)]*\)/g, "") : "") + all(c, "plan"), said = off.filter(p => names[p].test(t));
    ok(P.join(" + ") + ": nothing that is off is asked about or offered", !said.length && P.every(p => names[p].test(t)), said);
    ok("  …a tap on one that is off does nothing", E(c, off.map(p => "(_wv.part='',wvPart('" + p + "'),_wv.part==='')").join("&&")));
    ok("  …the order she is offered holds only theirs", E(c, "wvOrder().slice().sort().join()") === P.slice().sort().join() && E(c, "wvRank({want:{food:true},have:'none'}).every(partOn)"));
    ok("  …the next part on Mom's Day too", !off.includes(E(c, "wvNextPart()")));
    ok("  …and the words on the door", !off.some(p => names[p].test(E(c, "wvPartWords()+wvPartWords('your own books and classes')")))); });
  const g = mk(["garden"]); ok("none of the five: no door, no note, and set-up doesn't open", E(g, "svyDoorHtml()+svyInviteHtml()") === "" && E(g, "wvOpen()") === false);
  const e = mk(["curriculum", "drills", "notebooks", "chores", "meals"]), z = W({ fam: { plan: { at: 1, order: ["meals", "drills", "curriculum"], want: {} } } });
  E(z, "svyH=(a,b)=>a+'. '+b; svyLabel=t=>'['+t+']'; svyPill=(o,k,h)=>h; svyRow3=a=>a.join(''); svyChoice=(o,k,a)=>a+'|'; _wv=wvNew(); wvDraw=()=>{}; wvKeep=()=>{};");
  ok("every part, or an app without the switches: the words are what they were", ["hello", "ask", "plan"].every(v => all(e, v) === all(z, v)) && /Three parts\. Use what fits/.test(all(z, "hello")) && /Chores and meals are here too\. You can start with those instead\./.test(all(z, "hello")) && /The order is yours\. Chores or meals can come first, and you can leave any part out\./.test(all(z, "plan")) &&
    E(z, "wvPartWords()") === "Curriculum, notebooks, drills, chores and meals, one part at a time." && E(z, "wvPartWords('your own books and classes')") === "Your own books and classes, notebooks, drills, chores and meals. Start with one. The rest waits until you\u2019re ready."); }

console.log("3. a class row");
{ const c = W({ curr: { subjects: { rosie: { math: { display: "Math" } } } } });
  E(c, "_wv=wvNew(); _wv.days=['Mon','Tue','Wed','Thu','Fri']; _wv.kid='rosie'; row=(s,x)=>Object.assign({i:_wv.n++,s:s,name:'',tot:'',at:'',days:null,min:30,mom:'maybe',kind:'',time:''},x||{});");
  const bad = (s, x) => E(c, "(function(){ const r=row('" + s + "'," + JSON.stringify(x || {}) + "); _wv.kids.rosie.rows=[r]; return wvRowBad('rosie',r); })()");
  ok("a plain subject is fine", bad("science") === "");
  ok("one that is in the app already is named", /already in the app for Rosie/.test(bad("math")));
  ok("on lesson 9 with no total asks how many", /How many lessons/.test(bad("science", { at: "9" })));
  ok("on lesson 40 of 30 is caught", /can.t be on 40/.test(bad("science", { at: "40", tot: "30" })));
  ok("Other needs a name", /name/.test(bad("other")));
  E(c, "_wv.kids.rosie.rows=[row('science'),row('reading'),row('math',{name:'Saxon 3'})]; _wv.kids.theo.rows=[row('science'),row('reading'),row('math',{name:'Saxon 3'})];");
  ok("science for both is offered as a family class, reading with no book is not", E(c, "wvSame().map(o=>o.name).join()") === "Science,Saxon 3", E(c, "wvSame().map(o=>o.name)"));
  E(c, "wvJoin(0)"); ok("Yes: one family class, off both lists", E(c, "_wv.fam.length===1&&_wv.fam[0].kids.length===2&&!_wv.kids.rosie.rows.some(r=>r.s==='science')&&!_wv.kids.theo.rows.some(r=>r.s==='science')"));
  E(c, "wvApart(0)"); ok("No: not asked again", E(c, "wvSame().length") === 0);
  ok("a copied list never copies the book", E(c, "(function(){ _wv.kids.theo.rows=[]; _wv.kid='theo'; wvCopy('rosie'); return _wv.kids.theo.rows.every(r=>!r.name&&!r.tot); })()")); }

console.log("4. chores fit the minutes");
{ const c = W(); E(c, "_wv=wvNew(); NF_BAND_LIM; R=[]; for(let a=0;a<4;a++) for(let i=0;i<5;i++) R.push({id:a+'_'+i,who:'rosie',on:true,at:['Kitchen','Bathroom','Living room','Rosie\\u2019s room'][a],cad:i<3?'daily':'wk:'+i,min:5}); R.push({id:'p',who:'rosie',on:true,pet:true,at:'Pets',cad:'daily',min:20}); wvChTrim(R);");
  const m = E(c, "R.filter(r=>r.on&&!r.pet).reduce((a,r)=>a+r.min*wcWeekly(r.cad)/7,0)");
  ok("no more than her 25 minutes", m <= 25.01, m); ok("and not a bare list", m >= 20, m);
  ok("a job from every room", E(c, "new Set(R.filter(r=>r.on&&!r.pet&&r.cad==='daily').map(r=>r.at)).size") === 4, E(c,"R.filter(r=>r.on).map(r=>r.at+r.id)"));
  ok("a pet still gets fed", E(c, "R.filter(r=>r.pet&&r.on).length") === 1);
  E(c, "R.forEach(r=>{r.on=true;}); wvCh().dec={'2_4':{on:true,who:'rosie'}}; wvChTrim(R)"); ok("one she ticked herself stands", E(c, "R.find(r=>r.id==='2_4').on") === true); }

console.log("5. the waves");
{ const now = new Date("2027-02-01T08:30:00-05:00").getTime(), d0 = new Date("2027-01-07T12:00:00-05:00").getTime();
  const wk = (n, mon, rate) => { const o = { weekLabel: "Week " + n, tasks: [], dates: {}, checked: {} }; ["monday", "tuesday", "wednesday", "thursday", "friday"].forEach((d, i) => { const x = new Date(mon + "T12:00:00"); x.setDate(x.getDate() + i); o.dates[d] = x.toLocaleDateString("en-US", { month: "short", day: "numeric" }); for (let j = 0; j < 6; j++) { const id = n + "_" + i + "_" + j; o.tasks.push({ id, who: j % 2 ? "rosie" : "theo", day: d }); if (i / 5 < rate) o.checked[id] = true; } }); return o; };
  const plan = (part, x) => ({ plan: Object.assign({ at: d0, order: ["curriculum", "notebooks", "drills", "chores", "meals"], part: part || { curriculum: { st: "on", at: d0 } } }, x || {}) });
  const run = o => { const c = W(Object.assign({ now, set: false }, o)); return E(c, "JSON.parse(JSON.stringify(wvWave()))"); };
  const good = { a: wk(1, "2027-01-11", 1), b: wk(2, "2027-01-18", .8), c: wk(3, "2027-01-25", .6) };
  let r = run({ fam: plan(), archive: good }); ok("three good weeks offer the next part", r && r.kind === "good" && r.next === "notebooks" && r.plan === 15 && r.done === 12, r);
  ok("two weeks: not yet", run({ fam: plan(), archive: { a: good.b, c: good.c } }) === null);
  ok("weeks from before the part was added don't count", run({ fam: plan({ curriculum: { st: "on", at: new Date("2027-01-20T12:00:00-05:00").getTime() } }), archive: good }) === null);
  r = run({ fam: plan(), archive: { a: good.a, b: good.b, c: wk(3, "2027-01-25", .2) } }); ok("a hard week adds nothing", r && r.kind === "hard", r);
  ok("We're fine puts the hard card away", run({ fam: plan(null, { hard: "c" }), archive: { a: good.a, b: good.b, c: wk(3, "2027-01-25", .2) } }) === null);
  ok("Not yet waits", run({ fam: plan(null, { not: now - 5 * 86400000 }), archive: good }) === null);
  ok("and asks again after two weeks", (run({ fam: plan(null, { not: now - 15 * 86400000 }), archive: good }) || {}).kind === "good");
  r = run({ fam: plan(), archive: { a: good.a, b: good.b, c: wk(3, "2027-01-25", .4) }, off: ["2027-01-28", "2027-01-29"] }); ok("sick days are left out", r && r.kind === "good" && r.plan === 13, r);
  ok("a part she left out is not offered", (run({ fam: plan({ curriculum: { st: "on", at: d0 }, notebooks: { st: "skip", at: d0 } }), archive: good }) || {}).next === "drills");
  r = run({ fam: plan({ chores: { st: "on", at: d0 } }) }); ok("chores only: asked how it is going, never told school got done", r && r.kind === "ask" && r.part === "chores", r);
  ok("meals only, first weeks: nothing yet", run({ fam: plan({ meals: { st: "on", at: now - 10 * 86400000 } }) }) === null);
  ok("no plan: nothing at all", run({ fam: { doneAt: 1 }, archive: good }) === null);
  let c = W({ now, set: false, fam: { doneAt: 1 } }); ok("no plan: the page is as it was", E(c, "svyInviteHtml()+fsCardHTML()+pwMomDayHtml()") === "INVITEFRESHWEEKS");
  c = W({ now, set: false, fam: plan({ chores: { st: "on", at: d0 } }) }); ok("chores only: no ask to start school weeks", E(c, "pwMomDayHtml()") === ""); ok("the ready button is there", /ready for the next thing/.test(E(c, "svyInviteHtml()")));
  c = W({ now, set: false, mom: false, fam: plan(), archive: good }); ok("not Mom: no card, no button", E(c, "wvCardHtml()+svyInviteHtml()") === ""); }

console.log("6. the writes");
{ const refs = [...(BLK + SET).matchAll(/db\.ref\(([^)]*)\)\.(set|update|remove|transaction)/g)].map(m => m[1] + " " + m[2]);
  ok("no whole-node set", !refs.some(x => / set$/.test(x) && !/settings\/setup\/plan\/|config\/rules\/saturdayOverflow"|curriculum\/(dayCap|momVerifyKid)\/"\+k|config\/momLoop\/(order|startMode)"|config\/helpers\/"\+id|curriculum\/subjects\/"\+k\+"\/"\+x\+"\/stickyWith"|settings\/pages\/helpers"|calendar\/(holidays|coops)\/"\+id|bills\/"\+bid|^p set$/.test(x)), refs);
  const puts = [...SET.matchAll(/[;{ ]put\("([^"]+)"/g)].map(m => m[1]).sort();   // the two "p" writers: how the house runs, and a turn's own week
  ok("how the house runs: each answer its own leaf (the prize list whole, and only when there is none)", puts.join() === "config/choreVerify/,config/rewards,config/routineRules/schoolWaits,config/storeCfg/open,settings/spotCheck/penalty/on,settings/stars/spin,settings/stars/use" && /if\(!wvHasShop\(\)\)\{ const B=wvStarBuys\(\)/.test(SET), puts);
  ok("a practice run saves nothing", /if\(!db\|\|_dryRun\(\)\)\{ _wv\.saved=\{dry:true/.test(SET) && (SET.match(/_wv\.saved=\{dry:true/g) || []).length === 2);
  ok("every save waits for Mom", /function wvSavePart\(\)\{\n  if\(!momHere\(\)/.test(SET) && /_wv\.saved\|\|!momHere\(\)\) return false/.test(SET));
  ok("a grade picked in set-up counts for chores", /function wcGradeOf[^\n]*nbLevelGrade\(k\)/.test(HOUSE));
  ok("a child who is going keeps every answer she did not touch", /const going=Object\.keys\(d\.live\)\.length>0/.test(SET) && /if\(!was&&!going\)/.test(SET) && /if\(d\.has&&on&&!was\) return;/.test(SET) && /if\(!d\.has\) SVM_ROWS/.test(SET));
  ok("the start tap is held to the subjects she picked, and put back", /gruPlan=function\(c\)\{ return mine\(g0\(c\)\); \}/.test(SET) && /gruPlan=g0; pkuPlan=p0; \}/.test(SET));
  ok("no swap picture on a kid's page (the tick carries it)", !/\u{1F500}/u.test(BLK + SET)); }

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
