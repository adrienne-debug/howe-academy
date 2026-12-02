// 🎨 LR3_LOOKSETS — the 4th- and 6th-grade "Read and answer" pages follow the colour set Mom picked for that notebook
// (her answer 2026-12-01, "Yes, build it", to "Should the 4th and 6th grade Read and answer pages use each kid's own colour
// set?"). The rest of those pages already followed it; the three colours LR3_TOKFIX had fixed (the instructions box's border,
// the question numbers' white, the choice letters' white fill) now come from that notebook's own palette.
// Run: node test_lr3_looksets.js
//   (a) the block: one, inside NBLADREAD3 right before LR3_TOKFIX, dated, quoting her yes; it names only palette entries that
//       exist, one per token LR_CSS holds, for both notebooks; lr3Css reads it; lr3LuFix still runs after it
//   (b) baseline = THIS tree minus the feature (the block cut, lr3Css's call put back, the one new palette entry cut — built
//       below, no git): the default set (nothing saved, or "") is byte for byte the baseline in both notebooks; the 1st-grade
//       notebook and every Pre-K look are byte for byte the baseline for every set; every other set differs from the
//       baseline only in those three values; no {{ in any output of any notebook, any set, ladder off or on
//   (c) in headless Chrome, every passage (plain, write-first front and back) and the key page of every level, in each set:
//       no page clipped, every element the same size and place as in the default set; whole builds too; the colours as
//       painted — text on each fill (contrast, worst pair per set), writing lines the same grey in black-and-white print
//       (skipped when Chrome is not installed; set CHROME_BIN for another path)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// STARTER_LADDERS (2026-12-02) is a later block built on this one (the starter notebook prints the ladders; its own test is
// test_starter_ladders.js, which proves every other notebook byte for byte): it is cut from the file here, so this slice is tested alone.
const cutSL = (s) => { const a = s.indexOf("  // STARTER_LADDERS_START"), b = s.indexOf("  // STARTER_LADDERS_END\n"); if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b + "  // STARTER_LADDERS_END\n".length); return s.split("\n").filter((l) => !/\/\/ STARTER_LADDERS/.test(l)).join("\n"); };
const SRC = cutSL(rd("notebooks.js")), READ = JSON.parse(rd("ladders/read_and_answer.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;

// ── (a) the block ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the block");
const S = "  // LR3_LOOKSETS_START", E = "  // LR3_LOOKSETS_END\n";
const b0 = SRC.indexOf(S), b1 = SRC.indexOf(E), blk = SRC.slice(b0, b1 + E.length);
const n3a = SRC.indexOf("  // NBLADREAD3_START"), n3b = SRC.indexOf("  // NBLADREAD3_END");
ok("one LR3_LOOKSETS block, inside NBLADREAD3, right before the LR3_TOKFIX block's lead-in comment", b0 > n3a && b1 > b0 && b1 < n3b && SRC.indexOf(S, b0 + 1) < 0 &&
  SRC.indexOf(E, b1 + 1) < 0 && SRC.indexOf("  // LR3_TOKFIX_START") > b1 && SRC.indexOf("  // LR3_TOKFIX_START") - b1 < 400);
ok("dated, quoting her yes", /2026-12-01/.test(blk) && /"Yes, build it"/.test(blk) && /own colour set/.test(blk));
ok("no kid or family name in the block or this test", !NAMES.test(blk) && !NAMES.test(rd("test_lr3_looksets.js").split("\n").filter((l) => !/^const NAMES =/.test(l)).join("\n")));
ok("the block writes nothing, reads no DOM", !/db\.|firebase|document\.|window\./i.test(blk.replace(/^\s*\/\/.*$/gm, "")));
ok("the block holds no colour literal and no 1st-grade token (only the two notebooks' own tokens)", !/#[0-9a-fA-F]{3,8}\b|rgba?\(|\{\{lu:/.test(blk));
const CALL = "lr3SetFix(LR_CSS, k)", OLDCALL = "lr3LuFix(LR_CSS)";
const lc = SRC.indexOf("  function lr3Css(k) {");
ok("lr3Css reads it, once, on the older notebooks' path; lr3LuFix still runs after it (so no raw token can get through)",
  SRC.split(CALL).length === 2 && SRC.indexOf(CALL) > lc && SRC.indexOf(CALL) < SRC.indexOf("\n  }\n", lc) && SRC.indexOf(OLDCALL) < 0 && /return lr3LuFix\(/.test(blk));
const PAL_LINE = /\n\s+lrHowLine: "#e8d9a8"[^\n]*/;
ok("one new palette entry, in the 4th-grade palette's warm group (its yellows, beside the box's own fill)", (SRC.match(PAL_LINE) || []).length === 1 &&
  SRC.lastIndexOf("warm: {", SRC.search(PAL_LINE)) > SRC.lastIndexOf("accent: {", SRC.search(PAL_LINE)) && SRC.lastIndexOf("var EL_PAL = {", SRC.search(PAL_LINE)) > SRC.lastIndexOf("var LN_PAL = {", SRC.search(PAL_LINE)));

// ── load: now + the baseline ─────────────────────────────────────────────────────────────────────────────────────────
const HOOK = "_internal: {";
const T_HOOK = HOOK + " lr3Page: lr3Page, lr3Css: lr3Css, lr3AddCss: lr3AddCss, lr3Parent: lr3Parent, LR_CSS: LR_CSS, LR3_SETS: LR3_SETS, ellShell: ellShell, lnFullHtml: lnFullHtml, lnSheet: lnSheet," +
  " lnPaint: lnPaint, lnLookPalette: lnLookPalette, elPaint: elPaint, elLookPalette: elLookPalette, generateEllis: generateEllis, generateLincoln: generateLincoln, generateLucy: generateLucy,";
const BASE = (SRC.slice(0, b0) + SRC.slice(b1 + E.length)).replace(CALL, OLDCALL).replace(PAL_LINE, "").replace(/(unitCream: "#fffbe8"),\n/, "$1\n");
ok("the baseline: the block, its call and the palette entry cut; nothing of the feature left", !/LR3_SETS|lr3SetFix|lrHowLine|LR3_LOOKSETS/.test(BASE) && BASE.split(OLDCALL).length === 2 &&
  BASE.length < SRC.length - blk.length);
const load = (s) => { const w = {}; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC.replace(HOOK, T_HOOK)), OLD = load(BASE), I = NB._internal;
const KIDS = Object.keys(NB.GENERATORS), byBuild = (b) => KIDS.filter((k) => NB.GENERATORS[k].build === b);
const K4 = byBuild(I.generateEllis)[0], K6 = byBuild(I.generateLincoln)[0], K1 = byBuild(I.generateLucy)[0];
const PREK = KIDS.filter((k) => NB.notebookOptions(k, {}).prek);
ok("found the 4th-, 6th- and 1st-grade notebooks and the Pre-K ones by their builders (no names)", !!K4 && !!K6 && !!K1 && PREK.length >= 1 &&
  byBuild(I.generateEllis).length === 1 && byBuild(I.generateLincoln).length === 1);
const looksOf = (k) => [undefined].concat(NB.notebookOptions(k, {}).looks.map((l) => l.key));
const SETS4 = looksOf(K4).filter((t) => t), SETS6 = looksOf(K6).filter((t) => t);
ok("the 4th- and 6th-grade notebooks each offer their own look + three colour sets", SETS4.length === 3 && SETS6.length === 3, [SETS4, SETS6]);
const EP = I.elLookPalette(""), LP = I.lnLookPalette("");
const tokName = (t) => t.replace(/^\{\{(el|ln):(\w+)\}\}$/, "$2");
ok("each notebook's map names one entry per token LR_CSS holds (goldLine, whiteName), each a real entry of its own palette",
  JSON.stringify(Object.keys(I.LR3_SETS).sort()) === '["ln","tf"]' && Object.keys(I.LR3_SETS).every((k) => JSON.stringify(Object.keys(I.LR3_SETS[k]).sort()) === '["goldLine","whiteName"]') &&
  JSON.stringify((I.LR_CSS.match(/\{\{lu:\w+\}\}/g) || []).map((t) => t.slice(5, -2)).filter((v, i, a) => a.indexOf(v) === i).sort()) === '["goldLine","whiteName"]' &&
  Object.values(I.LR3_SETS.tf).every((t) => /^\{\{el:\w+\}\}$/.test(t) && tokName(t) in EP) && Object.values(I.LR3_SETS.ln).every((t) => /^\{\{ln:\w+\}\}$/.test(t) && tokName(t) in LP));
ok("…and on its own look they are today's colours exactly (the pale-gold border, white)", ["tf", "ln"].every((k) => {
  const P = k === "tf" ? EP : LP; return P[tokName(I.LR3_SETS[k].goldLine)] === "#e8d9a8" && P[tokName(I.LR3_SETS[k].whiteName)] === "white"; }));

// ── fixtures ─────────────────────────────────────────────────────────────────────────────────────────────────────
const TR = NB.ladders.track("reading", READ);
const rl = (lv, wf) => { const st = { on: true, lv, opt: false, cur: null, days: null }; return { reading: Object.assign({}, st, { lvFrom: "saved", ready: true, wf: wf || "", next: NB.ladders.next(TR, st, 12, 2) }) }; };
const DATES = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const base = (extra) => Object.assign({ weekNum: "week12", weekDates: "Nov 16–20, 2026", weekData: { dates: DATES, tasks: [] }, extraPages: {}, nbKidName: "Sam" }, extra || {});
const FIX = { off: base(), offLadder: base({ ladders: { reading: { on: false } } }), g1: base({ ladders: rl("g1") }), g3both: base({ ladders: rl("g3", "both") }),
  g4: base({ ladders: rl("g4") }), g5one: base({ ladders: rl("g5", "one") }), g6: base({ ladders: rl("g6") }), g78both: base({ ladders: rl("g78", "both") }) };
const ctxOf = (f, t) => t === undefined ? FIX[f] : Object.assign({}, FIX[f], { notebookTheme: t });
const out = (N, k, f, t) => JSON.stringify(N.generate(k, ctxOf(f, t)));

// ── (b) byte for byte ────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) the default set unchanged, the 1st-grade and Pre-K notebooks unchanged, other sets change only the three colours");
let dBad = [], dRuns = 0;
[K4, K6].forEach((k) => [undefined, ""].forEach((t) => Object.keys(FIX).forEach((f) => { dRuns++; if (out(NB, k, f, t) !== out(OLD, k, f, t)) dBad.push(k + "/" + f + "/" + t); })));
ok(dRuns + " builds of the 4th/6th-grade notebooks on their default set (nothing saved, and \"\") × every fixture: byte for byte the baseline (student, parent, cursors)", !dBad.length, dBad);
let oBad = [], oRuns = 0;
KIDS.filter((k) => k !== K4 && k !== K6).forEach((k) => looksOf(k).forEach((t) => Object.keys(FIX).forEach((f) => { oRuns++; if (out(NB, k, f, t) !== out(OLD, k, f, t)) oBad.push(k + "/" + f + "/" + t); })));
ok(oRuns + " builds of every other notebook (the 1st-grade one: own look + every set; every Pre-K look) × every fixture: byte for byte the baseline", !oBad.length && looksOf(K1).length === 6, oBad.slice(0, 4));
// another set: the only difference from the baseline is the three values, in the .lr-how / .lr-n / .lr-l rules
const PALOF = { [K4]: (t) => I.elLookPalette(t), [K6]: (t) => I.lnLookPalette(t) };
const kOf = { [K4]: "tf", [K6]: "ln" };
let sBad = [], sRuns = 0, changed = {};
[K4, K6].forEach((k) => (k === K4 ? SETS4 : SETS6).forEach((t) => Object.keys(FIX).forEach((f) => {
  sRuns++;
  const P = PALOF[k](t), M = I.LR3_SETS[kOf[k]], gl = P[tokName(M.goldLine)], wh = P[tokName(M.whiteName)];
  const n = NB.generate(k, ctxOf(f, t)), o = OLD.generate(k, ctxOf(f, t));
  const back = (s) => s.replace(/(\.lr-how \{[^}]*border:1\.5px solid )([^;]+);/g, (m, a, v) => v === gl ? a + "#e8d9a8;" : m)
    .replace(/(\.lr-n \{[^}]*color:)([^;]+);/g, (m, a, v) => v === wh ? a + "white;" : m).replace(/(\.lr-l \{[^}]*background:)([^;]+);/g, (m, a, v) => v === wh ? a + "white;" : m);
  const same = JSON.stringify(Object.assign({}, n, { student: back(n.student), parent: back(n.parent) })) === JSON.stringify(o);
  if (!same) sBad.push(k + "/" + f + "/" + t);
  if (JSON.stringify(n) !== JSON.stringify(o)) changed[k + "/" + t] = true;
  if (/^off/.test(f) && JSON.stringify(n) !== JSON.stringify(o)) sBad.push("ladder off changed: " + k + "/" + f + "/" + t);
})));
ok(sRuns + " builds on the other sets: with the set's border colour and white put back to today's, byte for byte the baseline (nothing else moved); ladder off = the baseline", !sBad.length, sBad.slice(0, 4));
const ch6 = SETS6.filter((t) => changed[K6 + "/" + t]), ch4 = SETS4.filter((t) => changed[K4 + "/" + t]);
ok("6th grade: every set turns the border (its golds turn on every set) — " + ch6.join(", "), ch6.length === 3);
ok("4th grade: the sets that turn its yellows turn the border (" + ch4.join(", ") + "); a set that keeps its yellows keeps it, like the box's own fill",
  ch4.every((t) => I.elLookPalette(t).lrHowLine !== "#e8d9a8") && SETS4.filter((t) => ch4.indexOf(t) < 0).every((t) => I.elLookPalette(t).wordBg === EP.wordBg && I.elLookPalette(t).lrHowLine === "#e8d9a8") && ch4.length >= 1);
let tBad = [], tRuns = 0;
KIDS.forEach((k) => looksOf(k).forEach((t) => Object.keys(FIX).forEach((f) => { const s = out(NB, k, f, t); tRuns++; if (s.indexOf("{{") >= 0) tBad.push(k + "/" + f + "/" + t + ": " + s.slice(s.indexOf("{{") - 30, s.indexOf("{{") + 30)); })));
ok(tRuns + " builds (every notebook × its looks × every fixture): no {{ anywhere", !tBad.length, tBad.slice(0, 3));

// ── (c) in Chrome: fit, sizes, colours ──────────────────────────────────────────────────────────────────────────────
console.log("(c) page fit and colours, Google Chrome headless, each notebook's own CSS painted in each set");
const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!fs.existsSync(CHROME)) console.log("  page measurement — SKIPPED (no Google Chrome at " + CHROME + "; set CHROME_BIN)");
else {
  const MEASURE = function () {
    function bg(e) { while (e) { var c = getComputedStyle(e).backgroundColor; if (c && c !== "transparent" && !/^rgba\(.*,\s*0\)$/.test(c)) return c; e = e.parentElement; } return "rgb(255, 255, 255)"; }
    function one(sel, f) { var e = document.querySelector(sel); return e ? f(e, getComputedStyle(e)) : null; }
    var pages = [].map.call(document.querySelectorAll(".page"), function (pg) {
      var lab = pg.getAttribute("data-lab") || "", r = pg.getBoundingClientRect();
      var b = pg.querySelector(".lr-body, .lr-kbody, .page-body, .body"), o = { lab: lab, h: Math.round(r.height), clip: pg.scrollHeight - pg.clientHeight, wide: pg.scrollWidth - pg.clientWidth };
      if (b) { var low = 0; [].forEach.call(b.children, function (c) { var y = c.getBoundingClientRect().bottom; if (y > low) low = y; });
        o.spare = Math.round(b.getBoundingClientRect().bottom - parseFloat(getComputedStyle(b).paddingBottom) - low); o.clip = Math.max(o.clip, b.scrollHeight - b.clientHeight); }
      o.geo = [].map.call(pg.querySelectorAll("*"), function (e) { var q = e.getBoundingClientRect(); return Math.round((q.top - r.top) * 10) + ":" + Math.round(q.height * 10) + ":" + Math.round(q.width * 10); }).join(",");
      return o;
    });
    var col = {
      how: one(".lr-how", function (e, s) { return [s.color, bg(e), s.borderTopColor]; }),
      title: one(".lr-title", function (e, s) { return [s.color, bg(e)]; }),
      text: one(".lr-text p", function (e, s) { return [s.color, bg(e)]; }),
      stem: one(".lr-stem", function (e, s) { return [s.color, bg(e)]; }),
      choice: one(".lr-c", function (e, s) { return [s.color, bg(e)]; }),
      num: one(".lr-n", function (e, s) { return [s.color, bg(e)]; }),
      letter: one(".lr-l", function (e, s) { return [s.color, bg(e), s.borderTopColor]; }),
      why: one(".lr-why", function (e, s) { return [s.color, bg(e)]; }),
      kwf: one(".lr-kwf", function (e, s) { return [s.color, bg(e)]; }),
      line: one(".lr-wl", function (e, s) { return [s.borderBottomColor, bg(e)]; })
    };
    return { pages: pages, col: col };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lr3looksets-"));
  const run = (html, tag) => {
    const f = path.join(dir, tag + ".html");
    fs.writeFileSync(f, html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace("</body>", "<script>window.addEventListener('load',function(){document.body.setAttribute('data-r',JSON.stringify((" + MEASURE.toString() + ")()));});</script></body>"));
    for (let tryN = 0; tryN < 3; tryN++) {
      const r = cp.spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + path.join(dir, "prof_" + tag + tryN), "--virtual-time-budget=3000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 29, timeout: 180000 });
      const m = /data-r="([^"]*)"/.exec(String(r.stdout || ""));
      if (m) return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
    }
    return null;
  };
  console.log("  web fonts not loaded (as in the other notebook fit tests): the fallback fonts are used");
  const ALL = []; TR.order.forEach((lv) => TR.levels[lv].items.forEach((it, i) => ALL.push({ lv, label: TR.levels[lv].label, num: i + 1, of: TR.levels[lv].items.length, id: it.id, item: it })));
  const hasWf = (x) => !/^g[12]$/.test(x.lv) && x.item.q.some((q) => q.writeFirst === true);
  const lab = (h, s) => h.replace(/<div class="page"/, '<div class="page" data-lab="' + s + '"');
  const GRADES = [["4th grade", K4, "tf", { k: "tf", wn: 12, dates: DATES }, SETS4], ["6th grade", K6, "ln", { k: "ln", wn: 12, dates: DATES, emoji: "🐍" }, SETS6]];
  // the pages, painted the way each build paints them (its sheet, then every token in the set's colours)
  const doc = (lk, pages, t) => {
    const css = I.lr3Css(lk);
    if (lk === "tf") return I.elPaint(I.lr3AddCss(I.ellShell(pages), css), I.elLookPalette(t));
    return I.lnPaint(I.lnSheet(I.lr3AddCss(I.lnFullHtml("fit", pages), css)), I.lnLookPalette(t));
  };
  const lum = (c) => { const m = String(c).match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2]].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const TEXT = { how: "instructions on the box", title: "passage title on the passage box", text: "passage text on the passage box", stem: "question on the page", choice: "choice on the page",
    num: "question number on its circle", letter: "choice letter on its circle", why: "why line (key page)", kwf: "“written first” (key page)" };
  const report = {};
  for (const [nm, K, lk, look, SETS] of GRADES) {
    const pages = [];
    for (const x of ALL) for (const mode of (hasWf(x) ? ["plain", "front", "back"] : ["plain"])) pages.push(lab(I.lr3Page(look, "tuesday", x, mode), x.lv + "|" + x.id + "|" + mode));
    TR.order.forEach((lv) => { const two = TR.levels[lv].items.slice().sort((a, b) => JSON.stringify(b.q).length - JSON.stringify(a.q).length).slice(0, 2);
      pages.push(lab(I.lr3Parent(look, "Nov 16–20, 2026", { pages: two.map((it, k) => ({ day: k ? "thursday" : "tuesday", wf: !/^g[12]$/.test(lv), x: { lv, label: TR.levels[lv].label, num: 1, of: 11, item: it } })) }), "parent|" + lv + "|key")); });
    const tiers = [...new Set(pages.map((p) => (p.match(/lr-t(\d)/) || [])[1]).filter(Boolean))].sort();
    const res = {};
    for (const t of [""].concat(SETS)) {
      const html = doc(lk, pages.join("\n"), t);
      ok(nm + " · " + (t || "own look") + ": the painted pages hold no {{", html.indexOf("{{") < 0);
      res[t] = run(html, lk + "_" + (t || "own"));
    }
    if (Object.values(res).some((r) => !r)) { console.log("  " + nm + " — SKIPPED (Google Chrome would not run headless here)"); continue; }
    const own = res[""];
    ok(nm + ": " + own.pages.length + " pages (every passage plain, every write-first passage front and back, the key page of every level; text sizes " + tiers.join(", ") + "), own look: 11in, nothing clipped",
      own.pages.length === pages.length && own.pages.every((p) => p.h === 1056 && p.clip <= 0 && p.wide <= 0 && p.spare >= 0), own.pages.filter((p) => !(p.h === 1056 && p.clip <= 0 && p.wide <= 0 && p.spare >= 0)).slice(0, 3).map((p) => p.lab + " " + p.spare + "/" + p.clip));
    report[nm] = { pages: own.pages.length, tightest: own.pages.slice().sort((a, b) => a.spare - b.spare)[0].lab + " " + own.pages.slice().sort((a, b) => a.spare - b.spare)[0].spare + "px", sets: {} };
    const C0 = own.col;
    for (const t of SETS) {
      const r = res[t];
      const moved = r.pages.filter((p, i) => p.geo !== own.pages[i].geo || p.h !== own.pages[i].h || p.spare !== own.pages[i].spare);
      ok(nm + " · " + t + ": the same " + r.pages.length + " pages, every element the same size and place as on its own look, nothing clipped",
        r.pages.length === own.pages.length && !moved.length && r.pages.every((p) => p.h === 1056 && p.clip <= 0 && p.wide <= 0 && p.spare >= 0), moved.slice(0, 3).map((p) => p.lab));
      // contrast: text on each fill
      const C = r.col, rows = Object.keys(TEXT).filter((n) => C[n] && C0[n]).map((n) => ({ n, r: ratio(C[n][0], C[n][1]), r0: ratio(C0[n][0], C0[n][1]) }));
      const worst = rows.slice().sort((a, b) => a.r - b.r)[0];
      ok(nm + " · " + t + ": every text-on-fill pair at least as readable as its own look (or ≥ 4.5:1) — worst: " + TEXT[worst.n] + " " + worst.r.toFixed(2) + ":1 (own look " + worst.r0.toFixed(2) + ":1)",
        rows.length === Object.keys(TEXT).length && rows.every((x) => x.r >= 4.5 || x.r >= x.r0 * 0.97), rows.filter((x) => !(x.r >= 4.5 || x.r >= x.r0 * 0.97)));
      ok(nm + " · " + t + ": the three colours this changes — white numbers on their circle " + ratio(C.num[0], C.num[1]).toFixed(2) + ":1, letters on their white circle " + ratio(C.letter[0], C.letter[1]).toFixed(2) + ":1",
        ratio(C.num[0], C.num[1]) >= 4.5 && ratio(C.letter[0], C.letter[1]) >= 4.5 && /255, 255, 255/.test(C.num[0]) && /255, 255, 255/.test(C.letter[1]));
      // black-and-white print: the writing lines and the box border print the same grey as on its own look
      const dl = Math.abs(lum(C.line[0]) - lum(C0.line[0])), db = Math.abs(lum(C.how[2]) - lum(C0.how[2]));
      ok(nm + " · " + t + ": writing lines the same grey in black-and-white (luminance " + lum(C.line[0]).toFixed(3) + " vs " + lum(C0.line[0]).toFixed(3) + ", " + ratio(C.line[0], "rgb(255,255,255)").toFixed(2) + ":1 on white); the box border too (" + lum(C.how[2]).toFixed(3) + " vs " + lum(C0.how[2]).toFixed(3) + ")",
        dl <= 0.01 && db <= 0.01 && ratio(C.line[0], "rgb(255,255,255)") >= 2);
      report[nm].sets[t] = { worst: TEXT[worst.n] + " " + worst.r.toFixed(2), border: C.how[2], line: C.line[0], all: Object.fromEntries(rows.map((x) => [x.n, +x.r.toFixed(2)])) };
    }
    report[nm].own = Object.fromEntries(Object.keys(TEXT).filter((n) => C0[n]).map((n) => [n, +ratio(C0[n][0], C0[n][1]).toFixed(2)]));
    // whole builds, each set: the reading pages and the key page fit
    for (const t of [""].concat(SETS)) {
      const o = NB.generate(K, Object.assign({}, FIX[lk === "tf" ? "g5one" : "g78both"], { notebookTheme: t }));
      for (const part of ["student", "parent"]) {
        const html = o[part].replace(/(<!-- READ AND ANSWER[^>]*-->\n<div class="page")|(<div class="page-label">(?:Read and Answer|Teaching Companion — Read and Answer)[^<]*<\/div>\n<div class="page")|(<!-- PARENT PAGE: READ AND ANSWER -->\n<div class="page")/g, (m) => m.replace(/<div class="page"$/, '<div class="page" data-lab="RA"'));
        const r = run(html, "whole_" + lk + "_" + (t || "own") + part), rp = r ? r.pages.filter((p) => p.lab === "RA") : [];
        ok(nm + " · " + (t || "own look") + " · whole build (" + part + "): every Read and answer page 11in, unclipped (" + rp.map((p) => p.spare + "px").join(", ") + ")",
          !!r && rp.length >= 1 && rp.every((p) => p.h === 1056 && p.clip <= 0 && p.spare >= 0));
      }
    }
  }
  fs.writeFileSync(path.join(dir, "report.json"), JSON.stringify(report, null, 1));
  console.log("  (contrast and fit numbers in " + path.join(dir, "report.json") + ")");
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
