/* test_unit_nb_label.js
 * Node tests — 📓 UNITNBLABEL: the Units tab says "own pages" instead of "notebook off" on a ready-made path whose cards the
 * notebook's own pages follow (Adrienne 2026-12-25, "lets get the brand new families scores up on these"; the walks as a
 * brand-new 3rd–4th and 5th–6th family: 18 of 20 units read "notebook off" while their pages printed).
 *
 *   1. wiring: one UNITNBLABEL block in the Units tab and three changed lines; it writes nothing and names no unit or kid
 *   2. the rule: a ready-made path that comes with its block off reads "own pages"; turned on → "on"; a unit that comes
 *      with its block on and was turned off, a family's own unit, a unit with no stages → "off" as before
 *   3. the row and the child's chip say so; the switch is the same tap
 *
 * Reads the index.html beside it. Writes nothing; no network.
 */
const fs = require("fs"), path = require("path");
const DIR = __dirname, src = require("./test_fixtures/unit_look_out.js").out(fs.readFileSync(path.join(DIR, "index.html"), "utf8"));   // UNITLOOK (2026-12-29) redraws the Units pages one child at a time: taken out first, so this checks the older page it falls back to; test_unit_look.js checks the new one
const HoweGeo = require(path.join(DIR, "geo.js")), FIX = require(path.join(DIR, "test_fixtures", "unit_nb_label_out.js"));
const OLD = FIX.out(require(path.join(DIR, "test_fixtures", "new_fam_left_out.js")).out(src));   // 🧹 NEWFAMLEFT (2026-12-26, test_new_fam_left.js) asks unblOwn for the Notebook tab's 🧩 list: taken out first
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 700) : "")); } }
const c0 = src.indexOf("// UNITNBLABEL_START"), c1 = src.indexOf("// UNITNBLABEL_END"), blk = src.slice(c0, c1), code = blk.replace(/^\/\/.*$/gm, "");
const fn = (S, name) => { const i = S.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < S.length; j++) { const c = S[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return S.slice(i, j + 1); };

function world() {
  const a = src.indexOf("// STARTER_UNITS_START"), b = src.indexOf("// STARTER_UNITS_END");
  const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const G = { masteryData: {}, currData: { subjects: {} }, unitStudies: {}, window: { HoweGeo }, built: 0 };
  const api = new Function("G", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; let masteryKid="kid"; let unitOpenId=null; const notebookSettings={};
    const window=G.window; const db=null;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null };
    function mastDefKeyOk(n){ return !/[.$#\\[\\]\\/]/.test(n); } function mastGateChapter(){ return null; }
    function haLazyLoad(){ return Promise.reject(new Error("no loader")); }
    function mastTierAtLeast(){ return false; } function _nbActKeys(){ return []; } function _unitActs(){ return []; } function nbUnitDays(){ return {}; }
    ${VOCAB}
    ${src.slice(a, b)}
    ${blk}
    return { STARTER_UNITS, unblOwn, unblTip };`)(G);
  return api;
}

console.log("── 1. wiring ──");
ok("one UNITNBLABEL block, dated, inside the Units tab's block, just before the row it serves", c0 > 0 && c1 > c0 && src.indexOf("// UNITNBLABEL_START", c0 + 1) < 0 && /2026-12-25/.test(blk) && src.slice(c1).indexOf("// UNITNBLABEL_END\nfunction utsRowHTML(u,isMom){") === 0 && c1 < src.indexOf("// UNITSTAB_END"));
ok("the fixture takes it out whole (the block and three lines), and a tree without it is returned as it is", !/unbl[A-Z]|_unblShip|UNITNBLABEL/.test(OLD) && FIX.out(OLD) === OLD && OLD !== src && /\\u\{1F4D3\} notebook '\+\(u\.nbInsert!==false\?'on':'off'\)/.test(OLD));
ok("it writes nothing (no db.ref / .set( / .update( / storage)", !/db\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(blk));
ok("it names no kid and no unit: the rule reads each ready-made unit's own record", !/\b(Julian|Lincoln|Ellis|Lucy|Sara|Sarah|Caleb|Taylor|Andrew|Makenzie|Melanie)\b/.test(code) && !/_path\b|["'][a-z]+_[a-z_]+["']/.test(code));
ok("no 🔀 in the block", blk.indexOf("\u{1F500}") < 0);
ok("outside the block the helpers are used only in the two Units tab functions", (() => { const rest = require(path.join(DIR, "test_fixtures", "new_fam_left_out.js")).out(src.slice(0, c0) + src.slice(c1)); const n = (rest.match(/unbl(?:Own|Tip)\(/g) || []).length; const row = fn(src, "utsRowHTML"), kid = fn(src, "utsKidHTML"); return n === ((row + kid).match(/unbl(?:Own|Tip)\(/g) || []).length && n === 7; })());

console.log("── 2. the rule ──");
{ const w = world(), S = w.STARTER_UNITS, rec = id => S[id]();
  const all = Object.keys(S).map(id => { try { return rec(id); } catch (e) { return null; } }).filter(u => u && !u._shell);
  const own = all.filter(u => w.unblOwn(u)), offShip = all.filter(u => u.nbInsert === false);
  ok("ready-made paths that come with their block off read \"own pages\" (" + own.length + " of the " + offShip.length + " that come with it off)", own.length >= 20 && own.every(u => u.nbInsert === false && u.stages && u.stages.length), own.length);
  const geo = rec("geography_path");
  ok("the Geography Path comes with its block on: \"on\"; turned off by Mom it reads \"off\"", geo.nbInsert !== false && !w.unblOwn(geo) && !w.unblOwn(Object.assign({}, geo, { nbInsert: false })));
  const one = own[0];
  ok("a path with its own pages, once Mom turns its block on, reads \"on\"", w.unblOwn(one) && !w.unblOwn(Object.assign({}, one, { nbInsert: true })) && !w.unblOwn(Object.assign({}, one, { nbInsert: undefined })));
  ok("a family's own unit that is off reads \"off\" (no ready-made record)", !w.unblOwn({ id: "thanksgiving", title: "Thanksgiving", nbInsert: false }) && !w.unblOwn({ id: "x", starter: "not_a_unit", nbInsert: false }));
  const flat = all.filter(u => u.nbInsert === false && !(u.stages && u.stages.length));
  ok("a ready-made unit with no stages that comes off still reads \"off\"", flat.every(u => !w.unblOwn(u)), flat.map(u => u.id));
  const inCode = all.filter(u => u.nbInsert === false && u.cardsInCode);
  ok("a unit whose cards are not in its record (no notebook page reads them) still reads \"off\"", inCode.length >= 1 && inCode.every(u => !w.unblOwn(u)), inCode.map(u => u.id));
  ok("the family's saved copy is what is read for on/off (a copy is matched by its starter id, whatever its own id)", w.unblOwn(Object.assign({}, one, { id: "copy_of_it" })));
  ok("nothing, null or a kid's name does not throw", !w.unblOwn(null) && !w.unblOwn(undefined) && !w.unblOwn({}));
  ok("the tip says why for such a path, and is the old tip for any other unit", /own pages follow its cards/.test(w.unblTip(one)) && w.unblTip(geo) === "In the kids\u2019 printed notebooks");
}

console.log("── 3. the row and the child's chip ──");
{ const row = fn(src, "utsRowHTML"), kid = fn(src, "utsKidHTML");
  ok("Mom's switch on a unit's row: on · own pages · off; the same tap (unitToggleNbInsert)", /\(nbOn\?'on':unblOwn\(u\)\?'own pages':'off'\)/.test(row) && /unitToggleNbInsert\(/.test(row) && /title="'\+utsEsc\(unblTip\(u\)\)\+'"/.test(row));
  ok("a kid's view of the row shows \"📓 off\" only for a unit that is really off", /else if\(!nbOn&&!unblOwn\(u\)\) h\+=/.test(row));
  ok("a child's unit card: \"notebook: own pages\" in the on colours, else notebook on / off as before", /\(unblOwn\(u\)\?'notebook: own pages':'notebook '\+\(u\.nbInsert!==false\?'on':'off'\)\)/.test(kid) && (kid.match(/\(u\.nbInsert!==false\|\|unblOwn\(u\)\)/g) || []).length === 2);
  ok("the day chips still ride on the same chip", /unblOwn\(u\)\?'notebook: own pages':[^;]*\+\(nbDays\.length\?/.test(kid));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
