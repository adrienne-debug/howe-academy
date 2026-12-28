// Takes the COOPHOME fix back out of index.html (a re-laid lesson waits until the child is home from co-op, 2026-12-28), so an
// older feature's "stripped" check still finds the app as it was. Exact pairs, each found once. Listed in the chain by its date.
"use strict";
const PAIRS = [
  ["          if(ctx.kidStart&&ins<(ctx.kidStart[kid]||0)) ins=ctx.kidStart[kid];   // 🏫 COOPHOME: a timed co-op, not before he is home\n", ""],
  ["Math.max(m,endOf(x)),Math.max(ctx.start||600,(ctx.kidStart&&ctx.kidStart[kid])||0));   // 🏫 COOPHOME\n", "Math.max(m,endOf(x)),ctx.start||600);\n"]
];
exports.controlChain = "2026-12-31e";
exports.out = function (s) { if (s.indexOf("COOPHOME") < 0) return s; PAIRS.forEach((p, i) => { const at = s.indexOf(p[0]); if (at < 0 || s.indexOf(p[0], at + 1) >= 0) throw new Error("coop_home_out: change " + i + " not found once"); s = s.slice(0, at) + p[1] + s.slice(at + p[0].length); }); return s; };
