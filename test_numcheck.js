/*
 * 🧮 NUMCHECK — the printable five-minute "Where is this child?" number check (slice 1, print half, of
 * PLAN_number_sense_2026-11-25.md; her "Yes, check first" and "Yes, build it", 2026-11-30).
 *   · both sizes build: Little = the plan's 8 asks, Big = its 7; three tick boxes per ask (easy · working on it · not yet)
 *   · the plan's §3 wording is on the page (each ask's key words), never "he/him/his/she/her" for the child
 *   · no family's names in the page or in the new code; the child's name is escaped; a blank name gives a blank line
 *   · the path stages named on the Little page are the code's own Math Fluency Path stages (labels match STARTER_UNITS)
 *   · the door (NUMCHECKBTN in index.html): only on the 🧮 Math Fluency Path's kid rows, for every kid (on the path or not),
 *     for a grown-up only; it writes nothing; every other unit's kid rows are byte for byte the baseline (the function
 *     without the one hook line)
 *   · page fit (Google Chrome headless, when present): each page is one fixed 8.5×11in sheet and nothing overflows it —
 *     both sizes, a short name and a 31-letter name
 *   run:  node test_numcheck.js            (add --png <dir> to save a picture of each size)
 */
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 400) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const ncSrc = fs.readFileSync(path.join(DIR, "numcheck.js"), "utf8");
const joined = require("./test_src.js")();

// ── the generator, alone (as the browser runs numcheck.js) ──
console.log("\n── numcheck.js builds the page ──");
const ctx = { window: {} }; vm.createContext(ctx);
const NC = vm.runInContext(ncSrc + "\n;({ NUMCHECK_STAGE_LABELS, NUMCHECK_SIZES })", ctx);   // top-level consts are not context properties
ok("numcheck.js runs and sets its ready flag", ctx.window._haLazy_numcheck === true && typeof ctx.numCheckHtml === "function");
const text = h => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const rowsOf = h => h.split('<tr class="ask">').slice(1).map(r => r.split("</tr>")[0]);
const L = ctx.numCheckHtml("Sam", "little"), B = ctx.numCheckHtml("Sam", "big");
ok("both sizes build a full page", /^<!doctype html>/.test(L) && /^<!doctype html>/.test(B) && L.indexOf('class="page"') > 0 && B.indexOf('class="page big"') > 0);
ok("Little has the plan's 8 asks", rowsOf(L).length === 8, rowsOf(L).length);
ok("Big has the plan's 7 asks", rowsOf(B).length === 7, rowsOf(B).length);
ok("three tick boxes on every ask (easy · working on it · not yet)", rowsOf(L).concat(rowsOf(B)).every(r => (r.match(/class="bx"/g) || []).length === 3));
ok("the three tick columns are named Easy · Working on it · Not yet", [L, B].every(h => /<th class="tk">Easy<\/th><th class="tk">Working on it<\/th><th class="tk">Not yet<\/th>/.test(h)));
ok("an unknown size falls back to Little", rowsOf(ctx.numCheckHtml("Sam", "huge")).length === 8);
ok("one sheet each: one .page, 8.5in × 11in, overflow hidden, @page letter with no margin", [L, B].every(h => (h.match(/class="page/g) || []).length === 1 && /\.page\{width:8\.5in;height:11in;overflow:hidden/.test(h) && /@page\{size:8\.5in 11in;margin:0\}/.test(h)));
// the plan's §3 content, ask by ask (key words of each ask, its strand and its "easy")
const LITTLE = [["as high as you can", "Counting words", "30 right after 29"], ["Start at 6", "Counting on", "without going back to 1"], ["Give me 7", "Making a set", "without counting again"],
  ["dots on a die", "at a glance", "without pointing or counting"], ["3, 8, 12, 15, 19", "Naming numerals", "quickly"], ["6 or 9", "Comparing", "without counting from 1"],
  ["two piles", "Parts and wholes", "two ways"], ["two rows of five", "Teens as ten", "counts on from 10"]];
const BIG = [["what the 3 means", "Place value", "Moves 30 pennies, not 3"], ["tens from 73", "off the decade", "83, 93, 103"], ["where 47 goes", "number line", "right spot"],
  ["4,306 and 30,405", "big numbers", "zeros and all"], ["10 more than 3,995", "bigger numbers", "4,005 and 4,095"], ["0.45 or 0.5", "decimals", "can say why"], ["49 + 52", "Estimating", "About 100"]];
const rowHas = (rows, want) => want.every((w, i) => w.every(s => text(rows[i] || "").indexOf(s) >= 0));
ok("Little: each row is the plan's ask, strand and \"easy\", in the plan's order", rowHas(rowsOf(L), LITTLE));
ok("Big: each row is the plan's ask, strand and \"easy\", in the plan's order", rowHas(rowsOf(B), BIG));
ok("the grown-up's how-to: say it out loud, without helping, tick one box, stop when the child is tired", [L, B].every(h => /say each ask out loud, without helping/.test(text(h)) && /Stop when Sam gets tired/.test(text(h))));
ok("the page says it is for the grown-up and nothing on it is for the child to read", [L, B].every(h => /for the grown-up/.test(text(h)) && /Nothing on this page is for the child to read/.test(text(h))));
ok("Little needs 20 pennies (the plan); Big needs 36 (its first ask)", /20 pennies/.test(text(L)) && /36 pennies/.test(text(B)));

console.log("\n── words ──");
const PRON = /\b(he|him|his|himself|she|her|hers|herself)\b/i;
const names = ["Sam", "Maximilianalexander Jonathanson", ""];
const allPages = []; names.forEach(n => ["little", "big"].forEach(s => allPages.push(ctx.numCheckHtml(n, s))));
const pr = allPages.map(h => (PRON.exec(text(h)) || [])[0]).filter(Boolean);
ok("no he / him / his / she / her for the child, on any page", pr.length === 0, pr);
const FAM = /\b(howe|adrienne|lincoln|ellis|lucy|julian|dewalt|burris|caleb|taylor|andrew)\b/i;
ok("no family's names on any page", allPages.every(h => !FAM.test(h)), allPages.map(h => (FAM.exec(h) || [])[0]).filter(Boolean));
const blk = (src, n) => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END"); return a >= 0 && b > a ? src.slice(a, b) : ""; };
const btnBlk = blk(raw, "NUMCHECKBTN"), ncBlk = blk(ncSrc, "NUMCHECK");
ok("no family's names in the new code (numcheck.js, NUMCHECKBTN)", !FAM.test(ncSrc) && !FAM.test(btnBlk), [(FAM.exec(ncSrc) || [])[0], (FAM.exec(btnBlk) || [])[0]]);
ok("the child's name is on the page (title, name line, how-to)", (text(L).match(/Sam/g) || []).length >= 3);
const evil = ctx.numCheckHtml('<img src=x onerror=alert(1)>"&', "little");
ok("the name is escaped", evil.indexOf("<img src=x") < 0 && evil.indexOf("&lt;img src=x onerror=alert(1)&gt;&quot;&amp;") > 0);
const blank = ctx.numCheckHtml("", "big");
ok("no name → \"Where is your child?\" and a blank name line", /Where is your child\?/.test(text(blank)) && /<div class="ln"><b>Child<\/b><\/div>/.test(blank) && /Stop when your child gets tired/.test(text(blank)));
ok("the date is a blank line", [L, B, blank].every(h => /<div class="dt"><b>Date<\/b><\/div>/.test(h)));
ok("no 🔀 on the page or in the new code", [L, B, ncSrc, btnBlk].every(s => s.indexOf("\u{1F500}") < 0));

console.log("\n── Math Fluency Path stages ──");
const stM = /math_fluency_path:\(\)=>\(\{[\s\S]*?stages:\[([\s\S]*?)\],\s*decks:/.exec(raw);
const codeStages = {}; if (stM) for (const m of stM[1].matchAll(/\{n:(\d+),label:"([^"]+)"/g)) codeStages[+m[1]] = m[2];
ok("STARTER_UNITS.math_fluency_path's stages found", Object.keys(codeStages).length === 8, codeStages);
const labels = NC.NUMCHECK_STAGE_LABELS;
ok("every stage label on the page is the code's own (stages 1–5)", Object.keys(labels).length === 5 && Object.keys(labels).every(n => labels[n] === codeStages[n]), { labels, codeStages });
const lAsks = NC.NUMCHECK_SIZES.little.asks;
ok("Little names stages only where the plan does (§4a/§4d/§4e): counting 1·2·4, set 1·2, numerals 1·2, more & less 3, partners 5, teens 4; none for counting on/back or quick look",
  JSON.stringify(lAsks.map(a => a.stages)) === JSON.stringify([[1, 2, 4], [], [1, 2], [], [1, 2], [3], [5], [4]]));
ok("a row with no stage shows — (and the page says what — means)", (L.match(/<td class="stage"><span class="none">—<\/span><\/td>/g) || []).length === 2 && /— means the path has no stage for it yet/.test(text(L)));
ok("Big has no stage column, and says once that the path has no stage for these skills yet", B.indexOf('class="stage"') < 0 && B.indexOf("Math Fluency Path</th>") < 0 && /has no stage for these skills yet/.test(text(B)));

console.log("\n── the door (NUMCHECKBTN in index.html) ──");
ok("NUMCHECKBTN block once, with the numcheck.js marker inside it", raw.split("// NUMCHECKBTN_START").length === 2 && /\n\/\/ ⇢ numcheck\.js: NUMCHECK\n\/\/ NUMCHECKBTN_END/.test(raw));
ok("NUMCHECK's code lives in numcheck.js, not index.html (index.html holds only the marker)", raw.indexOf("// NUMCHECK_START") < 0 && joined.split("// NUMCHECK_START").length === 2);
ok("numcheck.js is a lazy file (HA_LAZY_FILES + haLazyReady + sw.js offline copy)", /HA_LAZY_FILES=\{[^}]*numcheck:"numcheck\.js"/.test(raw) && /if\(name==="numcheck"\) return typeof numCheckHtml==="function";/.test(raw) && /\|numcheck\)\\\.js\$\//.test(fs.readFileSync(path.join(DIR, "sw.js"), "utf8")));
const WRITES = /\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|\.push\(|localStorage|HA_LS|fetch\(/;
ok("writes nothing: no db / ref / set / update / remove / storage in numcheck.js or NUMCHECKBTN", !WRITES.test(P_cm(ncBlk)) && !WRITES.test(P_cm(btnBlk)), [(WRITES.exec(P_cm(ncBlk)) || [])[0], (WRITES.exec(P_cm(btnBlk)) || [])[0]]);
function P_cm(s) { return s.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n"); }
// run the door in a small world
const W = { momOn: false, dad: false, opened: [], printed: 0, toasts: [], lazy: [] };
const fakeWin = () => { const w = { doc: "", document: { write(s) { w.doc += s; }, open() { w.doc = ""; }, close() {}, body: {} }, focus() {}, print() { W.printed++; } }; return w; };
const dctx = {
  momHere: () => W.momOn, _kioskD: () => W.dad, cap: s => ({ k1: "Robin", k2: "Alexandra-Marie" }[s] || s), gwShowToast: m => W.toasts.push(m),
  window: { open: () => { const w = fakeWin(); W.opened.push(w); return w; } },
  haLazyLoad: n => { W.lazy.push(n); return Promise.resolve(true); }, setTimeout: (f) => f(), Promise
};
vm.createContext(dctx);
vm.runInContext(btnBlk, dctx); vm.runInContext(ncBlk, dctx);
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const btn = (bg, fg, bd) => "B(" + bg + fg + bd + ")";
const MFP = { id: "math_fluency_path", starter: "math_fluency_path" }, MFP2 = { id: "u_abc", starter: "math_fluency_path" }, OTHER = { id: "shapes_path", starter: "shapes_path" }, BUILT = { id: "u_xyz" };
ok("not a grown-up → no button, even on the path", dctx.numCheckRowHtml(MFP, "k1", esc, btn) === "");
W.momOn = true;
const row = dctx.numCheckRowHtml(MFP, "k1", esc, btn);
ok("Mom → the row offers 🖨 Little and 🖨 Big for that kid", /numCheckPrint\('k1','little'\)/.test(row) && /numCheckPrint\('k1','big'\)/.test(row) && /Five-minute number check for Robin/.test(row));
ok("a family's own copy of the path (starter math_fluency_path) gets it too", dctx.numCheckRowHtml(MFP2, "k2", esc, btn).indexOf("numCheckPrint('k2','big')") > 0);
ok("every other unit (a path or a built one) gets nothing", dctx.numCheckRowHtml(OTHER, "k1", esc, btn) === "" && dctx.numCheckRowHtml(BUILT, "k1", esc, btn) === "" && dctx.numCheckRowHtml(null, "k1", esc, btn) === "");
W.momOn = false; W.dad = true;
ok("Dad's own link → the same buttons (same tap as Mom)", dctx.numCheckRowHtml(MFP, "k2", esc, btn).indexOf("numCheckPrint('k2','little')") > 0);
W.dad = false;
dctx.numCheckPrint("k1", "little");
ok("a kid's tap prints nothing and opens nothing", W.opened.length === 0 && W.printed === 0);
(async () => {
  W.momOn = true;
  dctx.numCheckPrint("k2", "big"); await new Promise(r => setImmediate(r));
  const w = W.opened[0];
  ok("Mom's tap: opens the tab at once, loads numcheck.js, fills it with the Big page in the kid's name and prints", W.opened.length === 1 && W.lazy[0] === "numcheck" && w && rowsOf(w.doc).length === 7 && /Where is Alexandra-Marie\?/.test(w.doc) && W.printed === 1);
  dctx.numCheckPrint("k1", "anything"); await new Promise(r => setImmediate(r));
  ok("any other size prints Little", W.opened[1] && rowsOf(W.opened[1].doc).length === 8 && /Where is Robin\?/.test(W.opened[1].doc));
  dctx.window.open = () => null; dctx.numCheckPrint("k1", "little");
  ok("pop-ups blocked → a toast, nothing else", W.toasts[0] === "Allow pop-ups to print" && W.printed === 2);

  // ── byte for byte: the kid rows of every unit, with the hook vs. without it (the baseline = the same function minus the hook line) ──
  console.log("\n── every other surface unchanged ──");
  const fA = joined.indexOf("function _unitStageRowsHtml("), fB = joined.indexOf("\n}\n", fA) + 3;
  const fnSrc = joined.slice(fA, fB);
  const HOOK = "    h+=numCheckRowHtml(u,k,esc,btn);   // 🧮 NUMCHECKBTN: print the five-minute number check — any kid, on the path or not (\"\" on every other unit)\n";
  ok("the hook is ONE line in _unitStageRowsHtml, at the end of each kid's row", fnSrc.split(HOOK).length === 2 && fnSrc.indexOf(HOOK + "    h+='</div>';\n  });") > 0);
  const baseSrc = fnSrc.replace(HOOK, "");
  const kids = ["k1", "k2", "k3", "k4"];
  const mk = (fnText, mom) => {
    const c = {
      momHere: () => mom, _kioskD: () => false, cap: s => s.toUpperCase(), currData: { subjects: {} }, unitStageForm: null, UNIT_BOOK_MAPS: {},
      unitStageStatus: () => ({ on: 3, total: 10, next: { n: 3, label: "More & less" } }), _ustStageDef: (u, n) => ({ label: "Stage " + n }),
      _umbHtml: () => "", unitNextBookHtml: () => "", uaLocked: (u, k) => k === "k3", uaAttachHtml: (u, k) => "<hook " + k + ">"
    };
    vm.createContext(c); vm.runInContext(btnBlk, c); vm.runInContext(fnText, c); return c;
  };
  const units = [
    ["the Math Fluency Path, one kid on a stage, one locked, two not on it", Object.assign({ stages: [], kidStage: { k2: { stage: 2 } } }, MFP)],
    ["the Shapes Path", Object.assign({ stages: [], kidStage: { k1: { stage: 1 } } }, OTHER)],
    ["a built unit", Object.assign({ stages: [], kidStage: {} }, BUILT)]
  ];
  let same = 0, total = 0, mfpOk = true;
  for (const mom of [true, false]) for (const [nm, u] of units) {
    const a = mk(fnSrc, mom)._unitStageRowsHtml(u, kids), b = mk(baseSrc, mom)._unitStageRowsHtml(u, kids); total++;
    if (u.id === "math_fluency_path" && mom) {
      // on the path, for a grown-up: the baseline + exactly one number-check line per kid, nothing else moved
      const c = mk(fnSrc, mom), orig = c.numCheckRowHtml, extra = [];
      c.numCheckRowHtml = function () { const r = orig.apply(null, arguments); extra.push(r); return r; };
      const a2 = c._unitStageRowsHtml(u, kids);
      let stripped = a2; extra.forEach(x => { stripped = stripped.replace(x, ""); });
      mfpOk = a2 === a && extra.length === kids.length && extra.every(x => x && /numCheckPrint/.test(x)) && stripped === b;
      continue;
    }
    if (a === b) same++; else console.log("    differs: " + nm + " (mom " + mom + ")");
  }
  ok("every other unit's kid rows, and the path's for a non-grown-up, are byte for byte the baseline (" + same + " of " + (total - 1) + ")", same === total - 1);
  ok("the path's kid rows for a grown-up = the baseline + one number-check line per kid (on a stage, locked, not on it), nothing else changed", mfpOk);

  // ── page fit in Google Chrome ──
  console.log("\n── page fit (Google Chrome headless) ──");
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("  page fit — SKIPPED (no Google Chrome at " + chrome + "; set CHROME_BIN)"); return done(); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "numcheck-"));
  const cases = [["little", "Sam"], ["big", "Sam"], ["little", "Maximilianalexander Jonathanson"], ["big", "Maximilianalexander Jonathanson"]];
  const MEASURE = "<script>window.addEventListener('load',function(){var pg=document.querySelector('.page'),r=pg.getBoundingClientRect(),bad=[];" +
    "var oh=pg.scrollHeight-pg.clientHeight,ow=pg.scrollWidth-pg.clientWidth;if(oh>0||ow>0)bad.push('page +'+oh+'h +'+ow+'w');" +
    "var cs=getComputedStyle(pg),pb=parseFloat(cs.paddingBottom),pr=parseFloat(cs.paddingRight);" +
    "pg.querySelectorAll('*').forEach(function(el){var b=el.getBoundingClientRect();if(b.width&&(b.bottom>r.bottom-pb+0.5||b.right>r.right-pr+0.5))bad.push(el.tagName+'.'+el.className+' past the margin');" +
    "if(el.scrollWidth>el.clientWidth+1&&el.clientWidth)bad.push(el.tagName+'.'+el.className+' too wide');});" +
    "var t=pg.querySelector('table').getBoundingClientRect(),af=pg.querySelector('.after').getBoundingClientRect();" +
    "var o=document.createElement('pre');o.id='R';o.textContent='RESULT'+JSON.stringify({w:r.width,h:r.height,bad:bad.slice(0,6),room:Math.round(r.bottom-pb-af.bottom)})+'ENDRESULT';document.body.appendChild(o);});</script>";
  const res = [];
  for (const [size, name] of cases) {
    const f = path.join(dir, size + name.length + ".html");
    fs.writeFileSync(f, ctx.numCheckHtml(name, size).replace("</body>", MEASURE + "</body>"));
    let dom = "";
    try { dom = require("child_process").execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--window-size=816,1056", "--virtual-time-budget=10000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"], timeout: 120000 }).toString(); }
    catch (e) { dom = String((e && e.stdout) || ""); }
    const m = /<pre id="R">RESULT([\s\S]*?)ENDRESULT<\/pre>/.exec(dom);
    if (!m) { console.log("  page fit — SKIPPED: Chrome gave no result"); return done(); }
    const r = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"'));
    res.push(r);
    ok(size + " · " + name.length + "-letter name: one 8.5×11in page (" + r.w + "×" + r.h + " px), nothing past the margins (" + r.room + " px to spare)", r.w === 816 && r.h === 1056 && !r.bad.length && r.room >= 0, r.bad);
    if (process.argv.includes("--png") && name === "Sam") {
      const out = path.resolve(process.argv[process.argv.indexOf("--png") + 1] || ".");
      fs.writeFileSync(f, ctx.numCheckHtml(name, size));
      try { require("child_process").execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--hide-scrollbars", "--force-device-scale-factor=1.5", "--window-size=816,1056", "--screenshot=" + path.join(out, "numcheck_" + size + ".png"), "file://" + f], { stdio: "ignore", timeout: 120000 }); } catch (e) {}
      console.log("    saved " + path.join(out, "numcheck_" + size + ".png"));
    }
  }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  done();
})().catch(e => { ok("test ran", false, String(e && e.stack || e)); done(); });
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }
