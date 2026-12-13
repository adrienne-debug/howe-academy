// 📱 NBTKEEPPAGE (Phase 0 of the notebook plan, audit bug 4, 2026-12-11): sending the week to the tablet again keeps each page's
// writing on its own page, even when the new copy has a page more or fewer. (1) block + wiring, (2) the pure page map and
// moves, (3) a tablet with the old copy open saves to the page's new number, (4) in Chromium: real notebooks rebuilt with an
// extra page taken out — every page's writing lands on the same page of the new copy.
// Run: node test_nbt_keep_page.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const nbs = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, info) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info !== undefined ? "  → " + JSON.stringify(info) : "")); } }
const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j); };
const TAB = slice("// NBTABLET_START", "// NBTABLET_END"), KP = slice("// NBTKEEPPAGE_START", "// NBTKEEPPAGE_END");

console.log("block + wiring");
ok(src.split("// NBTKEEPPAGE_START").length === 2 && TAB.indexOf("// NBTKEEPPAGE_START") > 0, "once, inside the notebook viewer block");
ok(KP.indexOf("2026-12-11") > 0 && /bug 4/.test(KP), "cites the audit bug and its date");
ok(!/\b(lincoln|ellis|lucy|julian|caleb)\b/i.test(KP) && KP.indexOf("\u{1F500}") < 0, "no kid names, no 🔀");
ok(!/\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(KP), "the block writes nothing itself — its moves ride nbtSend's one multi-path update");
const send = src.slice(src.indexOf("async function nbtSend(kid){"), src.indexOf("// ── the viewer ──"));
ok(/if\(!\(await nbtKeepPages\(kid,wk,student,upd\)\)\) throw new Error\([^\n]*\n    await db\.ref\(\)\.update\(upd\);/.test(send), "nbtSend: the moves join the same one update; if the old writing can't be read, nothing is sent");
ok(src.indexOf("writing stays with its page number") < 0 && src.indexOf("the writing moves with its page") > 0, "the Notebook tab's small print says the writing moves with its page");

console.log("the page map and the moves");
const c = { console, Object, Array, String, JSON, Number, parseInt, Promise, Math };
vm.createContext(c); vm.runInContext(KP, c);
const J = x => JSON.stringify(x);
ok(J(c.nbtPageMap(["a#1", "b#1", "c#1"], ["a#1", "x#1", "b#1", "c#1"])) === J({ 1: 1, 2: 3, 3: 4 }), "a page added → the pages after it move down one");
ok(J(c.nbtPageMap(["a#1", "x#1", "b#1"], ["a#1", "b#1"])) === J({ 1: 1, 2: 0, 3: 2 }), "a page taken out → it has no page; the ones after move up");
ok(J(c.nbtPageMap(["d#1", "d#2"], ["d#1", "e#1", "d#2"])) === J({ 1: 1, 2: 3 }), "two pages with the same name keep their order");
const W = (n) => ({ s: { k1: { c: "#1d4ed8", p: [[n / 10, 0.1]] } }, ts: n });
let mv = c.nbtWorkMoves("kidA", "week3", { 1: W(1), 2: W(2), 3: W(3) }, { 1: 1, 2: 3, 3: 4 });
ok(J(Object.keys(mv).sort()) === J(["notebookWork/kidA/week3/2", "notebookWork/kidA/week3/3", "notebookWork/kidA/week3/4"]) && mv["notebookWork/kidA/week3/2"] === null
  && mv["notebookWork/kidA/week3/3"].ts === 2 && mv["notebookWork/kidA/week3/4"].ts === 3, "page 1 untouched; 2 → 3, 3 → 4; old page 2 emptied", mv);
mv = c.nbtWorkMoves("kidA", "week3", { 1: W(1), 2: W(2), 3: W(3) }, { 1: 1, 2: 0, 3: 2 });
ok(mv["notebookWork/kidA/week3/kept_2"].ts === 2 && mv["notebookWork/kidA/week3/2"].ts === 3 && mv["notebookWork/kidA/week3/3"] === null && !("notebookWork/kidA/week3/1" in mv), "a gone page's writing is kept aside (kept_2), never dropped; 3 → 2", mv);
mv = c.nbtWorkMoves("kidA", "week3", { 2: W(2), kept_1: W(9) }, { 1: 1, 2: 2 });
ok(J(mv) === "{}", "nothing moved → nothing written (and an earlier kept_ is left alone)");
mv = c.nbtWorkMoves("kidA", "week3", [null, W(1), W(2)], { 1: 2, 2: 1 });
ok(mv["notebookWork/kidA/week3/2"].ts === 1 && mv["notebookWork/kidA/week3/1"].ts === 2 && Object.keys(mv).length === 2, "two pages that swap places swap their writing (Firebase hands a list back as an array)", mv);

console.log("nbtKeepPages in nbtSend");
(async () => {
  const mkSend = (built, old, work, fails) => {
    const reads = [];
    const k = { console, Object, Array, String, JSON, Number, parseInt, Promise, Math,
      nbtBuilt: () => built, nbtPages: d => d.pages, nbtPageLabel: p => p.label,
      DOMParser: function () { this.parseFromString = h => ({ pages: String(h).split(",").filter(Boolean).map(l => ({ label: l, getAttribute: () => null })) }); },
      db: { ref: p => ({ once: () => { reads.push(p); if (fails) return Promise.reject(new Error("offline")); return Promise.resolve({ val: () => /notebookDocs/.test(p) ? old : work }); } }) } };
    vm.createContext(k); vm.runInContext(KP, k); k.reads = reads; return k;
  };
  let k = mkSend(null, "", null), upd = { "notebookSettings/kidA/tablet/week3": { ts: 5 } };
  ok(await k.nbtKeepPages("kidA", "week3", "A,B", upd) === true && k.reads.length === 0 && J(upd["notebookSettings/kidA/tablet/week3"].sigs) === J(["A#1", "B#1"]), "the week's first copy: nothing read, the marker carries the page names");
  k = mkSend({ ts: 1 }, "A,B,C", { 1: W(1), 3: W(3) }); upd = { "notebookSettings/kidA/tablet/week3": { ts: 5 } };
  ok(await k.nbtKeepPages("kidA", "week3", "A,X,B,C", upd) === true && J(k.reads) === J(["notebookDocs/kidA/week3/student", "notebookWork/kidA/week3"]), "sending again: reads the old copy and its writing once");
  ok(upd["notebookWork/kidA/week3/4"].ts === 3 && upd["notebookWork/kidA/week3/3"] === null && !("notebookWork/kidA/week3/1" in upd), "…and C's writing follows C from page 3 to page 4", upd);
  k = mkSend({ ts: 1 }, "", null, true); upd = {};
  ok(await k.nbtKeepPages("kidA", "week3", "A", upd) === false, "the old writing can't be read (offline) → false, so nbtSend sends nothing");

  // ── (3) a tablet with the old copy open ──
  console.log("a tablet that still has the old copy open");
  const v = { kid: "kidA", wk: "week3", page: 3, key: "kk", dirty: false };
  let marker = { ts: 1 };
  const t = { console, Object, Array, String, JSON, Number, parseInt, Promise, Math, nbtView: v, HA_LS: { setItem() {} },
    nbtBuilt: () => marker, nbtPages: d => d.pages, nbtPageLabel: p => p.label,
    document: { getElementById: () => ({ contentDocument: { pages: ["A", "B", "C"].map(l => ({ label: l, getAttribute: () => null })) } }) },
    gwShowToast() {}, nbtClose() { t._closed = 1; }, nbtOpen(kid, wk, o) { t._opened = [kid, wk, o && o.day]; } };
  vm.createContext(t); vm.runInContext(KP, t);
  ok(t.nbtKeepPage(v) === 3 && v.docTs === 1, "same copy: saves to its own page number");
  marker = { ts: 2, sigs: ["A#1", "X#1", "B#1", "C#1"] };
  ok(t.nbtKeepPage(v) === 4 && v._stale === true, "Mom sent the week again: page C's writing saves to C's new number (4)");
  v.page = 2; marker = { ts: 2, sigs: ["A#1", "C#1"] };
  ok(t.nbtKeepPage(v) === "kept_2", "a page that is gone in the new copy saves aside (kept_2), never onto another page");
  v.dirty = true; ok(t.nbtKeepStale(v) === false && !t._closed, "unsaved writing first: the save goes, then the new copy opens");
  v.dirty = false; v.day = "monday"; ok(t.nbtKeepStale(v) === true && t._closed && J(t._opened) === J(["kidA", "week3", "monday"]), "then the new copy opens on the same day");

  // ── (4) Chromium: real notebooks ──
  let pw = null;
  try { pw = require("playwright"); } catch (e) { try { pw = require(path.join(require("child_process").execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(), "playwright")); } catch (e2) {} }
  if (!pw) console.log("Chromium — SKIPPED (Playwright not installed)");
  else {
    let browser; try { browser = await pw.chromium.launch(); } catch (e) { console.log("Chromium — SKIPPED: " + e.message.split("\n")[0]); }
    if (browser) {
      console.log("Chromium: real notebooks sent again with a page more or fewer");
      const w = {}; (new Function("window", "document", nbs))(w, {}); const H = w.HoweNotebooks;
      const DATES = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
      const mk = (kid, x) => { const T = ["📖 Morning Notebook — Morning Notebook", "📄 Math — p. 12", "📖 Closing Notebook — Closing Notebook"]; return Object.assign({ weekData: { dates: DATES, tasks: Object.keys(DATES).flatMap(d => T.map(tt => ({ who: kid, day: d, title: tt, time: "8:00 AM" }))) }, weekNum: "week20", weekDates: "December 14–18, 2026", extraPages: {}, pace: [], units: [], nbPageTags: true }, x || {}); };
      const page = await browser.newPage();
      const fns = TAB.slice(TAB.indexOf("function nbtPageLabel(p)"), TAB.indexOf("function nbtPageDays(doc)")) + "\n" + TAB.slice(TAB.indexOf("function nbtPages(doc)"), TAB.indexOf("function nbtShowPage(")) + "\n" + KP;
      await page.setContent("<html><body></body></html>"); await page.addScriptTag({ content: fns });
      for (const kid of ["julian", "lucy", "lincoln"]) {
        const cat = Array.from(new Set((nbs.match(/xpOn\(ctx, "([a-zA-Z]+)"\)/g) || []).map(m => ({ key: m.split('"')[1] })).map(o => o.key))).map(key => ({ key }));   // every optional page key the builders know
        const a = H.generate(kid, mk(kid)).student;
        const sa = await page.evaluate(h => nbtPageSigs(h), a);
        let off = null, b = null, sb = null;
        for (const p of cat) { const x = H.generate(kid, mk(kid, { extraPages: { [p.key]: { on: false } } })).student; const s = await page.evaluate(h => nbtPageSigs(h), x); if (s.length < sa.length && s.length > 3) { off = p.key; b = x; sb = s; break; } }
        if (!b) { ok(sa.length > 3 && new Set(sa).size === sa.length, kid + ": " + sa.length + " pages, every page name different (no optional page to take out)"); continue; }
        const r = await page.evaluate(([oa, ob]) => nbtPageMap(oa, ob), [sa, sb]);
        const moved = Object.keys(r).filter(o => r[o] && r[o] !== +o).length, gone = Object.keys(r).filter(o => !r[o]).length;
        ok(new Set(sa).size === sa.length && new Set(sb).size === sb.length, kid + ": every page has its own name (" + sa.length + " and " + sb.length + " pages)");
        ok(gone === sa.length - sb.length && moved > 0, kid + ": '" + off + "' taken out → " + gone + " page(s) gone, " + moved + " page(s) move up", { gone, moved });
        ok(Object.keys(r).every(o => !r[o] || sa[o - 1] === sb[r[o] - 1]), kid + ": every page's writing lands on the page with the same name");
        const back = await page.evaluate(([oa, ob]) => nbtPageMap(oa, ob), [sb, sa]);
        ok(Object.keys(back).every(o => back[o] && sb[o - 1] === sa[back[o] - 1]), kid + ": put back → every page's writing follows it again");
        const same = await page.evaluate(([oa]) => nbtPageMap(oa, oa), [sa]);
        ok(Object.keys(same).every(o => same[o] === +o), kid + ": sent again unchanged → nothing moves");
      }
      await browser.close();
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("crashed: " + (e && e.stack || e)); process.exit(1); });
