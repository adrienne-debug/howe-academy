// DONEON taken out of index.html / house.js: "the app before" for test_done_on_a_date.js (and any test that rebuilds main).
// Every piece is removed exactly once (a count other than 1 throws), and the two buttons it replaced come back.
"use strict";
const R = (s, a, b, l) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("done_on_a_date_out: " + l + " found " + n + "×"); return s.replace(a, () => b); };
function outIndex(s) {
  s = require(require("path").join(__dirname, "pet_last_done_out.js")).out(s);   // LASTDONE (2026-12-28) stands on DONEON: it comes out first

  const re = /^\/\/ DONEON_START[^\n]*\n[\s\S]*?^\/\/ DONEON_END\n/m;
  if ((s.match(new RegExp(re.source, "gm")) || []).length !== 1) throw new Error("done_on_a_date_out: the DONEON block");
  s = s.replace(re, "");
  s = R(s, `/*DONEON*/+(typeof doneOnBtn==="function"?doneOnBtn("job",id):'')/*DONEON_*/+'</div>'`,
    `+(hhInterval(j)&&!/^(wk:|sat|sun|daily)/.test(hhPlanCad(j)||j.cad||"")?_hhBtn("ktDoneToday('"+id+"')",'✓ Done today',false,'#2563eb'):'')+'</div>'`, "ktRowHTML");
  s = R(s, `/*DONEON*/+(can&&typeof doneOnBtn==="function"?doneOnBtn("job",r.id):'')/*DONEON_*/+'</div>'; });`,
    `+(can?_hhBtn("ktDoneToday('"+r.id+"')",'✓ Done today',false,'#2563eb'):'')+'</div>'; });`, "ktDadCardHTML");
  const n = (s.match(/\/\*DONEON\*\//g) || []).length, z = (s.match(/\/\*DONEON_\*\//g) || []).length;
  const want = /^\/\/ KITCHENROOM: hhKitchenHTML /m.test(s) ? 3 : 4;   // KITCHENROOM (2026-12-05): the chip's 🔴 Today row, with its mark, moved to house.js
  if (n !== want || z !== want) throw new Error("done_on_a_date_out: index.html marks " + n + "/" + z + " (" + want + " expected)");
  s = s.replace(/\/\*DONEON\*\/[\s\S]*?\/\*DONEON_\*\//g, "");
  if (/DONEON|doneOn[A-Z]|\bdoQ\b/.test(s)) throw new Error("done_on_a_date_out: something of DONEON is left in index.html");
  return s;
}
function outHouse(s) {
  const re = /^\/\/ DONEON_UI_START[^\n]*\n[\s\S]*?^\/\/ DONEON_UI_END\n/m;
  if ((s.match(new RegExp(re.source, "gm")) || []).length !== 1) throw new Error("done_on_a_date_out: the DONEON_UI block");
  s = s.replace(re, "");
  const n = (s.match(/\/\*DONEON_UI\*\//g) || []).length, z = (s.match(/\/\*DONEON_UI_\*\//g) || []).length;
  if (n !== 2 || z !== 2) throw new Error("done_on_a_date_out: house.js marks " + n + "/" + z + " (2 expected)");
  s = s.replace(/\/\*DONEON_UI\*\/[\s\S]*?\/\*DONEON_UI_\*\//g, "");
  const k = (s.match(/\/\*DONEON\*\//g) || []).length, kz = (s.match(/\/\*DONEON_\*\//g) || []).length, kw = /^\/\/ KITCHENROOM_START/m.test(s) ? 1 : 0;   // KITCHENROOM: the 🔴 Today row's mark, moved from index.html
  if (k !== kw || kz !== kw) throw new Error("done_on_a_date_out: house.js KITCHENROOM marks " + k + "/" + kz + " (" + kw + " expected)");
  s = s.replace(/\/\*DONEON\*\/[\s\S]*?\/\*DONEON_\*\//g, "");
  if (/DONEON|doneOn[A-Z]|hdoBtn/.test(s)) throw new Error("done_on_a_date_out: something of DONEON is left in house.js");
  return s;
}
// A drawn page with the ✓ Done… buttons taken out (as raw HTML or inside JSON): for tests that compare today's screens with a
// pinned commit from before the button. Only the button goes; every other byte is compared as before.
const noBtn = s => String(s).replace(/<button data-doneon=\\?"1\\?"[\s\S]*?✓ Done…<\\?\/button>/g, "");
module.exports = { outIndex, outHouse, noBtn };
