/*
 * ⚙ BOOKSET step 3 — side chips by hand (PLAN_linked_book_builder_2026-11-30.md; Adrienne's yes 2026-12-01: "Yes, start step 3").
 *   · the list in ⚙ Set up: every chip on this book — source page → target book and page, its words, go there, ✕ — with plain flags
 *     for a chip the viewer hides (book gone, page below 1, past the 4 shown, not a chip) or one that opens the wrong page (past
 *     the target's last page: wbOpen clamps it)
 *   · adding: the step 1 page view in mode "chip": source page → "➕ Chip to another book" → another loaded book → its pages in the
 *     same view → "Send here" → the words (pre-filled from the target's nearest lesson start; bksName: 60 max, no < >) → ONE set of
 *     workbooks/<id>/links/<source file page> = that page's whole array, the new chip {b, p: target FILE page, t} last
 *   · every chip not touched comes back byte for byte, same order, same fields (unknown ones too), stored as an array or an object
 *   · ✕ asks first, then ONE set of that page's array without it, or ONE remove of the page key when it was the last; a page that
 *     changed under the question writes nothing
 *   · 4 chips a page at most, flagged ones counted: a fifth is refused plainly
 *   · the real viewer (wbOpen / wblRender / wblGo / wblBack from index.html): a chip made here shows on its page, opens the very
 *     page Mom chose, and ↩ Back returns; a chip to a deleted book is hidden there and flagged in the list
 *   · dry run, no database, a kid's device: nothing written, nothing drawn
 *   run:  node test_bookset_chips.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const bsSrc = fs.existsSync(path.join(DIR, "bookset.js")) ? fs.readFileSync(path.join(DIR, "bookset.js"), "utf8") : "";
const fnSrc = (src, n) => { let i = src.indexOf("\nfunction " + n + "("); if (i < 0) i = src.indexOf("\nasync function " + n + "("); return i < 0 ? "" : src.slice(i + 1, src.indexOf("\n}\n", i) + 3); };
const line = (src, n) => { const i = src.indexOf("\nfunction " + n + "("); return i < 0 ? "" : src.slice(i + 1, src.indexOf("\n", i + 1)) + "\n"; };
const block = (src, n) => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END"); return a >= 0 && b > a ? src.slice(a, b) : ""; };
const text = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ");
const tick = () => new Promise(r => setTimeout(r, 0));
const J = x => JSON.stringify(x);

// ── made-up books: links = {"<source file page>": [{b, p: target file page, t}]} — array- AND object-stored, flagged ones too ──
const BOOKS = () => ({
  man: { id: "man", name: "Sample Teacher Manual", pages: 60, read: true, imgs: { 5: "m5", 10: "m10" }, added: 1, toc: { offset: 4, sec: { lesson_1: 1 } },
    links: {
      10: [{ b: "wb", p: 12, t: "Phonogram page", note: "kept as typed", x: [1, { y: 2 }] }, { t: "old book", b: "gone", p: 3 }],
      20: { 0: { b: "wb", p: 30, t: "Spelling" }, 5: { p: 0, b: "wb", t: "bad page", extra: true } },
      25: [{ b: "wb", p: 999, t: "past the end" }],
      30: [{ b: "wb", p: 1, t: "one" }, { b: "wb", p: 2, t: "two" }, { b: "gone", p: 3, t: "three" }, { b: "rd", p: 4, t: "four" }],
      35: [{ b: "wb", p: 5, t: "<img src=x onerror=1> a" }, { b: "wb", p: 6, t: "b" }, { b: "wb", p: 7, t: "c" }, { b: "wb", p: 8, t: "d" }, { b: "wb", p: 9, t: "e" }] } },
  wb: { id: "wb", name: "Sample Student Workbook", pages: 40, imgs: { 16: "w16" }, added: 2, toc: { offset: 2, sec: { lesson_1: 5, lesson_2: 12 } } },
  rd: { id: "rd", name: "Sample Reader", pages: 10, read: true, imgs: {}, added: 3 } });
const SUBJ = () => ({ kA: { ph: { workbook: "wb", display: "Phonics", lessonSeq: ["Lesson 1 · short vowels", "Lesson 2 · blends & more"] } } });

(async () => {
  console.log("\n── bookset.js: the side-chips part ──");
  const bb = block(bsSrc, "BOOKSET"), code = bb.replace(/^\s*\/\/.*$/gm, "");
  ok("inside the BOOKSET block, citing her yes for step 3", /Yes, start step 3/.test(bb) && /function bksChipSave\(/.test(bb) && /function bksChipList\(/.test(bb));
  ok("every write goes through bksWrite (one .set( in the file); the chip path is links/ + a checked page number", (code.match(/\.set\(/g) || []).length === 1 && (code.match(/\.update\(/g) || []).length === 1 && !/\.transaction\(|db\.ref\([^)]*\)\.push\(/.test(code) &&   // the one .update( is step 4's Save/Undo (test_bookset_find.js)
    /bksWrite\("links\/"\+/.test(code) && !/bksWrite\("links",/.test(code));
  ok("never the viewer (wbView, wbOpen, wbSave, wblPlace) or workbookPlace / workbookWork writes", !/\b(wbView|wbSave|wbAutoSaveSoon|wblPlace|wbOpen|workbookPlace)\b/.test(code) && !/workbookWork\/[^"]*"\)\.(set|remove)/.test(code));
  ok("no check, no export (step 5)", !/download|Blob\(|createObjectURL/i.test(code));
  ok("no 🔀, no family or kid name", bsSrc.indexOf("🔀") < 0 && !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Melanie|Zuri|Sara|Burris|DeWalt)\b/.test(bb));
  ok("index.html is not changed for this step (no bks name in it beyond step 1's door)", !/bksChip/.test(raw));
  if (!/function bksChipSave\(/.test(bsSrc)) { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(1); }

  // ── a set-up world: the real bookset.js + taskLessonRef + wblSecKey, a spy database, a tiny DOM ──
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
  function makeDb() {
    const log = [];
    const ref = p => ({ set(v) { log.push({ op: "set", p, v: JSON.parse(J(v)) }); return Promise.resolve(); }, remove() { log.push({ op: "remove", p }); return Promise.resolve(); },
      update(v) { log.push({ op: "update", p, v }); return Promise.resolve(); }, limitToFirst() { return this; },
      once() { log.push({ op: "read", p }); return Promise.resolve({ exists: () => false, val: () => null }); } });
    return { log, ref, writes: () => log.filter(x => x.op !== "read") };
  }
  function world(o) {
    o = o || {};
    const doc = makeDoc(), dbs = o.noDb ? null : makeDb();
    const ctx = { console, Promise, setTimeout, JSON, Object, Array, String, Math, Number, parseInt, window: {}, document: doc, db: dbs ? { ref: dbs.ref } : null,
      wbBooks: BOOKS(), currData: { subjects: SUBJ() }, ROSTER: ["k1"], SL_KLBL: { k1: "Kid One" }, alert: () => {}, _mom: o.mom !== false, _dry: !!o.dry };
    vm.createContext(ctx);
    vm.runInContext(fnSrc(raw, "esc") + fnSrc(raw, "taskLessonRef") + line(raw, "wblSecKey") + "\nfunction momHere(){ return _mom; }\nfunction _dryRun(){ return _dry; }\n", ctx);
    vm.runInContext(bsSrc, ctx);
    const el = id => (doc.getElementById(id) || {}).innerHTML || "";
    return { ctx, doc, dbs, inner: () => el("bks-in"), pick: () => el("bks-pick-ch"), bar: () => el("bks-pick-bar"), pg: () => el("bks-pick-pg") };
  }
  const apply = (books, ws) => ws.forEach(x => { const p = x.p.split("/").slice(1); let o = books; for (let i = 0; i < p.length - 1; i++) o = (o[p[i]] = o[p[i]] || {}); if (x.op === "remove") delete o[p[p.length - 1]]; else o[p[p.length - 1]] = JSON.parse(J(x.v)); });
  const orig = BOOKS().man.links;

  // ── the list ──
  {
    const w = world(); w.ctx.bksOpen("man");
    const h = w.inner(), t = text(h);
    ok("the sheet shows the part 'Side chips' and an add button", /Side chips/.test(t) && /onclick="bksChipOpen\(\)"/.test(h));
    ok("a chip row: source page → target book and page, its words, go there and ✕", /p\. 6 → Sample Student Workbook p\. 10 “Phonogram page”/.test(t) && /onclick="bksChipLook\(10,0\)"/.test(h) && /onclick="bksChipDel\(10,0\)"/.test(h), t);
    ok("an object-stored page is listed in the viewer's order (Object.values)", /p\. 16 → Sample Student Workbook p\. 28 “Spelling”/.test(t) && /bksChipDel\(20,1\)/.test(h));
    ok("flag: the book it goes to is gone — hidden in the viewer, no go there", /“old book”[^]*?isn’t in the app any more/.test(t) && !/bksChipLook\(10,1\)/.test(h) && /bksChipDel\(10,1\)/.test(h), t);
    ok("flag: a page below 1 — hidden in the viewer", /“bad page”[^]*?isn’t a real page/.test(t));
    ok("flag: past the target's last page — the chip opens its last page", /“past the end”[^]*?has only 40 pages/.test(t));
    ok("flag: a fifth chip on a page does not show", /“e”[^]*?Only 4 chips show on a page/.test(t) && !/“d”[^]{0,30}Only 4/.test(t));
    ok("words are escaped", h.indexOf("<img") < 0 && /&lt;img src=x onerror=1&gt; a/.test(h));
    ok("opening the list writes nothing", w.dbs.writes().length === 0);
  }
  // ── adding a chip ──
  let made;
  {
    const w = world(); w.ctx.bksOpen("man"); w.ctx.bksChipOpen();
    ok("➕ opens the step 1 page view (#bks-pick) on this book at printed page 1", !!w.doc.getElementById("bks-pick") && /file page 5 \/ 60/.test(w.bar()) && /Chip to another book/.test(w.bar()), text(w.bar()));
    w.ctx.bksPickTo(10);
    ok("the source page shows the chips already on it", /On this page: 2 chips/.test(text(w.pick())), text(w.pick()));
    w.ctx.bksChipNew();
    const p = w.pick();
    ok("'➕ Chip to another book' lists the OTHER loaded books, not this one", /bksChipBook\('wb'\)/.test(p) && /bksChipBook\('rd'\)/.test(p) && !/bksChipBook\('man'\)/.test(p), text(p));
    w.ctx.bksChipBook("man"); w.ctx.bksChipBook("nope");
    ok("…this book or a missing one can't be picked", !/Sample Student Workbook/.test(text(w.bar())) && w.dbs.writes().length === 0);
    w.ctx.bksChipBook("wb");
    ok("the other book's pages open in the same view, at its printed page 1", /file page 3 \/ 40/.test(w.bar()) && /Send here/.test(w.bar()) && /Sample Student Workbook/.test(text(w.bar())), text(w.bar()));
    w.ctx.bksPickTo(16);
    ok("…showing that book's page pictures", /src="w16"/.test(w.pg()));
    w.ctx.bksChipHere();
    const nm = w.doc.getElementById("bks-chip-name");
    ok("'Send here' asks for the words, pre-filled from the nearest lesson start (Lesson 2 starts at file 14)", /value="Lesson 2 · blends &amp; more"/.test(w.pick()) && /page 6 of Sample Teacher Manual → Sample Student Workbook p\. 14/.test(text(w.pick())), text(w.pick()));
    ok("nothing written yet", w.dbs.writes().length === 0);
    nm.value = "  Look at   the <b>chart</b>  ";
    w.ctx.bksChipSave(); await tick();
    made = { b: "wb", p: 16, t: "Look at the bchart/b" };
    const ws = w.dbs.writes();
    ok("save → ONE set of workbooks/man/links/10 = that page's array with the new chip {b, p: target FILE page, t} last", ws.length === 1 && ws[0].op === "set" && ws[0].p === "workbooks/man/links/10" && J(ws[0].v[2]) === J(made), ws);
    ok("…the untouched chips byte for byte, same order, same fields (unknown ones too)", ws[0].v.length === 3 && J(ws[0].v[0]) === J(orig[10][0]) && J(ws[0].v[1]) === J(orig[10][1]));
    ok("…said plainly, back on the source page for the next one", /✓ Chip saved/.test(text(w.pick())) && /file page 10 \/ 60/.test(w.bar()) && /Chip to another book/.test(w.bar()), text(w.pick()));
    // object-stored page
    w.ctx.bksPickTo(20); w.ctx.bksChipNew(); w.ctx.bksChipBook("rd"); w.ctx.bksPickTo(4); w.ctx.bksChipHere();
    ok("no lesson start in the target: the words start empty, and empty words are refused", /id="bks-chip-name"[^>]*value=""/.test(w.pick()) && (w.doc.getElementById("bks-chip-name").value = "", w.ctx.bksChipSave(), /A chip needs a few words/.test(text(w.pick()))) && w.dbs.writes().length === 1, text(w.pick()));
    w.doc.getElementById("bks-chip-name").value = "x".repeat(70); w.ctx.bksChipSave(); await tick();
    const o = w.dbs.writes()[1];
    ok("an object-stored page: written back as an array — its chips in the viewer's order, byte for byte, then the new one", o && o.p === "workbooks/man/links/20" && J(o.v) === J([orig[20][0], orig[20][5], { b: "rd", p: 4, t: "x".repeat(60) }]), o);
  }
  // ── 4 a page ──
  {
    const w = world(); w.ctx.bksOpen("man"); w.ctx.bksChipOpen(); w.ctx.bksPickTo(30); w.ctx.bksChipNew();
    ok("a page with 4 chips (a flagged one counted): a fifth is refused plainly, no book list", /already has 4 chips/.test(text(w.pick())) && !/bksChipBook\(/.test(w.pick()) && w.dbs.writes().length === 0, text(w.pick()));
    w.ctx.bksPickTo(10); w.ctx.bksChipNew(); w.ctx.bksChipBook("wb"); w.ctx.bksChipHere();
    w.ctx.wbBooks.man.links[10] = orig[30].slice();   // the page filled up meanwhile (another device)
    w.ctx.bksChipSave(); await tick();
    ok("…checked again at save: a page that filled up meanwhile writes nothing", w.dbs.writes().length === 0 && /already has 4 chips/.test(text(w.pick())));
  }
  // ── ✕ removes one ──
  {
    const w = world(); w.ctx.bksOpen("man"); w.ctx.bksChipDel(10, 1);
    ok("✕ asks first, naming the chip; nothing written", /Remove the chip “old book”/.test(text(w.inner())) && w.dbs.writes().length === 0, text(w.inner()));
    w.ctx.bksChipYes(); await tick();
    ok("…the yes → ONE set of links/10 = the other chip, byte for byte", J(w.dbs.writes()) === J([{ op: "set", p: "workbooks/man/links/10", v: [orig[10][0]] }]), w.dbs.writes());
    w.ctx.bksChipDel(20, 0); w.ctx.bksChipYes(); await tick();
    ok("an object-stored page: ONE set of links/20 = the chip left, byte for byte (unknown field kept)", J(w.dbs.writes()[1]) === J({ op: "set", p: "workbooks/man/links/20", v: [orig[20][5]] }), w.dbs.writes()[1]);
    w.ctx.bksChipDel(25, 0); w.ctx.bksChipYes(); await tick();
    ok("the page's last chip → ONE remove of workbooks/man/links/25 (the page key goes)", J(w.dbs.writes()[2]) === J({ op: "remove", p: "workbooks/man/links/25" }));
    w.ctx.bksChipDel(30, 0); w.ctx.wbBooks.man.links[30] = [{ b: "wb", p: 9, t: "moved in" }].concat(orig[30]); w.ctx.bksChipYes(); await tick();
    ok("a page that changed under the question writes nothing and says so", w.dbs.writes().length === 3 && /changed/.test(text(w.inner())), text(w.inner()));
    w.ctx.bksChipDel(99, 0); w.ctx.bksChipDel(10, 7); w.ctx.bksChipDel("10/x", 0); w.ctx.bksChipYes(); await tick();
    ok("✕ on a page or chip that isn't there does nothing", w.dbs.writes().length === 3);
    ok("…every path written was one page of this book's links", w.dbs.writes().every(x => /^workbooks\/man\/links\/\d+$/.test(x.p)));
  }
  // ── go there ──
  {
    const w = world(); w.ctx.bksOpen("man"); w.ctx.bksChipLook(10, 0);
    ok("go there opens the target book's page in the page view, writing nothing", /Sample Student Workbook/.test(text(w.bar())) && /file page 12 \/ 40/.test(w.bar()) && !/Send here|This is page 1|lesson starts here/.test(w.bar()) && w.dbs.writes().length === 0, text(w.bar()));
    w.ctx.bksPickClose();
    ok("…✕ returns to the sheet", !w.doc.getElementById("bks-pick") && /Side chips/.test(text(w.inner())));
  }
  // ── dry run, no database, a kid's device ──
  {
    const w = world({ dry: true }); w.ctx.bksOpen("man"); w.ctx.bksChipOpen(); w.ctx.bksPickTo(10); w.ctx.bksChipNew(); w.ctx.bksChipBook("wb"); w.ctx.bksPickTo(16); w.ctx.bksChipHere(); w.ctx.bksChipSave(); await tick();
    const said = /Dry run — nothing was saved/.test(text(w.pick()));
    w.ctx.bksPickClose(); w.ctx.bksChipDel(10, 0); w.ctx.bksChipYes(); await tick();
    ok("dry run: adding and ✕ write nothing, and say so", w.dbs.log.length === 0 && said && /Dry run — nothing was saved/.test(text(w.inner())));
    const n = world({ noDb: true }); n.ctx.bksOpen("man"); n.ctx.bksChipOpen(); n.ctx.bksPickTo(10); n.ctx.bksChipNew(); n.ctx.bksChipBook("wb"); n.ctx.bksPickTo(16); n.ctx.bksChipHere(); n.ctx.bksChipSave(); await tick();
    ok("no database: nothing written, said plainly", /Not connected to the database — nothing was saved/.test(text(n.pick())));
    const k = world({ mom: false });
    ok("a kid's device: the sheet never opens", k.ctx.bksOpen("man") === false);
    k.ctx.bksChipOpen(); k.ctx.bksChipNew(); k.ctx.bksChipBook("wb"); k.ctx.bksChipHere(); k.ctx.bksChipSave(); k.ctx.bksChipDel(10, 0); k.ctx.bksChipYes(); k.ctx.bksChipLook(10, 0); await tick();
    ok("…and no chip call draws or writes anything there", Object.keys(k.doc.top).length === 0 && k.dbs.log.length === 0);
    const m = world(); m.ctx.bksOpen("man"); m.ctx.bksChipOpen(); m.ctx.bksPickTo(10); m.ctx.bksChipNew(); m.ctx.bksChipBook("wb"); m.ctx.bksPickTo(16); m.ctx.bksChipHere(); m.ctx._mom = false; m.ctx.bksChipSave(); await tick();
    ok("Mom mode gone before Save: nothing written", m.dbs.writes().length === 0);
  }

  // ── the real viewer: the chip made above shows, goes there, and Back returns; a chip to a deleted book is hidden ──
  console.log("\n── the viewer (index.html: wbOpen, wblRender, wblGo, wblBack) ──");
  const BLK = block(raw, "WBLINK") + "// WBLINK_END";
  const FNS = ["esc", "wbBook", "wbInkPath", "wbPageFor", "wbMomEyes", "wbOpen", "wbClose", "wbBarRender", "wbTool", "wbGo", "wbLoadPage", "wbFit", "wbWatchFit", "wbPaint",
    "wbMarkDirty", "wbAutoSaveSoon", "wbSave", "wbAssignClean", "wbAssignLast", "wbAssignRender", "wbGoAssign"];
  function viewer(books) {
    const reg = {}, timers = [];
    const unreg = el => { if (el.id && reg[el.id] === el) delete reg[el.id]; (el.children || []).forEach(unreg); };
    const make = id => {
      const el = { id: id || "", style: {}, children: [], parentNode: null, _html: "", textContent: "",
        appendChild(c) { if (c.parentNode) c.parentNode.children = c.parentNode.children.filter(x => x !== c); c.parentNode = this; this.children.push(c); const r = e => { if (e.id) reg[e.id] = e; e.children.forEach(r); }; if (this.id && reg[this.id] === this || this === body) r(c); return c; },
        insertBefore(c, ref) { if (c.parentNode) c.parentNode.children = c.parentNode.children.filter(x => x !== c); c.parentNode = this; const i = this.children.indexOf(ref); this.children.splice(i < 0 ? this.children.length : i, 0, c); if (c.id) reg[c.id] = c; return c; },
        remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(x => x !== this); unreg(this); this.parentNode = null; },
        insertAdjacentHTML() {}, getBoundingClientRect() { return { width: 0, height: 0 }; }, getContext() { return new Proxy({}, { get: () => () => {} }); } };
      Object.defineProperty(el, "innerHTML", { get() { return this._html; }, set(h) { this._html = h; this.children.forEach(unreg); this.children = []; const re = /id="([^"]+)"/g; let m; while ((m = re.exec(h))) { const c = make(m[1]); c.parentNode = this; this.children.push(c); reg[m[1]] = c; } } });
      return el;
    };
    const body = make("body"), ls = {};
    const ctx = { console, JSON, Object, Array, String, Number, Math, Promise, Error, Date, parseInt, setImmediate,
      wbBooks: books, wbView: null, _wbAutoT: null, _wbRO: null, WB_PEN: "#1d4ed8", WB_MOMPEN: "#dc2626", WB_MAXP: 400,
      momHere: () => false, adminPinUnlocked: false, _dryRun: () => true, alert: () => {}, confirm: () => true, dbg: () => {}, SL_KCOL: {}, SL_KLBL: {},
      _todayDay: "monday", DAY_LBL: { monday: "Monday" }, currData: { subjects: {} }, taskLessonRef: () => "",
      HA_LS: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; } },
      db: null, setTimeout: (f, ms) => { timers.push(f); return timers.length; }, clearTimeout: () => {},
      document: { getElementById: id => reg[id] || null, createElement: () => make(""), body }, window: {} };
    vm.createContext(ctx);
    vm.runInContext(FNS.map(n => fnSrc(raw, n)).join("\n") + "\n" + BLK, ctx);
    return { ctx, reg, call: e => vm.runInContext(e, ctx), strip: () => { const el = reg["wb-link"]; return el && el.style.display !== "none" ? el.innerHTML : ""; } };
  }
  const flush = async () => { for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };
  {
    const books = BOOKS(); apply(books, [{ op: "set", p: "workbooks/man/links/10", v: [orig[10][0], orig[10][1], made] }]);
    const v = viewer(books); v.call("wbOpen('man','k1',10)");
    const s = v.strip();
    ok("the chip made here shows on its page, with the target's PRINTED page (file 16 − offset 2 = 14) and its words", /📓 <b>p\. 14<\/b> Look at the bchart\/b/.test(s), s);
    ok("the chip to a deleted book is hidden in the viewer (and flagged in the list, above)", s.indexOf("old book") < 0 && /Phonogram page/.test(s));
    const i = (s.match(/wblGo\((\d)\)[^<]*<b>p\. 14/) || [])[1];
    await v.call("wblGo(" + i + ")"); await flush();
    ok("tapping it opens the very page Mom chose: Sample Student Workbook, file page 16", v.ctx.wbView && v.ctx.wbView.bookId === "wb" && v.ctx.wbView.page === 16, v.ctx.wbView && [v.ctx.wbView.bookId, v.ctx.wbView.page]);
    ok("…with ↩ Back to the manual's page", /↩ Back to Teacher Manual · p\. 6/.test(v.strip()), v.strip());
    await v.call("wblBack()"); await flush();
    ok("↩ Back returns to the manual, file page 10", v.ctx.wbView && v.ctx.wbView.bookId === "man" && v.ctx.wbView.page === 10);
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
