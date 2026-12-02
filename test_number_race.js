// 🏁 NRACE — "Number Race", the race board as an on-screen game (her words 2026-12-01: "a game that can be 1 player versus the computer
// or 2 players where i could play with them in addition to the printed one"; PLAN_number_sense_2026-11-25.md §6b row 11). Runs the WHOLE
// app (index.html's main script + games.js) in the demo-week sandbox, twice: this tree, and the baseline = this tree minus the feature (the
// NRACE block cut out of games.js, its marker and three hook lines out of index.html). Made-up kids only.
// Checks: the wiring (block, marker, hooks) and that nothing of it is left in the baseline; every other game's list and the 🎮 grid are the
// baseline's (the grid gains one column, nothing else); the board (each number once, in order, the next square always next door); the
// length offered and its pick; a counter moves only by its own player's taps and only to the next square; the turn ends after the spin's
// count; nothing marks the landing square; the computer moves one square at a time and plays fair over many seeded games; full 1-player
// and 2-player games reach a winner; the one gameLog entry; nothing written on load; Mom's on/off per kid; a parked race waits.
//   run: node test_number_race.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");

// ── the wiring ──
console.log("── wiring ──");
const HOOKS = [   // index.html lines the feature adds (each a whole line, inserted; the baseline is the page without them)
  "// ⇢ games.js: NRACE",
  "  {key:\"race\",   emoji:\"\\u{1F3C1}\", label:\"Number Race\", view:\"race\",                 available:k=>typeof raceAvail===\"function\"&&raceAvail(k), render:c=>buildRaceHtml(c),\n     park:()=>racePark(), restore:v=>{ raceState=v||null; }, resume:()=>raceResume(), decks:k=>typeof raceDecks===\"function\"?raceDecks(_gamesItems(k),k):[]},   // 🏁 NRACE · 🎲 GAMEKIT: parking stops its clock · 🎮 GAMEGRID: its numbers decks",
  "  race:()=>raceState,   // 🏁 NRACE",
  "  if(key===\"race\") return st.gameLogged===true;   // 🏁 NRACE: a finished race is played (it judges no card)",
];
const bA = GJS.indexOf("// NRACE_START"), bB = GJS.indexOf("// NRACE_END\n"), BLOCK = GJS.slice(bA, bB + "// NRACE_END\n".length);
ok("one NRACE block in games.js, between BEAT_END and TRUENOT_START (its marker between theirs; JPJUDGE → GAMEJUDGE → GAMELIKE → JIGSAW stay as pinned)",
  bA > 0 && GJS.split("// NRACE_START").length === 2 && GJS.indexOf("// BEAT_END\n// NRACE_START") > 0 && GJS.indexOf("// NRACE_END\n// TRUENOT_START") > 0 && IDX.indexOf("// ⇢ games.js: BEAT\n// ⇢ games.js: NRACE\n// ⇢ games.js: TRUENOT\n") > 0);
{ const L = BLOCK.split("\n"); let n = 0; while (n < L.length && /^\/\//.test(L[n])) n++; ok("the block's header is " + n + " lines (6 or fewer; the rest is in NOTES_notebook_hub_blocks.md § NRACE)", n >= 1 && n <= 6); }
ok("every hook line is in index.html exactly once (" + HOOKS.length + ")", HOOKS.every(h => IDX.split(h + "\n").length === 2), HOOKS.filter(h => IDX.split(h + "\n").length !== 2).map(h => h.slice(0, 50)));
const stripI = s => { HOOKS.forEach(h => { s = s.replace(h + "\n", ""); }); return s; }, stripG = s => s.replace(BLOCK, "");
const BI = stripI(IDX), BG = stripG(GJS);
ok("the baseline names nothing of the feature (no NRACE, raceState, buildRaceHtml, key \"race\")", !/NRACE|raceState|buildRaceHtml|raceAvail|key:"race"/.test(BI + BG));
ok("the hooks are pure additions: the baseline is the page with exactly " + HOOKS.length + " insertions (" + HOOKS.reduce((a, h) => a + h.split("\n").length, 0) + " lines)",
  IDX.split("\n").length - BI.split("\n").length === HOOKS.reduce((a, h) => a + h.split("\n").length, 0) && GJS.length - BG.length === BLOCK.length);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block or the hooks", !NAMES.test(BLOCK) && HOOKS.every(h => !NAMES.test(h)));
ok("no Firebase write of its own in the block or the hooks (its one save is GAMELOG's gameLogRound)", !/\bdb\b|firebase|\.ref\(|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS\.setItem/.test(BLOCK + HOOKS.join("\n")) && /gameLogRound\(st,e\)/.test(BLOCK));
ok("no setInterval in the block (the race clock is one setTimeout at a time)", !/setInterval/.test(BLOCK));
ok("no 🔀", BLOCK.indexOf("\u{1F500}") < 0 && HOOKS.every(h => h.indexOf("\u{1F500}") < 0));
{ const code = BLOCK.replace(/\/\/[^\n]*/g, ""); ok("nothing the app says or shows uses he / she / him / his / her", !/\b(he|she|him|his|her|hers)\b/i.test(code), (code.match(/[^'"]{0,30}\b(he|she|him|his|her)\b[^'"]{0,30}/i) || [])[0]); }
ok("taps only: no drag code, no .ha-nosel (test_no_select_drag's list is untouched)", !/pointerdown|pointermove|touchmove|ha-nosel|haDrag/.test(BLOCK));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nrace-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
async function boot(indexPath, gamesSrc, tree) {
  const clock = S.makeClock(Date.parse("2026-11-30T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb(tree || {}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(gamesSrc, dev.ctx);
  await sched.run(clock.now + 60000);   // the app's own boot work settles first
  vm.runInContext("__said=[]; mastSpeak=function(t){ __said.push(String(t)); };", dev.ctx);
  return { dev, db, sched, clock };
}
const nums = (deck, from, to, extra) => { const o = []; for (let n = from; n <= to; n++) o.push(Object.assign({ id: deck.slice(0, 2) + n, subject: deck, prompt: String(n), status: "active", tier: "weekly" }, extra || {})); return o; };
const LETTERS = "ABCDEFGH".split("").map(p => ({ id: "L" + p, subject: "Letters", prompt: p, status: "active", tier: "weekly" }));
const KIDS = {
  sam: () => nums("Numbers", 1, 14).concat(JSON.parse(JSON.stringify(LETTERS))),   // highest 14 → to 20
  kai: () => nums("Numbers", 1, 20),                                                // 20 → to 20
  ivy: () => nums("Numbers", 1, 21),                                                // 21 → to 50
  max: () => nums("Numbers", 1, 42).concat([{ id: "r1", subject: "Numbers", prompt: "43", status: "retired" }]),   // a retired card was met: 43 → to 50
  zoe: () => nums("Numbers", 1, 51),                                                // 51 → to 100
  ada: () => nums("Count", 0, 100),                                                 // any deck name, found by its cards: 100 → to 100
  bo: () => nums("Numbers", 1, 12).concat(nums("Numbers", 13, 30, { status: "parked" })),   // parked cards are not met: 12 → to 20
  eli: () => JSON.parse(JSON.stringify(LETTERS)),                                   // no numbers deck → no race
  fay: () => ["6×3", "6×4", "6×5", "7×7", "8×2"].map((p, i) => ({ id: "f" + i, subject: "Math Facts", prompt: p, answer: "1" + i, status: "active" })),   // facts are not numerals
  gus: () => nums("Numbers", 1, 5, { status: "parked" }).concat([{ id: "g6", subject: "Numbers", prompt: "6", status: "retired" }]),   // nothing in play → no race
};
// the made-up kids' cards live in the fake database (the app's own listener loads them — and reloads them after every save)
const TREE = () => { const m = {}; for (const k in KIDS) { m[k] = KIDS[k](); m[k + "_settings"] = { gate_tier: "weekly" }; } return { mastery: m }; };
function setup(W) { const md = W.dev.get("masteryData"); for (const k in KIDS) if (!Array.isArray(md[k]) || md[k].length !== KIDS[k]().length) throw new Error("setup: " + k + " not loaded"); }
function cells(html) {   // the grid page → {head:[th…], rows:[[td…]…], rest:[text outside the table cells]}
  const t = html.indexOf("<table"), e = html.indexOf("</table>"); if (t < 0) return { head: [], rows: [], rest: html };
  const tb = html.slice(t, e), head = (tb.slice(0, tb.indexOf("</thead>")).match(/<th[\s\S]*?<\/th>/g) || []);
  const rows = (tb.slice(tb.indexOf("<tbody>")).match(/<tr>[\s\S]*?<\/tr>/g) || []).map(r => r.match(/<td[\s\S]*?<\/td>/g) || []);
  return { head, rows, rest: html.slice(0, t) + html.slice(e) };
}
function look(W, kid) {
  W.dev.set("masteryKid", kid);
  const GL = W.dev.get("GAMES_LIST"), can = W.dev.fn("gameDeckCan"), o = { offered: W.dev.fn("gamesFor")(kid).map(g => g.key), grid: {}, html: "" };
  GL.forEach(g => { o.grid[g.key] = can(kid, g).join(","); });
  W.dev.momOn(); o.html = W.dev.fn("gameDecksHtml")(kid);
  return o;
}
const said = W => W.dev.get("__said");
const st = W => W.dev.get("raceState");
const boardOf = h => h.slice(h.indexOf('<div class="nr-bw"'));
const seed = (W, s) => W.dev.run("_raceRandom=(()=>{ let x=" + s + "; return ()=>{ x=(x*9301+49297)%233280; return x/233280; }; })()");

(async () => {
  const NEW = await boot(path.join(__dirname, "index.html"), GJS, TREE()), BASE = await boot(path.join(dir, "index.html"), BG, TREE());
  setup(NEW); setup(BASE);

  console.log("\n── nothing written on load ──");
  { const a = NEW.db.log.length, b = BASE.db.log.length;
    const L = {}, B = {}; for (const k in KIDS) { L[k] = look(NEW, k); B[k] = look(BASE, k); }
    NEW.dev.set("masteryKid", "sam"); NEW.dev.fn("gamesPick")("race"); const h = NEW.dev.fn("buildRaceHtml")("#2563eb");
    await NEW.sched.run(NEW.clock.now + 30000); await BASE.sched.run(BASE.clock.now + 30000);
    const w = W => W.db.log.slice(W === NEW ? a : b).map(x => x.op + " " + x.path).join("\n");
    ok("booting, listing every kid's games, the grid and the race's start screen write nothing the baseline doesn't (" + (NEW.db.log.length - a) + " writes, baseline " + (BASE.db.log.length - b) + ")",
      w(NEW) === w(BASE) && !NEW.db.log.slice(a).some(x => /gameLog|gameDecks|race/i.test(x.path)), NEW.db.log.slice(a).map(x => x.path));
    ok("the start screen shows and says nothing on its own", /Number Race/.test(h) && said(NEW).length === 0);

    console.log("\n── every other game and the grid: the baseline's ──");
    ok("every kid's game list = the baseline's, plus 🏁 Number Race for a kid with a numbers deck (none for the rest)",
      Object.keys(KIDS).every(k => L[k].offered.filter(g => g !== "race").join() === B[k].offered.join()) &&
      ["sam", "kai", "ivy", "max", "zoe", "ada", "bo"].every(k => L[k].offered.indexOf("race") >= 0) && ["eli", "fay", "gus"].every(k => L[k].offered.indexOf("race") < 0),
      Object.keys(KIDS).map(k => k + ":" + L[k].offered.join(",")));
    ok("every other game's own decks (the grid's preload) = the baseline's, for every kid",
      Object.keys(KIDS).every(k => Object.keys(B[k].grid).every(g => L[k].grid[g] === B[k].grid[g]) && Object.keys(L[k].grid).filter(g => !(g in B[k].grid)).join() === "race"));
    ok("the race reads only numeral decks: Numbers (sam), Count (ada — found by its cards), none for Letters / Math Facts / a deck with nothing in play",
      L.sam.grid.race === "Numbers" && L.ada.grid.race === "Count" && L.eli.grid.race === "" && L.fay.grid.race === "" && L.gus.grid.race === "");
    const gridSame = k => { const n = cells(L[k].html), b = cells(B[k].html), i = n.head.findIndex(x => /Number Race/.test(x));
      if (i < 1 || n.head.length !== b.head.length + 1) return false;
      const head = n.head.filter((_, j) => j !== i), rows = n.rows.map(r => r.filter((_, j) => j !== i));
      return n.rest === b.rest && JSON.stringify(head) === JSON.stringify(b.head) && JSON.stringify(rows) === JSON.stringify(b.rows); };
    ok("Mom's 🎮 grid for every kid = the baseline's plus ONE column (🏁 Number Race); every other cell byte for byte the same", Object.keys(KIDS).filter(k => cells(B[k].html).head.length).every(gridSame),
      Object.keys(KIDS).filter(k => cells(B[k].html).head.length && !gridSame(k)));
    { const n = cells(L.sam.html), i = n.head.findIndex(x => /Number Race/.test(x)), deck = r => (r[0].match(/>([^<]+)<\/td>$/) || [])[1];
      const nr = n.rows.find(r => deck(r) === "Numbers"), lr = n.rows.find(r => deck(r) === "Letters");
      ok("…its cell is a ✓ switch on the Numbers row and \"–\" on the Letters row", !!nr && /aria-label="Number Race · Numbers on"/.test(nr[i]) && !!lr && /\u2013/.test(lr[i]), [nr && nr[i], lr && lr[i]]); }
  }

  console.log("\n── the board ──");
  { const rb = NEW.dev.fn("raceBoard");
    [20, 50, 100].forEach(to => { const B = rb(to);
      const once = B.length === to && B.every((s, i) => s.n === i + 1);
      const next = B.every((s, i) => i === 0 || Math.abs(s.row - B[i - 1].row) + Math.abs(s.col - B[i - 1].col) === 1);
      const turns = B.every((s, i) => i === 0 || (s.row !== B[i - 1].row) === (B[i - 1].n % 10 === 0));
      const tens = B.filter(s => s.ten).every(s => s.n % 10 === 0 && (s.col === 0 || s.col === 9)) && B.filter(s => s.ten).length === to / 10;
      ok("to " + to + ": each number 1–" + to + " once, in order; the next number is always the very next square (one step); the path turns only after a tens square, which sits at a row's end",
        once && next && turns && tens && B[to - 1].last && B.filter(s => s.last).length === 1); });
    ok("a counter's distance from START is its number (1 sits right after START; square n is n steps along)", rb(100).every((s, i, B) => i === 0 ? s.row === 0 && s.col === 0 : true));
    NEW.dev.set("masteryKid", "zoe"); NEW.dev.fn("raceStart")("cpu");
    const h = NEW.dev.fn("raceBoardHtml")(st(NEW), "#2563eb"), labels = [...h.matchAll(/class="nr-sq[^"]*"[^>]*aria-label="(\d+)"/g)].map(m => +m[1]);
    ok("drawn to 100: 100 squares, each number once in order, START drawn once, 9 walls each with its ▼ link over the turn, 🏁 on 100 only",
      labels.length === 100 && labels.every((n, i) => n === i + 1) && (h.match(/class="nr-start/g) || []).length === 1 && (h.match(/class="nr-wall"/g) || []).length === 9 &&
      (h.match(/class="nr-link"/g) || []).length === 9 && (h.match(/\u{1F3C1}/gu) || []).length === 1 && /aria-label="100"><span class="nr-n">100<\/span><span class="nr-flag">/.test(h));
    ok("the tens stand out (10, 20 … 100 carry nr-ten), nothing else does", [...h.matchAll(/class="nr-sq([^"]*)"[^>]*aria-label="(\d+)"/g)].every(m => /nr-ten/.test(m[1]) === (+m[2] % 10 === 0)));
    ok("both counters start on START", /class="nr-start[^"]*"[\s\S]*?nr-tok[\s\S]*?nr-tok[\s\S]*?<\/button>/.test(h) && st(NEW).pl.every(p => p.pos === 0));
    NEW.dev.fn("raceDone")();
  }

  console.log("\n── the length: offered from the kid's own numbers, then theirs to pick ──");
  { const want = { sam: 20, kai: 20, ivy: 50, max: 50, zoe: 100, ada: 100, bo: 20 }, got = {};
    for (const k in want) { NEW.dev.set("masteryKid", k); got[k] = NEW.dev.fn("raceToFor")(NEW.dev.fn("_raceItems")(k), k); }
    ok("highest numeral met → rounded up to 20 / 50 / 100 (14→20 · 20→20 · 21→50 · 43 retired→50 · 51→100 · 100→100 · parked 13–30 don't count→20)", JSON.stringify(got) === JSON.stringify(want), got);
    ok("no numbers at all → to 20", NEW.dev.fn("raceToFor")([], "eli") === 20);
    NEW.dev.set("masteryKid", "ivy"); let h = NEW.dev.fn("buildRaceHtml")("#2563eb");
    ok("the start screen: three length buttons, 50 pre-picked (✓) for a kid whose highest is 21", (h.match(/class="nr-opt"/g) || []).length === 3 && /aria-pressed="true" aria-label="To 50"/.test(h) && (h.match(/aria-pressed="true"/g) || []).length === 1);
    ok("two big picture buttons — ⭐ vs 🤖 and ⭐ vs ❤️ — and a 🔊", /onclick="raceStart\('cpu'\)"[\s\S]*?\u2B50[\s\S]*?\u{1F916}/u.test(h) && /onclick="raceStart\('two'\)"[\s\S]*?\u2B50[\s\S]*?\u2764/u.test(h) && /raceHear\(\)/.test(h));
    NEW.dev.fn("racePick")(100); h = NEW.dev.fn("buildRaceHtml")("#2563eb");
    ok("a player picks another (100): it shows picked and is said (\"Race to 100\")", /aria-pressed="true" aria-label="To 100"/.test(h) && said(NEW).slice(-1)[0] === "Race to 100");
    NEW.dev.fn("raceStart")("two"); ok("…and the race is that long", st(NEW).to === 100 && st(NEW).mode === "two");
    NEW.dev.fn("raceDone")(); h = NEW.dev.fn("buildRaceHtml")("#2563eb");
    ok("Done → the start screen again, keeping the pick on this device", /aria-pressed="true" aria-label="To 100"/.test(h) && st(NEW) === null);
  }

  console.log("\n── a turn: the player's own taps, one square each, only the next square ──");
  { const W = NEW; W.dev.set("masteryKid", "sam"); W.dev.fn("gamesPick")("race"); seed(W, 11);
    W.dev.run("raceSetup.sam={to:20}"); W.dev.fn("raceStart")("cpu"); W.dev.get("__said").length = 0;
    const s = () => st(W), P = i => s().pl[i].pos;
    W.dev.fn("raceSquareTap")(1);
    ok("before the spin, a tap on square 1 moves nothing — the square wobbles, the spinner nudges, \"Start\" is said", P(0) === 0 && s().wob && s().wob.n === 1 && s().nudge === true && said(W).slice(-1)[0] === "Start");
    const before = boardOf(W.dev.fn("buildRaceHtml")("#2563eb"));
    W.dev.fn("raceSpinTap")();
    ok("the spinner spins (the same tap again does nothing)", s().spinning === true && (W.dev.fn("raceSpinTap")(), s().spinning === true) && s().spin === null);
    const spinning = boardOf(W.dev.fn("buildRaceHtml")("#2563eb"));
    await W.sched.run(W.clock.now + 950);
    const sp = s().spin, landed = W.dev.fn("buildRaceHtml")("#2563eb");
    ok("it lands on 1 or 2, shown as the numeral AND as dots", (sp === 1 || sp === 2) && s().left === sp && new RegExp('class="nr-got" aria-label="' + sp + '">' + sp + "<span>(<span class=\"nr-dot\"[^>]*></span>){" + sp + "}</span>").test(landed));
    // nothing shows the landing square early: the board is the same markup before the spin, while spinning and after it lands
    ok("nothing marks the landing square: the board's markup after the spin = before it (no square lit, no path, no count)", boardOf(landed) === before.replace(/ nr-wob/, "") && spinning === before);
    { const t = JSON.parse(JSON.stringify(s())); const cls = [...boardOf(landed).matchAll(/class="(nr-sq[^"]*)"/g)].map(m => m[1]);
      ok("…every square's classes are only nr-sq / nr-ten / nr-last / nr-band", cls.every(c => /^nr-sq( nr-ten)?( nr-last)?( nr-band)?$/.test(c)) && t.spin === sp); }
    ok("the first time, the app says what to do (\"Tap the next square, and say its number!\")", said(W).slice(-1)[0] === "Tap the next square, and say its number!");
    W.dev.fn("raceSquareTap")(3);
    ok("a tap two squares on: nothing moves, a wobble, \"Start\" again", P(0) === 0 && s().wob.n === 3 && said(W).slice(-1)[0] === "Start");
    W.dev.fn("raceSquareTap")(0);
    ok("a tap on START: the same gentle wobble", P(0) === 0 && s().wob.n === 0);
    W.dev.fn("raceSquareTap")(1);
    ok("a tap on the next square (1): the counter moves there, \"1\" is said and shown big", P(0) === 1 && said(W).slice(-1)[0] === "1" && /class="nr-flash"[^>]*>1<\/div>/.test(W.dev.fn("buildRaceHtml")("#2563eb")) && s().left === sp - 1);
    if (sp === 2) {
      W.dev.fn("raceSquareTap")(1); ok("(spin 2) a tap on the square it is on: no move, a wobble, \"1\" again", P(0) === 1 && said(W).slice(-1)[0] === "1" && s().wob.n === 1);
      W.dev.fn("raceSquareTap")(2); ok("(spin 2) the next square (2): moves, \"2\"", P(0) === 2 && said(W).slice(-1)[0] === "2");
    }
    ok("the turn ends by itself after the spin's count (" + sp + "): no squares left, the turn passing", s().left === 0 && s().wait === "next" && P(0) === sp);
    const n0 = said(W).length; W.dev.fn("raceSquareTap")(sp + 1);
    ok("…another tap now moves nothing and says nothing", P(0) === sp && said(W).length === n0);
    ok("the computer's counter never moved on the kid's taps", P(1) === 0);
  }

  console.log("\n── the computer's turn: its own spin, one square at a time, calm ──");
  { const W = NEW, s = () => st(W), P = i => s().pl[i].pos;
    const trace = []; let lastPos = P(1), lastAt = W.clock.now, cpuSpin = null, mark = said(W).length;
    for (let i = 0; i < 20 && s().turn === 0; i++) await W.sched.run(W.clock.now + 100);
    for (let i = 0; i < 80 && s().turn === 1; i++) {
      await W.sched.run(W.clock.now + 100);
      if (s().turn === 1 && s().spin != null && cpuSpin == null) cpuSpin = s().spin;
      if (P(1) !== lastPos) { trace.push({ d: P(1) - lastPos, gap: W.clock.now - lastAt }); lastPos = P(1); lastAt = W.clock.now; }
      if (s().turn === 1) { W.dev.fn("raceSquareTap")(P(1) + 1); W.dev.fn("raceSpinTap")(); }   // taps during its turn do nothing
    }
    ok("it spun the same 1-or-2 spinner and moved exactly that many squares, one square per step", (cpuSpin === 1 || cpuSpin === 2) && trace.length === cpuSpin && trace.every(t => t.d === 1) && P(1) === cpuSpin, { cpuSpin, trace });
    ok("…a calm pace: at least 1 s between its squares", trace.slice(1).every(t => t.gap >= 1000), trace);
    ok("…each of its squares was said (" + said(W).slice(mark).join(", ") + ")", JSON.stringify(said(W).slice(mark).filter(x => /^\d+$/.test(x))) === JSON.stringify(Array.from({ length: cpuSpin }, (_, i) => String(i + 1))));
    ok("…taps on the board or the spinner during its turn changed nothing; then it is the kid's turn again", s().turn === 0 && s().spin === null && P(0) <= 2);
    W.dev.fn("raceDone")();
  }

  console.log("\n── whole games ──");
  async function play(W, kid, mode, to, sd, opt) {
    opt = opt || {}; W.dev.set("masteryKid", kid); W.dev.fn("gamesPick")("race"); seed(W, sd);
    W.dev.run("raceSetup." + kid + "={to:" + to + "}"); W.dev.fn("raceStart")(mode);
    const s = () => st(W), spins = { kid: [], cpu: [], p2: [] }, moves = { kid: 0, cpu: 0, p2: 0 }; let guard = 0, last = null, bad = 0;
    const w0 = W.db.log.length;
    while (s().phase === "play" && guard++ < 6000) {
      const t = s(), p = t.pl[t.turn];
      if (t.spin != null && last !== t.fk + "|" + t.turn + "|" + t.spin && t.left === t.spin) { spins[p.who].push(t.spin); last = t.fk + "|" + t.turn + "|" + t.spin; }
      const before = t.pl.map(x => x.pos);
      if (p.who !== "cpu" && !t.wait && !t.spinning) {
        if (t.spin == null) W.dev.fn("raceSpinTap")();
        else { if (opt.miss) W.dev.fn("raceSquareTap")(p.pos + 2); W.dev.fn("raceSquareTap")(p.pos + 1); }
      } else await W.sched.run(W.clock.now + 200);
      const after = s().pl.map(x => x.pos);
      after.forEach((v, i) => { const d = v - before[i]; if (d < 0 || d > 1 || (d === 1 && i !== s().turn && s().phase === "play" && s().wait !== "next")) bad++; if (d === 1) moves[s().pl[i].who]++; });
    }
    return { st: s(), spins, moves, bad, writes: W.db.log.slice(w0) };
  }
  const day = NEW.dev.fn("gameLogDay")();
  { const r = await play(NEW, "kai", "cpu", 20, 5, { miss: true });
    const won = r.st.won, e = r.st.pl[won].who;
    ok("a full 1-player race to 20 reaches a winner (" + e + ") on the last square; nobody ever moved more than one square at a time", r.st.phase === "done" && r.st.pl[won].pos === 20 && r.bad === 0 && r.st.pl[1 - won].pos < 20, r);
    ok("each player's moves add up to their spins (the last turn may stop at the finish)", ["kid", "cpu"].every(w => { const sum = r.spins[w].reduce((a, b) => a + b, 0); return r.moves[w] <= sum && r.moves[w] >= sum - 1; }), { spins: r.spins, moves: r.moves });
    ok("ONE write: a push to mastery/gameLog/kai/" + day, r.writes.length === 1 && r.writes[0].op === "push" && r.writes[0].path === "mastery/gameLog/kai/" + day, r.writes.map(x => x.op + " " + x.path));
    const G = NEW.db.get("mastery/gameLog/kai/" + day), E = G && G[Object.keys(G)[0]];
    ok("the entry: who (the kid's own log), which way, the length, who won, the time — no card items, why \"free\"",
      E && E.game === "race" && E.mode === "cpu" && E.to === 20 && E.won === e && E.deck === "Numbers" && E.why === "free" && typeof E.secs === "number" && E.secs > 0 && !E.items && Object.keys(E).sort().join() === "at,deck,game,mode,secs,to,why,won", E);
    const h = NEW.dev.fn("gamesBodyHtml")("#2563eb"), L = NEW.dev.fn("raceWinLine")(r.st);
    ok("the finish names the winner and the other's good race — no \"lost\", no \"beat\"", /got to 20 first/.test(L[0]) && /got all the way to \d+\. Good race!/.test(L[1]) && !/lost|lose|beat|loser/i.test(L.join(" ") + h.slice(h.indexOf("nr-burst"))) && h.indexOf(L[0]) > 0);
    ok("…with \"Play again\" and \"Done\", and the 👍👎 \"Did you like it?\" line every game has", /raceAgain\(\)[^>]*>\u{1F501} Play again/u.test(h) && /raceDone\(\)[^>]*>\u2713 Done/.test(h) && /Did you like it\?/.test(h));
    await NEW.sched.run(NEW.clock.now + 1500);
    ok("…and says it (after the last number)", said(NEW).slice(-1)[0] === L.join(" "));
    NEW.dev.fn("raceAgain")(); ok("Play again: a new race, same way and length, both on START", st(NEW).phase === "play" && st(NEW).mode === "cpu" && st(NEW).to === 20 && st(NEW).pl.every(p => p.pos === 0) && st(NEW).t0 >= r.st.t0);
    NEW.dev.fn("raceDone")();
  }
  { let r = null, sd = 1; for (; sd < 60; sd++) { r = await play(NEW, "max", "two", 20, sd); if (r.st.pl[r.st.won].who === "p2") break; }
    ok("a full 2-player race (the kid and Player 2 sharing the screen) reaches a winner — Player 2 can win too (seed " + sd + ")", r.st.phase === "done" && r.st.pl[r.st.won].who === "p2" && r.bad === 0 && r.moves.cpu === 0);
    ok("…Player 2 moved only by Player 2's own taps; the log says mode \"two\", won \"p2\"", (() => { const G = NEW.db.get("mastery/gameLog/max/" + day); const E = Object.values(G).slice(-1)[0]; return E.mode === "two" && E.won === "p2"; })());
    ok("…the finish names \"Player 2\" (no name is guessed for the other player)", /^Player 2 got to 20 first!$/.test(NEW.dev.fn("raceWinLine")(r.st)[0]));
    NEW.dev.fn("raceDone")();
  }
  { const r = await play(NEW, "zoe", "cpu", 100, 3);
    ok("a full race to 100 finishes too (" + (r.moves.kid + r.moves.cpu) + " squares moved)", r.st.phase === "done" && r.st.pl[r.st.won].pos === 100 && r.bad === 0); NEW.dev.fn("raceDone")(); }
  { const W = NEW; W.dev.set("masteryKid", "sam"); W.dev.fn("gamesPick")("race"); W.dev.run("raceSetup.sam={to:20}"); W.dev.fn("raceStart")("two");
    const s = () => st(W); W.dev.fn("raceSpinTap")(); await W.sched.run(W.clock.now + 950); for (let i = 0; i < s().spin; i++) W.dev.fn("raceSquareTap")(s().pl[0].pos + 1);
    await W.sched.run(W.clock.now + 1400);
    const k0 = s().pl[0].pos; W.dev.fn("raceSpinTap")(); await W.sched.run(W.clock.now + 950);
    W.dev.fn("raceSquareTap")(k0 + 1);
    ok("2 players: on Player 2's turn a tap after the KID's counter moves nothing of the kid's (only Player 2's own next square moves)", s().turn === 1 && s().pl[0].pos === k0 && (k0 === 0 ? s().pl[1].pos === 1 : s().pl[1].pos === 0));
    W.dev.fn("raceDone")(); }

  console.log("\n── fair: the same spinner, no cheating either way ──");
  { const W = NEW, all = { kid: [], cpu: [] }, wins = { kid: 0, cpu: 0 }; let bad = 0, over = 0;
    for (let g = 1; g <= 120; g++) { const r = await play(W, "kai", "cpu", 20, 1000 + g * 7);
      all.kid.push(...r.spins.kid); all.cpu.push(...r.spins.cpu); wins[r.st.pl[r.st.won].who]++; bad += r.bad;
      ["kid", "cpu"].forEach(w => { const sum = r.spins[w].reduce((a, b) => a + b, 0); if (r.moves[w] > sum) over++; }); W.dev.fn("raceDone")(); }
    const ones = a => a.filter(x => x === 1).length / a.length;
    ok("over 120 seeded races: the computer's spins are 1 about half the time, like the kid's (" + ones(all.cpu).toFixed(2) + " vs " + ones(all.kid).toFixed(2) + ", " + all.cpu.length + " / " + all.kid.length + " spins)",
      Math.abs(ones(all.cpu) - 0.5) < 0.06 && Math.abs(ones(all.kid) - 0.5) < 0.06 && all.cpu.every(x => x === 1 || x === 2));
    ok("…nobody ever moved more than their spin, nor more than a square at a time", bad === 0 && over === 0);
    ok("…both win plenty (kid " + wins.kid + " · computer " + wins.cpu + "; the kid goes first)", wins.kid >= 40 && wins.cpu >= 30);
    ok("the computer spins raceSpin(), the very function a player's tap spins (one spinner)", /function _raceLand\(st\)\{\n  st\.spinning=false; st\.wait=null; st\.spin=raceSpin\(\);/.test(BLOCK) && (BLOCK.match(/raceSpin\(\)/g) || []).length === 2);
  }

  console.log("\n── Mom turns it on / off per kid (her 🎮 grid, the way the ABC Train is) ──");
  { const W = NEW; W.dev.momOn(); const w0 = W.db.log.length;
    W.dev.fn("gameDeckSet")("sam", "race", "Numbers", false);
    const off = W.dev.fn("gamesFor")("sam").map(g => g.key), other = W.dev.fn("gamesFor")("kai").map(g => g.key);
    ok("off for one kid: gone from that kid's games; another kid keeps it; every other game of the kid stays", off.indexOf("race") < 0 && other.indexOf("race") >= 0 && off.join() === look(BASE, "sam").offered.join());
    ok("…one targeted write: mastery/sam_settings/gameDecks/Numbers/race = false (the grid's existing path)", W.db.log.length - w0 === 1 && W.db.log[w0].op === "set" && W.db.log[w0].path === "mastery/sam_settings/gameDecks/Numbers/race" && W.db.get("mastery/sam_settings/gameDecks/Numbers/race") === false);
    W.dev.fn("gameDeckSet")("sam", "race", "Numbers", true);
    ok("back on: back in the list", W.dev.fn("gamesFor")("sam").some(g => g.key === "race"));
  }

  console.log("\n── a race waits while parked or off screen ──");
  { const W = NEW; W.dev.set("masteryKid", "sam"); W.dev.fn("gamesPick")("race"); seed(W, 21); W.dev.run("raceSetup.sam={to:50}"); W.dev.fn("raceStart")("cpu");
    const s = () => W.dev.get("raceState"); W.dev.fn("raceSpinTap")(); await W.sched.run(W.clock.now + 950);
    for (let i = 0, n = s().spin; i < n; i++) W.dev.fn("raceSquareTap")(s().pl[0].pos + 1);
    await W.sched.run(W.clock.now + 1400 + 950 + 200);   // the computer has spun
    const race = s(), c0 = race.pl[1].pos, n0 = said(W).length;
    W.dev.fn("gameKidSwitch")("kai");
    ok("switching kids parks the race: the other kid has none", W.dev.get("raceState") === null || W.dev.get("raceState").kid !== "sam");
    await W.sched.run(W.clock.now + 10000);
    ok("…and the parked race does not move or talk", race.pl[1].pos === c0 && said(W).length === n0);
    W.dev.fn("gameKidSwitch")("sam"); W.dev.set("masteryKid", "sam");
    ok("back: the same race", s() === race);
    await W.sched.run(W.clock.now + 2600);
    ok("…and the computer carries on, one square at a time", race.pl[1].pos > c0 && race.pl[1].pos <= c0 + 2);
    await W.sched.run(W.clock.now + 4000);
    W.dev.fn("raceSpinTap")(); await W.sched.run(W.clock.now + 950); W.dev.fn("raceSquareTap")(race.pl[0].pos + 1);
    if (race.left > 0) W.dev.fn("raceSquareTap")(race.pl[0].pos + 1);
    await W.sched.run(W.clock.now + 1400 + 400);   // the computer's turn has begun
    W.dev.set("mastView", "drill");                  // leaves the Games section
    const c1 = race.pl[1].pos, n1 = said(W).length; await W.sched.run(W.clock.now + 10000);
    ok("off screen (another tab): the computer waits, silent", race.pl[1].pos === c1 && said(W).length === n1);
    W.dev.fn("gamesPick")("race"); W.dev.fn("buildRaceHtml")("#2563eb"); await W.sched.run(W.clock.now + 4000);
    ok("…back on screen it carries on", race.pl[1].pos > c1 || race.turn === 0);
    W.dev.fn("raceDone")();
  }

  console.log("\n── the baseline world never shows it ──");
  ok("no kid has 🏁 Number Race without the feature", Object.keys(KIDS).every(k => look(BASE, k).offered.indexOf("race") < 0));
  ok("no timer errors in either world", NEW.sched.errors.length === 0 && BASE.sched.errors.length === 0, NEW.sched.errors.slice(0, 2));
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
