// 📄 NBPAPER — the Look back choice on the Notebook tab, and a notebook with no drills (2026-12-27). Run: node test_nb_paper.js
"use strict";
const fs = require("fs"), path = require("path"), SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n, d) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (d === undefined ? "" : "  → " + JSON.stringify(d).slice(0, 400))); } };
const A = SRC.indexOf("// NBPAPER_START"), Z = SRC.indexOf("// NBPAPER_END"), BLOCK = SRC.slice(A, Z);
ok(A > 0 && SRC.split("// NBPAPER_START").length === 2 && /\(typeof nbPaperRowHtml==="function"\)\?nbPaperRowHtml\(kid\)/.test(SRC), "one block, and its row is on the 🎛 Customize card");
const world = (o) => { o = o || {}; const W = { writes: [], wk: "week1", drill: [] };
  const code = `var notebookSettings={rosie:${JSON.stringify(o.ns || {})}}, masteryData={rosie:${JSON.stringify(o.items || [])}}, tab="units", mom=${o.mom !== false}, dry=${!!o.dry}, _haMastReady=${o.ready !== false};
    var HA_LS={setItem:function(){}}, db={ref:function(p){return {set:function(v){W.writes.push(["set",p,v]);},update:function(v){W.writes.push(["update",p,v]);},remove:function(){W.writes.push(["remove",p]);}};}};
    function momHere(){return mom;} function _dryRun(){return dry;} function esc(s){return String(s);} function cap(s){return s;} function nbTargetWk(){return W.wk;}
    function mastBankEligible(k,d){return ${JSON.stringify(o.bank || {})}[d]||[];} function mastGetDef(k,n){return "back of "+n;}
    function haNbContext(k){return {masteryItems:masteryData[k].slice(),kid:k};} function luWordsPersistCursor(k,out){W.saved=(W.saved||0)+1;}
    function saAfterDrill(k){W.drill.push(masteryData[k].filter(function(i){return i.status==="active";}).length);}
    ${BLOCK}
    return {ctx:haNbContext,save:function(){luWordsPersistCursor("rosie",{});},set:nbSetLookBack,hard:nbPaperHard,row:nbPaperRowHtml,last:nbPaperLast,ns:function(){return notebookSettings.rosie;},md:function(){return masteryData.rosie;}};`;
  W.T = new Function("W", code)(W); return W; };
const card = (d, p, st) => ({ id: d + p, subject: d, prompt: p, answer: p, status: st || "introduction", tier: "daily", drop_count: 3 });
const ITEMS = ["a", "b", "c"].map((p) => card("Science", p)).concat(card("Science", "old", "active")), BANK = { Science: "a b c d e f g h i j k l m n o p q r s t u v w x y z".split(" ") };
const fresh = (c) => c.masteryItems.filter((x) => x.status === "introduction").map((x) => x.prompt).join("");
{ const W = world({ items: ITEMS, bank: BANK }), was = JSON.stringify(W.T.md()), c = W.T.ctx("rosie"); W.T.save();
  ok(!("lookBack" in c) && c.masteryItems.length === 4 && !W.writes.length && W.saved === 1, "nothing saved: the notebook is handed exactly what it was, and nothing is written"); }
{ const W = world({ items: ITEMS, bank: BANK, ns: { lookBack: "paper" } }), was = JSON.stringify(W.T.md()), log = [], back = {};
  for (let i = 1; i <= 18; i++) { W.wk = "week" + (i + (i > 5 ? 3 : 0)); const c = W.T.ctx("rosie"); log.push(fresh(c)); c.masteryItems.forEach((x) => { if (x.lookBack && x.lookBack !== "wait") (back[x.prompt] = back[x.prompt] || []).push(i); }); W.T.save(); if (i === 4) { W.writes.length = 0; W.again = fresh(W.T.ctx("rosie")); W.T.save(); } }
  ok(log.slice(0, 9).join() === "abc,def,ghi,jkl,mno,pqr,stu,vwx,yz" && log[9] === "", "each notebook takes the next three cards, the bank's after the child's own", log);
  ok(back.a.join() === "2,4,8,16" && back.d.join() === "3,5,9,17", "and they are up again 1, 3, 7 and 15 notebooks later, three weeks off or not", back.a);
  ok(W.again === "jkl" , "a reprint has the same new cards and moves nothing"); ok(JSON.stringify(W.T.md()) === was && !W.writes.some((w) => /^mastery/.test(w[1])), "the child's cards are never written");
  ok(W.drill.length === 18 && W.drill[0] === 4, "after each printed week the drills' own next-stage rule looks at the cards that have had their week", W.drill.slice(0, 3)); }
{ const W = world({ items: ITEMS, bank: BANK, ns: { lookBack: "paper" } }); W.T.save(); ok(W.writes.length === 1 && W.writes[0][0] === "update" && W.writes[0][1] === "notebookSettings/rosie/paper" && W.writes[0][2]["weeks/week1"] === 1 && Object.keys(W.writes[0][2]).length === 4, "one targeted update: the week's place and its cards", W.writes);
  W.writes.length = 0; W.T.hard("rosie", 0); ok(W.writes.length === 1 && W.writes[0][1] === "notebookSettings/rosie/paper/hard/1_Science", "What was hard: one tap, one field");
  const m = []; for (let i = 2; i <= 5; i++) { W.wk = "week" + i; m.push(W.T.ctx("rosie").masteryItems.filter((x) => x.lookBack === "missed" && x.recentMiss > 0).map((x) => x.prompt).join("")); W.T.save(); } ok(m.join() === "abc,abc,abc,", "that week's cards come back for three notebooks, then wait their turn", m); }
{ const W = world({ items: ITEMS, bank: BANK, ns: { lookBack: "paper" }, dry: true }); W.T.save(); W.T.set("rosie", "off"); ok(!W.writes.length, "?dryrun=1: nothing is written"); const V = world({ items: ITEMS, ns: { lookBack: "paper" }, ready: false }); V.T.save(); ok(!V.writes.length, "nor before the cards have loaded"); }
{ const W = world({ items: ITEMS, mom: false }); W.T.set("rosie", "paper"); ok(!W.writes.length && W.T.row("rosie") === "", "Mom only"); const V = world({ items: ITEMS }); V.T.set("rosie", "off"); ok(V.T.ctx("rosie").lookBack === false && V.writes[0][0] === "set", "Off: no box"); V.T.set("rosie", ""); ok(!("lookBack" in V.T.ctx("rosie")) && V.writes[1][0] === "remove" && !("lookBack" in V.T.ns()), "From the drills: the field is removed");
  ok((V.T.row("rosie").match(/aria-pressed="true"/g) || []).length === 1 && /From the drills/.test(V.T.row("rosie")), "three choices, one of them on"); }
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
