// GROWNSKIP ("✕ today" on Mom's and Dad's own chores) taken out of index.html: "the app before". chore_remove_out.js takes it out first.
"use strict";
function out(s) {
  s = require("./dad_off_out.js").out(s);   // DADOFF (2026-12-28, "Not today" on Dad's rows) came later and offers this skip as one of its choices: out first
  if (s.indexOf("// GROWNSKIP_START") < 0) return s;
  s = s.replace(/^\/\/ GROWNSKIP_START[^\n]*\n[\s\S]*?^\/\/ GROWNSKIP_END\n/m, "");
  s = s.replace(/^[ \t]*\/\*GSKIP\*\/(?:(?!\/\*GSKIP_\*\/)[^\n])*\/\*GSKIP_\*\/\n/gm, "");           // a whole line
  s = s.replace(/\/\*GSKIP\*\/(?:(?!\/\*GSKIP_\*\/)[\s\S])*?\/\*GSKIP_\*\//g, "");                  // inside a line
  if (/\/\*GSKIP|GROWNSKIP|\bgsk[A-Z][A-Za-z]*\(/.test(s)) throw new Error("grown_skip_out: something of GROWNSKIP is left in index.html"); return s;
}
module.exports = { out, controlChain: "2026-12-29w" };   // newer than CHOREREMOVE: one hook sits inside one of its lines
