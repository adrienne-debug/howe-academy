/*
 * test_fixtures/clear_pile_out.js — CLEARPILE (✓ Cleared the pile on the 🧺 Baskets row, 2026-12-26) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself: the one block, its hook in lbRows and its two lines in mdCardLaundry.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/clear_pile_out.js").out(indexSrc)
 */
"use strict";
const A = "// CLEARPILE_START", B = "// CLEARPILE_END\n";
const HOOKS = [
  ['.join("")+((typeof cpBtnHTML==="function")?cpBtnHTML(st,B):""); };   // ✓ CLEARPILE\n', '.join(""); };\n'],
  ["'+((typeof cpLinesHTML===\"function\")?cpLinesHTML():\"\")+td+'</div>';   /* CLEARPILE: ↩︎ Undo stays when the pile was everything */", "'+td+'</div>';"],
  ['    if(bare&&typeof cpLinesHTML==="function") h+=cpLinesHTML();   // ✓ CLEARPILE\n', ""]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("clear_pile_out: the CLEARPILE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("clear_pile_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-26z" };
