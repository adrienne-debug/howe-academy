/*
 * WSMULTICOMMA — a worksheet "check all that apply" option whose own words hold commas ("Crayons, markers, paper").
 * A family mom's answer 2026-12-03: "I have all of this stuff but it won't let me select them all".
 * The answer is still ONE string joined by ", " in option order; it is now read against the question's own options.
 *
 * Control = THIS tree's index.html with the WSMULTICOMMA lines undone (literal before/after pairs, each found exactly once).
 * The real worksheet block (WORKSHEETS_START…END) runs in a vm with a tiny fake DOM; taps go through wsPick, the boxes are read
 * back from what wsRender drew.
 *   run:  node test_ws_multi_comma.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const FIX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } };
const count = (s, t) => s.split(t).length - 1;

// ── the control: undo the fix ───────────────────────────────────────────────
const a0 = FIX.indexOf("// WSMULTICOMMA_START"), b0 = FIX.indexOf("// WSMULTICOMMA_END");
ok("WSMULTICOMMA block present once", a0 > 0 && b0 > a0 && count(FIX, "// WSMULTICOMMA_START") === 1 && count(FIX, "// WSMULTICOMMA_END") === 1);
const PAIRS = [
  [FIX.slice(a0, FIX.indexOf("\n", b0) + 1), 'function wsMultiList(pick){ return String(pick||"").split(", ").filter(Boolean); }\n'],
  ['function wsMultiToggle(opts,pick,o){ const cur=wsMultiList(pick,opts), has=cur.indexOf(o)>=0;   // WSMULTICOMMA: read against the options\n',
   'function wsMultiToggle(opts,pick,o){ const cur=wsMultiList(pick), has=cur.indexOf(o)>=0;\n'],
  ["      const on=wsIsMulti(q)?wsMultiList(a.pick,opts).indexOf(o)>=0:a.pick===o;   // WSMULTICOMMA: read against this question's options\n",
   "      const on=wsIsMulti(q)?wsMultiList(a.pick).indexOf(o)>=0:a.pick===o;\n"],
];
let CTL = FIX;
PAIRS.forEach(([after, before], i) => { ok("pair " + (i + 1) + ": the fixed text is found exactly once", count(CTL, after) === 1, count(CTL, after)); CTL = CTL.replace(after, () => before); });
ok("control has no WSMULTICOMMA left", !/WSMULTICOMMA/.test(CTL));
ok("the fix touches nothing else: every other line is the same", FIX.split("\n").length - CTL.split("\n").length === PAIRS[0][0].split("\n").length - 2);

// ── run the real worksheet block ────────────────────────────────────────────
function mkEnv(src) {
  const a = src.indexOf("// ── WORKSHEETS_START"), b = src.indexOf("// ── WORKSHEETS_END");
  if (a < 0 || b < a) throw new Error("worksheet block not found");
  const escLine = src.match(/function esc\(s\)\{[^\n]*\n/)[0];
  const els = {}, writes = [];
  const document = {
    body: { appendChild: el => { els[el.id] = el; } },
    getElementById: id => { if (els[id]) return els[id]; if (id === "ws-panel-in" && els["ws-panel"]) return (els["ws-panel-in"] = { innerHTML: "" }); return null; },
    createElement: () => { const el = { style: {}, dataset: {}, innerHTML: "", remove() { delete els[el.id]; delete els["ws-panel-in"]; } }; return el; },
  };
  const ref = p => ({ set: v => writes.push(["set", p, v]), update: v => writes.push(["update", p, v]) });
  const ctx = { document, db: { ref }, _dryRun: () => false, momHere: () => true, renderAll() {}, renderAllSoon() {}, confirm: () => true, console };
  vm.createContext(ctx);
  new vm.Script(escLine + src.slice(a, b) + "\nthis.wsDataSet=v=>{wsData=v;};this.wsDataGet=()=>wsData;").runInContext(ctx);
  return { ctx, els, writes };
}
// One worksheet, one multi question with these options; `pick` is what is already saved.
function sheet(src, options, pick, extra) {
  const E = mkEnv(src);
  const q = Object.assign({ q: "What do you have?", options, multi: true }, extra || {});
  E.ctx.wsDataSet({ w1: { title: "Supplies", createdAt: 1, status: "open", questions: [q], answers: pick == null ? {} : { 0: { pick } } } });
  E.ctx.wsOpen("w1");
  return E;
}
// Which boxes wsRender drew as ticked (the green border on each option row).
function ticked(E) {
  const h = E.els["ws-panel-in"].innerHTML, out = [];
  const re = /onclick="wsPick\('w1',0,(\d+)\)" style="[^"]*border:1\.5px solid (#[0-9a-f]+)/g; let m;
  while ((m = re.exec(h))) if (m[2] === "#16a34a") out.push(+m[1]);
  return out;
}
const saved = E => ((E.ctx.wsDataGet().w1.answers || {})[0] || {}).pick;
const tap = (E, k) => E.ctx.wsPick("w1", 0, k);
const tickedText = (E, opts) => ticked(E).map(k => opts[k]);

const SUP = ["Crayons, markers, paper", "Glue", "Scissors, tape", "Paint"];

// 1. the reported bug: a comma option ticks, stays ticked, unticks
{
  const E = sheet(FIX, SUP);
  tap(E, 0);
  ok("comma option: saved as its whole text", saved(E) === "Crayons, markers, paper", saved(E));
  ok("comma option: its box shows ticked", JSON.stringify(ticked(E)) === "[0]", ticked(E));
  tap(E, 1);
  ok("comma option stays ticked when another box is ticked", saved(E) === "Crayons, markers, paper, Glue" && JSON.stringify(ticked(E)) === "[0,1]", [saved(E), ticked(E)]);
  tap(E, 2);
  ok("two comma options + a plain one, all ticked", saved(E) === "Crayons, markers, paper, Glue, Scissors, tape" && JSON.stringify(ticked(E)) === "[0,1,2]", [saved(E), ticked(E)]);
  tap(E, 0);
  ok("untick the comma option: only it goes", saved(E) === "Glue, Scissors, tape" && JSON.stringify(ticked(E)) === "[1,2]", [saved(E), ticked(E)]);
  tap(E, 2); tap(E, 1);
  ok("untick the rest: answer cleared", saved(E) === "" && ticked(E).length === 0, [saved(E), ticked(E)]);
  ok("every write is the one targeted pick leaf", E.writes.length === 6 && E.writes.every(w => w[0] === "set" && w[1] === "worksheets/w1/answers/0/pick"), E.writes);
  // the same taps on the control show the bug
  const C = sheet(CTL, SUP); tap(C, 0); const c1 = ticked(C).length; tap(C, 1);
  ok("control: the comma option never shows ticked and is dropped by the next tick", c1 === 0 && saved(C) === "Glue", [c1, saved(C)]);
}

// 2. every order of ticking, then every order of unticking — the saved string is always in option order
function perms(a) { if (a.length < 2) return [a]; const r = []; a.forEach((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(p => r.push([x].concat(p)))); return r; }
function everyOrder(label, opts) {
  let bad = null, runs = 0;
  const all = opts.map((_, k) => k);
  perms(all).forEach(on => {
    perms(all).slice(0, 6).forEach(off => {
      if (bad) return; runs++;
      const E = sheet(FIX, opts), have = new Set();
      for (const k of on) {
        tap(E, k); have.add(k);
        const want = all.filter(x => have.has(x));
        if (JSON.stringify(ticked(E)) !== JSON.stringify(want) || saved(E) !== want.map(x => opts[x]).join(", ")) { bad = { on, k, ticked: ticked(E), saved: saved(E) }; return; }
      }
      for (const k of off) {
        tap(E, k); have.delete(k);
        const want = all.filter(x => have.has(x));
        if (JSON.stringify(ticked(E)) !== JSON.stringify(want) || saved(E) !== want.map(x => opts[x]).join(", ")) { bad = { off, k, ticked: ticked(E), saved: saved(E) }; return; }
      }
    });
  });
  ok(label + " (" + runs + " runs)", !bad, bad);
}
everyOrder("comma + plain options, every tick order then untick orders: boxes and saved string stay right", SUP);
everyOrder("an option that is the start of another ('Paper' / 'Paper, scissors')", ["Paper", "Paper, scissors", "Glue", "Paper, scissors, glue sticks"]);
everyOrder("two options that share a piece of text", ["Crayons, markers", "markers, paper", "Paper", "markers"]);
everyOrder("a long option spanning the ends of two others ('k, m' + 'n, o' vs 'm, n, o')", ["k, m", "n, o", "m, n, o", "z"]);

// 3. saved order = option order, whatever order the boxes were tapped
{
  const E = sheet(FIX, SUP); [3, 0, 2, 1].forEach(k => tap(E, k));
  ok("saved string is in option order", saved(E) === "Crayons, markers, paper, Glue, Scissors, tape, Paint", saved(E));
}

// 4. answers saved by the old code
{
  // the old code DID save "Glue, then the comma option" correctly — it just could not show it
  const E = sheet(FIX, SUP, "Crayons, markers, paper, Glue");
  ok("old answer with the comma option in it: now shows both ticked", JSON.stringify(ticked(E)) === "[0,1]", ticked(E));
  const C = sheet(CTL, SUP, "Crayons, markers, paper, Glue");
  ok("control: the same saved answer showed only Glue", JSON.stringify(ticked(C)) === "[1]", ticked(C));
  // left-over pieces (an option re-worded after she answered): kept until she next changes the question, then dropped
  const L = sheet(FIX, SUP, "Crayons, markers, paper, Glitter, Glue");
  ok("left-over piece: the options it can read are ticked", JSON.stringify(ticked(L)) === "[0,1]", ticked(L));
  ok("left-over piece: reading writes nothing (the saved string is untouched)", L.writes.length === 0 && saved(L) === "Crayons, markers, paper, Glitter, Glue");
  ok("wsMultiRead reports the left-over", JSON.stringify(L.ctx.wsMultiRead(SUP, "Crayons, markers, paper, Glitter, Glue")) === JSON.stringify({ on: ["Crayons, markers, paper", "Glue"], rest: ["Glitter"] }));
  L.ctx.wsPick("w1", 0, 3);
  ok("…her next tick drops the left-over and keeps every real option", saved(L) === "Crayons, markers, paper, Glue, Paint" && JSON.stringify(ticked(L)) === "[0,1,3]", [saved(L), ticked(L)]);
  // an old answer that lost the comma option has nothing to recover — it reads as it was saved
  const G = sheet(FIX, SUP, "Glue");
  ok("old answer that already lost the comma option: Glue only (she ticks it again)", JSON.stringify(ticked(G)) === "[1]", ticked(G));
}

// 5. single-pick questions, the note box and a write-in option are as before
{
  const opts = ["Crayons, markers, paper", "Glue", "Something else (write it in)"];
  const E = sheet(FIX, opts, null, { multi: false, q: "Which one?" });
  tap(E, 0); ok("single pick: a comma option is saved whole and shows picked", saved(E) === opts[0] && JSON.stringify(ticked(E)) === "[0]");
  tap(E, 1); ok("single pick: a new pick replaces it", saved(E) === "Glue" && JSON.stringify(ticked(E)) === "[1]");
  const fixR = slice(FIX, "wsRender"), ctlR = slice(CTL, "wsRender");
  ok("single pick: the single-pick branch of the box test is unchanged (a.pick===o)", /:a\.pick===o;/.test(fixR) && /:a\.pick===o;/.test(ctlR));
  ["wsPick", "wsSave", "wsNote", "wsSubmit", "wsIsMulti"].forEach(f => ok(f + " is byte-identical to the control", slice(FIX, f) === slice(CTL, f)));
  const W = sheet(FIX, opts);
  tap(W, 2); tap(W, 0); W.ctx.wsNote("w1", 0, "We also have glitter, felt");
  ok("write-in option ticks with a comma option; the note saves on its own leaf",
    saved(W) === "Crayons, markers, paper, Something else (write it in)" && JSON.stringify(ticked(W)) === "[0,2]" &&
    W.ctx.wsDataGet().w1.answers[0].note === "We also have glitter, felt" && W.writes.some(w => w[1] === "worksheets/w1/answers/0/note"));
}
function slice(src, name) { const i = src.indexOf("function " + name + "("); let d = 0, j = src.indexOf("{", i); for (; j < src.length; j++) { if (src[j] === "{") d++; else if (src[j] === "}") { d--; if (!d) break; } } return src.slice(i, j + 1); }

// 6. no option has a comma → byte-identical behaviour to the control
{
  const opts = ["Ava", "Ben", "Cora", "Dev", "Both"];
  let rnd = 7; const R = n => { rnd = (rnd * 1103515245 + 12345) % 2147483648; return rnd % n; };
  let same = true, firstDiff = null, steps = 0;
  const starts = [null, "", "Ava, Dev", "Dev, Ava", "Ava, Nobody, Dev", "Ava, Ava", ", Cora", "Cora, ", "Ava,Dev"];
  for (let run = 0; run < 60 && same; run++) {
    const start = starts[run % starts.length], F = sheet(FIX, opts, start), C = sheet(CTL, opts, start);
    for (let t = 0; t < 12; t++) {
      const fh = F.els["ws-panel-in"].innerHTML, ch = C.els["ws-panel-in"].innerHTML; steps++;
      if (fh !== ch || saved(F) !== saved(C) || JSON.stringify(F.writes) !== JSON.stringify(C.writes)) { same = false; firstDiff = { run, t, start, f: saved(F), c: saved(C) }; break; }
      const k = R(opts.length); tap(F, k); tap(C, k);
    }
  }
  ok("no commas in any option: every drawn panel, saved string and write identical to the control (" + steps + " steps)", same, firstDiff);
  // and the bare toggle/list, straight
  const F = mkEnv(FIX).ctx, C = mkEnv(CTL).ctx;
  ok("wsMultiList(pick) with no options still splits as before", JSON.stringify(F.wsMultiList("Ava, Dev")) === JSON.stringify(C.wsMultiList("Ava, Dev")) && F.wsMultiList(undefined).length === 0);
  let tg = true; for (let i = 0; i < 400; i++) { const p = starts[i % starts.length] || "", o = opts[i % opts.length]; if (F.wsMultiToggle(opts, p, o) !== C.wsMultiToggle(opts, p, o)) { tg = false; break; } }
  ok("wsMultiToggle with no comma options = control", tg);
}

// 7. the documented tie: a one-string answer can't tell {"Paper","scissors"} from {"Paper, scissors"} — the longest option wins
{
  const F = mkEnv(FIX).ctx;
  ok("tie: 'Paper, scissors' reads as the one longer option", JSON.stringify(F.wsMultiRead(["Paper", "scissors", "Paper, scissors"], "Paper, scissors").on) === '["Paper, scissors"]');
  ok("empty / missing answer reads as nothing", JSON.stringify(F.wsMultiRead(SUP, "")) === '{"on":[],"rest":[]}' && F.wsMultiRead(SUP, undefined).on.length === 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);
