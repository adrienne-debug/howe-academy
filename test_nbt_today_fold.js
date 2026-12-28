// 📋 NBTTODAYFOLD — on a short screen the tablet notebook opens with the Today list folded (her "Build all four", 2026-12-27, to
// the print and tablet check: on a small tablet on its side the buttons and the Today strip took 285 of 600 pixels).
// Slices the block and the real nbtTodayOpen / nbtTodayToggle out of the index.html beside this file and runs them in a vm.
//  · wiring: one block, it wraps nbtTodayOpen and changes no other line; no database call;
//  · short and narrow window, no choice on the device → folded; the 📋 button opens it and the choice is kept;
//  · a choice already on the device (open or folded) wins on every screen;
//  · wide window (list beside the page), a tall upright tablet, an unknown window size → open, as before;
//  · the fixture takes the block out cleanly.   run: node test_nbt_today_fold.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const a = src.indexOf("// NBTTODAYFOLD_START"), b = src.indexOf("// NBTTODAYFOLD_END\n");
ok("one NBTTODAYFOLD block, after the Today list's own block", a > 0 && b > a && cnt(src, "// NBTTODAYFOLD_START") === 1 && cnt(src, "// NBTTODAYFOLD_END") === 1 && src.indexOf("// NBT_TODAY_END") < a && src.indexOf("// NBT_TODAY_END") > 0);
const blk = src.slice(a, b), code = blk.split("\n").filter(l => !/^\/\//.test(l)).join("\n");
ok("it wraps nbtTodayOpen and names nothing else it changes", /const ntfOpen0=nbtTodayOpen;\s*nbtTodayOpen=function\(v\)\{/.test(code) && /return ntfOpen0\(v\);/.test(code) && cnt(code, "=function(") === 1);
ok("no database call, no write but none, no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|setItem/.test(code) && blk.indexOf("\u{1F500}") < 0);
const FX = require("./test_fixtures/nbt_today_fold_out.js");
const outSrc = FX.out(src);
ok("the fixture takes the block out, and only the block", outSrc.length === src.length - (b + "// NBTTODAYFOLD_END\n".length - a) && outSrc.indexOf("NBTTODAYFOLD") < 0 && FX.out(outSrc) === outSrc && /^\d{4}-\d\d-\d\d[a-z]$/.test(FX.controlChain));

// ── run the real functions ──
const fn = name => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("no " + name); let d = 0, j = src.indexOf("{", i); for (let k = j; k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}" && --d === 0) return src.slice(i, k + 1); } };
const WIDE = /const NBT_TODAY_WIDE=\d+;/.exec(src)[0];
const mk = (w, h, stored) => {
  const ls = {}; if (stored != null) ls.ha_nbt_today = stored;
  const ctx = { window: { innerWidth: w, innerHeight: h }, HA_LS: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } }, nbtView: null, nbtBarRender: () => {}, ls };
  vm.createContext(ctx);
  vm.runInContext(WIDE + "\n" + fn("nbtTodayOpen") + "\n" + fn("nbtTodayToggle") + "\n" + code + "\nthis.open=v=>nbtTodayOpen(v); this.toggle=v=>{ nbtView=v; nbtTodayToggle(); }; this.short=()=>nbtTodayShort();", ctx);
  return ctx;
};
const open = (w, h, stored) => { const c = mk(w, h, stored); return c.open({}); };

console.log("── when it folds ──");
ok("a small tablet on its side (960×600), nothing chosen yet → folded", open(960, 600) === false);
ok("a phone on its side (844×390) → folded", open(844, 390) === false);
ok("just under the line (999 wide, 699 high) → folded", open(999, 699) === false);
console.log("── when nothing changes ──");
ok("an iPad upright (810×1080) → open", open(810, 1080) === true);
ok("a small tablet upright (600×960) → open", open(600, 960) === true);
ok("an iPad on its side (1080×810): the list is beside the page → open", open(1080, 810) === true);
ok("a wide but short window (1280×600): beside the page → open", open(1280, 600) === true);
ok("exactly at the line (700 high) → open", open(960, 700) === true);
ok("a window size that is not known (0×0) → open", open(0, 0) === true);
ok("no view → false, as before", mk(960, 600).open(null) === false);
console.log("── the device's own choice wins ──");
ok("short screen, the child opened the list before (\"1\") → open", open(960, 600, "1") === true);
ok("tall screen, the child folded it before (\"0\") → folded", open(810, 1080, "0") === false);
const c = mk(960, 600), v = {};
ok("short screen: starts folded and nothing is stored yet", c.open(v) === false && !("ha_nbt_today" in c.ls));
c.toggle(v);
ok("📋 Today opens it and the choice is kept on the device", c.open(v) === true && c.ls.ha_nbt_today === "1");
ok("the next time the notebook opens on that device it is open", c.open({}) === true);
c.toggle(v);
ok("folding it again is kept too", c.open(v) === false && c.ls.ha_nbt_today === "0");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
