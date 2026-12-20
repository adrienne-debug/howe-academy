// 🔢 Pre-K / K daily page: the Number of the Day card stays on the page for the big numbers (PK_NUMFIT, Andrew's "go ahead"
// 2026-12-18 after the page-fit audit: "pages are a fixed size, so anything too tall gets cut off without warning").
// Run: node test_prek_num_fit.js      (measures the daily pages in Chrome, headless, when one is on this machine: CHROME_BIN, else
//                                      Google Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 to skip the measuring)
// Past 20 the count row is numeral + tens tiles + ones frame + (beside them) the words and the number's row of the hundred chart.
// That row was sized for two tens; from the 30s on it is wider than its half of the page: the two columns went lopsided and, on
// a wide-letter day, the number card and the Shape & Color card ran past the right edge (56, 67–69, 73–78, 82–84, 95 …). Now,
// past 20, the words and the chart row go under the tiles.
// What this checks:
//   • one marked block; two guarded hook lines outside it; with the block cut out every notebook is byte for byte the old one
//   • the rule: 1–20 (the ten-frames) stay as they were, byte for byte, on every look; 21–100 take the new row
//   • a new row carries the same numeral, tiles, ones frame, words and chart cells — nothing dropped, nothing resized
//   • measured in Chrome over every Pre-K look × numbers 1–100: nothing on a 21–100 page runs past the right margin, the two
//     top columns are the same width (21–99), a page that fit before still fits, and no page is cut lower than it was
// Names and decks in here are made up.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const file = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(file, "utf8");
const START = "  // PK_NUMFIT_START", endMark = "  // PK_NUMFIT_END\n";
const A = src.indexOf(START), B = src.indexOf(endMark);
const HOOK1 = '    if (typeof pknfBelow === "function") return { ani: ani, lab: lab, wide: pknfBelow(lab) };   // PK_NUMFIT: past 20 the words go under the tiles\n';
const HOOK2A = "      (countVis.wide ? countVis.wide :   // PK_NUMFIT: past 20 the words and the chart row go under the tiles\n";
const HOOK2B = "</span>\\n        </div>\\n') +\n";
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }

console.log("the block");
ok(A > 0 && B > A && src.indexOf("// PK_NUMFIT_START", A + 10) < 0 && src.indexOf("// PK_NUMFIT_END", B + 10) < 0, "one PK_NUMFIT block, marked start and end");
const block = src.slice(A, B + endMark.length);
const h2 = src.indexOf(HOOK2A), h2end = src.indexOf(HOOK2B, h2);
ok(src.split(HOOK1).length === 2 && src.split(HOOK2A).length === 2 && h2end > h2 && h2end - h2 < 400, "two hook lines outside it: the count picture's return and the daily page's count row");
// the tree before: the block and the two hooks out
const oldSrc = (function () {
  let s = src.slice(0, A) + src.slice(B + endMark.length);
  s = s.replace(HOOK1, "");
  const i = s.indexOf(HOOK2A), j = s.indexOf(HOOK2B, i);
  return s.slice(0, i) + s.slice(i + HOOK2A.length, j) + "</span>\\n        </div>\\n' +\n" + s.slice(j + HOOK2B.length);
})();
ok(!/pknf|PKNF|PK_NUMFIT/.test(oldSrc), "with the block and its two hooks out, nothing of it is left");
const outside = (src.slice(0, A) + src.slice(B + endMark.length)).split("\n").filter(l => /pknf|PKNF/.test(l));
ok(outside.length === 1 && /typeof pknfBelow === "function"/.test(outside[0]), "outside the block its functions are named once, guarded (cut the block alone and the page is the old one)", outside);
ok(!/🔀/.test(block) && !/<img|https?:\/\//.test(block) && !/julian|caleb|lincoln|ellis|lucy|howe|dewalt|burris/i.test(block) && !/db\.ref|firebase|localStorage/.test(block),
  "no 🔀, no outside picture or address, no child's or family's name, no storage");
const load = (code) => { const w = {}; new Function("window", code)(w); return w.HoweNotebooks; };
const NB = load(src), OLD = load(oldSrc), CUT = load(src.slice(0, A) + src.slice(B + endMark.length));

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

console.log("the rule");
const WIDE = (n) => n > 20;   // tens and ones: the new row
ok(LOOKS.length >= 11, LOOKS.length + " Pre-K looks");
{
  let cmp = 0; const diff = [], cutDiff = [], got = {}, bad = [];
  LOOKS.forEach((L, li) => [LV_OFF, LV_ON].forEach((lv, vi) => { for (let n = 1; n <= 96; n += 5) {
    const c = ctxOf(L, lv, n, { strip: (li + vi + n) % 2, pic: (li + n) % 2, name: (vi + n) % 3 ? "" : "Maximilian" });
    const a = gen(NB, L, c), b = gen(OLD, L, c), k = gen(CUT, L, c); cmp++;
    if (JSON.stringify(k) !== JSON.stringify(b)) cutDiff.push(L.tag + " from " + n);
    if (a.parent !== b.parent || JSON.stringify(Object.assign({}, a, { student: 0 })) !== JSON.stringify(Object.assign({}, b, { student: 0 }))) diff.push(L.tag + " from " + n + ": guide / cursors");
    const pa = pagesOf(a.student), pb = pagesOf(b.student);
    if (pa.length !== pb.length) { diff.push(L.tag + " from " + n + ": page count"); continue; }
    pa.forEach((p, i) => {
      const daily = /^<div class="page-label">Daily Page/.test(p), num = daily ? numOf(p) : null;
      if (!daily || !WIDE(num)) { if (p !== pb[i]) diff.push(L.tag + " " + (daily ? "number " + num : p.slice(24, 50))); return; }
      got[num] = 1;
      // a new row: the old page with the words' <span> moved out of the row into a block of its own, and nothing else
      const m = /          <span class="lab" style="font-size:11px;font-weight:800;color:var\(--ink\);flex:1;min-width:0;">([\s\S]*?<span class="hc-strip">[\s\S]*?<\/span><\/span>)<\/span>\n        <\/div>\n/.exec(pb[i]);
      const want = m ? pb[i].replace(m[0], '        </div>\n        <div class="lab pknf-lab" style="font-size:11px;font-weight:800;color:var(--ink);margin-top:3px;">' + m[1] + '</div>\n') : null;
      if (p !== want) bad.push(L.tag + " number " + num);
    });
  } }));
  ok(!cutDiff.length, cmp + " notebooks: with the block alone cut out, byte for byte the tree before", cutDiff.slice(0, 4));
  ok(!diff.length, "numbers 1–20, the cover, the guide, the cursors and every other page: byte for byte as before", diff.slice(0, 4));
  const all = NUMS(21, 100);
  ok(all.every(n => got[n]) && !bad.length, "21–100 (all " + all.length + " seen): the same page with the words and the hundred-chart row moved under the tiles — same numeral, tiles, ones frame, words and chart cells", bad.slice(0, 4).concat(all.filter(n => !got[n]).slice(0, 4)));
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
    var card = body.querySelector(".card-green"), cols = card ? card.closest(".grid2").children : [], num = /🔢\s*(\d+)/.exec((body.querySelector(".recap-chips") || {}).textContent || "") || /(\d+)/.exec(Array.from(body.querySelectorAll(".recap-chip"))[1].textContent);
    out.push({ day: lab.textContent.replace(/^Daily Page — /, ""), num: num ? +num[1] : 0, r: R(maxR), d: R(maxD), cols: cols.length === 2 ? R(Math.abs(cols[0].getBoundingClientRect().width - cols[1].getBoundingClientRect().width)) : -1 });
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "prek-num-fit-")), oldFile = path.join(dir, "old.js");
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
    console.log("measured in Chrome (every look × numbers 1–100)");
    // every look × switches off / on × a week from 1, 6 … 96; names of 3–10 letters; with and without the "extra pages" strip and the kid's own counting picture
    const NAMES = ["", "Pip", "Juniper", "Maximilian"], cfg = [];
    LOOKS.forEach((L, li) => [LV_OFF, LV_ON].forEach((lv, vi) => { for (let n = 1; n <= 96; n += 5) {
      const k = li + vi + (n - 1) / 5;
      cfg.push({ kid: L.kid, tag: L.tag + (vi ? " · switches on" : " · switches off") + " · from " + n, ctx: ctxOf(L, lv, n, { name: NAMES[k % 4], strip: k % 2, pic: Math.floor(k / 2) % 2 }) });
    } }));
    const m = await measure(chrome, cfg);
    if (m.error) ok(false, "the Chrome run finished", m.error);
    else {
      let pages = 0, wide = 0, wasCut = 0; const right = [], lop = [], newCut = [], worse = [], seen = {}, low = [];
      cfg.forEach((c) => { const o = m.by[c.i].old.pages, n = m.by[c.i]["new"].pages; n.forEach((p, i) => {
        pages++; seen[p.num] = 1; const tag = c.tag + " · " + p.day + " (" + p.num + ")";
        if (WIDE(p.num)) wide++;
        if (o[i].r > 0.5) wasCut++;
        if (WIDE(p.num) && p.r > 0.5) right.push(tag + " " + p.r + "px");
        if (!WIDE(p.num) && p.r > 0.5) low.push(tag + " " + p.r + "px" + (p.r === o[i].r ? "" : " (was " + o[i].r + ")"));
        if (WIDE(p.num) && p.num < 100 && p.cols > 1) lop.push(tag + " " + p.cols + "px");
        if (o[i].r <= 0.5 && o[i].d <= 0.5 && (p.r > 0.5 || p.d > 0.5)) newCut.push(tag + " " + p.r + "/" + p.d + "px");
        if (p.d > o[i].d + 0.6 && p.d > 0.5) worse.push(tag + " " + o[i].d + " → " + p.d + "px");
      }); });
      ok(pages >= 2000 && NUMS(1, 100).every(n => seen[n]), pages + " daily pages measured, every number 1–100 among them (" + wide + " with the new row)");
      ok(wasCut > 0, "before, " + wasCut + " of them ran past the right margin (the bug is really there with the block out)");
      ok(!right.length, "now nothing on a 21–100 page runs past the right margin", right.slice(0, 4));
      ok(!lop.length, "21–99: the two top columns are the same width (the letter card is no longer squeezed; on 100 the three traced copies still lean on it)", lop.slice(0, 4));
      // 1–20 (the ten-frames) are not this block's pages — they are byte for byte as before (above); anything wide there is listed, not judged
      if (low.length) console.log("  · not this block: " + low.length + " ten-frame page(s), 1–20, wide before and the same now — " + low.slice(0, 5).join("; "));
      ok(!newCut.length, "no page that fit before is cut now", newCut.slice(0, 4));
      ok(!worse.length, "no page is cut lower than it was", worse.slice(0, 4));
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
