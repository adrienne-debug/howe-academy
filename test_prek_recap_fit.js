// ⭐ Pre-K / K daily page: the "Look what I learned today!" chips stay on one line, so the closing card is not cut at the bottom
// (PK_RECAPFIT, Andrew's "could you get all of them started and fixed, please" 2026-12-18, bug 2 of the page-fit audit of that day).
// Run: node test_prek_recap_fit.js    (measures the daily pages in Chrome, headless, when one is on this machine: CHROME_BIN, else
//                                      Google Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 to skip the measuring)
// The four chips (letter, number, shape, color) wrapped onto a second line on a long shape + color day (Parallelogram + Purple).
// The older fit block lets the taller card borrow room from the top cards, but the construction family look with a "pages to do
// today" strip has none to give, so "Did I do my best? Give me a high five!" was cut off the page.
// What this checks:
//   • one marked block, no line outside it (it wraps the daily page builder); cut it out → every notebook byte for byte the old one
//   • short shape and color words (the row fits on one line) → every notebook byte for byte as before, every look
//   • a row that would wrap: the same page, the row's tag and its four chips untouched, with only a small style added inside the
//     row: "one line, no bigger than 13 px, no wider than the row"
//   • measured in Chrome over every Pre-K look: the chips are on one line inside their row, never bigger than before, the pages
//     that were cut at the bottom are whole now, no page that fit is cut, and no page is cut lower than it was
// Names and decks in here are made up.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const file = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(file, "utf8");
const START = "  // PK_RECAPFIT_START", endMark = "  // PK_RECAPFIT_END\n";
const A = src.indexOf(START), B = src.indexOf(endMark);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }


console.log("the block");
ok(A > 0 && B > A && src.indexOf("// PK_RECAPFIT_START", A + 10) < 0 && src.indexOf("// PK_RECAPFIT_END", B + 10) < 0, "one PK_RECAPFIT block, marked start and end");
const block = src.slice(A, B + endMark.length);
const oldSrc = src.slice(0, A) + src.slice(B + endMark.length);
ok(!/pkrf|PKRF|PK_RECAPFIT/.test(oldSrc), "nothing of it outside the block (it wraps the daily page builder from inside)");
ok(/var pkrfBase = juPageDaily;[^\n]*\n  juPageDaily = function \(\) \{ return pkrfDaily\(pkrfBase\.apply\(this, arguments\)\); \};/.test(block), "the daily page as built is handed to it, nothing else");
ok(!/🔀/.test(block) && !/<img|https?:\/\//.test(block) && !/julian|caleb|lincoln|ellis|lucy|howe|dewalt|burris/i.test(block) && !/db\.ref|firebase|localStorage/.test(block),
  "no 🔀, no outside picture or address, no child's or family's name, no storage");
const load = (code) => { const w = {}; new Function("window", code)(w); return w.HoweNotebooks; };
const NB = load(src), OLD = load(oldSrc);

// ── made-up decks ──
const dates = { monday: "November 30, 2026", tuesday: "December 1, 2026", wednesday: "December 2, 2026", thursday: "December 3, 2026", friday: "December 4, 2026" };
const mi = (subject, prompts) => prompts.map(p => ({ subject, prompt: String(p), tier: "daily" }));
const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), az = AZ.map(l => l.toLowerCase());
const NUMS = (a, b) => { const r = []; for (let n = a; n <= b; n++) r.push(n); return r; };
const BASE = [].concat(mi("Letters", AZ), mi("Lowercase", az), mi("Letter Sounds", az), mi("Numbers", NUMS(1, 20)));
const DECKS = {
  short: BASE.concat(mi("Shapes", ["Circle", "Star", "Oval", "Heart", "Kite", "Cube"]), mi("Colors", ["Red", "Blue", "Pink", "Gray", "Green"])),
  long: BASE.concat(mi("Shapes", ["Parallelogram", "Semicircle", "Trapezoid", "Rectangle", "Pentagon", "Crescent"]), mi("Colors", ["Purple", "Orange", "Yellow", "Brown", "Silver"])),
  longest: BASE.concat(mi("Shapes", ["Equilateral triangle", "Perpendicular lines", "Rectangular prism", "Line of symmetry", "Parallelogram"]), mi("Colors", ["Light purple", "Dark green", "Light blue", "Dark gray", "Purple"])) };
const KEYS = NB.prekLevels.map(l => l.key);
const LV_OFF = {}, LV_ON = {}; KEYS.forEach(k => { LV_OFF[k] = false; LV_ON[k] = k !== "nbSkipNoSchoolDays"; });
const EVERY = { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true };
const STRIP = { abc: { days: EVERY }, daysSeasons: { days: EVERY }, thisMonth: { days: EVERY } };
const LOOKS = Object.keys(NB.themes).map(k => ({ kid: "kid9", look: k, tag: k }))
  .concat(Object.keys(NB.GENERATORS).filter(k => NB.GENERATORS[k].prek).map(k => ({ kid: k, look: "", tag: "family look (" + NB.GENERATORS[k].prek.native + ")" })));
function ctxOf(L, lv, n, x) {
  x = x || {};
  const c = { weekNum: "week31", weekDates: "Nov 30 – Dec 4, 2026", masteryItems: DECKS[x.deck || "long"], notebookTheme: L.look, nbLevel: lv, reviewCap: 0,
    weekData: { dates, tasks: Object.keys(dates).map(d => ({ who: L.kid, day: d, title: "school" })) },
    letterCursor: { week: 31, idx: (n * 3) % 26, adv: 5 }, numberCursor: { week: 31, from: n, adv: 5 }, extraPages: x.strip ? STRIP : {}, units: [] };
  if (x.name) c.kidName = x.name;
  if (x.pic) { c.countPic = "emoji"; c.countEmoji = "🚒"; }
  return c;
}
const gen = (N, L, ctx) => N.generate(L.kid, JSON.parse(JSON.stringify(ctx)));
const pagesOf = (h) => h.split(/(?=<div class="page-label">)/);
const WEEKS = [1, 6, 16, 26, 56, 96];

console.log("the rule");
ok(LOOKS.length >= 11, LOOKS.length + " Pre-K looks");
{
  let cmp = 0, marked = 0, markedLongest = 0; const diff = [], bad = [], other = [];
  LOOKS.forEach((L, li) => [LV_OFF, LV_ON].forEach((lv, vi) => ["short", "long", "longest"].forEach((deck) => WEEKS.forEach((n, wi) => {
    const c = ctxOf(L, lv, n, { deck, strip: (li + vi + wi) % 2, pic: (li + wi) % 2 });
    const a = gen(NB, L, c), b = gen(OLD, L, c); cmp++;
    if (a.parent !== b.parent || JSON.stringify(Object.assign({}, a, { student: 0 })) !== JSON.stringify(Object.assign({}, b, { student: 0 }))) other.push(L.tag + " " + deck + ": guide / cursors");
    const pa = pagesOf(a.student), pb = pagesOf(b.student);
    if (pa.length !== pb.length) { other.push(L.tag + " " + deck + ": page count"); return; }
    pa.forEach((p, i) => {
      if (p === pb[i]) return;
      if (deck === "short") { diff.push(L.tag + " from " + n + " " + p.slice(24, 50)); return; }
      if (!/^<div class="page-label">Daily Page/.test(p)) { other.push(L.tag + " " + p.slice(24, 50)); return; }
      marked++; if (deck === "longest") markedLongest++;
      // the old page with only the chip row marked and each of the four chips given the same size rule
      const m = /<style data-pkrf="([\d.]+)">[^<]*<\/style>/.exec(p), em = m ? m[1] : "", row = '.recap-chips:has(> style[data-pkrf="' + em + '"])';
      const words = []; pb[i].replace(/<span class="recap-chip">([^<]*)<\/span>/g, (x, w) => { words.push(w); return x; });
      const letters = words.join("").replace(/\s/g, "").length;
      const rule = '<style data-pkrf="' + em + '">@supports (width:1cqi){' + row + '{container-type:inline-size;flex-wrap:nowrap;gap:5px}' + row + ' > .recap-chip{font-size:min(13px,calc((100cqi - 27px) / ' + em + '));padding:4px .55em;white-space:nowrap}}</style>';
      const want = m ? pb[i].replace(/(<div class="recap-chips">(?:\n\s*<span class="recap-chip">[^<]*<\/span>){4})/, (x) => x + rule) : null;
      if (p !== want || words.length !== 4 || !(+m[1] > letters * 0.5 && +m[1] < letters * 1.2 + 10)) bad.push(L.tag + " " + words.join("|"));
    });
  }))));
  ok(!diff.length, "short shape and color words (the row fits on one line): every notebook byte for byte as before", diff.slice(0, 4));
  ok(!other.length, cmp + " notebooks: the cover, the guide, the cursors and every page that is not a daily page — byte for byte as before", other.slice(0, 4));
  ok(marked > 200 && markedLongest > 100 && !bad.length, marked + " daily pages with long words: the same page, only a small style added inside the chip row: one line, each chip 13 px at most and the row's width at most", bad.slice(0, 4));
}

// ── measured in Chrome ──
const MEASURE_FN = function (doc) {
  var out = [], R = function (v) { return Math.round(v * 10) / 10; };
  doc.querySelectorAll(".page-label").forEach(function (lab) {
    if (!/^Daily Page/.test(lab.textContent)) return;
    var pg = lab.nextElementSibling, body = pg.querySelector(".body"), br = body.getBoundingClientRect(), cs = getComputedStyle(body);
    var cR = br.right - parseFloat(cs.paddingRight), maxR = 0, maxD = 0;
    body.querySelectorAll("*").forEach(function (el) { var r = el.getBoundingClientRect(); if (r.width > 0 || r.height > 0) { maxR = Math.max(maxR, r.right - cR); maxD = Math.max(maxD, r.bottom - br.bottom); } });
    var tw = doc.createTreeWalker(body, 4), t; while ((t = tw.nextNode())) { if (!t.nodeValue.trim()) continue; var rg = doc.createRange(); rg.selectNodeContents(t); Array.from(rg.getClientRects()).forEach(function (r) { maxR = Math.max(maxR, r.right - cR); maxD = Math.max(maxD, r.bottom - br.bottom); }); }
    var row = body.querySelector(".recap-chips"), chips = row ? row.querySelectorAll(".recap-chip") : [], rr = row ? row.getBoundingClientRect() : null, out2 = 0, fs = 0, tops = {};
    Array.from(chips).forEach(function (c) { var r = c.getBoundingClientRect(); out2 = Math.max(out2, r.right - rr.right, rr.left - r.left); fs = Math.max(fs, parseFloat(getComputedStyle(c).fontSize)); tops[Math.round(r.top)] = 1; });
    out.push({ day: lab.textContent.replace(/^Daily Page — /, ""), r: R(maxR), d: R(maxD), lines: Object.keys(tops).length, chipOut: R(out2), fs: R(fs), marked: !!(row && row.querySelector("style[data-pkrf]")) });
  });
  return out;
}.toString();
const dailyOnly = function (html) {
  var first = html.indexOf('<div class="page-label">'), head = html.slice(0, first), rest = html.slice(first, html.lastIndexOf("</body>"));
  return head + rest.split(/(?=<div class="page-label">)/).filter(function (c) { return /^<div class="page-label">Daily Page/.test(c); }).join("") + "\n</body>\n</html>";
}.toString();
function runChrome(chrome, list, dir, idx, oldFile) {
  return new Promise((resolve) => {
    const page = path.join(dir, "m" + idx + ".html");
    fs.writeFileSync(page, '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script src="file://' + oldFile + '"></script><script>var NBS={old:window.HoweNotebooks};</script>' +
      '<script src="file://' + file + '"></script><script>NBS["new"]=window.HoweNotebooks;\n' +
      "var CFG=" + JSON.stringify(list).replace(/</g, "\\u003c") + ",M=" + MEASURE_FN + ",DO=" + dailyOnly + ";\n" +
      "(async function(){var res=[];for(var c of CFG){for(var w of ['old','new']){var o=NBS[w].generate(c.kid,JSON.parse(JSON.stringify(c.ctx)));" +
      "var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1300px;border:0';document.body.appendChild(f);" +
      "await new Promise(function(r){f.onload=r;f.srcdoc=DO(o.student);});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
      "await new Promise(function(r){setTimeout(r,30);});res.push({i:c.i,w:w,pages:M(d)});f.remove();}}" +
      "document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})().catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e&&e.stack||e)})+'ENDRESULT';});\n</script>");
    const p = cp.spawn(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile" + idx), "--allow-file-access-from-files",
      "--virtual-time-budget=36000000", "--dump-dom", "file://" + page], { stdio: ["ignore", "pipe", "ignore"] });
    let buf = ""; p.stdout.on("data", d => { buf += d; });
    const t = setTimeout(() => { try { p.kill(); } catch (e) {} }, 480000);
    p.on("close", () => { clearTimeout(t); const m = /RESULT([\s\S]*?)ENDRESULT/.exec(buf); let r = null; try { r = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {} resolve(r); });
  });
}
async function measure(chrome, cfg) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prek-recap-fit-")), oldFile = path.join(dir, "old.js");
  fs.writeFileSync(oldFile, oldSrc);
  cfg.forEach((c, i) => { c.i = i; });
  const par = Math.max(2, Math.min(8, (os.cpus() || []).length - 1)), chunks = Array.from({ length: par }, () => []);
  cfg.forEach((c, i) => chunks[i % par].push(c));
  const all = await Promise.all(chunks.map((ch, i) => runChrome(chrome, ch, dir, i, oldFile)));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  if (all.some(r => !Array.isArray(r))) return { error: (all.find(r => !Array.isArray(r)) || {}).error || "a Chrome run gave no result" };
  const by = {}; [].concat.apply([], all).forEach(r => { (by[r.i] = by[r.i] || {})[r.w] = r; });
  return { by };
}
(async function () {
  const chrome = process.env.CHROME_BIN || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(p => fs.existsSync(p)) || "";
  if (process.env.NO_CHROME) console.log("Chrome daily-page measurement — SKIPPED (NO_CHROME is set)");
  else if (!chrome || !fs.existsSync(chrome)) console.log("Chrome daily-page measurement — SKIPPED (no Chrome found; set CHROME_BIN)");
  else {
    console.log("measured in Chrome (every look × short, long and longest shape and color words)");
    const cfg = [];
    LOOKS.forEach((L, li) => [LV_OFF, LV_ON].forEach((lv, vi) => ["short", "long", "longest"].forEach((deck, di) => WEEKS.forEach((n, wi) => [0, 1].forEach((strip) => {
      if (deck === "short" && (li + vi + wi + strip) % 2) return;   // half the short ones
      cfg.push({ kid: L.kid, deck, tag: L.tag + (vi ? " · switches on" : " · switches off") + " · " + deck + " words · from " + n + (strip ? " · strip" : ""), ctx: ctxOf(L, lv, n, { deck, strip, pic: (di + wi) % 2 }) });
    })))));
    const m = await measure(chrome, cfg);
    if (m.error) ok(false, "the Chrome run finished", m.error);
    else {
      let pages = 0, marked = 0, wasTwo = 0, wasCut = 0, small = 1e9; const two = [], out = [], bigger = [], cutNow = [], newCut = [], worse = [], moved = [];
      cfg.forEach((c) => { const o = m.by[c.i].old.pages, n = m.by[c.i]["new"].pages; n.forEach((p, i) => {
        pages++; const tag = c.tag + " · " + p.day;
        if (o[i].lines > 1) wasTwo++;
        if (o[i].d > 0.5 && o[i].lines > 1) wasCut++;
        if (p.marked) { marked++; small = Math.min(small, p.fs);
          if (p.lines !== 1) two.push(tag + " " + p.lines + " lines");
          if (p.chipOut > 0.5) out.push(tag + " " + p.chipOut + "px");
          if (p.d > 0.5 && o[i].lines > 1) cutNow.push(tag + " " + p.d + "px"); }
        else if (p.lines > 1) two.push(tag + " not marked, " + p.lines + " lines");
        if (!p.marked && (p.r !== o[i].r || p.d !== o[i].d || p.fs !== o[i].fs)) moved.push(tag);
        if (p.fs > 13.01 || p.fs > o[i].fs + 0.01) bigger.push(tag + " " + o[i].fs + " → " + p.fs);
        if (o[i].r <= 0.5 && o[i].d <= 0.5 && (p.r > 0.5 || p.d > 0.5)) newCut.push(tag + " " + p.r + "/" + p.d + "px");
        if (p.d > o[i].d + 0.6 && p.d > 0.5) worse.push(tag + " " + o[i].d + " → " + p.d + "px");
      }); });
      ok(pages >= 3000 && marked >= 1000, pages + " daily pages measured (" + marked + " with a chip row made one line)");
      ok(wasTwo > 300 && wasCut > 20, "before, the chips took two lines on " + wasTwo + " pages and " + wasCut + " of those were cut at the bottom (the bug is really there with the block out)");
      ok(!two.length, "now the four chips are on one line on every page", two.slice(0, 4));
      ok(!out.length, "every chip is inside its row", out.slice(0, 4));
      ok(!bigger.length, "no chip's words are bigger than they were (smallest size met: " + small + " px, the longest words)", bigger.slice(0, 4));
      ok(small >= 9.5, "the longest shape and color words still print at 9.5 px or more", small);
      ok(!cutNow.length, "none of the pages whose chips took two lines is cut at the bottom now", cutNow.slice(0, 4));
      ok(!moved.length, "a page whose row was left alone measures exactly as before", moved.slice(0, 4));
      ok(!newCut.length, "no page that fit before is cut now", newCut.slice(0, 4));
      ok(!worse.length, "no page is cut lower than it was", worse.slice(0, 4));
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
