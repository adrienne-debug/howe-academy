/*
 * test_fixtures/nb_trail_out.js — NBTRAIL (🐴 the Trail page design, 2026-12-28) taken out of notebooks.js, for the older notebook
 * tests that check that nothing outside a block names it: the design asks LOOKBACK, LIB34MATH, LIBPAGEFIT and NBLOOKS by name.
 * notebooks.js: the marked block and its one line in the module's return. index.html: NBDESIGN (Mom picks the design) and its hook
 * lines. A tree without it is returned as it is; a hook no longer found once throws.
 *   require("./test_fixtures/nb_trail_out.js").nb(notebooksSrc)   ·   .out(indexSrc)
 */
"use strict";
const S = "  // NBTRAIL_START", E = "  // NBTRAIL_END\n\n";
// 🏡 NBOWNREADY (a child's own notebook moved to the ready-made one, 2026-12-28) stands on the design, so it comes out first
const own = (s, a, z, line) => { const i = s.indexOf(a); if (i < 0) return s; const j = s.indexOf(z, i); if (j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error("nb_trail_out: NBOWNREADY is not one marked block"); let e = s.indexOf("\n", j) + 1; if (line && s[e] === "\n") e++; s = s.slice(0, i) + s.slice(e); if (line) s = s.replace(line, ""); return s; };
exports.nb = (s) => {
  s = require("./hs_notebook_out.js").nb(s);   // 🎓 NB_HIGHSCHOOL (2026-12-29) asks the design for the room at a page's end by name: taken out first
  s = own(s, "  // NBOWNREADY_START", "  // NBOWNREADY_END", /^    readyFor: nbReadyFor,.*\n/m);
  const a = s.indexOf(S); if (a < 0) return s;
  const b = s.indexOf(E, a); if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("nb_trail_out: NBTRAIL is not one marked block");
  const o = (s.slice(0, a) + s.slice(b + E.length)).replace(/^    trail: .*\/\/ 🐴 NBTRAIL.*\n/m, "").replace("level: CB_LEVEL, designs: true }", "level: CB_LEVEL }");
  if (/NBTRAIL|NBOWNREADY|\bnbReady[A-Z]|\btrl[A-Z]/.test(o)) throw new Error("nb_trail_out: something of NBTRAIL is left");
  return o;
};
// index.html without 🐴 NBDESIGN
const HOOKS = [["nbScoreCardCtx(kid):null), nbDesign:((typeof nbDesignOf===\"function\")?nbDesignOf(kid):null) /* 🐴 NBDESIGN */, dailyGrams:", "nbScoreCardCtx(kid):null), dailyGrams:"], ["    if((typeof nbDesignOf===\"function\")&&nbDesignOf(k)) return \"\";   // 🐴 NBDESIGN: a design is on, so there is no plain look to pick\n", ""], ["      pick:((typeof nbDesRowHtml===\"function\")?nbDesRowHtml(sel,nbLookPickRow(sel,lookOpts,pills,\"top\")):nbLookPickRow(sel,lookOpts,pills,\"top\")),   // 🐴 NBDESIGN: the design made for this child, or the way to pick one\n        // NB_LOOKPICK: Mom's pills (0–1 ticked) or the kid's pick (2+)\n      hint:((typeof nbDesignOf===\"function\")&&nbDesignOf(sel)&&nbDesCan(sel))?'It changes the next notebook you print. Nothing already printed changes.':(lookOpts.looks.length>1?'Pick the pictures ", "      pick:nbLookPickRow(sel,lookOpts,pills,\"top\"),   // NB_LOOKPICK: Mom's pills (0–1 ticked) or the kid's pick (2+)\n      hint:(lookOpts.looks.length>1?'Pick the pictures "], ["      ticks:((typeof nbDesignOf===\"function\")&&nbDesignOf(sel)&&nbDesCan(sel))?\"\":nbLookPickRow(sel,lookOpts,pills,\"ticks\")   /", "      ticks:nbLookPickRow(sel,lookOpts,pills,\"ticks\")   /"], ["map(k=>((typeof nbDesDress===\"function\")?nbDesDress:(k,h)=>h)(k,NB.unitCoverPage(ucCoverOf(k,u),NB.unitPageTheme(k,k?ucLook(k):{}))));", "map(k=>NB.unitCoverPage(ucCoverOf(k,u),NB.unitPageTheme(k,k?ucLook(k):{})));"], ["[NB.unitCoverPage(ucCoverOf(kid,u),th)].concat(NB.unitClosingPages(kp,th)).map(p=>((typeof nbDesDress===\"function\")?nbDesDress:(k,h)=>h)(kid,p)));", "[NB.unitCoverPage(ucCoverOf(kid,u),th)].concat(NB.unitClosingPages(kp,th)));"], ["+' · activity</div>\\n'+((typeof nbDesDress===\"function\")?nbDesDress:(k,h)=>h)(kid,page)]);", "+' · activity</div>\\n'+page]);"]];
exports.out = (s) => {
  s = own(s, "// NBOWNREADY_START", "// NBOWNREADY_END");
  const A = "// NBDESIGN_START", Z = "// NBDESIGN_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(Z, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("nb_trail_out: NBDESIGN is not one marked block");
  s = s.slice(0, a) + s.slice(b + Z.length);
  HOOKS.forEach((h, i) => { const at = s.indexOf(h[0]); if (at < 0 || s.indexOf(h[0], at + 1) >= 0) throw new Error("nb_trail_out: hook " + i + " not found once"); s = s.slice(0, at) + h[1] + s.slice(at + h[0].length); });
  if (/NBDESIGN|NBOWNREADY|\bnbReady[A-Z]|\bnbDes[A-Zi]/.test(s)) throw new Error("nb_trail_out: something of NBDESIGN is left");
  return s;
};
exports.controlChain = "2026-12-31z";   // after everything it sits beside
