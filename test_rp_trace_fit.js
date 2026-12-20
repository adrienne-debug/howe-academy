// 📖 Reading play: the "Trace it, say its sound" row stays inside its box (RP_TRACEFIT, Andrew's "could you get all of them started
// and fixed, please" 2026-12-18, bug 4 of the page-fit audit of that day: "anything too big gets cut off without warning").
// Run: node test_rp_trace_fit.js      (measures the page in Chrome, headless, when one is on this machine: CHROME_BIN, else
//                                      Google Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 to skip the measuring)
// The row printed every team three times at 54 px. With two teams side by side, a three-letter team (igh) lost its third copy
// off the edge of its box, a four-letter one (ough) its second too, and a wide two-letter one (qu) the edge of its last letter.
// What this checks:
//   • one marked block, nothing of it outside; cut it out → every notebook byte for byte the old one
//   • a page with one team, and a team whose three copies fit (ck, sh, th …): byte for byte as before
//   • a row that does not fit: only that row changes. A little too wide → the same three copies with a "no bigger than 54 px, no
//     wider than the box" size; a longer team → two copies with the same kind of size. Nothing else on the page moves.
//   • measured in Chrome over every letter team in the app's list: every traced letter is inside its box, nothing is traced
//     bigger than before, three copies never print under 50 px and two copies never under 40 px, and nothing else on the page
//     is pushed out
// Names and decks in here are made up; the letter teams are the app's own list (index.html LT_STAGES).
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const file = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(file, "utf8"), idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const START = "  // RP_TRACEFIT_START", endMark = "  // RP_TRACEFIT_END\n";
const A = src.indexOf(START), B = src.indexOf(endMark);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }

console.log("the block");
ok(A > 0 && B > A && src.indexOf("// RP_TRACEFIT_START", A + 10) < 0 && src.indexOf("// RP_TRACEFIT_END", B + 10) < 0, "one RP_TRACEFIT block, marked start and end");
const block = src.slice(A, B + endMark.length);
const oldSrc = src.slice(0, A) + src.slice(B + endMark.length);
ok(!/rptf|RPTF|RP_TRACEFIT/.test(oldSrc), "nothing of it outside the block (it wraps the Reading play page builder from inside)");
ok(A > src.indexOf("  // NB_READPLAY_END") && /if \(typeof rpPage === "function"\) \{\n    var rptfBase = rpPage;/.test(block), "it sits after Reading play's block and only runs when that page builder is there");
ok(!/🔀/.test(block) && !/<img|https?:\/\//.test(block) && !/julian|caleb|lincoln|ellis|lucy|howe|dewalt|burris/i.test(block) && !/db\.ref|firebase|localStorage/.test(block),
  "no 🔀, no outside picture or address, no child's or family's name, no storage");

// the app's own lists, by name, as the page reads them
const cut = (name) => { const a = idx.indexOf("const " + name + "=["); let d = 0, i = idx.indexOf("[", a); const s = i; for (; i < idx.length; i++) { if (idx[i] === "[") d++; else if (idx[i] === "]") { d--; if (!d) break; } } return idx.slice(s, i + 1); };
const LISTS = "var LT_STAGES=" + cut("LT_STAGES") + ";var WF_STAGES=" + cut("WF_STAGES") + ";";
const load = (code) => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(LISTS, c); vm.runInContext(code, c); return { NB: c.window.HoweNotebooks, c }; };
const NEW = load(src), OLD = load(oldSrc), NB = NEW.NB;
const TEAMS = []; NEW.c.LT_STAGES.forEach(st => st.fams.forEach(f => f[1].forEach(t => TEAMS.push(t[0]))));
const FAMS = []; NEW.c.WF_STAGES.forEach(st => st.fams.forEach(f => f[1].forEach(r => FAMS.push(r[0]))));
ok(TEAMS.length >= 40 && TEAMS.indexOf("igh") >= 0 && TEAMS.indexOf("ough") >= 0 && TEAMS.indexOf("ck") >= 0, TEAMS.length + " letter teams in the app's list");

const dates = { monday: "November 30, 2026", tuesday: "December 1, 2026", wednesday: "December 2, 2026", thursday: "December 3, 2026", friday: "December 4, 2026" };
const BASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => ({ subject: "Letters", prompt: l, status: "active" })).concat([1, 2, 3, 4, 5].map(n => ({ subject: "Numbers", prompt: String(n), status: "active" })));
const LOOKS = Object.keys(NB.themes);
// x = { teams: the ones being learned, fam: word-family houses too, known: teams already known (the "say these too" row), look }
function ctxOf(x) {
  const items = BASE.concat((x.known || []).map(t => ({ subject: "Letter Teams", prompt: t, status: "active" })), x.teams.map(t => ({ subject: "Letter Teams", prompt: t, status: "introduction" })),
    x.fam ? FAMS.slice(0, 2).map(r => ({ subject: "Word Families", prompt: r + " family", status: "introduction" })) : []);
  return { weekNum: "week31", weekDates: "Nov 30 – Dec 4, 2026", kidName: "Sam", masteryItems: items, notebookTheme: x.look, nbLevel: {}, reviewCap: 0,
    weekData: { dates, tasks: Object.keys(dates).map(d => ({ who: "kid9", day: d, title: "school" })) } };
}
const gen = (N, x) => N.NB.generate("kid9", JSON.parse(JSON.stringify(ctxOf(x))));
const pagesOf = (h) => h.split(/(?=<div class="page-label">)/);
const rpOf = (h) => pagesOf(h).filter(p => /^<div class="page-label">Reading Play/.test(p))[0] || "";
const rows = (p) => { const out = []; p.replace(/<div class="rp-lab">✏️ Trace it, say its sound<\/div>([\s\S]*?)\n      <div class="rp-lab">🔍/g, (m, r) => { out.push(r); return m; }); return out; };
const dot = (t, n) => Array.from({ length: n }, () => t.split("").map(ch => "#" + ch).join("")).join("   ");
const CASES = []; TEAMS.forEach((t, i) => { const u = TEAMS[(i + 1) % TEAMS.length];
  CASES.push({ teams: [t, u], fam: true, known: TEAMS.slice(0, 6), look: LOOKS[i % LOOKS.length] }, { teams: [t, u], fam: false, look: LOOKS[(i + 3) % LOOKS.length] },
    { teams: [t], fam: true, look: LOOKS[(i + 5) % LOOKS.length] }, { teams: [t], fam: false, known: TEAMS.slice(0, 3), look: LOOKS[(i + 7) % LOOKS.length] }); });

console.log("the rule");
{
  const other = [], oneTeam = [], bad = [], kind = { same: {}, three: {}, two: {} };
  CASES.forEach((x) => {
    const a = gen(NEW, x), b = gen(OLD, x), tag = x.teams.join("+") + " " + x.look;
    if (a.parent !== b.parent || JSON.stringify(Object.assign({}, a, { student: 0 })) !== JSON.stringify(Object.assign({}, b, { student: 0 }))) other.push(tag + ": guide / cursors");
    const pa = pagesOf(a.student), pb = pagesOf(b.student);
    if (pa.length !== pb.length) { other.push(tag + ": page count"); return; }
    pa.forEach((p, i) => { if (p !== pb[i] && !/^<div class="page-label">Reading Play/.test(p)) other.push(tag + " " + p.slice(24, 50)); });
    const pn = rpOf(a.student), po = rpOf(b.student);
    if (!pn || !po) { other.push(tag + ": no Reading play page"); return; }
    if (x.teams.length === 1) { if (pn !== po) oneTeam.push(tag); return; }
    const rn = rows(pn), ro = rows(po); let want = po;
    if (rn.length !== 2 || ro.length !== 2) { bad.push(tag + ": rows"); return; }
    x.teams.forEach((t, k) => {
      if (rn[k] === ro[k]) { kind.same[t] = 1; return; }
      const m = /^<div class="rptf-row" style="container-type:inline-size;"><div class="nt-trace" style="font-size:min\(54px,calc\(\(100cqi - (\d+)px\) \/ ([\d.]+)\)\);(color:[^;]*;letter-spacing:2px;">)([^<]*)<\/div><\/div>$/.exec(rn[k]);
      const o = /^<div class="nt-trace" style="font-size:54px;(color:[^;]*;letter-spacing:2px;">)([^<]*)<\/div>$/.exec(ro[k]);
      if (!m || !o || o[2] !== dot(t, 3) || m[3] !== o[1]) { bad.push(tag + " " + t + ": the row's shape"); return; }
      const copies = m[4] === dot(t, 3) ? 3 : m[4] === dot(t, 2) ? 2 : 0;
      if (!copies || (copies === 2 && t.length < 3) || +m[2] < copies * t.length * 0.55 || +m[2] > copies * t.length * 1.25 + 1) { bad.push(tag + " " + t + ": copies / size"); return; }
      kind[copies === 3 ? "three" : "two"][t] = 1;
      want = want.replace(ro[k], rn[k]);
    });
    if (pn !== want) bad.push(tag + ": something other than the trace row changed");
  });
  const K = (o) => Object.keys(o);
  ok(!other.length, CASES.length + " notebooks: the guide, the cursors and every page that is not Reading play — byte for byte as before", other.slice(0, 4));
  ok(!oneTeam.length, "a Reading play page with one team (it has the whole width): byte for byte as before", oneTeam.slice(0, 4));
  ok(!bad.length, "two teams: only a row that does not fit changes, and only its size rule or its number of copies", bad.slice(0, 4));
  ok(["ck", "sh", "th", "ee", "ai"].every(t => kind.same[t]) && K(kind.same).length >= 15, K(kind.same).length + " teams fit three times and are left alone (ck, sh, th …)");
  ok(["qu", "wh", "ng", "ph"].every(t => kind.three[t]) && K(kind.three).every(t => t.length === 2), K(kind.three).length + " wide two-letter teams keep their three copies, with a size rule (qu, wh, ng, ph …)");
  ok(["igh", "tch", "dge", "ough", "augh", "eigh"].every(t => kind.two[t]) && TEAMS.filter(t => t.length >= 3).every(t => kind.two[t]) && K(kind.two).every(t => t.length >= 3),
    K(kind.two).length + " teams of three or four letters are printed twice (igh, tch, dge, ough, augh, eigh …)");
  ok(K(kind.same).length + K(kind.three).length + K(kind.two).length === TEAMS.length, "every team is one of the three, the same on every look and with or without the houses");
}

// ── measured in Chrome ──
const MEASURE = function () {
  var out = [], R = function (v) { return Math.round(v * 10) / 10; };
  document.querySelectorAll(".page").forEach(function (pg, pi) {
    var body = pg.querySelector(".body"), bb = body.getBoundingClientRect(), bodyD = 0, teams = pg.querySelectorAll(".rp-team");
    body.querySelectorAll("*").forEach(function (e) { var r = e.getBoundingClientRect(); if (r.height > 0) bodyD = Math.max(bodyD, r.bottom - bb.bottom); });
    teams.forEach(function (tm) {
      var tr = tm.getBoundingClientRect(), cs = getComputedStyle(tm), inR = tr.right - parseFloat(cs.paddingRight), tc = tm.querySelector(".nt-trace"), rg = document.createRange(), over = -1e9, down = 0;
      rg.selectNodeContents(tc); Array.from(rg.getClientRects()).forEach(function (r) { over = Math.max(over, r.right - inR); });
      tm.querySelectorAll("*").forEach(function (e) { var r = e.getBoundingClientRect(); if (r.height > 0) down = Math.max(down, r.bottom - tr.bottom); });
      out.push({ p: pi, n: teams.length, t: tm.querySelector(".rp-big").textContent, over: R(over), down: R(down), fs: R(parseFloat(getComputedStyle(tc).fontSize)), copies: tc.textContent.replace(/#/g, "").trim().split(/\s+/).length,
        write: R(tm.querySelector(".rp-write").getBoundingClientRect().height), bodyD: R(bodyD) });
    });
  });
  return out;
}.toString();
function runChrome(chrome, html, dir, name) {
  return new Promise((resolve) => {
    const page = path.join(dir, name + ".html");
    fs.writeFileSync(page, html.replace("</body>", '<pre id="rptf-out">PENDING</pre><script>(async function(){try{await Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,8000);})]);}catch(e){}' +
      "await new Promise(function(r){setTimeout(r,200);});document.getElementById('rptf-out').textContent='RESULT'+JSON.stringify((" + MEASURE + ")())+'ENDRESULT';})();</script></body>"));
    const p = cp.spawn(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile-" + name), "--window-size=1100,1400",
      "--virtual-time-budget=20000", "--dump-dom", "file://" + page], { stdio: ["ignore", "pipe", "ignore"] });
    let buf = ""; p.stdout.on("data", d => { buf += d; });
    const t = setTimeout(() => { try { p.kill(); } catch (e) {} }, 240000);
    p.on("close", () => { clearTimeout(t); const m = /RESULT([\s\S]*?)ENDRESULT/.exec(buf); let r = null; try { r = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {} resolve(r); });
  });
}
// one file of Reading play pages only, in CASES order
function fileOf(N) {
  let head = "", body = "";
  CASES.forEach((x) => { const o = gen(N, x).student; head = o.slice(0, o.indexOf('<div class="page-label">')); body += rpOf(o); });
  return head + body + "\n</body>\n</html>";
}
(async function () {
  const chrome = process.env.CHROME_BIN || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(p => fs.existsSync(p)) || "";
  if (process.env.NO_CHROME) console.log("Chrome measurement — SKIPPED (NO_CHROME is set)");
  else if (!chrome || !fs.existsSync(chrome)) console.log("Chrome measurement — SKIPPED (no Chrome found; set CHROME_BIN)");
  else {
    console.log("measured in Chrome (every letter team, two to a page and alone, with and without the houses)");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rp-trace-fit-"));
    const [n, o] = await Promise.all([runChrome(chrome, fileOf(NEW), dir, "new"), runChrome(chrome, fileOf(OLD), dir, "old")]);
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    if (!Array.isArray(n) || !Array.isArray(o) || n.length !== o.length) ok(false, "the Chrome run finished", [n && n.length, o && o.length]);
    else {
      let wasOut = 0, min3 = 1e9, min2 = 1e9; const out = [], bigger = [], small = [], moved = [], down = [];
      n.forEach((r, i) => { const b = o[i], tag = r.t + " (page " + r.p + ", " + r.n + " team" + (r.n > 1 ? "s" : "") + ")";
        if (b.over > 0.5) wasOut++;
        if (r.over > 0.5) out.push(tag + " " + r.over + "px");
        if (r.fs > b.fs + 0.01 || r.fs > 54.01) bigger.push(tag + " " + r.fs);
        if (r.copies === 3) min3 = Math.min(min3, r.fs); else min2 = Math.min(min2, r.fs);
        if ((r.copies === 3 && r.fs < 50) || (r.copies === 2 && r.fs < 40) || r.copies < 2 || r.copies > 3) small.push(tag + " " + r.copies + " × " + r.fs + "px");
        if (r.fs === b.fs && r.copies === b.copies && (r.over !== b.over || r.down !== b.down || r.write !== b.write || r.bodyD !== b.bodyD)) moved.push(tag);
        if (r.down > 0.5 || r.bodyD > Math.max(0.5, b.bodyD) || r.write < 38) down.push(tag + " " + r.down + "/" + r.bodyD + "/" + r.write);
      });
      ok(n.length >= 250, n.length + " team boxes measured on " + CASES.length + " pages");
      ok(wasOut >= 80, "before, the traced row ran past its box in " + wasOut + " of them (the bug is really there with the block out)");
      ok(!out.length, "now every traced letter is inside its box", out.slice(0, 4));
      ok(!bigger.length, "nothing is traced bigger than before (54 px)", bigger.slice(0, 4));
      ok(!small.length, "three copies never print under 50 px (smallest met: " + min3 + ") and two copies never under 40 px (smallest met: " + min2 + ", a four-letter team)", small.slice(0, 4));
      ok(!moved.length, "a row that was left alone measures exactly as before", moved.slice(0, 4));
      ok(!down.length, "nothing else in a team's box or on the page is pushed out, and the writing line keeps its room", down.slice(0, 4));
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
