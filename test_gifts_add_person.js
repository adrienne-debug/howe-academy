/*
 * Node tests for 🎁 Gifts GIFTADDP (her ask 2026-11-29: "when you add a receipt, I would like to add a button to add a person …
 * another pop-up on top of this one … and then it would go into what is currently in your receipt"):
 *   · a receipt line's picker ends with ➕ Add a person (after 🗄 No one yet · ✕ Not a gift); it opens the SAME add-person form
 *     on top, the receipt underneath held exactly as it was
 *   · Save = today's add-person write (ONE update gifts/people/<pid> + its log line), then back in the receipt with the new person
 *     picked on THAT line only (✕ Not a gift off, the section follows their group) → the present saves with pids = [them], no from
 *   · Cancel / ✕ / tapping outside: back, zero writes, the receipt identical · an empty name stops on "Needs a name"
 *   · the pop-up underneath is never rebuilt while the person form is on top — its scroll survives the round trip
 *   · the present pop-up: the same button at the end of its For row (not ↪ Move's); Save picks them into pids, keeps the rest
 *   · wording only: the name box under 🎁 Who's buying it? says it's for someone else BUYING it; fromResolve unchanged
 *   · ?dryrun=1 = zero writes · Dad's shared view never shows it
 *
 *   run:  node test_gifts_add_person.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
const ROSTER = "const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];";
const clone = o => JSON.parse(JSON.stringify(o));
const JPG = "data:image/jpeg;base64,QUJD", PDF = "data:application/pdf;base64,UERG";

function el(id) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
function world(rootEl) {
  const nodes = {}, root = rootEl || el("content");
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, querySelector() { return null; }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null };
  const w = { writes: [], toasts: [], dry: false, mom: true, dadOpen: false, root };
  const db = { ref(p) { return { set(v) { w.writes.push({ op: "set", path: p, val: clone(v) }); }, update(v) { w.writes.push({ op: "update", path: p, val: clone(v) }); }, remove() { w.writes.push({ op: "remove", path: p }); },
    push(v) { w.writes.push({ op: "push", path: p, val: clone(v) }); }, on() {}, off() {}, once() { return { then() { return { catch() {} }; } }; } }; } };
  const ctx = { console, Date, Math, JSON, Promise, document, db, kitCapKey: () => "", _todayStr: () => "2026-11-29", _dryRun: () => w.dry, momHere: () => w.mom, gwShowToast(m) { w.toasts.push(m); }, confirm: () => true,
    giftDadOpen: () => w.dadOpen, _kioskD: () => false, dadUnlocked: false, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(ROSTER, ctx); vm.runInContext(SRC, ctx);
  w.W = ctx; w.T = ctx._gfTest; w.RC = ctx._gfTest.rc; w.AP = ctx._gfTest.ap;
  w.reset = d => { w.writes.length = 0; w.toasts.length = 0; w.T.setData(d || DATA()); w.T.reset(); w.T.setOcc("x"); w.T.setRoot(root, "<nav/>"); };
  w.logs = () => w.writes.filter(x => x.op === "push" && x.path === "gifts/log").map(x => x.val.text);
  return w;
}
const DATA = () => ({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25",
    secs: { special: { name: "Special", emoji: "⭐", order: 0 }, parents: { name: "From Mom & Dad", emoji: "🎁", order: 1 } } } },
  people: { "p-gma": { name: "Gma Rose", group: "mom" } },
  groups: { dad: { secs: { big: { name: "Big one", emoji: "🎁", order: 0 }, small: { name: "Little", emoji: "🧦", order: 1 } } } },
  items: { i1: { occ: "x", pids: ["k_ava"], sec: "parents", name: "Kite", status: "idea" } } });
// a receipt with photos, store, total, tax, discount and three lines, each picked
function fillReceipt(w) {
  w.W.gfRcptNew(); w.RC.addFile(JPG); w.RC.addFile(PDF, true);
  w.W.gfSet("store", "Shopmart"); w.W.gfSet("iso", "2026-11-28"); w.W.gfSet("total", "64.50"); w.W.gfSet("tax", "4.50"); w.W.gfSet("discount", "5"); w.W.gfSet("orderNo", "A-77");
  w.W.gfRcAdd(); w.W.gfRcAdd(); w.W.gfRcAdd();
  [["Puzzle", "20"], ["Scarf", "25"], ["Robot", "20"]].forEach((x, i) => { w.W.gfRcSet(i, "t", x[0]); w.W.gfRcSet(i, "p", x[1]); });
  w.W.gfRcPid(0, "k_ava"); w.W.gfRcNog(1); w.W.gfRcPid(2, "k_ava"); w.W.gfRcPid(2, "k_ben"); w.W.gfRcStatus("ordered");
  return w.T.edit();
}

console.log("\n# the block and the button");
{
  ok("marked block GIFTADDP_START … GIFTADDP_END", SRC.indexOf("// GIFTADDP_START") > 0 && SRC.indexOf("// GIFTADDP_END") > SRC.indexOf("// GIFTADDP_START"));
  const w = world(); w.reset(); fillReceipt(w); const h = w.root.innerHTML;
  ok("every line's picker: … 🗄 No one yet · ✕ Not a gift · ➕ Add a person", [0, 2].every(i => new RegExp('gfRcNone\\(' + i + '\\)">🗄 No one yet</button><button class="gf-pick[^"]*" onclick="gfRcNog\\(' + i + '\\)">✕ Not a gift</button><button class="gf-pick" onclick="gfAddPerson\\(' + i + '\\)">➕ Add a person</button></div>').test(h)) && /gfAddPerson\(1\)/.test(h));
  ok("…one per line", (h.match(/gfAddPerson\(\d\)/g) || []).length === 3);
}

console.log("\n# receipt → ➕ Add a person on line 2 → Save");
let NEWPID = null, PERSON_WRITE = null;
{
  // today's ＋ Person (the toolbar) with the same form, for comparison
  const w0 = world(); w0.reset(); w0.W.gfNewPerson(); w0.W.gfSet("name", "Aunt Bea"); w0.W.gfSet("group", "dad"); w0.W.gfSet("paper", "Red plaid"); w0.W.gfSet("birthday", "1970-04-02"); w0.W.gfSet("sizes", "M"); w0.W.gfSet("note", "likes tea"); w0.W.gfSave();
  const today = w0.writes.map(x => { const y = clone(x); if (y.val && y.val.ts) y.val.ts = "TS"; if (y.val && y.val.at) y.val.at = "AT"; return y; });

  const w = world(); w.reset(); const R = fillReceipt(w), before = clone(R.form);
  ok("the receipt is filled: 2 files, 3 lines, line 2 is ✕ Not a gift", before.files.length === 2 && before.rows.length === 3 && before.rows[1].nog === true && w.writes.length === 0);
  w.W.gfAddPerson(1);
  ok("the person form is on top (➕ New person)", w.T.edit().kind === "person" && /<div id="gf-top"[^>]*><div class="gf-sh">.*➕ New person/.test(w.root.innerHTML));
  ok("…the SAME add-person form: name, group, paper, birthday, sizes, notes", ["e.g. Grandma Jo", "Group", "🎀 Their paper", "Birthday", "👕 Sizes", "Likes, notes"].every(s => w.root.innerHTML.indexOf(s) > 0));
  { const h = w.root.innerHTML, a = h.indexOf('<div id="gf-sheet"'), b = h.indexOf('<div id="gf-top"'), under = h.slice(a, b);
    ok("…the receipt is still held underneath, untouched (drawn first, then the person form)", w.AP.under() === R && JSON.stringify(R.form) === JSON.stringify(before) && a > 0 && b > a &&
      /➕ New receipt/.test(under) && /value="Shopmart"/.test(under) && /value="64.50"/.test(under) && /value="Scarf"/.test(under) && /📄 PDF/.test(under) && !/New person/.test(under));
    ok("…tapping outside the top one closes only the top one", h.indexOf('<div id="gf-top" onclick="if(event.target.id===\'gf-top\')gfCancel()"') === b); }
  ok("nothing written yet", w.writes.length === 0);
  w.W.gfSave();
  ok("an empty name stops on 'Needs a name' — no write, still on the person form", w.toasts.indexOf("Needs a name") >= 0 && w.writes.length === 0 && w.T.edit().kind === "person");
  w.W.gfAddPerson(0);
  ok("a second ➕ while one is on top does nothing", w.T.edit().kind === "person" && w.AP.under() === R);
  w.W.gfSet("name", "Aunt Bea"); w.W.gfSet("group", "dad"); w.W.gfSet("paper", "Red plaid"); w.W.gfSet("birthday", "1970-04-02"); w.W.gfSet("sizes", "M"); w.W.gfSet("note", "likes tea");
  w.W.gfSave();
  const got = w.writes.map(x => { const y = clone(x); if (y.val && y.val.ts) y.val.ts = "TS"; if (y.val && y.val.at) y.val.at = "AT"; return y; });
  ok("exactly ONE people write + its log line — byte-for-byte what ＋ Person writes today", got.length === 2 && JSON.stringify(got) === JSON.stringify(today), got);
  PERSON_WRITE = w.writes[0]; NEWPID = PERSON_WRITE.path.split("/")[2];
  ok("…an update of gifts/people/p-aunt-bea {name, group, paper, birthday, sizes, note, ts}", PERSON_WRITE.op === "update" && NEWPID === "p-aunt-bea" && PERSON_WRITE.val.group === "dad" && PERSON_WRITE.val.name === "Aunt Bea", PERSON_WRITE);
  ok("…logged 'Added person: Aunt Bea'", w.logs().join() === "Added person: Aunt Bea");
  const E = w.T.edit(), f = E.form;
  ok("back in the SAME receipt pop-up, nothing on top", E === R && w.AP.under() === null && !/id="gf-top"/.test(w.root.innerHTML) && /id="gf-sheet"/.test(w.root.innerHTML));
  ok("line 2: the new person picked, ✕ Not a gift off", JSON.stringify(f.rows[1].pids) === '["p-aunt-bea"]' && f.rows[1].nog === false);
  ok("…its section chips follow their group (Dad's side → Big one)", f.rows[1].sec === "big" && /gfRcSec\(1,'big'\)/.test(w.root.innerHTML) && /gfRcSec\(1,'small'\)/.test(w.root.innerHTML));
  ok("…the new person is a button on every line", [0, 1, 2].every(i => w.root.innerHTML.indexOf("gfRcPid(" + i + ",'p-aunt-bea')") > 0));
  const after = clone(f), expect = clone(before); expect.rows[1].pids = ["p-aunt-bea"]; expect.rows[1].nog = false; expect.rows[1].sec = "big";
  ok("every other field and pick is identical (photos, store, date, total, tax, discount, order #, status, lines 1 and 3)", JSON.stringify(after) === JSON.stringify(expect), { after, expect });
  w.writes.length = 0; w.W.gfSave();
  const its = w.writes.filter(x => /^gifts\/items\//.test(x.path)), byName = n => its.find(x => x.val.name === n);
  ok("saving the receipt: the Scarf present has pids = [the new person] and no from", byName("Scarf") && JSON.stringify(byName("Scarf").val.pids) === '["p-aunt-bea"]' && !("from" in byName("Scarf").val) && byName("Scarf").val.sec === "big");
  ok("…the other lines saved as they were picked (Puzzle → Ava, Robot → Ava + Ben)", JSON.stringify(byName("Puzzle").val.pids) === '["k_ava"]' && JSON.stringify(byName("Robot").val.pids) === '["k_ava","k_ben"]');
  ok("…the receipt itself: store, total, tax, discount, order #, 2 photos", w.writes.some(x => /^gifts\/receipts\//.test(x.path) && x.val.store === "Shopmart" && x.val.total === 64.5 && x.val.tax === 4.5 && x.val.discount === 5 && x.val.orderNo === "A-77" && x.val.photoCount === 2) && w.writes.some(x => /^giftPhotos\//.test(x.path) && x.val.length === 2));
  ok("…and the new person's present shows on their page", (w.T.items("x") || []).some(it => it.name === "Scarf" && (it.pids || []).indexOf("p-aunt-bea") >= 0));
}

console.log("\n# Cancel / ✕ — back, nothing written");
{
  const w = world(); w.reset(); const R = fillReceipt(w), before = clone(R.form);
  w.W.gfAddPerson(2); w.W.gfSet("name", "Someone New"); w.W.gfSet("group", "friends");
  w.W.gfCancel();
  ok("Cancel: back in the receipt, zero writes", w.T.edit() === R && w.AP.under() === null && w.writes.length === 0 && !/id="gf-top"/.test(w.root.innerHTML));
  ok("…the receipt identical, nobody added", JSON.stringify(R.form) === JSON.stringify(before) && !(w.T.data().people || {})["p-someone-new"]);
  w.W.gfCancel(); ok("a second Cancel closes the receipt as today", w.T.edit() === null);
  w.reset(); fillReceipt(w); w.W.gfAddPerson(9); ok("a line that isn't there opens nothing", w.T.edit().kind === "rcpt" && w.AP.under() === null);
  w.T.edit().form.busy = true; w.W.gfAddPerson(0);
  ok("while Claude is still reading it waits ('Still reading — one moment')", w.T.edit().kind === "rcpt" && w.toasts.indexOf("Still reading — one moment") >= 0);
}

console.log("\n# the pop-up underneath keeps its place (SHEETSCROLL / SHEETINPLACE)");
{
  let rootSets = 0, pageSets = 0, shSets = 0, topAdds = 0, topSets = 0, hasSheet = false, hasTop = false;
  const pageEl = { set innerHTML(v) { pageSets++; } }, shBox = { scrollTop: 0, set innerHTML(v) { shSets++; } };
  const topSh = { scrollTop: 0, html: "", set innerHTML(v) { topSets++; this.html = v; } };
  const topEl = { querySelector(q) { return q === ".gf-sh" ? topSh : null; }, remove() { hasTop = false; } };
  const root2 = { style: {}, set innerHTML(v) { rootSets++; hasSheet = /class="gf-sh"/.test(v); hasTop = /id="gf-top"/.test(v); },
    insertAdjacentHTML(where, v) { if (where === "beforeend" && /id="gf-top"/.test(v)) { topAdds++; hasTop = true; topSh.scrollTop = 0; topSh.html = v; } },
    querySelector(q) { if (q === "#gf-page") return rootSets ? pageEl : null; if (q === "#gf-sheet .gf-sh") return hasSheet ? shBox : null; if (q === "#gf-top") return hasTop ? topEl : null; return null; } };
  const w = world(root2); w.reset();
  w.W.gfRcptNew(); w.W.gfRcAdd(); w.W.gfRcAdd(); w.W.gfRcAdd();
  ok("the receipt pop-up is built once", rootSets === 1 && hasSheet);
  shBox.scrollTop = 777; const sh0 = shSets;
  w.W.gfAddPerson(1);
  ok("➕ Add a person: the person form is added ON TOP — the receipt box is not rebuilt, its insides not redrawn", rootSets === 1 && topAdds === 1 && hasTop && shSets === sh0 && /➕ New person/.test(topSh.html), { rootSets, topAdds, shSets, sh0 });
  ok("…the receipt's scroll is untouched (777)", shBox.scrollTop === 777);
  topSh.scrollTop = 120; w.T.draw();
  ok("a redraw while it's open: the top pop-up's insides in place, its place kept (120); the receipt still untouched", topAdds === 1 && topSets === 1 && topSh.scrollTop === 120 && shSets === sh0 && rootSets === 1);
  w.W.gfSet("name", "Coach Lee"); w.W.gfSave();
  ok("Save: the top pop-up is taken away, the receipt's insides redrawn in place (box kept)", !hasTop && rootSets === 1 && shSets === sh0 + 1);
  ok("…and the receipt is still at 777", shBox.scrollTop === 777);
  ok("…with Coach Lee picked on line 2", JSON.stringify(w.T.edit().form.rows[1].pids) === '["p-coach-lee"]');
  shBox.scrollTop = 555; w.W.gfAddPerson(0); w.W.gfCancel();
  ok("Cancel: top gone, receipt box kept at 555", !hasTop && rootSets === 1 && shBox.scrollTop === 555 && topAdds === 2);
  w.W.gfCancel(); ok("closing the receipt rebuilds without a pop-up, as today", rootSets === 2 && !hasSheet && !hasTop);
}

console.log("\n# the present pop-up: ➕ Add a person at the end of the For row");
{
  const w = world(); w.reset(); w.W.gfNewItem(null, null);
  ["name:Train set", "plan:40", "paid:38", "store:Toyland", "where:Garage shelf", "note:the big one"].forEach(x => { const i = x.indexOf(":"); w.W.gfSet(x.slice(0, i), x.slice(i + 1)); });
  w.W.gfTogglePid("k_ava"); w.W.gfSetDraw("status", "here"); w.W.gfNeed("batt");
  const P = w.T.edit(), before = clone(P.form), h = w.root.innerHTML, fr = h.slice(h.indexOf("<span>For ("), h.indexOf("</div></div>", h.indexOf("<span>For (")));
  ok("the For row ends with ➕ Add a person", /gfTogglePid\('p-gma'\)">Gma Rose<\/button><button class="gf-pick" onclick="gfAddPerson\(\)">➕ Add a person<\/button>$/.test(fr), fr.slice(-200));
  w.W.gfAddPerson();
  ok("the person form opens on top; the present is held as it was", w.T.edit().kind === "person" && w.AP.under() === P && JSON.stringify(P.form) === JSON.stringify(before) && w.writes.length === 0 && /value="Train set"/.test(w.root.innerHTML));
  w.W.gfSet("name", "Uncle Rob"); w.W.gfSet("group", "dad"); w.W.gfSave();
  ok("Save: ONE people update + its log line", w.writes.length === 2 && w.writes[0].op === "update" && w.writes[0].path === "gifts/people/p-uncle-rob" && w.logs().join() === "Added person: Uncle Rob", w.writes);
  const f = w.T.edit().form, exp = clone(before); exp.pids = ["k_ava", "p-uncle-rob"];
  ok("back in the SAME present pop-up with Uncle Rob picked (🤝 with Ava)", w.T.edit() === P && w.AP.under() === null && JSON.stringify(f.pids) === '["k_ava","p-uncle-rob"]' && /gfTogglePid\('p-uncle-rob'\)">Uncle Rob/.test(w.root.innerHTML) && !/id="gf-top"/.test(w.root.innerHTML));
  ok("…everything else she had typed is kept", JSON.stringify(f) === JSON.stringify(exp), { f, exp });
  w.writes.length = 0; w.W.gfSave();
  const it = w.writes.find(x => /^gifts\/items\//.test(x.path));
  ok("saving the present: pids = [Ava, Uncle Rob], no from, the typed fields", it && it.op === "set" && JSON.stringify(it.val.pids) === '["k_ava","p-uncle-rob"]' && !("from" in it.val) && it.val.name === "Train set" && it.val.store === "Toyland" && it.val.plan === 40 && it.val.paid === 38 && it.val.where === "Garage shelf" && it.val.note === "the big one" && it.val.status === "here", it);
}
{
  const w = world(); w.reset(); w.W.gfEditItem("i1"); w.W.gfSet("name", "Kite (red)"); const P = w.T.edit(), before = clone(P.form);
  w.W.gfAddPerson(); w.W.gfSet("name", "Nobody Saved"); w.W.gfCancel();
  ok("Cancel on an existing present: back, zero writes, the present's form identical", w.T.edit() === P && w.writes.length === 0 && JSON.stringify(P.form) === JSON.stringify(before) && !(w.T.data().people || {})["p-nobody-saved"]);
  w.W.gfAddPerson(); w.W.gfSet("name", "Pal Jo"); w.W.gfSave();
  ok("Save on an existing present: picked into its pids, the typed name kept", JSON.stringify(w.T.edit().form.pids) === '["k_ava","p-pal-jo"]' && w.T.edit().form.name === "Kite (red)");
  w.W.gfCancel(); w.W.gfMove("i1");
  ok("↪ Move's For row has no ➕ Add a person", w.T.edit().kind === "move" && !/gfAddPerson/.test(w.root.innerHTML));
  w.W.gfAddPerson(); ok("…and calling it there does nothing", w.T.edit().kind === "move" && w.AP.under() === null);
}
{
  let rootSets = 0, shSets = 0, hasSheet = false, hasTop = false;
  const pageEl = { set innerHTML(v) {} }, shBox = { scrollTop: 0, set innerHTML(v) { shSets++; } }, topSh = { scrollTop: 0, set innerHTML(v) {} };
  const topEl = { querySelector(q) { return q === ".gf-sh" ? topSh : null; }, remove() { hasTop = false; } };
  const root2 = { style: {}, set innerHTML(v) { rootSets++; hasSheet = /class="gf-sh"/.test(v); hasTop = /id="gf-top"/.test(v); }, insertAdjacentHTML(w_, v) { hasTop = /id="gf-top"/.test(v); },
    querySelector(q) { if (q === "#gf-page") return rootSets ? pageEl : null; if (q === "#gf-sheet .gf-sh") return hasSheet ? shBox : null; if (q === "#gf-top") return hasTop ? topEl : null; return null; } };
  const w = world(root2); w.reset(); w.W.gfEditItem("i1"); shBox.scrollTop = 333; const s0 = shSets;
  w.W.gfAddPerson(); ok("the present's box stays while the person form is on top (333)", rootSets === 1 && hasTop && shSets === s0 && shBox.scrollTop === 333);
  w.W.gfSet("name", "Pal Jo"); w.W.gfSave(); ok("…and after Save it is the same box, still at 333", rootSets === 1 && !hasTop && shBox.scrollTop === 333 && shSets === s0 + 2);   // GIFTAUTO: the pick, then its save, each redraw the insides
}

console.log("\n# the name box under 🎁 Who's buying it? — wording only");
{
  const w = world(); w.reset(); w.W.gfNewItem("k_ava", "parents"); const h = w.root.innerHTML, i = h.indexOf("🎁 Who\'s buying it?");
  ok("the label stays '🎁 Who's buying it?'", i > 0);
  ok("its box now says it's for someone else who is BUYING it", h.indexOf('placeholder="Someone else buying it, not on your list yet? Type their name" oninput="gfSet(\'fromNew\',this.value)"', i) > i);
  ok("…the old wording is gone", !/Someone not on your list\?/.test(SRC));
  const FR = 'function fromResolve(f){   // the giver to save: a typed name wins (an existing person by that name, else a new one) · "" = us\n' +
    '  const typed=String(f.fromNew||"").trim().slice(0,60);if(!typed)return f.from||"";\n' +
    '  const hit=people().find(p=>(p.group||"other")!=="kids"&&String(p.name||"").trim().toLowerCase()===typed.toLowerCase());if(hit){if(dadIds()[hit.id]){toast(hit.name+" is “us” — it stays one of your own presents");return "";}return hit.id;}   // Dad typed in = us, so the money can\'t leave her totals by accident\n' +
    '  const pid=newId("people","p-"+slug(typed)),up={name:typed,group:"other",ts:Date.now()};\n' +
    '  node("people")[pid]=Object.assign({},up);write("gifts/people/"+pid,up,"update");log("Added person: "+typed);return pid;\n}\n';
  const a = SRC.indexOf("function fromResolve(f){"), b = SRC.indexOf("function gfFromTick(", a);
  ok("fromResolve is byte-identical (behaviour unchanged)", SRC.slice(a, b) === FR, SRC.slice(a, b));
}

console.log("\n# ?dryrun=1 and Dad's shared view");
{
  const w = world(); w.reset(); w.dry = true; fillReceipt(w);
  w.W.gfAddPerson(1); w.W.gfSet("name", "Aunt Bea"); w.W.gfSave(); w.W.gfAddPerson(0); w.W.gfCancel(); w.W.gfSave();
  ok("dry run: the whole round trip and the receipt save write NOTHING", w.writes.length === 0, w.writes.map(x => x.path));
  const d = DATA(); d.share = { x: { k_ava: "edit" } };
  const v = world(el("dad")); v.reset(d); v.mom = false; v.dadOpen = true; const droot = el("dad2");
  v.W.renderGiftsDad(droot, "<nav/>"); let h = droot.innerHTML;
  v.W.gdOpen("k_ava"); h += droot.innerHTML; v.W.gdNew("k_ava", "parents"); h += droot.innerHTML; v.W.gdEditItem("i1"); h += droot.innerHTML;
  ok("Dad's side (list, a person's page, his ＋ present and edit pop-ups): no ➕ Add a person", /gdSave\(\)/.test(h) && !/Add a person|gfAddPerson|gfNewPerson/.test(h));
  const dad = SRC.slice(SRC.indexOf("// GIFTS_DAD_START"), SRC.indexOf("// GIFTS_DAD_END"));
  ok("…and the Dad block never calls it", !/gfAddPerson|addpBtn/.test(dad));
}

console.log("\n# a stale stack can never be drawn (hub review 2026-11-29: a 🎁 reminder tapped while the person form is on top)");
{
  const w = world(); w.reset(); fillReceipt(w); w.W.gfAddPerson(1); w.W.gfSet("name", "Half Typed"); w.writes.length = 0;
  ok("set-up: the person form is on top of a receipt", w.T.edit().kind === "person" && w.AP.under() && w.AP.under().kind === "rcpt");
  let err = null;
  try { w.W.gfRemGo("receipts", "x", true); w.W.renderGifts(w.root, "<nav/>"); } catch (e) { err = e; }
  ok("Home Base reminder (gfRemGo quiet) → Gifts opened and drawn: no crash", !err, err && String(err));
  ok("…the page draws: 🧾 Receipts, no pop-up open, nothing held underneath", /📸 Add a receipt/.test(w.root.innerHTML) && !/id="gf-sheet"|id="gf-top"/.test(w.root.innerHTML) && w.T.edit() === null && w.AP.under() === null);
  ok("…nothing was written", w.writes.length === 0, w.writes);
  err = null; try { w.T.draw(); w.T.draw(); } catch (e) { err = e; } ok("…and later draws keep working", !err, err && String(err));
  w.W.gfAddPerson(1); w.W.gfRemGo("people", "x", false);
  ok("the same reminder tapped on the Gifts page itself: no pop-up, nothing held", w.T.edit() === null && w.AP.under() === null && !/id="gf-sheet"|id="gf-top"/.test(w.root.innerHTML));
  const R = fillReceipt(w); w.W.gfAddPerson(0); w.W.gfSet("name", "Fresh Pal"); w.W.gfSave();
  ok("afterwards a fresh receipt → ➕ Add a person round trip still works", w.T.edit() === R && JSON.stringify(R.form.rows[0].pids) === '["k_ava","p-fresh-pal"]' && w.writes.filter(x => x.path === "gifts/people/p-fresh-pal").length === 1 && !/id="gf-top"/.test(w.root.innerHTML));
  w.W.gfAddPerson(1); w.W.gfEditItem("i1");
  ok("any other pop-up replacing the person form drops the stack (draws as before GIFTADDP)", w.T.edit().kind === "item" && w.AP.under() === null && !/id="gf-top"/.test(w.root.innerHTML) && (w.root.innerHTML.match(/id="gf-sheet"/g) || []).length === 1);
  w.W.gfCancel(); ok("…and Cancel there closes it as today", w.T.edit() === null);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
