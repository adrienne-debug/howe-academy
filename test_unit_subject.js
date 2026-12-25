// 🏷 USUBJ — a subject on a family-made unit (her answer 2026-12-24: "yes i think add it"). Runs the REAL USUBJ block with the
//   REAL ✚ Builder (UNITBUILD + UNITTRACK), and the real list of unit families when this index.html carries it (UNITFAM's
//   UFAM_LIST; until then, the same twelve keys handed in here).
//   · the Builder's Name it step shows the Subject pick, "No subject" chosen first; a pick lands on the saved record as `family`
//   · no pick → the record the Builder always made (no `family` key at all); a made-up key is never saved
//   · the unit's page: the pick shows for Mom on a unit the family made, never on a ready-made unit, never for a kid or Dad
//   · a change is ONE targeted write of unitStudies/<id>/family (set, or remove for "No subject"); the same value again writes
//     nothing; ?dryrun=1 writes nothing; not Mom → nothing
//   · with no list of families in the app the pick is not drawn and nothing is written
//   · the three hook lines are in place, guarded
//   run: node test_unit_subject.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = i, seen = false; for (; j < src.length; j++) { const c = src[j]; if (c === "{") { d++; seen = true; } else if (c === "}") { d--; if (seen && d === 0) break; } } return src.slice(i, j + 1); };
const SB = cut("// USUBJ_START", "// USUBJ_END");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const KEYS = ["reading", "words", "language", "stories", "writing", "numbers", "measure", "science", "world", "arts", "health", "memory"];
// the app's own list when it is in this file, else the same keys (UNITFAM lands by its own pull request)
const ufamAt = src.indexOf("const UFAM_LIST=[");
const UFAM_SRC = ufamAt >= 0 ? src.slice(ufamAt, src.indexOf("];", ufamAt) + 2) : "const UFAM_LIST=" + JSON.stringify(KEYS.map(k => [k, "", k[0].toUpperCase() + k.slice(1)])) + ";";

function world(o) {
  o = o || {}; const writes = [], tx = [];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite, WeakMap, Promise, setTimeout, clearTimeout,
    unitStudies: o.units || {}, momHere: () => o.mom !== false, _dryRun: () => !!o.dry,
    db: { ref: p => ({ set: v => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: v => writes.push(["update", p, v]), transaction: f => { const r = f(null); tx.push([p, r]); return { then: cb => { cb({ committed: r !== undefined }); return { catch: () => {} }; } }; } }) },
    window: { HA_FAMILY: { familyId: "fam", familyName: "A Family" } }, HA_LS: { getItem: () => "Mom", setItem: () => {} }, cap: s => s,
    renderAll: () => {}, renderUnits: () => { ctx.redraws = (ctx.redraws || 0) + 1; }, redraws: 0, openUnit: () => {}, gwShowToast: m => { ctx.toast = m; }, toast: "",
    document: { getElementById: id => id === "content" ? {} : null }, lrSafeUrl: u => String(u || ""), currData: { subjects: {} }, masteryData: {} };
  vm.createContext(ctx);
  vm.runInContext((o.noList ? "" : UFAM_SRC + "\n") + cut("// UNITTRACK_START", "// UNITTRACK_END") + "\n" + cut("// UNITBUILD_START", "// UNITBUILD_END") + "\n" + SB + "\n" + fn("lrClean") + "\n" + fn("lrList") + "\n" + fn("lrStr") + "\n" + fn("lrDate") +
    "\nObject.defineProperty(this,'ubForm',{get:()=>ubForm,set:v=>{ubForm=v;}});", ctx);
  return { ctx, writes, tx };
}
const addCards = (c, text) => { c.document.getElementById = id => id === "ub-in-cards-0" ? { value: text } : (id === "content" ? {} : null); return c.ubAddLines(0, "cards"); };
const build = (c, pick) => { c.ubOpen(); c.ubSet("title", "Our Rocks"); if (pick !== undefined) c.usbPick(pick); c.ubGo("fill"); addCards(c, "granite | a hard speckled rock\nbasalt | a dark rock from lava"); c.ubAllCards().forEach(x => c.ubKeep(x.c.id)); return c.ubRecord(c.ubForm); };

console.log("── the list ──");
{
  const c = world().ctx;
  ok("the pick offers the twelve unit families, by their keys", JSON.stringify(c.usbList().map(f => f[0])) === JSON.stringify(KEYS), c.usbList().map(f => f[0]));
  ok("a key that is not a family is not known", c.usbKnown("science") && !c.usbKnown("Science") && !c.usbKnown("") && !c.usbKnown(null) && !c.usbKnown("toString"));
}

console.log("── in the ✚ Builder ──");
{
  const w = world(), c = w.ctx; c.ubOpen();
  const h = c.ubPageHTML();
  ok("Name it shows a Subject pick with No subject chosen first", /data-usb-pick="1"/.test(h) && /<option value="" selected>No subject<\/option>/.test(h) && (h.match(/<option /g) || []).length === 13);
  ok("picking Science keeps it on the form and the pick redraws with it chosen", c.usbPick("science") === true && c.ubForm.family === "science" && /<option value="science" selected>/.test(c.ubPageHTML()) && !/<option value="" selected>/.test(c.ubPageHTML()));
  ok("nothing was written by opening or picking", w.writes.length === 0 && w.tx.length === 0);
  const plain = build(world().ctx), sci = build(world().ctx, "science");
  ok("no pick → the record has no family key at all", !("family" in plain));
  ok("a pick → family on the record, and nothing else differs", sci.family === "science" && (() => { const a = Object.assign({}, sci), b = Object.assign({}, plain); delete a.family; a.addedTs = b.addedTs = 0; [a, b].forEach(r => r.sources.forEach(x => { x.ts = 0; })); a.decks.forEach(d => d.cards.forEach(x => { x.checked.at = 0; })); b.decks.forEach(d => d.cards.forEach(x => { x.checked.at = 0; })); return JSON.stringify(a) === JSON.stringify(b); })());
  ok("a made-up key is never saved", !("family" in build(world().ctx, "cooking")));
  const back = world().ctx; back.ubOpen(); back.usbPick("world"); back.usbPick("");
  ok("back to No subject clears the form's pick", !("family" in back.ubForm));
  const w2 = world(), c2 = w2.ctx; build(c2, "world"); c2.ubSave();
  ok("Save sends the subject inside the unit's one create", w2.tx.length === 1 && /^unitStudies\//.test(w2.tx[0][0]) && w2.tx[0][1] && w2.tx[0][1].family === "world" && w2.writes.length === 0, w2.tx);
}

console.log("── on a saved unit's page ──");
{
  const mine = () => ({ id: "our_rocks", title: "Our Rocks", author: { family: "fam", first: "Mom" }, decks: [] });
  const esc = s => String(s);
  let w = world({ units: { our_rocks: mine(), money_path: { id: "money_path", starter: "money_path", title: "Money Path" } } }), c = w.ctx;
  const row = c.usbRowHtml(c.unitStudies.our_rocks, esc);
  ok("Mom sees the Subject pick on a unit her family made", /data-usb-row="our_rocks"/.test(row) && /unitSubjectSet\('our_rocks',this\.value\)/.test(row) && /<option value="" selected>No subject/.test(row));
  ok("a ready-made unit never shows it and is never written", c.usbRowHtml(c.unitStudies.money_path, esc) === "" && c.unitSubjectSet("money_path", "numbers") === false && w.writes.length === 0);
  ok("Science → ONE set of unitStudies/our_rocks/family", c.unitSubjectSet("our_rocks", "science") === true && JSON.stringify(w.writes) === JSON.stringify([["set", "unitStudies/our_rocks/family", "science"]]) && c.unitStudies.our_rocks.family === "science" && c.redraws === 1, w.writes);
  ok("the row now shows Science chosen, and the toast names it", /<option value="science" selected>/.test(c.usbRowHtml(c.unitStudies.our_rocks, esc)) && /Our Rocks/.test(c.toast) && /Science/.test(c.toast));
  ok("the same pick again writes nothing", c.unitSubjectSet("our_rocks", "science") === false && w.writes.length === 1);
  ok("No subject → ONE remove of that leaf", c.unitSubjectSet("our_rocks", "") === true && JSON.stringify(w.writes[1]) === JSON.stringify(["remove", "unitStudies/our_rocks/family"]) && !("family" in c.unitStudies.our_rocks) && w.writes.length === 2);
  ok("a made-up key on a unit with no subject writes nothing", c.unitSubjectSet("our_rocks", "cooking") === false && w.writes.length === 2);
  ok("an unknown unit writes nothing", c.unitSubjectSet("nope", "science") === false && w.writes.length === 2);
  ok("only the family leaf was ever written", w.writes.every(x => x[1] === "unitStudies/our_rocks/family"));

  w = world({ dry: true, units: { our_rocks: mine() } }); c = w.ctx;
  ok("?dryrun=1 writes nothing and says so", c.unitSubjectSet("our_rocks", "arts") === true && w.writes.length === 0 && /dry run/.test(c.toast));
  w = world({ mom: false, units: { our_rocks: mine() } }); c = w.ctx;
  ok("not Mom → no pick, no write", c.usbRowHtml(c.unitStudies.our_rocks, esc) === "" && c.unitSubjectSet("our_rocks", "arts") === false && w.writes.length === 0 && !("family" in c.unitStudies.our_rocks));
  w = world({ units: { "o'neil": Object.assign(mine(), { id: "o'neil", title: "<b>" }) } }); c = w.ctx;
  ok("an odd id or title cannot break the row", !/<b>/.test(c.usbRowHtml(c.unitStudies["o'neil"], esc)) && /unitSubjectSet\('o\\'neil'/.test(c.usbRowHtml(c.unitStudies["o'neil"], esc)));
}

console.log("── with no list of families in the app ──");
{
  const w = world({ noList: true, units: { our_rocks: { id: "our_rocks", title: "Our Rocks", author: {} } } }), c = w.ctx; c.ubOpen();
  ok("no pick in the Builder, no row on the page", !/data-usb-pick/.test(c.ubPageHTML()) && c.usbRowHtml(c.unitStudies.our_rocks, String) === "");
  ok("a record is built without a family, and a set writes nothing", !("family" in build(world({ noList: true }).ctx, "science")) && c.unitSubjectSet("our_rocks", "science") === false && w.writes.length === 0);
}

console.log("── wiring ──");
{
  ok("ubRecord stamps the subject through one guarded line, just before it returns", /if\(typeof usbStamp==="function"\) usbStamp\(f,u\);[^\n]*\n  return u;\n\}/.test(fn("ubRecord")));
  ok("Name it draws the pick through one guarded line", /if\(typeof usbPickHTML==="function"\) h\+=usbPickHTML\(f\);/.test(fn("ubNameHTML")));
  ok("the unit's page draws the row through one guarded line, above Delete unit", /if\(typeof usbRowHtml==="function"\) h\+=usbRowHtml\(u,esc\);[^\n]*\n\s*if\(typeof udelHtml==="function"\)/.test(src));
  ok("every write in the block is the one family leaf, behind the live check", (SB.match(/db\.ref\(/g) || []).length === 1 && /if\(live\)\{ const r=db\.ref\("unitStudies\/"\+id\+"\/family"\)/.test(SB) && /function usbLive\(\)\{ return !!\(typeof db!=="undefined"&&db\)&&!\(\(typeof _dryRun==="function"\)&&_dryRun\(\)\); \}/.test(SB));
  ok("no child's name in the block", !/lincoln|ellis|lucy|julian/i.test(SB));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
