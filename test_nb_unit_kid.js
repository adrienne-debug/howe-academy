/*
 * 🧒 NBUNITKID — one kid picked → only that kid on a unit's page; 📓 Notebooks and 📚 Units share the pick (Andrew's ask
 * 2026-12-13: "if I have one kid clicked, it just has their data in the unit section so I can see exactly what they are working on
 * and only their settings"). Runs the REAL renderUnitDetail, ukBookHtml, the NBUNITKID block, utsSet and nbSelectKid from
 * index.html over a made-up family (kids pip, wren, moss), with the rest of the unit page stubbed to tag each kid it is asked about.
 *   1. 📚 All units (and 🏡 Family) → the unit page shows every kid, byte for byte the page without NBUNITKID
 *   2. a kid's tab → only that kid: enroll button, check-up rows, Up next, Sprints, Activities, Pacing plan, the unit book, the dots;
 *      a "Showing <kid> only · Show all kids" bar; Show all kids → the every-kid page of the same unit
 *   3. the pick is shared: Notebooks' kid → Units' tab; Units' kid tab → Notebooks' kid; 📚 All units / 🏡 Family leave Notebooks be
 *   4. no Firebase writes, no dialogs, no kid's name in the block
 *   run: node test_nb_unit_kid.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = require("./test_fixtures/unit_look_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // UNITLOOK (2026-12-29) redraws the Units pages one child at a time: taken out first, so this checks the older page it falls back to; test_unit_look.js checks the new one
const OUT = require(path.join(__dirname, "test_fixtures", "nb_unitkid_out.js")).out;
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };

const fn = (src, name) => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
const cut = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); return (i < 0 || j < 0) ? "" : src.slice(i, j + b.length); };

const STUBS = `
var ROSTER=["pip","wren","moss"], KID_COLOR={pip:"#f00",wren:"#0f0",moss:"#00f"}, NB_KIDS=[{k:"pip",label:"Pip"},{k:"wren",label:"Wren"},{k:"moss",label:"Moss"}];
var nbSelectedKid="pip", unitOpenId=null, MAST_SHAPE_SIDES={}, MOM=true, RENDERS=[], WRITES=[];
var db={ ref:function(p){ return { set:function(){ WRITES.push(p); }, update:function(){ WRITES.push(p); }, remove:function(){ WRITES.push(p); } }; } };
var document={ getElementById:function(id){ return id==="content"?{innerHTML:""}:null; } };
function alert(){ WRITES.push("alert"); } function confirm(){ WRITES.push("confirm"); return true; } function prompt(){ WRITES.push("prompt"); return null; }
function cap(s){ s=String(s||""); return s.charAt(0).toUpperCase()+s.slice(1); }
function momHere(){ return MOM; }
function renderUnits(){ RENDERS.push("units"); } function renderNotebook(){ RENDERS.push("notebook"); }
function _unitMomLockHtml(){ return ""; } function _unitPicsBtnHtml(){ return ""; }
function _unitStagedEnrollPending(){ return false; } function _unitStageRowsHtml(){ return ""; }
function ckwRowsHtml(u,roster){ return roster.map(function(k){ return "[ckw:"+k+"]"; }).join(""); }
function udpRowsHtml(u,roster){ return roster.map(function(k){ return "[udp:"+k+"]"; }).join(""); }
function envtDetailHtml(u,kids){ return kids.map(function(k){ return "[envt:"+k+"]"; }).join(""); }
function unitPlanNudges(u,k){ return [{k:k}]; } function _unitNudgeChipsFor(k){ return "[nudge:"+k+"]"; }
function unitSprintRounds(u,k){ return [{unlocked:true,key:"r1",label:"Round",logLabel:"L",ready:1,total:2}]; } function unitSprintEtaDays(){ return {}; }
function unitSprintBest(){ return null; } function _unitEtaLbl(){ return ""; }
function _unitActs(u){ return u.activities||[]; } function unitActPoints(){ return 5; } function _nbActKeys(){ return []; }
function _unitPlanFired(){ return false; } function _unitSafeKey(k){ return k; } function _unitWhenLabel(){ return "when"; }
function unitCardFace(){ return null; } function unitFaceHTML(){ return ""; }
function unitCardStatus(k){ return {lbl:"dot-"+k,c:"#000"}; }
function ukHasCards(){ return false; } function ukWordsOn(){ return false; }
`;
function world(src) {
  const code = STUBS + "\n" + cut(src, "// UNITSTAB_START", "// UNITSTAB_END") + "\n" + cut(src, "// NBUNITKID_START", "// NBUNITKID_END") + "\n" +
    fn(src, "renderUnitDetail") + "\n" + fn(src, "ukBookHtml") + "\n" + fn(src, "nbSelectKid") + "\n" +
    "this.setTab=function(t){ utsTab=t; }; this.getTab=function(){ return utsTab; }; this.getNb=function(){ return nbSelectedKid; }; this.setNb=function(k){ nbSelectedKid=k; };";
  const ctx = { console }; vm.createContext(ctx); vm.runInContext(code, ctx); return ctx;
}
const UNIT = () => ({ id: "birds", title: "Birds", emoji: "🐦", desc: "Our birds.", enrolled: { pip: true, wren: true, moss: true },
  activities: [{ key: "nest", title: "Build a nest" }], plan: [{ key: "p1", activity: "nest", when: {} }],
  decks: [{ key: "Birds", cards: [{ name: "Robin", order: 1 }, { name: "Jay", order: 2 }] }] });

const F = world(SRC), B = world(OUT(SRC));
const kidsIn = (h, tag) => ["pip", "wren", "moss"].filter(k => h.indexOf("[" + tag + ":" + k + "]") >= 0);
const enrollBtns = h => ["pip", "wren", "moss"].filter(k => h.indexOf("unitEnroll('birds','" + k + "',1)") >= 0);
const sprintKids = h => ["pip", "wren", "moss"].filter(k => h.indexOf("unitGoSprint('" + k + "'") >= 0);
const actKids = h => ["pip", "wren", "moss"].filter(k => h.indexOf("unitActivityDone('birds','" + k + "','nest')") >= 0);
const planKids = h => ["P", "W", "M"].filter(c => h.indexOf(">" + c + ": ") >= 0);
const dots = h => ["pip", "wren", "moss"].filter(k => h.indexOf("dot-" + k) >= 0);
const books = h => ["pip", "wren", "moss"].filter(k => h.indexOf("ukPrintBook('birds','" + k + "')") >= 0);

console.log("── 0 · the control ──");
ok("the fixture takes NBUNITKID out completely", !/NBUNITKID|nuk[A-Z]/.test(OUT(SRC)) && SRC.split("// NBUNITKID_START").length === 2);

console.log("\n── 1 · every kid when no kid is picked ──");
["all", "fam"].forEach(t => {
  F.setTab(t); B.setTab(t);
  const hf = F.renderUnitDetail(UNIT()), hb = B.renderUnitDetail(UNIT());
  ok(t + ": the unit page is byte for byte the page without NBUNITKID", hf === hb);
  ok(t + ": every kid on it (enroll, check-up, Up next, Sprints, Activities, Pacing plan, dots, unit book)",
    enrollBtns(hf).length === 3 && kidsIn(hf, "ckw").length === 3 && kidsIn(hf, "nudge").length === 3 && sprintKids(hf).length === 3 &&
    actKids(hf).length === 3 && planKids(hf).length === 3 && dots(hf).length === 3 && books(F.ukBookHtml(UNIT(), String)).length === 3);
  ok(t + ": no “Showing … only” bar", hf.indexOf("data-nuk-bar") < 0);
});

console.log("\n── 2 · a kid's tab → only that kid ──");
["pip", "wren", "moss"].forEach(k => {
  F.setTab(k);
  const h = F.renderUnitDetail(UNIT()), one = [k];
  ok(k + ": enroll button, check-up rows, deck ticks, envt, Up next — " + k + " only",
    JSON.stringify(enrollBtns(h)) === JSON.stringify(one) && JSON.stringify(kidsIn(h, "ckw")) === JSON.stringify(one) &&
    JSON.stringify(kidsIn(h, "udp")) === JSON.stringify(one) && JSON.stringify(kidsIn(h, "envt")) === JSON.stringify(one) &&
    JSON.stringify(kidsIn(h, "nudge")) === JSON.stringify(one));
  ok(k + ": Sprints, Activities, Pacing plan, card dots — " + k + " only",
    JSON.stringify(sprintKids(h)) === JSON.stringify(one) && JSON.stringify(actKids(h)) === JSON.stringify(one) &&
    JSON.stringify(planKids(h)) === JSON.stringify([k[0].toUpperCase()]) && JSON.stringify(dots(h)) === JSON.stringify(one));
  ok(k + ": the unit book prints " + k + "'s only", JSON.stringify(books(F.ukBookHtml(UNIT(), String))) === JSON.stringify(one));
  ok(k + ": a “Showing " + k[0].toUpperCase() + k.slice(1) + " only · Show all kids” bar", h.indexOf("data-nuk-bar") > 0 && h.indexOf("Showing <b>" + k[0].toUpperCase() + k.slice(1) + "</b> only") > 0 && h.indexOf('onclick="nukAllKids()"') > 0);
});
{ F.setTab("wren"); const u = UNIT(); u.enrolled = { pip: true };
  const h = F.renderUnitDetail(u);
  ok("a kid not in the unit: only the + Wren button to add them; no other kid's rows", JSON.stringify(enrollBtns(h)) === '["wren"]' && sprintKids(h).length === 0 && actKids(h).length === 0 && dots(h).length === 0); }
{ F.setTab("moss"); F.RENDERS.length = 0; F.unitOpenId = "birds"; F.nukAllKids();
  ok("Show all kids → 📚 All units' view of the same unit (the unit stays open, the page redraws)", F.getTab() === "all" && F.unitOpenId === "birds" && F.RENDERS.join() === "units");
  const h = F.renderUnitDetail(UNIT()); ok("…and it shows every kid again", enrollBtns(h).length === 3 && h.indexOf("data-nuk-bar") < 0); }
{ F.setTab("nobody"); ok("a tab that isn't a kid of this family → every kid", enrollBtns(F.renderUnitDetail(UNIT())).length === 3); }

console.log("\n── 3 · one pick for 📓 Notebooks and 📚 Units ──");
{ F.setTab("all"); F.setNb("pip"); F.nbSelectKid("moss");
  ok("Notebooks ▸ Moss → Units opens on Moss's tab, the notebook redraws", F.getNb() === "moss" && F.getTab() === "moss" && F.RENDERS.slice(-1)[0] === "notebook");
  F.utsSet("wren"); ok("Units ▸ Wren → Notebooks is on Wren", F.getTab() === "wren" && F.getNb() === "wren");
  F.utsSet("all"); ok("Units ▸ 📚 All units → Notebooks stays on Wren", F.getTab() === "all" && F.getNb() === "wren");
  F.utsSet("fam"); ok("Units ▸ 🏡 Family → Notebooks stays on Wren", F.getNb() === "wren");
  F.NB_KIDS = [{ k: "pip" }]; F.utsSet("moss"); ok("a kid with no notebook → Notebooks keeps its own kid", F.getNb() === "wren" && F.getTab() === "moss");
  F.setTab("all"); F.ROSTER = ["pip", "wren"]; F.nbSelectKid("zed"); ok("a notebook kid not on the roster → Units stays as it was", F.getTab() === "all"); }

console.log("\n── 4 · house rules ──");
{ const blk = cut(SRC, "// NBUNITKID_START", "// NBUNITKID_END");
  ok("no db call, no dialogs in the block", !/\bdb\b|\.ref\(|alert\(|confirm\(|prompt\(/.test(blk));
  ok("no kid's name in the block's code", !/"(lincoln|ellis|lucy|julian)"/i.test(blk));
  ok("nothing was written while rendering and switching", F.WRITES.length === 0);
  ok("no 🔀 anywhere in index.html", SRC.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
