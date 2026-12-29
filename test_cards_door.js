/*
 * Node tests — CARDSDOOR: a kid's study cards are changed only on Mom's Day (her words 2026-12-29: "yes only in moms day drill cards").
 * Runs every card-changing function on the regular Mastery page and on Mom's Day's, and counts what would be written.
 *   run:  node test_cards_door.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const FNS = ["mdFrameOn", "mastListMove", "mastListDelete", "mastListEditItem", "mastListEditText", "mastListEditSlot", "mastListSetKnowledgeType", "mastListSetSprint", "mastEditOpen", "mastEditSave", "mastEditDelete"];
const CODE = cut("// CARDSDOOR_START", "// CARDSDOOR_END") + FNS.map(slice).join("\n");
function world(mom, tab, frame) {
  const w = [], c = { tab, mdFrameTab: frame, momHere: () => mom, masteryKid: "taylor", confirm: () => true, alert() {}, JSON, Math, Object, Array, String,
    masteryData: { taylor: [{ id: "a", prompt: "cat", subject: "Words", tier: "weekly", status: "active", next_due: 9, tally_dots: 5 }, { id: "b", prompt: "dog", subject: "Words", tier: "daily", status: "introduction", tally_dots: 1 }] },
    MAST_TIER_INT: { daily: 1, every_other_day: 2, weekly: 5 }, mastGetPrintNum: () => 3, mastStampNextDue() {}, mastDrillSettings: () => ({ ladder: ["every_other_day", "weekly"] }), mastIntroDotsFor: () => 5,
    mastPutCards: (k, items, cards) => w.push(["put", cards.map(x => x.id)]), mastRemoveByIds: (k, ids) => w.push(["remove", ids]), HA_LS: { setItem() {} }, _mastRe() {},
    mastEditId: null, mastEditDots: 0, mastEditConsec: 0, mastEditTier: "daily", mastEditNextDue: null };
  vm.createContext(c); vm.runInContext(CODE, c); return { c, w };
}
const ACTS = { "move": "mastListMove('a',1)", "remove (Edit List)": "mastListDelete('a')", "tier": "mastListEditItem('a','tier','daily')", "front / back": "mastListEditText('a','prompt','cow')",
  "review slot": "mastListEditSlot('a',1)", "knowledge type": "mastListSetKnowledgeType('a','concept')", "Sprint switch": "mastListSetSprint('a',false)",
  "card box Save": "mastEditOpen('b'); mastEditDots=4; mastEditId='b'; mastEditSave()", "card box Remove": "mastEditOpen('b'); mastEditId='b'; mastEditDelete()" };
for (const [where, a] of [["a kid on the regular Mastery page", [false, "mastery", null]], ["Mom on, page not in Mom's Day's frame", [true, "mastery", null]], ["framed page, Mom just switched off", [false, "mastery", "mastery"]], ["Kids' Corner with Mom left on", [true, "kids", null]]]) {
  const bad = Object.keys(ACTS).filter(n => { const { c, w } = world(...a), was = JSON.stringify(c.masteryData); vm.runInContext(ACTS[n], c); return w.length || JSON.stringify(c.masteryData) !== was; });
  ok(where + ": none of the " + Object.keys(ACTS).length + " changes goes through", bad.length === 0, bad);
  const { c } = world(...a); vm.runInContext("mastEditOpen('b')", c); ok(where + ": tapping a card opens no edit box", c.mastEditId === null);
}
const quiet = Object.keys(ACTS).filter(n => { const { c, w } = world(true, "mastery", "mastery"); vm.runInContext(ACTS[n], c); return w.length !== 1; });
ok("inside Mom's Day every one of them saves, one write each", quiet.length === 0, quiet);
ok("the Learning card is tappable, and its box drawn, only there", /'<div class="mast-jcard"'\+\(mastCardEditOk\(\)\?' style="cursor:pointer" onclick="mastEditOpen/.test(src) && /if\(mastEditId===i\.id&&mastCardEditOk\(\)\)\{/.test(src));
ok("the Edit List panel and button are drawn only there", /if\(mastListEditMode&&mastCardEditOk\(\)\)\{/.test(src) && /\} else if\(mastCardEditOk\(\)\)\{/.test(src));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
