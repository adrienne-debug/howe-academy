/*
 * 🎲 RACEBOARD — Race to 100, the printed race board game (slice 11 of PLAN_number_sense_2026-11-25.md, print half; her words
 * 2026-12-01: "… number lines and the race board"). Siegler & Ramani's linear board: equal squares in counting order, move 1 or 2,
 * say the numbers on the squares.
 *   · the board: 1–100 once each, ONE path — every next number is the very next square (no jumps); equal squares; rows of ten
 *     that snake, turning only at a tens square; a wall between rows everywhere except the turn; tens grey and bigger
 *   · the how-to: two players, counters from the house, take turns, 1 or 2 (coin · paper-clip spinner · 6 cards), SAY the
 *     numbers ("5, 6" not "1, 2"), first to 100; easier (20, 30), harder (count on, one more, backwards); what to notice
 *   · black and grey only; no he/she; no family's names; the child's name escaped, blank name → blank line
 *   · the door (RACEBOARDBTN): the number check's rule — 🧮 Math Fluency Path kid rows, every kid, grown-ups only; writes
 *     nothing; every other unit's kid rows byte for byte the baseline (the function without the one hook line)
 *   · page fit (Google Chrome headless, when present): two 8.5×11in sheets, every square inside the margins, prints as 2 pages
 *   run:  node test_raceboard.js            (add --png <dir> to save race-board.png and race-board-howto.png)
 */
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), cp = require("child_process");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 400) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const rbSrc = fs.readFileSync(path.join(DIR, "raceboard.js"), "utf8");
const joined = require("./test_src.js")();
const text = h => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ");

console.log("\n── raceboard.js builds the board ──");
const ctx = { window: {} }; vm.createContext(ctx);
const K = vm.runInContext(rbSrc + "\n;({ RACEBOARD_SQ, RACEBOARD_SIDE, RACEBOARD_TOP })", ctx);
ok("raceboard.js runs and sets its ready flag", ctx.window._haLazy_raceboard === true && typeof ctx.raceBoardHtml === "function");
const sq = ctx.raceBoardSquares();
ok("100 squares, numbered 1 to 100, each once", sq.length === 100 && sq.every((s, i) => s.n === i + 1));
ok("ONE path: each next number is the very next square (side by side or right below — never a jump)", sq.slice(1).every((s, i) => Math.abs(s.row - sq[i].row) + Math.abs(s.col - sq[i].col) === 1));
ok("ten rows of ten; 1–10 runs left to right, 11–20 right to left, and so on (it snakes)", sq.every(s => s.row === Math.floor((s.n - 1) / 10) && s.col === (s.row % 2 ? 9 - (s.n - 1) % 10 : (s.n - 1) % 10)));
ok("the path turns only at a tens square (10 → 11, 20 → 21 …)", sq.slice(1).every((s, i) => (s.row !== sq[i].row) === (sq[i].n % 10 === 0)));
ok("start top left (1), finish bottom left (100)", sq[0].row === 0 && sq[0].col === 0 && sq[99].row === 9 && sq[99].col === 0);
const H = ctx.raceBoardHtml("Sam");
const rects = [...H.matchAll(/<rect class="sqr" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#\w+)"/g)];
ok("100 equal squares on the page (all " + K.RACEBOARD_SQ + "px = " + (K.RACEBOARD_SQ / 96).toFixed(2) + "in)", rects.length === 100 && rects.every(m => +m[3] === K.RACEBOARD_SQ && +m[4] === K.RACEBOARD_SQ));
const nums = [...H.matchAll(/<text class="num"[^>]*>(\d+)<\/text>/g)].map(m => +m[1]);
ok("the numerals on the page are 1–100, each once, in path order", nums.length === 100 && nums.every((n, i) => n === i + 1));
ok("each numeral sits in its own square", [...H.matchAll(/<g class="sq" data-n="(\d+)"><rect class="sqr" x="([\d.]+)" y="([\d.]+)"[^>]*\/><text class="num" x="([\d.]+)" y="([\d.]+)"[^>]*>(\d+)</g)].every(m => m[1] === m[6] && +m[4] > +m[2] && +m[4] < +m[2] + K.RACEBOARD_SQ && +m[5] > +m[3] && +m[5] < +m[3] + K.RACEBOARD_SQ));
ok("the tens stand out: grey squares, bigger and bolder numerals; every other square white", rects.every((m, i) => m[5] === ((i + 1) % 10 === 0 ? "#d4d4d4" : "#ffffff"))
  && [...H.matchAll(/<text class="num"[^>]*font-size="(\d+)" font-weight="(\d+)"[^>]*>(\d+)</g)].every(m => (+m[3] % 10 === 0) === (+m[1] > 28 && +m[2] === 900)));
// walls: between two squares one above the other, a wall unless they are next in the path
const walls = [...H.matchAll(/<line class="wall" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map(m => m.slice(1).map(Number));
const at = (r, c) => sq.find(s => s.row === r && s.col === c);
let wallOk = walls.length === 9;
for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) {
  const a = at(r, c), b = at(r + 1, c), y = K.RACEBOARD_TOP + (r + 1) * K.RACEBOARD_SQ, mid = K.RACEBOARD_SIDE + c * K.RACEBOARD_SQ + K.RACEBOARD_SQ / 2;
  const walled = walls.some(w => w[1] === y && w[3] === y && w[0] < mid && w[2] > mid);
  if (walled === (Math.abs(a.n - b.n) === 1)) wallOk = false;
}
ok("a thick wall between rows everywhere except where the path turns, so a counter can only go one way", wallOk);
ok("START above square 1, and ★ FINISH under square 100", /START<\/text>/.test(H) && /★ FINISH ★/.test(H) && /<g class="sq" data-n="100">[\s\S]*?★<\/text><\/g>/.test(H));
ok("two sheets: the board, then how to play; each 8.5in × 11in, overflow hidden, @page letter with no margin",
  (H.match(/<div class="page /g) || []).length === 2 && H.indexOf("sheet-board") < H.indexOf("sheet-howto") && /\.page\{width:8\.5in;height:11in;overflow:hidden/.test(H) && /@page\{size:8\.5in 11in;margin:0\}/.test(H));

console.log("\n── how to play (sheet 2) ──");
const T = text(H);
const has = (...w) => w.every(s => T.indexOf(s) >= 0);
ok("for the grown-up, two players, about 10 to 15 minutes", has("For the grown-up", "2 players", "about 10 to 15 minutes"));
ok("counters from the house: a coin, a button", has("a counter for each player", "a coin", "a button"));
ok("take turns, move 1 or 2, one square at a time", has("Take turns", "get a 1 or a 2", "one square at a time"));
ok("SAY the numbers on the squares: “5, 6”, not “1, 2” (the part the research says helps) — on both sheets", has("say the number on each square", "say “5, 6” — not “1, 2”") && /Move 1 or 2\. Say the number on each square/.test(T));
ok("first to 100 wins", has("First to 100 wins"));
ok("a coin flip: heads = 1, tails = 2", has("Flip a coin", "Heads = 1. Tails = 2."));
ok("a paper-clip spinner, two equal halves 1 and 2", has("paper-clip spinner", "paper clip") && /<svg class="spin"[\s\S]*?A78 78 0 0 1 84 162 Z[\s\S]*?>1<\/text>[\s\S]*?>2<\/text>/.test(H));
const cards = [...H.matchAll(/<div class="card"><b>(\d)<\/b>/g)].map(m => +m[1]);
ok("6 cards to cut out: three 1s and three 2s, with dots", has("Cut out the 6 cards") && cards.length === 6 && cards.filter(v => v === 1).length === 3 && cards.filter(v => v === 2).length === 3);
ok("easier: race to 20, then 30", has("Race to 20 first", "then to 30"));
ok("harder: count on, one more, backwards from 100", has("Count on first", "One more", "Backwards", "start on 100 and race down to 1"));
ok("what to notice: does the child say the numbers, or count “1, 2”?", has("What to notice", "say the numbers on the squares (“5, 6”) or count “1, 2”?"));
ok("how often: about four short sessions, as in the research", has("four times, for about 15 minutes"));

console.log("\n── words and colours ──");
const PRON = /\b(he|him|his|himself|she|her|hers|herself)\b/i;
const pages = ["Sam", "Maximilianalexander Jonathanson", ""].map(n => ctx.raceBoardHtml(n));
ok("no he / him / his / she / her, on any page", pages.every(h => !PRON.test(text(h))), pages.map(h => (PRON.exec(text(h)) || [])[0]).filter(Boolean));
const FAM = /\b(howe|adrienne|lincoln|ellis|lucy|julian|dewalt|burris|caleb|taylor|andrew)\b/i;
const blk = (src, n) => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END"); return a >= 0 && b > a ? src.slice(a, b) : ""; };
const btnBlk = blk(raw, "RACEBOARDBTN"), rbBlk = blk(rbSrc, "RACEBOARD");
ok("no family's names on any page or in the new code", pages.every(h => !FAM.test(h)) && !FAM.test(rbSrc) && !FAM.test(btnBlk));
ok("the child's name is on both sheets (the player line and the how-to)", /<b>Player<\/b>Sam<\/div>/.test(H) && /playing with Sam/.test(T) && /so Sam hears you/.test(T));
const evil = ctx.raceBoardHtml('<img src=x onerror=alert(1)>"&');
ok("the name is escaped", evil.indexOf("<img src=x") < 0 && evil.indexOf("&lt;img src=x onerror=alert(1)&gt;&quot;&amp;") > 0);
const blank = pages[2];
ok("no name → a blank player line and “your child” in the text", /<div><b>Player<\/b><\/div><div><b>Player<\/b><\/div>/.test(blank) && /playing with your child/.test(text(blank)));
const cols = [...H.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(m => m[1].toLowerCase()).map(c => c.length === 3 ? c.replace(/./g, x => x + x) : c);
ok("black and grey only: every colour on the page is a grey (prints the same in black and white)", cols.length > 10 && cols.every(c => c.slice(0, 2) === c.slice(2, 4) && c.slice(2, 4) === c.slice(4, 6)) && !/rgb|hsl|color:(?!#)[a-z]/i.test(H.replace(/print-color-adjust|-webkit-print-color-adjust|var\(--/g, "")), [...new Set(cols)]);
const lum = h => { const v = parseInt(h.slice(0, 2), 16) / 255; const l = v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); return l; };
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
ok("numerals are dark on light: contrast " + contrast("111111", "d4d4d4").toFixed(1) + ":1 on a tens square (7:1 is the strictest web rule)", contrast("111111", "d4d4d4") >= 7 && contrast("111111", "ffffff") >= 7);
ok("no 🔀 on the page or in the new code", [H, rbSrc, btnBlk].every(s => s.indexOf("\u{1F500}") < 0));

console.log("\n── the door (RACEBOARDBTN in index.html) ──");
ok("RACEBOARDBTN block once, with the raceboard.js marker inside it, header 4 lines", raw.split("// RACEBOARDBTN_START").length === 2 && /\n\/\/ ⇢ raceboard\.js: RACEBOARD\n\/\/ RACEBOARDBTN_END/.test(raw) && btnBlk.split("\n").findIndex(l => !/^\/\//.test(l)) === 4);
ok("RACEBOARD's code lives in raceboard.js, not index.html (index.html holds only the marker)", raw.indexOf("// RACEBOARD_START") < 0 && joined.split("// RACEBOARD_START").length === 2);
ok("raceboard.js is a lazy file (HA_LAZY_FILES + haLazyReady + sw.js offline copy)", /HA_LAZY_FILES=\{[^}]*raceboard:"raceboard\.js"/.test(raw) && /if\(name==="raceboard"\) return typeof raceBoardHtml==="function";/.test(raw) && (m => !!m && new RegExp(m[1].slice(1, -1)).test("/howe-academy/raceboard.js"))(/const lazyM = [^\n]*?(\/\\\/\([^\n]*?\$\/)\.exec/.exec(fs.readFileSync(path.join(DIR, "sw.js"), "utf8"))));
const P_cm = s => s.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
const WRITES = /\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|\.push\(|localStorage|HA_LS|fetch\(/;
ok("writes nothing: no db / ref / set / update / remove / storage in raceboard.js or RACEBOARDBTN", !WRITES.test(P_cm(rbBlk)) && !WRITES.test(P_cm(btnBlk)), [(WRITES.exec(P_cm(rbBlk)) || [])[0], (WRITES.exec(P_cm(btnBlk)) || [])[0]]);
// with the feature's lines taken out, index.html names nothing of it (the feature is exactly: the block, the hook, the two lazy entries)
const HOOK = '    if(typeof raceBoardRowHtml==="function") h+=raceBoardRowHtml(u,k,esc,btn);   // 🎲 RACEBOARDBTN: print the Race to 100 board game — any kid ("" on every other unit)\n';
const READY = '  if(name==="raceboard") return typeof raceBoardHtml==="function";   // 🎲 RACEBOARD (raceboard.js: the printed Race to 100 board game)\n';
const without = raw.replace(raw.slice(raw.indexOf("// RACEBOARDBTN_START"), raw.indexOf("// RACEBOARDBTN_END\n") + "// RACEBOARDBTN_END\n".length), "").replace(HOOK, "").replace(READY, "").replace(',raceboard:"raceboard.js"', "");
ok("the feature is exactly four pieces of index.html (block, hook line, HA_LAZY_FILES entry, haLazyReady line)", without.length < raw.length && !/raceboard|raceBoard|Race to 100/i.test(without));

const W = { momOn: false, dad: false, opened: [], printed: 0, toasts: [], lazy: [] };
const fakeWin = () => { const w = { doc: "", document: { write(s) { w.doc += s; }, open() { w.doc = ""; }, close() {}, body: {} }, focus() {}, print() { W.printed++; } }; return w; };
const dctx = {
  momHere: () => W.momOn, _kioskD: () => W.dad, cap: s => ({ k1: "Robin", k2: "Alexandra-Marie" }[s] || s), gwShowToast: m => W.toasts.push(m),
  window: { open: () => { const w = fakeWin(); W.opened.push(w); return w; } },
  haLazyLoad: n => { W.lazy.push(n); return Promise.resolve(true); }, setTimeout: f => f(), Promise
};
vm.createContext(dctx); vm.runInContext(btnBlk, dctx); vm.runInContext(rbBlk, dctx);
const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const btn = (bg, fg, bd) => "B(" + bg + fg + bd + ")";
const MFP = { id: "math_fluency_path", starter: "math_fluency_path" }, MFP2 = { id: "u_abc", starter: "math_fluency_path" }, OTHER = { id: "shapes_path", starter: "shapes_path" }, BUILT = { id: "u_xyz" };
ok("not a grown-up (a kid) → no button, even on the path", dctx.raceBoardRowHtml(MFP, "k1", esc, btn) === "");
W.momOn = true;
const row = dctx.raceBoardRowHtml(MFP, "k1", esc, btn);
ok("Mom → the row offers 🖨 the race board for that kid", /raceBoardPrint\('k1'\)/.test(row) && /Race to 100 board game for Robin/.test(row) && (row.match(/<button/g) || []).length === 1);
ok("a family's own copy of the path (starter math_fluency_path) gets it too", dctx.raceBoardRowHtml(MFP2, "k2", esc, btn).indexOf("raceBoardPrint('k2')") > 0);
ok("every other unit (a path or a built one) gets nothing", [OTHER, BUILT, null].every(u => dctx.raceBoardRowHtml(u, "k1", esc, btn) === ""));
W.momOn = false; W.dad = true;
ok("Dad's own link → the same button (the number check's rule)", dctx.raceBoardRowHtml(MFP, "k2", esc, btn).indexOf("raceBoardPrint('k2')") > 0);
W.dad = false;
dctx.raceBoardPrint("k1");
ok("a kid's tap prints nothing and opens nothing", W.opened.length === 0 && W.printed === 0 && W.lazy.length === 0);
(async () => {
  W.momOn = true;
  dctx.raceBoardPrint("k2"); await new Promise(r => setImmediate(r));
  const w = W.opened[0];
  ok("Mom's tap: opens the tab at once, loads raceboard.js, fills it with both sheets in the kid's name and prints", W.opened.length === 1 && W.lazy[0] === "raceboard" && w && (w.doc.match(/<div class="page /g) || []).length === 2 && /<b>Player<\/b>Alexandra-Marie</.test(w.doc) && W.printed === 1);
  dctx.window.open = () => null; dctx.raceBoardPrint("k1");
  ok("pop-ups blocked → a toast, nothing else", W.toasts[0] === "Allow pop-ups to print" && W.printed === 1 && W.lazy.length === 1);

  console.log("\n── every other surface unchanged ──");
  const fA = joined.indexOf("function _unitStageRowsHtml("), fB = joined.indexOf("\n}\n", fA) + 3, fnSrc = joined.slice(fA, fB);
  const NCHOOK = "    h+=numCheckRowHtml(u,k,esc,btn);";
  ok("the hook is ONE line in _unitStageRowsHtml, right before the number check's line (which stays last in the kid's row)", fnSrc.split(HOOK).length === 2 && fnSrc.indexOf(HOOK + NCHOOK) > 0);
  const baseSrc = fnSrc.replace(HOOK, ""), ncBlk = blk(raw, "NUMCHECKBTN");
  const kids = ["k1", "k2", "k3", "k4"];
  const mk = (fnText, mom, dad) => {
    const c = {
      momHere: () => mom, _kioskD: () => !!dad, cap: s => s.toUpperCase(), currData: { subjects: {} }, unitStageForm: null, UNIT_BOOK_MAPS: {},
      unitStageStatus: () => ({ on: 3, total: 10, next: { n: 3, label: "More & less" } }), _ustStageDef: (u, n) => ({ label: "Stage " + n }),
      _umbHtml: () => "", unitNextBookHtml: () => "", uaLocked: (u, k) => k === "k3", uaAttachHtml: (u, k) => "<hook " + k + ">"
    };
    vm.createContext(c); vm.runInContext(ncBlk, c); vm.runInContext(btnBlk, c); vm.runInContext(fnText, c); return c;
  };
  const units = [["the Math Fluency Path", Object.assign({ stages: [], kidStage: { k2: { stage: 2 } } }, MFP)], ["the Shapes Path", Object.assign({ stages: [], kidStage: { k1: { stage: 1 } } }, OTHER)], ["a built unit", Object.assign({ stages: [], kidStage: {} }, BUILT)]];
  let same = 0, total = 0, mfpOk = 0;
  for (const who of [[true, false], [false, true], [false, false]]) for (const [nm, u] of units) {
    const a = mk(fnSrc, who[0], who[1])._unitStageRowsHtml(u, kids), b = mk(baseSrc, who[0], who[1])._unitStageRowsHtml(u, kids);
    if (u.id === "math_fluency_path" && (who[0] || who[1])) {
      // (the row's own btn() styles the button, so find each line by its shape, then check it is the one for that kid)
      const lines = a.match(/<div[^>]*><span[^>]*>🎲 Race to 100 board game for [^<]*<\/span><button[^>]*>🖨 Board \+ how to play<\/button><\/div>/g) || [];
      let stripped = a; lines.forEach(x => { stripped = stripped.replace(x, ""); });
      if (lines.length === kids.length && lines.every((x, i) => x.indexOf("raceBoardPrint('" + kids[i] + "')") > 0 && x.indexOf("for " + kids[i].toUpperCase() + ":") > 0 && a.indexOf(x + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px"><span style="font-size:10.5px;color:var(--muted);font-weight:700">🧮 Five-minute') > 0) && stripped === b) mfpOk++;
      continue;
    }
    total++; if (a === b) same++; else console.log("    differs: " + nm + " " + JSON.stringify(who));
  }
  ok("every other unit's kid rows, and the path's for a kid, are byte for byte the baseline (" + same + " of " + total + ")", same === total);
  ok("the path's kid rows for Mom and for Dad = the baseline + one race-board line per kid, just above the number check, nothing else changed", mfpOk === 2);

  console.log("\n── page fit (Google Chrome headless) ──");
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("  page fit — SKIPPED (no Google Chrome at " + chrome + "; set CHROME_BIN)"); return done(); }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "raceboard-"));
  const run = args => { try { return cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile")].concat(args), { stdio: ["ignore", "pipe", "ignore"], timeout: 120000 }).toString(); } catch (e) { return String((e && e.stdout) || ""); } };
  const MEASURE = "<script>window.addEventListener('load',function(){var out=[];document.querySelectorAll('.page').forEach(function(pg){var r=pg.getBoundingClientRect(),cs=getComputedStyle(pg),p=parseFloat(cs.paddingTop),bad=[];" +
    "if(pg.scrollHeight>pg.clientHeight||pg.scrollWidth>pg.clientWidth)bad.push('page overflows');" +
    "var L=r.left+p-0.5,T=r.top+p-0.5,R=r.right-p+0.5,B=r.bottom-p+0.5;" +
    "pg.querySelectorAll('*').forEach(function(el){var b=el.getBoundingClientRect();if(!b.width&&!b.height)return;if(b.left<L||b.top<T||b.right>R||b.bottom>B)bad.push((el.getAttribute('class')||el.tagName)+(el.textContent||'').slice(0,8)+' past the margin');" +
    "if(!(el instanceof SVGElement)&&el.scrollWidth>el.clientWidth+1&&el.clientWidth)bad.push(el.tagName+'.'+el.className+' too wide');});" +
    "var sq=[].slice.call(pg.querySelectorAll('rect.sqr')).map(function(x){var b=x.getBoundingClientRect();return [b.left,b.top,b.width,b.height];});" +
    "var nums=[].slice.call(pg.querySelectorAll('text.num')).map(function(t,i){var b=t.getBoundingClientRect(),s=sq[i];return {n:+t.textContent,inside:!!s&&b.left>=s[0]&&b.right<=s[0]+s[2]&&b.top>=s[1]&&b.bottom<=s[1]+s[3]};});" +
    "var last=pg.lastElementChild.getBoundingClientRect();" +
    "out.push({w:r.width,h:r.height,bad:bad.slice(0,6),sq:sq.length,sqSize:sq.length?[Math.min.apply(null,sq.map(function(s){return s[2]})),Math.max.apply(null,sq.map(function(s){return s[2]}))]:[],nums:nums,room:Math.round(B-last.bottom)});});" +
    "var o=document.createElement('pre');o.id='R';o.textContent='RESULT'+JSON.stringify(out)+'ENDRESULT';document.body.appendChild(o);});</script>";
  for (const name of ["Sam", "Maximilianalexander Jonathanson", ""]) {
    const f = path.join(dir, "rb" + name.length + ".html");
    fs.writeFileSync(f, ctx.raceBoardHtml(name).replace("</body>", MEASURE + "</body>"));
    const dom = run(["--window-size=816,1056", "--virtual-time-budget=10000", "--dump-dom", "file://" + f]);
    const m = /<pre id="R">RESULT([\s\S]*?)ENDRESULT<\/pre>/.exec(dom);
    if (!m) { console.log("  page fit — SKIPPED: Chrome gave no result"); return done(); }
    const res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"'));
    const lbl = name ? name.length + "-letter name" : "no name";
    ok(lbl + ": two 8.5×11in sheets (" + res.map(r => r.w + "×" + r.h).join(", ") + " px), nothing past the half-inch margins (" + res.map(r => r.room).join(" / ") + " px to spare)",
      res.length === 2 && res.every(r => r.w === 816 && r.h === 1056 && !r.bad.length && r.room >= 0), res.map(r => r.bad));
    const b = res[0];
    ok(lbl + ": the board's 100 squares are all inside the printable area, all the same size (" + (b.sqSize[0] / 96).toFixed(2) + "in), each numeral inside its square, 1–100 in path order",
      b.sq === 100 && b.sqSize[1] - b.sqSize[0] < 0.01 && b.nums.length === 100 && b.nums.every((x, i) => x.n === i + 1 && x.inside));
  }
  // printed: exactly two Letter pages
  const pf = path.join(dir, "print.html"), pdf = path.join(dir, "print.pdf");
  fs.writeFileSync(pf, ctx.raceBoardHtml("Sam"));
  run(["--no-pdf-header-footer", "--print-to-pdf=" + pdf, "file://" + pf]);
  if (fs.existsSync(pdf)) {
    const buf = fs.readFileSync(pdf).toString("latin1");
    const pagesN = (buf.match(/\/Type\s*\/Page(?![s\w])/g) || []).length, box = /\/MediaBox\s*\[\s*0\s+0\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*\]/.exec(buf);
    ok("printed to PDF: exactly 2 pages, US Letter (" + (box ? box[1] + "×" + box[2] + " pt" : "?") + ")", pagesN === 2 && box && Math.round(+box[1]) === 612 && Math.round(+box[2]) === 792, pagesN);
  } else console.log("  print to PDF — SKIPPED (Chrome made no PDF)");
  if (process.argv.includes("--png")) {
    const out = path.resolve(process.argv[process.argv.indexOf("--png") + 1] || ".");
    const full = ctx.raceBoardHtml("Sam"), grey = "<style>html{filter:grayscale(1)}</style></head>";
    const one = [["race-board.png", full.replace(/<div class="page sheet-howto">[\s\S]*<\/div><\/body>/, "</body>")], ["race-board-howto.png", full.replace(/<div class="page sheet-board">[\s\S]*?<\/svg>[\s\S]*?<\/div><\/div>/, "")]];
    for (const [png, html] of one) { const f = path.join(dir, png + ".html"); fs.writeFileSync(f, html.replace("</head>", grey)); run(["--hide-scrollbars", "--force-device-scale-factor=1.5", "--window-size=816,1056", "--screenshot=" + path.join(out, png), "file://" + f]); console.log("    saved " + path.join(out, png) + " (greyscale)"); }
  }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  done();
})().catch(e => { ok("test ran", false, String(e && e.stack || e)); done(); });
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }
