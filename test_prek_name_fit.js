// ✏️ Pre-K / K daily page: a long name no longer pushes the cards off the paper (PK_NAMEFIT, Andrew's "go ahead" 2026-12-18, the second
// fix from the page-fit audit: "pages are a fixed size, so anything too tall gets cut off without warning").
// Run: node test_prek_name_fit.js     (measures the daily pages in Chrome, headless, when one is on this machine: CHROME_BIN, else
//                                      Google Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 to skip the measuring)
// "Trace My Name" is one line that never wraps and never prints under 24 px, so from about 14 letters it was wider than its card:
// the card and its column grew and the Number of the Day and Shape & Color cards slid past the right edge. Now, only when the
// line would be wider than its card, the card stops growing with the name and the name is traced as wide as the card is.
// What this checks:
//   • one marked block, no line outside it (it wraps the daily page builder); cut it out → every notebook byte for byte the old one
//   • a name that fits — every name up to 11 letters, on every look and both letter cases — prints byte for byte as before
//   • a longer name: the same page, the name card marked and the name's size a "no bigger than before, no wider than the card" rule;
//     a first-and-middle name with a space is handled too
//   • measured in Chrome over every Pre-K look × names of 3–24 letters × numbers across 1–100: nothing on any daily page runs past
//     the right margin, the whole name is inside its card, a page that fit before still fits, and no page is cut lower than it was
// Names and decks in here are made up.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const file = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(file, "utf8");
const START = "  // PK_NAMEFIT_START", endMark = "  // PK_NAMEFIT_END\n";
const A = src.indexOf(START), B = src.indexOf(endMark);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }

console.log("the block");
ok(A > 0 && B > A && src.indexOf("// PK_NAMEFIT_START", A + 10) < 0 && src.indexOf("// PK_NAMEFIT_END", B + 10) < 0, "one PK_NAMEFIT block, marked start and end");
const block = src.slice(A, B + endMark.length);
const oldSrc = src.slice(0, A) + src.slice(B + endMark.length);
ok(!/pknm|PKNM|PK_NAMEFIT/.test(oldSrc), "nothing of it outside the block (it wraps the daily page builder from inside)");
ok(/var pknmBase = juPageDaily;[^\n]*\n  juPageDaily = function \(\) \{ return pknmDaily\(pknmBase\.apply\(this, arguments\)\); \};/.test(block), "the daily page as built (and fitted by the older fit block) is handed to it, nothing else");
ok(!/🔀/.test(block) && !/<img|https?:\/\//.test(block) && !/julian|caleb|lincoln|ellis|lucy|howe|dewalt|burris/i.test(block) && !/db\.ref|firebase|localStorage/.test(block),
  "no 🔀, no outside picture or address, no child's or family's name, no storage");
const load = (code) => { const w = {}; new Function("window", code)(w); return w.HoweNotebooks; };
const NB = load(src), OLD = load(oldSrc);

// ── made-up decks ──
const dates = { monday: "November 30, 2026", tuesday: "December 1, 2026", wednesday: "December 2, 2026", thursday: "December 3, 2026", friday: "December 4, 2026" };
const mi = (subject, prompts) => prompts.map(p => ({ subject, prompt: String(p), tier: "daily" }));
const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), az = AZ.map(l => l.toLowerCase());
const NUMS = (a, b) => { const r = []; for (let n = a; n <= b; n++) r.push(n); return r; };
const DECK = [].concat(mi("Letters", AZ), mi("Lowercase", az), mi("Letter Sounds", az), mi("Numbers", NUMS(1, 20)),
  mi("Shapes", ["Parallelogram", "Circle", "Semicircle", "Square", "Trapezoid", "Rectangle", "Pentagon", "Star"]), mi("Colors", ["Purple", "Red", "Orange", "Yellow", "Blue"]));
const KEYS = NB.prekLevels.map(l => l.key);
const LV_OFF = {}, LV_ON = {}; KEYS.forEach(k => { LV_OFF[k] = false; LV_ON[k] = k !== "nbSkipNoSchoolDays"; });
const EVERY = { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true };
const STRIP = { abc: { days: EVERY }, daysSeasons: { days: EVERY }, thisMonth: { days: EVERY } };
const LOOKS = Object.keys(NB.themes).map(k => ({ kid: "kid9", look: k, tag: k }))
  .concat(Object.keys(NB.GENERATORS).filter(k => NB.GENERATORS[k].prek).map(k => ({ kid: k, look: "", tag: "family look (" + NB.GENERATORS[k].prek.native + ")" })));
// a week of five numbers from n; x = { name, strip, pic }
function ctxOf(L, lv, n, x) {
  x = x || {};
  const c = { weekNum: "week31", weekDates: "Nov 30 – Dec 4, 2026", masteryItems: DECK, notebookTheme: L.look, nbLevel: lv, reviewCap: 0,
    weekData: { dates, tasks: Object.keys(dates).map(d => ({ who: L.kid, day: d, title: "school" })) },
    letterCursor: { week: 31, idx: (n * 3) % 26, adv: 5 }, numberCursor: { week: 31, from: n, adv: 5 }, extraPages: x.strip ? STRIP : {}, units: [] };
  if (x.name) c.kidName = x.name;
  if (x.pic) { c.countPic = "emoji"; c.countEmoji = "🚒"; }
  return c;
}
const gen = (N, L, ctx) => N.generate(L.kid, JSON.parse(JSON.stringify(ctx)));
const pagesOf = (h) => h.split(/(?=<div class="page-label">)/);
const numOf = (p) => { const m = /class="recap-chip">🔢 (\d+)</.exec(p); return m ? +m[1] : null; };

const NAMES = ["Pip", "Juniper", "Maximilian", "Christopher", "Christophers", "Bartholomewjj", "Jacquelinemaya", "Mary Elizabeth", "Alexandriamarie", "Bartholomewjames", "Wilhelminabartholo", "Wilhelminabartholomewzzz"];   // 3 … 24 letters (the name box takes 24)
const FITS = (nm) => nm.length <= 11;   // 12–13 letters sit near the line (the estimate is a little generous), so they may go either way
const nameLine = (p) => (/<div class="card card-gold[^"]*" style="[^"]*">\n        <div class="slabel">Trace My Name<\/div>\n        <div class="nt-trace" style="([^"]*)">([^<]*)</.exec(p) || []);

console.log("the rule");
ok(LOOKS.length >= 11, LOOKS.length + " Pre-K looks");
{
  let cmp = 0; const diff = [], bad = [], seenLong = {};
  LOOKS.forEach((L, li) => [LV_OFF, LV_ON].forEach((lv, vi) => NAMES.forEach((nm, ni) => {
    const c = ctxOf(L, lv, [1, 16, 56, 96][(li + ni) % 4], { strip: (li + vi + ni) % 2, name: nm });
    const a = gen(NB, L, c), b = gen(OLD, L, c); cmp++;
    if (a.parent !== b.parent || JSON.stringify(Object.assign({}, a, { student: 0 })) !== JSON.stringify(Object.assign({}, b, { student: 0 }))) diff.push(L.tag + " " + nm + ": guide / cursors");
    const pa = pagesOf(a.student), pb = pagesOf(b.student);
    if (pa.length !== pb.length) { diff.push(L.tag + " " + nm + ": page count"); return; }
    pa.forEach((p, i) => {
      const daily = /^<div class="page-label">Daily Page/.test(p);
      if (!daily || FITS(nm) || (nm.length <= 13 && p === pb[i])) { if (p !== pb[i]) diff.push(L.tag + " " + nm + " " + p.slice(24, 50)); return; }
      seenLong[nm] = 1;
      // a long name: the old page, the name card marked and told not to grow with its line, the size a min() of the old size and the card's width
      const m = /(<div class="card card-gold)(" style="flex-shrink:0;)(">\n        <div class="slabel">Trace My Name<\/div>\n        <div class="nt-trace" style="font-size:)(\d+)px(;[^"]*">)/.exec(pb[i]);
      const n2r = /font-size:min\(calc\(100cqi \/ ([\d.]+)\),(\d+)px\)/.exec(nameLine(p)[1] || ""), n2 = n2r ? [n2r[0], n2r[2], n2r[1]] : null;
      const want = (m && n2) ? pb[i].replace(m[0], m[1] + " pknm-name" + m[2] + "container-type:inline-size;" + m[3] + "min(calc(100cqi / " + n2[2] + ")," + m[4] + "px)" + m[5]) : null;
      if (p !== want || !n2 || n2[1] !== m[4] || !(+n2[2] > nm.length * 0.55 && +n2[2] < nm.length * 1.4)) bad.push(L.tag + " " + nm);
    });
  })));
  ok(!diff.length, cmp + " notebooks: a name of up to 11 letters, the cover, the guide, the cursors and every other page — byte for byte as before", diff.slice(0, 4));
  ok(NAMES.filter(n => n.length > 13).every(n => seenLong[n]) && !bad.length, "a name of 14–24 letters (one with a space): the same page, only the name card marked and the name's size made a rule — never bigger than it printed, never wider than its card", bad.slice(0, 4));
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
    var gold = Array.from(body.querySelectorAll(".card-gold")).filter(function (c) { return /Trace My Name/.test(c.textContent); })[0], nameOut = -1, fs = 0;
    if (gold) { var tr = gold.querySelector(".nt-trace"), g = gold.getBoundingClientRect(), rg2 = doc.createRange(); rg2.selectNodeContents(tr); nameOut = 0; fs = parseFloat(getComputedStyle(tr).fontSize);
      Array.from(rg2.getClientRects()).forEach(function (r) { nameOut = Math.max(nameOut, r.right - (g.right - parseFloat(getComputedStyle(gold).paddingRight))); }); }
    out.push({ day: lab.textContent.replace(/^Daily Page — /, ""), r: R(maxR), d: R(maxD), nameOut: R(nameOut), fs: R(fs) });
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prek-name-fit-")), oldFile = path.join(dir, "old.js");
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
    console.log("measured in Chrome (every look × names of 3–24 letters)");
    const cfg = [];
    LOOKS.forEach((L, li) => [LV_OFF, LV_ON].forEach((lv, vi) => NAMES.forEach((nm, ni) => [1, 16, 21, 56, 96].forEach((n, wi) => {
      if ((li + vi + ni + wi) % 2 && FITS(nm)) return;   // every long name on every week; half the short ones
      cfg.push({ kid: L.kid, len: nm.length, tag: L.tag + (vi ? " · switches on" : " · switches off") + " · " + nm + " · from " + n, ctx: ctxOf(L, lv, n, { name: nm, strip: (li + ni + wi) % 2, pic: (ni + wi) % 2 }) });
    }))));
    const m = await measure(chrome, cfg);
    if (m.error) ok(false, "the Chrome run finished", m.error);
    else {
      let pages = 0, long = 0, wasCut = 0, small = 1e9; const right = [], nameOut = [], newCut = [], worse = [], bigger = [];
      cfg.forEach((c) => { const o = m.by[c.i].old.pages, n = m.by[c.i]["new"].pages; n.forEach((p, i) => {
        pages++; const tag = c.tag + " · " + p.day; if (c.len > 13) { long++; small = Math.min(small, p.fs); }
        if (o[i].r > 0.5) wasCut++;
        if (p.r > 0.5 && (c.len > 13 || o[i].r <= 0.5)) right.push(tag + " " + p.r + "px");
        if (p.nameOut > 0.5) nameOut.push(tag + " " + p.nameOut + "px");
        if (p.fs > o[i].fs + 0.01) bigger.push(tag + " " + o[i].fs + " → " + p.fs);
        if (o[i].r <= 0.5 && o[i].d <= 0.5 && (p.r > 0.5 || p.d > 0.5)) newCut.push(tag + " " + p.r + "/" + p.d + "px");
        if (p.d > o[i].d + 0.6 && p.d > 0.5) worse.push(tag + " " + o[i].d + " → " + p.d + "px");
      }); });
      ok(pages >= 3000 && long >= 1500, pages + " daily pages measured (" + long + " with a name of 14–24 letters)");
      ok(wasCut > 300, "before, " + wasCut + " of them ran past the right margin (the bug is really there with the block out)");
      ok(!right.length, "now nothing on a long-name page runs past the right margin, and no short-name page that fit does", right.slice(0, 4));
      ok(!nameOut.length, "the whole name is inside its card on every page", nameOut.slice(0, 4));
      ok(!bigger.length, "no name is traced bigger than it was (smallest traced size met: " + small + " px, the 24-letter name)", bigger.slice(0, 4));
      ok(!newCut.length, "no page that fit before is cut now", newCut.slice(0, 4));
      ok(!worse.length, "no page is cut lower than it was", worse.slice(0, 4));
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
