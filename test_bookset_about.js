/*
 * ⚙ BOOKSET — "About this book", step 1 of PLAN_linked_book_builder_2026-11-30.md (Adrienne's yes 2026-11-30: "Yes, start step 1").
 *   · the door (BOOKSETBTN in index.html): ⚙ Set up on each Workbooks row for Mom only — a kid's device never draws it, and its
 *     tap on a kid's device fetches nothing; the row is otherwise the row it was
 *   · the three writes hit exactly workbooks/<id>/name · workbooks/<id>/read (set true / remove) · workbooks/<id>/toc/offset
 *   · an unchanged value writes nothing; an empty name writes nothing; dry run and no database write nothing
 *   · switching to reading over saved writing (workbookWork/<kid>/<id>) says so first and waits for Mom's yes; the ink check
 *     reads one child per kid (limitToFirst(1)); workbookWork is never written
 *   · the offset: a book with an offset or toc entries shows the before and after and waits for Mom's yes
 *   · pick-a-page writes nothing by itself (turning pages, closing it) and ✕ returns to the sheet; it never touches the viewer
 *   · all shown text escaped; no 🔀; no family or kid name in the new code
 *   run:  node test_bookset_about.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 400) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const bsPath = path.join(DIR, "bookset.js");
const has = fs.existsSync(bsPath);
ok("bookset.js exists", has);
const bsSrc = has ? fs.readFileSync(bsPath, "utf8") : "";
const joined = (() => { try { return require("./test_src.js")(); } catch (e) { return raw; } })();
const block = (src, n) => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END"); return a >= 0 && b > a ? src.slice(a, b) : ""; };
const fnSrc = (src, n) => { const i = src.indexOf("\nfunction " + n + "("); return i < 0 ? "" : src.slice(i, src.indexOf("\n}\n", i) + 3); };
const escSrc = fnSrc(raw, "esc");
ok("esc() found in index.html", !!escSrc);

// ── a tiny DOM: elements appended to body, and the ones their innerHTML names (id="…"), reachable from them ──
function makeDoc() {
  const top = {}, sub = {};
  const mk = id => ({ id, style: {}, innerHTML: "", value: undefined, remove() { delete top[this.id]; } });
  function find(id) {
    if (top[id]) return top[id];
    const seen = new Set(), q = Object.values(top);
    while (q.length) { const e = q.shift(); if (seen.has(e.id)) continue; seen.add(e.id);
      for (const m of String(e.innerHTML).matchAll(/\sid="([^"]+)"/g)) { const k = m[1]; if (!sub[k]) sub[k] = mk(k); if (k === id) return sub[k]; q.push(sub[k]); } }
    return null;
  }
  return { top, sub, getElementById: find, createElement: () => mk(""), body: { appendChild(e) { top[e.id] = e; } } };
}
// ── a spy database: every write and read recorded; ink exists where `ink` says ──
function makeDb(ink) {
  const log = [];
  const ref = p => ({
    set(v) { log.push({ op: "set", p, v }); return Promise.resolve(); },
    remove() { log.push({ op: "remove", p }); return Promise.resolve(); },
    update(v) { log.push({ op: "update", p, v }); return Promise.resolve(); },
    push(v) { log.push({ op: "push", p, v }); return Promise.resolve(); },
    transaction() { log.push({ op: "transaction", p }); return Promise.resolve(); },
    limitToFirst(n) { const r = ref(p); r._lim = n; return r; },
    once() { log.push({ op: "read", p, lim: this._lim }); return Promise.resolve({ exists: () => !!(ink || {})[p], val: () => (ink || {})[p] || null }); },
  });
  return { log, ref, writes: () => log.filter(x => x.op !== "read") };
}
const tick = () => new Promise(r => setTimeout(r, 0));
function books() {
  return {
    b1: { id: "b1", name: "Plain Book", pages: 40, imgs: { 1: "https://x/p1.jpg", 2: "https://x/p2.jpg", 26: "https://x/p26.jpg" }, added: 1 },
    b2: { id: "b2", name: "Teacher Manual", pages: 245, read: true, imgs: { 1: "u1" }, added: 2, toc: { offset: 4, sec: { lesson_1: 1, lesson_2: 7, review_a: 15 } } },
    b3: { id: "b3", name: "Exercise Book", pages: 90, imgs: {}, added: 3, toc: { ex: { 1: 3, 2: 5 } } },
    b4: { id: "b4", name: "<b>Tricky</b> & \"name\"", pages: 3, imgs: {}, added: 4 },
  };
}
function world(o) {
  o = o || {};
  const doc = makeDoc(), dbs = o.noDb ? null : makeDb(o.ink), alerts = [];
  const ctx = { console, Promise, setTimeout, JSON, Object, Array, String, Math, parseInt,
    window: {}, document: doc, db: dbs ? { ref: dbs.ref } : null, wbBooks: books(), ROSTER: ["k1", "k2"], SL_KLBL: { k1: "Kid One", k2: "Kid Two" },
    alert: m => alerts.push(m), _mom: o.mom !== false, _dry: !!o.dry };
  vm.createContext(ctx);
  vm.runInContext(escSrc + "\nfunction momHere(){ return _mom; }\nfunction _dryRun(){ return _dry; }\n", ctx);
  vm.runInContext(bsSrc, ctx);
  const html = id => { if (id === "bks-msg" || id === "bks-proof") { const m = new RegExp('id="' + id + '"[^>]*>([\\s\\S]*?)</(div|span)>').exec(html("bks-in") || ""); return m ? m[1] : null; }
    const e = doc.getElementById(id); return e ? e.innerHTML : null; };
  return { ctx, doc, dbs, alerts, html };
}
const text = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ");

(async () => {
  // ── the door in index.html ──
  console.log("\n── the door (BOOKSETBTN) and the Workbooks row ──");
  const door = block(joined, "BOOKSETBTN");
  ok("BOOKSETBTN block in index.html, its marker for bookset.js inside it", !!door && /\/\/ ⇢ bookset\.js: BOOKSET\n/.test(raw.slice(raw.indexOf("// BOOKSETBTN_START"), raw.indexOf("// BOOKSETBTN_END"))));
  ok("HA_LAZY_FILES names bookset.js and haLazyReady knows bksOpen", /HA_LAZY_FILES=\{[^}]*\bbookset:"bookset\.js"/.test(raw) && raw.indexOf('if(name==="bookset") return typeof bksOpen==="function";') > 0);
  const dW = (mom) => { const c = { _mom: mom, loads: [], document: makeDoc(), haLazyLoad(n) { c.loads.push(n); return Promise.resolve(true); } };
    vm.createContext(c); vm.runInContext("function momHere(){ return _mom; }\n" + raw.slice(raw.indexOf("// BOOKSETBTN_START"), raw.indexOf("// BOOKSETBTN_END")), c); return c; };
  const dk = dW(false), dm = dW(true);
  ok("a kid's device (not Mom): no ⚙ button at all", dk.wbSetupBtnHTML("b1") === "");
  dk.wbSetupOpen("b1"); ok("…and wbSetupOpen on a kid's device fetches nothing", dk.loads.length === 0);
  const bh = dm.wbSetupBtnHTML("b1");
  ok("Mom: a small ⚙ Set up button that opens wbSetupOpen('b1')", /⚙ Set up/.test(bh) && /onclick="wbSetupOpen\('b1'\)"/.test(bh), bh);
  ok("…an odd book id cannot break out of the onclick", !/onclick="wbSetupOpen\('a'b/.test(dm.wbSetupBtnHTML("a'b\"c")) && /a\\'b&quot;c/.test(dm.wbSetupBtnHTML("a'b\"c")));
  dm.wbSetupOpen("b1"); ok("Mom's tap fetches bookset.js (haLazyLoad('bookset'))", dm.loads.join() === "bookset");
  // wbPanelRender on each device
  const pr = mom => { const c = { _mom: mom, document: makeDoc(), ROSTER: ["k1"], SL_KLBL: { k1: "K" }, SL_KCOL: {}, hqBaseUrl: () => "https://app/" };
    vm.createContext(c);
    vm.runInContext("function momHere(){ return _mom; }\nfunction wbList(){ return [{id:'b1',name:'Plain Book',pages:2,imgs:{1:'a',2:'b'}},{id:'b2',name:'Other',pages:1,imgs:{}}]; }\n" +
      raw.slice(raw.indexOf("// BOOKSETBTN_START"), raw.indexOf("// BOOKSETBTN_END")) + fnSrc(raw, "wbPanelRender"), c);
    const el = { id: "wb-panel-in", innerHTML: "" }; c.document.top["wb-panel-in"] = el; c.wbPanelRender(); return el.innerHTML; };
  const pk = pr(false), pm = pr(true);
  ok("the Workbooks panel on a non-Mom device draws no ⚙", pk.length > 0 && pk.indexOf("⚙") < 0 && pk.indexOf("wbSetupOpen") < 0);
  ok("the Workbooks panel for Mom: one ⚙ Set up per book", (pm.match(/⚙ Set up/g) || []).length === 2);
  ok("…and with the ⚙ taken out it is the non-Mom row, byte for byte", pm.replace(/<button onclick="wbSetupOpen[^]*?<\/button>/g, "") === pk);

  if (!has) { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(1); }

  // ── the file itself ──
  console.log("\n── bookset.js ──");
  const bb = block(bsSrc, "BOOKSET");
  ok("one BOOKSET block, citing her yes", !!bb && /Adrienne's yes 2026-11-30: "Yes, start step 1"/.test(bb) && bsSrc.split("// BOOKSET_START").length === 2);
  ok("never touches the viewer's saving (wbView, wbSave, wbAutoSaveSoon, wblPlace, wbOpen) or workbookPlace", !/\b(wbView|wbSave|wbAutoSaveSoon|wblPlace|wbOpen|workbookPlace)\b/.test(bb.replace(/^\s*\/\/.*$/gm, "")));
  ok("workbookWork only read (limitToFirst(1).once), never written", (bb.match(/workbookWork/g) || []).length >= 1 && /db\.ref\("workbookWork\/"\+k\+"\/"\+id\)\.limitToFirst\(1\)\.once\("value"\)/.test(bb));
  ok("every write goes through bksWrite (one db.ref(...).set / remove in the file)", (bb.replace(/^\s*\/\/.*$/gm, "").match(/\.set\(/g) || []).length === 1 && (bb.replace(/^\s*\/\/.*$/gm, "").match(/\.update\(/g) || []).length === 1 && !/\.transaction\(|db\.ref\([^)]*\)\.push\(/.test(bb));   // an array push is not a write; the one .update( is step 4's Save/Undo
  ok("bksWrite writes only behind db && !_dryRun()", /function bksCan\(\)\{ return !!\(db&&!_dryRun\(\)\); \}/.test(bb) && /if\(!bksCan\(\)\)/.test(fnSrc(bsSrc, "bksWrite")));
  ok("no 🔀 anywhere", bsSrc.indexOf("🔀") < 0 && door.indexOf("🔀") < 0);
  ok("no family or kid name in the new code", !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Adrienne|Melanie|Zuri|Sara|Burris|DeWalt)\b/.test(bb.replace(/Adrienne's yes 2026-11-30/g, "")) && !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Melanie|Zuri|Sara|Burris|DeWalt)\b/.test(door));
  ok("no check, no export (step 5; steps 2 to 4 have their own tests)", !/download|Blob\(|createObjectURL/i.test(bb.replace(/^\s*\/\/.*$/gm, "")));

  // ── non-Mom ──
  console.log("\n── Mom only ──");
  { const w = world({ mom: false });
    ok("bksOpen on a non-Mom device: refused, no sheet", w.ctx.bksOpen("b1") === false && !w.doc.getElementById("bks-sheet")); }
  { const w = world(); w.ctx.bksOpen("b1"); w.ctx._mom = false;
    w.doc.getElementById("bks-name").value = "Changed"; w.ctx.bksSaveName(); w.ctx.bksSetRead(true); w.ctx.bksPickOpen(); w.ctx.bksOffWrite(3); w.ctx.bksReadYes(); await tick();
    ok("Mom mode gone while the sheet is open → every tap writes nothing", w.dbs.writes().length === 0, w.dbs.writes()); }

  // ── name ──
  console.log("\n── Name → workbooks/<id>/name ──");
  { const w = world(); ok("bksOpen draws the sheet for Mom", w.ctx.bksOpen("b1") === true && /About this book/.test(w.html("bks-in")));
    ok("…the name box holds the book's name", /id="bks-name"[^>]*value="Plain Book"/.test(w.html("bks-in")));
    w.doc.getElementById("bks-name").value = "   Spelling   Workout\tA  "; w.ctx.bksSaveName(); await tick();
    ok("a new name: ONE set of workbooks/b1/name, trimmed and spaces tidied", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/b1/name", v: "Spelling Workout A" }]), w.dbs.writes());
    ok("…and says so", /Name saved/.test(w.html("bks-msg"))); }
  { const w = world(); w.ctx.bksOpen("b1");
    w.doc.getElementById("bks-name").value = "x".repeat(80); w.ctx.bksSaveName(); await tick();
    ok("a long name is cut to 60 characters", w.dbs.writes().length === 1 && w.dbs.writes()[0].v === "x".repeat(60)); }
  { const w = world(); w.ctx.bksOpen("b1");
    w.doc.getElementById("bks-name").value = "   "; w.ctx.bksSaveName(); await tick();
    ok("an empty name writes nothing and says a book needs a name", w.dbs.writes().length === 0 && /needs a name/.test(w.html("bks-msg")));
    w.doc.getElementById("bks-name").value = " Plain   Book "; w.ctx.bksSaveName(); await tick();
    ok("the same name (after tidying) writes nothing", w.dbs.writes().length === 0 && /nothing to save/.test(w.html("bks-msg"))); }
  // hub review 2026-11-30: the Workbooks row and the viewer bar show a name unescaped, so a saved name never holds < or >
  { const w = world(); w.ctx.bksOpen("b1");
    w.doc.getElementById("bks-name").value = "<b>Math</b> <img src=x onerror=1>"; w.ctx.bksSaveName(); await tick();
    const wr = w.dbs.writes();
    ok("a typed <b>Math</b> <img src=x onerror=1>: ONE set of workbooks/b1/name with no < or >", wr.length === 1 && wr[0].p === "workbooks/b1/name" && !/[<>]/.test(wr[0].v) && wr[0].v === "bMath/b img src=x onerror=1", wr);
    ok("…and says the < and > were left out", /Name saved\. The &lt; and &gt; were left out\./.test(w.html("bks-msg")), w.html("bks-msg")); }
  { const w = world(); w.ctx.bksOpen("b1");
    w.doc.getElementById("bks-name").value = " <> < > "; w.ctx.bksSaveName(); await tick();
    ok("a name of only < and > saves nothing (a book needs a name)", w.dbs.writes().length === 0 && /needs a name/.test(w.html("bks-msg"))); }
  { const w = world(); w.ctx.bksOpen("b1");
    const nice = "Mom's \"Big\" Math & Reading 📚";
    w.doc.getElementById("bks-name").value = nice; w.ctx.bksSaveName(); await tick();
    ok("a normal name (& ' \" and an emoji) is saved unchanged", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/b1/name", v: nice }]), w.dbs.writes());
    ok("…with a plain ✓ Name saved. (no left-out line)", /^✓ Name saved\.$/.test(w.html("bks-msg")), w.html("bks-msg")); }
  { const w = world(); w.ctx.bksOpen("b4");
    const h = w.html("bks-in");
    ok("a name with markup is escaped in the sheet", h.indexOf("<b>Tricky</b>") < 0 && h.indexOf("&lt;b&gt;Tricky&lt;/b&gt; &amp; &quot;name&quot;") > 0); }

  // ── reading / writing ──
  console.log("\n── Kids write / Just for reading → workbooks/<id>/read ──");
  { const w = world(); w.ctx.bksOpen("b1");
    w.ctx.bksSetRead(false); await tick(); ok("Kids write on it already → nothing written", w.dbs.writes().length === 0);
    w.ctx.bksSetRead(true); await tick(); await tick();
    const rd = w.dbs.log.filter(x => x.op === "read");
    ok("to reading: the ink check reads workbookWork/<kid>/b1 for each kid, one child each", JSON.stringify(rd.map(x => x.p + ":" + x.lim)) === JSON.stringify(["workbookWork/k1/b1:1", "workbookWork/k2/b1:1"]), rd);
    ok("no saved writing → ONE set of workbooks/b1/read = true", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/b1/read", v: true }]), w.dbs.writes()); }
  { const w = world({ ink: { "workbookWork/k2/b1": { 3: { v: 1, s: [] } } } }); w.ctx.bksOpen("b1");
    w.ctx.bksSetRead(true); await tick(); await tick();
    const t = text(w.html("bks-in"));
    ok("saved writing → said plainly first, no write yet", w.dbs.writes().length === 0 && /Writing is saved in this book for Kid Two\./.test(t) && /pen goes away/.test(t) && /stays saved, hidden/.test(t), t);
    ok("…the kid named is the one with writing (not the other)", t.indexOf("Kid One") < 0);
    w.ctx.bksAskNo(); await tick(); ok("Keep the pen → nothing written, the question gone", w.dbs.writes().length === 0 && !/pen goes away/.test(text(w.html("bks-in"))));
    w.ctx.bksSetRead(true); await tick(); await tick(); w.ctx.bksReadYes(); await tick();
    ok("Yes → ONE set of workbooks/b1/read = true; workbookWork untouched", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/b1/read", v: true }]), w.dbs.writes()); }
  { const w = world(); w.ctx.bksOpen("b2");
    w.ctx.bksSetRead(true); await tick(); ok("a reading book → Just for reading again writes nothing", w.dbs.writes().length === 0);
    w.ctx.bksSetRead(false); await tick();
    ok("back to a kids-write book: ONE remove of workbooks/b2/read (that leaf only)", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "remove", p: "workbooks/b2/read" }]), w.dbs.writes()); }

  // ── pick a page ──
  console.log("\n── Where is printed page 1 → pick a page → workbooks/<id>/toc/offset ──");
  { const w = world(); w.ctx.bksOpen("b1");
    ok("no offset yet → \"Not set yet.\"", /Not set yet\./.test(w.html("bks-in")));
    w.ctx.bksPickOpen();
    ok("pick-a-page opens over the sheet with This is page 1", !!w.doc.getElementById("bks-pick") && !!w.doc.getElementById("bks-sheet") && /This is page 1/.test(w.html("bks-pick-bar")) && /file page 1 \/ 40/.test(w.html("bks-pick-bar")));
    for (let i = 0; i < 30; i++) w.ctx.bksPickGo(1); for (let i = 0; i < 5; i++) w.ctx.bksPickGo(-1);
    ok("◀ ▶ turn the page (and stop at the ends)", /file page 26 \/ 40/.test(w.html("bks-pick-bar")) && /p26\.jpg/.test(w.html("bks-pick-pg")));
    w.ctx.bksPickClose(); await tick();
    ok("turning pages and ✕ write nothing and read nothing", w.dbs.log.length === 0, w.dbs.log);
    ok("✕ returns to the sheet", !w.doc.getElementById("bks-pick") && !!w.doc.getElementById("bks-sheet") && /About this book/.test(w.html("bks-in")));
    w.ctx.bksPickOpen(); for (let i = 0; i < 25; i++) w.ctx.bksPickGo(1); w.ctx.bksPickThis(); await tick();
    ok("This is page 1 on file page 26 (a book with no toc): ONE set of workbooks/b1/toc/offset = 25", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/b1/toc/offset", v: 25 }]), w.dbs.writes());
    ok("…the pick view closes and the sheet says page 26 of the file is printed page 1", !w.doc.getElementById("bks-pick") && /page 26 of the file is printed page 1/.test(w.html("bks-msg")));
    w.ctx.wbBooks.b1.toc = { offset: 25 }; w.ctx.bksRender();
    ok("the proof line reads from the book: \"Page 26 of the file is printed page 1.\"", /Page 26 of the file is printed page 1\./.test(w.html("bks-proof")));
    w.ctx.bksPickOpen(); ok("pick-a-page starts on the current printed page 1", /file page 26 \/ 40/.test(w.html("bks-pick-bar")));
    w.ctx.bksPickThis(); await tick();
    ok("the same page again writes nothing", w.dbs.writes().length === 1 && /nothing to save/.test(w.html("bks-msg"))); }
  { const w = world(); w.ctx.bksOpen("b2");   // offset 4 + three lesson starts
    w.ctx.bksPickOpen(); for (let i = 0; i < 25; i++) w.ctx.bksPickGo(1); w.ctx.bksPickThis(); await tick();
    const t = text(w.html("bks-in"));
    ok("a book with an offset and lesson starts: no write yet, the before and after shown", w.dbs.writes().length === 0 && /moves every lesson and exercise link/.test(t) &&
      /Now: page 5 of the file is printed page 1\./.test(t) && /After: page 30 of the file is printed page 1\./.test(t) && /The 3 saved spots open 25 pages later\./.test(t), t);
    w.ctx.bksAskNo(); await tick(); ok("Keep it as it was → nothing written", w.dbs.writes().length === 0 && !/moves every/.test(text(w.html("bks-in"))));
    w.ctx.bksPickOpen(); w.ctx.bksPickGo(-1); w.ctx.bksPickGo(-1); w.ctx.bksPickThis(); await tick();
    ok("…earlier is said as earlier", /The 3 saved spots open 2 pages earlier\./.test(text(w.html("bks-in"))));
    w.ctx.bksOffYes(); await tick();
    ok("Yes, move them → ONE set of workbooks/b2/toc/offset = 2", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/b2/toc/offset", v: 2 }]), w.dbs.writes()); }
  { const w = world(); w.ctx.bksOpen("b3");   // exercise pages, no offset key
    w.ctx.bksPickOpen(); w.ctx.bksPickGo(1); w.ctx.bksPickGo(1); w.ctx.bksPickThis(); await tick();
    const t = text(w.html("bks-in"));
    ok("toc entries but no offset yet: still warned (Now: page 1 … After: page 3)", w.dbs.writes().length === 0 && /Now: page 1 of the file/.test(t) && /After: page 3 of the file/.test(t) && /The 2 saved spots open 2 pages later/.test(t), t);
    w.ctx.bksPickOpen(); w.ctx.bksPickThis(); await tick();
    ok("…and page 1 there (offset 0, the same as now) writes nothing", w.dbs.writes().length === 0 && /nothing to save/.test(w.html("bks-msg"))); }

  // ── dry run / no database ──
  console.log("\n── dry run and no database write nothing ──");
  for (const [what, o] of [["dry run (?dryrun=1)", { dry: true }], ["no database", { noDb: true }]]) {
    const w = world(o); w.ctx.bksOpen("b1");
    w.doc.getElementById("bks-name").value = "New"; w.ctx.bksSaveName();
    w.ctx.bksSetRead(true); await tick(); await tick();
    w.ctx.bksPickOpen(); w.ctx.bksPickGo(1); w.ctx.bksPickThis(); await tick();
    const w2 = world(o); w2.ctx.bksOpen("b2"); w2.ctx.bksSetRead(false); w2.ctx.bksPickOpen(); w2.ctx.bksPickGo(1); w2.ctx.bksPickThis(); w2.ctx.bksOffYes(); await tick();
    const n = (w.dbs ? w.dbs.writes().length : 0) + (w2.dbs ? w2.dbs.writes().length : 0);
    ok(what + ": name, reading, writing and offset all write nothing", n === 0);
    const said = o.dry ? /Dry run — nothing was saved/ : /Not connected to the database — nothing was saved/;
    ok("…and say so", said.test(w.html("bks-msg")) && said.test(w2.html("bks-msg")));
    ok("…the typed name stays in the box", /value="New"/.test(w.html("bks-in")));
  }

  console.log("\n── closing ──");
  { const w = world(); w.ctx.bksOpen("b1"); w.ctx.bksPickOpen(); w.ctx.bksClose();
    ok("✕ on the sheet closes both views; nothing written", !w.doc.getElementById("bks-sheet") && !w.doc.getElementById("bks-pick") && w.dbs.log.length === 0); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- crashed: " + (e && e.stack || e)); process.exit(1); });
